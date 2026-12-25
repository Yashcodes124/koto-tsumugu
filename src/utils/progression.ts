import type {
  AchievementDefinition,
  FsrsUserSettings,
  JlptTrack,
  LearnerProgress,
  LessonDefinition,
  LessonStatus,
  RegionId,
  ReviewContentType,
  ReviewProgressEntry,
  ReviewRatingInt,
} from '../types/adventure';
import type { ReviewLogRating } from '../types/auth';
import type {
  JlptMockRecord,
  KanjiProgressRecord,
  SkillDomain,
  SkillMasteryData,
} from '../types/curriculum';
import { ACHIEVEMENTS, ALL_REVIEW_SEEDS, LESSONS, WORLD_REGIONS } from '../data/curriculum';
import { ALL_KANJI } from '../data/kanji';
import {
  classifyFsrsCardSchedule,
  createEnrolledReviewEntry,
  DEFAULT_DESIRED_RETENTION,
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

export const SKILL_DOMAINS: SkillDomain[] = [
  'kana',
  'vocabulary',
  'grammar',
  'kanji',
  'reading',
  'listening',
  'speaking',
  'writing',
];

export interface LearnerRank {
  level: number;
  title: string;
  japaneseTitle: string;
  currentLevelXp: number;
  nextLevelXp: number;
  percentToNext: number;
}

const RANK_TITLES: { level: number; minXp: number; title: string; japaneseTitle: string }[] = [
  { level: 1, minXp: 0, title: 'Harbor Arrival', japaneseTitle: '港の旅人' },
  { level: 2, minXp: 60, title: 'Kana Seeker', japaneseTitle: 'かなの探検家' },
  { level: 3, minXp: 150, title: 'Market Conversationalist', japaneseTitle: '市場の話し手' },
  { level: 4, minXp: 280, title: 'Village Storyteller', japaneseTitle: '里の語り部' },
  { level: 5, minXp: 440, title: 'Sakura Scholar', japaneseTitle: 'さくら学者' },
  { level: 6, minXp: 700, title: 'Kyoto Pathfinder', japaneseTitle: '京都の道しるべ' },
  { level: 7, minXp: 1100, title: 'Alpine Linguist', japaneseTitle: '山道の達人' },
  { level: 8, minXp: 1600, title: 'Summit Traveler', japaneseTitle: '富士の旅人' },
];

export function createDefaultSkillMastery(): SkillMasteryData {
  return {
    kanaMasteredIds: [],
    skillStats: {
      kana: { attempts: 0, correct: 0 },
      vocabulary: { attempts: 0, correct: 0 },
      grammar: { attempts: 0, correct: 0 },
      kanji: { attempts: 0, correct: 0 },
      reading: { attempts: 0, correct: 0 },
      listening: { attempts: 0, correct: 0 },
      speaking: { attempts: 0, correct: 0 },
      writing: { attempts: 0, correct: 0 },
    },
    jlptMockHistory: {},
    jlptMockAwardedLevels: [],
    kanjiProgress: {},
    dailyKanjiTarget: 5,
    dailyKanjiDate: '',
    dailyKanjiIds: [],
    kanjiAssessmentsPassed: {},
    kanjiAssessmentAwardedLevels: [],
    readingAnswers: {},
    listeningAnswers: {},
    kanaAwardedIds: [],
    kanjiStudiedIds: [],
    speakingCompletedIds: [],
    practiceAwardedIds: [],
    practiceCompletedSessionIds: [],
    writingCompletedIds: [],
    writingDrafts: {},
    writingChecklist: {},
  };
}

function sanitizeLevelList(raw: unknown): ('N5' | 'N4' | 'N3')[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set<'N5' | 'N4' | 'N3'>();
  for (const item of raw) {
    if (item === 'N5' || item === 'N4' || item === 'N3') {
      valid.add(item);
    }
  }
  return Array.from(valid);
}

export function ensureSkillMastery(progress: LearnerProgress): SkillMasteryData {
  const base = createDefaultSkillMastery();
  if (!progress.skillMastery) return base;
  return {
    kanaMasteredIds: Array.isArray(progress.skillMastery.kanaMasteredIds)
      ? progress.skillMastery.kanaMasteredIds
      : [],
    skillStats: {
      ...base.skillStats,
      ...(progress.skillMastery.skillStats ?? {}),
    },
    jlptMockHistory: {
      ...(progress.skillMastery.jlptMockHistory ?? {}),
    },
    jlptMockAwardedLevels: sanitizeLevelList(
      progress.skillMastery.jlptMockAwardedLevels
    ),
    kanjiProgress: {
      ...(progress.skillMastery.kanjiProgress ?? {}),
    },
    dailyKanjiTarget:
      typeof progress.skillMastery.dailyKanjiTarget === 'number' &&
      Number.isFinite(progress.skillMastery.dailyKanjiTarget)
        ? Math.max(1, Math.min(20, Math.round(progress.skillMastery.dailyKanjiTarget)))
        : 5,
    dailyKanjiDate:
      typeof progress.skillMastery.dailyKanjiDate === 'string'
        ? progress.skillMastery.dailyKanjiDate
        : '',
    dailyKanjiIds: Array.isArray(progress.skillMastery.dailyKanjiIds)
      ? progress.skillMastery.dailyKanjiIds
      : [],
    kanjiAssessmentsPassed: {
      ...(progress.skillMastery.kanjiAssessmentsPassed ?? {}),
    },
    kanjiAssessmentAwardedLevels: sanitizeLevelList(
      progress.skillMastery.kanjiAssessmentAwardedLevels
    ),
    readingAnswers: {
      ...(progress.skillMastery.readingAnswers ?? {}),
    },
    listeningAnswers: {
      ...(progress.skillMastery.listeningAnswers ?? {}),
    },
    kanaAwardedIds: Array.isArray(progress.skillMastery.kanaAwardedIds)
      ? progress.skillMastery.kanaAwardedIds
      : [],
    kanjiStudiedIds: Array.isArray(progress.skillMastery.kanjiStudiedIds)
      ? progress.skillMastery.kanjiStudiedIds
      : [],
    speakingCompletedIds: Array.isArray(progress.skillMastery.speakingCompletedIds)
      ? progress.skillMastery.speakingCompletedIds
      : [],
    practiceAwardedIds: Array.isArray(progress.skillMastery.practiceAwardedIds)
      ? progress.skillMastery.practiceAwardedIds
      : [],
    practiceCompletedSessionIds: Array.isArray(
      progress.skillMastery.practiceCompletedSessionIds
    )
      ? progress.skillMastery.practiceCompletedSessionIds
      : [],
    writingCompletedIds: Array.isArray(progress.skillMastery.writingCompletedIds)
      ? progress.skillMastery.writingCompletedIds
      : [],
    writingDrafts: {
      ...(progress.skillMastery.writingDrafts ?? {}),
    },
    writingChecklist: {
      ...(progress.skillMastery.writingChecklist ?? {}),
    },
  };
}

export function createInitialProgress(todayIso = getTodayIsoDate()): LearnerProgress {
  // Seed two introductory harbor review cards with fresh ts-fsrs State.New cards
  const starterReviewIds = ['rev-umi', 'rev-konnichiwa'];
  const now = new Date();
  const reviewEntries: LearnerProgress['reviewEntries'] = {};
  for (const id of starterReviewIds) {
    const catalogItem = getCatalogItem(id);
    reviewEntries[id] = createEnrolledReviewEntry(id, now, {
      contentType: catalogItem?.contentType ?? 'vocabulary',
      jlptLevel: catalogItem?.jlptLevel ?? 'Foundation',
    });
  }

  return {
    learnerName: 'Traveler',
    xp: 0,
    dailyXp: 0,
    dailyGoalXp: 50,
    streakDays: 1,
    completedLessons: {},
    practiceSessionsCompleted: 0,
    speakingSessionsCompleted: 0,
    reviewEntries,
    unlockedAchievementIds: [],
    lastActiveDate: todayIso,
    skillMastery: createDefaultSkillMastery(),
    fsrsSettings: sanitizeFsrsSettings({ desiredRetention: DEFAULT_DESIRED_RETENTION }),
    reviewHistory: [],
  };
}

const LOCAL_ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function getTodayIsoDate(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Resolves a Date, ISO timestamp string, or YYYY-MM-DD string to a consistent
 * local calendar date (`YYYY-MM-DD`). Never mixes UTC string slicing with local dates.
 */
export function resolveLocalIsoDate(nowOrIso?: Date | string): string {
  if (!nowOrIso) return getTodayIsoDate();
  if (nowOrIso instanceof Date) {
    return Number.isFinite(nowOrIso.getTime())
      ? getTodayIsoDate(nowOrIso)
      : getTodayIsoDate();
  }
  const trimmed = nowOrIso.trim();
  if (LOCAL_ISO_DATE_RE.test(trimmed)) return trimmed;
  const parsed = Date.parse(trimmed);
  if (!Number.isFinite(parsed)) return getTodayIsoDate();
  return getTodayIsoDate(new Date(parsed));
}

function parseLocalIsoToDayNumber(isoDate: string): number | null {
  if (!LOCAL_ISO_DATE_RE.test(isoDate)) return null;
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) {
    return null;
  }
  const check = new Date(Date.UTC(y, m - 1, d));
  if (
    check.getUTCFullYear() !== y ||
    check.getUTCMonth() !== m - 1 ||
    check.getUTCDate() !== d
  ) {
    return null;
  }
  return Math.floor(check.getTime() / 86_400_000);
}

/**
 * Computes signed whole calendar-day difference: `toIso - fromIso`.
 * Returns `null` if either date is uninitialized or malformed.
 */
export function diffCalendarDays(
  fromIso: string | undefined | null,
  toIso: string
): number | null {
  if (!fromIso) return null;
  const fromDay = parseLocalIsoToDayNumber(fromIso);
  const toDay = parseLocalIsoToDayNumber(toIso);
  if (fromDay === null || toDay === null) return null;
  return toDay - fromDay;
}

/**
 * Passive read/sanitization rollover: resets stale `dailyXp` when the local
 * calendar date has advanced and resets `streakDays` to 1 after one or more
 * missed calendar days. Preserves `lastActiveDate` when `diff === 1` so the
 * learner's first real activity on the consecutive day still increments the streak.
 */
export function normalizeDailyStateForRead(
  progress: LearnerProgress,
  todayIso = getTodayIsoDate()
): LearnerProgress {
  const safeToday = resolveLocalIsoDate(todayIso);
  const diff = diffCalendarDays(progress.lastActiveDate, safeToday);

  if (diff === null) {
    return {
      ...progress,
      dailyXp: 0,
      streakDays: Math.max(1, progress.streakDays || 1),
      lastActiveDate: safeToday,
    };
  }
  if (diff <= 0) {
    return {
      ...progress,
      streakDays: Math.max(1, progress.streakDays || 1),
    };
  }
  if (diff === 1) {
    return {
      ...progress,
      dailyXp: 0,
      streakDays: Math.max(1, progress.streakDays || 1),
    };
  }
  // diff > 1: missed at least one full calendar day
  return {
    ...progress,
    dailyXp: 0,
    streakDays: 1,
  };
}

/**
 * Central pure daily-rollover helper applied before every XP/activity mutator.
 * - Uninitialized/invalid `lastActiveDate`: resets `dailyXp` to 0, keeps streak >= 1, sets today.
 * - Same day (`diff === 0`): preserves `dailyXp` and `streakDays`.
 * - Next consecutive day (`diff === 1`): resets `dailyXp` to 0, advances `streakDays` by +1, sets today.
 * - Missed >= 1 calendar day (`diff > 1`): resets `dailyXp` to 0, resets `streakDays` to 1, sets today.
 * - Clock skew (`diff < 0`): preserves `dailyXp` and `streakDays` safely.
 */
export function applyDailyRollover(
  progress: LearnerProgress,
  todayIso = getTodayIsoDate()
): LearnerProgress {
  const safeToday = resolveLocalIsoDate(todayIso);
  const baseStreak = Math.max(1, progress.streakDays || 1);
  const diff = diffCalendarDays(progress.lastActiveDate, safeToday);

  if (diff === null) {
    return {
      ...progress,
      dailyXp: 0,
      streakDays: baseStreak,
      lastActiveDate: safeToday,
    };
  }
  if (diff === 0) {
    return {
      ...progress,
      streakDays: baseStreak,
      lastActiveDate: safeToday,
    };
  }
  if (diff === 1) {
    return {
      ...progress,
      dailyXp: 0,
      streakDays: baseStreak + 1,
      lastActiveDate: safeToday,
    };
  }
  if (diff > 1) {
    return {
      ...progress,
      dailyXp: 0,
      streakDays: 1,
      lastActiveDate: safeToday,
    };
  }
  // diff < 0 (future stored date due to clock/timezone shift): do not wipe state
  return {
    ...progress,
    streakDays: baseStreak,
  };
}

export function computeLearnerRank(xp: number): LearnerRank {
  const safeXp = Math.max(0, Math.floor(xp));
  let current = RANK_TITLES[0];
  let next = RANK_TITLES[1];

  for (let i = 0; i < RANK_TITLES.length; i++) {
    if (safeXp >= RANK_TITLES[i].minXp) {
      current = RANK_TITLES[i];
      next = RANK_TITLES[i + 1] ?? {
        level: current.level + 1,
        minXp: current.minXp + 400,
        title: current.title,
        japaneseTitle: current.japaneseTitle,
      };
    }
  }

  const span = Math.max(1, next.minXp - current.minXp);
  const gained = Math.max(0, safeXp - current.minXp);
  const percentToNext = Math.min(100, Math.round((gained / span) * 100));

  return {
    level: current.level,
    title: current.title,
    japaneseTitle: current.japaneseTitle,
    currentLevelXp: gained,
    nextLevelXp: span,
    percentToNext,
  };
}

export function isLessonUnlocked(
  lesson: LessonDefinition,
  progress: LearnerProgress
): boolean {
  if (!lesson.isPlayable) return false;
  if (lesson.prerequisiteIds.length === 0) return true;
  return lesson.prerequisiteIds.every((reqId) =>
    Boolean(progress.completedLessons[reqId])
  );
}

/**
 * Determines the primary "active" lesson (the first playable unlocked lesson not yet completed),
 * and classifies every lesson as completed | active | available | locked.
 */
export function computeLessonStatuses(
  progress: LearnerProgress,
  lessons: LessonDefinition[] = LESSONS
): Record<string, LessonStatus> {
  const sorted = [...lessons].sort((a, b) => a.order - b.order);
  const statuses: Record<string, LessonStatus> = {};
  let activeAssigned = false;

  for (const lesson of sorted) {
    if (progress.completedLessons[lesson.id]) {
      statuses[lesson.id] = 'completed';
    } else if (isLessonUnlocked(lesson, progress)) {
      if (!activeAssigned) {
        statuses[lesson.id] = 'active';
        activeAssigned = true;
      } else {
        statuses[lesson.id] = 'available';
      }
    } else {
      statuses[lesson.id] = 'locked';
    }
  }

  return statuses;
}

export function getNextActiveLesson(
  progress: LearnerProgress,
  lessons: LessonDefinition[] = LESSONS
): LessonDefinition {
  const statuses = computeLessonStatuses(progress, lessons);
  const sorted = [...lessons].sort((a, b) => a.order - b.order);
  return (
    sorted.find((l) => statuses[l.id] === 'active') ??
    sorted.find((l) => statuses[l.id] === 'available') ??
    sorted[0]
  );
}

export function computeRegionStatus(
  regionId: RegionId,
  progress: LearnerProgress,
  lessons: LessonDefinition[] = LESSONS
): {
  status: LessonStatus;
  completedCount: number;
  totalCount: number;
  playableCount: number;
} {
  const regionLessons = lessons.filter((l) => l.regionId === regionId);
  const statuses = computeLessonStatuses(progress, lessons);

  const completedCount = regionLessons.filter(
    (l) => statuses[l.id] === 'completed'
  ).length;
  const playableCount = regionLessons.filter((l) => l.isPlayable).length;
  const hasActive = regionLessons.some((l) => statuses[l.id] === 'active');
  const hasAvailable = regionLessons.some((l) => statuses[l.id] === 'available');

  let status: LessonStatus = 'locked';
  if (regionLessons.length > 0 && completedCount === regionLessons.length) {
    status = 'completed';
  } else if (hasActive) {
    status = 'active';
  } else if (hasAvailable || completedCount > 0) {
    status = 'available';
  }

  return {
    status,
    completedCount,
    totalCount: regionLessons.length,
    playableCount,
  };
}

export function evaluateAchievements(
  progress: LearnerProgress,
  achievements: AchievementDefinition[] = ACHIEVEMENTS
): { updatedProgress: LearnerProgress; newlyUnlocked: AchievementDefinition[] } {
  const existing = new Set(progress.unlockedAchievementIds);
  const newlyUnlocked: AchievementDefinition[] = [];
  let bonusXp = 0;

  for (const badge of achievements) {
    if (!existing.has(badge.id) && badge.check(progress)) {
      existing.add(badge.id);
      newlyUnlocked.push(badge);
      bonusXp += badge.xpBonus;
    }
  }

  if (newlyUnlocked.length === 0) {
    return { updatedProgress: progress, newlyUnlocked: [] };
  }

  return {
    updatedProgress: {
      ...progress,
      xp: progress.xp + bonusXp,
      unlockedAchievementIds: Array.from(existing),
    },
    newlyUnlocked,
  };
}

function inferPrimaryDomainForLesson(lesson: LessonDefinition): SkillDomain {
  if (lesson.id.includes('hiragana') || lesson.id.includes('katakana')) return 'kana';
  if (lesson.id.includes('kanji')) return 'kanji';
  if (lesson.id.includes('reading')) return 'reading';
  if (lesson.id.includes('fluency') || lesson.id.includes('pronunciation')) return 'listening';
  if (lesson.id.includes('vocabulary') || lesson.id.includes('greetings') || lesson.id.includes('numbers')) {
    return 'vocabulary';
  }
  return 'grammar';
}

export function recordLessonCompletion(
  progress: LearnerProgress,
  lesson: LessonDefinition,
  correctCount: number,
  totalCount: number,
  nowIso = new Date().toISOString()
): {
  progress: LearnerProgress;
  xpEarned: number;
  accuracy: number;
  newlyUnlockedLessonIds: string[];
  newlyUnlockedAchievements: AchievementDefinition[];
} {
  const beforeStatuses = computeLessonStatuses(progress);
  const accuracy =
    totalCount > 0 ? Math.round((Math.max(0, correctCount) / totalCount) * 100) : 100;
  const existingRecord = progress.completedLessons[lesson.id];
  // First completion grants full XP; replays still reward 60% practice XP
  const baseXp = existingRecord ? Math.round(lesson.xpReward * 0.6) : lesson.xpReward;
  const accuracyBonus = accuracy === 100 ? 10 : 0;
  const xpEarned = baseXp + accuracyBonus;

  const nowDate = new Date(Date.parse(nowIso) || Date.now());
  const updatedReviewEntries = { ...progress.reviewEntries };
  for (const seed of lesson.reviewSeeds) {
    const prev = updatedReviewEntries[seed.id];
    const catalogItem = getCatalogItem(seed.id);
    if (!prev) {
      updatedReviewEntries[seed.id] = createEnrolledReviewEntry(seed.id, nowDate, {
        contentType: catalogItem?.contentType ?? 'vocabulary',
        jlptLevel: catalogItem?.jlptLevel ?? lesson.track,
      });
    } else if (!prev.fsrs) {
      updatedReviewEntries[seed.id] = migrateLegacyReviewEntry(prev, nowDate, {
        contentType: catalogItem?.contentType ?? 'vocabulary',
        jlptLevel: catalogItem?.jlptLevel ?? lesson.track,
      });
    }
  }

  const nextCompleted = {
    ...progress.completedLessons,
    [lesson.id]: {
      lessonId: lesson.id,
      completedAt: nowIso,
      bestAccuracy: Math.max(existingRecord?.bestAccuracy ?? 0, accuracy),
      xpEarned: (existingRecord?.xpEarned ?? 0) + xpEarned,
      completions: (existingRecord?.completions ?? 0) + 1,
    },
  };

  const mastery = ensureSkillMastery(progress);
  const domain = inferPrimaryDomainForLesson(lesson);
  const safeTotal = Math.max(1, totalCount);
  const safeCorrect = Math.min(safeTotal, Math.max(0, correctCount));
  const prevDomain = mastery.skillStats[domain];

  const today = resolveLocalIsoDate(nowIso);
  const rolled = applyDailyRollover(progress, today);

  const intermediate: LearnerProgress = {
    ...rolled,
    xp: rolled.xp + xpEarned,
    dailyXp: rolled.dailyXp + xpEarned,
    completedLessons: nextCompleted,
    reviewEntries: updatedReviewEntries,
    skillMastery: {
      ...mastery,
      skillStats: {
        ...mastery.skillStats,
        [domain]: {
          attempts: prevDomain.attempts + safeTotal,
          correct: prevDomain.correct + safeCorrect,
        },
      },
    },
  };

  const { updatedProgress, newlyUnlocked } = evaluateAchievements(intermediate);
  const afterStatuses = computeLessonStatuses(updatedProgress);

  const newlyUnlockedLessonIds = LESSONS.filter(
    (l) => beforeStatuses[l.id] === 'locked' && afterStatuses[l.id] !== 'locked'
  ).map((l) => l.id);

  return {
    progress: updatedProgress,
    xpEarned,
    accuracy,
    newlyUnlockedLessonIds,
    newlyUnlockedAchievements: newlyUnlocked,
  };
}

export function recordSkillAttempt(
  progress: LearnerProgress,
  domain: SkillDomain,
  isCorrect: boolean,
  xpDelta = 0,
  todayIso?: string
): { progress: LearnerProgress; newlyUnlockedAchievements: AchievementDefinition[] } {
  const safeXp = Math.max(0, Math.round(xpDelta));
  const rolled = applyDailyRollover(progress, todayIso);
  const mastery = ensureSkillMastery(rolled);
  const prev = mastery.skillStats[domain];

  const next: LearnerProgress = {
    ...rolled,
    xp: rolled.xp + safeXp,
    dailyXp: rolled.dailyXp + safeXp,
    skillMastery: {
      ...mastery,
      skillStats: {
        ...mastery.skillStats,
        [domain]: {
          attempts: prev.attempts + 1,
          correct: prev.correct + (isCorrect ? 1 : 0),
        },
      },
    },
  };

  const { updatedProgress, newlyUnlocked } = evaluateAchievements(next);
  return { progress: updatedProgress, newlyUnlockedAchievements: newlyUnlocked };
}

/**
 * Persists a single Reading comprehension answer idempotently inside skillMastery.
 * Prevents duplicate XP and duplicate attempt inflation across reloads/tab switches.
 */
export function recordReadingQuestionAnswer(
  progress: LearnerProgress,
  questionId: string,
  optionId: string,
  isCorrect: boolean,
  xpDelta = 0,
  todayIso?: string
): { progress: LearnerProgress; recorded: boolean; newlyUnlockedAchievements: AchievementDefinition[] } {
  const mastery = ensureSkillMastery(progress);
  const existing = mastery.readingAnswers ?? {};
  if (existing[questionId]) {
    return { progress, recorded: false, newlyUnlockedAchievements: [] };
  }
  const safeXp = Math.max(0, Math.round(xpDelta));
  const rolled = applyDailyRollover(progress, todayIso);
  const prev = mastery.skillStats.reading;
  const next: LearnerProgress = {
    ...rolled,
    xp: rolled.xp + safeXp,
    dailyXp: rolled.dailyXp + safeXp,
    skillMastery: {
      ...mastery,
      skillStats: {
        ...mastery.skillStats,
        reading: {
          attempts: prev.attempts + 1,
          correct: prev.correct + (isCorrect ? 1 : 0),
        },
      },
      readingAnswers: {
        ...existing,
        [questionId]: optionId,
      },
    },
  };
  const { updatedProgress, newlyUnlocked } = evaluateAchievements(next);
  return { progress: updatedProgress, recorded: true, newlyUnlockedAchievements: newlyUnlocked };
}

/**
 * Persists a single Listening dialogue clip completion idempotently inside skillMastery.
 * Prevents duplicate XP and duplicate attempt inflation across reloads/tab switches.
 */
export function recordListeningClipAnswer(
  progress: LearnerProgress,
  clipId: string,
  optionId: string,
  isCorrect: boolean,
  xpDelta = 0,
  todayIso?: string
): { progress: LearnerProgress; recorded: boolean; newlyUnlockedAchievements: AchievementDefinition[] } {
  const mastery = ensureSkillMastery(progress);
  const existing = mastery.listeningAnswers ?? {};
  if (existing[clipId]) {
    return { progress, recorded: false, newlyUnlockedAchievements: [] };
  }
  const safeXp = Math.max(0, Math.round(xpDelta));
  const rolled = applyDailyRollover(progress, todayIso);
  const prev = mastery.skillStats.listening;
  const next: LearnerProgress = {
    ...rolled,
    xp: rolled.xp + safeXp,
    dailyXp: rolled.dailyXp + safeXp,
    skillMastery: {
      ...mastery,
      skillStats: {
        ...mastery.skillStats,
        listening: {
          attempts: prev.attempts + 1,
          correct: prev.correct + (isCorrect ? 1 : 0),
        },
      },
      listeningAnswers: {
        ...existing,
        [clipId]: optionId,
      },
    },
  };
  const { updatedProgress, newlyUnlocked } = evaluateAchievements(next);
  return { progress: updatedProgress, recorded: true, newlyUnlockedAchievements: newlyUnlocked };
}

export function toggleKanaMastery(
  progress: LearnerProgress,
  kanaId: string,
  todayIso?: string
): {
  progress: LearnerProgress;
  mastered: boolean;
  xpAwarded: number;
  newlyUnlockedAchievements: AchievementDefinition[];
} {
  const mastery = ensureSkillMastery(progress);
  const set = new Set(mastery.kanaMasteredIds);
  const awardedSet = new Set(mastery.kanaAwardedIds ?? []);
  let mastered = false;
  if (set.has(kanaId)) {
    set.delete(kanaId);
    mastered = false;
  } else {
    set.add(kanaId);
    mastered = true;
  }

  let xpAwarded = 0;
  let updatedReviewEntries = progress.reviewEntries;
  if (mastered) {
    if (!awardedSet.has(kanaId)) {
      awardedSet.add(kanaId);
      xpAwarded = 5;
    }
    const catalogId = `kana:${kanaId}`;
    const catalogItem = getCatalogItem(catalogId);
    if (catalogItem && !isCatalogItemAlreadyEnrolled(catalogItem, updatedReviewEntries)) {
      updatedReviewEntries = {
        ...updatedReviewEntries,
        [catalogId]: createEnrolledReviewEntry(catalogId, new Date(), {
          contentType: 'kana',
          jlptLevel: catalogItem.jlptLevel,
        }),
      };
    }
  }

  const rolled = mastered ? applyDailyRollover(progress, todayIso) : progress;

  const next: LearnerProgress = {
    ...rolled,
    xp: rolled.xp + xpAwarded,
    dailyXp: rolled.dailyXp + xpAwarded,
    reviewEntries: updatedReviewEntries,
    skillMastery: {
      ...mastery,
      kanaMasteredIds: Array.from(set),
      kanaAwardedIds: Array.from(awardedSet),
    },
  };

  const { updatedProgress, newlyUnlocked } = evaluateAchievements(next);
  return {
    progress: updatedProgress,
    mastered,
    xpAwarded,
    newlyUnlockedAchievements: newlyUnlocked,
  };
}

export function recordJlptMockResult(
  progress: LearnerProgress,
  record: JlptMockRecord,
  xpDelta = 60,
  todayIso?: string
): {
  progress: LearnerProgress;
  awarded: boolean;
  xpAwarded: number;
  newlyUnlockedAchievements: AchievementDefinition[];
} {
  const rolled = applyDailyRollover(progress, todayIso);
  const mastery = ensureSkillMastery(rolled);
  const existing = mastery.jlptMockHistory[record.level];
  const awardedSet = new Set(mastery.jlptMockAwardedLevels ?? []);
  // Legacy progress with an existing jlptMockHistory entry for this level counts as already awarded
  const alreadyAwarded = awardedSet.has(record.level) || Boolean(existing);
  awardedSet.add(record.level);

  const mergedRecord: JlptMockRecord = existing
    ? {
        level: record.level,
        bestScore: Math.max(existing.bestScore, record.bestScore),
        totalQuestions: record.totalQuestions,
        bestPercent: Math.max(existing.bestPercent, record.bestPercent),
        attempts: existing.attempts + 1,
        passed: existing.passed || record.passed,
        lastTakenAt: record.lastTakenAt,
        sectionScores: record.sectionScores,
      }
    : { ...record, attempts: Math.max(1, record.attempts) };

  const xpAwarded = alreadyAwarded ? 0 : Math.max(0, Math.round(xpDelta));
  const next: LearnerProgress = {
    ...rolled,
    xp: rolled.xp + xpAwarded,
    dailyXp: rolled.dailyXp + xpAwarded,
    skillMastery: {
      ...mastery,
      jlptMockHistory: {
        ...mastery.jlptMockHistory,
        [record.level]: mergedRecord,
      },
      jlptMockAwardedLevels: Array.from(awardedSet),
    },
  };

  const { updatedProgress, newlyUnlocked } = evaluateAchievements(next);
  return {
    progress: updatedProgress,
    awarded: !alreadyAwarded,
    xpAwarded,
    newlyUnlockedAchievements: newlyUnlocked,
  };
}

const KANJI_INTERVAL_DAYS = [0, 1, 3, 7, 14, 30];

function computeNextKanjiReviewIso(masteryLevel: number, nowIso: string): string {
  const days = KANJI_INTERVAL_DAYS[Math.max(0, Math.min(5, masteryLevel))] ?? 1;
  const baseMs = Date.parse(nowIso);
  const safeBase = Number.isFinite(baseMs) ? baseMs : Date.now();
  return new Date(safeBase + days * 86_400_000).toISOString();
}

export function recordKanjiStudyAttempt(
  progress: LearnerProgress,
  kanjiId: string,
  isCorrect: boolean,
  options?: {
    traced?: boolean;
    xpDelta?: number;
    nowIso?: string;
    source?: 'study' | 'drill' | 'trace' | 'assessment';
  }
): {
  progress: LearnerProgress;
  awarded: boolean;
  newlyUnlockedAchievements: AchievementDefinition[];
} {
  const mastery = ensureSkillMastery(progress);
  const studiedSet = new Set(mastery.kanjiStudiedIds ?? []);

  // Idempotent guard for the "Mark Lesson Studied" button: award once and never inflate mastery/attempts on repeat clicks
  if (options?.source === 'study' && studiedSet.has(kanjiId)) {
    return { progress, awarded: false, newlyUnlockedAchievements: [] };
  }

  const nowIso = options?.nowIso ?? new Date().toISOString();
  const today = resolveLocalIsoDate(nowIso);
  const rolled = applyDailyRollover(progress, today);
  const safeXp = Math.max(0, Math.round(options?.xpDelta ?? (isCorrect ? 10 : 4)));
  const existingMap = mastery.kanjiProgress ?? {};
  const prev: KanjiProgressRecord = existingMap[kanjiId] ?? {
    kanjiId,
    masteryLevel: 0,
    attempts: 0,
    correct: 0,
    weakCount: 0,
    traced: false,
    lastPracticedAt: null,
    nextReviewAt: null,
  };

  const nextMasteryLevel = isCorrect
    ? Math.min(5, prev.masteryLevel + 1)
    : Math.max(1, prev.masteryLevel - 1);

  const updatedRecord: KanjiProgressRecord = {
    kanjiId,
    masteryLevel: nextMasteryLevel,
    attempts: prev.attempts + 1,
    correct: prev.correct + (isCorrect ? 1 : 0),
    weakCount: isCorrect ? Math.max(0, prev.weakCount - 1) : prev.weakCount + 1,
    traced: prev.traced || Boolean(options?.traced),
    lastPracticedAt: nowIso,
    nextReviewAt: computeNextKanjiReviewIso(nextMasteryLevel, nowIso),
  };

  if (options?.source === 'study') {
    studiedSet.add(kanjiId);
  }

  const prevDailyIds =
    mastery.dailyKanjiDate === today && Array.isArray(mastery.dailyKanjiIds)
      ? mastery.dailyKanjiIds
      : [];
  const nextDailyIds = prevDailyIds.includes(kanjiId)
    ? prevDailyIds
    : [...prevDailyIds, kanjiId];

  const prevKanjiStat = mastery.skillStats.kanji;
  let updatedReviewEntries = rolled.reviewEntries;
  const kanjiCatalogId = `kanji:${kanjiId}`;
  const kanjiCatalogItem = getCatalogItem(kanjiCatalogId);
  if (kanjiCatalogItem && !isCatalogItemAlreadyEnrolled(kanjiCatalogItem, updatedReviewEntries)) {
    updatedReviewEntries = {
      ...updatedReviewEntries,
      [kanjiCatalogId]: createEnrolledReviewEntry(
        kanjiCatalogId,
        new Date(Date.parse(nowIso) || Date.now()),
        {
          contentType: 'kanji',
          jlptLevel: kanjiCatalogItem.jlptLevel,
        }
      ),
    };
  }

  const next: LearnerProgress = {
    ...rolled,
    xp: rolled.xp + safeXp,
    dailyXp: rolled.dailyXp + safeXp,
    reviewEntries: updatedReviewEntries,
    skillMastery: {
      ...mastery,
      kanjiProgress: {
        ...existingMap,
        [kanjiId]: updatedRecord,
      },
      kanjiStudiedIds: Array.from(studiedSet),
      dailyKanjiDate: today,
      dailyKanjiIds: nextDailyIds,
      skillStats: {
        ...mastery.skillStats,
        kanji: {
          attempts: prevKanjiStat.attempts + 1,
          correct: prevKanjiStat.correct + (isCorrect ? 1 : 0),
        },
      },
    },
  };

  const { updatedProgress, newlyUnlocked } = evaluateAchievements(next);
  return {
    progress: updatedProgress,
    awarded: true,
    newlyUnlockedAchievements: newlyUnlocked,
  };
}

export function setDailyKanjiTarget(
  progress: LearnerProgress,
  target: number
): LearnerProgress {
  const mastery = ensureSkillMastery(progress);
  const clamped = Math.max(1, Math.min(20, Math.round(target)));
  return {
    ...progress,
    skillMastery: {
      ...mastery,
      dailyKanjiTarget: clamped,
    },
  };
}

export function recordKanjiAssessmentResult(
  progress: LearnerProgress,
  level: 'N5' | 'N4' | 'N3',
  scorePercent: number,
  xpDelta = 45,
  todayIso?: string
): {
  progress: LearnerProgress;
  awarded: boolean;
  xpAwarded: number;
  newlyUnlockedAchievements: AchievementDefinition[];
} {
  const rolled = applyDailyRollover(progress, todayIso);
  const mastery = ensureSkillMastery(rolled);
  const clampedScore = Math.max(0, Math.min(100, Math.round(scorePercent)));
  const existingScores = mastery.kanjiAssessmentsPassed ?? {};
  const hasLegacyScore =
    Object.prototype.hasOwnProperty.call(existingScores, level) &&
    typeof existingScores[level] === 'number' &&
    Number.isFinite(existingScores[level]);
  const prevBest = hasLegacyScore ? (existingScores[level] as number) : 0;

  const awardedSet = new Set(mastery.kanjiAssessmentAwardedLevels ?? []);
  // Legacy progress with an existing recorded score for this level counts as already awarded
  const alreadyAwarded = awardedSet.has(level) || hasLegacyScore;
  awardedSet.add(level);

  const xpAwarded = alreadyAwarded ? 0 : Math.max(0, Math.round(xpDelta));

  const next: LearnerProgress = {
    ...rolled,
    xp: rolled.xp + xpAwarded,
    dailyXp: rolled.dailyXp + xpAwarded,
    skillMastery: {
      ...mastery,
      kanjiAssessmentsPassed: {
        ...existingScores,
        [level]: Math.max(prevBest, clampedScore),
      },
      kanjiAssessmentAwardedLevels: Array.from(awardedSet),
    },
  };

  const { updatedProgress, newlyUnlocked } = evaluateAchievements(next);
  return {
    progress: updatedProgress,
    awarded: !alreadyAwarded,
    xpAwarded,
    newlyUnlockedAchievements: newlyUnlocked,
  };
}

export interface DomainMasterySummary {
  domain: SkillDomain;
  label: string;
  japaneseLabel: string;
  attempts: number;
  correct: number;
  accuracyPercent: number;
  masteryPercent: number;
  detailNote: string;
}

const DOMAIN_META: Record<SkillDomain, { label: string; japaneseLabel: string; targetReps: number }> = {
  kana: { label: 'Kana Script', japaneseLabel: 'かな', targetReps: 24 },
  vocabulary: { label: 'Vocabulary', japaneseLabel: '語彙', targetReps: 20 },
  grammar: { label: 'Grammar', japaneseLabel: '文法', targetReps: 20 },
  kanji: { label: 'Kanji', japaneseLabel: '漢字', targetReps: 30 },
  reading: { label: 'Reading', japaneseLabel: '読解', targetReps: 10 },
  listening: { label: 'Listening', japaneseLabel: '聴解', targetReps: 12 },
  speaking: { label: 'Speaking', japaneseLabel: '会話', targetReps: 15 },
  writing: { label: 'Writing', japaneseLabel: '作文', targetReps: 10 },
};

/**
 * Computes honest, performance-driven mastery metrics per domain from real attempts,
 * accuracy, mastered Kana IDs, per-Kanji mastery records, and completed interactions.
 */
export function computeSkillMasterySummary(
  progress: LearnerProgress
): DomainMasterySummary[] {
  const mastery = ensureSkillMastery(progress);

  return SKILL_DOMAINS.map((domain) => {
    const meta = DOMAIN_META[domain];
    const stat = mastery.skillStats[domain];
    const attempts = stat.attempts;
    const correct = Math.min(stat.correct, stat.attempts);
    const accuracyPercent = attempts > 0 ? Math.round((correct / attempts) * 100) : 0;

    if (domain === 'kana') {
      const masteredCount = mastery.kanaMasteredIds.length;
      const chartScore = Math.min(100, Math.round((masteredCount / 92) * 100));
      const drillVolume = Math.min(1, attempts / meta.targetReps);
      const drillScore = Math.round(accuracyPercent * drillVolume);
      const combined = Math.min(100, Math.max(chartScore, Math.round(chartScore * 0.65 + drillScore * 0.35)));
      return {
        domain,
        label: meta.label,
        japaneseLabel: meta.japaneseLabel,
        attempts,
        correct,
        accuracyPercent,
        masteryPercent: combined,
        detailNote: `${masteredCount} chars mastered · ${attempts} drill reps`,
      };
    }

    if (domain === 'kanji') {
      const kanjiRecords = Object.values(mastery.kanjiProgress ?? {});
      const studiedKanji = kanjiRecords.filter(
        (r) => r.attempts > 0 || r.masteryLevel > 0 || r.traced
      ).length;
      const masteredKanji = kanjiRecords.filter((r) => r.masteryLevel >= 4).length;
      const totalKanjiCount = Math.max(1, ALL_KANJI.length);
      const coverageScore = Math.min(100, Math.round((studiedKanji / totalKanjiCount) * 100));
      const drillVolume = Math.min(1, attempts / meta.targetReps);
      const drillScore = Math.round(accuracyPercent * drillVolume);
      const combined = Math.min(
        100,
        Math.max(coverageScore, Math.round(coverageScore * 0.6 + drillScore * 0.4))
      );
      return {
        domain,
        label: meta.label,
        japaneseLabel: meta.japaneseLabel,
        attempts,
        correct,
        accuracyPercent,
        masteryPercent: combined,
        detailNote:
          studiedKanji > 0 || attempts > 0
            ? `${studiedKanji}/${totalKanjiCount} studied · ${masteredKanji} mastered · ${accuracyPercent}% acc`
            : 'No Kanji practiced yet',
      };
    }

    const volumeFactor = Math.min(1, attempts / meta.targetReps);
    const masteryPercent =
      attempts > 0 ? Math.min(100, Math.round(accuracyPercent * volumeFactor)) : 0;

    return {
      domain,
      label: meta.label,
      japaneseLabel: meta.japaneseLabel,
      attempts,
      correct,
      accuracyPercent,
      masteryPercent,
      detailNote:
        attempts > 0
          ? `${accuracyPercent}% accuracy across ${attempts} checks`
          : 'No practice logged yet',
    };
  });
}

export function recordPracticeReward(
  progress: LearnerProgress,
  xpDelta: number,
  markSessionComplete = false,
  questionId?: string,
  todayIso?: string,
  sessionId?: string
): {
  progress: LearnerProgress;
  awarded: boolean;
  sessionCounted: boolean;
  newlyUnlockedAchievements: AchievementDefinition[];
} {
  const mastery = ensureSkillMastery(progress);
  const awardedSet = new Set(mastery.practiceAwardedIds ?? []);
  const alreadyAwarded = Boolean(questionId && awardedSet.has(questionId));
  const safeXp = alreadyAwarded ? 0 : Math.max(0, Math.round(xpDelta));

  if (questionId && !alreadyAwarded) {
    awardedSet.add(questionId);
  }

  const completedSessions = Array.from(
    new Set(mastery.practiceCompletedSessionIds ?? [])
  );
  const completedSessionSet = new Set(completedSessions);
  const hasSessionIdArg = sessionId !== undefined;
  const validSessionId =
    typeof sessionId === 'string' && sessionId.trim().length > 0
      ? sessionId.trim().slice(0, 120)
      : null;

  let shouldCountSession = false;
  if (markSessionComplete) {
    if (hasSessionIdArg) {
      if (validSessionId && !completedSessionSet.has(validSessionId)) {
        shouldCountSession = true;
        completedSessions.push(validSessionId);
        if (completedSessions.length > 500) {
          completedSessions.splice(0, completedSessions.length - 500);
        }
      }
    } else {
      // Preserve backward compatibility for legacy callers omitting sessionId
      shouldCountSession = true;
    }
  }

  if (safeXp === 0 && !shouldCountSession && alreadyAwarded) {
    return {
      progress,
      awarded: false,
      sessionCounted: false,
      newlyUnlockedAchievements: [],
    };
  }

  const rolled =
    safeXp > 0 || shouldCountSession
      ? applyDailyRollover(progress, todayIso)
      : progress;

  const next: LearnerProgress = {
    ...rolled,
    xp: rolled.xp + safeXp,
    dailyXp: rolled.dailyXp + safeXp,
    practiceSessionsCompleted:
      rolled.practiceSessionsCompleted + (shouldCountSession ? 1 : 0),
    skillMastery: {
      ...mastery,
      practiceAwardedIds: Array.from(awardedSet),
      practiceCompletedSessionIds: completedSessions,
    },
  };
  const { updatedProgress, newlyUnlocked } = evaluateAchievements(next);
  return {
    progress: updatedProgress,
    awarded: !alreadyAwarded,
    sessionCounted: shouldCountSession,
    newlyUnlockedAchievements: newlyUnlocked,
  };
}

export function recordSpeakingCompletion(
  progress: LearnerProgress,
  xpDelta: number,
  scenarioId?: string,
  todayIso?: string
): {
  progress: LearnerProgress;
  awarded: boolean;
  newlyUnlockedAchievements: AchievementDefinition[];
} {
  const mastery = ensureSkillMastery(progress);
  const completedSet = new Set(mastery.speakingCompletedIds ?? []);

  // Idempotent per scenario: replays are allowed in the UI without farming XP or double-counting sessions/attempts
  if (scenarioId && completedSet.has(scenarioId)) {
    return { progress, awarded: false, newlyUnlockedAchievements: [] };
  }

  if (scenarioId) {
    completedSet.add(scenarioId);
  }

  const safeXp = Math.max(0, Math.round(xpDelta));
  const rolled = applyDailyRollover(progress, todayIso);

  // When scenarioId is supplied, SpeakingView already recorded per-turn attempts — do not double-count skillStats.speaking
  const next: LearnerProgress = {
    ...rolled,
    xp: rolled.xp + safeXp,
    dailyXp: rolled.dailyXp + safeXp,
    speakingSessionsCompleted: rolled.speakingSessionsCompleted + 1,
    skillMastery: {
      ...mastery,
      speakingCompletedIds: Array.from(completedSet),
    },
  };
  const { updatedProgress, newlyUnlocked } = evaluateAchievements(next);
  return {
    progress: updatedProgress,
    awarded: true,
    newlyUnlockedAchievements: newlyUnlocked,
  };
}

/**
 * Persists a Writing composition completion idempotently per prompt ID.
 * Prevents duplicate XP and duplicate attempt inflation across reloads.
 */
export function recordWritingCompletion(
  progress: LearnerProgress,
  promptId: string,
  xpDelta = 25,
  todayIso?: string
): {
  progress: LearnerProgress;
  awarded: boolean;
  newlyUnlockedAchievements: AchievementDefinition[];
} {
  const mastery = ensureSkillMastery(progress);
  const completedSet = new Set(mastery.writingCompletedIds ?? []);
  if (completedSet.has(promptId)) {
    return { progress, awarded: false, newlyUnlockedAchievements: [] };
  }
  completedSet.add(promptId);

  const safeXp = Math.max(0, Math.round(xpDelta));
  const rolled = applyDailyRollover(progress, todayIso);
  const prevWriting = mastery.skillStats.writing;

  const next: LearnerProgress = {
    ...rolled,
    xp: rolled.xp + safeXp,
    dailyXp: rolled.dailyXp + safeXp,
    skillMastery: {
      ...mastery,
      writingCompletedIds: Array.from(completedSet),
      skillStats: {
        ...mastery.skillStats,
        writing: {
          attempts: prevWriting.attempts + 1,
          correct: prevWriting.correct + 1,
        },
      },
    },
  };

  const { updatedProgress, newlyUnlocked } = evaluateAchievements(next);
  return {
    progress: updatedProgress,
    awarded: true,
    newlyUnlockedAchievements: newlyUnlocked,
  };
}

export function updateWritingDraft(
  progress: LearnerProgress,
  promptId: string,
  text: string
): LearnerProgress {
  const mastery = ensureSkillMastery(progress);
  const nextDrafts: Record<string, string> = { ...(mastery.writingDrafts ?? {}) };
  const clampedText = text.slice(0, 2000);
  if (clampedText.length === 0) {
    delete nextDrafts[promptId];
  } else {
    nextDrafts[promptId] = clampedText;
    const keys = Object.keys(nextDrafts);
    if (keys.length > 50) {
      delete nextDrafts[keys[0]];
    }
  }
  return {
    ...progress,
    skillMastery: {
      ...mastery,
      writingDrafts: nextDrafts,
    },
  };
}

export function updateWritingChecklist(
  progress: LearnerProgress,
  checkKey: string,
  checked: boolean
): LearnerProgress {
  const mastery = ensureSkillMastery(progress);
  const nextChecklist: Record<string, boolean> = {
    ...(mastery.writingChecklist ?? {}),
  };
  if (!checked) {
    delete nextChecklist[checkKey];
  } else {
    nextChecklist[checkKey] = true;
    const keys = Object.keys(nextChecklist);
    if (keys.length > 500) {
      delete nextChecklist[keys[0]];
    }
  }
  return {
    ...progress,
    skillMastery: {
      ...mastery,
      writingChecklist: nextChecklist,
    },
  };
}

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

export function checkSentenceSequence(
  built: string[],
  expected: string[]
): boolean {
  if (built.length !== expected.length) return false;
  return built.every((token, index) => token === expected[index]);
}

export function computeTrackProgress(progress: LearnerProgress): {
  track: JlptTrack;
  completed: number;
  total: number;
  percent: number;
  regionLabel: string;
}[] {
  const tracks: { track: JlptTrack; regionLabel: string }[] = [
    { track: 'Foundation', regionLabel: 'Harbor, Market & Village' },
    { track: 'N5', regionLabel: 'Sakura District' },
    { track: 'N4', regionLabel: 'Autumn Kyoto' },
    { track: 'N3', regionLabel: 'Mountain Journey' },
  ];

  return tracks.map(({ track, regionLabel }) => {
    const trackLessons = LESSONS.filter((l) => l.track === track);
    const completed = trackLessons.filter((l) =>
      Boolean(progress.completedLessons[l.id])
    ).length;
    const total = trackLessons.length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { track, completed, total, percent, regionLabel };
  });
}

export function getRegionForLesson(lessonId: string) {
  const lesson = LESSONS.find((l) => l.id === lessonId);
  if (!lesson) return WORLD_REGIONS[0];
  return WORLD_REGIONS.find((r) => r.id === lesson.regionId) ?? WORLD_REGIONS[0];
}
