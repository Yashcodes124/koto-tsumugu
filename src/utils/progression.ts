import type {
  AchievementDefinition,
  JlptTrack,
  LearnerProgress,
  LessonDefinition,
  LessonStatus,
  RegionId,
} from '../types/adventure';
import { ACHIEVEMENTS, ALL_REVIEW_SEEDS, LESSONS, WORLD_REGIONS } from '../data/curriculum';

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
  { level: 6, minXp: 650, title: 'Kyoto Pathfinder', japaneseTitle: '京都の道しるべ' },
  { level: 7, minXp: 900, title: 'Summit Traveler', japaneseTitle: '富士の旅人' },
];

export function createInitialProgress(todayIso = getTodayIsoDate()): LearnerProgress {
  // Seed two introductory harbor review cards so Review tab is immediately welcoming & interactive
  const starterReviewIds = ['rev-umi', 'rev-konnichiwa'];
  const reviewEntries: LearnerProgress['reviewEntries'] = {};
  for (const id of starterReviewIds) {
    reviewEntries[id] = {
      itemId: id,
      strength: 1,
      needsReview: true,
      lastReviewedAt: null,
      correctStreak: 0,
    };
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
  };
}

export function getTodayIsoDate(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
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
        minXp: current.minXp + 300,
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

  const updatedReviewEntries = { ...progress.reviewEntries };
  for (const seed of lesson.reviewSeeds) {
    const prev = updatedReviewEntries[seed.id];
    updatedReviewEntries[seed.id] = {
      itemId: seed.id,
      strength: prev ? Math.min(5, prev.strength + 1) : 2,
      needsReview: accuracy < 100,
      lastReviewedAt: nowIso,
      correctStreak: prev ? prev.correctStreak + 1 : 1,
    };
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

  const today = nowIso.slice(0, 10);
  const streakDays =
    progress.dailyXp === 0 && progress.lastActiveDate !== today
      ? progress.streakDays + 1
      : Math.max(1, progress.streakDays);

  const intermediate: LearnerProgress = {
    ...progress,
    xp: progress.xp + xpEarned,
    dailyXp: progress.dailyXp + xpEarned,
    streakDays,
    completedLessons: nextCompleted,
    reviewEntries: updatedReviewEntries,
    lastActiveDate: today,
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

export function recordPracticeReward(
  progress: LearnerProgress,
  xpDelta: number,
  markSessionComplete = false
): { progress: LearnerProgress; newlyUnlockedAchievements: AchievementDefinition[] } {
  const safeXp = Math.max(0, Math.round(xpDelta));
  const next: LearnerProgress = {
    ...progress,
    xp: progress.xp + safeXp,
    dailyXp: progress.dailyXp + safeXp,
    practiceSessionsCompleted:
      progress.practiceSessionsCompleted + (markSessionComplete ? 1 : 0),
    lastActiveDate: getTodayIsoDate(),
  };
  const { updatedProgress, newlyUnlocked } = evaluateAchievements(next);
  return { progress: updatedProgress, newlyUnlockedAchievements: newlyUnlocked };
}

export function recordSpeakingCompletion(
  progress: LearnerProgress,
  xpDelta: number
): { progress: LearnerProgress; newlyUnlockedAchievements: AchievementDefinition[] } {
  const safeXp = Math.max(0, Math.round(xpDelta));
  const next: LearnerProgress = {
    ...progress,
    xp: progress.xp + safeXp,
    dailyXp: progress.dailyXp + safeXp,
    speakingSessionsCompleted: progress.speakingSessionsCompleted + 1,
    lastActiveDate: getTodayIsoDate(),
  };
  const { updatedProgress, newlyUnlocked } = evaluateAchievements(next);
  return { progress: updatedProgress, newlyUnlockedAchievements: newlyUnlocked };
}

export function recordReviewResult(
  progress: LearnerProgress,
  itemId: string,
  remembered: boolean,
  nowIso = new Date().toISOString()
): LearnerProgress {
  const prev = progress.reviewEntries[itemId] ?? {
    itemId,
    strength: 1,
    needsReview: true,
    lastReviewedAt: null,
    correctStreak: 0,
  };

  const nextStrength = remembered
    ? Math.min(5, prev.strength + 1)
    : Math.max(1, prev.strength - 1);

  const xpDelta = remembered ? 10 : 5;

  const updated: LearnerProgress = {
    ...progress,
    xp: progress.xp + xpDelta,
    dailyXp: progress.dailyXp + xpDelta,
    reviewEntries: {
      ...progress.reviewEntries,
      [itemId]: {
        itemId,
        strength: nextStrength,
        needsReview: !remembered || nextStrength < 3,
        lastReviewedAt: nowIso,
        correctStreak: remembered ? prev.correctStreak + 1 : 0,
      },
    },
    lastActiveDate: nowIso.slice(0, 10),
  };

  return evaluateAchievements(updated).updatedProgress;
}

export function getReviewDeck(progress: LearnerProgress) {
  return ALL_REVIEW_SEEDS.filter((seed) => {
    const hasEntry = Boolean(progress.reviewEntries[seed.id]);
    const lessonCompleted = Boolean(progress.completedLessons[seed.lessonId]);
    return hasEntry || lessonCompleted;
  }).map((seed) => {
    const entry = progress.reviewEntries[seed.id] ?? {
      itemId: seed.id,
      strength: 1,
      needsReview: true,
      lastReviewedAt: null,
      correctStreak: 0,
    };
    return { seed, entry };
  });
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
