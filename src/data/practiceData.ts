import type { PracticeQuestion } from '../types/adventure';
import { ALL_VOCABULARY } from './vocabulary';
import { ALL_GRAMMAR } from './grammar';
import { ALL_KANJI } from './kanji';

/**
 * Generates level-tagged practice drills from the modular Vocabulary, Grammar, Kanji,
 * and Sentence Construction curriculum banks across Foundation, N5, N4, and N3.
 */

const VOCAB_PRACTICE_QUESTIONS: PracticeQuestion[] = ALL_VOCABULARY.slice(0, 20).map((entry, idx) => {
  const sameTrack = ALL_VOCABULARY.filter(
    (other) => other.id !== entry.id && other.track === entry.track,
  );
  const pool = sameTrack.length >= 3 ? sameTrack : ALL_VOCABULARY.filter((o) => o.id !== entry.id);
  const distractors = [
    pool[(idx * 3 + 1) % pool.length],
    pool[(idx * 3 + 2) % pool.length],
    pool[(idx * 3 + 3) % pool.length],
  ];

  // Rotate correct answer position cleanly across a/b/c/d
  const pos = idx % 4;
  const rawChoices = [...distractors];
  rawChoices.splice(pos, 0, entry);
  const optionIds = ['a', 'b', 'c', 'd'];

  return {
    id: `prac-voc-${entry.id}`,
    category: 'vocabulary',
    track: entry.track,
    prompt: `What is the meaning of 「${entry.japanese}」?`,
    japaneseCue: entry.japanese,
    romajiHint: `${entry.reading} · ${entry.romaji}`,
    audioText: entry.audioText,
    kind: 'choice',
    options: rawChoices.map((choice, cIdx) => ({
      id: optionIds[cIdx],
      label: choice.english,
      sublabel: choice.topic,
    })),
    correctOptionId: optionIds[pos],
    explanation: `${entry.japanese} (${entry.reading} / ${entry.romaji}) means "${entry.english}". Example: ${entry.exampleSentence} (${entry.exampleEnglish})`,
    xpReward: entry.track === 'N3' ? 25 : entry.track === 'N4' ? 20 : 15,
  };
});

const GRAMMAR_PRACTICE_QUESTIONS: PracticeQuestion[] = ALL_GRAMMAR.flatMap((entry) =>
  entry.practiceQuestions.map((q) => ({
    id: `prac-${q.id}`,
    category: 'grammar' as const,
    track: entry.track,
    prompt: q.prompt,
    japaneseCue: q.japaneseCue,
    romajiHint: `${entry.pattern} — ${entry.meaning}`,
    kind: 'choice' as const,
    options: q.options,
    correctOptionId: q.correctOptionId,
    explanation: `${q.explanation} Formation: ${entry.formation}`,
    xpReward: entry.track === 'N3' ? 25 : entry.track === 'N4' ? 20 : 15,
  })),
);

const KANJI_PRACTICE_QUESTIONS: PracticeQuestion[] = ALL_KANJI.map((entry, idx) => {
  const pool = ALL_KANJI.filter((o) => o.id !== entry.id);
  const distractors = [
    pool[(idx * 5 + 1) % pool.length],
    pool[(idx * 5 + 2) % pool.length],
    pool[(idx * 5 + 3) % pool.length],
  ];
  const pos = (idx + 1) % 4;
  const rawChoices = [...distractors];
  rawChoices.splice(pos, 0, entry);
  const optionIds = ['a', 'b', 'c', 'd'];

  return {
    id: `prac-${entry.id}`,
    category: 'kanji',
    track: entry.track,
    prompt: `Identify the meaning and primary readings of this ${entry.track} Kanji:`,
    japaneseCue: entry.character,
    kanjiMeta: {
      character: entry.character,
      onyomi: entry.onyomi.join('・') || '—',
      kunyomi: entry.kunyomi.join('・') || '—',
      meaning: entry.meaning,
      radicalHint: `${entry.strokes} strokes · ${entry.radicalHint}`,
    },
    audioText: entry.audioText,
    kind: 'choice',
    options: rawChoices.map((choice, cIdx) => ({
      id: optionIds[cIdx],
      label: choice.meaning,
      sublabel: choice.compounds[0]
        ? `${choice.compounds[0].word} (${choice.compounds[0].reading})`
        : choice.onyomi[0],
    })),
    correctOptionId: optionIds[pos],
    explanation: `${entry.character} (${entry.strokes} strokes) means "${entry.meaning}". Key compound: ${entry.compounds[0]?.word} (${entry.compounds[0]?.reading} — ${entry.compounds[0]?.meaning}).`,
    xpReward: entry.track === 'N3' ? 25 : 20,
  };
});

