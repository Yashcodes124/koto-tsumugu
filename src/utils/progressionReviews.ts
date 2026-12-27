import type {
  FsrsUserSettings,
  JlptTrack,
  LearnerProgress,
  ReviewContentType,
  ReviewProgressEntry,
  ReviewRatingInt,
} from '../types/adventure';
import type { ReviewLogRating } from '../types/auth';
import { ALL_REVIEW_SEEDS } from '../data/curriculum';
import {
  classifyFsrsCardSchedule,
  createEnrolledReviewEntry,
  MAX_REVIEW_HISTORY_ENTRIES,
  migrateLegacyReviewEntry,
  normalizeReviewRating,
  sanitizeFsrsSettings,
  scheduleFsrsReview,
  type FsrsScheduleBucket,
} from './fsrsEngine';
import {
  getCatalogItem,
  getCatalogItemsByDomain,
  isCatalogItemAlreadyEnrolled,
  type ReviewCatalogItem,
} from './reviewCatalog';
import { applyDailyRollover, resolveLocalIsoDate } from './progressionDates';
import { evaluateAchievements } from './progressionCore';

const REVIEW_XP_BY_RATING: Record<ReviewRatingInt, number> = {
  1: 4,
  2: 8,
  3: 10,
  4: 12,
};

export function enrollCatalogItems(
  progress: LearnerProgress,
  itemIds: string[],
  nowIso = new Date().toISOString()
): { progress: LearnerProgress; addedCount: number } {
  const nowDate = new Date(Date.parse(nowIso) || Date.now());
  const nextEntries: Record<string, ReviewProgressEntry> = {
    ...progress.reviewEntries,
  };
  let addedCount = 0;

  for (const itemId of itemIds) {
    const catalogItem = getCatalogItem(itemId);
    if (!catalogItem) continue;
    if (isCatalogItemAlreadyEnrolled(catalogItem, nextEntries)) continue;
    nextEntries[catalogItem.id] = createEnrolledReviewEntry(catalogItem.id, nowDate, {
      contentType: catalogItem.contentType,
      jlptLevel: catalogItem.jlptLevel,
    });
    addedCount += 1;
  }

  if (addedCount === 0) {
    return { progress, addedCount: 0 };
  }

  return {
    progress: {
      ...progress,
      reviewEntries: nextEntries,
    },
    addedCount,
  };
}

export function enrollDomainItems(
  progress: LearnerProgress,
  contentType: ReviewContentType | 'all',
  track: JlptTrack | 'All' = 'All',
  count = 5,
  nowIso = new Date().toISOString()
): { progress: LearnerProgress; addedCount: number } {
  const candidates = getCatalogItemsByDomain(contentType, track);
  const toAdd: string[] = [];
  const tempEntries = { ...progress.reviewEntries };

  for (const candidate of candidates) {
    if (toAdd.length >= Math.max(1, count)) break;
    if (isCatalogItemAlreadyEnrolled(candidate, tempEntries)) continue;
    toAdd.push(candidate.id);
    // Mark tentatively inside tempEntries to guarantee uniqueness in the same batch
    tempEntries[candidate.id] = createEnrolledReviewEntry(candidate.id);
  }

  return enrollCatalogItems(progress, toAdd, nowIso);
}

export function updateFsrsSettings(
  progress: LearnerProgress,
  settings: Partial<FsrsUserSettings>
): LearnerProgress {
  return {
    ...progress,
    fsrsSettings: sanitizeFsrsSettings({
      ...progress.fsrsSettings,
      ...settings,
    }),
  };
}

