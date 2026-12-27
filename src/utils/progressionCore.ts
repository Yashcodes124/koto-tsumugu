import type {
  AchievementDefinition,
  JlptTrack,
  LearnerProgress,
  LessonDefinition,
  LessonStatus,
  RegionId,
} from '../types/adventure';
import type { SkillDomain, SkillMasteryData } from '../types/curriculum';
import { ACHIEVEMENTS, LESSONS, WORLD_REGIONS } from '../data/curriculum';
import {
  createEnrolledReviewEntry,
  DEFAULT_DESIRED_RETENTION,
  sanitizeFsrsSettings,
} from './fsrsEngine';
import { getCatalogItem } from './reviewCatalog';
import { getTodayIsoDate } from './progressionDates';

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
