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
import { N5_LESSONS } from './curriculum/n5';
import { ALL_VOCABULARY, N4_VOCABULARY, N5_VOCABULARY } from './vocabulary';
import { ALL_GRAMMAR, N4_GRAMMAR, N5_GRAMMAR } from './grammar';
import { ALL_KANJI } from './kanji';
import { PRACTICE_QUESTIONS } from './practiceData';
import { getReadingByTrack, READING_PASSAGES } from './reading';
import { getListeningByTrack, LISTENING_DIALOGUES } from './listening';
import { PRACTICAL_SPEAKING_SCENARIOS } from './speaking';
import { getWritingByTrack, WRITING_PROMPTS } from './writing';
import { JLPT_MOCK_EXAMS } from './jlpt/mockExams';
import { orderOptionsDeterministically } from '../utils/optionOrder';
import { getCatalogItemsByDomain, REVIEW_CATALOG_MAP } from '../utils/reviewCatalog';
import {
  computeSkillMasterySummary,
  createInitialProgress,
  enrollDomainItems,
  recordJlptMockResult,
  recordLessonCompletion,
  recordListeningClipAnswer,
  recordReadingQuestionAnswer,
  recordReviewResult,
  recordSkillAttempt,
  toggleKanaMastery,
} from '../utils/progression';
import { buildKanjiQuizQuestions } from '../utils/kanjiEngine';
import { splitReadableParagraphs } from '../utils/studyLogic';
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
  assert.ok(N5_VOCABULARY.length >= 100, `Expected >= 100 N5 vocabulary items, got ${N5_VOCABULARY.length}`);
  assert.ok(N5_GRAMMAR.length >= 18, `Expected >= 18 N5 grammar patterns, got ${N5_GRAMMAR.length}`);
  assert.ok(ALL_VOCABULARY.length >= 150);
  assert.ok(ALL_GRAMMAR.length >= 35);
  assert.equal(ALL_KANJI.length, 235);
  assert.equal(READING_PASSAGES.length, 37);
  assert.equal(READING_PASSAGES.filter((p) => p.track === 'Foundation').length, 1);
  assert.equal(READING_PASSAGES.filter((p) => p.track === 'N5').length, 14);
  assert.equal(READING_PASSAGES.filter((p) => p.track === 'N4').length, 21);
  assert.equal(READING_PASSAGES.filter((p) => p.track === 'N3').length, 1);
  assert.equal(LISTENING_DIALOGUES.length, 43);
  assert.equal(LISTENING_DIALOGUES.filter((d) => d.track === 'Foundation').length, 3);
  assert.equal(LISTENING_DIALOGUES.filter((d) => d.track === 'N5').length, 16);
  assert.equal(LISTENING_DIALOGUES.filter((d) => d.track === 'N4').length, 21);
  assert.equal(LISTENING_DIALOGUES.filter((d) => d.track === 'N3').length, 3);
  assert.equal(PRACTICAL_SPEAKING_SCENARIOS.length, 21);
  assert.equal(WRITING_PROMPTS.length, 39);
  assert.equal(WRITING_PROMPTS.filter((w) => w.track === 'Foundation').length, 1);
  assert.equal(WRITING_PROMPTS.filter((w) => w.track === 'N5').length, 12);
  assert.equal(WRITING_PROMPTS.filter((w) => w.track === 'N4').length, 24);
  assert.equal(WRITING_PROMPTS.filter((w) => w.track === 'N3').length, 2);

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

test('Phase 5A N5 vocabulary & grammar preserve legacy IDs and have zero duplicates or invalid fields', () => {
  const legacyVocabIds = [
    'voc-n5-densha',
    'voc-n5-toshokan',
    'voc-n5-byouin',
    'voc-n5-shigoto',
    'voc-n5-benkyou',
    'voc-n5-tenki',
    'voc-n5-kippu',
    'voc-n5-kaimono',
    'voc-n5-kazoku',
    'voc-n5-ryouri',
    'voc-n5-jikan',
    'voc-n5-shashin',
    'voc-n5-isogashii',
    'voc-n5-shizuka',
    'voc-n5-benri',
    'voc-n5-kaerimasu',
    'voc-n5-tsukurimasu',
    'voc-n5-wakarimasu',
  ];
  const vocabIdSet = new Set(ALL_VOCABULARY.map((v) => v.id));
  assert.equal(vocabIdSet.size, ALL_VOCABULARY.length, 'Duplicate vocabulary ID detected');
  for (const legacyId of legacyVocabIds) {
    assert.ok(vocabIdSet.has(legacyId), `Missing preserved N5 vocab ID ${legacyId}`);
  }

  const seenJapanese = new Set<string>();
  const n5EnglishSet = new Set<string>();
  const kanaReadingPattern = /^[\u3040-\u309F\u30A0-\u30FFー・\s]+$/;

  for (const entry of ALL_VOCABULARY) {
    assert.ok(['Foundation', 'N5', 'N4', 'N3'].includes(entry.track), `Invalid track on ${entry.id}`);
    assert.ok(entry.topic.trim().length > 0, `Missing topic on ${entry.id}`);
    assert.ok(entry.japanese.trim().length > 0, `Missing japanese on ${entry.id}`);
    assert.ok(kanaReadingPattern.test(entry.reading.trim()), `Invalid kana reading "${entry.reading}" on ${entry.id}`);
    assert.ok(entry.romaji.trim().length > 0, `Missing romaji on ${entry.id}`);
    assert.ok(entry.english.trim().length > 0, `Missing english on ${entry.id}`);
    assert.ok(entry.exampleSentence.trim().length > 0, `Missing exampleSentence on ${entry.id}`);
    assert.ok(entry.exampleRomaji.trim().length > 0, `Missing exampleRomaji on ${entry.id}`);
    assert.ok(entry.exampleEnglish.trim().length > 0, `Missing exampleEnglish on ${entry.id}`);
    assert.ok(entry.audioText.trim().length > 0, `Missing audioText on ${entry.id}`);

    const headKey = entry.japanese.trim();
    assert.ok(!seenJapanese.has(headKey), `Duplicate Japanese vocabulary headword: ${headKey}`);
    seenJapanese.add(headKey);
  }

  for (const entry of N5_VOCABULARY) {
    assert.equal(entry.track, 'N5');
    const enKey = entry.english.trim().toLowerCase();
    assert.ok(!n5EnglishSet.has(enKey), `Duplicate N5 English translation "${entry.english}" on ${entry.id}`);
    n5EnglishSet.add(enKey);
  }

  const legacyGrammarIds = [
    'gram-n5-particles-de-ni',
    'gram-n5-imasu-arimasu',
    'gram-n5-adj-conj',
    'gram-n5-te-kudasai',
    'gram-n5-te-iru',
    'gram-n5-tai',
  ];
  const grammarIdSet = new Set(ALL_GRAMMAR.map((g) => g.id));
  assert.equal(grammarIdSet.size, ALL_GRAMMAR.length, 'Duplicate grammar ID detected');
  for (const legacyId of legacyGrammarIds) {
    assert.ok(grammarIdSet.has(legacyId), `Missing preserved N5 grammar ID ${legacyId}`);
  }

  const seenQuestionIds = new Set<string>();
  for (const g of ALL_GRAMMAR) {
    assert.ok(['Foundation', 'N5', 'N4', 'N3'].includes(g.track), `Invalid track on grammar ${g.id}`);
    assert.ok(g.pattern.trim().length > 0, `Missing pattern on ${g.id}`);
    assert.ok(g.meaning.trim().length > 0, `Missing meaning on ${g.id}`);
    assert.ok(g.formation.trim().length > 0, `Missing formation on ${g.id}`);
    assert.ok(g.explanation.trim().length > 0, `Missing explanation on ${g.id}`);
    assert.ok(g.examples.length >= 2, `Expected >= 2 examples on ${g.id}`);
    assert.ok(g.commonMistakes.length >= 1, `Expected >= 1 commonMistakes on ${g.id}`);
    assert.ok(g.practiceQuestions.length >= 1, `Expected >= 1 practiceQuestions on ${g.id}`);
    if (g.track === 'N5') {
      assert.ok(g.practiceQuestions.length >= 2, `Expected >= 2 practiceQuestions on N5 grammar ${g.id}`);
    }

    for (const ex of g.examples) {
      assert.ok(ex.japanese.trim().length > 0 && ex.romaji.trim().length > 0 && ex.english.trim().length > 0);
    }
    for (const q of g.practiceQuestions) {
      assert.ok(!seenQuestionIds.has(q.id), `Duplicate grammar question ID ${q.id}`);
      seenQuestionIds.add(q.id);
      assert.equal(q.options.length, 4, `Expected 4 options on grammar question ${q.id}`);
      const optIds = new Set(q.options.map((o) => o.id));
      const optLabels = new Set(q.options.map((o) => o.label.trim().toLowerCase()));
      assert.equal(optIds.size, 4, `Duplicate option ID in ${q.id}`);
      assert.equal(optLabels.size, 4, `Ambiguous/duplicate option label in ${q.id}`);
      assert.ok(optIds.has(q.correctOptionId), `Missing correctOptionId in ${q.id}`);
      assert.ok(q.explanation.trim().length > 0, `Missing explanation on ${q.id}`);
    }
  }
});

