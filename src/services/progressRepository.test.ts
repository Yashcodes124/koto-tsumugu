import test from 'node:test';
import assert from 'node:assert/strict';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  clearUserCache,
  fetchAllReviewLogsPaginated,
  getUserCacheStorageKey,
  GUEST_STORAGE_KEY,
  loadUserCacheSync,
  reconcileAuthenticatedProgress,
  RepositoryError,
  resolveAuthenticatedOfflineFallback,
  REVIEW_LOGS_LOAD_LIMIT,
  REVIEW_LOGS_PAGE_SIZE,
  ReviewSubmissionGuard,
  saveUserCacheSync,
  SupabaseProgressRepository,
} from './progressRepository';
import {
  createInitialProgress,
  recordLessonCompletion,
  recordReviewResult,
} from '../utils/progression';
import { LESSONS } from '../data/curriculum';
import type { ReviewProgressEntry } from '../types/adventure';

interface CallTracker {
  learnerProgressUpserts: number;
  reviewCardsUpserts: { rowCount: number; itemIds: string[] }[];
  rpcCalls: { fnName: string; itemId?: string; rating?: number }[];
  reviewLogsOrder: { col: string; ascending: boolean }[];
  reviewLogsRanges: { from: number; to: number }[];
}

function createTrackingMockClient(options?: {
  sessionUserId?: string;
  failRpc?: boolean;
  failCardsUpsert?: boolean;
  learnerProgressData?: unknown | null;
  reviewCardsData?: { item_id: string; review_data: unknown }[];
  reviewLogsData?: {
    id: string;
    item_id: string;
    rating: number;
    reviewed_at: string;
  }[];
  failReviewLogsOnPage?: number;
}) {
  const userId = options?.sessionUserId ?? 'user-1';
  const calls: CallTracker = {
    learnerProgressUpserts: 0,
    reviewCardsUpserts: [],
    rpcCalls: [],
    reviewLogsOrder: [],
    reviewLogsRanges: [],
  };
  let reviewLogQueryIndex = 0;

  const client = {
    auth: {
      async getSession() {
        return { data: { session: { user: { id: userId } } }, error: null };
      },
    },
    async rpc(fnName: string, params: Record<string, unknown>) {
      calls.rpcCalls.push({
        fnName,
        itemId: params.p_item_id ? String(params.p_item_id) : undefined,
        rating: typeof params.p_rating === 'number' ? params.p_rating : undefined,
      });
      if (options?.failRpc) {
        return { data: null, error: { message: 'Failed to fetch: offline' } };
      }
      return { data: 'log-1', error: null };
    },
    from(table: string) {
      return {
        select() {
          return {
            eq() {
              if (table === 'learner_progress') {
                return {
                  async maybeSingle() {
                    if (options && 'learnerProgressData' in options) {
                      return {
                        data:
                          options.learnerProgressData === null
                            ? null
                            : { progress_data: options.learnerProgressData },
                        error: null,
                      };
                    }
                    return {
                      data: { progress_data: createInitialProgress('2026-12-15') },
                      error: null,
                    };
                  },
                };
              }
              if (table === 'review_cards') {
                return Promise.resolve({
                  data: options?.reviewCardsData ?? [],
                  error: null,
                });
              }
              if (table === 'review_logs') {
                const orders: { col: string; ascending: boolean }[] = [];
                const builder = {
                  order(col: string, opts: { ascending: boolean }) {
                    orders.push({ col, ascending: opts.ascending });
                    calls.reviewLogsOrder.push({ col, ascending: opts.ascending });
                    return builder;
                  },
                  range(from: number, to: number) {
                    const currentIdx = reviewLogQueryIndex;
                    reviewLogQueryIndex += 1;
                    calls.reviewLogsRanges.push({ from, to });
                    if (
                      options?.failReviewLogsOnPage !== undefined &&
                      currentIdx === options.failReviewLogsOnPage
                    ) {
                      return Promise.resolve({
                        data: null,
                        error: { message: 'Failed to fetch: pagination timeout' },
                      });
                    }
                    const rows = (options?.reviewLogsData ?? []).slice();
                    rows.sort((a, b) => {
                      const cmpDate = b.reviewed_at.localeCompare(a.reviewed_at);
                      if (cmpDate !== 0) return cmpDate;
                      return b.id.localeCompare(a.id);
                    });
                    return Promise.resolve({
                      data: rows.slice(from, to + 1),
                      error: null,
                    });
                  },
                };
                return builder;
              }
              return Promise.resolve({ data: [], error: null });
            },
          };
        },
        async upsert(payload: unknown) {
          if (table === 'learner_progress') {
            calls.learnerProgressUpserts += 1;
            return { error: null };
          }
          if (table === 'review_cards') {
            if (options?.failCardsUpsert) {
              return { error: { message: 'network timeout writing cards' } };
            }
            const rows = (Array.isArray(payload) ? payload : [payload]) as {
              item_id: string;
            }[];
            calls.reviewCardsUpserts.push({
              rowCount: rows.length,
              itemIds: rows.map((r) => r.item_id),
            });
            return { error: null };
          }
          return { error: null };
        },
      };
    },
  } as unknown as SupabaseClient;

  return { client, calls };
}

