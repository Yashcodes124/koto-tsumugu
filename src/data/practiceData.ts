import type { PracticeQuestion } from '../types/adventure';
import type { VocabEntry } from '../types/curriculum';
import { ALL_VOCABULARY } from './vocabulary';
import { ALL_GRAMMAR } from './grammar';
import { ALL_KANJI } from './kanji';
import { orderOptionsDeterministically } from '../utils/optionOrder';

/**
 * Generates level-tagged practice drills from the modular Vocabulary, Grammar, Kanji,
 * and Sentence Construction curriculum banks across Foundation, N5, N4, and N3.
 */

function pickUniqueVocabDistractors(
  entry: VocabEntry,
  idx: number
): VocabEntry[] {
  const sameTrack = ALL_VOCABULARY.filter(
    (other) => other.id !== entry.id && other.track === entry.track
  );
  const crossTrack = ALL_VOCABULARY.filter(
    (other) => other.id !== entry.id && other.track !== entry.track
  );
  const candidates = [...sameTrack, ...crossTrack];
  const seenEnglish = new Set<string>([entry.english.trim().toLowerCase()]);
  const seenTopics = new Set<string>([entry.topic.trim().toLowerCase()]);
  const picked: VocabEntry[] = [];

  if (candidates.length === 0) return picked;

  // Use a stride that leaps across topic groups cleanly while remaining deterministic.
  const stride = Math.max(1, sameTrack.length >= 13 ? 13 : sameTrack.length >= 7 ? 7 : 3);
  const offset = (idx * stride) % candidates.length;

  // Pass 1: prefer same-track candidates from distinct topics (different from target & each other).
  for (let step = 0; step < candidates.length && picked.length < 3; step += 1) {
    const candidate = candidates[(offset + step * stride) % candidates.length];
    const normalizedEnglish = candidate.english.trim().toLowerCase();
    const normalizedTopic = candidate.topic.trim().toLowerCase();
    if (seenEnglish.has(normalizedEnglish) || seenTopics.has(normalizedTopic)) continue;
    seenEnglish.add(normalizedEnglish);
    seenTopics.add(normalizedTopic);
    picked.push(candidate);
  }

  // Pass 2: fallback for tiny tracks where fewer than 3 distinct other topics exist.
  for (let step = 0; step < candidates.length && picked.length < 3; step += 1) {
    const candidate = candidates[(offset + step) % candidates.length];
    const normalizedEnglish = candidate.english.trim().toLowerCase();
    if (seenEnglish.has(normalizedEnglish)) continue;
    seenEnglish.add(normalizedEnglish);
    picked.push(candidate);
  }

  return picked;
}

const VOCAB_PRACTICE_QUESTIONS: PracticeQuestion[] = ALL_VOCABULARY.map(
  (entry, idx) => {
    const distractors = pickUniqueVocabDistractors(entry, idx);

    // Rotate correct answer position cleanly across a/b/c/d
    const pos = idx % (distractors.length + 1);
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
  }
);

const GRAMMAR_PRACTICE_QUESTIONS: PracticeQuestion[] = ALL_GRAMMAR.flatMap(
  (entry) =>
    entry.practiceQuestions.map((q) => ({
      id: `prac-${q.id}`,
      category: 'grammar' as const,
      track: entry.track,
      prompt: q.prompt,
      japaneseCue: q.japaneseCue,
      romajiHint: `${entry.pattern} — ${entry.meaning}`,
      kind: 'choice' as const,
      options: orderOptionsDeterministically(q.options, q.id),
      correctOptionId: q.correctOptionId,
      explanation: `${q.explanation} Formation: ${entry.formation}`,
      xpReward: entry.track === 'N3' ? 25 : entry.track === 'N4' ? 20 : 15,
    }))
);

