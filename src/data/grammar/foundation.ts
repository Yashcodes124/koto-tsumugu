import type { GrammarEntry } from '../../types/curriculum';

export const FOUNDATION_GRAMMAR: GrammarEntry[] = [
  {
    id: 'gram-f-wa-desu',
    track: 'Foundation',
    pattern: 'A は B です',
    meaning: 'A is B (polite statement)',
    formation: '[Noun A] + は (wa) + [Noun/Adjective B] + です',
    explanation:
      'Sets A as the topic of the sentence and politely states B about it. Remember that the topic particle is written は (ha) but always pronounced "wa".',
    examples: [
      { japanese: 'わたしはがくせいです。', romaji: 'Watashi wa gakusei desu.', english: 'I am a student.' },
      { japanese: 'これはおいしいです。', romaji: 'Kore wa oishii desu.', english: 'This is delicious.' },
    ],
    commonMistakes: [
      'Writing わ instead of は for the topic particle.',
      'Placing です at the beginning instead of the very end of the sentence.',
    ],
    practiceQuestions: [
      {
        id: 'gp-f-wa-1',
        prompt: 'Complete the polite self-introduction: "I am Mochi."',
        japaneseCue: 'わたし [ ？ ] もちです。',
        options: [
          { id: 'a', label: 'は', sublabel: 'topic marker (wa)' },
          { id: 'b', label: 'を', sublabel: 'object marker' },
          { id: 'c', label: 'に', sublabel: 'destination/time' },
          { id: 'd', label: 'の', sublabel: 'possessive' },
        ],
        correctOptionId: 'a',
        explanation: 'は marks わたし (I) as the topic of the sentence.',
      },
    ],
  },
  {
    id: 'gram-f-ka',
    track: 'Foundation',
    pattern: '〜ですか',
    meaning: 'Is it ~? (polite question)',
    formation: '[Polite Statement] + か',
    explanation:
      'Adding か at the end of a polite sentence turns it into a clear question—no word-order inversion needed!',
    examples: [
      { japanese: 'これはおちゃですか。', romaji: 'Kore wa ocha desu ka.', english: 'Is this green tea?' },
      { japanese: 'えきはどこですか。', romaji: 'Eki wa doko desu ka.', english: 'Where is the train station?' },
    ],
    commonMistakes: [
      'Changing word order like English ("Desu kore ocha?") instead of simply adding か at the end.',
    ],
    practiceQuestions: [
      {
        id: 'gp-f-ka-1',
        prompt: 'How do you politely ask "Is that a book?"',
        japaneseCue: 'それはほんです [ ？ ]',
        options: [
          { id: 'a', label: 'か', sublabel: 'question marker' },
          { id: 'b', label: 'よ', sublabel: 'emphasis' },
          { id: 'c', label: 'も', sublabel: 'also' },
          { id: 'd', label: 'ね', sublabel: 'confirmation' },
        ],
        correctOptionId: 'a',
        explanation: 'か turns a polite statement into a question.',
      },
    ],
  },
  {
    id: 'gram-f-no',
    track: 'Foundation',
    pattern: 'A の B',
    meaning: 'A’s B / B of A',
    formation: '[Noun A] + の + [Noun B]',
    explanation:
      'Connects two nouns so that A modifies, owns, or describes B. Think of it as moving from broad/owner (left) to specific item (right).',
    examples: [
      { japanese: 'わたしのかばんです。', romaji: 'Watashi no kaban desu.', english: 'It is my bag.' },
      { japanese: 'にほんごのほん', romaji: 'Nihongo no hon', english: 'a Japanese-language book' },
    ],
    commonMistakes: [
      'Reversing the order ("hon no Nihongo" instead of "Nihongo no hon").',
    ],
    practiceQuestions: [
      {
        id: 'gp-f-no-1',
        prompt: 'Choose the particle for "Hana’s umbrella":',
        japaneseCue: 'はなさん [ ？ ] かさ',
        options: [
          { id: 'a', label: 'の', sublabel: 'possessive / noun link' },
          { id: 'b', label: 'で', sublabel: 'location / means' },
          { id: 'c', label: 'へ', sublabel: 'direction' },
          { id: 'd', label: 'を', sublabel: 'direct object' },
        ],
        correctOptionId: 'a',
        explanation: 'の links owner (はなさん) to possessed noun (かさ).',
      },
    ],
  },
  {
    id: 'gram-f-kore-sore-are',
    track: 'Foundation',
    pattern: 'これ・それ・あれ',
    meaning: 'this / that (near you) / that (over there)',
    formation: 'これ (near speaker) / それ (near listener) / あれ (far from both)',
    explanation:
      'Japanese demonstratives divide space into three clear zones: ko- (near me), so- (near you), and a- (far from both of us).',
    examples: [
      { japanese: 'これはラーメンです。', romaji: 'Kore wa rāmen desu.', english: 'This (by me) is ramen.' },
      { japanese: 'あれはふじさんです。', romaji: 'Are wa Fujisan desu.', english: 'That over there is Mount Fuji.' },
    ],
    commonMistakes: [
      'Placing これ directly before a noun ("kore hon") — use この before a noun ("このほん").',
    ],
    practiceQuestions: [
      {
        id: 'gp-f-ko-1',
        prompt: 'Point to Mount Fuji far in the distance:',
        japaneseCue: '[ ？ ] はふじさんです。',
        options: [
          { id: 'a', label: 'あれ', sublabel: 'far from both' },
          { id: 'b', label: 'これ', sublabel: 'near speaker' },
          { id: 'c', label: 'それ', sublabel: 'near listener' },
          { id: 'd', label: 'どれ', sublabel: 'which one' },
        ],
        correctOptionId: 'a',
        explanation: 'あれ refers to something far away from both speaker and listener.',
      },
    ],
  },
  {
    id: 'gram-f-masu',
    track: 'Foundation',
    pattern: '〜ます / 〜ません',
    meaning: 'Polite verb present/future affirmative & negative',
    formation: '[Verb stem] + ます (do/will do) / ません (do not/will not)',
    explanation:
      'The polite -masu form works for both habitual actions ("I drink tea") and future intentions ("I will go tomorrow").',
    examples: [
      { japanese: 'まいにちおちゃをのみます。', romaji: 'Mainichi ocha o nomimasu.', english: 'I drink green tea every day.' },
      { japanese: 'コーヒーはのみません。', romaji: 'Kōhī wa nomimasen.', english: 'I do not drink coffee.' },
    ],
    commonMistakes: [
      'Using です after a -masu verb ("tabemasu desu" is ungrammatical).',
    ],
    practiceQuestions: [
      {
        id: 'gp-f-masu-1',
        prompt: 'Say politely "I do not eat meat."',
        japaneseCue: 'にくは [ ？ ]。',
        options: [
          { id: 'a', label: 'たべません', sublabel: 'polite negative' },
          { id: 'b', label: 'たべますです', sublabel: 'ungrammatical' },
          { id: 'c', label: 'たべました', sublabel: 'past affirmative' },
          { id: 'd', label: 'たべますか', sublabel: 'question' },
        ],
        correctOptionId: 'a',
        explanation: 'Change ます to ません for polite non-past negative.',
      },
    ],
  },
];