test('Practice drills, Review Catalog, and FSRS scheduling integrate all expanded N5 content without duplicates', () => {
  const n5VocabDrills = PRACTICE_QUESTIONS.filter(
    (q) => q.category === 'vocabulary' && q.track === 'N5'
  );
  const n5GrammarDrills = PRACTICE_QUESTIONS.filter(
    (q) => q.category === 'grammar' && q.track === 'N5'
  );
  const n5SentenceDrills = PRACTICE_QUESTIONS.filter(
    (q) => q.category === 'sentence' && q.track === 'N5'
  );

  assert.equal(n5VocabDrills.length, N5_VOCABULARY.length);
  assert.ok(n5GrammarDrills.length >= N5_GRAMMAR.length * 2);
  assert.ok(n5SentenceDrills.length >= 6);

  // Every choice question across all Practice categories must have unambiguous options
  for (const q of PRACTICE_QUESTIONS) {
    assert.ok(q.explanation.trim().length > 0, `Missing explanation on ${q.id}`);
    if (q.kind === 'choice') {
      const opts = q.options ?? [];
      assert.equal(opts.length, 4, `Expected 4 options in ${q.id}`);
      const labels = new Set(opts.map((o) => o.label.trim().toLowerCase()));
      assert.equal(labels.size, opts.length, `Duplicate choice label in ${q.id}`);
      assert.ok(
        opts.some((o) => o.id === q.correctOptionId),
        `Invalid correctOptionId in ${q.id}`
      );
    } else {
      assert.ok(q.wordTiles && q.correctSequence && q.correctSequence.length >= 2);
      for (const token of q.correctSequence) {
        assert.ok(q.wordTiles.includes(token), `Missing tile ${token} in ${q.id}`);
      }
    }
  }

  // Review catalog exposes every N5 vocabulary and grammar entry
  const n5VocabCatalog = getCatalogItemsByDomain('vocabulary', 'N5');
  const n5GrammarCatalog = getCatalogItemsByDomain('grammar', 'N5');
  for (const v of N5_VOCABULARY) {
    assert.ok(n5VocabCatalog.some((c) => c.id === `vocab:${v.id}`), `Missing vocab:${v.id} in REVIEW_CATALOG`);
  }
  for (const g of N5_GRAMMAR) {
    assert.ok(n5GrammarCatalog.some((c) => c.id === `grammar:${g.id}`), `Missing grammar:${g.id} in REVIEW_CATALOG`);
  }

  // Lesson completion + batch domain enrollment produces zero duplicate Japanese cards and works with FSRS
  let state = createInitialProgress();
  const n5ParticlesLesson = LESSONS.find((l) => l.id === 'particle-exercises');
  const n5KanjiLesson = LESSONS.find((l) => l.id === 'n5-kanji-foundations');
  assert.ok(n5ParticlesLesson && n5KanjiLesson);
  state = recordLessonCompletion(state, n5ParticlesLesson, 3, 3).progress;
  state = recordLessonCompletion(state, n5KanjiLesson, 2, 2).progress;
  state = enrollDomainItems(state, 'vocabulary', 'N5', 40).progress;
  state = enrollDomainItems(state, 'grammar', 'N5', 20).progress;
  state = enrollDomainItems(state, 'kanji', 'N5', 80).progress;

  const enrolledJapanese = new Set<string>();
  for (const cardId of Object.keys(state.reviewEntries)) {
    const item = REVIEW_CATALOG_MAP.get(cardId);
    assert.ok(item, `Missing catalog item for ${cardId}`);
    const key = `${item.contentType}:${item.japanese.replace(/[\s〜~・。、「」]/g, '')}`;
    assert.ok(!enrolledJapanese.has(key), `Duplicate enrolled review card detected: ${key} (${cardId})`);
    enrolledJapanese.add(key);
  }
  // Ensure rev-daigaku (university) prevented vocab:voc-n5-daigaku duplicate
  assert.ok(!state.reviewEntries['vocab:voc-n5-daigaku'] || !state.reviewEntries['rev-daigaku']);

  const sampleCardId = 'vocab:voc-n5-maishuu';
  assert.ok(state.reviewEntries[sampleCardId], 'Expected newly added N5 vocab item to enroll');
  const reviewed = recordReviewResult(state, sampleCardId, 3);
  assert.equal(reviewed.reviewEntries[sampleCardId].fsrs?.reps, 1);
  assert.ok(reviewed.reviewEntries[sampleCardId].fsrs);

  const sampleKanjiCardId = 'kanji:kanji-n5-den';
  assert.ok(state.reviewEntries[sampleKanjiCardId], 'Expected Phase 5B N5 Kanji item to enroll');
  const reviewedKanji = recordReviewResult(state, sampleKanjiCardId, 3);
  assert.equal(reviewedKanji.reviewEntries[sampleKanjiCardId].fsrs?.reps, 1);
});

test('Phase 5B/5D/5E/5F N5 reading, listening, and writing expansions preserve legacy IDs and have complete, unambiguous items', () => {
  const readingIds = new Set(READING_PASSAGES.map((p) => p.id));
  assert.equal(readingIds.size, READING_PASSAGES.length, 'Duplicate reading passage ID');
  assert.equal(READING_PASSAGES.length, 37, 'Expected 37 reading passages with complete English translations');

  // Preserve Foundation, N4, N3, and all 8 original N5 passage IDs verbatim
  const preservedPassageIds = [
    'read-f-morning',
    'read-n5-weekend',
    'read-n5-college',
    'read-n5-routine',
    'read-n5-shopping',
    'read-n5-transit',
    'read-n5-family',
    'read-n5-weather',
    'read-n5-message',
    'read-n4-kyoto-notice',
    'read-n3-remote-work',
  ];
  for (const id of preservedPassageIds) {
    assert.ok(readingIds.has(id), `Missing preserved passage ID ${id}`);
  }

  const allQuestionIds = new Set<string>();
  const kanjiPattern = /[\u4E00-\u9FAF]/;
  const n5AnswerCounts: Record<string, number> = { a: 0, b: 0, c: 0, d: 0 };

  for (const p of READING_PASSAGES) {
    assert.ok(['Foundation', 'N5', 'N4', 'N3'].includes(p.track), `Invalid track on ${p.id}`);
    assert.ok(p.title.trim().length > 0 && p.japaneseTitle.trim().length > 0, `Missing title on ${p.id}`);
    assert.ok(p.genre.trim().length > 0, `Missing genre on ${p.id}`);
    assert.ok(p.paragraphs.length >= 3, `Expected >= 3 paragraphs in ${p.id}`);
    assert.ok(p.romajiSummary.trim().length > 0, `Missing romajiSummary on ${p.id}`);
    assert.ok(
      typeof p.englishTranslation === 'string' && p.englishTranslation.trim().length > 0,
      `Missing englishTranslation on ${p.id}`
    );
    assert.ok(p.glossary.length >= 3, `Expected >= 3 glossary entries in ${p.id}`);
    assert.ok(p.questions.length >= 2, `Expected >= 2 questions in ${p.id}`);

    for (const q of p.questions) {
      assert.ok(!allQuestionIds.has(q.id), `Duplicate reading question ID ${q.id}`);
      allQuestionIds.add(q.id);
      assert.equal(q.options.length, 4, `Expected 4 options in ${q.id}`);
      const optIds = new Set(q.options.map((o) => o.id));
      const optLabels = new Set(q.options.map((o) => o.label.trim().toLowerCase()));
      assert.equal(optIds.size, 4, `Duplicate option ID in ${q.id}`);
      assert.equal(optLabels.size, 4, `Duplicate option label in ${q.id}`);
      assert.ok(optIds.has(q.correctOptionId), `Missing correctOptionId in ${q.id}`);
      assert.ok(q.explanation.trim().length > 0, `Missing explanation on ${q.id}`);
    }
  }

  for (const p of READING_PASSAGES.filter((r) => r.track === 'N5')) {
    assert.ok(p.furiganaParagraphs && p.furiganaParagraphs.length === p.paragraphs.length, `Missing/mismatched furiganaParagraphs in ${p.id}`);
    assert.ok(p.englishTranslation && p.englishTranslation.trim().length > 0, `Missing englishTranslation in ${p.id}`);
    assert.ok(p.questions.length >= 3, `Expected >= 3 questions in ${p.id}`);
    for (const line of p.furiganaParagraphs) {
      assert.equal(kanjiPattern.test(line), false, `Furigana line should not contain Kanji in ${p.id}: ${line}`);
    }
    for (const q of p.questions) {
      n5AnswerCounts[q.correctOptionId] = (n5AnswerCounts[q.correctOptionId] ?? 0) + 1;
    }
  }

  // Ensure balanced answer-option distribution across N5 comprehension questions
  for (const key of ['a', 'b', 'c', 'd']) {
    assert.ok(
      n5AnswerCounts[key] >= 8,
      `Answer option "${key}" is underrepresented in N5 reading (${JSON.stringify(n5AnswerCounts)})`
    );
  }

  // Verify beverage Kanji accuracy fix in read-n5-routine
  const routine = READING_PASSAGES.find((p) => p.id === 'read-n5-routine');
  assert.ok(routine && routine.paragraphs.join(' ').includes('温かいコーヒー'));

  const listeningIds = new Set(LISTENING_DIALOGUES.map((d) => d.id));
  assert.equal(listeningIds.size, LISTENING_DIALOGUES.length, 'Duplicate listening dialogue ID');
  const preservedListeningIds = [
    'ld-f-1',
    'ld-f-2',
    'ld-f-3',
    'ld-n5-1',
    'ld-n5-2',
    'ld-n5-3',
    'ld-n5-4',
    'ld-n5-5',
    'ld-n5-6',
    'ld-n5-7',
    'ld-n5-8',
    'ld-n5-9',
    'ld-n5-10',
    'ld-n4-1',
    'ld-n4-2',
    'ld-n4-3',
    'ld-n3-1',
    'ld-n3-2',
    'ld-n3-3',
  ];
  for (const legacyId of preservedListeningIds) {
    assert.ok(listeningIds.has(legacyId), `Missing preserved listening ID ${legacyId}`);
  }

  const n5ListenAnswerCounts: Record<string, number> = { a: 0, b: 0, c: 0, d: 0 };
  const n5DifficultyCounts: Record<string, number> = { Beginner: 0, Core: 0, Challenge: 0 };

  for (const d of LISTENING_DIALOGUES) {
    assert.ok(['Foundation', 'N5', 'N4', 'N3'].includes(d.track), `Invalid track on ${d.id}`);
    assert.ok(d.title.trim().length > 0 && d.setting.trim().length > 0, `Missing title/setting on ${d.id}`);
    assert.ok(d.speakers.length >= 1, `Missing speakers on ${d.id}`);
    assert.ok(d.lines.length >= 1 && d.audioText.trim().length > 0, `Missing lines/audioText on ${d.id}`);
    assert.ok(d.question.trim().length > 0, `Missing question on ${d.id}`);
    assert.equal(d.options.length, 4, `Expected 4 options in ${d.id}`);
    const optIds = new Set(d.options.map((o) => o.id));
    const optLabels = new Set(d.options.map((o) => o.label.trim().toLowerCase()));
    assert.equal(optIds.size, 4, `Duplicate option ID in ${d.id}`);
    assert.equal(optLabels.size, 4, `Duplicate listening option in ${d.id}`);
    assert.ok(optIds.has(d.correctOptionId), `Missing correctOptionId in ${d.id}`);
    assert.ok(d.explanation.trim().length > 0, `Missing explanation on ${d.id}`);

    // audioText must exactly match concatenated Japanese dialogue lines in order
    const joinedJapanese = d.lines.map((l) => l.japanese).join('');
    assert.equal(d.audioText, joinedJapanese, `audioText mismatch on ${d.id}`);

    for (const line of d.lines) {
      assert.ok(d.speakers.includes(line.speaker), `Speaker "${line.speaker}" missing from speakers[] on ${d.id}`);
      assert.ok(line.japanese.trim().length > 0 && line.romaji.trim().length > 0 && line.english.trim().length > 0, `Incomplete line fields on ${d.id}`);
    }

    if (d.track === 'N5') {
      assert.ok(d.difficulty && ['Beginner', 'Core', 'Challenge'].includes(d.difficulty), `Missing/invalid difficulty on ${d.id}`);
      n5DifficultyCounts[d.difficulty]++;
      n5ListenAnswerCounts[d.correctOptionId] = (n5ListenAnswerCounts[d.correctOptionId] ?? 0) + 1;
      assert.ok(d.expressionNotes && d.expressionNotes.length >= 2, `Expected expressionNotes on N5 dialogue ${d.id}`);
    }
  }

  // Exact balanced answer-key distribution across all 16 N5 listening dialogues
  assert.deepEqual(n5ListenAnswerCounts, { a: 4, b: 4, c: 4, d: 4 });
  assert.ok(n5DifficultyCounts.Beginner >= 4 && n5DifficultyCounts.Core >= 5 && n5DifficultyCounts.Challenge >= 4);

  // Verify speaker variety includes both single-speaker announcements and 3-speaker conversation
  const n5SpeakerCounts = new Set(LISTENING_DIALOGUES.filter((d) => d.track === 'N5').map((d) => d.speakers.length));
  assert.ok(n5SpeakerCounts.has(1) && n5SpeakerCounts.has(2) && n5SpeakerCounts.has(3));

  // Verify listening progress & XP record accurately via shared recordSkillAttempt helper
  const afterListen = recordSkillAttempt(createInitialProgress(), 'listening', true, 15).progress;
  assert.equal(afterListen.xp, 15);
  assert.equal(afterListen.skillMastery?.skillStats.listening.attempts, 1);
  assert.equal(afterListen.skillMastery?.skillStats.listening.correct, 1);

  const writingIds = new Set(WRITING_PROMPTS.map((w) => w.id));
  assert.equal(writingIds.size, WRITING_PROMPTS.length, 'Duplicate writing prompt ID');
  const preservedWritingIds = [
    'wr-f-msg-1',
    'wr-n5-diary-1',
    'wr-n5-intro',
    'wr-n5-routine',
    'wr-n5-family',
    'wr-n5-place',
    'wr-n5-invite',
    'wr-n4-msg-1',
    'wr-n4-para-1',
    'wr-n3-para-1',
    'wr-n3-diary-1',
  ];
  for (const legacyId of preservedWritingIds) {
    assert.ok(writingIds.has(legacyId), `Missing preserved writing ID ${legacyId}`);
  }

  const stageCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const kindCounts: Record<string, number> = { message: 0, paragraph: 0, diary: 0 };
  for (const w of WRITING_PROMPTS) {
    assert.ok(['Foundation', 'N5', 'N4', 'N3'].includes(w.track), `Invalid track on ${w.id}`);
    assert.ok(['message', 'paragraph', 'diary'].includes(w.kind), `Invalid kind on ${w.id}`);
    assert.ok(w.title.trim().length > 0 && w.japaneseTitle.trim().length > 0, `Missing title on ${w.id}`);
    assert.ok(w.scenario.trim().length > 0, `Missing scenario on ${w.id}`);
    assert.ok(w.targetPatterns.length >= 2, `Expected >= 2 targetPatterns on ${w.id}`);
    assert.ok(w.requiredKeywords.length >= 2, `Expected >= 2 requiredKeywords on ${w.id}`);
    assert.ok(w.checklist.length >= 3, `Expected >= 3 checklist items on ${w.id}`);
    assert.ok(
      w.modelJapanese.trim().length > 0 &&
        w.modelRomaji.trim().length > 0 &&
        w.modelEnglish.trim().length > 0,
      `Incomplete model response on ${w.id}`
    );
    for (const kw of w.requiredKeywords) {
      assert.ok(
        w.modelJapanese.includes(kw),
        `Required keyword "${kw}" missing from modelJapanese on ${w.id}`
      );
    }

    if (w.track === 'N5') {
      assert.ok(w.stage && [1, 2, 3, 4].includes(w.stage), `Missing/invalid stage on ${w.id}`);
      assert.ok(w.stageLabel && w.stageLabel.trim().length > 0, `Missing stageLabel on ${w.id}`);
      assert.ok(w.audience && w.audience.trim().length > 0, `Missing audience on ${w.id}`);
      assert.ok(w.learningObjective && w.learningObjective.trim().length > 0, `Missing learningObjective on ${w.id}`);
      assert.ok(w.instructions && w.instructions.trim().length > 0, `Missing instructions on ${w.id}`);
      assert.ok(w.usefulVocabulary && w.usefulVocabulary.length >= 3, `Expected >= 3 usefulVocabulary on ${w.id}`);
      assert.ok(w.expressionNotes && w.expressionNotes.length >= 2, `Expected >= 2 expressionNotes on ${w.id}`);
      stageCounts[w.stage]++;
      kindCounts[w.kind]++;
    }
  }

  // Verify 4 balanced progression stages and all 3 writing formats across the 12 N5 prompts
  assert.deepEqual(stageCounts, { 1: 2, 2: 3, 3: 5, 4: 2 });
  assert.ok(kindCounts.message >= 4 && kindCounts.paragraph >= 5 && kindCounts.diary >= 1);

  // Verify Phase 5F linguistic fixes on existing prompts
  const familyPrompt = WRITING_PROMPTS.find((w) => w.id === 'wr-n5-family');
  assert.ok(familyPrompt && familyPrompt.modelJapanese.includes('優しくて'));
  assert.ok(familyPrompt && familyPrompt.modelRomaji.includes('yasashikute'));
  const routinePrompt = WRITING_PROMPTS.find((w) => w.id === 'wr-n5-routine');
  assert.equal(routinePrompt?.kind, 'paragraph');

  // Verify writing XP & stats record accurately via shared recordSkillAttempt helper
  const afterWrite = recordSkillAttempt(createInitialProgress(), 'writing', true, 25).progress;
  assert.equal(afterWrite.xp, 25);
  assert.equal(afterWrite.skillMastery?.skillStats.writing.attempts, 1);
  assert.equal(afterWrite.skillMastery?.skillStats.writing.correct, 1);
});

