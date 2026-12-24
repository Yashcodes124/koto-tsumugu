import {
  createEmptyCard,
  fsrs,
  generatorParameters,
  Rating,
  State,
  type Card,
  type Grade,
} from 'ts-fsrs';
import type {
  FsrsCardStateCode,
  FsrsUserSettings,
  JlptTrack,
  ReviewContentType,
  ReviewHistoryEntry,
  ReviewProgressEntry,
  ReviewRatingInt,
  SerializedFsrsCard,
} from '../types/adventure';
import type { ReviewLogRating } from '../types/auth';

export const DEFAULT_DESIRED_RETENTION = 0.9;
export const MIN_DESIRED_RETENTION = 0.75;
export const MAX_DESIRED_RETENTION = 0.97;
export const DEFAULT_DAILY_NEW_CARD_LIMIT = 20;
export const MAX_REVIEW_HISTORY_ENTRIES = 5000;

export const FSRS_STATE_LABELS: Record<FsrsCardStateCode, string> = {
  0: 'New',
  1: 'Learning',
  2: 'Review',
  3: 'Relearning',
};

export interface FsrsRatingMeta {
  rating: ReviewRatingInt;
  key: ReviewLogRating;
  label: string;
  hint: string;
}

export const FSRS_RATING_OPTIONS: FsrsRatingMeta[] = [
  { rating: 1, key: 'again', label: 'Again', hint: 'Forgot / Reset step' },
  { rating: 2, key: 'hard', label: 'Hard', hint: 'Recalled with effort' },
  { rating: 3, key: 'good', label: 'Good', hint: 'Solid recall' },
  { rating: 4, key: 'easy', label: 'Easy', hint: 'Instant recall' },
];

export interface FsrsRatingPreview {
  rating: ReviewRatingInt;
  key: ReviewLogRating;
  label: string;
  intervalLabel: string;
  nextDueIso: string;
  scheduledDays: number;
  nextState: FsrsCardStateCode;
}

export type FsrsScheduleBucket =
  | 'new'
  | 'overdue'
  | 'due_now'
  | 'due_later_today'
  | 'scheduled';

export interface LocalDayBounds {
  dateKey: string;
  startOfDayMs: number;
  endOfDayMs: number;
}

export interface UpcomingWorkloadDay {
  dateKey: string;
  label: string;
  count: number;
}

export interface FsrsDashboardStats {
  totalCards: number;
  dueNowCount: number;
  dueTodayCount: number;
  overdueCount: number;
  newCount: number;
  learningCount: number;
  masteredCount: number;
  attentionCount: number;
  completedTodayCount: number;
  totalLoggedReviews: number;
  retentionPercent: number | null;
  estimatedMinutes: number;
  upcomingWorkload: UpcomingWorkloadDay[];
  attentionItemIds: string[];
}

export function clampDesiredRetention(value?: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_DESIRED_RETENTION;
  }
  const rounded = Math.round(value * 100) / 100;
  return Math.max(MIN_DESIRED_RETENTION, Math.min(MAX_DESIRED_RETENTION, rounded));
}

export function sanitizeFsrsSettings(
  raw?: Partial<FsrsUserSettings> | null
): FsrsUserSettings {
  const desiredRetention = clampDesiredRetention(raw?.desiredRetention);
  const dailyNewCardLimit =
    typeof raw?.dailyNewCardLimit === 'number' &&
    Number.isFinite(raw.dailyNewCardLimit)
      ? Math.max(5, Math.min(100, Math.round(raw.dailyNewCardLimit)))
      : DEFAULT_DAILY_NEW_CARD_LIMIT;
  return { desiredRetention, dailyNewCardLimit };
}

export function ratingIntToKey(rating: ReviewRatingInt): ReviewLogRating {
  if (rating === 1) return 'again';
  if (rating === 2) return 'hard';
  if (rating === 4) return 'easy';
  return 'good';
}

export function ratingKeyToInt(key: ReviewLogRating): ReviewRatingInt {
  if (key === 'again') return 1;
  if (key === 'hard') return 2;
  if (key === 'easy') return 4;
  return 3;
}

export function normalizeReviewRating(
  input: ReviewRatingInt | ReviewLogRating | boolean
): ReviewRatingInt {
  if (typeof input === 'boolean') return input ? 3 : 1;
  if (typeof input === 'string') return ratingKeyToInt(input);
  if (input === 1 || input === 2 || input === 3 || input === 4) return input;
  return 3;
}

