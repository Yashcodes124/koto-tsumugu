import type { LearnerProgress } from '../types/adventure';
import type { ReviewLogRating, ReviewLogRatingInt } from '../types/auth';
import { createInitialProgress } from '../utils/progression';
import {
  hasMeaningfulProgress,
  mergeLearnerProgress,
} from '../utils/progressMigration';
import { loadUserCacheSync } from './guestProgressStorage';

export interface AuthenticatedHydrationResult {
  progress: LearnerProgress;
  source: 'cloud' | 'merged_cache' | 'fresh';
  shouldSyncCloud: boolean;
}

function hasAdditionalProgress(
  candidate: LearnerProgress,
  baseline: LearnerProgress
): boolean {
  if (candidate.xp > baseline.xp) return true;
  if (
    candidate.lastActiveDate > baseline.lastActiveDate ||
    (candidate.lastActiveDate === baseline.lastActiveDate &&
      candidate.dailyXp > baseline.dailyXp)
  ) {
    return true;
  }
  if (candidate.streakDays > baseline.streakDays) return true;
  if (candidate.practiceSessionsCompleted > baseline.practiceSessionsCompleted) {
    return true;
  }
  if (candidate.speakingSessionsCompleted > baseline.speakingSessionsCompleted) {
    return true;
  }
  if (
    Object.keys(candidate.completedLessons).length >
    Object.keys(baseline.completedLessons).length
  ) {
    return true;
  }
  if (
    candidate.unlockedAchievementIds.length >
    baseline.unlockedAchievementIds.length
  ) {
    return true;
  }
  if (
    (candidate.reviewHistory?.length ?? 0) >
    (baseline.reviewHistory?.length ?? 0)
  ) {
    return true;
  }
  if (
    Object.keys(candidate.reviewEntries).length >
    Object.keys(baseline.reviewEntries).length
  ) {
    return true;
  }
  for (const [id, entry] of Object.entries(candidate.reviewEntries)) {
    const baseEntry = baseline.reviewEntries[id];
    if (!baseEntry) return true;
    const candReps = entry.fsrs?.reps ?? entry.correctStreak;
    const baseReps = baseEntry.fsrs?.reps ?? baseEntry.correctStreak;
    if (candReps > baseReps) return true;
    if (
      entry.lastReviewedAt &&
      (!baseEntry.lastReviewedAt || entry.lastReviewedAt > baseEntry.lastReviewedAt)
    ) {
      return true;
    }
  }
  const cm = candidate.skillMastery;
  const bm = baseline.skillMastery;
  if (cm && bm) {
    if (cm.kanaMasteredIds.length > bm.kanaMasteredIds.length) return true;
    if (
      Object.keys(cm.kanjiProgress ?? {}).length >
      Object.keys(bm.kanjiProgress ?? {}).length
    ) {
      return true;
    }
    if (
      Object.keys(cm.readingAnswers ?? {}).length >
      Object.keys(bm.readingAnswers ?? {}).length
    ) {
      return true;
    }
    if (
      Object.keys(cm.listeningAnswers ?? {}).length >
      Object.keys(bm.listeningAnswers ?? {}).length
    ) {
      return true;
    }
    if (
      (cm.speakingCompletedIds?.length ?? 0) >
      (bm.speakingCompletedIds?.length ?? 0)
    ) {
      return true;
    }
    if (
      (cm.writingCompletedIds?.length ?? 0) >
      (bm.writingCompletedIds?.length ?? 0)
    ) {
      return true;
    }
    if (
      (cm.practiceCompletedSessionIds?.length ?? 0) >
      (bm.practiceCompletedSessionIds?.length ?? 0)
    ) {
      return true;
    }
    if (
      (cm.jlptMockAwardedLevels?.length ?? 0) >
      (bm.jlptMockAwardedLevels?.length ?? 0)
    ) {
      return true;
    }
    if (
      (cm.kanjiAssessmentAwardedLevels?.length ?? 0) >
      (bm.kanjiAssessmentAwardedLevels?.length ?? 0)
    ) {
      return true;
    }
    for (const [k, v] of Object.entries(cm.writingDrafts ?? {})) {
      if ((bm.writingDrafts ?? {})[k] !== v) return true;
    }
    for (const [k, v] of Object.entries(cm.writingChecklist ?? {})) {
      if ((bm.writingChecklist ?? {})[k] !== v) return true;
    }
  }
  return false;
}