test('saveSnapshot writes only learner_progress with zero review_cards upserts', async () => {
  const { client, calls } = createTrackingMockClient();
  const repo = new SupabaseProgressRepository('user-1', 'Sora', client);
  const progress = createInitialProgress('2026-12-15');

  await repo.saveSnapshot(progress);

  assert.equal(calls.learnerProgressUpserts, 1);
  assert.equal(calls.reviewCardsUpserts.length, 0);
});

test('upsertReviewCards dedupes entries and no-ops on an empty array', async () => {
  const { client, calls } = createTrackingMockClient();
  const repo = new SupabaseProgressRepository('user-1', 'Sora', client);

  await repo.upsertReviewCards([]);
  assert.equal(calls.reviewCardsUpserts.length, 0);

  const sample: ReviewProgressEntry = {
    itemId: 'rev-umi',
    strength: 2,
    correctStreak: 1,
    lastReviewedAt: '2026-12-15T10:00:00.000Z',
    needsReview: false,
  };
  const second: ReviewProgressEntry = { ...sample, itemId: 'rev-yama' };

  await repo.upsertReviewCards([sample, sample, second]);
  assert.equal(calls.reviewCardsUpserts.length, 1);
  assert.equal(calls.reviewCardsUpserts[0].rowCount, 2);
  assert.deepEqual(calls.reviewCardsUpserts[0].itemIds.sort(), ['rev-umi', 'rev-yama']);
});

test('review flow calls record_review_attempt RPC once and never bulk-upserts review_cards', async () => {
  const { client, calls } = createTrackingMockClient();
  const repo = new SupabaseProgressRepository('user-1', 'Sora', client);
  const base = createInitialProgress('2026-12-15');
  const reviewed = recordReviewResult(base, 'rev-umi', true, '2026-12-15T10:00:00.000Z');

  await repo.recordReviewLog('rev-umi', 'good', reviewed.reviewEntries['rev-umi']);
  await repo.saveSnapshot(reviewed);

  assert.equal(calls.rpcCalls.length, 1);
  assert.equal(calls.rpcCalls[0].fnName, 'record_review_attempt');
  assert.equal(calls.rpcCalls[0].itemId, 'rev-umi');
  assert.equal(calls.rpcCalls[0].rating, 3);
  assert.equal(calls.learnerProgressUpserts, 1);
  assert.equal(calls.reviewCardsUpserts.length, 0);
});

test('loadCloudSnapshot orders review_logs deterministically by (reviewed_at DESC, id DESC) and paginates via range', async () => {
  const { client, calls } = createTrackingMockClient();
  const repo = new SupabaseProgressRepository('user-1', 'Sora', client);

  await repo.loadCloudSnapshot();

  assert.deepEqual(calls.reviewLogsOrder, [
    { col: 'reviewed_at', ascending: false },
    { col: 'id', ascending: false },
  ]);
  assert.deepEqual(calls.reviewLogsRanges, [{ from: 0, to: REVIEW_LOGS_PAGE_SIZE - 1 }]);
  assert.equal(REVIEW_LOGS_LOAD_LIMIT, 5000);
});