export function createFsrsScheduler(
  desiredRetention = DEFAULT_DESIRED_RETENTION,
  options?: { enableFuzz?: boolean }
) {
  return fsrs(
    generatorParameters({
      request_retention: clampDesiredRetention(desiredRetention),
      enable_fuzz: options?.enableFuzz ?? false,
    })
  );
}

function toSafeDate(input: string | Date | null | undefined, fallback: Date): Date {
  if (input instanceof Date && Number.isFinite(input.getTime())) {
    return new Date(input.getTime());
  }
  if (typeof input === 'string') {
    const ms = Date.parse(input);
    if (Number.isFinite(ms)) return new Date(ms);
  }
  return new Date(fallback.getTime());
}

function toSafeStateCode(value: unknown): FsrsCardStateCode {
  if (value === State.Learning) return 1;
  if (value === State.Review) return 2;
  if (value === State.Relearning) return 3;
  return 0;
}

export function serializeFsrsCard(card: Card): SerializedFsrsCard {
  const dueDate =
    card.due instanceof Date && Number.isFinite(card.due.getTime())
      ? card.due
      : new Date();
  const lastReview =
    card.last_review instanceof Date && Number.isFinite(card.last_review.getTime())
      ? card.last_review.toISOString()
      : null;

  return {
    due: dueDate.toISOString(),
    stability: Number.isFinite(card.stability) ? Number(card.stability.toFixed(4)) : 0,
    difficulty: Number.isFinite(card.difficulty) ? Number(card.difficulty.toFixed(4)) : 0,
    scheduled_days: Number.isFinite(card.scheduled_days)
      ? Math.max(0, Math.round(card.scheduled_days))
      : 0,
    learning_steps: Number.isFinite(card.learning_steps)
      ? Math.max(0, Math.round(card.learning_steps))
      : 0,
    reps: Number.isFinite(card.reps) ? Math.max(0, Math.round(card.reps)) : 0,
    lapses: Number.isFinite(card.lapses) ? Math.max(0, Math.round(card.lapses)) : 0,
    state: toSafeStateCode(card.state),
    last_review: lastReview,
  };
}

export function deserializeFsrsCard(
  serialized?: SerializedFsrsCard | null,
  fallbackNow = new Date()
): Card {
  if (!serialized || typeof serialized !== 'object') {
    return createEmptyCard(fallbackNow);
  }
  const base = createEmptyCard(fallbackNow);
  const due = toSafeDate(serialized.due, fallbackNow);
  const lastReviewMs =
    typeof serialized.last_review === 'string'
      ? Date.parse(serialized.last_review)
      : NaN;

  return {
    due,
    stability:
      typeof serialized.stability === 'number' && Number.isFinite(serialized.stability)
        ? Math.max(0, serialized.stability)
        : base.stability,
    difficulty:
      typeof serialized.difficulty === 'number' && Number.isFinite(serialized.difficulty)
        ? Math.max(0, Math.min(10, serialized.difficulty))
        : base.difficulty,
    scheduled_days:
      typeof serialized.scheduled_days === 'number' &&
      Number.isFinite(serialized.scheduled_days)
        ? Math.max(0, serialized.scheduled_days)
        : 0,
    learning_steps:
      typeof serialized.learning_steps === 'number' &&
      Number.isFinite(serialized.learning_steps)
        ? Math.max(0, Math.round(serialized.learning_steps))
        : 0,
    reps:
      typeof serialized.reps === 'number' && Number.isFinite(serialized.reps)
        ? Math.max(0, Math.round(serialized.reps))
        : 0,
    lapses:
      typeof serialized.lapses === 'number' && Number.isFinite(serialized.lapses)
        ? Math.max(0, Math.round(serialized.lapses))
        : 0,
    state: toSafeStateCode(serialized.state),
    last_review: Number.isFinite(lastReviewMs) ? new Date(lastReviewMs) : undefined,
  };
}

export function createNewFsrsCardState(now = new Date()): SerializedFsrsCard {
  return serializeFsrsCard(createEmptyCard(now));
}

