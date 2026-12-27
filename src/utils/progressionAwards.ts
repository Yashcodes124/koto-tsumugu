import type {
  AchievementDefinition,
  LearnerProgress,
  LessonDefinition,
} from '../types/adventure';
import type {
  JlptMockRecord,
  KanjiProgressRecord,
  SkillDomain,
} from '../types/curriculum';
import { LESSONS } from '../data/curriculum';
import { ALL_KANJI } from '../data/kanji';
import {
  createEnrolledReviewEntry,
  migrateLegacyReviewEntry,
} from './fsrsEngine';
import {
  getCatalogItem,
  isCatalogItemAlreadyEnrolled,
} from './reviewCatalog';
import { applyDailyRollover, resolveLocalIsoDate } from './progressionDates';
import {
  computeLessonStatuses,
  ensureSkillMastery,
  evaluateAchievements,
  SKILL_DOMAINS,
} from './progressionCore';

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
