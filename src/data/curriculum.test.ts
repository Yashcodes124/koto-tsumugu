import assert from 'node:assert/strict';
import test from 'node:test';
import {
  HIRAGANA_BASIC,
  HIRAGANA_DAKUTEN,
  HIRAGANA_RULES,
  HIRAGANA_YOON,
} from './kana/hiragana';
import {
  COMMON_LOANWORDS,
  KATAKANA_BASIC,
  KATAKANA_DAKUTEN,
  KATAKANA_FOREIGN_COMBOS,
  KATAKANA_RULES,
  KATAKANA_YOON,
} from './kana/katakana';
import {
  buildKanaDrillQuestions,
  KANA_CONFUSING_PAIRS,
  type KanaDrillMode,
} from './kana/kanaExercises';
import { LESSONS, WORLD_REGIONS } from './curriculum';
import { ALL_VOCABULARY } from './vocabulary';
import { ALL_GRAMMAR } from './grammar';
import { ALL_KANJI } from './kanji';
import { READING_PASSAGES } from './reading';
import { LISTENING_DIALOGUES } from './listening';
import { PRACTICAL_SPEAKING_SCENARIOS } from './speaking';
import { WRITING_PROMPTS } from './writing';
import { JLPT_MOCK_EXAMS } from './jlpt/mockExams';
import {
  computeSkillMasterySummary,
  createInitialProgress,
  recordJlptMockResult,
  recordSkillAttempt,
  toggleKanaMastery,
} from '../utils/progression';
import {
  hasMeaningfulProgress,
  mergeLearnerProgress,
  sanitizeProgressPayload,
} from '../utils/progressMigration';

test('Complete Hiragana and Katakana inventories match exact standard counts', () => {
  assert.equal(HIRAGANA_BASIC.length, 46);
  assert.equal(HIRAGANA_DAKUTEN.length, 25);
  assert.equal(HIRAGANA_YOON.length, 33);
  assert.ok(HIRAGANA_RULES.length >= 2);

  assert.equal(KATAKANA_BASIC.length, 46);
  assert.equal(KATAKANA_DAKUTEN.length, 25);
  assert.equal(KATAKANA_YOON.length, 33);
  assert.equal(KATAKANA_FOREIGN_COMBOS.length, 16);
  assert.equal(COMMON_LOANWORDS.length, 20);
  assert.ok(KATAKANA_RULES.length >= 2);

  const allKana = [
    ...HIRAGANA_BASIC,
    ...HIRAGANA_DAKUTEN,
    ...HIRAGANA_YOON,
    ...KATAKANA_BASIC,
    ...KATAKANA_DAKUTEN,
    ...KATAKANA_YOON,
    ...KATAKANA_FOREIGN_COMBOS,
  ];
  const ids = new Set(allKana.map((k) => k.id));
  assert.equal(ids.size, allKana.length, 'Every Kana entry must have a unique ID');

  for (const ch of [...HIRAGANA_BASIC, ...KATAKANA_BASIC]) {
    assert.ok(ch.strokeCount >= 1, `Invalid strokeCount on ${ch.id}`);
    assert.ok(ch.strokeSteps.length >= 1, `Missing strokeSteps on ${ch.id}`);
    assert.ok(ch.romaji.length > 0);
  }

  assert.equal(KANA_CONFUSING_PAIRS.length, 12);
});

test('Kana drill builder produces valid 4-option exercises for all drill modes', () => {
  const modes: KanaDrillMode[] = [
    'recognition',
    'char_to_sound',
    'sound_to_char',
    'timed_recall',
  ];
  for (const script of ['hiragana', 'katakana'] as const) {
    for (const mode of modes) {
      const qs = buildKanaDrillQuestions(script, 'basic', mode, 10, 7);
      assert.equal(qs.length, 10);
      for (const q of qs) {
        assert.equal(q.options.length, 4);
        assert.ok(
          q.options.some((o) => o.id === q.correctOptionId),
          `Correct option missing in ${script}/${mode}`
        );
      }
    }
  }
});

