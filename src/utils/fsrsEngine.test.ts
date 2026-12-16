import test from 'node:test';
import assert from 'node:assert/strict';
import { State } from 'ts-fsrs';
import {
  classifyFsrsCardSchedule,
  computeFsrsStatistics,
  createEnrolledReviewEntry,
  getCardRetrievability,
  getLocalDayBounds,
  migrateLegacyReviewEntry,
  previewFsrsRatings,
  scheduleFsrsReview,
} from './fsrsEngine';
import {
  createInitialProgress,
  enrollCatalogItems,
  enrollDomainItems,
  getReviewDeck,
  recordKanjiStudyAttempt,
  recordLessonCompletion,
  recordReviewResult,
  toggleKanaMastery,
  updateFsrsSettings,
} from './progression';
import { LESSONS } from '../data/curriculum';
import { mergeLearnerProgress, sanitizeProgressPayload } from './progressMigration';

test('FSRS schedules new cards across all 4 ratings (Again, Hard, Good, Easy) using ts-fsrs', () => {
  const now = new Date('2026-12-16T09:00:00.000Z');
  const starter = createEnrolledReviewEntry('rev-umi', now, {
    contentType: 'vocabulary',
    jlptLevel: 'Foundation',
  });

  assert.equal(starter.fsrs?.state, State.New);
  assert.equal(starter.fsrs?.reps, 0);

  const previews = previewFsrsRatings(starter, { desiredRetention: 0.9 }, now);
  assert.equal(previews[1].label, 'Again');
  assert.equal(previews[2].label, 'Hard');
  assert.equal(previews[3].label, 'Good');
  assert.equal(previews[4].label, 'Easy');

  // Intervals strictly increase from Again -> Hard -> Good -> Easy
  const due1 = Date.parse(previews[1].nextDueIso);
  const due2 = Date.parse(previews[2].nextDueIso);
  const due3 = Date.parse(previews[3].nextDueIso);
  const due4 = Date.parse(previews[4].nextDueIso);
  assert.ok(due1 <= due2);
  assert.ok(due2 <= due3);
  assert.ok(due3 < due4);

  // Applying Easy graduates immediately to Review state with positive stability
  const easyResult = scheduleFsrsReview(starter, 4, { desiredRetention: 0.9 }, now);
  assert.equal(easyResult.scheduledCard.state, State.Review);
  assert.equal(easyResult.scheduledCard.reps, 1);
  assert.ok(easyResult.scheduledCard.stability > 1);
  assert.ok(easyResult.scheduledCard.difficulty >= 1);
  assert.equal(easyResult.historyEntry.rating, 4);
});

test('forgotten Review cards transition to State.Relearning and increment lapses', () => {
  const t0 = new Date('2026-12-01T09:00:00.000Z');
  let entry = createEnrolledReviewEntry('vocab:voc-1', t0, {
    contentType: 'vocabulary',
    jlptLevel: 'Foundation',
  });

  // Graduate card into Review via Easy
  entry = scheduleFsrsReview(entry, 4, { desiredRetention: 0.9 }, t0).updatedEntry;
  assert.equal(entry.fsrs?.state, State.Review);
  assert.equal(entry.fsrs?.lapses, 0);

  // At due date, learner forgets card (Again = 1)
  const dueAt = new Date(entry.fsrs!.due);
  const lapsed = scheduleFsrsReview(entry, 1, { desiredRetention: 0.9 }, dueAt);
  assert.equal(lapsed.scheduledCard.state, State.Relearning);
  assert.equal(lapsed.scheduledCard.lapses, 1);
  assert.equal(lapsed.updatedEntry.correctStreak, 0);
  assert.equal(lapsed.updatedEntry.needsReview, true);
});