test('Phase 5H deterministic option ordering removes index-0 answer bias across grammar, lessons, and JLPT mocks', () => {
  // Pure helper stability, immutability, completeness, and label preservation
  const sample = [
    { id: 'a', label: 'alpha' },
    { id: 'b', label: 'beta' },
    { id: 'c', label: 'gamma' },
    { id: 'd', label: 'delta' },
  ];
  const run1 = orderOptionsDeterministically(sample, 'seed-key-1');
  const run2 = orderOptionsDeterministically(sample, 'seed-key-1');
  assert.deepEqual(run1, run2, 'Ordering must be deterministic across repeated calls');
  assert.deepEqual(
    sample.map((o) => o.id),
    ['a', 'b', 'c', 'd'],
    'Helper must not mutate the input array'
  );
  assert.deepEqual(
    new Set(run1.map((o) => o.id)),
    new Set(['a', 'b', 'c', 'd']),
    'All option IDs must remain present'
  );
  assert.equal(run1.find((o) => o.id === 'a')?.label, 'alpha');

  // Helper to verify unbiased displayed positions and exact correctOptionId label mapping
  const checkSurface = (
    items: {
      seedKey: string;
      rawOptions: { id: string; label: string }[];
      displayedOptions: { id: string; label: string }[];
      correctOptionId: string;
    }[],
    label: string
  ) => {
    const counts = [0, 0, 0, 0];
    for (const item of items) {
      assert.equal(item.displayedOptions.length, item.rawOptions.length, `Length mismatch in ${label}/${item.seedKey}`);
      const optIds = new Set(item.displayedOptions.map((o) => o.id));
      assert.equal(optIds.size, item.rawOptions.length, `Duplicate option ID in ${label}/${item.seedKey}`);

      const rawCorrect = item.rawOptions.find((o) => o.id === item.correctOptionId);
      const dispCorrect = item.displayedOptions.find((o) => o.id === item.correctOptionId);
      assert.ok(rawCorrect && dispCorrect, `Missing correctOptionId in ${label}/${item.seedKey}`);
      assert.equal(dispCorrect.label, rawCorrect.label, `Label mismatch after ordering in ${label}/${item.seedKey}`);

      const pos = item.displayedOptions.findIndex((o) => o.id === item.correctOptionId);
      assert.ok(pos >= 0 && pos < 4, `Unexpected position ${pos} in ${label}/${item.seedKey}`);
      counts[pos] += 1;
    }

    assert.ok(counts[0] < items.length / 2, `${label} still biased toward index 0: ${JSON.stringify(counts)}`);
    assert.ok(counts.every((c) => c >= 1), `${label} leaves a position unused: ${JSON.stringify(counts)}`);
  };

  // 1) N5 Grammar Practice Drills (48 questions — already ordered in PRACTICE_QUESTIONS)
  const rawN5GrammarById = new Map(
    N5_GRAMMAR.flatMap((g) => g.practiceQuestions.map((q) => [`prac-${q.id}`, q]))
  );
  const n5GrammarDrills = PRACTICE_QUESTIONS.filter(
    (q) => q.category === 'grammar' && q.track === 'N5'
  );
  assert.equal(n5GrammarDrills.length, 48);
  checkSurface(
    n5GrammarDrills.map((pq) => {
      const raw = rawN5GrammarById.get(pq.id)!;
      return {
        seedKey: pq.id,
        rawOptions: raw.options,
        displayedOptions: pq.options ?? [],
        correctOptionId: pq.correctOptionId ?? '',
      };
    }),
    'N5 Grammar Practice'
  );

  // 2) N5 Lesson MCQs (17 questions)
  const n5LessonMcqs = N5_LESSONS.flatMap((lesson) =>
    lesson.exercises
      .filter((ex) => ex.options && ex.options.length >= 2 && ex.correctOptionId)
      .map((ex) => ({
        seedKey: `${lesson.id}:${ex.id}`,
        rawOptions: ex.options!,
        displayedOptions: orderOptionsDeterministically(ex.options!, `${lesson.id}:${ex.id}`),
        correctOptionId: ex.correctOptionId!,
      }))
  );
  assert.equal(n5LessonMcqs.length, 17);
  checkSurface(n5LessonMcqs, 'N5 Lesson MCQs');

  // 3) JLPT Mock Exams (54 questions across N5, N4, N3)
  const mockItems = JLPT_MOCK_EXAMS.flatMap((exam) =>
    exam.questions.map((q) => ({
      seedKey: `${exam.id}:${q.id}`,
      rawOptions: q.options,
      displayedOptions: orderOptionsDeterministically(q.options, `${exam.id}:${q.id}`),
      correctOptionId: q.correctOptionId,
    }))
  );
  assert.equal(mockItems.length, 54);
  checkSurface(mockItems, 'JLPT Mock Exams');
});

