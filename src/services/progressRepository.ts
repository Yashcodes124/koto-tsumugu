import type { LearnerProgress } from '../types/adventure';
import { createInitialProgress } from '../utils/progression';

const STORAGE_KEY = 'koto_adventure_progress_v1';

/**
 * Abstract repository contract so a Supabase implementation can be swapped in
 * cleanly without modifying UI components or progression logic.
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
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<LearnerProgress>;
    return {
      ...fallback,
      ...parsed,
      completedLessons: parsed.completedLessons ?? fallback.completedLessons,
      reviewEntries:
        parsed.reviewEntries && Object.keys(parsed.reviewEntries).length > 0
          ? parsed.reviewEntries
          : fallback.reviewEntries,
      unlockedAchievementIds: Array.isArray(parsed.unlockedAchievementIds)
        ? parsed.unlockedAchievementIds
        : fallback.unlockedAchievementIds,
    };
  } catch {
    return fallback;
  }
}

export function saveProgressSync(progress: LearnerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota issues in restricted preview frames
  }
}

export const progressRepository: ProgressRepository =
  new LocalStorageProgressRepository();
