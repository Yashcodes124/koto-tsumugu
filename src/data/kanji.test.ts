import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_KANJI, N3_KANJI, N4_KANJI, N5_KANJI } from './kanji';
import { KANJI_STROKE_PATHS } from './kanji/strokePaths';
import {
  buildKanjiQuizQuestions,
  computeKanjiUnitStatuses,
  getDailyKanjiStatus,
  getDueKanjiList,
  getKanjiUnits,
  getLevelKanjiStats,
  getWeakKanjiList,
  type KanjiActivityMode,
} from '../utils/kanjiEngine';
import {
  createInitialProgress,
  recordKanjiAssessmentResult,
  recordKanjiStudyAttempt,
  setDailyKanjiTarget,
} from '../utils/progression';
import {
  hasMeaningfulProgress,
  mergeLearnerProgress,
  sanitizeProgressPayload,
} from '../utils/progressMigration';

test('N5, N4, and N3 Kanji curriculum contains 165 unique verified characters across 33 units', () => {
  assert.equal(N5_KANJI.length, 105);
  assert.equal(N4_KANJI.length, 30);
  assert.equal(N3_KANJI.length, 30);
  assert.equal(ALL_KANJI.length, 165);

  const ids = new Set(ALL_KANJI.map((k) => k.id));
  const chars = new Set(ALL_KANJI.map((k) => k.character));
  assert.equal(ids.size, 165, 'All Kanji IDs must be unique');
  assert.equal(chars.size, 165, 'All 165 Kanji characters must be distinct');

  const n5Units = getKanjiUnits('N5');
  assert.equal(n5Units.length, 21, 'N5 must have 21 units of 5 Kanji each');
  for (let u = 0; u < 21; u++) {
    assert.equal(n5Units[u].unitNumber, u + 1);
    assert.equal(n5Units[u].kanji.length, 5, `N5 Unit ${u + 1} must have 5 Kanji`);
  }

  for (const level of ['N4', 'N3'] as const) {
    const units = getKanjiUnits(level);
    assert.equal(units.length, 6, `${level} must have 6 units`);
    for (let u = 0; u < 6; u++) {
      assert.equal(units[u].unitNumber, u + 1);
      assert.equal(units[u].kanji.length, 5, `${level} Unit ${u + 1} must have 5 Kanji`);
    }
  }

  // Verify original Unit 1-6 Kanji IDs are preserved
  const preservedIds = ['kanji-n5-hi', 'kanji-n5-tsuki', 'kanji-n5-ichi', 'kanji-n5-gaku', 'kanji-n5-taberu', 'kanji-n5-nishi'];
  for (const pid of preservedIds) {
    assert.ok(ids.has(pid), `Missing preserved Kanji ID ${pid}`);
  }

  for (const entry of ALL_KANJI) {
    assert.ok(entry.strokes >= 1 && entry.strokes <= 24, `Invalid strokes for ${entry.character}`);
    assert.ok(entry.meanings.length >= 1, `Missing meanings for ${entry.character}`);
    assert.ok(
      entry.onyomi.length > 0 || entry.kunyomi.length > 0,
      `Missing readings for ${entry.character}`
    );
    assert.ok(entry.radical.symbol.length >= 1, `Missing radical for ${entry.character}`);
    assert.ok(entry.components.length >= 1, `Missing components for ${entry.character}`);
    assert.ok(entry.compounds.length >= 2, `Need at least 2 compounds for ${entry.character}`);
    assert.ok(entry.exampleSentence.japanese.length > 0);
    assert.ok(entry.exampleSentence.furigana.length > 0);
    assert.ok(entry.exampleSentence.romaji.length > 0);
    assert.ok(entry.exampleSentence.english.length > 0);
    assert.ok(entry.audioText.length > 0);

    // Every KanjiVG vector path list must match the entry's verified stroke count exactly
    const paths = KANJI_STROKE_PATHS[entry.character];
    if (paths) {
      assert.equal(
        paths.length,
        entry.strokes,
        `Stroke path count (${paths.length}) mismatch for ${entry.character} (expected ${entry.strokes})`
      );
    }
  }

  // N5 quality invariants: pure kana audioText and head character in example sentence & compounds
  const kanjiCharRegex = /[\u4e00-\u9faf]/;
  for (const n5 of N5_KANJI) {
    assert.equal(
      kanjiCharRegex.test(n5.audioText),
      false,
      `N5 audioText for ${n5.id} (${n5.character}) should be pure kana: ${n5.audioText}`
    );
    assert.ok(
      n5.exampleSentence.japanese.includes(n5.character),
      `N5 exampleSentence for ${n5.character} must contain the character`
    );
    assert.ok(
      n5.compounds.every((c) => c.word.includes(n5.character)),
      `All N5 compounds for ${n5.character} must contain the character`
    );
  }

  // Verify boundary Kanji remain untouched in N4/N3
  const n4Chars = new Set(N4_KANJI.map((k) => k.character));
  const n3Chars = new Set(N3_KANJI.map((k) => k.character));
  for (const boundary of ['駅', '店', '買', '話', '語']) {
    assert.ok(n4Chars.has(boundary), `Boundary Kanji ${boundary} must remain in N4`);
  }
  assert.ok(n3Chars.has('社'), 'Boundary Kanji 社 must remain in N3');
});