/**
 * Pure reconciliation helper for hydrating an authenticated account from cloud
 * + its own isolated offline cache. Never reads guest localStorage.
 */
export function reconcileAuthenticatedProgress(options: {
  displayName: string;
  cloudSnapshot: LearnerProgress | null;
  cachedProgress: LearnerProgress | null;
}): AuthenticatedHydrationResult {
  const { displayName, cloudSnapshot, cachedProgress } = options;
  const cacheHasData = hasMeaningfulProgress(cachedProgress);

  if (cloudSnapshot && cachedProgress && cacheHasData) {
    const merged = mergeLearnerProgress(cloudSnapshot, cachedProgress, displayName);
    const cacheAddedChanges = hasAdditionalProgress(merged, cloudSnapshot);
    return {
      progress: merged,
      source: cacheAddedChanges ? 'merged_cache' : 'cloud',
      shouldSyncCloud: cacheAddedChanges,
    };
  }

  if (cloudSnapshot) {
    return {
      progress: {
        ...cloudSnapshot,
        learnerName: displayName,
      },
      source: 'cloud',
      shouldSyncCloud: false,
    };
  }

  if (cachedProgress && cacheHasData) {
    return {
      progress: {
        ...cachedProgress,
        learnerName: displayName,
      },
      source: 'merged_cache',
      shouldSyncCloud: true,
    };
  }

  const fresh = createInitialProgress();
  fresh.learnerName = displayName;
  return {
    progress: fresh,
    source: 'fresh',
    shouldSyncCloud: true,
  };
}

/**
 * Loads ONLY the authenticated user's isolated offline cache (never guest data).
 */
export function resolveAuthenticatedOfflineFallback(
  userId: string,
  displayName: string
): LearnerProgress | null {
  if (!userId.trim()) return null;
  return loadUserCacheSync(userId, displayName);
}

export interface ReviewSubmissionOutcome {
  ok: boolean;
  duplicate?: boolean;
  ambiguous?: boolean;
  error?: string;
}

/**
 * Client-side in-flight submission guard for Review Sanctuary actions.
 * Prevents double-clicks and concurrent submissions for the same card/action
 * while allowing legitimate subsequent reviews after completion.
 *
 * NOTE: Because `record_review_attempt` RPC has no server-side idempotency key,
 * this guard cannot guarantee exactly-once semantics across ambiguous network
 * timeouts where commit status on the server is unknown. Callers must NOT
 * auto-retry ambiguous failures.
 */
export class ReviewSubmissionGuard {
  private readonly inFlight = new Set<string>();

  isPending(key?: string): boolean {
    if (key) return this.inFlight.has(key);
    return this.inFlight.size > 0;
  }

  async run(
    key: string,
    operation: () => Promise<ReviewSubmissionOutcome>
  ): Promise<ReviewSubmissionOutcome> {
    if (this.inFlight.has(key)) {
      return {
        ok: false,
        duplicate: true,
        error: 'A review submission for this card is already in progress.',
      };
    }
    this.inFlight.add(key);
    try {
      return await operation();
    } catch (err) {
      return {
        ok: false,
        ambiguous: true,
        error:
          err instanceof Error
            ? err.message
            : 'Review submission status could not be confirmed. Refresh/sync before retrying.',
      };
    } finally {
      this.inFlight.delete(key);
    }
  }
}

export type RepositoryErrorCode =
  | 'SESSION_EXPIRED'
  | 'NETWORK_ERROR'
  | 'UNCONFIGURED'
  | 'UNAUTHORIZED';

export class RepositoryError extends Error {
  code: RepositoryErrorCode;
  constructor(code: RepositoryErrorCode, message: string) {
    super(message);
    this.name = 'RepositoryError';
    this.code = code;
  }
}

/**
 * Maps UI review ratings to PostgreSQL review_logs integer scale:
 * 1 = Again, 2 = Hard, 3 = Good, 4 = Easy.
 */
export function reviewRatingToInt(
  rating: ReviewLogRating | ReviewLogRatingInt
): ReviewLogRatingInt {
  if (rating === 1 || rating === 'again') return 1;
  if (rating === 2 || rating === 'hard') return 2;
  if (rating === 4 || rating === 'easy') return 4;
  return 3;
}