export function computeDerivedStrength(card: SerializedFsrsCard): number {
  if (card.state === State.New || card.reps === 0) return 1;
  if (card.state === State.Relearning) return 1;
  if (card.state === State.Learning) {
    return card.learning_steps >= 1 ? 2 : 1;
  }
  if (card.stability >= 21) return 5;
  if (card.stability >= 6) return 4;
  return 3;
}

/**
 * Safely migrates a legacy ReviewProgressEntry ({ strength, needsReview, lastReviewedAt, correctStreak })
 * into a full ts-fsrs-backed entry without discarding existing learner history.
 */
export function migrateLegacyReviewEntry(
  entry: ReviewProgressEntry,
  now = new Date(),
  meta?: { contentType?: ReviewContentType; jlptLevel?: JlptTrack }
): ReviewProgressEntry {
  const existingFsrs = entry.fsrs;
  if (
    existingFsrs &&
    typeof existingFsrs === 'object' &&
    typeof existingFsrs.due === 'string' &&
    Number.isFinite(Date.parse(existingFsrs.due))
  ) {
    const normalizedCard = serializeFsrsCard(deserializeFsrsCard(existingFsrs, now));
    return {
      ...entry,
      fsrs: normalizedCard,
      strength: computeDerivedStrength(normalizedCard),
      contentType: entry.contentType ?? meta?.contentType,
      jlptLevel: entry.jlptLevel ?? meta?.jlptLevel,
    };
  }

  // Legacy migration using ts-fsrs replay (never loses previous streaks/reviews)
  const scheduler = createFsrsScheduler(DEFAULT_DESIRED_RETENTION);
  const lastMs =
    typeof entry.lastReviewedAt === 'string' ? Date.parse(entry.lastReviewedAt) : NaN;

  if (!Number.isFinite(lastMs) && entry.correctStreak === 0 && entry.strength <= 1) {
    const freshCard = createNewFsrsCardState(now);
    return {
      ...entry,
      fsrs: freshCard,
      strength: 1,
      needsReview: true,
      contentType: entry.contentType ?? meta?.contentType,
      jlptLevel: entry.jlptLevel ?? meta?.jlptLevel,
    };
  }

  const anchorDate = Number.isFinite(lastMs)
    ? new Date(lastMs)
    : new Date(now.getTime() - 86_400_000);

  const syntheticGoodSteps = Math.max(
    1,
    Math.min(4, entry.correctStreak || entry.strength || 1)
  );
  let card = createEmptyCard(anchorDate);

  if (entry.needsReview && entry.correctStreak === 0 && entry.lastReviewedAt) {
    // Previously marked as forgotten: graduate once then lapse into Relearning
    card = scheduler.next(card, anchorDate, Rating.Easy).card;
    card = scheduler.next(card, anchorDate, Rating.Again).card;
  } else {
    let cursor = new Date(anchorDate.getTime());
    for (let i = 0; i < syntheticGoodSteps; i++) {
      const grade: Grade =
        i === syntheticGoodSteps - 1 && entry.strength >= 4
          ? Rating.Easy
          : Rating.Good;
      card = scheduler.next(card, cursor, grade).card;
      cursor = new Date(
        Math.min(now.getTime(), Math.max(cursor.getTime() + 600_000, card.due.getTime()))
      );
    }
    if (entry.needsReview) {
      // Preserve that the card was flagged as due by making due no later than now
      card = { ...card, due: new Date(Math.min(card.due.getTime(), now.getTime())) };
    }
  }

  const serialized = serializeFsrsCard(card);
  return {
    ...entry,
    fsrs: serialized,
    strength: computeDerivedStrength(serialized),
    needsReview: serialized.state === State.New || Date.parse(serialized.due) <= now.getTime(),
    contentType: entry.contentType ?? meta?.contentType,
    jlptLevel: entry.jlptLevel ?? meta?.jlptLevel,
  };
}

export function createEnrolledReviewEntry(
  itemId: string,
  now = new Date(),
  meta?: { contentType?: ReviewContentType; jlptLevel?: JlptTrack }
): ReviewProgressEntry {
  const fsrsCard = createNewFsrsCardState(now);
  return {
    itemId,
    strength: 1,
    needsReview: true,
    lastReviewedAt: null,
    correctStreak: 0,
    fsrs: fsrsCard,
    contentType: meta?.contentType,
    jlptLevel: meta?.jlptLevel,
    enrolledAt: now.toISOString(),
  };
}

