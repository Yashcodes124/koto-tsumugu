import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkSentenceSequence,
  computeLearnerRank,
  computeLessonStatuses,
  computeRegionStatus,
  computeTrackProgress,
  createInitialProgress,
  getNextActiveLesson,
  getReviewDeck,
  recordLessonCompletion,
  recordPracticeReward,
  recordReviewResult,
  recordSpeakingCompletion,
} from './progression';
import { LESSONS } from '../data/curriculum';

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