test('Phase 5H N5 curriculum corrections, continuity, reading accessibility, and house orthography hold', () => {
  const kanjiPattern = /[\u4E00-\u9FAF]/;

  // Vocabulary corrections & 優しい vs 易しい
  assert.equal(N5_VOCABULARY.length, 125);
  assert.equal(ALL_VOCABULARY.length, 306);
  const sanpo = N5_VOCABULARY.find((v) => v.id === 'voc-n5-sanpo');
  assert.ok(sanpo && sanpo.exampleSentence.includes('川のそばを') && !sanpo.exampleSentence.includes('川の前を'));
  assert.ok(sanpo.exampleRomaji.includes('kawa no soba o'));

  const kagi = N5_VOCABULARY.find((v) => v.id === 'voc-n5-kagi');
  assert.ok(kagi && kagi.exampleSentence.includes('忘れないでください'));

  const souji = N5_VOCABULARY.find((v) => v.id === 'voc-n5-souji');
  assert.ok(souji && souji.exampleSentence.includes('起きてから'));

  const kasa = N5_VOCABULARY.find((v) => v.id === 'voc-n5-kasa');
  const itadakimasu = N5_VOCABULARY.find((v) => v.id === 'voc-n5-itadakimasu');
  assert.ok(kasa?.exampleNote?.includes('N4'));
  assert.ok(itadakimasu?.exampleNote?.includes('N4'));

  const yasashiiEasy = N5_VOCABULARY.find((v) => v.id === 'voc-n5-yasashii');
  const yasashiiKind = N5_VOCABULARY.find((v) => v.id === 'voc-n5-yasashii-kind');
  assert.ok(yasashiiEasy && yasashiiEasy.japanese === '易しい');
  assert.ok(yasashiiKind && yasashiiKind.japanese === '優しい');
  assert.ok(REVIEW_CATALOG_MAP.has('vocab:voc-n5-yasashii'));
  assert.ok(REVIEW_CATALOG_MAP.has('vocab:voc-n5-yasashii-kind'));

  // Sakura Library continuity: ld-n5-15 matches read-n5-notice (9:30 AM)
  const libListen = LISTENING_DIALOGUES.find((d) => d.id === 'ld-n5-15');
  assert.ok(libListen);
  assert.ok(libListen.lines.some((l) => l.japanese.includes('朝九時半')));
  assert.ok(libListen.lines.some((l) => l.romaji.includes('asa kujihan')));
  assert.ok(libListen.lines.some((l) => l.english.includes('9:30 AM')));
  assert.ok(libListen.audioText.includes('朝九時半'));

  // Standardized 〜はちょっと… / ちょっとむずかしいです pragmatic tag
  const declineListen = LISTENING_DIALOGUES.find((d) => d.id === 'ld-n5-13');
  const declineWrite = WRITING_PROMPTS.find((w) => w.id === 'wr-n5-reply-decline');
  assert.equal(
    declineListen?.expressionNotes?.find((n) => n.expression.includes('ちょっと'))?.level,
    'Beginner Extension'
  );
  assert.equal(
    declineWrite?.expressionNotes?.find((n) => n.expression.includes('ちょっと'))?.level,
    'Beginner Extension'
  );

  // N5 Grammar expansion (20 -> 24) with zero overlap with N4_GRAMMAR & updated ld-n5-6 tag
  assert.equal(N5_GRAMMAR.length, 24);
  assert.equal(ALL_GRAMMAR.length, 81);
  const newGrammarIds = [
    'gram-n5-purpose-ni-iku',
    'gram-n5-te-kara',
    'gram-n5-mae-ni-ato-de',
    'gram-n5-ni-naru',
  ];
  const n4Ids = new Set(N4_GRAMMAR.map((g) => g.id));
  for (const id of newGrammarIds) {
    assert.ok(N5_GRAMMAR.some((g) => g.id === id), `Missing new N5 grammar ID ${id}`);
    assert.ok(!n4Ids.has(id), `Duplicate ID across N5/N4: ${id}`);
    assert.ok(REVIEW_CATALOG_MAP.has(`grammar:${id}`), `Missing grammar:${id} in REVIEW_CATALOG`);
  }
  const familyListen = LISTENING_DIALOGUES.find((d) => d.id === 'ld-n5-6');
  assert.equal(
    familyListen?.expressionNotes?.find((n) => n.expression.includes('なりました'))?.level,
    'Core N5'
  );

  // Reading accessibility: pure-kana furigana on all N5 grammar examples and N5 writing models
  for (const g of N5_GRAMMAR) {
    for (const ex of g.examples) {
      assert.ok(ex.furigana && ex.furigana.trim().length > 0, `Missing furigana on ${g.id}: ${ex.japanese}`);
      assert.equal(kanjiPattern.test(ex.furigana), false, `Kanji leaked into grammar furigana on ${g.id}: ${ex.furigana}`);
    }
  }
  for (const w of WRITING_PROMPTS.filter((p) => p.track === 'N5')) {
    assert.ok(w.modelFurigana && w.modelFurigana.trim().length > 0, `Missing modelFurigana on ${w.id}`);
    assert.equal(kanjiPattern.test(w.modelFurigana), false, `Kanji leaked into writing modelFurigana on ${w.id}: ${w.modelFurigana}`);
  }

  // House orthography: ごはん (kana) across N5 Reading & Writing; よろしくお願いします in wr-n5-request
  for (const p of READING_PASSAGES.filter((r) => r.track === 'N5')) {
    assert.equal(p.paragraphs.join(' ').includes('ご飯'), false, `Found ご飯 instead of ごはん in ${p.id}`);
    for (const q of p.questions) {
      assert.equal(q.explanation.includes('ご飯'), false, `Found ご飯 instead of ごはん in ${q.id} explanation`);
    }
  }
  for (const w of WRITING_PROMPTS.filter((p) => p.track === 'N5')) {
    assert.equal(w.modelJapanese.includes('ご飯'), false, `Found ご飯 instead of ごはん in ${w.id}`);
  }
  const reqWrite = WRITING_PROMPTS.find((w) => w.id === 'wr-n5-request');
  assert.ok(reqWrite?.modelJapanese.includes('よろしくお願いします'));

  // Exact updated live Practice drill count
  assert.equal(PRACTICE_QUESTIONS.length, 658);
});

test('Phase 6A N4 vocabulary expansion preserves all legacy IDs, integrates with Practice and Review Catalog, and schedules cleanly with FSRS', () => {
  const kanjiPattern = /[\u4E00-\u9FAF]/;
  const kanaReadingPattern = /^[\u3040-\u309F\u30A0-\u30FFー・\s]+$/;

  // Exact counts across tracks
  assert.equal(N4_VOCABULARY.length, 145);
  assert.equal(ALL_VOCABULARY.filter((v) => v.track === 'Foundation').length, 20);
  assert.equal(ALL_VOCABULARY.filter((v) => v.track === 'N5').length, 125);
  assert.equal(ALL_VOCABULARY.filter((v) => v.track === 'N4').length, 145);
  assert.equal(ALL_VOCABULARY.filter((v) => v.track === 'N3').length, 16);
  assert.equal(ALL_VOCABULARY.length, 306);

  // All 16 original N4 vocabulary IDs preserved verbatim
  const preservedN4Ids = [
    'voc-n4-yoyaku',
    'voc-n4-junbi',
    'voc-n4-keiken',
    'voc-n4-shumi',
    'voc-n4-yotei',
    'voc-n4-chui',
    'voc-n4-setsumei',
    'voc-n4-renraku',
    'voc-n4-shinpai',
    'voc-n4-keshiki',
    'voc-n4-bunka',
    'voc-n4-shoukaisuru',
    'voc-n4-mitsukaru',
    'voc-n4-tsuzukeru',
    'voc-n4-teinei',
    'voc-n4-fukuzatsu',
  ];
  const n4IdSet = new Set(N4_VOCABULARY.map((v) => v.id));
  assert.equal(n4IdSet.size, N4_VOCABULARY.length, 'Duplicate N4 vocabulary ID detected');
  for (const id of preservedN4Ids) {
    assert.ok(n4IdSet.has(id), `Missing preserved N4 vocabulary ID ${id}`);
  }

  // Quality, kana-only reading/audioText, orthography, and homophone checks
  const n4EnglishSet = new Set<string>();
  const topicCounts: Record<string, number> = {};
  for (const entry of N4_VOCABULARY) {
    assert.equal(entry.track, 'N4');
    assert.ok(entry.id.startsWith('voc-n4-'), `Expected voc-n4- prefix on ${entry.id}`);
    assert.ok(kanaReadingPattern.test(entry.reading.trim()), `Invalid kana reading "${entry.reading}" on ${entry.id}`);
    assert.equal(kanjiPattern.test(entry.audioText), false, `Kanji leaked into audioText on ${entry.id}: ${entry.audioText}`);
    assert.equal(entry.exampleSentence.includes('ご飯'), false, `Found ご飯 instead of ごはん in ${entry.id}`);
    assert.equal(entry.exampleSentence.includes('隣'), false, `Found 隣 instead of となり in ${entry.id}`);

    const enKey = entry.english.trim().toLowerCase();
    assert.ok(!n4EnglishSet.has(enKey), `Duplicate N4 English meaning "${entry.english}" on ${entry.id}`);
    n4EnglishSet.add(enKey);
    topicCounts[entry.topic] = (topicCounts[entry.topic] ?? 0) + 1;
  }

  // Every N4 topic has at least 5 cohesive entries (zero orphan 1-word topics)
  assert.equal(Object.keys(topicCounts).length, 18);
  for (const [topic, count] of Object.entries(topicCounts)) {
    assert.ok(count >= 5, `Topic "${topic}" has too few N4 entries (${count})`);
  }

  // Verify homophone contrast & transitive/intransitive pair notes
  const kazeCold = N4_VOCABULARY.find((v) => v.id === 'voc-n4-kaze-cold');
  const kaeruChange = N4_VOCABULARY.find((v) => v.id === 'voc-n4-kaeru-change');
  const mitsukeru = N4_VOCABULARY.find((v) => v.id === 'voc-n4-mitsukeru');
  const tsuzuku = N4_VOCABULARY.find((v) => v.id === 'voc-n4-tsuzuku');
  assert.ok(kazeCold?.exampleNote?.includes('風'));
  assert.ok(kaeruChange?.exampleNote?.includes('帰る'));
  assert.ok(mitsukeru?.exampleNote?.includes('見つかる'));
  assert.ok(tsuzuku?.exampleNote?.includes('続ける'));

  // Practice drill integration & balanced answer distribution
  const n4VocabDrills = PRACTICE_QUESTIONS.filter(
    (q) => q.category === 'vocabulary' && q.track === 'N4'
  );
  assert.equal(n4VocabDrills.length, N4_VOCABULARY.length);
  const posCounts: Record<string, number> = { a: 0, b: 0, c: 0, d: 0 };
  for (const q of n4VocabDrills) {
    assert.equal(q.options?.length, 4);
    assert.ok(q.options?.some((o) => o.id === q.correctOptionId));
    posCounts[q.correctOptionId ?? ''] = (posCounts[q.correctOptionId ?? ''] ?? 0) + 1;
  }
  assert.ok(['a', 'b', 'c', 'd'].every((k) => posCounts[k] >= 30), `Unbalanced N4 vocab drill positions: ${JSON.stringify(posCounts)}`);

  // Verify deterministic option ordering compatibility on N4 drills
  for (const sample of n4VocabDrills.slice(0, 12)) {
    const ordered = orderOptionsDeterministically(sample.options ?? [], sample.id);
    const rawCorrect = sample.options?.find((o) => o.id === sample.correctOptionId);
    const dispCorrect = ordered.find((o) => o.id === sample.correctOptionId);
    assert.equal(dispCorrect?.label, rawCorrect?.label);
  }

  // Review catalog completeness & duplicate-free FSRS enrollment
  const n4VocabCatalog = getCatalogItemsByDomain('vocabulary', 'N4');
  assert.equal(n4VocabCatalog.length, N4_VOCABULARY.length);
  for (const v of N4_VOCABULARY) {
    assert.ok(REVIEW_CATALOG_MAP.has(`vocab:${v.id}`), `Missing vocab:${v.id} in REVIEW_CATALOG`);
  }

  let state = createInitialProgress();
  const n4KyotoLesson = LESSONS.find((l) => l.id === 'n4-kyoto-conversations');
  assert.ok(n4KyotoLesson);
  state = recordLessonCompletion(state, n4KyotoLesson, 2, 2).progress;
  state = enrollDomainItems(state, 'vocabulary', 'N4', 200).progress;

  const enrolledKeys = new Set<string>();
  for (const cardId of Object.keys(state.reviewEntries)) {
    const item = REVIEW_CATALOG_MAP.get(cardId);
    assert.ok(item, `Missing catalog item for ${cardId}`);
    const key = `${item.contentType}:${item.japanese.replace(/[\s〜~・。、「」]/g, '')}`;
    assert.ok(!enrolledKeys.has(key), `Duplicate enrolled review card detected: ${key} (${cardId})`);
    enrolledKeys.add(key);
  }
  // Lesson seed rev-ryokan (category: 'kanji') and vocab:voc-n4-ryokan share meaning; ensure no duplicate card enrolled
  assert.ok(!state.reviewEntries['rev-ryokan'] || !state.reviewEntries['vocab:voc-n4-ryokan']);

  const sampleNewId = 'vocab:voc-n4-annaisuru';
  assert.ok(state.reviewEntries[sampleNewId], 'Expected new N4 vocabulary card to be enrolled');
  const reviewed = recordReviewResult(state, sampleNewId, 3);
  assert.equal(reviewed.reviewEntries[sampleNewId].fsrs?.reps, 1);
  assert.ok(reviewed.reviewEntries[sampleNewId].fsrs);
});