test('All 9 Kanji quiz and assessment modes generate valid 4-option questions', () => {
  const modes: KanjiActivityMode[] = [
    'char_recognition',
    'meaning_recognition',
    'reading_recognition',
    'onyomi_kunyomi',
    'compound_matching',
    'sentence_completion',
    'stroke_practice',
    'timed_challenge',
    'level_assessment',
  ];

  for (const mode of modes) {
    const qs = buildKanjiQuizQuestions(mode, N5_KANJI, 8, 42);
    assert.equal(qs.length, 8, `Expected 8 questions for ${mode}`);
    for (const q of qs) {
      assert.equal(q.options.length, 4, `Expected 4 options for ${mode}/${q.id}`);
      assert.ok(
        q.options.some((o) => o.id === q.correctOptionId),
        `Correct option missing in ${mode}/${q.id}`
      );
      assert.ok(q.explanation.length > 5);
    }
  }
});

test('Kanji progression unlocks units after 3 studied Kanji, tracks weak/due queues, and merges cleanly', () => {
  let state = createInitialProgress('2026-12-13');
  state = setDailyKanjiTarget(state, 3);

  // Initially Unit 1 is unlocked, Unit 2 is locked
  let units = computeKanjiUnitStatuses('N5', state.skillMastery?.kanjiProgress);
  assert.equal(units[0].unlocked, true);
  assert.equal(units[1].unlocked, false);

  // Study 3 Kanji in N5 Unit 1 (one missed first to populate weak queue)
  const u1 = units[0].kanji;
  state = recordKanjiStudyAttempt(state, u1[0].id, true, {
    traced: true,
    nowIso: '2026-12-13T10:00:00.000Z',
  }).progress;
  state = recordKanjiStudyAttempt(state, u1[1].id, false, {
    nowIso: '2026-12-13T10:05:00.000Z',
  }).progress;
  state = recordKanjiStudyAttempt(state, u1[2].id, true, {
    nowIso: '2026-12-13T10:10:00.000Z',
  }).progress;

  // Unit 2 must now unlock!
  units = computeKanjiUnitStatuses('N5', state.skillMastery?.kanjiProgress);
  assert.equal(units[1].unlocked, true);
  assert.equal(units[2].unlocked, false);

  // Daily goal of 3 Kanji reached
  const daily = getDailyKanjiStatus(state, '2026-12-13');
  assert.equal(daily.studiedTodayCount, 3);
  assert.equal(daily.completed, true);

  // Weak queue includes the missed Kanji
  const weak = getWeakKanjiList(state.skillMastery?.kanjiProgress, 'N5');
  assert.equal(weak.length, 1);
  assert.equal(weak[0].id, u1[1].id);

  // Spaced review readiness: 2 days later the level-1 Kanji is due
  const dueLater = getDueKanjiList(
    state.skillMastery?.kanjiProgress,
    '2026-12-16T00:00:00.000Z',
    'N5'
  );
  assert.ok(dueLater.length >= 1);

  // Assessment score & cloud JSONB merge preservation
  state = recordKanjiAssessmentResult(state, 'N5', 83, 60).progress;
  assert.equal(hasMeaningfulProgress(state), true);

  const levelStats = getLevelKanjiStats('N5', state.skillMastery?.kanjiProgress);
  assert.equal(levelStats.studied, 3);
  assert.equal(levelStats.traced, 1);

  const cloud = createInitialProgress('2026-12-13');
  const merged = mergeLearnerProgress(cloud, state, 'Hana');
  assert.equal(merged.skillMastery?.kanjiAssessmentsPassed?.N5, 83);
  assert.equal(merged.skillMastery?.kanjiProgress?.[u1[0].id]?.traced, true);
  assert.equal(merged.skillMastery?.dailyKanjiTarget, 5); // cloud preference preserved

  const sanitized = sanitizeProgressPayload(merged, 'Guest');
  assert.equal(sanitized.skillMastery?.kanjiAssessmentsPassed?.N5, 83);

  // Verify Unit 16 -> Unit 17+ sequential unlocking and duplicate-free FSRS enrollment
  let seqState = createInitialProgress('2026-12-19');
  const allN5Units = getKanjiUnits('N5');
  assert.equal(allN5Units.length, 21);
  for (let u = 0; u < 16; u++) {
    for (let k = 0; k < 3; k++) {
      seqState = recordKanjiStudyAttempt(seqState, allN5Units[u].kanji[k].id, true, {
        nowIso: '2026-12-19T09:00:00.000Z',
      }).progress;
    }
  }
  let postU16 = computeKanjiUnitStatuses('N5', seqState.skillMastery?.kanjiProgress);
  assert.equal(postU16[15].unlocked, true, 'Unit 16 should be unlocked');
  assert.equal(postU16[16].unlocked, true, 'Unit 17 should unlock once 3/5 of Unit 16 are studied');
  assert.equal(postU16[17].unlocked, false, 'Unit 18 should remain locked before Unit 17 progress');

  // Re-studying an already enrolled Phase 5C Kanji must not duplicate its reviewEntries key
  const newKanjiId = allN5Units[16].kanji[0].id; // kanji-n5-man
  seqState = recordKanjiStudyAttempt(seqState, newKanjiId, true, {
    nowIso: '2026-12-19T09:15:00.000Z',
  }).progress;
  const firstDue = seqState.reviewEntries[`kanji:${newKanjiId}`]?.fsrs?.due;
  assert.ok(firstDue, 'Phase 5C Kanji should auto-enroll into FSRS reviewEntries');
  const reviewCountBefore = Object.keys(seqState.reviewEntries).length;
  seqState = recordKanjiStudyAttempt(seqState, newKanjiId, true, {
    nowIso: '2026-12-19T09:20:00.000Z',
  }).progress;
  assert.equal(
    Object.keys(seqState.reviewEntries).length,
    reviewCountBefore,
    'Re-practicing an enrolled Kanji must not create duplicate review entries'
  );
  assert.equal(
    seqState.reviewEntries[`kanji:${newKanjiId}`]?.fsrs?.due,
    firstDue,
    'Existing FSRS schedule must be preserved on repeated practice'
  );
});
