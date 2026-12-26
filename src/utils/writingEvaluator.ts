import type { WritingPrompt, WritingPromptKind } from '../types/curriculum';

const JAPANESE_SCRIPT_REGEX = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/g;
const JAPANESE_CHAR_TEST = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/;
const HIRAGANA_TEST = /[\u3040-\u309F]/;

/**
 * Safely normalizes arbitrary user input into NFC Unicode with collapsed
 * whitespace (including full-width Japanese spaces `\u3000`).
 */
export function normalizeWritingInput(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .normalize('NFC')
    .replace(/\u3000+/g, ' ')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/ {2,}/g, ' ')
    .trim();
}

/**
 * Normalizes punctuation and inter-Japanese spacing for deterministic phrase
 * matching without modifying the learner's displayed draft.
 */
export function normalizeForPhraseMatch(raw: unknown): string {
  const base = normalizeWritingInput(raw);
  if (!base) return '';

  return base
    .replace(/[．.]+/g, '。')
    .replace(/[，,]+/g, '、')
    .replace(/\?/g, '？')
    .replace(/!/g, '！')
    .replace(/[～~]+/g, '〜')
    .replace(/[『“”"]/g, '「')
    .replace(/[』]/g, '」')
    // Remove spaces directly adjacent to Japanese script or Japanese punctuation
    // while leaving spaces between Latin tokens untouched.
    .replace(/(?<=[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF。、？！「」〜ー])\s+/g, '')
    .replace(/\s+(?=[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF。、？！「」〜ー])/g, '');
}

/**
 * Strips Japanese & Latin punctuation completely for tolerant full-sentence
 * model comparisons.
 */
export function stripWritingPunctuation(raw: unknown): string {
  return normalizeForPhraseMatch(raw).replace(/[。、？！「」ー〜.,?!'"()（）・:：;；]/g, '');
}

export type ExpressionMatchKind = 'exact' | 'alternative' | 'missing';

export interface ExpressionEvaluation {
  keyword: string;
  present: boolean;
  matchKind: ExpressionMatchKind;
  matchedForm?: string;
  note?: string;
  requiresManualReview?: boolean;
}

export type WritingFeedbackStatus =
  | 'empty'
  | 'non_japanese'
  | 'too_short'
  | 'low_japanese_ratio'
  | 'missing_targets'
  | 'partial_match'
  | 'expected_present'
  | 'alternative_match';

export interface WritingEvaluationResult {
  status: WritingFeedbackStatus;
  valid: boolean;
  normalizedText: string;
  japaneseCharCount: number;
  minJapaneseChars: number;
  nonWhitespaceLength: number;
  expressionResults: ExpressionEvaluation[];
  matchedCount: number;
  totalCount: number;
  exactModelMatch: boolean;
  hasAmbiguousCue: boolean;
  headline: string;
  detail: string;
  reason?: string;
}

interface ExpressionRule {
  /** Primary canonical spellings / regex checks (counts as 'exact'). */
  exact?: (string | RegExp)[];
  /** Accepted natural kana/kanji or polite/conjugation alternatives. */
  alternatives?: (string | RegExp)[];
  /** Short learner-facing explanation of what the evaluator checks. */
  note?: string;
  /** Flags cues whose grammatical accuracy cannot be guaranteed structurally. */
  ambiguousParticle?: boolean;
}

/**
 * Known words containing single-character particles as false-positive substrings.
 * Before testing standalone particle patterns, we mask these exact words so e.g.
 * "おはよう" never satisfies topic particle "は", and "にほんご" never satisfies "に".
 */
const FALSE_POSITIVE_WORDS: Record<string, string[]> = {
  は: ['おはよう', 'おはようございます', 'はじめまして', 'ごはん', 'はし', 'はな', 'はは', 'はいる', 'はやく', 'はやい', 'はたらく', 'はたらきます', 'はい', 'はれ', 'はこ', 'はつおん', 'はなし', 'はなす', 'はなします', 'はおる', 'はがき', 'はる', 'はるやすみ'],
  に: ['にほん', 'にほんご', 'にわ', 'にく', 'にっき', 'にんき', 'にもつ', 'にゅうがく', 'にゅういん', 'にがい', 'にぎやか', 'にげる', 'にちようび', 'にがつ', 'にじ'],
  と: ['ともだち', 'とても', 'ところ', 'ときどき', 'としょかん', 'とけい', 'となり', 'とおい', 'とまる', 'とります', 'とる', 'とどき', 'とどく', 'とり', 'とんかつ', 'といれ', 'とくい', 'とくべつ', 'とくに', 'とうきょう'],
  で: ['でんしゃ', 'でんわ', 'でかけ', 'でます', 'でる', 'できる', 'できます', 'できました', 'ですが', 'でした', 'です', 'でんき', 'でぐち', 'でざいん'],
  から: ['わからない', 'わからず', 'わかりません', 'わかった', 'わかります', 'からい', 'からだ', 'からっぽ'],
  より: ['よりみち', 'よりそう', 'たより', 'だより'],
  ので: ['おのでら'],
  なら: ['ならない', 'ならう', 'ならいます', 'ならぶ', 'ならびます', 'ならべる', 'さよなら', 'さようなら', 'かならず', 'おなら'],
  たら: ['あたらしい', 'はたらく', 'はたらきます', 'たらこ', 'したら'],
  ます: ['ますたー', 'ますます'],
};

function maskWords(text: string, words: string[]): string {
  let masked = text;
  // Mask longest words first to prevent partial overlaps
  const sorted = [...words].sort((a, b) => b.length - a.length);
  for (const word of sorted) {
    if (masked.includes(word)) {
      masked = masked.split(word).join('□'.repeat(word.length));
    }
  }
  return masked;
}

/**
 * Structured, deterministic expression rules for keywords used across KOTO's
 * 39 Writing prompts. Avoids arbitrary `.includes()` on particles and supports
 * legitimate kana/kanji and polite-register alternatives.
 */
const EXPRESSION_RULES: Record<string, ExpressionRule> = {
  // Single-character particles (boundary-aware + false-positive word masking)
  は: {
    ambiguousParticle: true,
    note: 'Topic marker は — structural cue only; verify noun attachment against the model.',
    exact: [
      /(?:[\u4E00-\u9FAF\u30A0-\u30FF]|わたし|わたしたち|ぼく|かれ|かのじょ|これ|それ|あれ|ここ|そこ|きょう|あした|きのう|かぞく|ちち|はは|あに|あね|いもうと|おとうと|せんせい|がくせい|いぬ|ねこ)は(?=[^\s□]|$)/,
      /(?:わたし|私|ぼく|僕|かれ|彼|かのじょ|彼女|これ|それ|あれ|きょう|今日|あした|明日|きのう|昨日|かぞく|家族|あね|姉|あに|兄|いもうと|妹|おとうと|弟|ちち|父|はは|母)は/,
    ],
  },
  に: {
    ambiguousParticle: true,
    note: 'Time/location/destination particle に — verify exact grammatical role manually.',
    exact: [
      /(?:[0-9０-９一二三四五六七八九十]+(?:時|じ|分|ふん|ぷん|日|にち|月|がつ|年|ねん)|(?:月|火|水|木|金|土|日)ようび|(?:月|火|水|木|金|土|日)曜日|あさ|朝|よる|夜|ひる|昼|ゆうがた|夕方|しゅうまつ|週末|まいにち|毎日|ちかく|近く|うえ|上|した|下|なか|中|まえ|前|うしろ|後ろ|となり|ここ|そこ|あそこ|いえ|家|へや|部屋|えき|駅|まち|町|みせ|店|がっこう|学校|だいがく|大学|かいしゃ|会社|こうえん|公園|にほん|日本|きょうと|京都|とうきょう|東京)に/,
      /[\u4E00-\u9FAF\u30A0-\u30FF]に(?=[\u3040-\u309F\u4E00-\u9FAF])/,
    ],
  },
  と: {
    ambiguousParticle: true,
    note: 'Particle と (and/with/quoting) — verify usage context manually.',
    exact: [
      /(?:[\u4E00-\u9FAF\u30A0-\u30FF]|わたし|私|かぞく|家族|はは|母|ちち|父|あに|兄|あね|姉|いもうと|妹|おとうと|弟|ともだち|友達|ひと|人)と(?=[\u4E00-\u9FAF\u30A0-\u30FF\u3040-\u309F])/,
      /と(?:おも|思|い[いえ]|言|きき|聞|おなじ|同|いっしょ|一緒)/,
    ],
  },
  で: {
    ambiguousParticle: true,
    note: 'Particle で (location of action/means) — verify usage context manually.',
    exact: [
      /(?:[\u4E00-\u9FAF\u30A0-\u30FF]|ここ|そこ|あそこ|いえ|家|へや|部屋|えき|駅|みせ|店|がっこう|学校|だいがく|大学|かいしゃ|会社|こうえん|公園|でんしゃ|電車|ばす|バス|じてんしゃ|自転車|ひとりで|ふたりで|みんなで)で(?=[\u4E00-\u9FAF\u30A0-\u30FF\u3040-\u309F])/,
    ],
  },

  // Common pronouns & expressions with kanji/kana variants
  わたし: {
    exact: ['わたし'],
    alternatives: ['私', 'ぼく', '僕', 'わたくし'],
    note: 'First-person pronoun (わたし / 私 / ぼく).',
  },
  です: {
    exact: [/(?:です|でした|ではありません|じゃありません|じゃないです)(?:[。？！、」]|$|\s|が|けど|けれど|ね|よ|か)/, 'です'],
    alternatives: ['だ。', 'だった', 'でございます'],
    note: 'Polite copula (です / でした / ではありません).',
  },
  ます: {
    exact: [/(?:[\u3040-\u309F\u4E00-\u9FAF])(?:ます|ました|ません|ませんでした|ましょう)/],
    note: 'Polite verb ending (〜ます / 〜ました / 〜ません).',
  },
  ました: {
    exact: [/(?:[\u3040-\u309F\u4E00-\u9FAF])ました/],
    alternatives: [/(?:[\u3040-\u309F\u4E00-\u9FAF])ませんでした/],
    note: 'Polite past-tense verb ending (〜ました / 〜ませんでした).',
  },
  ません: {
    exact: [/(?:[\u3040-\u309F\u4E00-\u9FAF])ません/],
    alternatives: ['じゃありません', 'ではありません', '好きじゃない', 'すきじゃない', 'くないです'],
    note: 'Negative expression (〜ません / 〜じゃありません).',
  },
  が好きです: {
    exact: ['が好きです'],
    alternatives: ['がすきです', 'が好きだ', 'がすきだ', 'は好きです', 'はすきです'],
    note: 'Preference pattern (〜が好きです / 〜がすきです).',
  },
  あります: {
    exact: ['あります'],
    alternatives: ['ありました', 'ありません', 'がございます'],
    note: 'Existence verb for inanimate things (あります / ありました).',
  },
  ませんか: {
    exact: ['ませんか'],
    alternatives: ['ましょうか', 'ない？', 'どうですか'],
    note: 'Polite invitation (〜ませんか / 〜ましょうか).',
  },
  ありがとう: {
    exact: ['ありがとう'],
    alternatives: ['ありがとうございます', 'ありがとうございました', '感謝します', 'かんしゃします'],
    note: 'Expression of gratitude (ありがとう / ありがとうございます).',
  },
  ましょう: {
    exact: ['ましょう'],
    alternatives: ['ましょうね', '楽しみにしています', 'たのしみにしています'],
    note: 'Suggestion/shared action (〜ましょう).',
  },
  から: {
    exact: [/(?:[\u3040-\u309F\u4E00-\u9FAF])から(?![いく]|っぽ|だ)/],
    alternatives: ['ので', 'ため'],
    note: 'Reason connector (〜から; masked against words like わからない / からい).',
  },
  どうですか: {
    exact: ['どうですか'],
    alternatives: ['いかがですか', 'どう？', 'はどうでしょう'],
    note: 'Asking about an alternative or opinion (〜どうですか / 〜いかがですか).',
  },
  ください: {
    exact: ['ください'],
    alternatives: ['下さい', 'お願いします', 'おねがいします', 'いただけますか'],
    note: 'Polite request (〜ください / お願いします).',
  },
  たいです: {
    exact: ['たいです'],
    alternatives: ['たいと', 'たいと思って', 'たいとおもって', 'たい'],
    note: 'Desire pattern (〜たいです).',
  },
  かったです: {
    exact: [/(?:[\u3040-\u309F\u4E00-\u9FAF])かったです/],
    alternatives: [/(?:[\u3040-\u309F\u4E00-\u9FAF])くなかったです/],
    note: 'Pastい-adjective form (〜かったです).',
  },
  ので: {
    exact: [/(?:[\u3040-\u309F\u4E00-\u9FAF])ので/],
    alternatives: ['ため', 'から'],
    note: 'Polite reason connector (〜ので).',
  },
  いいですか: {
    exact: ['いいですか'],
    alternatives: ['よろしいですか', 'だいじょうぶですか', '大丈夫ですか', 'いいでしょうか', 'かまいませんか'],
    note: 'Asking permission/confirmation (〜いいですか / 〜よろしいですか).',
  },
  と思います: {
    exact: ['と思います'],
    alternatives: ['とおもいます', 'と思う', 'とおもう', 'と思っています', 'とおもっています'],
    note: 'Opinion pattern (〜と思います / 〜とおもいます).',
  },
  と思う: {
    exact: ['と思う'],
    alternatives: ['とおもう', 'と思います', 'とおもいます'],
    note: 'Opinion pattern (〜と思う / 〜と思います).',
  },
  思います: {
    exact: ['思います'],
    alternatives: ['おもいます', '思う', 'おもう'],
    note: 'Thinking/opinion verb (思います / おもいます).',
  },
  一方で: {
    exact: ['一方で'],
    alternatives: ['いっぽうで', '一方、', 'いっぽう、'],
    note: 'Contrast pattern (〜一方で / 〜いっぽうで).',
  },
  にとって: {
    exact: ['にとって'],
    alternatives: ['にとりまして'],
    note: 'Perspective marker (〜にとって).',
  },
  ようになった: {
    exact: ['ようになった'],
    alternatives: ['ようになりました', 'ようになって', 'ように変わっ'],
    note: 'Change of state/ability (〜ようになった / 〜ようになりました).',
  },
  ようになりました: {
    exact: ['ようになりました'],
    alternatives: ['ようになった', 'ようになってきた'],
    note: 'Change of state/ability (〜ようになりました / 〜ようになった).',
  },
  おかげで: {
    exact: ['おかげで'],
    alternatives: ['お陰で', 'おかげさまで'],
    note: 'Positive cause expression (〜おかげで).',
  },
  ことになって: {
    exact: ['ことになって'],
    alternatives: ['ことになり', 'ことになっています', 'ことになりました'],
    note: 'Scheduled decision/arrangement (〜ことになって / 〜ことになっています).',
  },
  たら: {
    exact: [/(?:[\u3040-\u309F\u4E00-\u9FAF])(?:たら|だら)(?=[^\s□]|$)/],
    note: 'Conditional form (〜たら / 〜だら; masked against あたらしい / はたらく).',
  },
  もらえますか: {
    exact: ['もらえますか'],
    alternatives: ['いただけますか', 'いただけませんか', 'もらえませんか', 'お願いできますか'],
    note: 'Polite favor request (〜てもらえますか / 〜ていただけますか).',
  },
  てしまいました: {
    exact: ['てしまいました'],
    alternatives: ['でしまいました', 'てしまい', 'でしまい', 'てしまった', 'でしまった'],
    note: 'Regret/completion form (〜てしまいました / 〜てしまい).',
  },
  てしまい: {
    exact: ['てしまい'],
    alternatives: ['でしまい', 'てしまいました', 'でしまいました', 'てしまった'],
    note: 'Regret/completion stem (〜てしまい).',
  },
  ておきます: {
    exact: ['ておきます'],
    alternatives: ['でおきます', 'ておきたい', 'ておく', 'でおく', 'ておきました'],
    note: 'Preparation pattern (〜ておきます / 〜ておく).',
  },
  返します: {
    exact: ['返します'],
    alternatives: ['かえします', '返す', 'かえす', '返したい'],
    note: 'Return verb (返します / かえします).',
  },
  代わりに: {
    exact: ['代わりに'],
    alternatives: ['かわりに', '代わりに、'],
    note: 'Alternative/instead of (〜代わりに / 〜かわりに).',
  },
  てから: {
    exact: ['てから'],
    alternatives: ['でから'],
    note: 'Sequence pattern (〜てから / 〜でから).',
  },
  ことができました: {
    exact: ['ことができました'],
    alternatives: ['ことができた', 'ことができ', 'できました'],
    note: 'Past potential expression (〜ことができました / 〜できました).',
  },
  やすい: {
    exact: ['やすい'],
    alternatives: ['やすく', 'やすくて', 'やすいです'],
    note: 'Easy-to-do suffix (〜やすい).',
  },
  ほうがいい: {
    exact: ['ほうがいい'],
    alternatives: ['方がいい', 'ほうがいいです', '方がいいです', 'ほうがいいてす'],
    note: 'Recommendation pattern (〜ほうがいい / 〜方がいい).',
  },
  てみました: {
    exact: ['てみました'],
    alternatives: ['でみました', 'てみた', 'でみた', 'てみます'],
    note: 'Try-doing pattern (〜てみました / 〜てみた).',
  },
  ながら: {
    exact: [/(?:[\u3040-\u309F\u4E00-\u9FAF])ながら/],
    note: 'Simultaneous action pattern (〜ながら).',
  },
  前より: {
    exact: ['前より'],
    alternatives: ['まえより', '以前より', 'いぜんより'],
    note: 'Time comparison (前より / まえより).',
  },
  あげました: {
    exact: ['あげました'],
    alternatives: ['あげた', 'さしあげました', '作りました'],
    note: 'Giving/doing-for-others verb (〜てあげました).',
  },
  すぎました: {
    exact: ['すぎました'],
    alternatives: ['過ぎました', 'すぎた', 'すぎて', 'すぎる'],
    note: 'Excess pattern (〜すぎました / 〜すぎる).',
  },
  予約: {
    exact: ['予約'],
    alternatives: ['よやく'],
    note: 'Reservation noun (予約 / よやく).',
  },
  変更: {
    exact: ['変更'],
    alternatives: ['へんこう', '変えて', 'かえて', 'かえる'],
    note: 'Change/modify noun or verb (変更 / へんこう / 変える).',
  },
  届き: {
    exact: ['届き'],
    alternatives: ['とどき', '届いた', '届いて', 'とどいた', 'とどいて'],
    note: 'Arrival/delivery verb (届き / 届いて / とどく).',
  },
  交換: {
    exact: ['交換'],
    alternatives: ['こうかん', '取り替え', 'とりかえ'],
    note: 'Exchange noun (交換 / こうかん).',
  },
  違い: {
    exact: ['違い'],
    alternatives: ['ちがい', '異なる', 'どう違う'],
    note: 'Difference noun (違い / ちがい).',
  },
  いただけませんか: {
    exact: ['いただけませんか'],
    alternatives: ['いただけますか', 'もらえませんか', 'もらえますか', 'お願いします'],
    note: 'Polite request (〜いただけませんか / 〜いただけますか).',
  },
  遅れて: {
    exact: ['遅れて'],
    alternatives: ['おくれて', '遅れそう', 'おくれそう', '間に合わず', 'まにあわず'],
    note: 'Being late/delayed (遅れて / おくれて).',
  },
  までに: {
    exact: ['までに'],
    alternatives: ['までには', 'まで'],
    note: 'Deadline marker (〜までに).',
  },
  なら: {
    exact: [/(?:[\u4E00-\u9FAF\u30A0-\u30FF\u3040-\u309F])なら(?![ずいぶべ])/],
    note: 'Conditional topic marker (〜なら; masked against words like ならぶ / かならず).',
  },
  かもしれません: {
    exact: ['かもしれません'],
    alternatives: ['かもしれない', 'かも知れません', 'かも知れない'],
    note: 'Possibility pattern (〜かもしれません).',
  },
  より: {
    exact: [/(?:[\u4E00-\u9FAF\u30A0-\u30FF\u3040-\u309F])より(?![みそ])/],
    note: 'Comparison marker (〜より; masked against よりみち / たより).',
  },
  ほうが: {
    exact: ['ほうが'],
    alternatives: ['方が', 'ほうは'],
    note: 'Comparison choice marker (〜ほうが / 〜方が).',
  },
  ことにしています: {
    exact: ['ことにしています'],
    alternatives: ['ことにしている', 'ことにした', 'ことにしました'],
    note: 'Personal habit/rule (〜ことにしています).',
  },
  ことにしました: {
    exact: ['ことにしました'],
    alternatives: ['ことにした', 'ことにします', '決めました', 'きめました'],
    note: 'Decision pattern (〜ことにしました).',
  },
  ようにしています: {
    exact: ['ようにしています'],
    alternatives: ['ようにしている', 'ようにしよう', 'ようにしたい'],
    note: 'Effort/habit pattern (〜ようにしています).',
  },
  のに: {
    exact: [/(?:[\u4E00-\u9FAF\u30A0-\u30FF\u3040-\u309F])のに(?=[^\s□]|$)/],
    note: 'Contrastive conjunction (〜のに).',
  },
};

function testCandidate(haystack: string, candidate: string | RegExp): string | null {
  if (typeof candidate === 'string') {
    const normCand = normalizeForPhraseMatch(candidate);
    if (normCand && haystack.includes(normCand)) {
      return candidate;
    }
    return null;
  }
  const match = haystack.match(candidate);
  return match ? match[0] : null;
}

/**
 * Evaluates a single required keyword/expression deterministically against
 * normalized Japanese text, masking known false-positive substrings and
 * supporting documented kana/kanji/polite alternatives.
 */
export function matchWritingExpression(
  rawText: string,
  keyword: string
): ExpressionEvaluation {
  const normalized = normalizeForPhraseMatch(rawText);
  if (!normalized || !keyword) {
    return { keyword, present: false, matchKind: 'missing' };
  }

  const rule = EXPRESSION_RULES[keyword];
  const masked = FALSE_POSITIVE_WORDS[keyword]
    ? maskWords(normalized, FALSE_POSITIVE_WORDS[keyword])
    : normalized;

  if (rule) {
    if (rule.exact) {
      for (const candidate of rule.exact) {
        const hit = testCandidate(masked, candidate);
        if (hit) {
          return {
            keyword,
            present: true,
            matchKind: 'exact',
            matchedForm: hit,
            note: rule.note,
            requiresManualReview: Boolean(rule.ambiguousParticle),
          };
        }
      }
    }
    if (rule.alternatives) {
      for (const alt of rule.alternatives) {
        const hit = testCandidate(masked, alt);
        if (hit) {
          return {
            keyword,
            present: true,
            matchKind: 'alternative',
            matchedForm: hit,
            note: rule.note,
            requiresManualReview: Boolean(rule.ambiguousParticle),
          };
        }
      }
    }
    return {
      keyword,
      present: false,
      matchKind: 'missing',
      note: rule.note,
      requiresManualReview: Boolean(rule.ambiguousParticle),
    };
  }

  // Fallback for any future unmapped keyword: normalized exact match only
  const normKeyword = normalizeForPhraseMatch(keyword);
  const found = Boolean(normKeyword && masked.includes(normKeyword));
  return {
    keyword,
    present: found,
    matchKind: found ? 'exact' : 'missing',
    matchedForm: found ? keyword : undefined,
    requiresManualReview: keyword.length <= 1,
  };
}

export function getWritingMinJapaneseChars(kind: WritingPromptKind): number {
  return kind === 'message' ? 6 : 10;
}

/**
 * Full deterministic client-side evaluation for KOTO's Writing Studio.
 * Performs Unicode/whitespace/punctuation normalization, script/length checks,
 * boundary-aware target expression matching, and transparent educational feedback.
 *
 * Explicitly NOT an AI grader or full Japanese grammar checker.
 */
export function evaluateWritingResponse(
  rawText: unknown,
  prompt: Pick<WritingPrompt, 'kind' | 'requiredKeywords' | 'modelJapanese'>
): WritingEvaluationResult {
  const normalizedText = normalizeWritingInput(rawText);
  const nonWhitespaceLength = normalizedText.replace(/\s+/g, '').length;
  const matches = normalizedText.match(JAPANESE_SCRIPT_REGEX) ?? [];
  const japaneseCharCount = matches.length;
  const minJapaneseChars = getWritingMinJapaneseChars(prompt.kind);
  const totalCount = prompt.requiredKeywords.length;
  const hasAmbiguousCue = prompt.requiredKeywords.some(
    (kw) => Boolean(EXPRESSION_RULES[kw]?.ambiguousParticle) || kw.length <= 1
  );

  if (nonWhitespaceLength === 0) {
    return {
      status: 'empty',
      valid: false,
      normalizedText,
      japaneseCharCount,
      minJapaneseChars,
      nonWhitespaceLength,
      expressionResults: prompt.requiredKeywords.map((kw) => ({
        keyword: kw,
        present: false,
        matchKind: 'missing',
        note: EXPRESSION_RULES[kw]?.note,
        requiresManualReview: Boolean(EXPRESSION_RULES[kw]?.ambiguousParticle),
      })),
      matchedCount: 0,
      totalCount,
      exactModelMatch: false,
      hasAmbiguousCue,
      headline: 'No response yet',
      detail: 'Write a Japanese response before logging this entry.',
      reason: 'Write a Japanese response before logging this entry.',
    };
  }

  const expressionResults = prompt.requiredKeywords.map((kw) =>
    matchWritingExpression(normalizedText, kw)
  );
  const matchedCount = expressionResults.filter((r) => r.present).length;
  const usedAlternative = expressionResults.some((r) => r.matchKind === 'alternative');
  const strippedInput = stripWritingPunctuation(normalizedText);
  const strippedModel = stripWritingPunctuation(prompt.modelJapanese);
  const exactModelMatch =
    strippedInput.length > 0 && strippedModel.length > 0 && strippedInput === strippedModel;

  if (japaneseCharCount === 0 || !JAPANESE_CHAR_TEST.test(normalizedText)) {
    const reason =
      'Please write in Japanese script (Hiragana, Katakana, or Kanji) — Latin/ASCII text alone cannot be logged.';
    return {
      status: 'non_japanese',
      valid: false,
      normalizedText,
      japaneseCharCount,
      minJapaneseChars,
      nonWhitespaceLength,
      expressionResults,
      matchedCount,
      totalCount,
      exactModelMatch: false,
      hasAmbiguousCue,
      headline: 'Japanese script required',
      detail: reason,
      reason,
    };
  }

  if (japaneseCharCount < minJapaneseChars) {
    const reason = `Include at least ${minJapaneseChars} Japanese characters (${japaneseCharCount}/${minJapaneseChars} entered).`;
    return {
      status: 'too_short',
      valid: false,
      normalizedText,
      japaneseCharCount,
      minJapaneseChars,
      nonWhitespaceLength,
      expressionResults,
      matchedCount,
      totalCount,
      exactModelMatch: false,
      hasAmbiguousCue,
      headline: 'Response is too short',
      detail: reason,
      reason,
    };
  }

  if (japaneseCharCount / nonWhitespaceLength < 0.5) {
    const reason =
      'Most of your entry should be written in Japanese script (Hiragana, Katakana, or Kanji).';
    return {
      status: 'low_japanese_ratio',
      valid: false,
      normalizedText,
      japaneseCharCount,
      minJapaneseChars,
      nonWhitespaceLength,
      expressionResults,
      matchedCount,
      totalCount,
      exactModelMatch: false,
      hasAmbiguousCue,
      headline: 'Add more Japanese script',
      detail: reason,
      reason,
    };
  }

  const missingLabels = expressionResults
    .filter((r) => !r.present)
    .map((r) => r.keyword);
  const matchedLabels = expressionResults
    .filter((r) => r.present)
    .map((r) =>
      r.matchKind === 'alternative' && r.matchedForm && r.matchedForm !== r.keyword
        ? `${r.keyword} (via ${r.matchedForm})`
        : r.keyword
    );

  const caveat = hasAmbiguousCue
    ? ' Note: This prompt includes particle cues checked structurally; compare with the model for full grammar accuracy.'
    : ' Note: Deterministic check verifies script, length, and key expressions — not complete grammar or naturalness.';

  if (totalCount > 0 && matchedCount === totalCount) {
    const isAlt = usedAlternative && !exactModelMatch;
    return {
      status: isAlt ? 'alternative_match' : 'expected_present',
      valid: true,
      normalizedText,
      japaneseCharCount,
      minJapaneseChars,
      nonWhitespaceLength,
      expressionResults,
      matchedCount,
      totalCount,
      exactModelMatch,
      hasAmbiguousCue,
      headline: exactModelMatch
        ? 'Model expression matched'
        : isAlt
          ? 'Target expressions met (valid alternative form)'
          : 'Target expressions detected',
      detail: `Detected ${matchedCount}/${totalCount}: ${matchedLabels.join(', ')}.${caveat}`,
    };
  }

  if (matchedCount > 0) {
    return {
      status: 'partial_match',
      valid: true,
      normalizedText,
      japaneseCharCount,
      minJapaneseChars,
      nonWhitespaceLength,
      expressionResults,
      matchedCount,
      totalCount,
      exactModelMatch,
      hasAmbiguousCue,
      headline: `Partial target match (${matchedCount}/${totalCount})`,
      detail: `Found: ${matchedLabels.join(', ')}. Still missing: ${missingLabels.join(', ')}. You can still log this entry or revise it first.${caveat}`,
    };
  }

  return {
    status: 'missing_targets',
    valid: true,
    normalizedText,
    japaneseCharCount,
    minJapaneseChars,
    nonWhitespaceLength,
    expressionResults,
    matchedCount,
    totalCount,
    exactModelMatch,
    hasAmbiguousCue,
    headline: 'No target expressions detected',
    detail: `Script check passed (${japaneseCharCount} Japanese chars), though none of these target expressions were found: ${missingLabels.join(', ')}.${caveat}`,
  };
}

/** Convenience check used by diagnostics/tests to confirm kana presence. */
export function containsKana(text: string): boolean {
  return HIRAGANA_TEST.test(text);
}
