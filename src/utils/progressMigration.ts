import type {
  CompletedLessonRecord,
  LearnerProgress,
  ReviewProgressEntry,
} from '../types/adventure';
import type {
  JlptExamLevel,
  JlptMockRecord,
  KanjiProgressRecord,
  SkillMasteryData,
} from '../types/curriculum';
import {
  createDefaultSkillMastery,
  createInitialProgress,
  evaluateAchievements,
  getTodayIsoDate,
  SKILL_DOMAINS,
} from './progression';

function sanitizeSkillMastery(raw: unknown): SkillMasteryData {
  const base = createDefaultSkillMastery();
  if (!raw || typeof raw !== 'object') return base;
  const data = raw as Partial<SkillMasteryData>;

  const kanaMasteredIds = Array.isArray(data.kanaMasteredIds)
    ? Array.from(
        new Set(
          data.kanaMasteredIds.filter(
            (id): id is string => typeof id === 'string' && id.trim().length > 0
          )
        )
      )
    : [];

  const skillStats = { ...base.skillStats };
  if (data.skillStats && typeof data.skillStats === 'object') {
    for (const domain of SKILL_DOMAINS) {
      const rec = data.skillStats[domain];
      if (!rec || typeof rec !== 'object') continue;
      const attempts = clampNumber(rec.attempts, 0, 1_000_000, 0);
      const correct = clampNumber(rec.correct, 0, attempts, 0);
      skillStats[domain] = { attempts, correct };
    }
  }

  const jlptMockHistory: Partial<Record<JlptExamLevel, JlptMockRecord>> = {};
  if (data.jlptMockHistory && typeof data.jlptMockHistory === 'object') {
    const levels: JlptExamLevel[] = ['N5', 'N4', 'N3'];
    for (const level of levels) {
      const rec = data.jlptMockHistory[level];
      if (!rec || typeof rec !== 'object') continue;
      const totalQuestions = clampNumber(rec.totalQuestions, 1, 200, 6);
      const bestScore = clampNumber(rec.bestScore, 0, totalQuestions, 0);
      const bestPercent = clampNumber(rec.bestPercent, 0, 100, 0);
      jlptMockHistory[level] = {
        level,
        bestScore,
        totalQuestions,
        bestPercent,
        attempts: clampNumber(rec.attempts, 1, 10_000, 1),
        passed: Boolean(rec.passed),
        lastTakenAt:
          typeof rec.lastTakenAt === 'string'
            ? rec.lastTakenAt
            : new Date().toISOString(),
        sectionScores:
          rec.sectionScores && typeof rec.sectionScores === 'object'
            ? rec.sectionScores
            : {},
      };
    }
  }

  const kanjiProgress: Record<string, KanjiProgressRecord> = {};
  if (data.kanjiProgress && typeof data.kanjiProgress === 'object') {
    for (const [kanjiId, rec] of Object.entries(data.kanjiProgress)) {
      if (!rec || typeof rec !== 'object') continue;
      const attempts = clampNumber(rec.attempts, 0, 100_000, 0);
      const correct = clampNumber(rec.correct, 0, attempts, 0);
      kanjiProgress[kanjiId] = {
        kanjiId: typeof rec.kanjiId === 'string' ? rec.kanjiId : kanjiId,
        masteryLevel: clampNumber(rec.masteryLevel, 0, 5, 0),
        attempts,
        correct,
        weakCount: clampNumber(rec.weakCount, 0, 10_000, 0),
        traced: Boolean(rec.traced),
        lastPracticedAt:
          typeof rec.lastPracticedAt === 'string' ? rec.lastPracticedAt : null,
        nextReviewAt:
          typeof rec.nextReviewAt === 'string' ? rec.nextReviewAt : null,
      };
    }
  }

  const dailyKanjiTarget = clampNumber(data.dailyKanjiTarget, 1, 20, 5);
  const dailyKanjiDate =
    typeof data.dailyKanjiDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(data.dailyKanjiDate)
      ? data.dailyKanjiDate
      : '';
  const dailyKanjiIds = Array.isArray(data.dailyKanjiIds)
    ? Array.from(
        new Set(
          data.dailyKanjiIds.filter(
            (id): id is string => typeof id === 'string' && id.trim().length > 0
          )
        )
      )
    : [];

  const kanjiAssessmentsPassed: Partial<Record<'N5' | 'N4' | 'N3', number>> = {};
  if (
    data.kanjiAssessmentsPassed &&
    typeof data.kanjiAssessmentsPassed === 'object'
  ) {
    const levels: ('N5' | 'N4' | 'N3')[] = ['N5', 'N4', 'N3'];
    for (const level of levels) {
      const score = data.kanjiAssessmentsPassed[level];
      if (typeof score === 'number' && Number.isFinite(score)) {
        kanjiAssessmentsPassed[level] = clampNumber(score, 0, 100, 0);
      }
    }
  }

  return {
    kanaMasteredIds,
    skillStats,
    jlptMockHistory,
    kanjiProgress,
    dailyKanjiTarget,
    dailyKanjiDate,
    dailyKanjiIds,
    kanjiAssessmentsPassed,
  };
}

