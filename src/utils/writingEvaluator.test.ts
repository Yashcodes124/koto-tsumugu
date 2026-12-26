import assert from 'node:assert/strict';
import test from 'node:test';
import { WRITING_PROMPTS } from '../data/writing';
import {
  evaluateWritingResponse,
  getWritingMinJapaneseChars,
  matchWritingExpression,
  normalizeForPhraseMatch,
  normalizeWritingInput,
  stripWritingPunctuation,
} from './writingEvaluator';
import { validateWritingSubmission } from './studyLogic';
import { createInitialProgress, recordWritingCompletion } from './progression';

test('normalizeWritingInput collapses Unicode NFC, full-width spaces, and repeated whitespace safely', () => {
  assert.equal(normalizeWritingInput(null), '');
  assert.equal(normalizeWritingInput(undefined), '');
  assert.equal(normalizeWritingInput(123), '');
  assert.equal(normalizeWritingInput('   \u3000\t\n  '), '');

  // Decomposed kana (NFD: が = か + combining dakuten) normalizes to NFC が
  const decomposed = 'か\u3099くせい\u3000\u3000て\u3099す\n\t  。';
  assert.equal(normalizeWritingInput(decomposed), 'がくせい です 。');
});

test('normalizeForPhraseMatch harmonizes Japanese and Latin punctuation and Japanese-adjacent spaces', () => {
  assert.equal(
    normalizeForPhraseMatch('わたし は がくせい です . ありがとう !'),
    'わたしはがくせいです。ありがとう！'
  );
  assert.equal(
    normalizeForPhraseMatch('「こんにちは」 , げんき ?'),
    '「こんにちは」、げんき？'
  );
  assert.equal(
    normalizeForPhraseMatch('JLPT N4 べんきょう'),
    'JLPT N4べんきょう'
  );
  assert.equal(
    stripWritingPunctuation('「わたしは、学生です。」'),
    'わたしは学生です'
  );
});

test('evaluateWritingResponse handles empty, non-Japanese, too-short, and low-ratio inputs', () => {
  const prompt = WRITING_PROMPTS.find((p) => p.id === 'wr-n5-intro');
  assert.ok(prompt, 'wr-n5-intro prompt must exist');

  const emptyRes = evaluateWritingResponse('   \u3000 ', prompt);
  assert.equal(emptyRes.status, 'empty');
  assert.equal(emptyRes.valid, false);
  assert.equal(emptyRes.matchedCount, 0);

  const nonJpRes = evaluateWritingResponse('Watashi wa gakusei desu.', prompt);
  assert.equal(nonJpRes.status, 'non_japanese');
  assert.equal(nonJpRes.valid, false);

  const shortRes = evaluateWritingResponse('わたしは', prompt);
  assert.equal(shortRes.status, 'too_short');
  assert.equal(shortRes.valid, false);
  assert.equal(shortRes.minJapaneseChars, getWritingMinJapaneseChars(prompt.kind));

  const lowRatioRes = evaluateWritingResponse(
    'Hello my name is Alex and today I am practicing わたしはがくせいです writing',
    prompt
  );
  assert.equal(lowRatioRes.status, 'low_japanese_ratio');
  assert.equal(lowRatioRes.valid, false);
});

test('single-character particles and ambiguous connectors resist known false-positive substrings', () => {
  // Topic particle は must not match inside greetings/nouns or alone
  assert.equal(matchWritingExpression('おはようございます。', 'は').present, false);
  assert.equal(matchWritingExpression('はじめまして、ごはんたべます。', 'は').present, false);
  assert.equal(matchWritingExpression('は', 'は').present, false);
  assert.equal(matchWritingExpression('わたしはがくせいです。', 'は').present, true);

  // Particle に must not match inside にほん / にほんご / にちようび
  assert.equal(matchWritingExpression('にほんごがすきです。', 'に').present, false);
  assert.equal(matchWritingExpression('にちようびにわにく。', 'に').present, false);
  assert.equal(matchWritingExpression('に', 'に').present, false);
  assert.equal(matchWritingExpression('7時におきます。', 'に').present, true);

  // Particle と must not match inside ともだち / とても / としょかん
  assert.equal(matchWritingExpression('ともだちがとてもすきです。', 'と').present, false);
  assert.equal(matchWritingExpression('としょかんはとおいです。', 'と').present, false);
  assert.equal(matchWritingExpression('と', 'と').present, false);
  assert.equal(matchWritingExpression('家族とごはんを食べます。', 'と').present, true);

  // Particle で must not match inside でんしゃ / できます / です
  assert.equal(matchWritingExpression('でんしゃができます。', 'で').present, false);
  assert.equal(matchWritingExpression('これはでんわです。', 'で').present, false);
  assert.equal(matchWritingExpression('で', 'で').present, false);
  assert.equal(matchWritingExpression('図書館で勉強しました。', 'で').present, true);

  // Short connectors から / たら / なら / より must not match false-positive words
  assert.equal(matchWritingExpression('わかりません。からいですね。', 'から').present, false);
  assert.equal(matchWritingExpression('あたらしいしごとではたらきます。', 'たら').present, false);
  assert.equal(matchWritingExpression('かならずならびます。さようなら。', 'なら').present, false);
  assert.equal(matchWritingExpression('よりみちをしてたよりをよむ。', 'より').present, false);
});

