import type { KanaChar, KanaConfusingPair, KanaScript } from '../../types/curriculum';
import { HIRAGANA_BASIC, HIRAGANA_DAKUTEN, HIRAGANA_YOON } from './hiragana';
import {
  KATAKANA_BASIC,
  KATAKANA_DAKUTEN,
  KATAKANA_FOREIGN_COMBOS,
  KATAKANA_YOON,
} from './katakana';

export const KANA_CONFUSING_PAIRS: KanaConfusingPair[] = [
  // Hiragana look-alikes
  {
    id: 'conf-hira-nu-me',
    script: 'hiragana',
    chars: ['ぬ', 'め'],
    romaji: ['nu', 'me'],
    differenceTip: 'ぬ (nu) ends with a little loop tail like ramen noodles; め (me) finishes smoothly with NO loop.',
    examplePair: 'いぬ (dog) vs め (eye)',
  },
  {
    id: 'conf-hira-wa-re-ne',
    script: 'hiragana',
    chars: ['わ', 'れ', 'ね'],
    romaji: ['wa', 're', 'ne'],
    differenceTip: 'All share a straight vertical post on the left: わ curves gently inward, れ kicks outward, and ね curls into a loop tail.',
    examplePair: 'わたし (I) · れきし (history) · ねこ (cat)',
  },
  {
    id: 'conf-hira-ru-ro',
    script: 'hiragana',
    chars: ['る', 'ろ'],
    romaji: ['ru', 'ro'],
    differenceTip: 'る (ru) holds a closed ruby loop at the bottom; ろ (ro) is an open road with no loop.',
    examplePair: 'はる (spring) vs しろ (white)',
  },
  {
    id: 'conf-hira-sa-ki',
    script: 'hiragana',
    chars: ['さ', 'き'],
    romaji: ['sa', 'ki'],
    differenceTip: 'さ (sa) has ONE top crossbar; き (ki) has TWO parallel crossbars like teeth on a key.',
    examplePair: 'さくら (sakura) vs き (tree)',
  },
  {
    id: 'conf-hira-ha-ho-ma',
    script: 'hiragana',
    chars: ['は', 'ほ', 'ま'],
    romaji: ['ha', 'ho', 'ma'],
    differenceTip: 'は has a left post + 1 bar, ほ has a left post + 2 bars (capped at the top), and ま has NO left post + 2 bars poking above.',
    examplePair: 'はな (flower) · ほん (book) · まち (town)',
  },
  {
    id: 'conf-hira-a-o',
    script: 'hiragana',
    chars: ['あ', 'お'],
    romaji: ['a', 'o'],
    differenceTip: 'あ has a crossing curved spine and no floating dot; お has a straighter spine and a floating dot on the upper right.',
    examplePair: 'あさ (morning) vs おちゃ (tea)',
  },

  // Katakana look-alikes
  {
    id: 'conf-kata-shi-tsu',
    script: 'katakana',
    chars: ['シ', 'ツ'],
    romaji: ['shi', 'tsu'],
    differenceTip: 'シ (shi) stacks its two ticks vertically and sweeps UP-right; ツ (tsu) aligns its two ticks horizontally across the top and sweeps DOWN-left.',
    examplePair: 'シャツ (shirt) vs ツアー (tour)',
  },
  {
    id: 'conf-kata-so-n',
    script: 'katakana',
    chars: ['ソ', 'ン'],
    romaji: ['so', 'n'],
    differenceTip: 'ソ (so) starts high with a more vertical tick and sweeps DOWN-left; ン (n) uses a flatter tick and sweeps UP-right.',
    examplePair: 'ソフト (soft) vs パン (bread)',
  },
  {
    id: 'conf-kata-ku-ta-ke',
    script: 'katakana',
    chars: ['ク', 'タ', 'ケ'],
    romaji: ['ku', 'ta', 'ke'],
    differenceTip: 'ク is clean and hollow; タ adds a short diagonal stroke inside; ケ opens upward like a K.',
    examplePair: 'クラス (class) · タクシー (taxi) · ケーキ (cake)',
  },
  {
    id: 'conf-kata-u-wa-fu',
    script: 'katakana',
    chars: ['ウ', 'ワ', 'フ'],
    romaji: ['u', 'wa', 'fu'],
    differenceTip: 'フ has only the top hook; ワ adds a left wall; ウ adds both a left wall and a top center spike.',
    examplePair: 'ウイルス · ワイン · フルーツ',
  },
  {
    id: 'conf-kata-nu-su-me',
    script: 'katakana',
    chars: ['ヌ', 'ス', 'メ'],
    romaji: ['nu', 'su', 'me'],
    differenceTip: 'メ is simply a clean X with no top bar; ヌ has a top bar + crossing stroke; ス has a top bar + a leg kicking out below without crossing.',
    examplePair: 'ヌードル · スーパー · メニュー',
  },
  {
    id: 'conf-kata-ko-yu-yo',
    script: 'katakana',
    chars: ['コ', 'ユ', 'ヨ'],
    romaji: ['ko', 'yu', 'yo'],
    differenceTip: 'コ closes cleanly at the bottom right; ユ extends its bottom bar wider than the top; ヨ adds a middle bar like a backwards E.',
    examplePair: 'コーヒー · ユニフォーム · ヨーグルト',
  },
];

