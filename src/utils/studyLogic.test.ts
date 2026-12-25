import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyLessonProgress,
  buildPitchContour,
  calculateCompletionPercent,
  filterLessonsByMode,
  getContrastRatio,
  getWcagGrade,
  resolveReadingParagraphs,
  summarizeArchiveProgress,
  validateWritingSubmission,
} from './studyLogic';
import { orderOptionsDeterministically } from './optionOrder';
import type { CuratedLesson } from '../types/koto';

test('getContrastRatio meets WCAG AA/AAA for Murasaki After Rain palette pairings', () => {
  const inkOnMineral = getContrastRatio('#28232D', '#F1ECE5');
  assert.ok(inkOnMineral >= 12, `Expected Main Text on Mineral Paper >= 12, got ${inkOnMineral}`);
  assert.equal(getWcagGrade(inkOnMineral), 'AAA');

  const softPaperOnNightPlum = getContrastRatio('#FAF6EF', '#281F30');
  assert.ok(softPaperOnNightPlum >= 13, `Expected Soft Paper on Night Plum >= 13, got ${softPaperOnNightPlum}`);
  assert.equal(getWcagGrade(softPaperOnNightPlum), 'AAA');

  const softPaperOnMulberry = getContrastRatio('#FAF6EF', '#4D3656');
  assert.ok(softPaperOnMulberry >= 9, `Expected Soft Paper on Deep Mulberry >= 9, got ${softPaperOnMulberry}`);
  assert.equal(getWcagGrade(softPaperOnMulberry), 'AAA');

  const persimmonOnNightPlum = getContrastRatio('#D9684B', '#281F30');
  assert.ok(persimmonOnNightPlum >= 4.5, `Expected Persimmon on Night Plum >= 4.5, got ${persimmonOnNightPlum}`);
  assert.equal(getWcagGrade(persimmonOnNightPlum), 'AA');

  const persimmonDeepWithSoftPaper = getContrastRatio('#B84B30', '#FAF6EF');
  assert.ok(
    persimmonDeepWithSoftPaper >= 4.5,
    `Expected Deep Persimmon button with Soft Paper >= 4.5, got ${persimmonDeepWithSoftPaper}`
  );
  assert.equal(getWcagGrade(persimmonDeepWithSoftPaper), 'AA');

  const brassOnNightPlum = getContrastRatio('#C5A56A', '#281F30');
  assert.ok(brassOnNightPlum >= 6, `Expected Aged Brass on Night Plum >= 6, got ${brassOnNightPlum}`);

  const wisteriaOnNightPlum = getContrastRatio('#B7A2C0', '#281F30');
  assert.ok(wisteriaOnNightPlum >= 6, `Expected Muted Wisteria on Night Plum >= 6, got ${wisteriaOnNightPlum}`);
});

test('buildPitchContour accurately computes Heiban, Atamadaka, Nakadaka, and Odaka', () => {
  const heiban = buildPitchContour(['わ', 'た', 'し'], 0);
  assert.equal(heiban.patternName, 'Heiban');
  assert.deepEqual(
    heiban.nodes.map((n) => n.level),
    ['L', 'H', 'H']
  );
  assert.equal(heiban.particleNode.level, 'H');

  const atamadaka = buildPitchContour(['あ', 'め'], 1);
  assert.equal(atamadaka.patternName, 'Atamadaka');
  assert.deepEqual(
    atamadaka.nodes.map((n) => n.level),
    ['H', 'L']
  );
  assert.equal(atamadaka.nodes[0].isDropMora, true);
  assert.equal(atamadaka.particleNode.level, 'L');

  const nakadaka = buildPitchContour(['こ', 'こ', 'ろ'], 2);
  assert.equal(nakadaka.patternName, 'Nakadaka');
  assert.deepEqual(
    nakadaka.nodes.map((n) => n.level),
    ['L', 'H', 'L']
  );
  assert.equal(nakadaka.nodes[1].isDropMora, true);

  const odaka = buildPitchContour(['こ', 'と', 'ば'], 3);
  assert.equal(odaka.patternName, 'Odaka');
  assert.deepEqual(
    odaka.nodes.map((n) => n.level),
    ['L', 'H', 'H']
  );
  assert.equal(odaka.particleNode.level, 'L');
});

