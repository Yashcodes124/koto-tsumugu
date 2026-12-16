import test from 'node:test';
import assert from 'node:assert/strict';
import type { SupabaseClient } from '@supabase/supabase-js';
import { LESSONS } from '../data/curriculum';
import {
  createInitialProgress,
  recordLessonCompletion,
  recordReviewResult,
} from './progression';
import {
  buildMigrationSummary,
  hasMeaningfulProgress,
  mergeLearnerProgress,
  sanitizeProgressPayload,
} from './progressMigration';
import {
  GuestProgressRepository,
  RepositoryError,
  reviewRatingToInt,
  SupabaseProgressRepository,
} from '../services/progressRepository';
import { sanitizeAvatarUrl } from '../services/authService';

test('hasMeaningfulProgress distinguishes fresh starter state from active guest learning', () => {
  const fresh = createInitialProgress('2026-12-12');
  assert.equal(hasMeaningfulProgress(fresh), false);

  const firstLesson = LESSONS[0];
  const afterLesson = recordLessonCompletion(
    fresh,
    firstLesson,
    3,
    3,
    '2026-12-12T08:00:00.000Z'
  ).progress;
  assert.equal(hasMeaningfulProgress(afterLesson), true);

  const afterReview = recordReviewResult(
    fresh,
    'rev-umi',
    true,
    '2026-12-12T08:05:00.000Z'
  );
  assert.equal(hasMeaningfulProgress(afterReview), true);
});

test('mergeLearnerProgress prevents duplicate XP and duplicate lesson completions on overlapping lessons', () => {
  const base = createInitialProgress('2026-12-12');
  const lesson1 = LESSONS.find((l) => l.id === 'hiragana-recognition')!;

  const cloud = recordLessonCompletion(
    base,
    lesson1,
    3,
    3,
    '2026-12-12T08:00:00.000Z'
  ).progress;
  const local = recordLessonCompletion(
    base,
    lesson1,
    2,
    3,
    '2026-12-12T08:10:00.000Z'
  ).progress;

  const merged = mergeLearnerProgress(cloud, local, 'Yuki');

  assert.equal(Object.keys(merged.completedLessons).length, 1);
  assert.equal(merged.completedLessons['hiragana-recognition'].bestAccuracy, 100);
  assert.equal(merged.completedLessons['hiragana-recognition'].completions, 1);
  // XP must NOT be doubled (cloud had 105 XP including achievements; merged stays 105 XP)
  assert.equal(merged.xp, cloud.xp);
  assert.equal(merged.learnerName, 'Yuki');
});

test('mergeLearnerProgress preserves distinct lessons from both cloud and guest without losing progress', () => {
  const base = createInitialProgress('2026-12-12');
  const lesson1 = LESSONS.find((l) => l.id === 'hiragana-recognition')!;
  const lesson2 = LESSONS.find((l) => l.id === 'basic-greetings')!;

  const cloud = recordLessonCompletion(
    base,
    lesson1,
    3,
    3,
    '2026-12-12T08:00:00.000Z'
  ).progress;
  const local = recordLessonCompletion(
    base,
    lesson2,
    3,
    3,
    '2026-12-12T09:00:00.000Z'
  ).progress;

  const summary = buildMigrationSummary(cloud, local);
  assert.equal(summary.overlappingLessonsCount, 0);
  assert.equal(summary.mergedLessonsCount, 2);

  const merged = mergeLearnerProgress(cloud, local);
  assert.ok(merged.completedLessons['hiragana-recognition']);
  assert.ok(merged.completedLessons['basic-greetings']);
  // Harbor Explorer achievement should unlock automatically once both harbor lessons are merged
  assert.ok(merged.unlockedAchievementIds.includes('harbor-explorer'));
  assert.ok(merged.xp > cloud.xp);
});

