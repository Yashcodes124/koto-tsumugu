import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyDailyRollover,
  checkSentenceSequence,
  computeLearnerRank,
  computeLessonStatuses,
  computeRegionStatus,
  computeSkillMasterySummary,
  computeTrackProgress,
  createInitialProgress,
  diffCalendarDays,
  getFsrsDueKanjiCount,
  getNextActiveLesson,
  getReviewDeck,
  recordJlptMockResult,
  recordKanjiAssessmentResult,
  recordKanjiStudyAttempt,
  recordLessonCompletion,
  recordListeningClipAnswer,
  recordPracticeReward,
  recordReadingQuestionAnswer,
  recordReviewResult,
  recordSkillAttempt,
  recordSpeakingCompletion,
  recordWritingCompletion,
  resolveLocalIsoDate,
  toggleKanaMastery,
  updateWritingChecklist,
  updateWritingDraft,
} from './progression';
import { LESSONS } from '../data/curriculum';
import { sanitizeProgressPayload } from './progressMigration';

test('initial progress starts with hiragana-recognition active and locked later lessons', () => {
  const progress = createInitialProgress('2026-12-11');
  const statuses = computeLessonStatuses(progress);

  assert.equal(statuses['hiragana-recognition'], 'active');
  assert.equal(statuses['basic-greetings'], 'available');
  assert.equal(statuses['katakana-recognition'], 'available');
  assert.equal(statuses['self-introduction'], 'locked');
  assert.equal(statuses['n4-kyoto-requests'], 'locked');
  assert.equal(getNextActiveLesson(progress).id, 'hiragana-recognition');
});

test('completing first lesson awards XP, unlocks self-introduction, and triggers First Harbor Step achievement', () => {
  const initial = createInitialProgress('2026-12-11');
  const firstLesson = LESSONS.find((l) => l.id === 'hiragana-recognition')!;

  const result = recordLessonCompletion(
    initial,
    firstLesson,
    3,
    3,
    '2026-12-11T10:00:00.000Z'
  );

  assert.equal(result.accuracy, 100);
  // 40 base + 10 perfect bonus = 50 lesson XP, plus 25 First Harbor Step + 30 Daily Goal Keeper = 105 XP total
  assert.equal(result.xpEarned, 50);
  assert.ok(result.progress.xp >= 50);
  assert.ok(result.newlyUnlockedLessonIds.includes('self-introduction'));
  assert.ok(
    result.newlyUnlockedAchievements.some((a) => a.id === 'first-steps')
  );

  const afterStatuses = computeLessonStatuses(result.progress);
  assert.equal(afterStatuses['hiragana-recognition'], 'completed');
  assert.equal(afterStatuses['basic-greetings'], 'active');
  assert.equal(afterStatuses['self-introduction'], 'available');
});

test('rank progression advances smoothly as XP rises', () => {
  const r1 = computeLearnerRank(0);
  const r2 = computeLearnerRank(75);
  const r5 = computeLearnerRank(500);

  assert.equal(r1.level, 1);
  assert.equal(r2.level, 2);
  assert.equal(r5.level, 5);
  assert.ok(r2.percentToNext > 0 && r2.percentToNext < 100);
});

test('sentence tile sequence validation requires exact Japanese word order', () => {
  assert.equal(
    checkSentenceSequence(
      ['わたし', 'は', 'みず', 'を', 'のみます'],
      ['わたし', 'は', 'みず', 'を', 'のみます']
    ),
    true
  );
  assert.equal(
    checkSentenceSequence(
      ['わたし', 'みず', 'は', 'を', 'のみます'],
      ['わたし', 'は', 'みず', 'を', 'のみます']
    ),
    false
  );
});

test('review updates card strength and awards XP', () => {
  const initial = createInitialProgress('2026-12-11');
  const deckBefore = getReviewDeck(initial);
  assert.ok(deckBefore.length >= 2);

  const afterRemember = recordReviewResult(initial, 'rev-umi', true);
  assert.equal(afterRemember.reviewEntries['rev-umi'].strength, 2);
  assert.equal(afterRemember.xp, 10);

  const afterForgot = recordReviewResult(afterRemember, 'rev-umi', false);
  assert.equal(afterForgot.reviewEntries['rev-umi'].strength, 1);
  assert.equal(afterForgot.reviewEntries['rev-umi'].needsReview, true);
});

test('practice, speaking, region status, and track mastery stay consistent', () => {
  let state = createInitialProgress('2026-12-11');
  state = recordPracticeReward(state, 20, true).progress;
  state = recordSpeakingCompletion(state, 30).progress;

  assert.equal(state.practiceSessionsCompleted, 1);
  assert.equal(state.speakingSessionsCompleted, 1);
  assert.ok(state.unlockedAchievementIds.includes('practice-crafter'));
  assert.ok(state.unlockedAchievementIds.includes('voice-of-japan'));

  const harbor = computeRegionStatus('hiragana-harbor', state);
  assert.equal(harbor.status, 'active');

  const tracks = computeTrackProgress(state);
  assert.equal(tracks.length, 4);
  assert.equal(tracks[0].track, 'Foundation');
  assert.equal(tracks[3].track, 'N3');
});

