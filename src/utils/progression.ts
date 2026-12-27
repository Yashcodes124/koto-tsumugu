/**
 * Public progression module facade.
 * Implementation is decomposed into cohesive internal modules:
 * - progressionDates.ts   (local calendar dates & daily rollover rules)
 * - progressionCore.ts    (defaults, rank, unlocks, achievements, track summaries)
 * - progressionAwards.ts  (idempotent XP, lesson, skill, assessment & writing mutators)
 * - progressionReviews.ts (FSRS enrollment, grading, deck sorting & due counts)
 */
export {
  getTodayIsoDate,
  resolveLocalIsoDate,
  diffCalendarDays,
  normalizeDailyStateForRead,
  applyDailyRollover,
} from './progressionDates';

export {
  SKILL_DOMAINS,
  type LearnerRank,
  createDefaultSkillMastery,
  ensureSkillMastery,
  createInitialProgress,
  computeLearnerRank,
  isLessonUnlocked,
  computeLessonStatuses,
  getNextActiveLesson,
  computeRegionStatus,
  evaluateAchievements,
  checkSentenceSequence,
  computeTrackProgress,
  getRegionForLesson,
} from './progressionCore';

export {
  recordLessonCompletion,
  recordSkillAttempt,
  recordReadingQuestionAnswer,
  recordListeningClipAnswer,
  toggleKanaMastery,
  recordJlptMockResult,
  recordKanjiStudyAttempt,
  setDailyKanjiTarget,
  recordKanjiAssessmentResult,
  type DomainMasterySummary,
  computeSkillMasterySummary,
  recordPracticeReward,
  recordSpeakingCompletion,
  recordWritingCompletion,
  updateWritingDraft,
  updateWritingChecklist,
} from './progressionAwards';

export {
  enrollCatalogItems,
  enrollDomainItems,
  updateFsrsSettings,
  recordReviewResult,
  type ReviewDeckItem,
  getReviewDeck,
  getFsrsDueKanjiCount,
} from './progressionReviews';