test('sanitizeProgressPayload and sanitizeAvatarUrl reject malformed payloads and unsafe URLs', () => {
  const cleaned = sanitizeProgressPayload(
    {
      xp: -50,
      streakDays: 'broken',
      completedLessons: { bad: null },
      unlockedAchievementIds: ['first-steps', 'first-steps', 123],
    },
    'Kenji'
  );

  assert.equal(cleaned.learnerName, 'Kenji');
  assert.equal(cleaned.xp, 0);
  assert.equal(cleaned.streakDays, 1);
  assert.deepEqual(cleaned.unlockedAchievementIds, ['first-steps']);

  assert.equal(sanitizeAvatarUrl('hana'), 'hana');
  assert.equal(sanitizeAvatarUrl('https://example.com/avatar.png'), 'https://example.com/avatar.png');
  assert.equal(sanitizeAvatarUrl('javascript:alert(1)'), 'mochi');
  assert.equal(sanitizeAvatarUrl('data:text/html,<script>'), 'mochi');
  assert.equal(reviewRatingToInt('again'), 1);
  assert.equal(reviewRatingToInt('hard'), 2);
  assert.equal(reviewRatingToInt('good'), 3);
  assert.equal(reviewRatingToInt('easy'), 4);
  assert.equal(reviewRatingToInt(2), 2);
  assert.equal(reviewRatingToInt(4), 4);
});

test('GuestProgressRepository implements ProgressRepository safely under Node without window', async () => {
  const guestRepo = new GuestProgressRepository();
  const loaded = await guestRepo.load();
  assert.equal(loaded.xp, 0);
  const reset = await guestRepo.reset();
  assert.equal(reset.xp, 0);
});

// ---------------------------------------------------------------------------
// Mocked SupabaseProgressRepository unit tests (RPCs, RLS ownership, expiry)
// ---------------------------------------------------------------------------
function createMockSupabaseClient(options: {
  sessionUserId: string | null;
  cloudRows?: Record<string, { progress_data: unknown }>;
  cardRows?: Record<string, { item_id: string; review_data: unknown }[]>;
  failSaveWithExpired?: boolean;
}) {
  const progressStore: Record<string, { progress_data: unknown }> = {
    ...(options.cloudRows ?? {}),
  };
  const cardStore: Record<string, { item_id: string; review_data: unknown }[]> = {
    ...(options.cardRows ?? {}),
  };
  const reviewLogs: {
    id: string;
    user_id: string;
    item_id: string;
    rating: number;
    reviewed_at: string;
  }[] = [];

  const mock = {
    auth: {
      async getSession() {
        if (!options.sessionUserId) {
          return { data: { session: null }, error: null };
        }
        return {
          data: { session: { user: { id: options.sessionUserId } } },
          error: null,
        };
      },
    },
    async rpc(fnName: string, params: Record<string, unknown>) {
      if (!options.sessionUserId) {
        return {
          data: null,
          error: { status: 401, code: '42501', message: 'Authentication required' },
        };
      }
      if (options.failSaveWithExpired) {
        return {
          data: null,
          error: { status: 401, code: 'PGRST301', message: 'JWT expired' },
        };
      }
      const uid = options.sessionUserId;
      if (fnName === 'record_review_attempt') {
        const itemId = String(params.p_item_id);
        const rating = Number(params.p_rating);
        const reviewData = params.p_review_data;
        const existing = (cardStore[uid] ?? []).filter((c) => c.item_id !== itemId);
        existing.push({ item_id: itemId, review_data: reviewData });
        cardStore[uid] = existing;
        reviewLogs.push({
          id: `log-${reviewLogs.length + 1}`,
          user_id: uid,
          item_id: itemId,
          rating,
          reviewed_at: new Date().toISOString(),
        });
        return { data: `log-${reviewLogs.length}`, error: null };
      }
      if (fnName === 'reset_learner_progress') {
        cardStore[uid] = [];
        progressStore[uid] = { progress_data: params.p_fresh_progress };
        return { data: null, error: null };
      }
      return { data: null, error: { message: `Unknown RPC ${fnName}` } };
    },
    from(table: string) {
      return {
        select() {
          return {
            eq(_col: string, val: string) {
              // Simulate RLS isolation: only return rows matching active auth.uid()
              if (val !== options.sessionUserId) {
                if (table === 'learner_progress') {
                  return { async maybeSingle() { return { data: null, error: null }; } };
                }
                return Promise.resolve({ data: [], error: null });
              }
              if (table === 'learner_progress') {
                return {
                  async maybeSingle() {
                    return { data: progressStore[val] ?? null, error: null };
                  },
                };
              }
              if (table === 'review_cards') {
                return Promise.resolve({
                  data: cardStore[val] ?? [],
                  error: null,
                });
              }
              if (table === 'review_logs') {
                return Promise.resolve({
                  data: reviewLogs.filter((l) => l.user_id === val),
                  error: null,
                });
              }
              return Promise.resolve({ data: [], error: null });
            },
          };
        },
        async upsert(payload: unknown) {
          if (options.failSaveWithExpired) {
            return {
              error: { status: 401, code: 'PGRST301', message: 'JWT expired' },
            };
          }
          if (table === 'learner_progress') {
            const row = payload as { user_id: string; progress_data: unknown };
            progressStore[row.user_id] = { progress_data: row.progress_data };
            return { error: null };
          }
          if (table === 'review_cards') {
            const rows = (Array.isArray(payload) ? payload : [payload]) as {
              user_id: string;
              item_id: string;
              review_data: unknown;
            }[];
            for (const row of rows) {
              const existing = (cardStore[row.user_id] ?? []).filter(
                (c) => c.item_id !== row.item_id
              );
              existing.push({
                item_id: row.item_id,
                review_data: row.review_data,
              });
              cardStore[row.user_id] = existing;
            }
            return { error: null };
          }
          return { error: null };
        },
      };
    },
  };

  return {
    client: mock as unknown as SupabaseClient,
    progressStore,
    cardStore,
    reviewLogs,
  };
}