test('applyDailyRollover handles same day, consecutive day, gap, uninitialized date, and clock skew', () => {
  const base = createInitialProgress('2026-12-10');
  const activeDay = {
    ...base,
    dailyXp: 40,
    streakDays: 3,
    lastActiveDate: '2026-12-10',
  };

  // Same calendar day preserves streak and dailyXp
  const sameDay = applyDailyRollover(activeDay, '2026-12-10');
  assert.equal(sameDay.dailyXp, 40);
  assert.equal(sameDay.streakDays, 3);
  assert.equal(sameDay.lastActiveDate, '2026-12-10');

  // Next consecutive day resets dailyXp and increments streak by 1
  const nextDay = applyDailyRollover(activeDay, '2026-12-11');
  assert.equal(nextDay.dailyXp, 0);
  assert.equal(nextDay.streakDays, 4);
  assert.equal(nextDay.lastActiveDate, '2026-12-11');

  // Missed one or more days resets dailyXp and resets streak to 1
  const afterGap = applyDailyRollover(activeDay, '2026-12-13');
  assert.equal(afterGap.dailyXp, 0);
  assert.equal(afterGap.streakDays, 1);
  assert.equal(afterGap.lastActiveDate, '2026-12-13');

  // Uninitialized / invalid lastActiveDate initializes cleanly without NaN
  const uninitialized = applyDailyRollover(
    { ...base, dailyXp: 25, streakDays: 0, lastActiveDate: '' },
    '2026-12-11'
  );
  assert.equal(uninitialized.dailyXp, 0);
  assert.equal(uninitialized.streakDays, 1);
  assert.equal(uninitialized.lastActiveDate, '2026-12-11');

  // Future date (clock skew, diff < 0) does not wipe dailyXp or streak
  const skewed = applyDailyRollover(activeDay, '2026-12-09');
  assert.equal(skewed.dailyXp, 40);
  assert.equal(skewed.streakDays, 3);
  assert.equal(skewed.lastActiveDate, '2026-12-10');

  // Local calendar date resolution matches Date local getters (not UTC slice)
  const localSample = new Date(2026, 11, 20, 0, 15, 0); // Dec 20, 2026 00:15 local time
  assert.equal(resolveLocalIsoDate(localSample), '2026-12-20');
  assert.equal(resolveLocalIsoDate('2026-12-20'), '2026-12-20');
  assert.equal(diffCalendarDays('2026-12-20', '2026-12-21'), 1);
  assert.equal(diffCalendarDays('2026-12-20', '2026-12-23'), 3);
});

test('all 11 XP/activity mutators apply daily rollover consistently', () => {
  const starter = {
    ...createInitialProgress('2026-12-10'),
    xp: 100,
    dailyXp: 50,
    streakDays: 2,
    lastActiveDate: '2026-12-10',
  };
  const nextDay = '2026-12-11';
  const nextDayIso = '2026-12-11T12:00:00.000Z';
  const lesson = LESSONS[0];

  const cases: { name: string; result: typeof starter }[] = [
    {
      name: 'recordLessonCompletion',
      result: recordLessonCompletion(starter, lesson, 3, 3, nextDayIso).progress,
    },
    {
      name: 'recordSkillAttempt',
      result: recordSkillAttempt(starter, 'vocabulary', true, 10, nextDay).progress,
    },
    {
      name: 'recordReadingQuestionAnswer',
      result: recordReadingQuestionAnswer(starter, 'rq-1', 'a', true, 15, nextDay).progress,
    },
    {
      name: 'recordListeningClipAnswer',
      result: recordListeningClipAnswer(starter, 'lc-1', 'a', true, 15, nextDay).progress,
    },
    {
      name: 'toggleKanaMastery',
      result: toggleKanaMastery(starter, 'hira-a', nextDay).progress,
    },
    {
      name: 'recordJlptMockResult',
      result: recordJlptMockResult(
        starter,
        {
          level: 'N5',
          bestScore: 8,
          totalQuestions: 10,
          bestPercent: 80,
          attempts: 1,
          passed: true,
          lastTakenAt: nextDayIso,
          sectionScores: {
            vocabulary: { correct: 4, total: 4 },
            grammar: { correct: 2, total: 3 },
            reading: { correct: 2, total: 3 },
          },
        },
        60,
        nextDay
      ).progress,
    },
    {
      name: 'recordKanjiStudyAttempt',
      result: recordKanjiStudyAttempt(starter, 'kanji-n5-hi', true, {
        nowIso: nextDayIso,
        source: 'study',
      }).progress,
    },
    {
      name: 'recordKanjiAssessmentResult',
      result: recordKanjiAssessmentResult(starter, 'N5', 90, 45, nextDay).progress,
    },
    {
      name: 'recordPracticeReward',
      result: recordPracticeReward(starter, 20, false, 'pq-1', nextDay).progress,
    },
    {
      name: 'recordSpeakingCompletion',
      result: recordSpeakingCompletion(starter, 35, 'spk-1', nextDay).progress,
    },
    {
      name: 'recordReviewResult',
      result: recordReviewResult(starter, 'rev-umi', true, nextDayIso),
    },
  ];

  for (const { name, result } of cases) {
    assert.equal(result.streakDays, 3, `${name} should increment streak on consecutive day`);
    assert.equal(result.lastActiveDate, nextDay, `${name} should advance lastActiveDate`);
    assert.ok(result.dailyXp < 50 + (result.xp - starter.xp), `${name} should reset previous day dailyXp before adding`);
  }
});