function mergeSkillMastery(
  cloudRaw: SkillMasteryData | undefined,
  localRaw: SkillMasteryData | undefined
): SkillMasteryData {
  const cloud = sanitizeSkillMastery(cloudRaw);
  const local = sanitizeSkillMastery(localRaw);

  const kanaMasteredIds = Array.from(
    new Set([...cloud.kanaMasteredIds, ...local.kanaMasteredIds])
  );

  const skillStats = createDefaultSkillMastery().skillStats;
  for (const domain of SKILL_DOMAINS) {
    const c = cloud.skillStats[domain];
    const l = local.skillStats[domain];
    const attempts = Math.max(c.attempts, l.attempts);
    const correct = Math.min(attempts, Math.max(c.correct, l.correct));
    skillStats[domain] = { attempts, correct };
  }

  const jlptMockHistory: Partial<Record<JlptExamLevel, JlptMockRecord>> = {};
  const levels: JlptExamLevel[] = ['N5', 'N4', 'N3'];
  for (const level of levels) {
    const c = cloud.jlptMockHistory[level];
    const l = local.jlptMockHistory[level];
    if (c && l) {
      const latest = c.lastTakenAt >= l.lastTakenAt ? c : l;
      jlptMockHistory[level] = {
        level,
        bestScore: Math.max(c.bestScore, l.bestScore),
        totalQuestions: Math.max(c.totalQuestions, l.totalQuestions),
        bestPercent: Math.max(c.bestPercent, l.bestPercent),
        attempts: Math.max(c.attempts, l.attempts),
        passed: c.passed || l.passed,
        lastTakenAt: latest.lastTakenAt,
        sectionScores: latest.sectionScores,
      };
    } else if (c) {
      jlptMockHistory[level] = { ...c };
    } else if (l) {
      jlptMockHistory[level] = { ...l };
    }
  }

  const kanjiProgress: Record<string, KanjiProgressRecord> = {
    ...(cloud.kanjiProgress ?? {}),
  };
  for (const [kanjiId, lRec] of Object.entries(local.kanjiProgress ?? {})) {
    const cRec = kanjiProgress[kanjiId];
    if (!cRec) {
      kanjiProgress[kanjiId] = { ...lRec };
    } else {
      const attempts = Math.max(cRec.attempts, lRec.attempts);
      const correct = Math.min(attempts, Math.max(cRec.correct, lRec.correct));
      const latestPracticed = pickLatestIso(
        cRec.lastPracticedAt,
        lRec.lastPracticedAt
      );
      const latestNextReview = pickLatestIso(
        cRec.nextReviewAt,
        lRec.nextReviewAt
      );
      kanjiProgress[kanjiId] = {
        kanjiId,
        masteryLevel: Math.max(cRec.masteryLevel, lRec.masteryLevel),
        attempts,
        correct,
        weakCount: Math.min(cRec.weakCount, lRec.weakCount),
        traced: cRec.traced || lRec.traced,
        lastPracticedAt: latestPracticed,
        nextReviewAt: latestNextReview,
      };
    }
  }

  const cloudDate = cloud.dailyKanjiDate ?? '';
  const localDate = local.dailyKanjiDate ?? '';
  let dailyKanjiDate = cloudDate;
  let dailyKanjiIds = cloud.dailyKanjiIds ?? [];
  if (localDate > cloudDate) {
    dailyKanjiDate = localDate;
    dailyKanjiIds = local.dailyKanjiIds ?? [];
  } else if (localDate === cloudDate && localDate !== '') {
    dailyKanjiIds = Array.from(
      new Set([...(cloud.dailyKanjiIds ?? []), ...(local.dailyKanjiIds ?? [])])
    );
  }

  const kanjiAssessmentsPassed: Partial<Record<'N5' | 'N4' | 'N3', number>> = {};
  for (const level of levels) {
    const cScore = cloud.kanjiAssessmentsPassed?.[level];
    const lScore = local.kanjiAssessmentsPassed?.[level];
    if (typeof cScore === 'number' || typeof lScore === 'number') {
      kanjiAssessmentsPassed[level] = Math.max(cScore ?? 0, lScore ?? 0);
    }
  }

  return {
    kanaMasteredIds,
    skillStats,
    jlptMockHistory,
    kanjiProgress,
    dailyKanjiTarget: cloud.dailyKanjiTarget ?? local.dailyKanjiTarget ?? 5,
    dailyKanjiDate,
    dailyKanjiIds,
    kanjiAssessmentsPassed,
  };
}