test('SupabaseProgressRepository persists via raw PostgreSQL tables & RPCs and enforces account isolation', async () => {
  const { client, progressStore, cardStore, reviewLogs } = createMockSupabaseClient({
    sessionUserId: 'user-a',
  });

  const repoA = new SupabaseProgressRepository('user-a', 'Aoi', client);
  assert.equal(await repoA.loadCloudSnapshot(), null);

  const initial = createInitialProgress('2026-12-12');
  const completed = recordLessonCompletion(
    initial,
    LESSONS[0],
    3,
    3,
    '2026-12-12T10:00:00.000Z'
  ).progress;

  await repoA.save(completed);
  assert.ok(progressStore['user-a']);

  // Atomic RPC record_review_attempt stores integer ratings (1=Again, 2=Hard, 3=Good, 4=Easy)
  await repoA.recordReviewLog('rev-umi', 'good', completed.reviewEntries['rev-umi']);
  await repoA.recordReviewLog('rev-umi', 'again', completed.reviewEntries['rev-umi']);
  await repoA.recordReviewLog('rev-umi', 'hard', completed.reviewEntries['rev-umi']);
  await repoA.recordReviewLog('rev-umi', 'easy', completed.reviewEntries['rev-umi']);
  assert.equal(reviewLogs.length, 4);
  assert.equal(reviewLogs[0].rating, 3);
  assert.equal(reviewLogs[1].rating, 1);
  assert.equal(reviewLogs[2].rating, 2);
  assert.equal(reviewLogs[3].rating, 4);

  const reloaded = await repoA.loadCloudSnapshot();
  assert.ok(reloaded);
  assert.equal(reloaded.xp, completed.xp);
  assert.ok(reloaded.completedLessons['hiragana-recognition']);
  assert.ok((reloaded.reviewHistory?.length ?? 0) >= 4);

  // Atomic RPC reset_learner_progress clears review cards and resets progress
  const afterReset = await repoA.reset();
  assert.equal(afterReset.xp, 0);
  assert.equal(cardStore['user-a'].length, 0);

  // Cross-account protection: repo targeting user-b must reject when session is user-a
  const repoB = new SupabaseProgressRepository('user-b', 'Ren', client);
  await assert.rejects(
    () => repoB.loadCloudSnapshot(),
    (err: unknown) =>
      err instanceof RepositoryError && err.code === 'UNAUTHORIZED'
  );
});