const KANJI_PRACTICE_QUESTIONS: PracticeQuestion[] = ALL_KANJI.map(
  (entry, idx) => {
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
  }
);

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
    explanation:
      'わたしは あたたかい おちゃを のみます follows standard SOV order cleanly.',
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
    explanation:
      'Use で to mark the library as the location where studying takes place.',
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
    explanation:
      'Time (あした) + means (電車で) + direction (京都へ) + verb (行きます).',
    xpReward: 20,
  },
  {
    id: 'prac-sent-n5-3',
    category: 'sentence',
    track: 'N5',
    prompt: 'Build the preference sentence: "I love Japanese food."',
    romajiHint: 'Person は → Target が → 大好きです',
    kind: 'sentence',
    wordTiles: ['私は', '日本の料理が', '大好きです', 'を'],
    correctSequence: ['私は', '日本の料理が', '大好きです'],
    explanation:
      'Preference adjectives like 好き and 大好き mark the liked thing with が, not を.',
    xpReward: 20,
  },
  {
    id: 'prac-sent-n5-4',
    category: 'sentence',
    track: 'N5',
    prompt: 'Build the polite negative request: "Please do not use your phone here."',
    romajiHint: 'Place で → Object を → Verb ないでください',
    kind: 'sentence',
    wordTiles: ['ここで', '携帯電話を', '使わないで', 'ください', '使って'],
    correctSequence: ['ここで', '携帯電話を', '使わないで', 'ください'],
    explanation:
      'Attach でください to the plain negative ない-form (使わないでください).',
    xpReward: 20,
  },
  {
    id: 'prac-sent-n5-5',
    category: 'sentence',
    track: 'N5',
    prompt: 'Build the location sentence: "There is a post office next to the bank."',
    romajiHint: 'Landmark の隣に → Thing が → あります',
    kind: 'sentence',
    wordTiles: ['銀行の', '隣に', '郵便局が', 'あります', 'います'],
    correctSequence: ['銀行の', '隣に', '郵便局が', 'あります'],
    explanation:
      'Buildings are inanimate, so pair 銀行の隣に with 郵便局があります.',
    xpReward: 20,
  },
  {
    id: 'prac-sent-n5-6',
    category: 'sentence',
    track: 'N5',
    prompt: 'Build the reason sentence: "Because it is cold today, I will drink hot coffee."',
    romajiHint: '今日は寒いですから → 熱いコーヒーを → 飲みます',
    kind: 'sentence',
    wordTiles: ['今日は寒いですから、', '熱いコーヒーを', '飲みます', 'より'],
    correctSequence: ['今日は寒いですから、', '熱いコーヒーを', '飲みます'],
    explanation:
      'Clause + から expresses the reason ("because") before the resulting action.',
    xpReward: 20,
  },
  {
    id: 'prac-sent-n5-7',
    category: 'sentence',
    track: 'N5',
    prompt: 'Build the comparison sentence: "Summer is hotter than spring."',
    romajiHint: 'Subject は → Baseline より → Adjective です',
    kind: 'sentence',
    wordTiles: ['夏は', '春より', '暑いです', 'から'],
    correctSequence: ['夏は', '春より', '暑いです'],
    explanation:
      'A は B より [Adj] です states that A is more [Adj] than B.',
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
    prompt:
      'Build the conditional sentence: "When you arrive at the station, please contact me."',
    romajiHint: 'Station に → 着いたら → 連絡してください',
    kind: 'sentence',
    wordTiles: ['駅に', '着いたら', '連絡して', 'ください', '着くと'],
    correctSequence: ['駅に', '着いたら', '連絡して', 'ください'],
    explanation:
      'Use 着いたら (not 着くと) before a request like 連絡してください.',
    xpReward: 25,
  },
  {
    id: 'prac-sent-n3-1',
    category: 'sentence',
    track: 'N3',
    prompt:
      'Build the N3 reasoning sentence: "Thanks to daily effort, I became able to speak."',
    romajiHint: '毎日の努力の → おかげで → 話せる → ようになった',
    kind: 'sentence',
    wordTiles: ['毎日の努力の', 'おかげで', '話せる', 'ようになった', 'せいで'],
    correctSequence: ['毎日の努力の', 'おかげで', '話せる', 'ようになった'],
    explanation:
      'おかげで credits a positive cause, paired with 話せるようになった (came to be able to speak).',
    xpReward: 30,
  },
  {
    id: 'prac-sent-n3-2',
    category: 'sentence',
    track: 'N3',
    prompt:
      'Build the N3 contrast sentence: "In spite of the rain, many people participated."',
    romajiHint: '雨 → にもかかわらず → 多くの人が → 参加した',
    kind: 'sentence',
    wordTiles: ['雨', 'にもかかわらず', '多くの人が', '参加した', 'おかげで'],
    correctSequence: ['雨', 'にもかかわらず', '多くの人が', '参加した'],
    explanation:
      'Noun + にもかかわらず expresses "in spite of ~" without adding だ.',
    xpReward: 30,
  },
];

export const PRACTICE_QUESTIONS: PracticeQuestion[] = [
  ...VOCAB_PRACTICE_QUESTIONS,
  ...GRAMMAR_PRACTICE_QUESTIONS,
  ...KANJI_PRACTICE_QUESTIONS,
  ...SENTENCE_PRACTICE_QUESTIONS,
];
