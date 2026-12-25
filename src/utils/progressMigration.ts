import type {
  CompletedLessonRecord,
  LearnerProgress,
  ReviewContentType,
  ReviewHistoryEntry,
  ReviewProgressEntry,
  ReviewRatingInt,
  SerializedFsrsCard,
} from '../types/adventure';
import type {
  JlptExamLevel,
  JlptMockRecord,
  KanjiProgressRecord,
  SkillMasteryData,
} from '../types/curriculum';
import { ACHIEVEMENTS } from '../data/curriculum';
import {
  createDefaultSkillMastery,
  createInitialProgress,
  evaluateAchievements,
  getTodayIsoDate,
  normalizeDailyStateForRead,
  SKILL_DOMAINS,
} from './progression';
import {
  MAX_REVIEW_HISTORY_ENTRIES,
  migrateLegacyReviewEntry,
  sanitizeFsrsSettings,
} from './fsrsEngine';
import { migrateLegacyKanjiScheduleToFsrs } from './kanjiEngine';
import { getCatalogItem } from './reviewCatalog';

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

  const jlptMockAwardedLevels = sanitizeExamLevelList(
    data.jlptMockAwardedLevels
  );
  const kanjiAssessmentAwardedLevels = sanitizeExamLevelList(
    data.kanjiAssessmentAwardedLevels
  );

  const readingAnswers = sanitizeStringMap(data.readingAnswers);
  const listeningAnswers = sanitizeStringMap(data.listeningAnswers);
  const kanaAwardedIds = sanitizeIdList(data.kanaAwardedIds, 500);
  const kanjiStudiedIds = sanitizeIdList(data.kanjiStudiedIds, 1000);
  const speakingCompletedIds = sanitizeIdList(data.speakingCompletedIds, 500);
  const practiceAwardedIds = sanitizeIdList(data.practiceAwardedIds, 2000);
  const practiceCompletedSessionIds = sanitizeIdList(
    data.practiceCompletedSessionIds,
    500
  );
  const writingCompletedIds = sanitizeIdList(data.writingCompletedIds, 500);
  const writingDrafts = sanitizeDraftMap(data.writingDrafts, 50, 2000);
  const writingChecklist = sanitizeBooleanMap(data.writingChecklist, 500);

  return {
    kanaMasteredIds,
    skillStats,
    jlptMockHistory,
    jlptMockAwardedLevels,
    kanjiProgress,
    dailyKanjiTarget,
    dailyKanjiDate,
    dailyKanjiIds,
    kanjiAssessmentsPassed,
    kanjiAssessmentAwardedLevels,
    readingAnswers,
    listeningAnswers,
    kanaAwardedIds,
    kanjiStudiedIds,
    speakingCompletedIds,
    practiceAwardedIds,
    practiceCompletedSessionIds,
    writingCompletedIds,
    writingDrafts,
    writingChecklist,
  };
}

function sanitizeExamLevelList(raw: unknown): JlptExamLevel[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set<JlptExamLevel>();
  for (const item of raw) {
    if (item === 'N5' || item === 'N4' || item === 'N3') {
      valid.add(item);
    }
  }
  return Array.from(valid);
}

function sanitizeIdList(raw: unknown, maxLen: number): string[] {
  if (!Array.isArray(raw)) return [];
  return Array.from(
    new Set(
      raw.filter(
        (id): id is string =>
          typeof id === 'string' && id.trim().length > 0 && id.length <= 120
      )
    )
  ).slice(0, maxLen);
}

function sanitizeDraftMap(
  raw: unknown,
  maxKeys: number,
  maxChars: number
): Record<string, string> {
  const cleaned: Record<string, string> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return cleaned;
  let count = 0;
  for (const [k, v] of Object.entries(raw)) {
    if (count >= maxKeys) break;
    if (
      typeof k === 'string' &&
      k.trim().length > 0 &&
      k.length <= 120 &&
      typeof v === 'string' &&
      v.length > 0
    ) {
      cleaned[k] = v.slice(0, maxChars);
      count += 1;
    }
  }
  return cleaned;
}