test('partial/failed RPC and card writes surface honest RepositoryError', async () => {
  const { client: rpcFailClient } = createTrackingMockClient({ failRpc: true });
  const rpcRepo = new SupabaseProgressRepository('user-1', 'Sora', rpcFailClient);
  const entry = createInitialProgress('2026-12-15').reviewEntries['rev-umi'];
  await assert.rejects(
    () => rpcRepo.recordReviewLog('rev-umi', 'good', entry),
    (err: unknown) => err instanceof RepositoryError && err.code === 'NETWORK_ERROR'
  );

  const { client: cardsFailClient } = createTrackingMockClient({ failCardsUpsert: true });
  const cardsRepo = new SupabaseProgressRepository('user-1', 'Sora', cardsFailClient);
  await assert.rejects(
    () => cardsRepo.upsertReviewCards([entry]),
    (err: unknown) => err instanceof RepositoryError && err.code === 'NETWORK_ERROR'
  );
});

test('authenticated user cache keys are isolated per account and never collide with guest storage', () => {
  const keyA = getUserCacheStorageKey('user-alpha');
  const keyB = getUserCacheStorageKey('user-beta');
  assert.notEqual(keyA, keyB);
  assert.notEqual(keyA, GUEST_STORAGE_KEY);
  assert.notEqual(keyB, GUEST_STORAGE_KEY);
  assert.throws(() => getUserCacheStorageKey('   '));

  // Mock window.localStorage in Node
  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  };

  try {
    const guestState = { ...createInitialProgress('2026-12-15'), xp: 11 };
    const alphaState = { ...createInitialProgress('2026-12-15'), xp: 222 };
    const betaState = { ...createInitialProgress('2026-12-15'), xp: 333 };
    store.set(GUEST_STORAGE_KEY, JSON.stringify(guestState));

    saveUserCacheSync('user-alpha', alphaState);
    saveUserCacheSync('user-beta', betaState);

    assert.equal(loadUserCacheSync('user-alpha')?.xp, 222);
    assert.equal(loadUserCacheSync('user-beta')?.xp, 333);
    assert.equal(JSON.parse(store.get(GUEST_STORAGE_KEY)!).xp, 11);

    clearUserCache('user-alpha');
    assert.equal(loadUserCacheSync('user-alpha'), null);
    assert.equal(loadUserCacheSync('user-beta')?.xp, 333);
    assert.equal(JSON.parse(store.get(GUEST_STORAGE_KEY)!).xp, 11);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
});

test('Stage A: reconcileAuthenticatedProgress & offline fallback preserve isolation and merge offline cache', () => {
  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  };

  try {
    const starter = createInitialProgress('2026-12-20');
    const cloudOnly = recordLessonCompletion(
      starter,
      LESSONS[0],
      3,
      3,
      '2026-12-20T09:00:00.000Z'
    ).progress;
    const cachedWithExtra = recordLessonCompletion(
      cloudOnly,
      LESSONS[1],
      3,
      3,
      '2026-12-20T10:00:00.000Z'
    ).progress;

    // Guest storage has separate data that MUST never be returned by user fallback
    store.set(GUEST_STORAGE_KEY, JSON.stringify({ ...starter, xp: 999 }));
    saveUserCacheSync('user-a', cachedWithExtra);

    // User A recovers own offline cache; User B cannot recover User A's cache
    assert.equal(resolveAuthenticatedOfflineFallback('user-a', 'Aoi')?.xp, cachedWithExtra.xp);
    assert.equal(resolveAuthenticatedOfflineFallback('user-b', 'Ren'), null);
    assert.equal(resolveAuthenticatedOfflineFallback('   ', 'Nobody'), null);

    // Cloud + cache with additional offline lesson merges and requests cloud sync
    const mergedRes = reconcileAuthenticatedProgress({
      displayName: 'Aoi',
      cloudSnapshot: cloudOnly,
      cachedProgress: cachedWithExtra,
    });
    assert.equal(mergedRes.source, 'merged_cache');
    assert.equal(mergedRes.shouldSyncCloud, true);
    assert.ok(mergedRes.progress.completedLessons[LESSONS[0].id]);
    assert.ok(mergedRes.progress.completedLessons[LESSONS[1].id]);

    // Cloud-only with empty cache does not unnecessarily re-save
    const cloudRes = reconcileAuthenticatedProgress({
      displayName: 'Aoi',
      cloudSnapshot: cloudOnly,
      cachedProgress: null,
    });
    assert.equal(cloudRes.source, 'cloud');
    assert.equal(cloudRes.shouldSyncCloud, false);

    // Cloud-only with identical/stale cache stays cloud and skips redundant write
    const sameRes = reconcileAuthenticatedProgress({
      displayName: 'Aoi',
      cloudSnapshot: cachedWithExtra,
      cachedProgress: cloudOnly,
    });
    assert.equal(sameRes.source, 'cloud');
    assert.equal(sameRes.shouldSyncCloud, false);

    // Cloud null + meaningful user cache restores cache and queues cloud sync
    const offlineOnlyRes = reconcileAuthenticatedProgress({
      displayName: 'Aoi',
      cloudSnapshot: null,
      cachedProgress: cachedWithExtra,
    });
    assert.equal(offlineOnlyRes.source, 'merged_cache');
    assert.equal(offlineOnlyRes.shouldSyncCloud, true);
    assert.equal(offlineOnlyRes.progress.xp, cachedWithExtra.xp);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
});