test('SupabaseProgressRepository surfaces SESSION_EXPIRED on expired sessions without crashing', async () => {
  const { client } = createMockSupabaseClient({
    sessionUserId: null,
  });
  const repo = new SupabaseProgressRepository('user-a', 'Aoi', client);

  await assert.rejects(
    () => repo.loadCloudSnapshot(),
    (err: unknown) =>
      err instanceof RepositoryError && err.code === 'SESSION_EXPIRED'
  );

  const { client: expiredWriteClient } = createMockSupabaseClient({
    sessionUserId: 'user-a',
    failSaveWithExpired: true,
  });
  const repoWrite = new SupabaseProgressRepository(
    'user-a',
    'Aoi',
    expiredWriteClient
  );
  await assert.rejects(
    () => repoWrite.save(createInitialProgress('2026-12-12')),
    (err: unknown) =>
      err instanceof RepositoryError && err.code === 'SESSION_EXPIRED'
  );
});

test('SupabaseProgressRepository restores lessons, XP, streaks, achievements, and reviews across devices and handles network errors', async () => {
  const { client } = createMockSupabaseClient({
    sessionUserId: 'traveler-sync',
  });

  // Device A completes a lesson and reviews an item
  const deviceARepo = new SupabaseProgressRepository('traveler-sync', 'Sora', client);
  const starter = createInitialProgress('2026-12-14');
  const afterLesson = recordLessonCompletion(
    starter,
    LESSONS[0],
    3,
    3,
    '2026-12-14T08:00:00.000Z'
  ).progress;
  const afterReview = recordReviewResult(
    afterLesson,
    'rev-umi',
    true,
    '2026-12-14T08:05:00.000Z'
  );
  await deviceARepo.save(afterReview);
  await deviceARepo.recordReviewLog(
    'rev-umi',
    'good',
    afterReview.reviewEntries['rev-umi']
  );

  // Device B signs into the same account and loads identical state
  const deviceBRepo = new SupabaseProgressRepository('traveler-sync', 'Sora', client);
  const restored = await deviceBRepo.load();
  assert.equal(restored.xp, afterReview.xp);
  assert.equal(restored.streakDays, afterReview.streakDays);
  assert.deepEqual(
    restored.unlockedAchievementIds,
    afterReview.unlockedAchievementIds
  );
  assert.ok(restored.completedLessons[LESSONS[0].id]);
  assert.equal(
    restored.reviewEntries['rev-umi'].strength,
    afterReview.reviewEntries['rev-umi'].strength
  );

  // Network unavailable surfaces RepositoryError('NETWORK_ERROR') cleanly
  const offlineClient = {
    auth: {
      async getSession() {
        return {
          data: { session: { user: { id: 'traveler-sync' } } },
          error: null,
        };
      },
    },
    from() {
      return {
        async upsert() {
          return { error: { message: 'Failed to fetch: network offline' } };
        },
      };
    },
  } as unknown as SupabaseClient;

  const offlineRepo = new SupabaseProgressRepository(
    'traveler-sync',
    'Sora',
    offlineClient
  );
  await assert.rejects(
    () => offlineRepo.save(afterReview),
    (err: unknown) =>
      err instanceof RepositoryError && err.code === 'NETWORK_ERROR'
  );
});
