import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyLessonProgress,
  buildPitchContour,
  calculateCompletionPercent,
  filterLessonsByMode,
  getContrastRatio,
  getWcagGrade,
  summarizeArchiveProgress,
} from './studyLogic';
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
