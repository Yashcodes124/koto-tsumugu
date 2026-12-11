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

test('getContrastRatio meets WCAG AA/AAA for core KOTO palette pairings', () => {
  const sumiOnWashi = getContrastRatio('#141615', '#F6F7F5');
  assert.ok(sumiOnWashi >= 15, `Expected Sumi on Washi >= 15, got ${sumiOnWashi}`);
  assert.equal(getWcagGrade(sumiOnWashi), 'AAA');

  const aizomeOnPaper = getContrastRatio('#1E3A5F', '#FFFFFF');
  assert.ok(aizomeOnPaper >= 10, `Expected Aizome on Paper >= 10, got ${aizomeOnPaper}`);
  assert.equal(getWcagGrade(aizomeOnPaper), 'AAA');

  const ashOnPaper = getContrastRatio('#656C68', '#FFFFFF');
  assert.ok(ashOnPaper >= 4.5, `Expected Ash metadata on Paper >= 4.5, got ${ashOnPaper}`);
  assert.equal(getWcagGrade(ashOnPaper), 'AA');
});

test('buildPitchContour accurately computes Heiban, Atamadaka, Nakadaka, and Odaka', () => {
  // Heiban: わたし (L-H-H + H)
  const heiban = buildPitchContour(['わ', 'た', 'し'], 0);
  assert.equal(heiban.patternName, 'Heiban');
  assert.deepEqual(
    heiban.nodes.map((n) => n.level),
    ['L', 'H', 'H']
  );
  assert.equal(heiban.particleNode.level, 'H');

  // Atamadaka: あめ (rain: H-L + L)
  const atamadaka = buildPitchContour(['あ', 'め'], 1);
  assert.equal(atamadaka.patternName, 'Atamadaka');
  assert.deepEqual(
    atamadaka.nodes.map((n) => n.level),
    ['H', 'L']
  );
  assert.equal(atamadaka.nodes[0].isDropMora, true);
  assert.equal(atamadaka.particleNode.level, 'L');

  // Nakadaka: こころ (L-H-L + L)
  const nakadaka = buildPitchContour(['こ', 'こ', 'ろ'], 2);
  assert.equal(nakadaka.patternName, 'Nakadaka');
  assert.deepEqual(
    nakadaka.nodes.map((n) => n.level),
    ['L', 'H', 'L']
  );
  assert.equal(nakadaka.nodes[1].isDropMora, true);

  // Odaka: ことば (L-H-H + L particle)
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