test('kana, kanji study, speaking, practice, and writing award XP idempotently', () => {
  let state = createInitialProgress('2026-12-11');

  // Kana toggle XP-once
  const k1 = toggleKanaMastery(state, 'hira-a', '2026-12-11');
  assert.equal(k1.mastered, true);
  assert.equal(k1.xpAwarded, 5);
  const k2 = toggleKanaMastery(k1.progress, 'hira-a', '2026-12-11');
  assert.equal(k2.mastered, false);
  assert.equal(k2.xpAwarded, 0);
  const k3 = toggleKanaMastery(k2.progress, 'hira-a', '2026-12-11');
  assert.equal(k3.mastered, true);
  assert.equal(k3.xpAwarded, 0);
  assert.equal(k3.progress.xp, k1.progress.xp);
  state = k3.progress;

  // Kanji "Mark Lesson Studied" XP-once and no attempt inflation
  const ks1 = recordKanjiStudyAttempt(state, 'kanji-n5-hi', true, {
    source: 'study',
    nowIso: '2026-12-11T10:00:00.000Z',
  });
  assert.equal(ks1.awarded, true);
  const ks2 = recordKanjiStudyAttempt(ks1.progress, 'kanji-n5-hi', true, {
    source: 'study',
    nowIso: '2026-12-11T10:05:00.000Z',
  });
  assert.equal(ks2.awarded, false);
  assert.equal(ks2.progress.xp, ks1.progress.xp);
  assert.equal(
    ks2.progress.skillMastery?.skillStats.kanji.attempts,
    ks1.progress.skillMastery?.skillStats.kanji.attempts
  );
  state = ks2.progress;

  // Speaking scenario XP-once without double-counting skillStats.speaking
  const sp1 = recordSpeakingCompletion(state, 35, 'n4-scenario-1', '2026-12-11');
  assert.equal(sp1.awarded, true);
  const sp2 = recordSpeakingCompletion(sp1.progress, 35, 'n4-scenario-1', '2026-12-11');
  assert.equal(sp2.awarded, false);
  assert.equal(sp2.progress.xp, sp1.progress.xp);
  assert.equal(sp2.progress.speakingSessionsCompleted, 1);
  assert.equal(sp2.progress.skillMastery?.skillStats.speaking.attempts, 0);
  state = sp2.progress;

  // Practice question XP-once (replay remains playable without farming)
  const pq1 = recordPracticeReward(state, 20, false, 'prac-q-1', '2026-12-11');
  assert.equal(pq1.awarded, true);
  const pq2 = recordPracticeReward(pq1.progress, 20, false, 'prac-q-1', '2026-12-11');
  assert.equal(pq2.awarded, false);
  assert.equal(pq2.progress.xp, pq1.progress.xp);
  state = pq2.progress;

  // Writing completion XP-once
  const w1 = recordWritingCompletion(state, 'wp-1', 25, '2026-12-11');
  assert.equal(w1.awarded, true);
  const w2 = recordWritingCompletion(w1.progress, 'wp-1', 25, '2026-12-11');
  assert.equal(w2.awarded, false);
  assert.equal(w2.progress.xp, w1.progress.xp);
  assert.equal(w2.progress.skillMastery?.skillStats.writing.attempts, 1);
});

