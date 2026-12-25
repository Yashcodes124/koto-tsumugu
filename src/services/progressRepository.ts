import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  LearnerProgress,
  ReviewHistoryEntry,
  ReviewProgressEntry,
} from '../types/adventure';
import type { ReviewLogRating, ReviewLogRatingInt } from '../types/auth';
import { supabase as defaultSupabaseClient } from '../lib/supabaseClient';
import { createInitialProgress } from '../utils/progression';
import { MAX_REVIEW_HISTORY_ENTRIES } from '../utils/fsrsEngine';
import {
  hasMeaningfulProgress,
  mergeLearnerProgress,
  sanitizeProgressPayload,
  sanitizeReviewEntryPayload,
} from '../utils/progressMigration';

export const GUEST_STORAGE_KEY = 'koto_adventure_progress_v1';
export const USER_CACHE_KEY_PREFIX = 'koto_adventure_progress_user_v1:';
export const REVIEW_LOGS_PAGE_SIZE = 200;
export const REVIEW_LOGS_MAX_PAGES = Math.ceil(
  MAX_REVIEW_HISTORY_ENTRIES / REVIEW_LOGS_PAGE_SIZE
);
export const REVIEW_LOGS_LOAD_LIMIT = MAX_REVIEW_HISTORY_ENTRIES;

export function getUserCacheStorageKey(userId: string): string {
  const safeId = userId.trim();
  if (!safeId) {
    throw new Error('User ID is required to derive an isolated cache key.');
  }
  return `${USER_CACHE_KEY_PREFIX}${safeId}`;
}

export function saveUserCacheSync(userId: string, progress: LearnerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    const key = getUserCacheStorageKey(userId);
    window.localStorage.setItem(key, JSON.stringify(progress));
  } catch {
    // Ignore storage quota issues in restricted preview frames
  }
}

export function loadUserCacheSync(
  userId: string,
  fallbackName = 'Traveler'
): LearnerProgress | null {
  if (typeof window === 'undefined') return null;
  try {
    const key = getUserCacheStorageKey(userId);
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return sanitizeProgressPayload(JSON.parse(raw), fallbackName);
  } catch {
    return null;
  }
}

export function clearUserCache(userId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const key = getUserCacheStorageKey(userId);
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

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

/**
 * Abstract repository contract shared by both local guest storage and
 * authenticated Supabase PostgreSQL cloud storage.
 */
export interface ProgressRepository {
  load(): Promise<LearnerProgress>;
  save(progress: LearnerProgress): Promise<void>;
  reset(): Promise<LearnerProgress>;
}

/**
 * LocalStorage-backed repository for guest learners.
 * Preserves full offline learning without requiring authentication.
 */
export class GuestProgressRepository implements ProgressRepository {
  async load(): Promise<LearnerProgress> {
    return loadProgressSync();
  }

  async save(progress: LearnerProgress): Promise<void> {
    saveProgressSync(progress);
  }

  async reset(): Promise<LearnerProgress> {
    const fresh = createInitialProgress();
    saveProgressSync(fresh);
    return fresh;
  }
}

/** Backwards-compatible alias for GuestProgressRepository */
export const LocalStorageProgressRepository = GuestProgressRepository;

export function loadProgressSync(): LearnerProgress {
  const fallback = createInitialProgress();
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return fallback;
    return sanitizeProgressPayload(JSON.parse(raw));
  } catch {
    return fallback;
  }
}

export function saveProgressSync(progress: LearnerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota issues in restricted preview frames
  }
}