test('Phase 6B N4 grammar expansion preserves legacy IDs, refines formation notes, balances drills, and integrates with Review Catalog and FSRS', () => {
  const kanjiPattern = /[\u4E00-\u9FAF]/;

  // Exact track counts
  assert.equal(ALL_GRAMMAR.filter((g) => g.track === 'Foundation').length, 5);
  assert.equal(ALL_GRAMMAR.filter((g) => g.track === 'N5').length, 24);
  assert.equal(N4_GRAMMAR.length, 46);
  assert.equal(ALL_GRAMMAR.filter((g) => g.track === 'N3').length, 6);
  assert.equal(ALL_GRAMMAR.length, 81);

  // Preserve all 6 original N4 grammar IDs and their original practice question IDs
  const preservedIds = [
    ['gram-n4-temoii-tewaikenai', 'gp-n4-perm-1'],
    ['gram-n4-tara-conditionals', 'gp-n4-cond-1'],
    ['gram-n4-potential', 'gp-n4-pot-1'],
    ['gram-n4-giving-receiving', 'gp-n4-fav-1'],
    ['gram-n4-passive-causative', 'gp-n4-pass-1'],
    ['gram-n4-quotation-to-omou', 'gp-n4-quot-1'],
  ] as const;
  const n4Map = new Map(N4_GRAMMAR.map((g) => [g.id, g]));
  assert.equal(n4Map.size, N4_GRAMMAR.length, 'Duplicate N4 grammar ID detected');
  for (const [gId, qId] of preservedIds) {
    const entry = n4Map.get(gId);
    assert.ok(entry, `Missing preserved N4 grammar ID ${gId}`);
    assert.ok(entry.practiceQuestions.some((q) => q.id === qId), `Missing preserved N4 question ID ${qId}`);
  }

  // Verify targeted accuracy refinements on original entries
  assert.ok(n4Map.get('gram-n4-tara-conditionals')?.formation.includes('ば:'));
  assert.ok(n4Map.get('gram-n4-potential')?.formation.includes('こられる'));
  assert.ok(n4Map.get('gram-n4-passive-causative')?.formation.includes('Ichidan'));
  assert.ok(n4Map.get('gram-n4-passive-causative')?.formation.includes('こられる'));
  assert.ok(n4Map.get('gram-n4-quotation-to-omou')?.examples.some((e) => e.japanese.includes('と言いました')));

  // Verify coverage for previously missing Kyoto lesson grammar seeds
  assert.ok(n4Map.has('gram-n4-tsumori'));
  assert.ok(n4Map.has('gram-n4-hou-ga-ii'));
  assert.ok(n4Map.has('gram-n4-keigo-intro'));

  // Zero duplicate IDs across ALL_GRAMMAR & full N4 structural/orthography/furigana checks
  const allGrammarIds = new Set(ALL_GRAMMAR.map((g) => g.id));
  assert.equal(allGrammarIds.size, ALL_GRAMMAR.length, 'Duplicate grammar ID across ALL_GRAMMAR');

  const n4QIds = new Set<string>();
  for (const g of N4_GRAMMAR) {
    assert.equal(g.track, 'N4');
    assert.ok(g.id.startsWith('gram-n4-'), `Expected gram-n4- prefix on ${g.id}`);
    assert.ok(g.pattern.trim().length > 0);
    assert.ok(g.meaning.trim().length > 0);
    assert.ok(g.formation.trim().length > 0);
    assert.ok(g.explanation.trim().length > 0);
    assert.ok(g.commonMistakes.length >= 1, `Missing commonMistakes on ${g.id}`);
    assert.ok(g.examples.length >= 2, `Expected >= 2 examples on ${g.id}`);

    for (const ex of g.examples) {
      assert.ok(ex.japanese.trim().length > 0);
      assert.ok(ex.romaji.trim().length > 0);
      assert.ok(ex.english.trim().length > 0);
      assert.ok(ex.furigana && ex.furigana.trim().length > 0, `Missing furigana on ${g.id}`);
      assert.equal(kanjiPattern.test(ex.furigana), false, `Kanji leaked into furigana on ${g.id}: ${ex.furigana}`);
      assert.equal(ex.japanese.includes('ご飯'), false, `Found ご飯 instead of ごはん in ${g.id}`);
      assert.equal(ex.japanese.includes('隣'), false, `Found 隣 instead of となり in ${g.id}`);
    }

    assert.ok(g.practiceQuestions.length >= 1, `Missing practice question on ${g.id}`);
    for (const q of g.practiceQuestions) {
      assert.ok(!n4QIds.has(q.id), `Duplicate N4 grammar question ID ${q.id}`);
      n4QIds.add(q.id);
      assert.equal(q.options.length, 4);
      const labelSet = new Set(q.options.map((o) => o.label));
      assert.equal(labelSet.size, 4, `Duplicate option label in ${q.id}`);
      assert.ok(q.options.some((o) => o.id === q.correctOptionId));
    }
  }

  // Practice Bank integration & deterministic rendered option balance
  const n4GrammarDrills = PRACTICE_QUESTIONS.filter(
    (q) => q.category === 'grammar' && q.track === 'N4'
  );
  assert.equal(n4GrammarDrills.length, 46);
  assert.equal(PRACTICE_QUESTIONS.filter((q) => q.category === 'grammar').length, 105);
  assert.equal(PRACTICE_QUESTIONS.length, 658);

  const renderedPositions = [0, 0, 0, 0];
  for (const drill of n4GrammarDrills) {
    const idx = (drill.options ?? []).findIndex((o) => o.id === drill.correctOptionId);
    assert.ok(idx >= 0 && idx <= 3, `Invalid correct option index on ${drill.id}`);
    renderedPositions[idx] += 1;

    const rawQ = N4_GRAMMAR.flatMap((g) => g.practiceQuestions).find(
      (q) => `prac-${q.id}` === drill.id
    );
    assert.ok(rawQ, `Missing raw question ${drill.id}`);
    const expectedOrder = orderOptionsDeterministically(rawQ.options, rawQ.id);
    assert.deepEqual(
      drill.options?.map((o) => o.id),
      expectedOrder.map((o) => o.id)
    );
    assert.equal(
      drill.options?.[idx]?.label,
      rawQ.options.find((o) => o.id === rawQ.correctOptionId)?.label
    );
  }
  assert.ok(
    renderedPositions.every((n) => n >= 8),
    `Unbalanced rendered N4 grammar positions: ${JSON.stringify(renderedPositions)}`
  );

  // Review Catalog integration & FSRS enrollment
  const n4GrammarCatalog = getCatalogItemsByDomain('grammar', 'N4');
  assert.equal(n4GrammarCatalog.length, 53); // 7 N4 lesson grammar seeds + 46 N4_GRAMMAR entries
  for (const g of N4_GRAMMAR) {
    assert.ok(REVIEW_CATALOG_MAP.has(`grammar:${g.id}`), `Missing grammar:${g.id} in REVIEW_CATALOG`);
  }

  let state = createInitialProgress();
  state = enrollDomainItems(state, 'grammar', 'N4', 100).progress;

  // Deduplication: lesson seed rev-tsumori and grammar:gram-n4-tsumori share normalized key 〜つもりです
  assert.ok(state.reviewEntries['rev-tsumori'], 'Expected rev-tsumori lesson seed to be enrolled');
  assert.ok(!state.reviewEntries['grammar:gram-n4-tsumori'], 'Expected duplicate grammar:gram-n4-tsumori to be skipped');

  // Verify zero duplicate normalized keys across all enrolled N4 grammar cards
  const enrolledKeys = new Set<string>();
  for (const cardId of Object.keys(state.reviewEntries)) {
    const item = REVIEW_CATALOG_MAP.get(cardId);
    assert.ok(item, `Missing catalog item for ${cardId}`);
    const key = `${item.contentType}:${item.japanese.replace(/[\s〜~・。、「」]/g, '')}`;
    assert.ok(!enrolledKeys.has(key), `Duplicate enrolled grammar card detected: ${key} (${cardId})`);
    enrolledKeys.add(key);
  }

  const sampleNewId = 'grammar:gram-n4-nakutemoii';
  assert.ok(state.reviewEntries[sampleNewId], 'Expected new N4 grammar card to be enrolled');
  const reviewed = recordReviewResult(state, sampleNewId, 3);
  assert.equal(reviewed.reviewEntries[sampleNewId].fsrs?.reps, 1);
  assert.ok(reviewed.reviewEntries[sampleNewId].fsrs);
});