test('higher desiredRetention produces shorter scheduled intervals than relaxed retention', () => {
  const t0 = new Date('2026-12-01T10:00:00.000Z');
  const starter = createEnrolledReviewEntry('kanji:kanji-n5-hi', t0, {
    contentType: 'kanji',
    jlptLevel: 'N5',
  });

  const relaxed = scheduleFsrsReview(starter, 4, { desiredRetention: 0.85 }, t0);
  const intensive = scheduleFsrsReview(starter, 4, { desiredRetention: 0.95 }, t0);

  assert.ok(
    Date.parse(intensive.scheduledCard.due) < Date.parse(relaxed.scheduledCard.due)
  );
});

test('timezone-aware day boundaries accurately classify overdue vs due today vs scheduled', () => {
  // Card due at 2026-12-16T02:00:00Z
  // In UTC (+0): Dec 16 02:00 UTC
  // In US Pacific (-480 min): Dec 15 18:00 PST (yesterday if "now" is Dec 16 09:00 PST!)
  const t0 = new Date('2026-12-15T02:00:00.000Z');
  const entry = scheduleFsrsReview(
    createEnrolledReviewEntry('rev-umi', t0),
    4,
    { desiredRetention: 0.9 },
    t0
  ).updatedEntry;

  // Force a clear due timestamp: 2026-12-16T02:00:00.000Z
  const testEntry = {
    ...entry,
    fsrs: {
      ...entry.fsrs!,
      state: State.Review as 2,
      reps: 2,
      due: '2026-12-16T02:00:00.000Z',
    },
  };

  // Current instant: 2026-12-16T17:00:00.000Z
  // In UTC (offset 0): Dec 16 17:00 -> card due Dec 16 02:00 -> same calendar day -> 'due_now'
  const now = new Date('2026-12-16T17:00:00.000Z');
  assert.equal(classifyFsrsCardSchedule(testEntry, now, 0), 'due_now');

  // In US Pacific (offset -480): card due 2026-12-15 18:00 local; now is 2026-12-16 09:00 local -> 'overdue'
  assert.equal(classifyFsrsCardSchedule(testEntry, now, -480), 'overdue');

  // In Tokyo (+540): 2026-12-16T16:00Z is Dec 17 01:00 JST -> local day rollover check
  const boundsTokyo = getLocalDayBounds(new Date('2026-12-16T16:00:00.000Z'), 540);
  assert.equal(boundsTokyo.dateKey, '2026-12-17');
  const boundsUtc = getLocalDayBounds(new Date('2026-12-16T16:00:00.000Z'), 0);
  assert.equal(boundsUtc.dateKey, '2026-12-16');
});

test('legacy ReviewProgressEntry records migrate non-destructively to full FSRS cards', () => {
  const now = new Date('2026-12-16T12:00:00.000Z');
  const legacyFresh = migrateLegacyReviewEntry(
    {
      itemId: 'rev-umi',
      strength: 1,
      needsReview: true,
      lastReviewedAt: null,
      correctStreak: 0,
    },
    now
  );
  assert.equal(legacyFresh.fsrs?.state, State.New);
  assert.equal(legacyFresh.needsReview, true);

  const legacyMastered = migrateLegacyReviewEntry(
    {
      itemId: 'rev-eki',
      strength: 4,
      needsReview: false,
      lastReviewedAt: '2026-12-15T12:00:00.000Z',
      correctStreak: 3,
    },
    now
  );
  assert.ok(legacyMastered.fsrs);
  assert.ok(legacyMastered.fsrs.reps >= 1);
  assert.ok(legacyMastered.fsrs.stability > 0);
  assert.ok(Date.parse(legacyMastered.fsrs.due) > now.getTime());
  assert.ok(getCardRetrievability(legacyMastered, { desiredRetention: 0.9 }, now) !== null);
});

