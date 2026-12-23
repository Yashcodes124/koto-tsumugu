import test from 'node:test';
import assert from 'node:assert/strict';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  clearUserCache,
  getUserCacheStorageKey,
  GUEST_STORAGE_KEY,
  loadUserCacheSync,
  RepositoryError,
  REVIEW_LOGS_LOAD_LIMIT,
  saveUserCacheSync,
  SupabaseProgressRepository,
} from './progressRepository';
import { createInitialProgress, recordReviewResult } from '../utils/progression';
import type { ReviewProgressEntry } from '../types/adventure';

interface CallTracker {
  learnerProgressUpserts: number;
  reviewCardsUpserts: { rowCount: number; itemIds: string[] }[];
  rpcCalls: { fnName: string; itemId?: string; rating?: number }[];
  reviewLogsOrder: { col: string; ascending: boolean }[];
  reviewLogsLimit: number[];
}

function createTrackingMockClient(options?: {
  sessionUserId?: string;
  failRpc?: boolean;
  failCardsUpsert?: boolean;
}) {
  const userId = options?.sessionUserId ?? 'user-1';
  const calls: CallTracker = {
    learnerProgressUpserts: 0,
    reviewCardsUpserts: [],
    rpcCalls: [],
    reviewLogsOrder: [],
    reviewLogsLimit: [],
  };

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
                    return {
                      data: { progress_data: createInitialProgress('2026-12-15') },
                      error: null,
                    };
                  },
                };
              }
              if (table === 'review_cards') {
                return Promise.resolve({ data: [], error: null });
              }
              if (table === 'review_logs') {
                return {
                  order(col: string, opts: { ascending: boolean }) {
                    calls.reviewLogsOrder.push({ col, ascending: opts.ascending });
                    return {
                      limit(n: number) {
                        calls.reviewLogsLimit.push(n);
                        return Promise.resolve({ data: [], error: null });
                      },
                    };
                  },
                };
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

test('loadCloudSnapshot orders review_logs descending and bounds to REVIEW_LOGS_LOAD_LIMIT', async () => {
  const { client, calls } = createTrackingMockClient();
  const repo = new SupabaseProgressRepository('user-1', 'Sora', client);

  await repo.loadCloudSnapshot();

  assert.deepEqual(calls.reviewLogsOrder, [{ col: 'reviewed_at', ascending: false }]);
  assert.deepEqual(calls.reviewLogsLimit, [REVIEW_LOGS_LOAD_LIMIT]);
  assert.equal(REVIEW_LOGS_LOAD_LIMIT, 500);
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
