import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_KANJI, N3_KANJI, N4_KANJI, N5_KANJI } from './kanji';
import { KANJI_STROKE_PATHS } from './kanji/strokePaths';
import { validateKanjiStrokePaths } from '../utils/kanjiVg';
import { State } from 'ts-fsrs';
import {
  buildKanjiQuizQuestions,
  computeKanjiUnitStatuses,
  getDailyKanjiStatus,
  getDueKanjiList,
  getKanjiUnits,
  getLevelKanjiStats,
  getWeakKanjiList,
  migrateLegacyKanjiScheduleToFsrs,
  type KanjiActivityMode,
} from '../utils/kanjiEngine';
import {
  createInitialProgress,
  getFsrsDueKanjiCount,
  getReviewDeck,
  recordKanjiAssessmentResult,
  recordKanjiStudyAttempt,
  setDailyKanjiTarget,
} from '../utils/progression';
import {
  hasMeaningfulProgress,
  mergeLearnerProgress,
  sanitizeProgressPayload,
} from '../utils/progressMigration';

test('N5, N4, and N3 Kanji curriculum contains 235 unique verified characters across 47 units', () => {
  assert.equal(N5_KANJI.length, 105);
  assert.equal(N4_KANJI.length, 100);
  assert.equal(N3_KANJI.length, 30);
  assert.equal(ALL_KANJI.length, 235);

  const ids = new Set(ALL_KANJI.map((k) => k.id));
  const chars = new Set(ALL_KANJI.map((k) => k.character));
  assert.equal(ids.size, 235, 'All Kanji IDs must be unique');
  assert.equal(chars.size, 235, 'All 235 Kanji characters must be distinct');

  const n5Units = getKanjiUnits('N5');
  assert.equal(n5Units.length, 21, 'N5 must have 21 units of 5 Kanji each');
  for (let u = 0; u < 21; u++) {
    assert.equal(n5Units[u].unitNumber, u + 1);
    assert.equal(n5Units[u].kanji.length, 5, `N5 Unit ${u + 1} must have 5 Kanji`);
  }

  const n4Units = getKanjiUnits('N4');
  assert.equal(n4Units.length, 20, 'N4 must have 20 units of 5 Kanji each');
  for (let u = 0; u < 20; u++) {
    assert.equal(n4Units[u].unitNumber, u + 1);
    assert.equal(n4Units[u].kanji.length, 5, `N4 Unit ${u + 1} must have 5 Kanji`);
  }

  const n3Units = getKanjiUnits('N3');
  assert.equal(n3Units.length, 6, 'N3 must have 6 units');
  for (let u = 0; u < 6; u++) {
    assert.equal(n3Units[u].unitNumber, u + 1);
    assert.equal(n3Units[u].kanji.length, 5, `N3 Unit ${u + 1} must have 5 Kanji`);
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

    // Every KanjiVG vector path list must be valid SVG geometry matching the exact stroke count
    const paths = KANJI_STROKE_PATHS[entry.character];
    if (paths) {
      const validation = validateKanjiStrokePaths(paths, entry.strokes);
      assert.equal(
        validation.valid,
        true,
        `Invalid KanjiVG stroke paths for ${entry.character}: ${validation.errors.join('; ')}`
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

test('Phase 6C N4 Kanji expansion preserves legacy entries, applies factual fixes, enforces quality invariants, and unlocks Units 7-20 cleanly', () => {
  const original30Ids = [
    'kanji-n4-kyou', 'kanji-n4-to', 'kanji-n4-eki', 'kanji-n4-tabi', 'kanji-n4-kan',
    'kanji-n4-oshieru', 'kanji-n4-ben', 'kanji-n4-tsuyoi', 'kanji-n4-narau', 'kanji-n4-tamesu',
    'kanji-n4-i', 'kanji-n4-aji', 'kanji-n4-omou', 'kanji-n4-kangaeru', 'kanji-n4-kokoro',
    'kanji-n4-mise', 'kanji-n4-kau', 'kanji-n4-uru', 'kanji-n4-gin', 'kanji-n4-yamai',
    'kanji-n4-hakobu', 'kanji-n4-ugoku', 'kanji-n4-haru', 'kanji-n4-natsu', 'kanji-n4-aki',
    'kanji-n4-hanasu', 'kanji-n4-go', 'kanji-n4-okuru', 'kanji-n4-todoku', 'kanji-n4-yaku',
  ];
  const n4ById = new Map(N4_KANJI.map((k) => [k.id, k]));
  for (const oid of original30Ids) {
    assert.ok(n4ById.has(oid), `Missing preserved N4 Kanji ID ${oid}`);
  }

  // Verify the 2 minimal factual corrections applied in Phase 6C
  const uru = n4ById.get('kanji-n4-uru');
  assert.equal(uru?.radical.name, 'さむらい (Scholar/Samurai)');
  assert.equal(uru?.radical.meaning, 'scholar / person');
  const todoku = n4ById.get('kanji-n4-todoku');
  assert.deepEqual(todoku?.onyomi, []);
  assert.deepEqual(todoku?.kunyomi, ['とど']);

  // Quality invariants across all 100 N4 Kanji
  const kanjiCharRegex = /[\u4e00-\u9faf]/;
  const katakanaRe = /^[\u30A0-\u30FF\u30FC]+$/;
  const hiraganaReadingRe = /^[\u3040-\u309F\u30FC]+$/;
  const n4VectorChars: string[] = [];
  for (const k of N4_KANJI) {
    assert.equal(k.track, 'N4');
    assert.equal(kanjiCharRegex.test(k.audioText), false, `N4 audioText has kanji: ${k.id}`);
    assert.equal(kanjiCharRegex.test(k.exampleSentence.furigana), false, `N4 furigana has kanji: ${k.id}`);
    assert.ok(k.exampleSentence.japanese.includes(k.character), `Example missing ${k.character}`);
    assert.ok(k.compounds.length >= 2, `Need >= 2 compounds for ${k.id}`);
    for (const c of k.compounds) {
      assert.ok(c.word.includes(k.character), `Compound ${c.word} missing ${k.character}`);
      assert.equal(kanjiCharRegex.test(c.reading), false, `Compound reading has kanji: ${c.word}`);
      assert.equal(c.word.includes('ご飯'), false, `Found ご飯 in ${k.id}`);
    }
    assert.equal(k.exampleSentence.japanese.includes('ご飯'), false, `Found ご飯 in ${k.id} example`);
    for (const on of k.onyomi) assert.ok(katakanaRe.test(on), `Invalid onyomi ${on} in ${k.id}`);
    for (const kun of k.kunyomi) assert.ok(hiraganaReadingRe.test(kun), `Invalid kunyomi ${kun} in ${k.id}`);
    if (KANJI_STROKE_PATHS[k.character]) n4VectorChars.push(k.character);
  }

  // Exact honest KanjiVG vector count for N4 (9 verified, 91 Guided Sequence fallback)
  assert.deepEqual(
    n4VectorChars.sort(),
    ['京', '味', '店', '心', '考', '話', '語', '買', '駅']
  );
  assert.equal(Object.keys(KANJI_STROKE_PATHS).length, 56);

  // All 9 quiz/assessment modes generate valid 4-option N4 questions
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
    const qs = buildKanjiQuizQuestions(mode, N4_KANJI, 12, 99);
    assert.equal(qs.length, 12);
    for (const q of qs) {
      assert.equal(q.options.length, 4, `Expected 4 options for N4 ${mode}/${q.id}`);
      assert.ok(q.options.some((o) => o.id === q.correctOptionId));
      assert.equal(new Set(q.options.map((o) => o.label.trim().toLowerCase())).size, 4, `Duplicate label in N4 ${mode}/${q.id}`);
    }
  }

  // Sequential Unit 6 -> Unit 7 unlocking and duplicate-free FSRS enrollment on new N4 Kanji
  let n4State = createInitialProgress('2026-12-21');
  const n4Units = getKanjiUnits('N4');
  assert.equal(n4Units.length, 20);
  for (let u = 0; u < 6; u++) {
    for (let k = 0; k < 3; k++) {
      n4State = recordKanjiStudyAttempt(n4State, n4Units[u].kanji[k].id, true, {
        nowIso: '2026-12-21T09:00:00.000Z',
      }).progress;
    }
  }
  const postU6 = computeKanjiUnitStatuses('N4', n4State.skillMastery?.kanjiProgress);
  assert.equal(postU6[5].unlocked, true, 'N4 Unit 6 should be unlocked');
  assert.equal(postU6[6].unlocked, true, 'N4 Unit 7 should unlock after 3/5 of Unit 6');
  assert.equal(postU6[7].unlocked, false, 'N4 Unit 8 should remain locked before Unit 7 progress');

  const fuyuId = 'kanji-n4-fuyu';
  n4State = recordKanjiStudyAttempt(n4State, fuyuId, true, {
    nowIso: '2026-12-21T09:15:00.000Z',
  }).progress;
  const fuyuDue = n4State.reviewEntries[`kanji:${fuyuId}`]?.fsrs?.due;
  assert.ok(fuyuDue, 'New N4 Kanji should enroll into FSRS reviewEntries');
  const countBefore = Object.keys(n4State.reviewEntries).length;
  n4State = recordKanjiStudyAttempt(n4State, fuyuId, true, {
    nowIso: '2026-12-21T09:20:00.000Z',
  }).progress;
  assert.equal(Object.keys(n4State.reviewEntries).length, countBefore);
  assert.equal(n4State.reviewEntries[`kanji:${fuyuId}`]?.fsrs?.due, fuyuDue);
});

test('Stage D: migrateLegacyKanjiScheduleToFsrs transitions legacy records safely, idempotently, and aligns due counts', () => {
  const now = new Date('2026-12-20T12:00:00.000Z');
  // Keep futureDueIso genuinely in the future relative to both fixture `now` and wall-clock `sanitizeProgressPayload`
  const futureDueIso = new Date(
    Math.max(now.getTime(), Date.now()) + 30 * 24 * 60 * 60 * 1000
  ).toISOString();
  const pastDueIso = '2026-12-10T12:00:00.000Z';

  // Existing enrolled FSRS entry that MUST NOT be overwritten
  const existingState = recordKanjiStudyAttempt(
    createInitialProgress('2026-12-20'),
    'kanji-n5-ichi',
    true,
    { nowIso: now.toISOString(), source: 'study' }
  ).progress;
  const originalIchiEntry = existingState.reviewEntries['kanji:kanji-n5-ichi'];
  assert.ok(originalIchiEntry);

  const legacyKanjiProgress = {
    'kanji-n5-ichi': {
      kanjiId: 'kanji-n5-ichi',
      studied: true,
      attempts: 5,
      correct: 5,
      traced: true,
      masteryLevel: 4,
      weakCount: 0,
      lastPracticedAt: pastDueIso,
      nextReviewAt: pastDueIso,
    },
    'kanji-n5-hi': {
      kanjiId: 'kanji-n5-hi',
      studied: true,
      attempts: 3,
      correct: 2,
      traced: false,
      masteryLevel: 2,
      weakCount: 1,
      lastPracticedAt: pastDueIso,
      nextReviewAt: futureDueIso,
    },
    'kanji-n5-tsuki': {
      kanjiId: 'kanji-n5-tsuki',
      studied: true,
      attempts: 2,
      correct: 1,
      traced: false,
      masteryLevel: 1,
      weakCount: 1,
      lastPracticedAt: pastDueIso,
      nextReviewAt: pastDueIso,
    },
    'kanji-n5-mizu': {
      kanjiId: 'kanji-n5-mizu',
      studied: true,
      attempts: 1,
      correct: 1,
      traced: false,
      masteryLevel: 1,
      weakCount: 0,
      lastPracticedAt: pastDueIso,
      nextReviewAt: 'not-a-valid-date',
    },
  };

  // First migration run
  const res1 = migrateLegacyKanjiScheduleToFsrs(
    existingState.reviewEntries,
    legacyKanjiProgress,
    now
  );
  assert.equal(res1.migratedCount, 3);
  assert.deepEqual(res1.migratedIds.sort(), [
    'kanji:kanji-n5-hi',
    'kanji:kanji-n5-mizu',
    'kanji:kanji-n5-tsuki',
  ]);

  // Existing enrolled FSRS entry is completely preserved
  assert.equal(res1.reviewEntries['kanji:kanji-n5-ichi'], originalIchiEntry);

  // Future nextReviewAt -> State.Review preserving due date, zero fabricated reps/stability/difficulty
  const hiEntry = res1.reviewEntries['kanji:kanji-n5-hi'];
  assert.equal(hiEntry.fsrs?.state, State.Review);
  assert.equal(hiEntry.fsrs?.due, futureDueIso);
  assert.equal(hiEntry.fsrs?.reps, 0);
  assert.equal(hiEntry.fsrs?.stability, 0);
  assert.equal(hiEntry.fsrs?.difficulty, 0);
  assert.equal(hiEntry.needsReview, false);

  // Past or invalid nextReviewAt -> State.New (due immediately), zero fabricated reps
  const tsukiEntry = res1.reviewEntries['kanji:kanji-n5-tsuki'];
  assert.equal(tsukiEntry.fsrs?.state, State.New);
  assert.equal(tsukiEntry.fsrs?.reps, 0);
  assert.equal(tsukiEntry.needsReview, true);

  const mizuEntry = res1.reviewEntries['kanji:kanji-n5-mizu'];
  assert.equal(mizuEntry.fsrs?.state, State.New);
  assert.equal(mizuEntry.fsrs?.reps, 0);
  assert.equal(mizuEntry.needsReview, true);

  // Second run is strictly idempotent
  const res2 = migrateLegacyKanjiScheduleToFsrs(
    res1.reviewEntries,
    legacyKanjiProgress,
    now
  );
  assert.equal(res2.migratedCount, 0);
  assert.deepEqual(res2.migratedIds, []);

  // Sanitization integrates legacy migration without fabricating reviewHistory or altering assessments
  const sanitized = sanitizeProgressPayload(
    {
      ...existingState,
      reviewHistory: [],
      skillMastery: {
        ...existingState.skillMastery,
        kanjiProgress: legacyKanjiProgress,
        kanjiAssessmentsPassed: { N5: 88 },
      },
    },
    'Aoi',
    '2026-12-20'
  );
  assert.equal(sanitized.reviewHistory?.length ?? 0, 0);
  assert.equal(sanitized.skillMastery?.kanjiAssessmentsPassed?.N5, 88);
  assert.equal(sanitized.skillMastery?.kanjiProgress?.['kanji-n5-hi']?.attempts, 3);

  // Kanji Center due count matches Review Sanctuary due kanji deck count identically
  const deckDueKanji = getReviewDeck(sanitized, now).filter(
    (item) => item.catalog.contentType === 'kanji' && item.isDueForSession
  ).length;
  assert.equal(getFsrsDueKanjiCount(sanitized, now), deckDueKanji);
  // ichi (new) + tsuki (new) + mizu (new) = 3 due; hi is scheduled in the future
  assert.equal(deckDueKanji, 3);
});