export function recordReviewResult(
  progress: LearnerProgress,
  itemId: string,
  ratingInput: ReviewRatingInt | ReviewLogRating | boolean,
  nowIso = new Date().toISOString(),
  timeZoneOffsetMinutes?: number
): LearnerProgress {
  const rating = normalizeReviewRating(ratingInput);
  const nowMs = Date.parse(nowIso);
  const nowDate = Number.isFinite(nowMs) ? new Date(nowMs) : new Date();
  const catalogItem = getCatalogItem(itemId);

  const existing =
    progress.reviewEntries[itemId] ??
    createEnrolledReviewEntry(itemId, nowDate, {
      contentType: catalogItem?.contentType ?? 'vocabulary',
      jlptLevel: catalogItem?.jlptLevel ?? 'Foundation',
    });

  const settings = sanitizeFsrsSettings(progress.fsrsSettings);
  const { updatedEntry, historyEntry } = scheduleFsrsReview(
    existing,
    rating,
    settings,
    nowDate,
    timeZoneOffsetMinutes
  );

  const xpDelta = REVIEW_XP_BY_RATING[rating] ?? 10;
  const prevHistory = Array.isArray(progress.reviewHistory)
    ? progress.reviewHistory
    : [];
  const nextHistory = [historyEntry, ...prevHistory].slice(
    0,
    MAX_REVIEW_HISTORY_ENTRIES
  );

  const today = resolveLocalIsoDate(nowIso);
  const rolled = applyDailyRollover(progress, today);

  const updated: LearnerProgress = {
    ...rolled,
    xp: rolled.xp + xpDelta,
    dailyXp: rolled.dailyXp + xpDelta,
    reviewEntries: {
      ...rolled.reviewEntries,
      [itemId]: updatedEntry,
    },
    reviewHistory: nextHistory,
  };

  return evaluateAchievements(updated).updatedProgress;
}

export interface ReviewDeckItem {
  seed: {
    id: string;
    japanese: string;
    romaji: string;
    english: string;
    category: string;
    exampleSentence: string;
    exampleEnglish: string;
    lessonId: string;
  };
  catalog: ReviewCatalogItem;
  entry: ReviewProgressEntry;
  scheduleBucket: FsrsScheduleBucket;
  isDueForSession: boolean;
  isDueToday: boolean;
}

const BUCKET_PRIORITY: Record<FsrsScheduleBucket, number> = {
  overdue: 0,
  due_now: 1,
  new: 2,
  due_later_today: 3,
  scheduled: 4,
};

export function getReviewDeck(
  progress: LearnerProgress,
  now = new Date(),
  timeZoneOffsetMinutes?: number
): ReviewDeckItem[] {
  const unlockedIds = new Set<string>(Object.keys(progress.reviewEntries));

  for (const seed of ALL_REVIEW_SEEDS) {
    if (progress.completedLessons[seed.lessonId]) {
      unlockedIds.add(seed.id);
    }
  }

  const deck: ReviewDeckItem[] = [];
  for (const itemId of unlockedIds) {
    const catalog = getCatalogItem(itemId);
    if (!catalog) continue;
    const rawEntry =
      progress.reviewEntries[itemId] ??
      createEnrolledReviewEntry(itemId, now, {
        contentType: catalog.contentType,
        jlptLevel: catalog.jlptLevel,
      });

    const entry = migrateLegacyReviewEntry(rawEntry, now, {
      contentType: catalog.contentType,
      jlptLevel: catalog.jlptLevel,
    });
    const scheduleBucket = classifyFsrsCardSchedule(
      entry,
      now,
      timeZoneOffsetMinutes
    );

    deck.push({
      seed: {
        id: catalog.id,
        japanese: catalog.japanese,
        romaji: catalog.romaji,
        english: catalog.english,
        category: catalog.categoryLabel,
        exampleSentence: catalog.exampleSentence,
        exampleEnglish: catalog.exampleEnglish,
        lessonId: catalog.lessonId ?? '',
      },
      catalog,
      entry,
      scheduleBucket,
      isDueForSession:
        scheduleBucket === 'overdue' ||
        scheduleBucket === 'due_now' ||
        scheduleBucket === 'new',
      isDueToday: scheduleBucket !== 'scheduled',
    });
  }

  return deck.sort((a, b) => {
    const pDiff =
      BUCKET_PRIORITY[a.scheduleBucket] - BUCKET_PRIORITY[b.scheduleBucket];
    if (pDiff !== 0) return pDiff;
    const dueA = Date.parse(a.entry.fsrs?.due ?? '') || 0;
    const dueB = Date.parse(b.entry.fsrs?.due ?? '') || 0;
    return dueA - dueB;
  });
}

/**
 * Single source of truth for due Kanji count derived from the ts-fsrs review deck.
 */
export function getFsrsDueKanjiCount(
  progress: LearnerProgress,
  now = new Date(),
  timeZoneOffsetMinutes?: number
): number {
  return getReviewDeck(progress, now, timeZoneOffsetMinutes).filter(
    (item) => item.catalog.contentType === 'kanji' && item.isDueForSession
  ).length;
}