/**
 * Validates and normalizes an untrusted JSONB or localStorage progress object
 * into a safe, complete LearnerProgress structure.
 */
export function sanitizeProgressPayload(
  raw: unknown,
  fallbackName = 'Traveler'
): LearnerProgress {
  const base = createInitialProgress();
  base.learnerName = fallbackName;

  if (!raw || typeof raw !== 'object') {
    return base;
  }

  const data = raw as Partial<LearnerProgress>;

  const completedLessons: Record<string, CompletedLessonRecord> = {};
  if (data.completedLessons && typeof data.completedLessons === 'object') {
    for (const [lessonId, rec] of Object.entries(data.completedLessons)) {
      if (!rec || typeof rec !== 'object') continue;
      completedLessons[lessonId] = {
        lessonId: typeof rec.lessonId === 'string' ? rec.lessonId : lessonId,
        completedAt:
          typeof rec.completedAt === 'string'
            ? rec.completedAt
            : new Date().toISOString(),
        bestAccuracy: clampNumber(rec.bestAccuracy, 0, 100, 100),
        xpEarned: clampNumber(rec.xpEarned, 0, 100000, 0),
        completions: clampNumber(rec.completions, 1, 10000, 1),
      };
    }
  }

  const reviewEntries: Record<string, ReviewProgressEntry> = {};
  if (
    data.reviewEntries &&
    typeof data.reviewEntries === 'object' &&
    Object.keys(data.reviewEntries).length > 0
  ) {
    for (const [itemId, entry] of Object.entries(data.reviewEntries)) {
      if (!entry || typeof entry !== 'object') continue;
      reviewEntries[itemId] = {
        itemId: typeof entry.itemId === 'string' ? entry.itemId : itemId,
        strength: clampNumber(entry.strength, 0, 5, 1),
        needsReview: Boolean(entry.needsReview),
        lastReviewedAt:
          typeof entry.lastReviewedAt === 'string' ? entry.lastReviewedAt : null,
        correctStreak: clampNumber(entry.correctStreak, 0, 10000, 0),
      };
    }
  } else {
    Object.assign(reviewEntries, base.reviewEntries);
  }

  const unlockedAchievementIds = Array.isArray(data.unlockedAchievementIds)
    ? Array.from(
        new Set(
          data.unlockedAchievementIds.filter(
            (id): id is string => typeof id === 'string' && id.trim().length > 0
          )
        )
      )
    : [];

  const learnerName =
    typeof data.learnerName === 'string' && data.learnerName.trim().length > 0
      ? data.learnerName.trim().slice(0, 60)
      : fallbackName;

  return {
    learnerName,
    xp: clampNumber(data.xp, 0, 10_000_000, 0),
    dailyXp: clampNumber(data.dailyXp, 0, 100_000, 0),
    dailyGoalXp: clampNumber(data.dailyGoalXp, 10, 1000, base.dailyGoalXp),
    streakDays: clampNumber(data.streakDays, 1, 100_000, 1),
    completedLessons,
    practiceSessionsCompleted: clampNumber(
      data.practiceSessionsCompleted,
      0,
      100_000,
      0
    ),
    speakingSessionsCompleted: clampNumber(
      data.speakingSessionsCompleted,
      0,
      100_000,
      0
    ),
    reviewEntries,
    unlockedAchievementIds,
    lastActiveDate:
      typeof data.lastActiveDate === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(data.lastActiveDate)
        ? data.lastActiveDate
        : getTodayIsoDate(),
    skillMastery: sanitizeSkillMastery(data.skillMastery),
  };
}

