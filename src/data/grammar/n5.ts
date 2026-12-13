import type { GrammarEntry } from '../../types/curriculum';

export const N5_GRAMMAR: GrammarEntry[] = [
  {
    id: 'gram-n5-particles-de-ni',
    track: 'N5',
    pattern: 'で vs に (Location)',
    meaning: 'Action location (で) vs Existence/Destination (に)',
    formation: '[Place] で [Action Verb]  /  [Place] に います・あります・行きます',
    explanation:
      'Use で when an active event happens at a place (studying, eating, buying). Use に for static existence (あります / います) or destination points.',
    examples: [
      { japanese: '図書館で日本語を勉強します。', romaji: 'Toshokan de Nihongo o benkyō shimasu.', english: 'I study Japanese at the library.' },
      { japanese: '駅のとなりに銀行があります。', romaji: 'Eki no tonari ni ginkō ga arimasu.', english: 'There is a bank next to the station.' },
    ],
    commonMistakes: [
      'Using に with active verbs like 食べます ("resutoran ni tabemasu" should be レストランで食べます).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-deni-1',
        prompt: 'Choose the particle for "I eat lunch at the café."',
        japaneseCue: 'カフェ [ ？ ] ひるごはんを食べます。',
        options: [
          { id: 'a', label: 'で', sublabel: 'location of action' },
          { id: 'b', label: 'に', sublabel: 'static existence' },
          { id: 'c', label: 'を', sublabel: 'direct object' },
          { id: 'd', label: 'の', sublabel: 'possessive' },
        ],
        correctOptionId: 'a',
        explanation: 'Eating is an active event occurring at a place, so use で.',
      },
    ],
  },
  {
    id: 'gram-n5-imasu-arimasu',
    track: 'N5',
    pattern: '〜が あります / います',
    meaning: 'There is / exists (inanimate vs animate)',
    formation: '[Place] に [Thing] が あります  /  [Person/Animal] が います',
    explanation:
      'Use あります for non-living things, plants, and events; use います for living creatures that move on their own (people and animals).',
    examples: [
      { japanese: 'つくえの上に本があります。', romaji: 'Tsukue no ue ni hon ga arimasu.', english: 'There is a book on the desk.' },
      { japanese: '公園にねこがいます。', romaji: 'Kōen ni neko ga imasu.', english: 'There is a cat in the park.' },
    ],
    commonMistakes: [
      'Using あります for pets or family members ("neko ga arimasu" sounds unnatural; use います).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-ima-1',
        prompt: 'Select the right verb: "There is a dog in the yard."',
        japaneseCue: 'にわに いぬが [ ？ ]。',
        options: [
          { id: 'a', label: 'います', sublabel: 'living beings' },
          { id: 'b', label: 'あります', sublabel: 'inanimate objects' },
          { id: 'c', label: 'します', sublabel: 'to do' },
          { id: 'd', label: 'いきます', sublabel: 'to go' },
        ],
        correctOptionId: 'a',
        explanation: 'Dogs are animate living beings, so Japanese uses います.',
      },
    ],
  },
  {
    id: 'gram-n5-adj-conj',
    track: 'N5',
    pattern: 'い-Adjective & な-Adjective Past / Negative',
    meaning: 'Polite past & negative conjugation for adjectives',
    formation: 'い-adj: drop い → くない / かった  |  な-adj: じゃない / でした',
    explanation:
      'い-adjectives conjugate directly inside the adjective itself (おいしくない, おいしかった), whereas な-adjectives behave like nouns and conjugate です.',
    examples: [
      { japanese: 'きのうはさむくなかったです。', romaji: 'Kinō wa samukunakatta desu.', english: 'Yesterday was not cold.' },
      { japanese: 'この町は静かでした。', romaji: 'Kono machi wa shizuka deshita.', english: 'This town was quiet.' },
    ],
    commonMistakes: [
      'Treating きれい (pretty) or ゆうめい (famous) as い-adjectives—both are な-adjectives!',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-adj-1',
        prompt: 'Choose the correct past tense of "was busy" (忙しい):',
        japaneseCue: '先週はとても [ ？ ] です。',
        options: [
          { id: 'a', label: '忙しかった', sublabel: 'drop い + かった' },
          { id: 'b', label: '忙しいでした', sublabel: 'incorrect form' },
          { id: 'c', label: '忙しくない', sublabel: 'present negative' },
          { id: 'd', label: '忙しでした', sublabel: 'missing かった' },
        ],
        correctOptionId: 'a',
        explanation: 'For い-adjectives, replace the final い with かった before です.',
      },
    ],
  },
  {
    id: 'gram-n5-te-kudasai',
    track: 'N5',
    pattern: '〜てください',
    meaning: 'Please do ~ (polite request)',
    formation: '[Verb て-form] + ください',
    explanation:
      'Turns any verb into a warm, polite request. Mastering the て-form unlocks requests, ongoing actions (〜ている), and sequential actions.',
    examples: [
      { japanese: 'ゆっくり話してください。', romaji: 'Yukkuri hanashite kudasai.', english: 'Please speak slowly.' },
      { japanese: 'ここに名前を書いてください。', romaji: 'Koko ni namae o kaite kudasai.', english: 'Please write your name here.' },
    ],
    commonMistakes: [
      'Attaching ください directly to the -masu form ("hanashimasu kudasai").',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-te-1',
        prompt: 'Politely ask someone to "wait a moment" (待つ → 待って):',
        japaneseCue: 'ちょっと [ ？ ]。',
        options: [
          { id: 'a', label: '待ってください', sublabel: 'て-form + ください' },
          { id: 'b', label: '待ちますください', sublabel: 'incorrect' },
          { id: 'c', label: '待ったください', sublabel: 'past form' },
          { id: 'd', label: '待つください', sublabel: 'dictionary form' },
        ],
        correctOptionId: 'a',
        explanation: '待つ conjugates to 待って before ください.',
      },
    ],
  },
  {
    id: 'gram-n5-te-iru',
    track: 'N5',
    pattern: '〜ています',
    meaning: 'Ongoing action (-ing) or resulting state',
    formation: '[Verb て-form] + います',
    explanation:
      'Describes actions happening right now (食べています = is eating) as well as ongoing life states (住んでいます = lives in, 知っています = knows).',
    examples: [
      { japanese: '今、音楽を聞いています。', romaji: 'Ima, ongaku o kiite imasu.', english: 'I am listening to music right now.' },
      { japanese: '京都に住んでいます。', romaji: 'Kyōto ni sunde imasu.', english: 'I live in Kyoto.' },
    ],
    commonMistakes: [
      'Using simple present 住みます when stating where you currently live (use 住んでいます).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-teiru-1',
        prompt: 'Say "It is raining right now."',
        japaneseCue: '今、雨が [ ？ ]。',
        options: [
          { id: 'a', label: '降っています', sublabel: 'ongoing action' },
          { id: 'b', label: '降りました', sublabel: 'completed past' },
          { id: 'c', label: '降りましょう', sublabel: 'let’s rain' },
          { id: 'd', label: '降らないで', sublabel: 'please do not' },
        ],
        correctOptionId: 'a',
        explanation: '降る (to fall) → 降っています expresses rain currently falling.',
      },
    ],
  },
  {
    id: 'gram-n5-tai',
    track: 'N5',
    pattern: '〜たいです',
    meaning: 'Want to do ~',
    formation: '[Verb ます-stem] + たいです',
    explanation:
      'Expresses the speaker’s personal desire to perform an action. It behaves like an い-adjective (行きたくない = don’t want to go, 行きたかった = wanted to go).',
    examples: [
      { japanese: '日本へ行きたいです。', romaji: 'Nihon e ikitai desu.', english: 'I want to go to Japan.' },
      { japanese: '京都で抹茶を飲みたいです。', romaji: 'Kyōto de matcha o nomitai desu.', english: 'I want to drink matcha in Kyoto.' },
    ],
    commonMistakes: [
      'Using 〜たい directly for a third person’s unspoken wishes without ようです or がっています.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-tai-1',
        prompt: 'Express "I want to see cherry blossoms":',
        japaneseCue: '桜を [ ？ ]。',
        options: [
          { id: 'a', label: '見たいです', sublabel: 'stem 見 + たいです' },
          { id: 'b', label: '見るたいです', sublabel: 'wrong stem' },
          { id: 'c', label: '見てたいです', sublabel: 'wrong form' },
          { id: 'd', label: '見ますたい', sublabel: 'wrong form' },
        ],
        correctOptionId: 'a',
        explanation: 'Drop ます from 見ます → 見, then attach たいです.',
      },
    ],
  },
];