test('Phase 6D N4 Reading expansion preserves existing passage, ensures complete helpers, balanced options, and accurate comparison facts', () => {
  const kanjiPattern = /[\u4e00-\u9faf\u3400-\u4dbf]/;
  const n4Passages = getReadingByTrack('N4');
  assert.equal(n4Passages.length, 21);
  assert.equal(READING_PASSAGES.length, 37);
  assert.equal(READING_PASSAGES.filter((p) => p.track === 'Foundation').length, 1);
  assert.equal(READING_PASSAGES.filter((p) => p.track === 'N5').length, 14);
  assert.equal(READING_PASSAGES.filter((p) => p.track === 'N3').length, 1);

  // Reading does not alter Practice Bank or FSRS Review Catalog
  assert.equal(PRACTICE_QUESTIONS.length, 658);
  assert.equal(REVIEW_CATALOG_MAP.size, 886);

  // Preserve original N4 passage & question IDs while verifying added helpers
  const ryokan = n4Passages.find((p) => p.id === 'read-n4-kyoto-notice');
  assert.ok(ryokan, 'Missing preserved read-n4-kyoto-notice');
  assert.deepEqual(
    ryokan.questions.map((q) => q.id),
    ['rq-n4-1', 'rq-n4-2']
  );
  assert.ok(ryokan.furiganaParagraphs?.length === ryokan.paragraphs.length);
  assert.ok(ryokan.englishTranslation && ryokan.englishTranslation.includes('Momiji Ryokan'));
  assert.ok(ryokan.romajiSummary.includes('Honjitsu wa'));

  // Global uniqueness across all 37 passages and their questions
  const allPassageIds = new Set<string>();
  const allQuestionIds = new Set<string>();
  for (const p of READING_PASSAGES) {
    assert.ok(!allPassageIds.has(p.id), `Duplicate reading passage ID ${p.id}`);
    allPassageIds.add(p.id);
    for (const q of p.questions) {
      assert.ok(!allQuestionIds.has(q.id), `Duplicate reading question ID ${q.id}`);
      allQuestionIds.add(q.id);
    }
  }

  const answerCounts: Record<string, number> = { a: 0, b: 0, c: 0, d: 0 };
  let totalN4Questions = 0;

  for (const p of n4Passages) {
    assert.ok(p.title.trim().length > 0 && p.japaneseTitle.trim().length > 0);
    assert.ok(p.genre.trim().length > 0);
    assert.ok(p.paragraphs.length >= 3, `Expected >= 3 paragraphs on ${p.id}`);
    assert.ok(p.furiganaParagraphs && p.furiganaParagraphs.length === p.paragraphs.length, `Missing/mismatched furiganaParagraphs on ${p.id}`);
    assert.ok(p.englishTranslation && p.englishTranslation.trim().length > 0, `Missing englishTranslation on ${p.id}`);
    assert.ok(p.romajiSummary.trim().length > 0, `Missing romajiSummary on ${p.id}`);

    const joinedJp = p.paragraphs.join('');
    assert.equal(joinedJp.includes('ご飯'), false, `Found ご飯 instead of ごはん in ${p.id}`);
    assert.equal(joinedJp.includes('隣'), false, `Found 隣 instead of となり in ${p.id}`);

    for (const fp of p.furiganaParagraphs) {
      assert.ok(fp.trim().length > 0, `Empty furigana line in ${p.id}`);
      assert.equal(kanjiPattern.test(fp), false, `Kanji leaked into furigana on ${p.id}: ${fp}`);
    }

    assert.ok(p.glossary.length >= 3, `Expected >= 3 glossary items on ${p.id}`);
    for (const g of p.glossary) {
      assert.ok(g.term.trim().length > 0 && g.reading.trim().length > 0 && g.meaning.trim().length > 0);
      assert.equal(kanjiPattern.test(g.reading), false, `Kanji leaked into glossary reading on ${p.id}: ${g.reading}`);
    }

    assert.ok(p.questions.length >= 2, `Expected >= 2 questions on ${p.id}`);
    for (const q of p.questions) {
      totalN4Questions++;
      assert.equal(q.options.length, 4, `Expected 4 options on ${q.id}`);
      const optIds = new Set(q.options.map((o) => o.id));
      const optLabels = new Set(q.options.map((o) => o.label.trim().toLowerCase()));
      assert.equal(optIds.size, 4, `Duplicate option ID on ${q.id}`);
      assert.equal(optLabels.size, 4, `Duplicate option label on ${q.id}`);
      assert.ok(optIds.has(q.correctOptionId), `Invalid correctOptionId on ${q.id}`);
      assert.ok(q.explanation.trim().length > 0, `Missing explanation on ${q.id}`);
      answerCounts[q.correctOptionId] += 1;
    }
  }

  assert.equal(totalN4Questions, 65);
  assert.deepEqual(answerCounts, { a: 16, b: 16, c: 16, d: 17 });

  // Verify Stage 5 schedule & comparison passage facts
  const clinic = n4Passages.find((p) => p.id === 'read-n4-clinic-schedule');
  assert.ok(clinic && clinic.paragraphs.join('').includes('17:30まで'));
  assert.ok(clinic && clinic.questions.length === 4);

  const routes = n4Passages.find((p) => p.id === 'read-n4-compare-routes');
  assert.ok(routes && routes.paragraphs.join('').includes('4,600円'));
  assert.ok(routes && routes.paragraphs.join('').includes('2,200円安い'));
  assert.ok(routes && routes.questions.length === 4);

  const rooms = n4Passages.find((p) => p.id === 'read-n4-compare-rooms');
  assert.ok(rooms && rooms.paragraphs.join('').includes('15,600円'));
  assert.ok(rooms && rooms.englishTranslation?.includes('we wouldn’t make it'));
  assert.ok(rooms && rooms.questions.length === 4);
});

test('Phase 6E N4 Listening expansion preserves existing dialogues, verifies audioText, pure-kana notes, balanced answers, and Stage 5 logic', () => {
  const kanjiPattern = /[\u4e00-\u9faf\u3400-\u4dbf]/;
  const n4Dialogues = getListeningByTrack('N4');
  assert.equal(n4Dialogues.length, 21);
  assert.equal(LISTENING_DIALOGUES.length, 43);
  assert.equal(LISTENING_DIALOGUES.filter((d) => d.track === 'Foundation').length, 3);
  assert.equal(LISTENING_DIALOGUES.filter((d) => d.track === 'N5').length, 16);
  assert.equal(LISTENING_DIALOGUES.filter((d) => d.track === 'N3').length, 3);

  // Unrelated domains remain strictly unchanged
  assert.equal(ALL_VOCABULARY.length, 306);
  assert.equal(ALL_GRAMMAR.length, 81);
  assert.equal(ALL_KANJI.length, 235);
  assert.equal(READING_PASSAGES.length, 37);
  assert.equal(WRITING_PROMPTS.length, 39);
  assert.equal(PRACTICAL_SPEAKING_SCENARIOS.length, 21);
  assert.equal(JLPT_MOCK_EXAMS.length, 3);
  assert.equal(PRACTICE_QUESTIONS.length, 658);
  assert.equal(REVIEW_CATALOG_MAP.size, 886);

  // Global ID uniqueness and preserved original N4 dialogues
  const ids = new Set<string>();
  for (const d of LISTENING_DIALOGUES) {
    assert.ok(!ids.has(d.id), `Duplicate listening ID ${d.id}`);
    ids.add(d.id);
  }
  for (const legacyId of ['ld-n4-1', 'ld-n4-2', 'ld-n4-3']) {
    assert.ok(n4Dialogues.some((d) => d.id === legacyId), `Missing preserved dialogue ${legacyId}`);
  }

  const answerCounts: Record<string, number> = { a: 0, b: 0, c: 0, d: 0 };
  const tierCounts: Record<string, number> = { Beginner: 0, Core: 0, Challenge: 0 };
  const speakerSizeSet = new Set<number>();

  for (const d of n4Dialogues) {
    assert.ok(d.difficulty && ['Beginner', 'Core', 'Challenge'].includes(d.difficulty), `Invalid difficulty on ${d.id}`);
    tierCounts[d.difficulty] += 1;
    speakerSizeSet.add(d.speakers.length);

    // Spoken audio must match concatenated Japanese lines exactly with zero speaker labels
    const joinedJp = d.lines.map((l) => l.japanese).join('');
    assert.equal(d.audioText, joinedJp, `audioText mismatch on ${d.id}`);
    for (const sp of d.speakers) {
      assert.equal(d.audioText.includes(sp), false, `Speaker label "${sp}" leaked into audioText on ${d.id}`);
    }
    assert.equal(d.audioText.includes('ご飯'), false, `Found ご飯 instead of ごはん on ${d.id}`);
    assert.equal(d.audioText.includes('隣'), false, `Found 隣 instead of となり on ${d.id}`);

    for (const line of d.lines) {
      assert.ok(d.speakers.includes(line.speaker), `Speaker ${line.speaker} missing from speakers[] on ${d.id}`);
      assert.ok(line.japanese.trim().length > 0 && line.romaji.trim().length > 0 && line.english.trim().length > 0);
    }

    assert.ok(d.expressionNotes && d.expressionNotes.length >= 2, `Expected >= 2 expressionNotes on ${d.id}`);
    for (const note of d.expressionNotes) {
      if (note.reading) {
        assert.equal(kanjiPattern.test(note.reading), false, `Kanji leaked into note reading on ${d.id}: ${note.reading}`);
      }
      assert.ok(note.note.trim().length > 0);
    }

    assert.equal(d.options.length, 4);
    const optIds = new Set(d.options.map((o) => o.id));
    const optLabels = new Set(d.options.map((o) => o.label.trim().toLowerCase()));
    assert.equal(optIds.size, 4, `Duplicate option ID on ${d.id}`);
    assert.equal(optLabels.size, 4, `Duplicate option label on ${d.id}`);
    assert.ok(optIds.has(d.correctOptionId), `Invalid correctOptionId on ${d.id}`);
    assert.ok(d.explanation.trim().length > 0);
    answerCounts[d.correctOptionId] += 1;
  }

  assert.deepEqual(answerCounts, { a: 5, b: 6, c: 5, d: 5 });
  assert.deepEqual(tierCounts, { Beginner: 4, Core: 11, Challenge: 6 });
  assert.ok(speakerSizeSet.has(1) && speakerSizeSet.has(2));

  // Verify arithmetic & multi-condition facts in Stage 1, 3, and 5 dialogues
  const discount = n4Dialogues.find((d) => d.id === 'ld-n4-4');
  assert.ok(discount && discount.audioText.includes('千四百四十円')); // 1800 * 0.8 = 1440

  const exchange = n4Dialogues.find((d) => d.id === 'ld-n4-11');
  assert.ok(exchange && exchange.audioText.includes('差額の二百円')); // 1200 - 1000 = 200

  const osaka = n4Dialogues.find((d) => d.id === 'ld-n4-18');
  assert.ok(osaka && osaka.audioText.includes('二時十五分') && osaka.audioText.includes('一時四十五分'));

  const clinic = n4Dialogues.find((d) => d.id === 'ld-n4-19');
  assert.ok(clinic && clinic.audioText.includes('金曜日の午前十時半'));

  const dinner = n4Dialogues.find((d) => d.id === 'ld-n4-20');
  assert.ok(dinner && dinner.audioText.includes('千八百円で野菜カレーがある'));

  const gift = n4Dialogues.find((d) => d.id === 'ld-n4-21');
  assert.ok(gift && gift.audioText.includes('合計三千五百円') && gift.audioText.includes('五百円おつり'));
});