function clampNumber(
  value: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

/**
 * Returns true if the learner has completed at least one lesson, earned XP,
 * practiced, spoken, mastered kana, taken a JLPT mock, or reviewed any card beyond starter state.
 */
export function hasMeaningfulProgress(progress: LearnerProgress | null): boolean {
  if (!progress) return false;
  if (progress.xp > 0 || progress.dailyXp > 0) return true;
  if (Object.keys(progress.completedLessons).length > 0) return true;
  if (progress.practiceSessionsCompleted > 0) return true;
  if (progress.speakingSessionsCompleted > 0) return true;
  if (progress.unlockedAchievementIds.length > 0) return true;

  if (progress.skillMastery) {
    if (progress.skillMastery.kanaMasteredIds.length > 0) return true;
    if (Object.keys(progress.skillMastery.jlptMockHistory).length > 0) return true;
    if (
      progress.skillMastery.kanjiProgress &&
      Object.keys(progress.skillMastery.kanjiProgress).length > 0
    ) {
      return true;
    }
    if (
      progress.skillMastery.kanjiAssessmentsPassed &&
      Object.keys(progress.skillMastery.kanjiAssessmentsPassed).length > 0
    ) {
      return true;
    }
    if (
      Object.values(progress.skillMastery.skillStats).some(
        (stat) => stat.attempts > 0
      )
    ) {
      return true;
    }
  }

  return Object.values(progress.reviewEntries).some(
    (entry) => entry.lastReviewedAt !== null || entry.correctStreak > 0
  );
}

/**
 * Deterministically merges cloud and guest local progress without duplicating
 * XP or duplicating lesson completions.
 */
export function mergeLearnerProgress(
  cloudRaw: LearnerProgress,
  localRaw: LearnerProgress,
  preferredDisplayName?: string
): LearnerProgress {
  const cloud = sanitizeProgressPayload(cloudRaw);
  const local = sanitizeProgressPayload(localRaw);

  // 1. Deduplicated lesson completions union
  const mergedLessons: Record<string, CompletedLessonRecord> = {
    ...cloud.completedLessons,
  };
  let uniqueLocalLessonXp = 0;
  let uniqueCloudLessonXp = 0;

  for (const [lessonId, cloudRec] of Object.entries(cloud.completedLessons)) {
    if (!local.completedLessons[lessonId]) {
      uniqueCloudLessonXp += cloudRec.xpEarned;
    }
  }

  for (const [lessonId, localRec] of Object.entries(local.completedLessons)) {
    const existing = mergedLessons[lessonId];
    if (!existing) {
      mergedLessons[lessonId] = { ...localRec };
      uniqueLocalLessonXp += localRec.xpEarned;
    } else {
      mergedLessons[lessonId] = {
        lessonId,
        completedAt:
          existing.completedAt >= localRec.completedAt
            ? existing.completedAt
            : localRec.completedAt,
        bestAccuracy: Math.max(existing.bestAccuracy, localRec.bestAccuracy),
        xpEarned: Math.max(existing.xpEarned, localRec.xpEarned),
        completions: Math.max(existing.completions, localRec.completions),
      };
    }
  }

  // 2. Anti-duplication XP merge
  const mergedXp =
    cloud.xp >= local.xp
      ? cloud.xp + uniqueLocalLessonXp
      : local.xp + uniqueCloudLessonXp;

  // 3. Daily XP merge based on most recent active date
  const latestDate =
    cloud.lastActiveDate >= local.lastActiveDate
      ? cloud.lastActiveDate
      : local.lastActiveDate;

  let mergedDailyXp = cloud.dailyXp;
  if (cloud.lastActiveDate === local.lastActiveDate) {
    mergedDailyXp = Math.max(cloud.dailyXp, local.dailyXp);
  } else if (local.lastActiveDate > cloud.lastActiveDate) {
    mergedDailyXp = local.dailyXp;
  }

  // 4. Review cards union per item_id
  const mergedReviews: Record<string, ReviewProgressEntry> = {
    ...cloud.reviewEntries,
  };
  for (const [itemId, localEntry] of Object.entries(local.reviewEntries)) {
    const existing = mergedReviews[itemId];
    if (!existing) {
      mergedReviews[itemId] = { ...localEntry };
    } else {
      const latestReviewedAt = pickLatestIso(
        existing.lastReviewedAt,
        localEntry.lastReviewedAt
      );
      const bestStrength = Math.max(existing.strength, localEntry.strength);
      const bestStreak = Math.max(
        existing.correctStreak,
        localEntry.correctStreak
      );
      mergedReviews[itemId] = {
        itemId,
        strength: bestStrength,
        correctStreak: bestStreak,
        lastReviewedAt: latestReviewedAt,
        needsReview:
          bestStrength >= 3
            ? existing.needsReview && localEntry.needsReview
            : true,
      };
    }
  }

  // 5. Choose best display name
  const chosenName =
    (preferredDisplayName && preferredDisplayName.trim()) ||
    (cloud.learnerName !== 'Traveler' ? cloud.learnerName : local.learnerName) ||
    'Traveler';

  // 6. Deduplicated achievements + merged skill mastery
  const baseMerged: LearnerProgress = {
    learnerName: chosenName.slice(0, 60),
    xp: mergedXp,
    dailyXp: mergedDailyXp,
    dailyGoalXp: cloud.dailyGoalXp,
    streakDays: Math.max(cloud.streakDays, local.streakDays),
    completedLessons: mergedLessons,
    practiceSessionsCompleted: Math.max(
      cloud.practiceSessionsCompleted,
      local.practiceSessionsCompleted
    ),
    speakingSessionsCompleted: Math.max(
      cloud.speakingSessionsCompleted,
      local.speakingSessionsCompleted
    ),
    reviewEntries: mergedReviews,
    unlockedAchievementIds: Array.from(
      new Set([
        ...cloud.unlockedAchievementIds,
        ...local.unlockedAchievementIds,
      ])
    ),
    lastActiveDate: latestDate,
    skillMastery: mergeSkillMastery(cloud.skillMastery, local.skillMastery),
  };

  return evaluateAchievements(baseMerged).updatedProgress;
}

function pickLatestIso(a: string | null, b: string | null): string | null {
  if (!a) return b;
  if (!b) return a;
  return a >= b ? a : b;
}

export interface MigrationSummary {
  localLessonsCount: number;
  cloudLessonsCount: number;
  mergedLessonsCount: number;
  localXp: number;
  cloudXp: number;
  mergedXp: number;
  overlappingLessonsCount: number;
}

export function buildMigrationSummary(
  cloud: LearnerProgress | null,
  local: LearnerProgress
): MigrationSummary {
  const localIds = Object.keys(local.completedLessons);
  const cloudIds = cloud ? Object.keys(cloud.completedLessons) : [];
  const cloudSet = new Set(cloudIds);
  const overlappingLessonsCount = localIds.filter((id) =>
    cloudSet.has(id)
  ).length;
  const merged = cloud ? mergeLearnerProgress(cloud, local) : local;

  return {
    localLessonsCount: localIds.length,
    cloudLessonsCount: cloudIds.length,
    mergedLessonsCount: Object.keys(merged.completedLessons).length,
    localXp: local.xp,
    cloudXp: cloud?.xp ?? 0,
    mergedXp: merged.xp,
    overlappingLessonsCount,
  };
}
