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
  sanitizeProgressPayload,
  sanitizeReviewEntryPayload,
} from '../utils/progressMigration';
import {
  GuestProgressRepository,
  type ProgressRepository,
} from './guestProgressStorage';
import { RepositoryError, reviewRatingToInt } from './progressReconciliation';

// Re-export cohesive submodules to preserve existing public module API
export {
  GUEST_STORAGE_KEY,
  USER_CACHE_KEY_PREFIX,
  getUserCacheStorageKey,
  saveUserCacheSync,
  loadUserCacheSync,
  clearUserCache,
  type ProgressRepository,
  GuestProgressRepository,
  LocalStorageProgressRepository,
  loadProgressSync,
  saveProgressSync,
  clearGuestLocalProgress,
} from './guestProgressStorage';

export {
  type AuthenticatedHydrationResult,
  reconcileAuthenticatedProgress,
  resolveAuthenticatedOfflineFallback,
  type ReviewSubmissionOutcome,
  ReviewSubmissionGuard,
  type RepositoryErrorCode,
  RepositoryError,
  reviewRatingToInt,
} from './progressReconciliation';

export const REVIEW_LOGS_PAGE_SIZE = 200;
export const REVIEW_LOGS_MAX_PAGES = Math.ceil(
  MAX_REVIEW_HISTORY_ENTRIES / REVIEW_LOGS_PAGE_SIZE
);
export const REVIEW_LOGS_LOAD_LIMIT = MAX_REVIEW_HISTORY_ENTRIES;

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

    const cardRows = Array.isArray(cardsRes.data) ? cardsRes.data : [];
    const hasProgressSnapshot = Boolean(progressRes.data?.progress_data);
    const hasOrphanReviewData =
      cardRows.length > 0 ||
      paginatedLogs.entries.length > 0 ||
      paginatedLogs.truncated;

    if (!hasProgressSnapshot && !hasOrphanReviewData) {
      return null;
    }

    const sanitized = hasProgressSnapshot
      ? sanitizeProgressPayload(progressRes.data!.progress_data, this.displayName)
      : sanitizeProgressPayload(
          { ...createInitialProgress(), learnerName: this.displayName },
          this.displayName
        );

    if (cardRows.length > 0) {
      const mergedCards: Record<string, ReviewProgressEntry> = {
        ...sanitized.reviewEntries,
      };
      for (const row of cardRows) {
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

  async save(progress: LearnerProgress): Promise<void> {
    const sanitized = sanitizeProgressPayload(progress, this.displayName);
    await this.saveSnapshot(sanitized);
    await this.upsertReviewCards(Object.values(sanitized.reviewEntries));
  }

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