function sanitizeBooleanMap(
  raw: unknown,
  maxKeys: number
): Record<string, boolean> {
  const cleaned: Record<string, boolean> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return cleaned;
  let count = 0;
  for (const [k, v] of Object.entries(raw)) {
    if (count >= maxKeys) break;
    if (
      typeof k === 'string' &&
      k.trim().length > 0 &&
      k.length <= 140 &&
      v === true
    ) {
      cleaned[k] = true;
      count += 1;
    }
  }
  return cleaned;
}

function sanitizeStringMap(raw: unknown): Record<string, string> {
  const cleaned: Record<string, string> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return cleaned;
  for (const [k, v] of Object.entries(raw)) {
    if (
      typeof k === 'string' &&
      k.trim().length > 0 &&
      k.length <= 120 &&
      typeof v === 'string' &&
      v.trim().length > 0 &&
      v.length <= 40
    ) {
      cleaned[k] = v;
    }
  }
  return cleaned;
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

  const readingAnswers: Record<string, string> = {
    ...(local.readingAnswers ?? {}),
    ...(cloud.readingAnswers ?? {}),
  };
  const listeningAnswers: Record<string, string> = {
    ...(local.listeningAnswers ?? {}),
    ...(cloud.listeningAnswers ?? {}),
  };
  const kanaAwardedIds = Array.from(
    new Set([...(cloud.kanaAwardedIds ?? []), ...(local.kanaAwardedIds ?? [])])
  );
  const kanjiStudiedIds = Array.from(
    new Set([...(cloud.kanjiStudiedIds ?? []), ...(local.kanjiStudiedIds ?? [])])
  );
  const speakingCompletedIds = Array.from(
    new Set([
      ...(cloud.speakingCompletedIds ?? []),
      ...(local.speakingCompletedIds ?? []),
    ])
  );
  const practiceAwardedIds = Array.from(
    new Set([
      ...(cloud.practiceAwardedIds ?? []),
      ...(local.practiceAwardedIds ?? []),
    ])
  );
  const practiceCompletedSessionIds = Array.from(
    new Set([
      ...(cloud.practiceCompletedSessionIds ?? []),
      ...(local.practiceCompletedSessionIds ?? []),
    ])
  ).slice(-500);
  const writingCompletedIds = Array.from(
    new Set([
      ...(cloud.writingCompletedIds ?? []),
      ...(local.writingCompletedIds ?? []),
    ])
  );
  const writingDrafts: Record<string, string> = {
    ...(local.writingDrafts ?? {}),
    ...(cloud.writingDrafts ?? {}),
  };
  const writingChecklist: Record<string, boolean> = {
    ...(local.writingChecklist ?? {}),
    ...(cloud.writingChecklist ?? {}),
  };

  const jlptMockAwardedLevels = Array.from(
    new Set([
      ...(cloud.jlptMockAwardedLevels ?? []),
      ...(local.jlptMockAwardedLevels ?? []),
      ...(Object.keys(jlptMockHistory) as JlptExamLevel[]),
    ])
  );
  const kanjiAssessmentAwardedLevels = Array.from(
    new Set([
      ...(cloud.kanjiAssessmentAwardedLevels ?? []),
      ...(local.kanjiAssessmentAwardedLevels ?? []),
      ...(Object.keys(kanjiAssessmentsPassed) as ('N5' | 'N4' | 'N3')[]),
    ])
  );

  return {
    kanaMasteredIds,
    skillStats,
    jlptMockHistory,
    jlptMockAwardedLevels,
    kanjiProgress,
    dailyKanjiTarget: cloud.dailyKanjiTarget ?? local.dailyKanjiTarget ?? 5,
    dailyKanjiDate,
    dailyKanjiIds,
    kanjiAssessmentsPassed,
    kanjiAssessmentAwardedLevels,
    readingAnswers,
    listeningAnswers,
    kanaAwardedIds,
    kanjiStudiedIds,
    speakingCompletedIds,
    practiceAwardedIds,
    practiceCompletedSessionIds,
    writingCompletedIds,
    writingDrafts,
    writingChecklist,
  };
}

function sanitizeContentType(raw: unknown): ReviewContentType | undefined {
  if (
    raw === 'vocabulary' ||
    raw === 'grammar' ||
    raw === 'kanji' ||
    raw === 'kana' ||
    raw === 'lesson'
  ) {
    return raw;
  }
  return undefined;
}

