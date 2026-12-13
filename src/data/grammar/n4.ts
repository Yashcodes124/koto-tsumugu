import type { GrammarEntry } from '../../types/curriculum';

export const N4_GRAMMAR: GrammarEntry[] = [
  {
    id: 'gram-n4-temoii-tewaikenai',
    track: 'N4',
    pattern: '〜てもいいですか / 〜てはいけません',
    meaning: 'May I ~? / Must not ~',
    formation: '[Verb て-form] + もいいですか (permission)  |  + はいけません (prohibition)',
    explanation:
      'Essential pair for polite permission and clear rules in temples, museums, trains, and offices.',
    examples: [
      { japanese: 'ここで写真を撮ってもいいですか。', romaji: 'Koko de shashin o totte mo ii desu ka.', english: 'May I take photos here?' },
      { japanese: '図書館で大きな声で話してはいけません。', romaji: 'Toshokan de ōkina koe de hanashite wa ikemasen.', english: 'You must not speak loudly in the library.' },
    ],
    commonMistakes: [
      'Using てはいけません toward superiors when you just mean "I’d rather you didn’t"—it sounds strict like an official rule.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-perm-1',
        prompt: 'Ask politely "May I sit here?"',
        japaneseCue: 'ここに座っ [ ？ ] か。',
        options: [
          { id: 'a', label: 'てもいいです', sublabel: 'permission' },
          { id: 'b', label: 'てはいけません', sublabel: 'prohibition' },
          { id: 'c', label: 'たことがあります', sublabel: 'past experience' },
          { id: 'd', label: 'たほうがいいです', sublabel: 'advice' },
        ],
        correctOptionId: 'a',
        explanation: '座ってもいいですか politely asks for permission to sit.',
      },
    ],
  },
  {
    id: 'gram-n4-tara-conditionals',
    track: 'N4',
    pattern: '〜たら / 〜ば / 〜と / 〜なら',
    meaning: 'Conditionals: if / when',
    formation: 'たら (past plain + ら, most versatile) · と (natural/automatic result) · なら (contextual "if it’s true that")',
    explanation:
      'たら works for almost any "if/when" situation including requests; と strictly signals inevitable or habitual results (never followed by requests); なら responds to what someone just said.',
    examples: [
      { japanese: '駅に着いたら、電話してください。', romaji: 'Eki ni tsuitara, denwa shite kudasai.', english: 'When you arrive at the station, please call me.' },
      { japanese: '春になると、桜が咲きます。', romaji: 'Haru ni naru to, sakura ga sakimasu.', english: 'Whenever spring comes, cherry blossoms bloom.' },
    ],
    commonMistakes: [
      'Using と before a request ("Eki ni tsuku to, denwa shite kudasai" is ungrammatical — use 着いたら).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-cond-1',
        prompt: 'Choose the right conditional before a polite request:',
        japaneseCue: '雨が [ ？ ]、傘を持って行ってください。',
        options: [
          { id: 'a', label: '降ったら', sublabel: 'works with requests' },
          { id: 'b', label: '降ると', sublabel: 'cannot take requests' },
          { id: 'c', label: '降って', sublabel: 'sequence, not "if"' },
          { id: 'd', label: '降りながら', sublabel: 'while raining' },
        ],
        correctOptionId: 'a',
        explanation: 'たら naturally pairs with requests like 持って行ってください.',
      },
    ],
  },
  {
    id: 'gram-n4-potential',
    track: 'N4',
    pattern: 'Potential Form (〜られる / 〜える)',
    meaning: 'Can do / be able to do',
    formation: 'Ru-verb: drop る + られる  |  U-verb: u-row → e-row + る  |  する → できる',
    explanation:
      'Expresses ability or possibility. Notice that the direct object marker を frequently shifts to が with potential verbs (日本語が話せます).',
    examples: [
      { japanese: 'ひらがなとカタカナが読めます。', romaji: 'Hiragana to Katakana ga yomemasu.', english: 'I can read Hiragana and Katakana.' },
      { japanese: 'ここは静かだから、よく眠れます。', romaji: 'Koko wa shizuka da kara, yoku nemuremasu.', english: 'Because it is quiet here, I can sleep well.' },
    ],
    commonMistakes: [
      'Using 食べる → 食べれる in formal writing/JLPT exams (use the full standard 食べられる).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-pot-1',
        prompt: 'Convert 話す (to speak) to polite potential form:',
        japaneseCue: '少し日本語が [ ？ ]。',
        options: [
          { id: 'a', label: '話せます', sublabel: 'す → せる → せます' },
          { id: 'b', label: '話します', sublabel: 'regular present' },
          { id: 'c', label: '話させます', sublabel: 'causative' },
          { id: 'd', label: '話されます', sublabel: 'passive' },
        ],
        correctOptionId: 'a',
        explanation: 'For U-verb 話す, shift す → せ + る → 話せます (can speak).',
      },
    ],
  },
  {
    id: 'gram-n4-giving-receiving',
    track: 'N4',
    pattern: '〜てあげる / 〜てもらう / 〜てくれる',
    meaning: 'Doing favors: give / receive / receive kindly',
    formation: '[Verb て-form] + あげる (I do for you) · もらう (I get someone to do) · くれる (someone kindly does for me)',
    explanation:
      'Japanese encodes perspective into every favor. Use くれる when someone acts kindly toward you or your in-group; use もらう when the receiver is the sentence subject.',
    examples: [
      { japanese: '友達が京都を案内してくれました。', romaji: 'Tomodachi ga Kyōto o annai shite kuremashita.', english: 'My friend kindly showed me around Kyoto.' },
      { japanese: '先生に発音を直してもらいました。', romaji: 'Sensei ni hatsuon o naoshite moraimashita.', english: 'I had my teacher correct my pronunciation.' },
    ],
    commonMistakes: [
      'Using あげる directly to a boss or teacher ("Oshiete agemasu") — it can sound condescending; use polite offers instead.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-fav-1',
        prompt: 'Express gratitude: "Ren kindly lent me his umbrella."',
        japaneseCue: 'れんさんが私に傘を貸して [ ？ ]。',
        options: [
          { id: 'a', label: 'くれました', sublabel: 'someone did for me' },
          { id: 'b', label: 'あげました', sublabel: 'I did for someone' },
          { id: 'c', label: 'もらいました', sublabel: 'requires れんさんに' },
          { id: 'd', label: 'おきました', sublabel: 'in advance' },
        ],
        correctOptionId: 'a',
        explanation: 'With れんさんが as subject acting toward 私に, use くれました.',
      },
    ],
  },
  {
    id: 'gram-n4-passive-causative',
    track: 'N4',
    pattern: 'Passive (〜られる) & Causative (〜させる)',
    meaning: 'Be done to (passive) / Make or let do (causative)',
    formation: 'U-verb: a-row + れる (passive) / a-row + せる (causative)',
    explanation:
      'Passive expresses receiving an action (often including "adversity passive" like 雨に降られた = got rained on). Causative expresses letting or making someone do an action.',
    examples: [
      { japanese: '帰り道に雨に降られました。', romaji: 'Kaerimichi ni ame ni furaremashita.', english: 'I got caught in the rain on the way home.' },
      { japanese: '先生は学生に自分の意見を発表させました。', romaji: 'Sensei wa gakusei ni jibun no iken o happyō sasemashita.', english: 'The teacher had the students present their own opinions.' },
    ],
    commonMistakes: [
      'Forgetting that the agent of a passive verb is marked by に (雨に降られた).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-pass-1',
        prompt: 'Choose the natural passive sentence for "I was praised by the teacher."',
        japaneseCue: '私は先生に [ ？ ]。',
        options: [
          { id: 'a', label: 'ほめられました', sublabel: 'passive of ほめる' },
          { id: 'b', label: 'ほめさせました', sublabel: 'causative' },
          { id: 'c', label: 'ほめました', sublabel: 'active' },
          { id: 'd', label: 'ほめたいです', sublabel: 'desire' },
        ],
        correctOptionId: 'a',
        explanation: 'Ru-verb ほめる becomes ほめられる → ほめられました in passive.',
      },
    ],
  },
  {
    id: 'gram-n4-quotation-to-omou',
    track: 'N4',
    pattern: 'Plain Form + と思います / と言いました',
    meaning: 'Think that ~ / Said that ~',
    formation: '[Plain Clause] + と 思います / 言います',
    explanation:
      'Before the quotation particle と, verbs and adjectives switch to their plain (dictionary/short) forms even when the whole sentence stays polite.',
    examples: [
      { japanese: '明日は晴れると思います。', romaji: 'Ashita wa hareru to omoimasu.', english: 'I think it will be sunny tomorrow.' },
      { japanese: 'このお店は静かだと思います。', romaji: 'Kono omise wa shizuka da to omoimasu.', english: 'I think this shop is quiet.' },
    ],
    commonMistakes: [
      'Forgetting だ after nouns and な-adjectives before と思います (静かだと思います, not 静かと思います).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-quot-1',
        prompt: 'Say "I think Kyoto is convenient."',
        japaneseCue: '京都は便利 [ ？ ] 思います。',
        options: [
          { id: 'a', label: 'だと', sublabel: 'な-adj + だ + と' },
          { id: 'b', label: 'なと', sublabel: 'incorrect before と' },
          { id: 'c', label: 'と', sublabel: 'missing だ' },
          { id: 'd', label: 'を', sublabel: 'wrong particle' },
        ],
        correctOptionId: 'a',
        explanation: 'な-adjectives and nouns require だ before quotation particle と.',
      },
    ],
  },
];