const SENTENCE_PRACTICE_QUESTIONS: PracticeQuestion[] = [
  {
    id: 'prac-sent-f1',
    category: 'sentence',
    track: 'Foundation',
    prompt: 'Build the polite sentence: "I drink warm green tea."',
    romajiHint: 'Topic は → Object を → Verb',
    kind: 'sentence',
    wordTiles: ['わたしは', 'あたたかい', 'おちゃを', 'のみます', 'えきで'],
    correctSequence: ['わたしは', 'あたたかい', 'おちゃを', 'のみます'],
    explanation: 'わたしは あたたかい おちゃを のみます follows standard SOV order cleanly.',
    xpReward: 20,
  },
  {
    id: 'prac-sent-n5-1',
    category: 'sentence',
    track: 'N5',
    prompt: 'Build the sentence: "I study Japanese at the library."',
    romajiHint: 'Place で → Object を → Verb',
    kind: 'sentence',
    wordTiles: ['図書館で', '日本語を', '勉強します', '電車は'],
    correctSequence: ['図書館で', '日本語を', '勉強します'],
    explanation: 'Use で to mark the library as the location where studying takes place.',
    xpReward: 20,
  },
  {
    id: 'prac-sent-n5-2',
    category: 'sentence',
    track: 'N5',
    prompt: 'Build the sentence: "Tomorrow I will go to Kyoto by train."',
    romajiHint: 'Time → Means で → Destination へ → Verb',
    kind: 'sentence',
    wordTiles: ['あした', '電車で', '京都へ', '行きます', '食べます'],
    correctSequence: ['あした', '電車で', '京都へ', '行きます'],
    explanation: 'Time (あした) + means (電車で) + direction (京都へ) + verb (行きます).',
    xpReward: 20,
  },
  {
    id: 'prac-sent-n4-1',
    category: 'sentence',
    track: 'N4',
    prompt: 'Build the polite permission question: "May I take photos here?"',
    romajiHint: 'Place で → Object を → て-form + もいいですか',
    kind: 'sentence',
    wordTiles: ['ここで', '写真を', '撮っても', 'いいですか', 'いけません'],
    correctSequence: ['ここで', '写真を', '撮っても', 'いいですか'],
    explanation: 'ここで 写真を 撮っても いいですか asks politely for permission.',
    xpReward: 25,
  },
  {
    id: 'prac-sent-n4-2',
    category: 'sentence',
    track: 'N4',
    prompt: 'Build the conditional sentence: "When you arrive at the station, please contact me."',
    romajiHint: 'Station に → 着いたら → 連絡してください',
    kind: 'sentence',
    wordTiles: ['駅に', '着いたら', '連絡して', 'ください', '着くと'],
    correctSequence: ['駅に', '着いたら', '連絡して', 'ください'],
    explanation: 'Use 着いたら (not 着くと) before a request like 連絡してください.',
    xpReward: 25,
  },
  {
    id: 'prac-sent-n3-1',
    category: 'sentence',
    track: 'N3',
    prompt: 'Build the N3 reasoning sentence: "Thanks to daily effort, I became able to speak."',
    romajiHint: '毎日の努力の → おかげで → 話せる → ようになった',
    kind: 'sentence',
    wordTiles: ['毎日の努力の', 'おかげで', '話せる', 'ようになった', 'せいで'],
    correctSequence: ['毎日の努力の', 'おかげで', '話せる', 'ようになった'],
    explanation: 'おかげで credits a positive cause, paired with 話せるようになった (came to be able to speak).',
    xpReward: 30,
  },
  {
    id: 'prac-sent-n3-2',
    category: 'sentence',
    track: 'N3',
    prompt: 'Build the N3 contrast sentence: "In spite of the rain, many people participated."',
    romajiHint: '雨 → にもかかわらず → 多くの人が → 参加した',
    kind: 'sentence',
    wordTiles: ['雨', 'にもかかわらず', '多くの人が', '参加した', 'おかげで'],
    correctSequence: ['雨', 'にもかかわらず', '多くの人が', '参加した'],
    explanation: 'Noun + にもかかわらず expresses "in spite of ~" without adding だ.',
    xpReward: 30,
  },
];

export const PRACTICE_QUESTIONS: PracticeQuestion[] = [
  ...VOCAB_PRACTICE_QUESTIONS,
  ...GRAMMAR_PRACTICE_QUESTIONS,
  ...KANJI_PRACTICE_QUESTIONS,
  ...SENTENCE_PRACTICE_QUESTIONS,
];