test('Stage B: fetchAllReviewLogsPaginated handles partial, exact, multi-page, deduped, error, and truncated history', async () => {
  const makeLog = (idx: number, isoOverride?: string, idOverride?: string) => ({
    id: idOverride ?? `log-${String(idx).padStart(4, '0')}`,
    item_id: `rev-item-${idx % 5}`,
    rating: ((idx % 4) + 1) as 1 | 2 | 3 | 4,
    reviewed_at: isoOverride ?? new Date(Date.UTC(2026, 11, 1, 0, idx)).toISOString(),
  });

  // 1) Less than 1 page -> 1 query, not truncated
  const lt1 = createTrackingMockClient({
    reviewLogsData: [makeLog(1), makeLog(2)],
  });
  const resLt1 = await fetchAllReviewLogsPaginated(lt1.client, 'user-1', {
    pageSize: 5,
    maxPages: 3,
  });
  assert.equal(resLt1.entries.length, 2);
  assert.equal(resLt1.pagesFetched, 1);
  assert.equal(resLt1.truncated, false);

  // 2) Exact safety cap (2 pages × 2 rows = 4 rows, 0 extra) -> NOT truncated
  const exactCap = createTrackingMockClient({
    reviewLogsData: [makeLog(1), makeLog(2), makeLog(3), makeLog(4)],
  });
  const resExact = await fetchAllReviewLogsPaginated(exactCap.client, 'user-1', {
    pageSize: 2,
    maxPages: 2,
  });
  assert.equal(resExact.entries.length, 4);
  assert.equal(resExact.pagesFetched, 2);
  assert.equal(resExact.truncated, false);
  // 2 full pages + 1 probe row check
  assert.equal(exactCap.calls.reviewLogsRanges.length, 3);

  // 3) Overflow past safety cap (5 rows with cap 2×2=4) -> truncated = true
  const overflow = createTrackingMockClient({
    reviewLogsData: [makeLog(1), makeLog(2), makeLog(3), makeLog(4), makeLog(5)],
  });
  const resOverflow = await fetchAllReviewLogsPaginated(overflow.client, 'user-1', {
    pageSize: 2,
    maxPages: 2,
  });
  assert.equal(resOverflow.entries.length, 4);
  assert.equal(resOverflow.truncated, true);

  // 4) Duplicate entries across page boundary are deduped cleanly
  const sharedIso = '2026-12-01T10:00:00.000Z';
  const dupBoundary = createTrackingMockClient({
    reviewLogsData: [
      makeLog(1, sharedIso, 'dup-id'),
      makeLog(2, sharedIso, 'dup-id'),
      makeLog(3, '2026-12-01T09:59:00.000Z', 'unique-id'),
    ],
  });
  const resDup = await fetchAllReviewLogsPaginated(dupBoundary.client, 'user-1', {
    pageSize: 2,
    maxPages: 3,
  });
  assert.equal(resDup.entries.length, 2);
  assert.equal(resDup.truncated, false);

  // 5) Error on page 2 throws RepositoryError instead of silently truncating
  const failPage2 = createTrackingMockClient({
    reviewLogsData: [makeLog(1), makeLog(2), makeLog(3)],
    failReviewLogsOnPage: 1,
  });
  await assert.rejects(
    () => fetchAllReviewLogsPaginated(failPage2.client, 'user-1', { pageSize: 2, maxPages: 3 }),
    (err: unknown) => err instanceof RepositoryError && err.code === 'NETWORK_ERROR'
  );
});