test('multi-domain enrollment integrates Vocabulary, Grammar, Kanji, Kana, and Lessons with zero duplicates', () => {
  const nowIso = '2026-12-16T10:00:00.000Z';
  let state = createInitialProgress('2026-12-16');

  // Lesson completion enrolls lesson seeds without duplicating existing starter cards
  const lesson1 = LESSONS[0];
  state = recordLessonCompletion(state, lesson1, 3, 3, nowIso).progress;
  assert.ok(state.reviewEntries['rev-umi']);
  assert.ok(state.reviewEntries['rev-eki']);

  // Kana mastery & Kanji practice automatically enroll into FSRS deck
  state = toggleKanaMastery(state, 'hira-a').progress;
  assert.ok(state.reviewEntries['kana:hira-a']);
  assert.equal(state.reviewEntries['kana:hira-a'].contentType, 'kana');

  state = recordKanjiStudyAttempt(state, 'kanji-n5-hi', true, { nowIso }).progress;
  assert.ok(state.reviewEntries['kanji:kanji-n5-hi']);
  assert.equal(state.reviewEntries['kanji:kanji-n5-hi'].contentType, 'kanji');

  // Re-enrolling the exact same IDs adds 0 duplicates
  const duplicateCheck = enrollCatalogItems(state, ['rev-umi', 'kana:hira-a', 'kanji:kanji-n5-hi'], nowIso);
  assert.equal(duplicateCheck.addedCount, 0);

  // Domain batch enrollment pulls Vocabulary and Grammar cleanly
  const vocabBatch = enrollDomainItems(state, 'vocabulary', 'Foundation', 4, nowIso);
  assert.equal(vocabBatch.addedCount, 4);
  state = vocabBatch.progress;

  const grammarBatch = enrollDomainItems(state, 'grammar', 'N5', 3, nowIso);
  assert.equal(grammarBatch.addedCount, 3);
  state = grammarBatch.progress;

  const deck = getReviewDeck(state, new Date(nowIso));
  const domainsPresent = new Set(deck.map((item) => item.catalog.contentType));
  assert.ok(domainsPresent.has('vocabulary'));
  assert.ok(domainsPresent.has('grammar'));
  assert.ok(domainsPresent.has('kanji'));
  assert.ok(domainsPresent.has('kana'));

  // Unique item IDs guaranteed
  const uniqueIds = new Set(deck.map((item) => item.seed.id));
  assert.equal(uniqueIds.size, deck.length);
});

test('honest statistics compute zero fabricated retention before reviews and exact metrics afterward', () => {
  const nowIso = '2026-12-16T10:00:00.000Z';
  let state = createInitialProgress('2026-12-16');
  state = updateFsrsSettings(state, { desiredRetention: 0.95 });
  assert.equal(state.fsrsSettings?.desiredRetention, 0.95);

  const initialStats = computeFsrsStatistics(
    Object.values(state.reviewEntries),
    state.reviewHistory ?? [],
    new Date(nowIso),
    0
  );
  assert.equal(initialStats.totalLoggedReviews, 0);
  assert.equal(initialStats.retentionPercent, null);
  assert.equal(initialStats.completedTodayCount, 0);
  assert.equal(initialStats.upcomingWorkload.length, 7);

  // Review 1 with Good (3) and 1 with Again (1) -> 50% retention, 2 completed today
  state = recordReviewResult(state, 'rev-umi', 3, nowIso, 0);
  state = recordReviewResult(state, 'rev-konnichiwa', 1, '2026-12-16T10:05:00.000Z', 0);

  const afterStats = computeFsrsStatistics(
    Object.values(state.reviewEntries),
    state.reviewHistory ?? [],
    new Date('2026-12-16T10:06:00.000Z'),
    0
  );
  assert.equal(afterStats.totalLoggedReviews, 2);
  assert.equal(afterStats.retentionPercent, 50);
  assert.equal(afterStats.completedTodayCount, 2);

  // Sanitize & merge preserve FSRS state and history across cloud/guest migration
  const sanitized = sanitizeProgressPayload(state);
  assert.equal(sanitized.fsrsSettings?.desiredRetention, 0.95);
  assert.equal(sanitized.reviewHistory?.length, 2);
  assert.ok(sanitized.reviewEntries['rev-umi'].fsrs);

  const merged = mergeLearnerProgress(sanitized, createInitialProgress('2026-12-16'));
  assert.equal(merged.reviewHistory?.length, 2);
  assert.equal(merged.reviewEntries['rev-umi'].fsrs?.reps, 1);
});
