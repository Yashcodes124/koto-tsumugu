import type { LearnerProgress } from '../types/adventure';
import { createInitialProgress } from '../utils/progression';
import { sanitizeProgressPayload } from '../utils/progressMigration';

export const GUEST_STORAGE_KEY = 'koto_adventure_progress_v1';
export const USER_CACHE_KEY_PREFIX = 'koto_adventure_progress_user_v1:';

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