test('evaluateWritingResponse distinguishes missing_targets, partial_match, expected_present, and alternative_match', () => {
  const intro = WRITING_PROMPTS.find((p) => p.id === 'wr-n5-intro')!;

  const missing = evaluateWritingResponse('きのうえいがをみました。とてもおもしろい。', intro);
  assert.equal(missing.valid, true);
  assert.equal(missing.status, 'missing_targets');
  assert.equal(missing.matchedCount, 0);

  const partial = evaluateWritingResponse('わたしはがくせい。よろしくお願いします。', intro);
  assert.equal(partial.valid, true);
  assert.equal(partial.status, 'partial_match');
  assert.ok(partial.matchedCount >= 1 && partial.matchedCount < partial.totalCount);

  const exact = evaluateWritingResponse('わたしはアレックスです。よろしくお願いします。', intro);
  assert.equal(exact.valid, true);
  assert.equal(exact.status, 'expected_present');
  assert.equal(exact.matchedCount, exact.totalCount);

  const alt = evaluateWritingResponse('私は東京に住んでいる学生だ。よろしくお願いします。', intro);
  assert.equal(alt.valid, true);
  assert.equal(alt.status, 'alternative_match');
  assert.equal(alt.matchedCount, alt.totalCount);

  // Additional documented kana/kanji alternatives across levels
  assert.equal(matchWritingExpression('スポーツがすきです。', 'が好きです').matchKind, 'alternative');
  assert.equal(matchWritingExpression('すこしおくれてしまいます。', '遅れて').matchKind, 'alternative');
  assert.equal(matchWritingExpression('いっぽうでデメリットもあります。', '一方で').matchKind, 'alternative');
  assert.equal(matchWritingExpression('かわりにメモを書きます。', '代わりに').matchKind, 'alternative');
  assert.equal(matchWritingExpression('よやくをへんこうしたいです。', '予約').matchKind, 'alternative');
  assert.equal(matchWritingExpression('よやくをへんこうしたいです。', '変更').matchKind, 'alternative');
});

test('all 39 Writing prompts preserve stable IDs, non-empty targets, and match their own model responses', () => {
  assert.equal(WRITING_PROMPTS.length, 39);

  const ids = new Set<string>();
  const levelCounts: Record<string, number> = {};

  for (const prompt of WRITING_PROMPTS) {
    assert.ok(!ids.has(prompt.id), `Duplicate prompt ID: ${prompt.id}`);
    ids.add(prompt.id);
    assert.ok(prompt.requiredKeywords.length > 0, `${prompt.id} must have requiredKeywords`);
    levelCounts[prompt.track] = (levelCounts[prompt.track] ?? 0) + 1;

    const evalRes = evaluateWritingResponse(prompt.modelJapanese, prompt);
    assert.equal(evalRes.valid, true, `${prompt.id} modelJapanese should be valid`);
    assert.equal(evalRes.exactModelMatch, true, `${prompt.id} should match its model response`);
    assert.equal(
      evalRes.matchedCount,
      evalRes.totalCount,
      `${prompt.id} modelJapanese missed keywords: ${evalRes.expressionResults
        .filter((r) => !r.present)
        .map((r) => r.keyword)
        .join(', ')}`
    );
  }

  assert.equal(levelCounts.Foundation, 1);
  assert.equal(levelCounts.N5, 12);
  assert.equal(levelCounts.N4, 24);
  assert.equal(levelCounts.N3, 2);
});

test('validateWritingSubmission stays backward-compatible and recordWritingCompletion remains XP-idempotent', () => {
  const shortCheck = validateWritingSubmission('　あいう　', 'message');
  assert.equal(shortCheck.valid, false);
  assert.equal(shortCheck.japaneseCharCount, 3);
  assert.equal(shortCheck.minJapaneseChars, 6);

  const validCheck = validateWritingSubmission('こんにちは\u3000おげんきですか。', 'message');
  assert.equal(validCheck.valid, true);
  assert.ok(validCheck.japaneseCharCount >= 6);

  const base = createInitialProgress();
  const first = recordWritingCompletion(base, 'wr-n5-intro', 25);
  assert.equal(first.awarded, true);
  assert.equal(first.progress.xp, base.xp + 25);

  const second = recordWritingCompletion(first.progress, 'wr-n5-intro', 25);
  assert.equal(second.awarded, false);
  assert.equal(second.progress.xp, first.progress.xp);
});