export function formatFsrsInterval(
  targetDue: Date,
  now: Date,
  scheduledDays?: number
): string {
  const diffMs = Math.max(0, targetDue.getTime() - now.getTime());
  if (diffMs < 60_000) return '<1m';
  const diffMinutes = Math.round(diffMs / 60_000);
  if (diffMinutes < 60) return `${diffMinutes}m`;
  const diffHours = Math.round(diffMs / 3_600_000);
  if (diffHours < 24 && (!scheduledDays || scheduledDays < 1)) {
    return `${diffHours}h`;
  }
  const days =
    typeof scheduledDays === 'number' && scheduledDays >= 1
      ? Math.round(scheduledDays)
      : Math.max(1, Math.round(diffMs / 86_400_000));
  if (days < 30) return `${days}d`;
  if (days < 365) {
    const months = (days / 30).toFixed(1).replace(/\.0$/, '');
    return `${months}mo`;
  }
  const years = (days / 365).toFixed(1).replace(/\.0$/, '');
  return `${years}y`;
}

export function previewFsrsRatings(
  entry: ReviewProgressEntry,
  settings?: Partial<FsrsUserSettings> | null,
  now = new Date()
): Record<ReviewRatingInt, FsrsRatingPreview> {
  const cleanSettings = sanitizeFsrsSettings(settings);
  const scheduler = createFsrsScheduler(cleanSettings.desiredRetention);
  const migrated = migrateLegacyReviewEntry(entry, now);
  const card = deserializeFsrsCard(migrated.fsrs, now);
  const recordLog = scheduler.repeat(card, now);

  const buildPreview = (meta: FsrsRatingMeta): FsrsRatingPreview => {
    const item = recordLog[meta.rating as Grade];
    const nextDue = item.card.due;
    return {
      rating: meta.rating,
      key: meta.key,
      label: meta.label,
      intervalLabel: formatFsrsInterval(nextDue, now, item.card.scheduled_days),
      nextDueIso: nextDue.toISOString(),
      scheduledDays: item.card.scheduled_days,
      nextState: toSafeStateCode(item.card.state),
    };
  };

  return {
    1: buildPreview(FSRS_RATING_OPTIONS[0]),
    2: buildPreview(FSRS_RATING_OPTIONS[1]),
    3: buildPreview(FSRS_RATING_OPTIONS[2]),
    4: buildPreview(FSRS_RATING_OPTIONS[3]),
  };
}

export function scheduleFsrsReview(
  entry: ReviewProgressEntry,
  ratingInput: ReviewRatingInt | ReviewLogRating | boolean,
  settings?: Partial<FsrsUserSettings> | null,
  now = new Date(),
  timeZoneOffsetMinutes?: number
): {
  updatedEntry: ReviewProgressEntry;
  historyEntry: ReviewHistoryEntry;
  scheduledCard: SerializedFsrsCard;
} {
  const rating = normalizeReviewRating(ratingInput);
  const cleanSettings = sanitizeFsrsSettings(settings);
  const scheduler = createFsrsScheduler(cleanSettings.desiredRetention);
  const migrated = migrateLegacyReviewEntry(entry, now);
  const currentCard = deserializeFsrsCard(migrated.fsrs, now);
  const stateBefore = toSafeStateCode(currentCard.state);

  const outcome = scheduler.next(currentCard, now, rating as Grade);
  const scheduledCard = serializeFsrsCard(outcome.card);
  const { endOfDayMs } = getLocalDayBounds(now, timeZoneOffsetMinutes);
  const dueMs = Date.parse(scheduledCard.due);

  const updatedEntry: ReviewProgressEntry = {
    ...migrated,
    fsrs: scheduledCard,
    strength: computeDerivedStrength(scheduledCard),
    needsReview:
      scheduledCard.state === State.Relearning ||
      scheduledCard.state === State.Learning ||
      dueMs <= endOfDayMs,
    lastReviewedAt: now.toISOString(),
    correctStreak: rating === 1 ? 0 : migrated.correctStreak + 1,
  };

  const historyEntry: ReviewHistoryEntry = {
    itemId: migrated.itemId,
    rating,
    reviewedAt: now.toISOString(),
    stateBefore,
    scheduledDays: scheduledCard.scheduled_days,
  };

  return {
    updatedEntry,
    historyEntry,
    scheduledCard,
  };
}