test('Stage C: ReviewSubmissionGuard blocks concurrent double-clicks, surfaces errors, and allows later reviews', async () => {
  const guard = new ReviewSubmissionGuard();
  let calls = 0;
  let releaseFirst!: () => void;

  const firstPromise = guard.run('rev-umi', async () => {
    calls += 1;
    await new Promise<void>((resolve) => {
      releaseFirst = resolve;
    });
    return { ok: true };
  });

  assert.equal(guard.isPending('rev-umi'), true);
  // Rapid double-click on same card while in-flight is rejected as duplicate
  const dupOutcome = await guard.run('rev-umi', async () => {
    calls += 1;
    return { ok: true };
  });
  assert.equal(dupOutcome.ok, false);
  assert.equal(dupOutcome.duplicate, true);
  assert.equal(calls, 1);

  releaseFirst();
  const firstOutcome = await firstPromise;
  assert.equal(firstOutcome.ok, true);
  assert.equal(guard.isPending('rev-umi'), false);

  // Legitimate later review of the same card succeeds after first settles
  const secondOutcome = await guard.run('rev-umi', async () => {
    calls += 1;
    return { ok: true };
  });
  assert.equal(secondOutcome.ok, true);
  assert.equal(calls, 2);

  // Ambiguous thrown error is caught once, surfaced without retry, and clears lock
  const errOutcome = await guard.run('rev-umi', async () => {
    calls += 1;
    throw new Error('socket hang up');
  });
  assert.equal(errOutcome.ok, false);
  assert.equal(errOutcome.ambiguous, true);
  assert.equal(calls, 3);
  assert.equal(guard.isPending('rev-umi'), false);
});

test('Phase 8: loadCloudSnapshot recovers orphan review_cards and review_logs when learner_progress is missing', async () => {
  // 1) Genuinely empty account still returns null (preserves guest migration prompt)
  const emptyMock = createTrackingMockClient({
    learnerProgressData: null,
    reviewCardsData: [],
    reviewLogsData: [],
  });
  const emptyRepo = new SupabaseProgressRepository('user-1', 'Sora', emptyMock.client);
  assert.equal(await emptyRepo.loadCloudSnapshot(), null);

  // 2) Orphan review_cards without learner_progress row are recovered into a base snapshot
  const orphanCard = {
    itemId: 'rev-umi',
    strength: 3,
    correctStreak: 2,
    lastReviewedAt: '2026-12-29T10:00:00.000Z',
    needsReview: false,
  };
  const cardsOnlyMock = createTrackingMockClient({
    learnerProgressData: null,
    reviewCardsData: [{ item_id: 'rev-umi', review_data: orphanCard }],
    reviewLogsData: [],
  });
  const cardsOnlyRepo = new SupabaseProgressRepository('user-1', 'Sora', cardsOnlyMock.client);
  const cardsRecovered = await cardsOnlyRepo.loadCloudSnapshot();
  assert.ok(cardsRecovered !== null);
  assert.equal(cardsRecovered.learnerName, 'Sora');
  assert.equal(cardsRecovered.reviewEntries['rev-umi']?.strength, 3);
  assert.equal(cardsRecovered.reviewEntries['rev-umi']?.correctStreak, 2);

  // 3) Orphan review_logs without learner_progress row are recovered cleanly
  const logsOnlyMock = createTrackingMockClient({
    learnerProgressData: null,
    reviewCardsData: [],
    reviewLogsData: [
      {
        id: 'orphan-log-1',
        item_id: 'rev-yama',
        rating: 4,
        reviewed_at: '2026-12-29T11:30:00.000Z',
      },
    ],
  });
  const logsOnlyRepo = new SupabaseProgressRepository('user-1', 'Sora', logsOnlyMock.client);
  const logsRecovered = await logsOnlyRepo.loadCloudSnapshot();
  assert.ok(logsRecovered !== null);
  assert.equal(logsRecovered.reviewHistory?.length, 1);
  assert.equal(logsRecovered.reviewHistory?.[0].id, 'orphan-log-1');
  assert.equal(logsRecovered.reviewHistory?.[0].itemId, 'rev-yama');
  assert.equal(logsRecovered.reviewHistory?.[0].rating, 4);
});