test('All 36 Foundation-to-N3 lessons are playable with valid ordering, exercises, and prerequisites', () => {
  assert.equal(LESSONS.length, 36);
  assert.equal(LESSONS.filter((l) => l.track === 'Foundation').length, 12);
  assert.equal(LESSONS.filter((l) => l.track === 'N5').length, 8);
  assert.equal(LESSONS.filter((l) => l.track === 'N4').length, 8);
  assert.equal(LESSONS.filter((l) => l.track === 'N3').length, 8);

  const byId = new Map(LESSONS.map((l) => [l.id, l]));
  assert.equal(byId.size, 36, 'Lesson IDs must be unique');

  const orders = LESSONS.map((l) => l.order).sort((a, b) => a - b);
  assert.deepEqual(
    orders,
    Array.from({ length: 36 }, (_, i) => i + 1)
  );

  for (const lesson of LESSONS) {
    assert.equal(lesson.isPlayable, true, `${lesson.id} must be playable`);
    assert.ok(lesson.examples.length >= 1, `${lesson.id} needs examples`);
    assert.ok(lesson.exercises.length >= 2, `${lesson.id} needs exercises`);
    assert.ok(lesson.reviewSeeds.length >= 1, `${lesson.id} needs reviewSeeds`);

    for (const prereqId of lesson.prerequisiteIds) {
      const prereq = byId.get(prereqId);
      assert.ok(prereq, `Missing prerequisite ${prereqId} for ${lesson.id}`);
      assert.ok(
        prereq.order < lesson.order,
        `Prerequisite ${prereq.id} must precede ${lesson.id}`
      );
    }

    for (const ex of lesson.exercises) {
      if (ex.kind === 'sentence_build') {
        assert.ok(ex.wordTiles && ex.correctSequence);
        for (const token of ex.correctSequence) {
          assert.ok(
            ex.wordTiles.includes(token),
            `Token ${token} missing in wordTiles for ${lesson.id}/${ex.id}`
          );
        }
      } else {
        assert.ok(ex.options && ex.options.length >= 2);
        assert.ok(
          ex.options.some((o) => o.id === ex.correctOptionId),
          `Invalid correctOptionId in ${lesson.id}/${ex.id}`
        );
      }
    }
  }

  const totalRegionLessons = WORLD_REGIONS.reduce(
    (sum, r) => sum + r.lessonIds.length,
    0
  );
  assert.equal(totalRegionLessons, 36);
});

test('Structured Vocabulary, Grammar, Kanji, Reading, Listening, Speaking, Writing, and JLPT banks are valid', () => {
  assert.ok(ALL_VOCABULARY.length >= 70);
  assert.ok(ALL_GRAMMAR.length >= 23);
  assert.equal(ALL_KANJI.length, 90);
  assert.equal(READING_PASSAGES.length, 4);
  assert.equal(LISTENING_DIALOGUES.length, 12);
  assert.equal(PRACTICAL_SPEAKING_SCENARIOS.length, 9);
  assert.equal(WRITING_PROMPTS.length, 6);

  for (const k of ALL_KANJI) {
    assert.ok(k.strokes >= 1);
    assert.ok(k.strokeSteps.length >= 1);
    assert.ok(k.compounds.length >= 1);
  }

  assert.equal(JLPT_MOCK_EXAMS.length, 3);
  const expectedSections = [
    'vocabulary',
    'kanji_reading',
    'grammar',
    'sentence_ordering',
    'reading',
    'listening',
  ];
  for (const exam of JLPT_MOCK_EXAMS) {
    const sectionsPresent = new Set(exam.questions.map((q) => q.section));
    for (const sec of expectedSections) {
      assert.ok(
        sectionsPresent.has(sec as never),
        `JLPT ${exam.level} mock missing section ${sec}`
      );
    }
    for (const q of exam.questions) {
      assert.ok(
        q.options.some((o) => o.id === q.correctOptionId),
        `Invalid correctOptionId in JLPT ${exam.level}/${q.id}`
      );
    }
  }
});

test('8-domain Skill Mastery tracking and JSONB cloud migration preserve all records losslessly', () => {
  let state = createInitialProgress();
  state = toggleKanaMastery(state, 'h-a').progress;
  state = toggleKanaMastery(state, 'h-i').progress;
  state = recordSkillAttempt(state, 'reading', true, 20).progress;
  state = recordSkillAttempt(state, 'reading', false, 5).progress;
  state = recordJlptMockResult(
    state,
    {
      level: 'N5',
      bestScore: 5,
      totalQuestions: 6,
      bestPercent: 83,
      attempts: 1,
      passed: true,
      lastTakenAt: '2026-12-13T00:00:00.000Z',
      sectionScores: { vocabulary: { correct: 1, total: 1 } },
    },
    60
  ).progress;

  assert.equal(hasMeaningfulProgress(state), true);
  assert.ok(state.xp >= 85, 'XP must include skill attempts, mock reward, and any unlocked achievement bonus');

  const summary = computeSkillMasterySummary(state);
  assert.equal(summary.length, 8);
  const readingDomain = summary.find((s) => s.domain === 'reading');
  assert.ok(readingDomain && readingDomain.attempts === 2 && readingDomain.correct === 1);
  assert.equal(readingDomain.accuracyPercent, 50);
  assert.equal(readingDomain.masteryPercent, 10);

  // Merge cloud + local states losslessly
  let cloud = createInitialProgress();
  cloud = toggleKanaMastery(cloud, 'k-a').progress;
  cloud = recordSkillAttempt(cloud, 'reading', true, 20).progress;

  const merged = mergeLearnerProgress(cloud, state, 'Yuki');
  assert.ok(merged.skillMastery);
  assert.equal(merged.skillMastery.kanaMasteredIds.length, 3);
  assert.equal(merged.skillMastery.skillStats.reading.attempts, 2);
  assert.equal(merged.skillMastery.skillStats.reading.correct, 1);
  assert.equal(merged.skillMastery.jlptMockHistory.N5?.bestPercent, 83);

  // Backward-compatible sanitization on legacy JSONB payloads without skillMastery
  const sanitized = sanitizeProgressPayload(
    { xp: 40, completedLessons: {} },
    'Guest'
  );
  assert.equal(sanitized.xp, 40);
  assert.ok(sanitized.skillMastery);
  assert.equal(sanitized.skillMastery.kanaMasteredIds.length, 0);
});