/**
 * Computes timezone-aware calendar day boundaries.
 * When `timeZoneOffsetMinutes` is omitted, uses the host's local timezone.
 * When supplied (e.g. -480 for UTC-8, +540 for UTC+9), uses that exact fixed offset
 * so day-rollover & boundary tests remain 100% deterministic across machines.
 */
export function getLocalDayBounds(
  now = new Date(),
  timeZoneOffsetMinutes?: number
): LocalDayBounds {
  if (typeof timeZoneOffsetMinutes === 'number' && Number.isFinite(timeZoneOffsetMinutes)) {
    const offsetMs = timeZoneOffsetMinutes * 60_000;
    const shifted = new Date(now.getTime() + offsetMs);
    const y = shifted.getUTCFullYear();
    const m = shifted.getUTCMonth();
    const d = shifted.getUTCDate();
    const startUtc = Date.UTC(y, m, d, 0, 0, 0, 0) - offsetMs;
    const endUtc = Date.UTC(y, m, d, 23, 59, 59, 999) - offsetMs;
    const dateKey = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    return { dateKey, startOfDayMs: startUtc, endOfDayMs: endUtc };
  }

  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  const startOfDayMs = new Date(y, m, d, 0, 0, 0, 0).getTime();
  const endOfDayMs = new Date(y, m, d, 23, 59, 59, 999).getTime();
  const dateKey = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  return { dateKey, startOfDayMs, endOfDayMs };
}

export function getDateKeyForTimestamp(
  isoTimestamp: string,
  timeZoneOffsetMinutes?: number
): string | null {
  const ms = Date.parse(isoTimestamp);
  if (!Number.isFinite(ms)) return null;
  return getLocalDayBounds(new Date(ms), timeZoneOffsetMinutes).dateKey;
}

export function classifyFsrsCardSchedule(
  entry: ReviewProgressEntry,
  now = new Date(),
  timeZoneOffsetMinutes?: number
): FsrsScheduleBucket {
  const fsrsCard = entry.fsrs;
  if (!fsrsCard) {
    return entry.lastReviewedAt === null ? 'new' : entry.needsReview ? 'due_now' : 'scheduled';
  }
  if (fsrsCard.state === State.New && fsrsCard.reps === 0) {
    return 'new';
  }
  const { startOfDayMs, endOfDayMs } = getLocalDayBounds(now, timeZoneOffsetMinutes);
  const dueMs = Date.parse(fsrsCard.due);
  if (!Number.isFinite(dueMs)) return 'due_now';

  if (dueMs < startOfDayMs) return 'overdue';
  if (dueMs <= now.getTime()) return 'due_now';
  if (dueMs <= endOfDayMs) return 'due_later_today';
  return 'scheduled';
}

export function getCardRetrievability(
  entry: ReviewProgressEntry,
  settings?: Partial<FsrsUserSettings> | null,
  now = new Date()
): number | null {
  const fsrsCard = entry.fsrs;
  if (!fsrsCard || fsrsCard.state === State.New || fsrsCard.reps === 0) {
    return null;
  }
  const cleanSettings = sanitizeFsrsSettings(settings);
  const scheduler = createFsrsScheduler(cleanSettings.desiredRetention);
  const r = scheduler.retrievability(deserializeFsrsCard(fsrsCard, now), now);
  return Number.isFinite(r) ? Math.max(0, Math.min(1, r)) : null;
}

export function isCardRequiringAttention(
  entry: ReviewProgressEntry,
  now = new Date(),
  timeZoneOffsetMinutes?: number
): boolean {
  const fsrsCard = entry.fsrs;
  if (!fsrsCard || fsrsCard.state === State.New) return false;
  const bucket = classifyFsrsCardSchedule(entry, now, timeZoneOffsetMinutes);
  return (
    fsrsCard.state === State.Relearning ||
    fsrsCard.lapses >= 2 ||
    (fsrsCard.state === State.Review && fsrsCard.difficulty >= 7.5) ||
    bucket === 'overdue'
  );
}

