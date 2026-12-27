import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_KANJI } from '../data/kanji';
import { KANJI_STROKE_PATHS } from '../data/kanji/strokePaths';
import {
  extractKanjiVgPathsFromSvg,
  getKanjiStrokeCoverage,
  kanjiCharToKanjiVgHex,
  validateKanjiStrokePaths,
} from './kanjiVg';

test('kanjiCharToKanjiVgHex formats 5-digit lowercase Unicode hex code points', () => {
  assert.equal(kanjiCharToKanjiVgHex('日'), '065e5');
  assert.equal(kanjiCharToKanjiVgHex('駅'), '099c5');
  assert.equal(kanjiCharToKanjiVgHex('一'), '04e00');
  assert.throws(() => kanjiCharToKanjiVgHex(''));
});

test('extractKanjiVgPathsFromSvg extracts ordered path data from KanjiVG SVG markup', () => {
  const sampleSvg = `
    <svg viewBox="0 0 109 109">
      <g id="kvg:04e8c">
        <path id="kvg:04e8c-s1" d="M25,35 C42,33.8 66,32.5 83,32" />
        <path id="kvg:04e8c-s2" d='M14,76 C38,74.5 70,73 94,72.5' />
      </g>
    </svg>
  `;
  const paths = extractKanjiVgPathsFromSvg(sampleSvg);
  assert.deepEqual(paths, [
    'M25,35 C42,33.8 66,32.5 83,32',
    'M14,76 C38,74.5 70,73 94,72.5',
  ]);
});

test('validateKanjiStrokePaths catches empty arrays, count mismatches, invalid chars, and missing M commands', () => {
  assert.equal(validateKanjiStrokePaths([]).valid, false);

  const validPaths = [
    'M25,35 C42,33.8 66,32.5 83,32',
    'M14,76 C38,74.5 70,73 94,72.5',
  ];
  assert.equal(validateKanjiStrokePaths(validPaths, 2).valid, true);
  assert.equal(validateKanjiStrokePaths(validPaths, 3).valid, false);

  const badChar = validateKanjiStrokePaths(['M10,10 C20,20 30,30 40,40; alert(1)']);
  assert.equal(badChar.valid, false);

  const missingMove = validateKanjiStrokePaths(['C20,20 30,30 40,40']);
  assert.equal(missingMove.valid, false);
});

test('every imported KanjiVG entry in KANJI_STROKE_PATHS is valid and coverage is tracked honestly', () => {
  const byChar = new Map(ALL_KANJI.map((k) => [k.character, k]));

  for (const [ch, paths] of Object.entries(KANJI_STROKE_PATHS)) {
    const entry = byChar.get(ch);
    assert.ok(entry, `Stroke path character ${ch} is not in ALL_KANJI`);
    const result = validateKanjiStrokePaths(paths, entry.strokes);
    assert.equal(
      result.valid,
      true,
      `Invalid KanjiVG geometry for ${ch}: ${result.errors.join('; ')}`
    );
  }

  const coverage = getKanjiStrokeCoverage(ALL_KANJI, KANJI_STROKE_PATHS);
  assert.equal(coverage.totalKanji, 235);
  assert.equal(coverage.coveredCount, 56);
  assert.equal(coverage.missingCount, 179);
  assert.equal(coverage.extraCharacters.length, 0);
  assert.equal(coverage.coveragePercent, 24);
  assert.equal(coverage.missingCharacters.length, 179);
});
