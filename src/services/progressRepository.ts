import type { SupabaseClient } from '@supabase/supabase-js';
import type { LearnerProgress, ReviewProgressEntry } from '../types/adventure';
import type { ReviewLogRating } from '../types/auth';
import { supabase as defaultSupabaseClient } from '../lib/supabaseClient';
import { createInitialProgress } from '../utils/progression';
import { sanitizeProgressPayload } from '../utils/progressMigration';

export const GUEST_STORAGE_KEY = 'koto_adventure_progress_v1';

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
 * Abstract repository contract shared by both local guest storage and
 * authenticated Supabase cloud storage.
 */
export interface ProgressRepository {
  load(): Promise<LearnerProgress>;
  save(progress: LearnerProgress): Promise<void>;
  reset(): Promise<LearnerProgress>;
}

export class LocalStorageProgressRepository implements ProgressRepository {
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

/**
 * Supabase-backed ProgressRepository scoped strictly to a single authenticated
 * user_id. Verifies active session ownership before mutating cloud records and
 * never overwrites existing cloud progress with empty initial state.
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

    const [progressRes, cardsRes] = await Promise.all([
      client
        .from('learner_progress')
        .select('progress_data')
        .eq('user_id', this.userId)
        .maybeSingle(),
      client
        .from('review_cards')
        .select('item_id, review_data')
        .eq('user_id', this.userId),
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

    // Overlay authoritative review_cards rows if present
    if (Array.isArray(cardsRes.data) && cardsRes.data.length > 0) {
      const mergedCards: Record<string, ReviewProgressEntry> = {
        ...sanitized.reviewEntries,
      };
      for (const row of cardsRes.data) {
        if (row.item_id && row.review_data && typeof row.review_data === 'object') {
          const card = row.review_data as Partial<ReviewProgressEntry>;
          mergedCards[row.item_id] = {
            itemId: row.item_id,
            strength:
              typeof card.strength === 'number'
                ? Math.max(0, Math.min(5, Math.round(card.strength)))
                : 1,
            needsReview: Boolean(card.needsReview),
            lastReviewedAt:
              typeof card.lastReviewedAt === 'string'
                ? card.lastReviewedAt
                : null,
            correctStreak:
              typeof card.correctStreak === 'number'
                ? Math.max(0, Math.round(card.correctStreak))
                : 0,
          };
        }
      }
      sanitized.reviewEntries = mergedCards;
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

  async save(progress: LearnerProgress): Promise<void> {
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

    // Sync review_cards rows in batch
    const cardRows = Object.values(sanitized.reviewEntries).map((entry) => ({
      user_id: this.userId,
      item_id: entry.itemId,
      review_data: entry,
    }));

    if (cardRows.length > 0) {
      const { error: cardsError } = await client
        .from('review_cards')
        .upsert(cardRows, { onConflict: 'user_id,item_id' });

      if (cardsError) {
        throw classifySupabaseError(cardsError);
      }
    }
  }

  async recordReviewLog(
    itemId: string,
    rating: ReviewLogRating,
    updatedEntry: ReviewProgressEntry
  ): Promise<void> {
    const client = await this.requireAuthorizedClient();

    const [cardRes, logRes] = await Promise.all([
      client.from('review_cards').upsert(
        {
          user_id: this.userId,
          item_id: itemId,
          review_data: updatedEntry,
        },
        { onConflict: 'user_id,item_id' }
      ),
      client.from('review_logs').insert({
        user_id: this.userId,
        item_id: itemId,
        rating,
      }),
    ]);

    if (cardRes.error) {
      throw classifySupabaseError(cardRes.error);
    }
    if (logRes.error) {
      throw classifySupabaseError(logRes.error);
    }
  }

  async reset(): Promise<LearnerProgress> {
    const client = await this.requireAuthorizedClient();
    const fresh = createInitialProgress();
    fresh.learnerName = this.displayName;

    const { error: delCardsErr } = await client
      .from('review_cards')
      .delete()
      .eq('user_id', this.userId);

    if (delCardsErr) {
      throw classifySupabaseError(delCardsErr);
    }

    await this.save(fresh);
    return fresh;
  }
}

export const localProgressRepository = new LocalStorageProgressRepository();
export const progressRepository: ProgressRepository = localProgressRepository;