export function computeFsrsStatistics(
  entries: ReviewProgressEntry[],
  history: ReviewHistoryEntry[],
  now = new Date(),
  timeZoneOffsetMinutes?: number,
  dailyNewCardLimit = DEFAULT_DAILY_NEW_CARD_LIMIT
): FsrsDashboardStats {
  const todayBounds = getLocalDayBounds(now, timeZoneOffsetMinutes);
  let dueNowCount = 0;
  let dueTodayCount = 0;
  let overdueCount = 0;
  let newCount = 0;
  let learningCount = 0;
  let masteredCount = 0;
  const attentionItemIds: string[] = [];

  // Initialize 7-day forecast starting from today's local date
  const dayBuckets: UpcomingWorkloadDay[] = [];
  const dayCountMap = new Map<string, number>();
  for (let offset = 0; offset < 7; offset++) {
    const dayDate = new Date(now.getTime() + offset * 86_400_000);
    const bounds = getLocalDayBounds(dayDate, timeZoneOffsetMinutes);
    const label =
      offset === 0
        ? 'Today'
        : offset === 1
          ? 'Tomorrow'
          : new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(
              new Date(bounds.startOfDayMs + 43_200_000)
            );
    dayBuckets.push({ dateKey: bounds.dateKey, label, count: 0 });
    dayCountMap.set(bounds.dateKey, 0);
  }

  for (const rawEntry of entries) {
    const entry = rawEntry.fsrs ? rawEntry : migrateLegacyReviewEntry(rawEntry, now);
    const bucket = classifyFsrsCardSchedule(entry, now, timeZoneOffsetMinutes);
    const state = entry.fsrs?.state ?? 0;
    const stability = entry.fsrs?.stability ?? 0;

    if (bucket === 'new') {
      newCount += 1;
    } else if (bucket === 'overdue') {
      overdueCount += 1;
      dueNowCount += 1;
      dueTodayCount += 1;
      dayCountMap.set(todayBounds.dateKey, (dayCountMap.get(todayBounds.dateKey) ?? 0) + 1);
    } else if (bucket === 'due_now') {
      dueNowCount += 1;
      dueTodayCount += 1;
      dayCountMap.set(todayBounds.dateKey, (dayCountMap.get(todayBounds.dateKey) ?? 0) + 1);
    } else if (bucket === 'due_later_today') {
      dueTodayCount += 1;
      dayCountMap.set(todayBounds.dateKey, (dayCountMap.get(todayBounds.dateKey) ?? 0) + 1);
    } else if (entry.fsrs?.due) {
      const dueDateKey = getDateKeyForTimestamp(entry.fsrs.due, timeZoneOffsetMinutes);
      if (dueDateKey && dayCountMap.has(dueDateKey)) {
        dayCountMap.set(dueDateKey, (dayCountMap.get(dueDateKey) ?? 0) + 1);
      }
    }

    if (state === State.Learning || state === State.Relearning) {
      learningCount += 1;
    }
    if (state === State.Review && stability >= 21) {
      masteredCount += 1;
    }
    if (isCardRequiringAttention(entry, now, timeZoneOffsetMinutes)) {
      attentionItemIds.push(entry.itemId);
    }
  }

  const upcomingWorkload = dayBuckets.map((day) => ({
    ...day,
    count: dayCountMap.get(day.dateKey) ?? 0,
  }));

  let completedTodayCount = 0;
  let recalledCount = 0;
  for (const log of history) {
    const dateKey = getDateKeyForTimestamp(log.reviewedAt, timeZoneOffsetMinutes);
    if (dateKey === todayBounds.dateKey) {
      completedTodayCount += 1;
    }
    if (log.rating >= 2) {
      recalledCount += 1;
    }
  }

  const totalLoggedReviews = history.length;
  const retentionPercent =
    totalLoggedReviews > 0
      ? Math.round((recalledCount / totalLoggedReviews) * 100)
      : null;

  const activeSessionLoad =
    dueNowCount + Math.min(newCount, Math.max(0, dailyNewCardLimit));
  const estimatedMinutes =
    activeSessionLoad === 0 ? 0 : Math.max(1, Math.ceil(activeSessionLoad * 0.4));

  return {
    totalCards: entries.length,
    dueNowCount,
    dueTodayCount,
    overdueCount,
    newCount,
    learningCount,
    masteredCount,
    attentionCount: attentionItemIds.length,
    completedTodayCount,
    totalLoggedReviews,
    retentionPercent,
    estimatedMinutes,
    upcomingWorkload,
    attentionItemIds,
  };
}