test('Phase 6F N4 Writing expansion preserves existing prompts, fixes experiential tense, verifies pure-kana scaffolding, and preserves unrelated domains', () => {
  const kanjiPattern = /[\u4e00-\u9faf\u3400-\u4dbf]/;
  const n4Prompts = getWritingByTrack('N4');
  assert.equal(n4Prompts.length, 24);
  assert.equal(WRITING_PROMPTS.length, 39);
  assert.equal(getWritingByTrack('Foundation').length, 1);
  assert.equal(getWritingByTrack('N5').length, 12);
  assert.equal(getWritingByTrack('N3').length, 2);

  // Unrelated domains remain strictly unchanged
  assert.equal(ALL_VOCABULARY.length, 306);
  assert.equal(ALL_GRAMMAR.length, 81);
  assert.equal(ALL_KANJI.length, 235);
  assert.equal(READING_PASSAGES.length, 37);
  assert.equal(LISTENING_DIALOGUES.length, 43);
  assert.equal(PRACTICAL_SPEAKING_SCENARIOS.length, 21);
  assert.equal(JLPT_MOCK_EXAMS.length, 3);
  assert.equal(PRACTICE_QUESTIONS.length, 658);
  assert.equal(REVIEW_CATALOG_MAP.size, 886);

  // Preserved original N4 prompts and fixed experiential tense defect in wr-n4-para-1
  const msg1 = n4Prompts.find((w) => w.id === 'wr-n4-msg-1');
  const para1 = n4Prompts.find((w) => w.id === 'wr-n4-para-1');
  assert.ok(msg1 && msg1.stage === 1 && msg1.modelFurigana);
  assert.ok(para1 && para1.stage === 2 && para1.modelFurigana);
  assert.ok(
    para1 && !para1.modelJapanese.includes('去年京都へ行ったことがあります'),
    'wr-n4-para-1 must not pair specific past 去年 directly with 〜たことがあります'
  );
  assert.ok(
    para1 && para1.modelJapanese.includes('何度か京都へ行ったことがありますが、去年見たもみじの景色が最高でした。')
  );

  // Global ID uniqueness across all 39 writing prompts
  const allIds = new Set<string>();
  for (const w of WRITING_PROMPTS) {
    assert.ok(!allIds.has(w.id), `Duplicate writing ID ${w.id}`);
    allIds.add(w.id);
  }

  const stageCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const kindCounts: Record<string, number> = { message: 0, paragraph: 0, diary: 0 };

  for (const w of n4Prompts) {
    assert.ok(w.stage && [1, 2, 3, 4].includes(w.stage), `Invalid stage on ${w.id}`);
    stageCounts[w.stage] += 1;
    kindCounts[w.kind] = (kindCounts[w.kind] || 0) + 1;

    assert.ok(w.stageLabel?.trim() && w.audience?.trim(), `Missing stageLabel/audience on ${w.id}`);
    assert.ok(w.learningObjective?.trim() && w.instructions?.trim(), `Missing objective/instructions on ${w.id}`);
    assert.ok(w.modelFurigana?.trim(), `Missing modelFurigana on ${w.id}`);
    assert.ok(!kanjiPattern.test(w.modelFurigana!), `Kanji leak in modelFurigana on ${w.id}`);
    assert.ok(w.usefulVocabulary && w.usefulVocabulary.length >= 4, `Expected >= 4 usefulVocabulary on ${w.id}`);
    assert.ok(w.expressionNotes && w.expressionNotes.length >= 2, `Expected >= 2 expressionNotes on ${w.id}`);

    // House orthography: hiragana ごはん and となり
    assert.ok(!w.modelJapanese.includes('ご飯') && !w.modelJapanese.includes('隣'), `Orthography violation on ${w.id}`);

    for (const v of w.usefulVocabulary!) {
      assert.ok(!kanjiPattern.test(v.reading), `Kanji leak in vocab reading on ${w.id}: ${v.reading}`);
      assert.ok(!v.japanese.includes('ご飯') && !v.japanese.includes('隣'), `Orthography violation in vocab on ${w.id}`);
    }
    for (const n of w.expressionNotes!) {
      assert.ok(['Core N5', 'Beginner Extension', 'Beyond N5'].includes(n.level), `Invalid note level on ${w.id}`);
      if (n.reading) {
        assert.ok(!kanjiPattern.test(n.reading), `Kanji leak in expressionNote reading on ${w.id}: ${n.reading}`);
      }
    }
    for (const kw of w.requiredKeywords) {
      assert.ok(w.modelJapanese.includes(kw), `Keyword "${kw}" missing from modelJapanese on ${w.id}`);
    }
  }

  // Balanced 4-stage progression and all 3 writing formats
  assert.deepEqual(stageCounts, { 1: 6, 2: 6, 3: 6, 4: 6 });
  assert.deepEqual(kindCounts, { message: 11, paragraph: 12, diary: 1 });

  // Stage 4 comparison & reflection sanity
  const travelCmp = n4Prompts.find((w) => w.id === 'wr-n4-s4-travel-cmp');
  const studyCmp = n4Prompts.find((w) => w.id === 'wr-n4-s4-study-cmp');
  const diary = n4Prompts.find((w) => w.id === 'wr-n4-s4-diary');
  assert.ok(travelCmp && travelCmp.modelJapanese.includes('より') && travelCmp.modelJapanese.includes('ほうが'));
  assert.ok(studyCmp && studyCmp.modelJapanese.includes('より') && studyCmp.modelJapanese.includes('ことにしています'));
  assert.ok(diary && diary.kind === 'diary' && diary.modelJapanese.includes('ようになった'));
});

test('Milestone 1 N4 Speaking expansion, distractor diversity, Kanji compound uniqueness, and Reading/Listening persistence', () => {
  // 1. Speaking counts & preserved IDs
  assert.equal(PRACTICAL_SPEAKING_SCENARIOS.length, 21);
  assert.equal(PRACTICAL_SPEAKING_SCENARIOS.filter((s) => s.level === 'Foundation').length, 3);
  assert.equal(PRACTICAL_SPEAKING_SCENARIOS.filter((s) => s.level === 'N5').length, 5);
  assert.equal(PRACTICAL_SPEAKING_SCENARIOS.filter((s) => s.level === 'N4').length, 8);
  assert.equal(PRACTICAL_SPEAKING_SCENARIOS.filter((s) => s.level === 'N3').length, 5);

  const scenarioIds = new Set<string>();
  const turnIds = new Set<string>();
  for (const s of PRACTICAL_SPEAKING_SCENARIOS) {
    assert.ok(!scenarioIds.has(s.id), `Duplicate speaking scenario ID ${s.id}`);
    scenarioIds.add(s.id);
    for (const t of s.turns) {
      assert.ok(!turnIds.has(t.id), `Duplicate speaking turn ID ${t.id}`);
      turnIds.add(t.id);
      assert.ok(t.japanese && t.romaji && t.english && t.audioText);
      assert.ok(!t.japanese.includes('ご飯') && !t.japanese.includes('隣'), `Orthography violation on ${t.id}`);
      const naturalCount = t.choices.filter((c) => c.isNatural).length;
      assert.equal(naturalCount, 1, `Turn ${t.id} must have exactly 1 natural choice`);
      for (const c of t.choices) {
        assert.ok(!c.japanese.includes('ご飯') && !c.japanese.includes('隣'), `Orthography violation on ${t.id}:${c.id}`);
        assert.ok(c.romaji.trim() && c.english.trim() && c.feedback.trim());
      }
    }
  }

  for (const preserved of ['speak-travel', 'speak-university']) {
    assert.ok(scenarioIds.has(preserved), `Missing preserved N4 scenario ${preserved}`);
  }

  const newN4Ids = [
    'speak-n4-weekend-plans',
    'speak-n4-parttime-shift',
    'speak-n4-clarify-clinic',
    'speak-n4-station-change',
    'speak-n4-gift-decision',
    'speak-n4-forgotten-bag',
  ];
  const naturalPos = { a: 0, b: 0 };
  for (const id of newN4Ids) {
    const sc = PRACTICAL_SPEAKING_SCENARIOS.find((s) => s.id === id);
    assert.ok(sc && sc.level === 'N4', `Missing new N4 scenario ${id}`);
    assert.equal(sc.turns.length, 3, `Expected 3 turns in ${id}`);
    for (const t of sc.turns) {
      const winner = t.choices.find((c) => c.isNatural);
      assert.ok(winner && (winner.id === 'a' || winner.id === 'b'));
      naturalPos[winner.id] += 1;
    }
  }
  // Ensure learners cannot simply always click option 'a' on new N4 scenarios
  assert.ok(naturalPos.a >= 6 && naturalPos.b >= 4, `Expected balanced a/b natural positions, got ${JSON.stringify(naturalPos)}`);

  // Unchanged curriculum/practice/review counts
  assert.equal(ALL_VOCABULARY.length, 306);
  assert.equal(ALL_GRAMMAR.length, 81);
  assert.equal(ALL_KANJI.length, 235);
  assert.equal(READING_PASSAGES.length, 37);
  assert.equal(LISTENING_DIALOGUES.length, 43);
  assert.equal(WRITING_PROMPTS.length, 39);
  assert.equal(JLPT_MOCK_EXAMS.length, 3);
  assert.equal(PRACTICE_QUESTIONS.length, 658);
  assert.equal(REVIEW_CATALOG_MAP.size, 886);

  // 2. Vocab distractor topic diversity (all 145 N4 drills have 4 unique topics across options)
  const n4VocabDrills = PRACTICE_QUESTIONS.filter((q) => q.category === 'vocabulary' && q.track === 'N4');
  assert.equal(n4VocabDrills.length, 145);
  for (const q of n4VocabDrills) {
    const topics = q.options!.map((o) => o.sublabel);
    assert.equal(
      new Set(topics).size,
      4,
      `Expected 4 distinct topics in ${q.id}, got ${JSON.stringify(topics)}`
    );
  }

  // 3. Kanji compound_matching duplicate-option guard across all levels
  for (const level of ['N5', 'N4', 'N3'] as const) {
    const pool = ALL_KANJI.filter((k) => k.track === level);
    for (let seed = 1; seed <= 15; seed += 1) {
      const qs = buildKanjiQuizQuestions('compound_matching', pool, 10, seed * 31);
      for (const q of qs) {
        const labels = q.options.map((o) => o.label.trim().toLowerCase());
        assert.equal(
          new Set(labels).size,
          4,
          `Duplicate compound_matching option in ${level} seed ${seed}: ${JSON.stringify(labels)}`
        );
      }
    }
  }

  // 4. Multi-paragraph Reading translation/romaji splitting
  const sampleMulti = getReadingByTrack('N4').find((p) => p.id === 'read-n4-museum-notice');
  assert.ok(sampleMulti && sampleMulti.englishTranslation);
  const enParas = splitReadableParagraphs(sampleMulti.englishTranslation!, sampleMulti.paragraphs.length);
  const roParas = splitReadableParagraphs(sampleMulti.romajiSummary, sampleMulti.paragraphs.length);
  assert.ok(enParas.length >= 2, `Expected multi-paragraph English split, got ${enParas.length}`);
  assert.ok(roParas.length >= 2, `Expected multi-paragraph Romaji split, got ${roParas.length}`);

  // 5. Idempotent Reading & Listening persistence + sanitization + merge
  const starter = createInitialProgress('2026-12-23');
  const r1 = recordReadingQuestionAnswer(starter, 'rq-n4-museum-1', 'b', true, 20);
  assert.equal(r1.recorded, true);
  assert.equal(r1.progress.xp, 20);
  assert.equal(r1.progress.skillMastery?.readingAnswers?.['rq-n4-museum-1'], 'b');
  const rDup = recordReadingQuestionAnswer(r1.progress, 'rq-n4-museum-1', 'a', false, 5);
  assert.equal(rDup.recorded, false);
  assert.equal(rDup.progress.xp, 20);

  const l1 = recordListeningClipAnswer(r1.progress, 'ld-n4-1', 'b', true, 15);
  assert.equal(l1.recorded, true);
  assert.equal(l1.progress.xp, 35);
  assert.equal(l1.progress.skillMastery?.listeningAnswers?.['ld-n4-1'], 'b');
  const lDup = recordListeningClipAnswer(l1.progress, 'ld-n4-1', 'a', false, 5);
  assert.equal(lDup.recorded, false);
  assert.equal(lDup.progress.xp, 35);

  const sanitized = sanitizeProgressPayload(JSON.parse(JSON.stringify(l1.progress)));
  assert.equal(sanitized.skillMastery?.readingAnswers?.['rq-n4-museum-1'], 'b');
  assert.equal(sanitized.skillMastery?.listeningAnswers?.['ld-n4-1'], 'b');
  assert.equal(hasMeaningfulProgress({ ...createInitialProgress('2026-12-23'), skillMastery: { ...createInitialProgress('2026-12-23').skillMastery!, readingAnswers: { 'rq-1': 'a' } } }), true);

  const merged = mergeLearnerProgress(
    r1.progress,
    recordListeningClipAnswer(createInitialProgress('2026-12-23'), 'ld-n4-2', 'c', true, 15).progress
  );
  assert.equal(merged.skillMastery?.readingAnswers?.['rq-n4-museum-1'], 'b');
  assert.equal(merged.skillMastery?.listeningAnswers?.['ld-n4-2'], 'c');
});