function sanitizeFsrsCardPayload(raw: unknown): SerializedFsrsCard | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const card = raw as Partial<SerializedFsrsCard>;
  if (typeof card.due !== 'string' || !Number.isFinite(Date.parse(card.due))) {
    return undefined;
  }
  const stateNum = card.state;
  const state =
    stateNum === 0 || stateNum === 1 || stateNum === 2 || stateNum === 3
      ? stateNum
      : 0;
  return {
    due: new Date(Date.parse(card.due)).toISOString(),
    stability:
      typeof card.stability === 'number' && Number.isFinite(card.stability)
        ? Math.max(0, card.stability)
        : 0,
    difficulty:
      typeof card.difficulty === 'number' && Number.isFinite(card.difficulty)
        ? Math.max(0, Math.min(10, card.difficulty))
        : 0,
    scheduled_days: clampNumber(card.scheduled_days, 0, 36500, 0),
    learning_steps: clampNumber(card.learning_steps, 0, 20, 0),
    reps: clampNumber(card.reps, 0, 100_000, 0),
    lapses: clampNumber(card.lapses, 0, 100_000, 0),
    state,
    last_review:
      typeof card.last_review === 'string' &&
      Number.isFinite(Date.parse(card.last_review))
        ? new Date(Date.parse(card.last_review)).toISOString()
        : null,
  };
}

export function sanitizeReviewEntryPayload(
  itemId: string,
  raw: unknown
): ReviewProgressEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const entry = raw as Partial<ReviewProgressEntry>;
  const resolvedId =
    typeof entry.itemId === 'string' && entry.itemId.trim().length > 0
      ? entry.itemId
      : itemId;
  const catalog = getCatalogItem(resolvedId);
  const fsrs = sanitizeFsrsCardPayload(entry.fsrs);

  const normalized: ReviewProgressEntry = {
    itemId: resolvedId,
    strength: clampNumber(entry.strength, 0, 5, 1),
    needsReview: Boolean(entry.needsReview),
    lastReviewedAt:
      typeof entry.lastReviewedAt === 'string' &&
      Number.isFinite(Date.parse(entry.lastReviewedAt))
        ? entry.lastReviewedAt
        : null,
    correctStreak: clampNumber(entry.correctStreak, 0, 10000, 0),
    fsrs,
    contentType: sanitizeContentType(entry.contentType) ?? catalog?.contentType,
    jlptLevel:
      entry.jlptLevel === 'Foundation' ||
      entry.jlptLevel === 'N5' ||
      entry.jlptLevel === 'N4' ||
      entry.jlptLevel === 'N3'
        ? entry.jlptLevel
        : catalog?.jlptLevel,
    enrolledAt:
      typeof entry.enrolledAt === 'string' &&
      Number.isFinite(Date.parse(entry.enrolledAt))
        ? entry.enrolledAt
        : undefined,
  };

  return migrateLegacyReviewEntry(normalized);
}