export function clearGuestLocalProgress(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(GUEST_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function classifySupabaseError(error: {
  message?: string;
  code?: string;
  status?: number;
}): RepositoryError {
  const msg = (error.message ?? '').toLowerCase();
  const code = (error.code ?? '').toLowerCase();
  if (
    error.status === 401 ||
    code === 'pgrst301' ||
    msg.includes('jwt') ||
    msg.includes('session') ||
    msg.includes('expired') ||
    msg.includes('not authenticated')
  ) {
    return new RepositoryError(
      'SESSION_EXPIRED',
      'Your sign-in session expired. Please sign in again to resume cloud sync.'
    );
  }
  if (error.status === 403 || code === '42501') {
    return new RepositoryError(
      'UNAUTHORIZED',
      'Access denied for this account record. Please sign in again.'
    );
  }
  return new RepositoryError(
    'NETWORK_ERROR',
    'Could not sync with the cloud right now. Your progress is safe on this device.'
  );
}

export interface PaginatedReviewLogsResult {
  entries: ReviewHistoryEntry[];
  pagesFetched: number;
  truncated: boolean;
}

/**
 * Fetches `review_logs` in deterministic, bounded pages ordered by
 * `(reviewed_at DESC, id DESC)` using `.range(from, to)`.
 *
 * - Fetches subsequent pages only when the current page is full.
 * - Deduplicates records across page boundaries by `id` or `item_id|iso|rating`.
 * - Throws immediately on any page failure so incomplete history is never returned
 *   as complete.
 * - When `maxPages` is reached with a full page, probes 1 extra row to detect
 *   truncation accurately instead of guessing.
 */
export async function fetchAllReviewLogsPaginated(
  client: SupabaseClient,
  userId: string,
  options?: {
    pageSize?: number;
    maxPages?: number;
  }
): Promise<PaginatedReviewLogsResult> {
  const pageSize = Math.max(1, Math.round(options?.pageSize ?? REVIEW_LOGS_PAGE_SIZE));
  const maxPages = Math.max(1, Math.round(options?.maxPages ?? REVIEW_LOGS_MAX_PAGES));

  const seenIds = new Set<string>();
  const seenKeys = new Set<string>();
  const entries: ReviewHistoryEntry[] = [];
  let pagesFetched = 0;
  let truncated = false;

  for (let pageIdx = 0; pageIdx < maxPages; pageIdx += 1) {
    const from = pageIdx * pageSize;
    const to = from + pageSize - 1;
    const { data, error } = await client
      .from('review_logs')
      .select('id, item_id, rating, reviewed_at')
      .eq('user_id', userId)
      .order('reviewed_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, to);

    if (error) {
      throw classifySupabaseError(error);
    }

    pagesFetched += 1;
    const rows = Array.isArray(data)
      ? (data as {
          id?: string;
          item_id?: string;
          rating?: number;
          reviewed_at?: string;
        }[])
      : [];

    for (const row of rows) {
      if (!row.item_id || !row.reviewed_at) continue;
      const ms = Date.parse(row.reviewed_at);
      if (!Number.isFinite(ms)) continue;
      const iso = new Date(ms).toISOString();
      const rating =
        row.rating === 1 || row.rating === 2 || row.rating === 3 || row.rating === 4
          ? row.rating
          : 3;
      const id = typeof row.id === 'string' && row.id.trim().length > 0 ? row.id : undefined;
      if (id && seenIds.has(id)) continue;
      const key = `${row.item_id}|${iso}|${rating}`;
      if (seenKeys.has(key)) continue;
      if (id) seenIds.add(id);
      seenKeys.add(key);
      entries.push({ id, itemId: row.item_id, rating, reviewedAt: iso });
    }

    if (rows.length < pageSize) {
      break;
    }

    if (pageIdx === maxPages - 1) {
      // Probe one extra row beyond the safety cap to report truncation honestly
      const probeIndex = maxPages * pageSize;
      const { data: probeData, error: probeError } = await client
        .from('review_logs')
        .select('id')
        .eq('user_id', userId)
        .order('reviewed_at', { ascending: false })
        .order('id', { ascending: false })
        .range(probeIndex, probeIndex);
      if (probeError) {
        throw classifySupabaseError(probeError);
      }
      if (Array.isArray(probeData) && probeData.length > 0) {
        truncated = true;
      }
    }
  }

  return { entries, pagesFetched, truncated };
}

/**
 * Supabase PostgreSQL-backed ProgressRepository (zero ORM) scoped strictly to
 * a single authenticated user_id. Verifies active session ownership before
 * mutating cloud records and uses atomic PostgreSQL RPC functions for
 * multi-table writes (`record_review_attempt`, `reset_learner_progress`).
 */
export class SupabaseProgressRepository implements ProgressRepository {
  private readonly userId: string;
  private readonly displayName: string;
  private readonly client: SupabaseClient | null;

  constructor(
    userId: string,
    displayName = 'Traveler',
    client: SupabaseClient | null = defaultSupabaseClient
  ) {
    this.userId = userId;
    this.displayName = displayName;
    this.client = client;
  }

  private async requireAuthorizedClient(): Promise<SupabaseClient> {
    if (!this.client) {
      throw new RepositoryError(
        'UNCONFIGURED',
        'Supabase client is not configured.'
      );
    }

    const { data, error } = await this.client.auth.getSession();
    if (error || !data.session) {
      throw new RepositoryError(
        'SESSION_EXPIRED',
        'Your sign-in session expired. Please sign in again to sync your progress.'
      );
    }

    if (data.session.user.id !== this.userId) {
      throw new RepositoryError(
        'UNAUTHORIZED',
        'Active session does not match the target learner account.'
      );
    }

    return this.client;
  }

  /**
   * Loads existing cloud progress snapshot or returns `null` if the user has
   * no `learner_progress` row yet. Returning `null` prevents overwriting cloud
   * data during sign-in or migration checks.
   */
  async loadCloudSnapshot(): Promise<LearnerProgress | null> {
    const client = await this.requireAuthorizedClient();

    const [progressRes, cardsRes, paginatedLogs] = await Promise.all([
      client
        .from('learner_progress')
        .select('progress_data')
        .eq('user_id', this.userId)
        .maybeSingle(),
      client
        .from('review_cards')
        .select('item_id, review_data')
        .eq('user_id', this.userId),
      fetchAllReviewLogsPaginated(client, this.userId),
    ]);

    if (progressRes.error) {
      throw classifySupabaseError(progressRes.error);
    }
    if (cardsRes.error) {
      throw classifySupabaseError(cardsRes.error);
    }

    if (!progressRes.data?.progress_data) {
      return null;
    }

    const sanitized = sanitizeProgressPayload(
      progressRes.data.progress_data,
      this.displayName
    );

    // Overlay authoritative review_cards rows (preserving full FSRS state)
    if (Array.isArray(cardsRes.data) && cardsRes.data.length > 0) {
      const mergedCards: Record<string, ReviewProgressEntry> = {
        ...sanitized.reviewEntries,
      };
      for (const row of cardsRes.data) {
        if (row.item_id && row.review_data && typeof row.review_data === 'object') {
          const parsedCard = sanitizeReviewEntryPayload(
            row.item_id,
            row.review_data
          );
          if (parsedCard) {
            mergedCards[row.item_id] = parsedCard;
          }
        }
      }
      sanitized.reviewEntries = mergedCards;
    }

    // Merge real paginated PostgreSQL review_logs with progress_data.reviewHistory
    if (paginatedLogs.entries.length > 0) {
      const seenKeys = new Set<string>();
      const seenIds = new Set<string>();
      const combinedLogs: ReviewHistoryEntry[] = [];

      const pushUnique = (entry: ReviewHistoryEntry) => {
        if (entry.id && seenIds.has(entry.id)) return;
        const key = `${entry.itemId}|${entry.reviewedAt}|${entry.rating}`;
        if (seenKeys.has(key)) return;
        if (entry.id) seenIds.add(entry.id);
        seenKeys.add(key);
        combinedLogs.push(entry);
      };

      for (const entry of paginatedLogs.entries) {
        pushUnique(entry);
      }
      for (const existing of sanitized.reviewHistory ?? []) {
        pushUnique(existing);
      }

      const sorted = combinedLogs.sort((a, b) =>
        a.reviewedAt < b.reviewedAt ? 1 : a.reviewedAt > b.reviewedAt ? -1 : 0
      );
      if (sorted.length > REVIEW_LOGS_LOAD_LIMIT) {
        sanitized.reviewHistory = sorted.slice(0, REVIEW_LOGS_LOAD_LIMIT);
        sanitized.reviewHistoryTruncated = true;
      } else {
        sanitized.reviewHistory = sorted;
        if (paginatedLogs.truncated) {
          sanitized.reviewHistoryTruncated = true;
        } else {
          delete sanitized.reviewHistoryTruncated;
        }
      }
    } else if (paginatedLogs.truncated) {
      sanitized.reviewHistoryTruncated = true;
    }

    return sanitized;
  }

  async load(): Promise<LearnerProgress> {
    const snapshot = await this.loadCloudSnapshot();
    if (snapshot) return snapshot;
    const fresh = createInitialProgress();
    fresh.learnerName = this.displayName;
    return fresh;
  }

  /**
   * Persists ONLY the `learner_progress` JSONB snapshot without bulk-upserting
   * every `review_cards` row. Use for ordinary XP, lesson/skill, reading,
   * listening, writing, and post-RPC progress updates.
   */
  async saveSnapshot(progress: LearnerProgress): Promise<void> {
    const client = await this.requireAuthorizedClient();
    const sanitized = sanitizeProgressPayload(progress, this.displayName);

    const { error: progressError } = await client
      .from('learner_progress')
      .upsert(
        {
          user_id: this.userId,
          progress_data: sanitized,
        },
        { onConflict: 'user_id' }
      );

    if (progressError) {
      throw classifySupabaseError(progressError);
    }
  }

  /**
   * Upserts only the explicitly supplied `review_cards` rows (e.g., newly
   * enrolled cards from lessons, Kana mastery, Kanji study, or domain enroll).
   */
  async upsertReviewCards(entries: ReviewProgressEntry[]): Promise<void> {
    if (entries.length === 0) return;
    const client = await this.requireAuthorizedClient();
    const deduped = new Map<string, ReviewProgressEntry>();
    for (const entry of entries) {
      if (entry && typeof entry.itemId === 'string' && entry.itemId.trim().length > 0) {
        deduped.set(entry.itemId, entry);
      }
    }
    const cardRows = Array.from(deduped.values()).map((entry) => ({
      user_id: this.userId,
      item_id: entry.itemId,
      review_data: entry,
    }));

    if (cardRows.length === 0) return;
    const { error: cardsError } = await client
      .from('review_cards')
      .upsert(cardRows, { onConflict: 'user_id,item_id' });

    if (cardsError) {
      throw classifySupabaseError(cardsError);
    }
  }

  /**
   * Full sync used for initial account creation, explicit migration, or manual
   * full reconciliation. Writes `learner_progress` and all `review_cards`.
   */
  async save(progress: LearnerProgress): Promise<void> {
    const sanitized = sanitizeProgressPayload(progress, this.displayName);
    await this.saveSnapshot(sanitized);
    await this.upsertReviewCards(Object.values(sanitized.reviewEntries));
  }

  /**
   * Atomically updates the review card (with FSRS state) and records an integer
   * rating log (1=Again, 2=Hard, 3=Good, 4=Easy) via PostgreSQL RPC
   * `record_review_attempt`.
   */
  async recordReviewLog(
    itemId: string,
    rating: ReviewLogRating | ReviewLogRatingInt,
    updatedEntry: ReviewProgressEntry
  ): Promise<void> {
    const client = await this.requireAuthorizedClient();
    const ratingInt = reviewRatingToInt(rating);

    const { error } = await client.rpc('record_review_attempt', {
      p_item_id: itemId,
      p_rating: ratingInt,
      p_review_data: updatedEntry,
    });

    if (error) {
      throw classifySupabaseError(error);
    }
  }

  /**
   * Atomically clears cloud review_cards and resets learner_progress via
   * PostgreSQL RPC `reset_learner_progress`.
   */
  async reset(): Promise<LearnerProgress> {
    const client = await this.requireAuthorizedClient();
    const fresh = createInitialProgress();
    fresh.learnerName = this.displayName;

    const { error } = await client.rpc('reset_learner_progress', {
      p_fresh_progress: fresh,
    });

    if (error) {
      throw classifySupabaseError(error);
    }

    return fresh;
  }
}

export const guestProgressRepository = new GuestProgressRepository();
export const localProgressRepository = guestProgressRepository;
export const progressRepository: ProgressRepository = guestProgressRepository;