export type KanaDrillMode =
  | 'recognition'
  | 'char_to_sound'
  | 'sound_to_char'
  | 'timed_recall';

export interface KanaDrillQuestion {
  id: string;
  target: KanaChar;
  mode: KanaDrillMode;
  prompt: string;
  cueText?: string;
  audioText?: string;
  options: { id: string; label: string; sublabel?: string }[];
  correctOptionId: string;
  explanation: string;
}

export function getKanaPool(
  script: KanaScript,
  subset: 'basic' | 'dakuten' | 'yoon' | 'foreign' | 'all',
): KanaChar[] {
  if (script === 'hiragana') {
    if (subset === 'basic') return HIRAGANA_BASIC;
    if (subset === 'dakuten') return HIRAGANA_DAKUTEN;
    if (subset === 'yoon') return HIRAGANA_YOON;
    return [...HIRAGANA_BASIC, ...HIRAGANA_DAKUTEN, ...HIRAGANA_YOON];
  }
  if (subset === 'basic') return KATAKANA_BASIC;
  if (subset === 'dakuten') return KATAKANA_DAKUTEN;
  if (subset === 'yoon') return KATAKANA_YOON;
  if (subset === 'foreign') return KATAKANA_FOREIGN_COMBOS;
  return [
    ...KATAKANA_BASIC,
    ...KATAKANA_DAKUTEN,
    ...KATAKANA_YOON,
    ...KATAKANA_FOREIGN_COMBOS,
  ];
}

/** Deterministic seeded Fisher-Yates shuffle so tests and drills stay predictable and clean */
function deterministicOrder<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed || 1) * 9301 + 49297;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function buildKanaDrillQuestions(
  script: KanaScript,
  subset: 'basic' | 'dakuten' | 'yoon' | 'foreign' | 'all',
  mode: KanaDrillMode,
  count = 10,
  seed = 17,
): KanaDrillQuestion[] {
  const pool = getKanaPool(script, subset);
  const shuffled = deterministicOrder(pool, seed);
  const targets = shuffled.slice(0, Math.min(count, shuffled.length));

  return targets.map((target, idx) => {
    const distractors = deterministicOrder(
      pool.filter((item) => item.id !== target.id && item.romaji !== target.romaji),
      seed + idx * 31 + 7,
    ).slice(0, 3);

    const choices = deterministicOrder([target, ...distractors], seed + idx * 13 + 3);
    const isSoundToChar = mode === 'sound_to_char';
    const isCharToSound = mode === 'char_to_sound';

    return {
      id: `drill-${script}-${mode}-${target.id}-${idx}`,
      target,
      mode,
      prompt:
        mode === 'sound_to_char'
          ? 'Listen to the pronunciation and choose the matching character.'
          : mode === 'char_to_sound'
            ? 'Match this character to its exact pronunciation (romaji).'
            : mode === 'timed_recall'
              ? 'Fast recall! Select the correct reading before time runs out.'
              : 'Which reading matches this character?',
      cueText: isSoundToChar ? undefined : target.char,
      audioText: isSoundToChar || isCharToSound ? target.audioText : undefined,
      options: choices.map((c) => ({
        id: c.id,
        label: isSoundToChar ? c.char : c.romaji,
        sublabel: isSoundToChar ? undefined : `${c.exampleWord.japanese} (${c.exampleWord.english})`,
      })),
      correctOptionId: target.id,
      explanation: `${target.char} is read "${target.romaji}" — as in ${target.exampleWord.japanese} (${target.exampleWord.romaji}, "${target.exampleWord.english}").`,
    };
  });
}