function sanitizeReviewHistory(raw: unknown): ReviewHistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const cleaned: ReviewHistoryEntry[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Partial<ReviewHistoryEntry>;
    if (typeof rec.itemId !== 'string' || !rec.itemId.trim()) continue;
    if (
      typeof rec.reviewedAt !== 'string' ||
      !Number.isFinite(Date.parse(rec.reviewedAt))
    ) {
      continue;
    }
    const rating: ReviewRatingInt =
      rec.rating === 1 || rec.rating === 2 || rec.rating === 3 || rec.rating === 4
        ? rec.rating
        : 3;
    const iso = new Date(Date.parse(rec.reviewedAt)).toISOString();
    const dedupeKey = `${rec.itemId}|${iso}|${rating}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    cleaned.push({
      id: typeof rec.id === 'string' ? rec.id : undefined,
      itemId: rec.itemId,
      rating,
      reviewedAt: iso,
      stateBefore:
        rec.stateBefore === 0 ||
        rec.stateBefore === 1 ||
        rec.stateBefore === 2 ||
        rec.stateBefore === 3
          ? rec.stateBefore
          : undefined,
      scheduledDays:
        typeof rec.scheduledDays === 'number' && Number.isFinite(rec.scheduledDays)
          ? Math.max(0, Math.round(rec.scheduledDays))
          : undefined,
    });
  }

  return cleaned
    .sort((a, b) => (a.reviewedAt < b.reviewedAt ? 1 : a.reviewedAt > b.reviewedAt ? -1 : 0))
    .slice(0, MAX_REVIEW_HISTORY_ENTRIES);
}

/**
 * Validates and normalizes an untrusted JSONB or localStorage progress object
 * into a safe, complete LearnerProgress structure.
 */
export function sanitizeProgressPayload(
  raw: unknown,
  fallbackName = 'Traveler',
  todayIso = getTodayIsoDate()
): LearnerProgress {
  const base = createInitialProgress(todayIso);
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
      const sanitizedEntry = sanitizeReviewEntryPayload(itemId, entry);
      if (sanitizedEntry) {
        reviewEntries[sanitizedEntry.itemId] = sanitizedEntry;
      }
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

  const sanitizedMastery = sanitizeSkillMastery(data.skillMastery);
  const transitionedEntries = migrateLegacyKanjiScheduleToFsrs(
    reviewEntries,
    sanitizedMastery.kanjiProgress
  ).reviewEntries;

  const cleaned: LearnerProgress = {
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
    reviewEntries: transitionedEntries,
    unlockedAchievementIds,
    lastActiveDate:
      typeof data.lastActiveDate === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(data.lastActiveDate)
        ? data.lastActiveDate
        : todayIso,
    skillMastery: sanitizedMastery,
    fsrsSettings: sanitizeFsrsSettings(data.fsrsSettings),
    reviewHistory: sanitizeReviewHistory(data.reviewHistory),
    ...(data.reviewHistoryTruncated === true
      ? { reviewHistoryTruncated: true }
      : {}),
  };

  return normalizeDailyStateForRead(cleaned, todayIso);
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
      progress.skillMastery.readingAnswers &&
      Object.keys(progress.skillMastery.readingAnswers).length > 0
    ) {
      return true;
    }
    if (
      progress.skillMastery.listeningAnswers &&
      Object.keys(progress.skillMastery.listeningAnswers).length > 0
    ) {
      return true;
    }
    if ((progress.skillMastery.speakingCompletedIds?.length ?? 0) > 0) {
      return true;
    }
    if ((progress.skillMastery.practiceCompletedSessionIds?.length ?? 0) > 0) {
      return true;
    }
    if ((progress.skillMastery.writingCompletedIds?.length ?? 0) > 0) {
      return true;
    }
    if (
      progress.skillMastery.writingDrafts &&
      Object.keys(progress.skillMastery.writingDrafts).length > 0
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

  if ((progress.reviewHistory?.length ?? 0) > 0) return true;

  return Object.values(progress.reviewEntries).some(
    (entry) =>
      entry.lastReviewedAt !== null ||
      entry.correctStreak > 0 ||
      (entry.fsrs?.reps ?? 0) > 0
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

  for (const [lessonId, localRec] of Object.entries(local.completedLessons)) {
    const existing = mergedLessons[lessonId];
    if (!existing) {
      mergedLessons[lessonId] = { ...localRec };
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

  // 2. Conservative, commutative, monotonic, idempotent XP merge.
  // Historical non-lesson XP lacks an event-level ledger in existing snapshots,
  // so exact cross-device non-lesson deduplication is impossible from aggregates alone.
  // We compute:
  //   mergedLessonXp = sum of deduplicated lesson union xpEarned
  //   unionAchXp     = sum of known bonusXp for unioned unlockedAchievementIds
  //   nonLessonXp    = max(nonLessonCloud, nonLessonLocal)  (no double-counting)
  // and floor the result at max(cloud.xp, local.xp) so progress never regresses.
  const achievementBonusMap = new Map<string, number>();
  for (const badge of ACHIEVEMENTS) {
    achievementBonusMap.set(badge.id, badge.xpBonus);
  }
  const sumLessonXp = (lessons: Record<string, CompletedLessonRecord>) =>
    Object.values(lessons).reduce((acc, rec) => acc + rec.xpEarned, 0);
  const sumAchXp = (ids: Iterable<string>) => {
    let total = 0;
    for (const id of new Set(ids)) {
      total += achievementBonusMap.get(id) ?? 0;
    }
    return total;
  };

  const cloudLessonXpSum = sumLessonXp(cloud.completedLessons);
  const localLessonXpSum = sumLessonXp(local.completedLessons);
  const mergedLessonXpSum = sumLessonXp(mergedLessons);

  const cloudAchXpSum = sumAchXp(cloud.unlockedAchievementIds);
  const localAchXpSum = sumAchXp(local.unlockedAchievementIds);
  const unionAchIds = Array.from(
    new Set([...cloud.unlockedAchievementIds, ...local.unlockedAchievementIds])
  );
  const unionAchXpSum = sumAchXp(unionAchIds);

  const nonLessonCloud = Math.max(0, cloud.xp - cloudLessonXpSum - cloudAchXpSum);
  const nonLessonLocal = Math.max(0, local.xp - localLessonXpSum - localAchXpSum);
  const conservativeCandidateXp =
    mergedLessonXpSum + unionAchXpSum + Math.max(nonLessonCloud, nonLessonLocal);
  const mergedXp = Math.max(cloud.xp, local.xp, conservativeCandidateXp);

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

  // 4. Review cards union per item_id (preserving richest FSRS state)
  const mergedReviews: Record<string, ReviewProgressEntry> = {
    ...cloud.reviewEntries,
  };
  for (const [itemId, localEntry] of Object.entries(local.reviewEntries)) {
    const existing = mergedReviews[itemId];
    if (!existing) {
      mergedReviews[itemId] = { ...localEntry };
    } else {
      const cReps = existing.fsrs?.reps ?? existing.correctStreak;
      const lReps = localEntry.fsrs?.reps ?? localEntry.correctStreak;
      const latestReviewedAt = pickLatestIso(
        existing.lastReviewedAt,
        localEntry.lastReviewedAt
      );
      const preferLocalFsrs =
        lReps > cReps ||
        (lReps === cReps &&
          localEntry.lastReviewedAt !== null &&
          existing.lastReviewedAt !== null &&
          localEntry.lastReviewedAt > existing.lastReviewedAt);
      const chosen = preferLocalFsrs ? localEntry : existing;

      mergedReviews[itemId] = {
        ...chosen,
        itemId,
        strength: Math.max(existing.strength, localEntry.strength),
        correctStreak: Math.max(
          existing.correctStreak,
          localEntry.correctStreak
        ),
        lastReviewedAt: latestReviewedAt,
        contentType: existing.contentType ?? localEntry.contentType,
        jlptLevel: existing.jlptLevel ?? localEntry.jlptLevel,
        enrolledAt: existing.enrolledAt ?? localEntry.enrolledAt,
      };
    }
  }

  // 4b. Deduplicated reviewHistory union
  const mergedHistory = sanitizeReviewHistory([
    ...(cloud.reviewHistory ?? []),
    ...(local.reviewHistory ?? []),
  ]);

  // 5. Choose best display name
  const chosenName =
    (preferredDisplayName && preferredDisplayName.trim()) ||
    (cloud.learnerName !== 'Traveler' ? cloud.learnerName : local.learnerName) ||
    'Traveler';

  const mergedMastery = mergeSkillMastery(cloud.skillMastery, local.skillMastery);
  const transitionedMergedReviews = migrateLegacyKanjiScheduleToFsrs(
    mergedReviews,
    mergedMastery.kanjiProgress
  ).reviewEntries;
  const mergedTruncated =
    Boolean(cloud.reviewHistoryTruncated || local.reviewHistoryTruncated) ||
    undefined;

  // 6. Deduplicated achievements + merged skill mastery + FSRS settings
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
    reviewEntries: transitionedMergedReviews,
    unlockedAchievementIds: unionAchIds,
    lastActiveDate: latestDate,
    skillMastery: mergedMastery,
    fsrsSettings: sanitizeFsrsSettings(cloud.fsrsSettings ?? local.fsrsSettings),
    reviewHistory: mergedHistory,
    ...(mergedTruncated ? { reviewHistoryTruncated: true } : {}),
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