test('writing drafts and checklists enforce bounded size and key caps', () => {
  let state = createInitialProgress('2026-12-11');
  const longText = 'あ'.repeat(2500);
  state = updateWritingDraft(state, 'draft-0', longText);
  assert.equal(state.skillMastery?.writingDrafts?.['draft-0']?.length, 2000);

  for (let i = 1; i <= 55; i += 1) {
    state = updateWritingDraft(state, `draft-${i}`, `テスト${i}`);
  }
  assert.equal(Object.keys(state.skillMastery?.writingDrafts ?? {}).length, 50);

  state = updateWritingDraft(state, 'draft-55', '');
  assert.equal(state.skillMastery?.writingDrafts?.['draft-55'], undefined);

  for (let i = 0; i < 510; i += 1) {
    state = updateWritingChecklist(state, `chk-${i}`, true);
  }
  assert.equal(Object.keys(state.skillMastery?.writingChecklist ?? {}).length, 500);
  state = updateWritingChecklist(state, 'chk-509', false);
  assert.equal(state.skillMastery?.writingChecklist?.['chk-509'], undefined);
});

test('getFsrsDueKanjiCount matches FSRS review deck due kanji and speaking mastery targets 15 reps', () => {
  let state = createInitialProgress('2026-12-11');
  const now = new Date('2026-12-11T12:00:00.000Z');
  state = recordKanjiStudyAttempt(state, 'kanji-n5-hi', true, {
    nowIso: now.toISOString(),
    source: 'study',
  }).progress;

  const expectedDue = getReviewDeck(state, now).filter(
    (item) => item.catalog.contentType === 'kanji' && item.isDueForSession
  ).length;
  assert.equal(expectedDue, 1);
  assert.equal(getFsrsDueKanjiCount(state, now), expectedDue);

  // 15/15 speaking attempts at 100% accuracy reaches 100% mastery
  let speakingState = createInitialProgress('2026-12-11');
  for (let i = 0; i < 15; i += 1) {
    speakingState = recordSkillAttempt(speakingState, 'speaking', true, 0, '2026-12-11').progress;
  }
  const summary = computeSkillMasterySummary(speakingState);
  const speakingSummary = summary.find((s) => s.domain === 'speaking')!;
  assert.equal(speakingSummary.masteryPercent, 100);
});

test('Stage E: recordPracticeReward dedupes completed sessionIds, supports replay, and bounds history', () => {
  let state = createInitialProgress('2026-12-20');

  // Completing session-1 twice only increments practiceSessionsCompleted once & awards XP once
  const s1a = recordPracticeReward(state, 20, true, 'pq-final', '2026-12-20', 'prac:vocab:All:1');
  assert.equal(s1a.awarded, true);
  assert.equal(s1a.sessionCounted, true);
  assert.equal(s1a.progress.practiceSessionsCompleted, 1);
  assert.ok(s1a.progress.skillMastery?.practiceCompletedSessionIds?.includes('prac:vocab:All:1'));

  const s1b = recordPracticeReward(s1a.progress, 20, true, 'pq-final', '2026-12-20', 'prac:vocab:All:1');
  assert.equal(s1b.awarded, false);
  assert.equal(s1b.sessionCounted, false);
  assert.equal(s1b.progress.practiceSessionsCompleted, 1);
  assert.equal(s1b.progress.xp, s1a.progress.xp);

  // Starting a brand new session ("Practice Again") with the same question bank increments count without re-awarding XP
  const s2 = recordPracticeReward(s1b.progress, 20, true, 'pq-final', '2026-12-20', 'prac:vocab:All:2');
  assert.equal(s2.awarded, false);
  assert.equal(s2.sessionCounted, true);
  assert.equal(s2.progress.practiceSessionsCompleted, 2);
  assert.equal(s2.progress.xp, s1a.progress.xp);

  // Malformed empty/whitespace sessionId does NOT inflate session count or pollute IDs
  const bad1 = recordPracticeReward(s2.progress, 20, true, 'pq-final', '2026-12-20', '');
  const bad2 = recordPracticeReward(bad1.progress, 20, true, 'pq-final', '2026-12-20', '   ');
  assert.equal(bad1.sessionCounted, false);
  assert.equal(bad2.sessionCounted, false);
  assert.equal(bad2.progress.practiceSessionsCompleted, 2);

  // Legacy caller omitting sessionId (undefined) retains backward-compatible increment
  const legacy = recordPracticeReward(bad2.progress, 20, true, 'pq-final', '2026-12-20');
  assert.equal(legacy.sessionCounted, true);
  assert.equal(legacy.progress.practiceSessionsCompleted, 3);

  // Sanitization preserves valid IDs, deduplicates, drops non-strings, and bounds to 500
  const rawIds = Array.from({ length: 520 }, (_, i) => `prac:s:${i}`);
  const sanitized = sanitizeProgressPayload(
    {
      skillMastery: {
        practiceCompletedSessionIds: [...rawIds, 'prac:s:0', '', '   ', 123],
      },
    },
    'Aoi',
    '2026-12-20'
  );
  const keptIds = sanitized.skillMastery?.practiceCompletedSessionIds ?? [];
  assert.equal(keptIds.length, 500);
  assert.ok(keptIds.every((id) => typeof id === 'string' && id.trim().length > 0));
});