test('lesson filtering, progress updates, and archive summary calculate deterministically', () => {
  const sample: CuratedLesson[] = [
    {
      id: 'l1',
      number: '01',
      titleEn: 'Quiet Openings',
      titleJp: '静かな挨拶',
      titleReading: 'しずかなあいさつ',
      volume: 'Vol. 01',
      mode: 'cadence',
      level: 'N5',
      durationMinutes: 10,
      progress: 100,
      status: 'completed',
      summary: 'Greetings',
    },
    {
      id: 'l2',
      number: '02',
      titleEn: 'Radicals of Water',
      titleJp: '水の部首',
      titleReading: 'みずのぶしゅ',
      volume: 'Vol. 01',
      mode: 'script',
      level: 'N5',
      durationMinutes: 12,
      progress: 40,
      status: 'in_progress',
      summary: 'Kanji radicals',
    },
  ];

  assert.equal(filterLessonsByMode(sample, 'script').length, 1);
  assert.equal(filterLessonsByMode(sample, 'all').length, 2);

  const updated = applyLessonProgress(sample, 'l2', 100);
  assert.equal(updated[1].status, 'completed');
  assert.equal(updated[1].progress, 100);

  const summary = summarizeArchiveProgress(updated);
  assert.equal(summary.completedCount, 2);
  assert.equal(summary.averageProgress, 100);
  assert.equal(calculateCompletionPercent(18, 25), 72);
});

test('validateWritingSubmission rejects empty, ASCII gibberish, short, and low-Japanese text and accepts valid Japanese', () => {
  assert.equal(validateWritingSubmission('', 'message').valid, false);
  assert.equal(validateWritingSubmission('   \n\t  ', 'message').valid, false);
  assert.equal(validateWritingSubmission('hello world this is a test message', 'message').valid, false);
  assert.equal(validateWritingSubmission('こんにちは', 'message').valid, false); // 5 chars < 6
  assert.equal(validateWritingSubmission('こんにちは、元気ですか。', 'message').valid, true);
  assert.equal(validateWritingSubmission('きょうはあめです。', 'paragraph').valid, false); // 9 chars < 10
  assert.equal(validateWritingSubmission('きょうはあめでしたが、たのしかったです。', 'diary').valid, true);
  // Less than 50% Japanese characters rejected
  assert.equal(validateWritingSubmission('こんにちは hello world test', 'message').valid, false);
});

test('orderOptionsDeterministically is stable, preserves options, and eliminates all-index-0 bias', () => {
  const options = [
    { id: 'a', text: 'Correct answer' },
    { id: 'b', text: 'Distractor 1' },
    { id: 'c', text: 'Distractor 2' },
    { id: 'd', text: 'Distractor 3' },
  ];

  const first = orderOptionsDeterministically(options, 'speaking:n4-1:t1');
  const second = orderOptionsDeterministically(options, 'speaking:n4-1:t1');
  assert.deepEqual(
    first.map((o) => o.id),
    second.map((o) => o.id)
  );
  assert.deepEqual(
    first.map((o) => o.id).sort(),
    options.map((o) => o.id).sort()
  );

  let correctAtZero = 0;
  const totalSamples = 40;
  for (let i = 0; i < totalSamples; i += 1) {
    const ordered = orderOptionsDeterministically(options, `sample:${i}`);
    if (ordered[0].id === 'a') {
      correctAtZero += 1;
    }
  }
  assert.ok(
    correctAtZero > 0 && correctAtZero < totalSamples,
    `Expected balanced positions for option 'a', got ${correctAtZero}/${totalSamples} at index 0`
  );
});

test('resolveReadingParagraphs prefers exact-length explicit arrays and falls back safely for legacy text', () => {
  const explicit = ['Paragraph one.', 'Paragraph two.', 'Paragraph three.'];
  assert.deepEqual(
    resolveReadingParagraphs(explicit, 'Fallback block one. Fallback block two.', 3),
    explicit
  );

  // Trims whitespace on valid explicit entries
  assert.deepEqual(
    resolveReadingParagraphs(['  Alpha.  ', '  Beta.  '], 'Legacy.', 2),
    ['Alpha.', 'Beta.']
  );

  // Length mismatch falls back to splitReadableParagraphs
  const mismatched = resolveReadingParagraphs(['Only one'], 'First sentence. Second sentence.', 2);
  assert.deepEqual(mismatched, ['First sentence.', 'Second sentence.']);

  // Empty entry falls back safely
  const withEmpty = resolveReadingParagraphs(['First.', '   '], 'Alpha sentence. Beta sentence.', 2);
  assert.deepEqual(withEmpty, ['Alpha sentence.', 'Beta sentence.']);

  // Missing explicit array falls back to legacy block text
  assert.deepEqual(
    resolveReadingParagraphs(undefined, 'One. Two.', 2),
    ['One.', 'Two.']
  );

  // Both empty returns empty array
  assert.deepEqual(resolveReadingParagraphs(undefined, undefined, 2), []);
});