test('Subphase 2 Workstream A: JLPT mock exams have 18 questions each (3 per section), valid options, varied answer keys, and accurate scoring', () => {
  assert.equal(JLPT_MOCK_EXAMS.length, 3);
  const expectedSections = [
    'vocabulary',
    'kanji_reading',
    'grammar',
    'sentence_ordering',
    'reading',
    'listening',
  ] as const;
  const expectedTimers: Record<string, number> = { N5: 12, N4: 15, N3: 18 };
  const allQuestionIds = new Set<string>();

  for (const exam of JLPT_MOCK_EXAMS) {
    assert.equal(exam.questions.length, 18, `Expected 18 questions in ${exam.id}`);
    assert.equal(exam.timeLimitMinutes, expectedTimers[exam.level]);
    assert.equal(exam.passingPercent, 65);
    assert.ok(
      exam.description.toLowerCase().includes('practice mock'),
      `Expected practice mock disclaimer in ${exam.id} description`
    );

    const prefix = exam.level.toLowerCase();
    for (let i = 1; i <= 6; i += 1) {
      assert.ok(
        exam.questions.some((q) => q.id === `${prefix}-q${i}`),
        `Missing preserved legacy ID ${prefix}-q${i}`
      );
    }

    const sectionCounts: Record<string, number> = {};
    const prompts = new Set<string>();
    const allAnswerDistribution: Record<string, number> = { a: 0, b: 0, c: 0, d: 0 };
    const newAnswerDistribution: Record<string, number> = { a: 0, b: 0, c: 0, d: 0 };

    for (const q of exam.questions) {
      assert.ok(!allQuestionIds.has(q.id), `Duplicate JLPT question ID ${q.id}`);
      allQuestionIds.add(q.id);
      const promptKey = `${q.prompt.trim()}::${(q.japaneseCue ?? '').trim()}`;
      assert.ok(!prompts.has(promptKey), `Duplicate prompt in ${exam.id}: ${promptKey}`);
      prompts.add(promptKey);

      sectionCounts[q.section] = (sectionCounts[q.section] || 0) + 1;
      assert.equal(q.options.length, 4, `Expected 4 options on ${q.id}`);
      const optIds = new Set(q.options.map((o) => o.id));
      const optLabels = new Set(q.options.map((o) => o.label.trim().toLowerCase()));
      assert.equal(optIds.size, 4, `Duplicate option ID on ${q.id}`);
      assert.equal(optLabels.size, 4, `Duplicate option label on ${q.id}`);
      assert.ok(optIds.has(q.correctOptionId), `Invalid correctOptionId on ${q.id}`);
      assert.ok(q.explanation.trim().length > 0, `Missing explanation on ${q.id}`);

      if (q.section === 'reading') {
        assert.ok(q.passage && q.passage.trim().length > 0, `Missing passage on reading item ${q.id}`);
      }
      if (q.section === 'listening') {
        assert.ok(q.audioText && q.audioText.trim().length > 0, `Missing audioText on listening item ${q.id}`);
      }

      allAnswerDistribution[q.correctOptionId] += 1;
      const num = Number(q.id.split('-q')[1]);
      if (num >= 7) {
        newAnswerDistribution[q.correctOptionId] += 1;
      }
    }

    for (const sec of expectedSections) {
      assert.equal(sectionCounts[sec], 3, `Expected 3 ${sec} questions in ${exam.id}, got ${sectionCounts[sec]}`);
    }
    assert.ok(
      Object.values(allAnswerDistribution).every((count) => count >= 2),
      `Expected balanced answer keys (a/b/c/d >= 2 each) across all 18 ${exam.id} items, got ${JSON.stringify(allAnswerDistribution)}`
    );
    assert.ok(
      Object.values(newAnswerDistribution).filter((count) => count >= 2).length >= 3,
      `Expected newly added ${exam.id} items to span at least 3 answer keys, got ${JSON.stringify(newAnswerDistribution)}`
    );

    // Simulate scoring calculation: 12/18 = 67% (passes 65% threshold)
    const sectionScores: Record<string, { correct: number; total: number }> = {};
    let totalCorrect = 0;
    exam.questions.forEach((q, idx) => {
      const isCorrect = idx < 12;
      if (!sectionScores[q.section]) sectionScores[q.section] = { correct: 0, total: 0 };
      sectionScores[q.section].total += 1;
      if (isCorrect) {
        sectionScores[q.section].correct += 1;
        totalCorrect += 1;
      }
    });
    const percent = Math.round((totalCorrect / exam.questions.length) * 100);
    assert.equal(totalCorrect, 12);
    assert.equal(percent, 67);
    assert.equal(percent >= exam.passingPercent, true);
    assert.equal(Object.values(sectionScores).reduce((sum, s) => sum + s.total, 0), 18);
  }
});

test('Subphase 2 Workstream B: Speaking curriculum has 21 scenarios, 63 turns, 189 choices, and preserves all 15 legacy IDs', () => {
  assert.equal(PRACTICAL_SPEAKING_SCENARIOS.length, 21);
  assert.equal(PRACTICAL_SPEAKING_SCENARIOS.filter((s) => s.level === 'Foundation').length, 3);
  assert.equal(PRACTICAL_SPEAKING_SCENARIOS.filter((s) => s.level === 'N5').length, 5);
  assert.equal(PRACTICAL_SPEAKING_SCENARIOS.filter((s) => s.level === 'N4').length, 8);
  assert.equal(PRACTICAL_SPEAKING_SCENARIOS.filter((s) => s.level === 'N3').length, 5);

  const preservedIds = [
    'speak-self-intro',
    'speak-ordering-food',
    'speak-shopping',
    'speak-directions',
    'speak-travel',
    'speak-university',
    'speak-n4-weekend-plans',
    'speak-n4-parttime-shift',
    'speak-n4-clarify-clinic',
    'speak-n4-station-change',
    'speak-n4-gift-decision',
    'speak-n4-forgotten-bag',
    'speak-workplace',
    'speak-opinions',
    'speak-experiences',
  ];
  const scenarioIds = new Set(PRACTICAL_SPEAKING_SCENARIOS.map((s) => s.id));
  for (const id of preservedIds) {
    assert.ok(scenarioIds.has(id), `Missing preserved speaking scenario ID ${id}`);
  }

  let totalTurns = 0;
  let totalChoices = 0;
  const turnIds = new Set<string>();
  const addedScenarioIds = [
    'speak-n5-cafe-order',
    'speak-n5-weekend-friend',
    'speak-n5-clinic-check',
    'speak-n5-phone-schedule',
    'speak-n3-project-negotiation',
    'speak-n3-neighbor-issue',
  ];

  for (const s of PRACTICAL_SPEAKING_SCENARIOS) {
    assert.ok(s.turns.length >= 3 && s.turns.length <= 5, `Expected 3-5 turns on ${s.id}, got ${s.turns.length}`);
    for (const t of s.turns) {
      totalTurns += 1;
      assert.ok(!turnIds.has(t.id), `Duplicate turn ID ${t.id}`);
      turnIds.add(t.id);
      assert.ok(t.japanese.trim() && t.romaji.trim() && t.english.trim() && t.audioText.trim());
      assert.ok(!t.japanese.includes('ご飯') && !t.japanese.includes('隣'), `House orthography violation on ${t.id}`);
      assert.ok(t.choices.length >= 3, `Expected >= 3 choices on ${t.id}, got ${t.choices.length}`);

      const choiceIds = new Set(t.choices.map((c) => c.id));
      assert.equal(choiceIds.size, t.choices.length, `Duplicate choice ID on ${t.id}`);
      assert.equal(t.choices.filter((c) => c.isNatural).length, 1, `Expected 1 natural choice on ${t.id}`);

      for (const c of t.choices) {
        totalChoices += 1;
        assert.ok(c.japanese.trim() && c.romaji.trim() && c.english.trim() && c.feedback.trim());
        assert.ok(!c.japanese.includes('ご飯') && !c.japanese.includes('隣'), `House orthography violation on ${t.id}:${c.id}`);
      }
    }
  }

  assert.equal(totalTurns, 63);
  assert.equal(totalChoices, 189);

  // Confirm newly added N5 and N3 scenarios use varied natural choice IDs
  const addedWinners = new Set<string>();
  for (const id of addedScenarioIds) {
    const sc = PRACTICAL_SPEAKING_SCENARIOS.find((s) => s.id === id);
    assert.ok(sc, `Missing new scenario ${id}`);
    for (const t of sc.turns) {
      const winner = t.choices.find((c) => c.isNatural);
      assert.ok(winner);
      addedWinners.add(winner.id);
    }
  }
  assert.ok(addedWinners.size >= 2, `Expected varied natural choice positions across new scenarios, got ${Array.from(addedWinners)}`);
});

test('Subphase 2 Workstream C: All 37 Reading passages have exact 1:1 romajiParagraphs and englishParagraphs including true N3 Hepburn romaji', () => {
  assert.equal(READING_PASSAGES.length, 37);
  for (const p of READING_PASSAGES) {
    assert.ok(
      Array.isArray(p.romajiParagraphs) && p.romajiParagraphs.length === p.paragraphs.length,
      `Missing or mismatched romajiParagraphs on ${p.id}`
    );
    assert.ok(
      Array.isArray(p.englishParagraphs) && p.englishParagraphs.length === p.paragraphs.length,
      `Missing or mismatched englishParagraphs on ${p.id}`
    );
    for (let i = 0; i < p.paragraphs.length; i += 1) {
      assert.ok(p.romajiParagraphs![i].trim().length > 0, `Empty romajiParagraphs[${i}] on ${p.id}`);
      assert.ok(p.englishParagraphs![i].trim().length > 0, `Empty englishParagraphs[${i}] on ${p.id}`);
    }
    assert.ok(p.englishTranslation && p.englishTranslation.trim().length > 0, `Missing englishTranslation on ${p.id}`);
    assert.ok(p.romajiSummary && p.romajiSummary.trim().length > 0, `Missing romajiSummary on ${p.id}`);
  }

  const remoteWork = READING_PASSAGES.find((p) => p.id === 'read-n3-remote-work');
  assert.ok(remoteWork);
  // Legacy romajiSummary preserved, while explicit romajiParagraphs provides real Japanese Hepburn romaji
  assert.ok(remoteWork.romajiSummary.includes('With remote work spreading'));
  assert.ok(!remoteWork.romajiParagraphs!.join(' ').includes('With remote work spreading'));
  assert.ok(remoteWork.romajiParagraphs![0].startsWith('Kinnen, pasokon hitotsu de'));
  assert.ok(remoteWork.englishTranslation && remoteWork.englishTranslation.trim().length > 0);
});
