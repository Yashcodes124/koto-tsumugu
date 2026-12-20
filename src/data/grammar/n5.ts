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
      {
        japanese: '図書館で日本語を勉強します。',
        furigana: 'としょかんで にほんごを べんきょうします。',
        romaji: 'Toshokan de Nihongo o benkyō shimasu.',
        english: 'I study Japanese at the library.',
      },
      {
        japanese: '駅のとなりに銀行があります。',
        furigana: 'えきのとなりに ぎんこうが あります。',
        romaji: 'Eki no tonari ni ginkō ga arimasu.',
        english: 'There is a bank next to the station.',
      },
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
      {
        id: 'gp-n5-deni-2',
        prompt: 'Choose the particle for "There is a post office near the park."',
        japaneseCue: '公園の近く [ ？ ] 郵便局があります。',
        options: [
          { id: 'a', label: 'に', sublabel: 'static existence' },
          { id: 'b', label: 'で', sublabel: 'location of action' },
          { id: 'c', label: 'を', sublabel: 'direct object' },
          { id: 'd', label: 'と', sublabel: 'together with' },
        ],
        correctOptionId: 'a',
        explanation: 'Static existence with あります / います always marks the location with に.',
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
      {
        japanese: 'つくえの上に本があります。',
        furigana: 'つくえのうえに ほんが あります。',
        romaji: 'Tsukue no ue ni hon ga arimasu.',
        english: 'There is a book on the desk.',
      },
      {
        japanese: '公園にねこがいます。',
        furigana: 'こうえんに ねこが います。',
        romaji: 'Kōen ni neko ga imasu.',
        english: 'There is a cat in the park.',
      },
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
      {
        id: 'gp-n5-ima-2',
        prompt: 'Select the right negative form: "There is no Kanji test tomorrow."',
        japaneseCue: '明日、漢字のテストが [ ？ ]。',
        options: [
          { id: 'a', label: 'ありません', sublabel: 'non-living / events negative' },
          { id: 'b', label: 'いません', sublabel: 'people / animals negative' },
          { id: 'c', label: 'じゃありません', sublabel: 'noun negative' },
          { id: 'd', label: 'しません', sublabel: 'do not do' },
        ],
        correctOptionId: 'a',
        explanation: 'Scheduled events such as tests or meetings use あります / ありません.',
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
      'い-adjectives conjugate directly inside the adjective itself (おいしくない, おいしかった), whereas な-adjectives behave like nouns and conjugate です. Remember いい (good) conjugates via よ (よくない / よかった).',
    examples: [
      {
        japanese: 'きのうはさむくなかったです。',
        furigana: 'きのうは さむくなかったです。',
        romaji: 'Kinō wa samukunakatta desu.',
        english: 'Yesterday was not cold.',
      },
      {
        japanese: 'この町は静かでした。',
        furigana: 'このまちは しずかでした。',
        romaji: 'Kono machi wa shizuka deshita.',
        english: 'This town was quiet.',
      },
    ],
    commonMistakes: [
      'Treating きれい (pretty) or ゆうめい (famous) as い-adjectives—both are な-adjectives!',
      'Conjugating いい as "いくない / いかった" instead of よくない / よかった.',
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
      {
        id: 'gp-n5-adj-2',
        prompt: 'Choose the polite negative of きれい (pretty / clean): "This room is not clean."',
        japaneseCue: 'この部屋は あまり [ ？ ]。',
        options: [
          { id: 'a', label: 'きれいじゃありません', sublabel: 'な-adjective negative' },
          { id: 'b', label: 'きれくないです', sublabel: 'wrong い-adj pattern' },
          { id: 'c', label: 'きれくありません', sublabel: 'wrong い-adj pattern' },
          { id: 'd', label: 'きれいでした', sublabel: 'past affirmative' },
        ],
        correctOptionId: 'a',
        explanation: 'Even though きれい ends in い sound, it is a な-adjective and conjugates with じゃありません (or じゃないです).',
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
      {
        japanese: 'ゆっくり話してください。',
        furigana: 'ゆっくり はなしてください。',
        romaji: 'Yukkuri hanashite kudasai.',
        english: 'Please speak slowly.',
      },
      {
        japanese: 'ここに名前を書いてください。',
        furigana: 'ここに なまえを かいてください。',
        romaji: 'Koko ni namae o kaite kudasai.',
        english: 'Please write your name here.',
      },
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
      {
        id: 'gp-n5-te-2',
        prompt: 'Politely ask a friend: "Please look at this photo" (見る):',
        japaneseCue: 'この写真を [ ？ ]。',
        options: [
          { id: 'a', label: '見てください', sublabel: 'Ru-verb drop る + て' },
          { id: 'b', label: '見っててください', sublabel: 'wrong U-verb rule' },
          { id: 'c', label: '見ますください', sublabel: 'wrong ます stem' },
          { id: 'd', label: '見ないで', sublabel: 'negative fragment' },
        ],
        correctOptionId: 'a',
        explanation: '見る is a Ru-verb (Ichidan): drop る and add て → 見てください.',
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
      'Describes actions happening right now (食べています = is eating) as well as ongoing life states and habits (住んでいます = lives in, 知っています = knows).',
    examples: [
      {
        japanese: '今、音楽を聞いています。',
        furigana: 'いま、おんがくを きいています。',
        romaji: 'Ima, ongaku o kiite imasu.',
        english: 'I am listening to music right now.',
      },
      {
        japanese: '京都に住んでいます。',
        furigana: 'きょうとに すんでいます。',
        romaji: 'Kyōto ni sunde imasu.',
        english: 'I live in Kyoto.',
      },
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
      {
        id: 'gp-n5-teiru-2',
        prompt: 'Say "My older sister lives in Osaka" (住む → 住んで):',
        japaneseCue: '姉は大阪に [ ？ ]。',
        options: [
          { id: 'a', label: '住んでいます', sublabel: 'ongoing state of residence' },
          { id: 'b', label: '住みます', sublabel: 'future / habitual move' },
          { id: 'c', label: '住みました', sublabel: 'past action' },
          { id: 'd', label: '住みたい', sublabel: 'desire only' },
        ],
        correctOptionId: 'a',
        explanation: 'Current residence uses the state form 住んでいます.',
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
      {
        japanese: '日本へ行きたいです。',
        furigana: 'にほんへ いきたいです。',
        romaji: 'Nihon e ikitai desu.',
        english: 'I want to go to Japan.',
      },
      {
        japanese: '京都で抹茶を飲みたいです。',
        furigana: 'きょうとで まっちゃを のみたいです。',
        romaji: 'Kyōto de matcha o nomitai desu.',
        english: 'I want to drink matcha in Kyoto.',
      },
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
      {
        id: 'gp-n5-tai-2',
        prompt: 'Say "I do not want to eat anything right now":',
        japaneseCue: '今、何も [ ？ ]。',
        options: [
          { id: 'a', label: '食べたくないです', sublabel: 'い-adj negative of たい' },
          { id: 'b', label: '食べたいじゃありません', sublabel: 'wrong noun negative' },
          { id: 'c', label: '食べませんたいです', sublabel: 'wrong order' },
          { id: 'd', label: '食べないたいです', sublabel: 'wrong base' },
        ],
        correctOptionId: 'a',
        explanation: '〜たい conjugates exactly like an い-adjective: たい → たくないです.',
      },
    ],
  },
  // --- 14 Additional Core N5 Grammar Patterns ---
  {
    id: 'gram-n5-particles-o-e-to-mo',
    track: 'N5',
    pattern: 'を・へ・と・も',
    meaning: 'Direct Object (を), Direction (へ), Accompaniment (と), Also (も)',
    formation: '[Noun] を [Transitive Verb]  |  [Place] へ 行く・来る・帰る  |  [Person] と  |  [Noun] も',
    explanation:
      'を marks the direct object receiving an action; へ (pronounced "e") indicates travel direction toward a destination; と marks the companion you do an action with (or connects an exhaustive list of nouns); も replaces は/が/を to mean "also / too".',
    examples: [
      {
        japanese: '毎日コーヒーを飲みます。',
        furigana: 'まいにち こーひーを のみます。',
        romaji: 'Mainichi kōhī o nomimasu.',
        english: 'I drink coffee every day.',
      },
      {
        japanese: '週末、友達と京都へ行きます。私も写真を撮りたいです。',
        furigana: 'しゅうまつ、ともだちと きょうとへ いきます。わたしも しゃしんを とりたいです。',
        romaji: 'Shūmatsu, tomodachi to Kyōto e ikimasu. Watashi mo shashin o toritai desu.',
        english: 'This weekend I am going to Kyoto with a friend. I also want to take photos.',
      },
    ],
    commonMistakes: [
      'Stacking は and も together ("watashi wa mo")—も completely replaces は or が.',
      'Reading particle へ as "he" instead of "e".',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-oetomo-1',
        prompt: 'Choose the particle meaning "with" in "I watched a movie with my younger sister."',
        japaneseCue: '妹 [ ？ ] 映画を見ました。',
        options: [
          { id: 'a', label: 'と', sublabel: 'together with someone' },
          { id: 'b', label: 'を', sublabel: 'direct object' },
          { id: 'c', label: 'へ', sublabel: 'direction' },
          { id: 'd', label: 'に', sublabel: 'time / target' },
        ],
        correctOptionId: 'a',
        explanation: 'Use と after a person to show who you did an activity with.',
      },
      {
        id: 'gp-n5-oetomo-2',
        prompt: 'Say "I also like Japanese tea" (replacing は):',
        japaneseCue: '私 [ ？ ] 日本のお茶が好きです。',
        options: [
          { id: 'a', label: 'も', sublabel: 'also / too' },
          { id: 'b', label: 'へ', sublabel: 'direction' },
          { id: 'c', label: 'を', sublabel: 'object' },
          { id: 'd', label: 'で', sublabel: 'means / place' },
        ],
        correctOptionId: 'a',
        explanation: 'も means "also / too" and replaces は cleanly.',
      },
    ],
  },
  {
    id: 'gram-n5-kara-made',
    track: 'N5',
    pattern: '〜から 〜まで',
    meaning: 'From ~ to / until ~ (Time & Place)',
    formation: '[Start Time/Place] から [End Time/Place] まで',
    explanation:
      'から marks the starting point in time or space ("from"), and まで marks the ending point or deadline ("until / up to / as far as"). Either half can also be used alone.',
    examples: [
      {
        japanese: '授業は午前九時から十二時までです。',
        furigana: 'じゅぎょうは ごぜん くじから じゅうにじまでです。',
        romaji: 'Jugyō wa gozen kuji kara jūniji made desu.',
        english: 'Class is from 9:00 A.M. to 12:00 P.M.',
      },
      {
        japanese: '家から駅まで自転車で十分かかります。',
        furigana: 'いえから えきまで じてんしゃで じゅっぷん かかります。',
        romaji: 'Ie kara eki made jitensha de juppun kakarimasu.',
        english: 'It takes ten minutes by bicycle from home to the station.',
      },
    ],
    commonMistakes: [
      'Confusing time/space から (from) with clause-final から (because) — check whether it follows a noun or a full predicate!',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-karamade-1',
        prompt: 'Complete: "The post office is open from nine to five."',
        japaneseCue: '郵便局は 九時 [ ？ ] 五時までです。',
        options: [
          { id: 'a', label: 'から', sublabel: 'starting point (from)' },
          { id: 'b', label: 'まで', sublabel: 'ending point (until)' },
          { id: 'c', label: 'より', sublabel: 'comparison' },
          { id: 'd', label: 'へ', sublabel: 'direction' },
        ],
        correctOptionId: 'a',
        explanation: 'Pair 九時から (from 9) with 五時まで (until 5).',
      },
      {
        id: 'gp-n5-karamade-2',
        prompt: 'Complete: "How long does it take to the airport?"',
        japaneseCue: '空港 [ ？ ] どのぐらいかかりますか。',
        options: [
          { id: 'a', label: 'まで', sublabel: 'up to / to (destination endpoint)' },
          { id: 'b', label: 'を', sublabel: 'direct object' },
          { id: 'c', label: 'が', sublabel: 'subject marker' },
          { id: 'd', label: 'の', sublabel: 'possessive' },
        ],
        correctOptionId: 'a',
        explanation: 'With duration verbs like かかります, the destination endpoint takes まで.',
      },
    ],
  },
  {
    id: 'gram-n5-listing-ya-nado',
    track: 'N5',
    pattern: 'A や B（など）',
    meaning: 'A, B, and so on (non-exhaustive list)',
    formation: '[Noun A] や [Noun B]（など）',
    explanation:
      'While と lists EVERY item completely ("A and B only"), や lists representative examples ("things like A and B"), often paired with など ("etc.") at the end.',
    examples: [
      {
        japanese: 'スーパーで肉や野菜などを買いました。',
        furigana: 'すーぱーで にくや やさいなどを かいました。',
        romaji: 'Sūpā de niku ya yasai nado o kaimashita.',
        english: 'I bought meat, vegetables, and so on at the supermarket.',
      },
      {
        japanese: 'かばんの中に財布や鍵が入っています。',
        furigana: 'かばんのなかに さいふや かぎが はいっています。',
        romaji: 'Kaban no naka ni saifu ya kagi ga haitte imasu.',
        english: 'Items like a wallet and keys are inside my bag.',
      },
    ],
    commonMistakes: [
      'Using や to connect verbs or adjectives (や only connects nouns; use て-form for verbs/adjectives).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-ya-1',
        prompt: 'Select the non-exhaustive listing particle: "I bought apples, bread, and such."',
        japaneseCue: 'お店で りんご [ ？ ] パンなどを買いました。',
        options: [
          { id: 'a', label: 'や', sublabel: 'representative list (with など)' },
          { id: 'b', label: 'を', sublabel: 'direct object' },
          { id: 'c', label: 'で', sublabel: 'location' },
          { id: 'd', label: 'も', sublabel: 'also' },
        ],
        correctOptionId: 'a',
        explanation: 'や pairs naturally with など to mean "items such as ~ and ~".',
      },
      {
        id: 'gp-n5-ya-2',
        prompt: 'Choose the right connector between two nouns when listing examples in a room:',
        japaneseCue: '机の上に本 [ ？ ] ノートなどがあります。',
        options: [
          { id: 'a', label: 'や', sublabel: 'among other things' },
          { id: 'b', label: 'に', sublabel: 'existence location' },
          { id: 'c', label: 'へ', sublabel: 'direction' },
          { id: 'd', label: 'から', sublabel: 'from' },
        ],
        correctOptionId: 'a',
        explanation: '本やノートなど lists representative nouns on the desk.',
      },
    ],
  },
  {
    id: 'gram-n5-verb-masu-past-neg',
    track: 'N5',
    pattern: '〜ます / 〜ません / 〜ました / 〜ませんでした',
    meaning: 'Polite verb tenses (non-past & past, positive & negative)',
    formation: '[Stem] + ます (present/future) | ません (negative) | ました (past) | ませんでした (past negative)',
    explanation:
      'Polite Japanese verbs express both present habits and future intentions with 〜ます/〜ません, while completed past events take 〜ました and past negatives add でした after 〜ません.',
    examples: [
      {
        japanese: '今朝は六時に起きました。',
        furigana: 'けさは ろくじに おきました。',
        romaji: 'Kesa wa rokuji ni okimashita.',
        english: 'This morning I woke up at six o’clock.',
      },
      {
        japanese: '昨日はテレビを見ませんでした。',
        furigana: 'きのうは てれびを みませんでした。',
        romaji: 'Kinō wa terebi o mimasen deshita.',
        english: 'Yesterday I did not watch television.',
      },
    ],
    commonMistakes: [
      'Saying "mimasu deshita" instead of 見ました, or "mimashita nai" instead of 見ませんでした.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-masu-1',
        prompt: 'Say "Yesterday I did not drink coffee" (飲む):',
        japaneseCue: '昨日、コーヒーを [ ？ ]。',
        options: [
          { id: 'a', label: '飲みませんでした', sublabel: 'polite past negative' },
          { id: 'b', label: '飲みません', sublabel: 'non-past negative' },
          { id: 'c', label: '飲みました', sublabel: 'past affirmative' },
          { id: 'd', label: '飲むじゃありません', sublabel: 'ungrammatical' },
        ],
        correctOptionId: 'a',
        explanation: 'Polite past negative for all verbs is 〜ませんでした.',
      },
      {
        id: 'gp-n5-masu-2',
        prompt: 'Say "Last Saturday I bought white shoes" (買う):',
        japaneseCue: '先週の土曜日、白い靴を [ ？ ]。',
        options: [
          { id: 'a', label: '買いました', sublabel: 'polite past affirmative' },
          { id: 'b', label: '買います', sublabel: 'present / future' },
          { id: 'c', label: '買いません', sublabel: 'present negative' },
          { id: 'd', label: '買いませんでした', sublabel: 'past negative' },
        ],
        correctOptionId: 'a',
        explanation: 'Use 〜ました for completed past actions.',
      },
    ],
  },
  {
    id: 'gram-n5-mashou-masenka',
    track: 'N5',
    pattern: '〜ましょう / 〜ませんか / 〜ましょうか',
    meaning: 'Let’s ~, Won’t you ~?, Shall I ~?',
    formation: '[Verb ます-stem] + ましょう / ませんか / ましょうか',
    explanation:
      '〜ましょう suggests "Let’s do ~" warmly; 〜ませんか is a gentler invitation ("Won’t you join me for ~?"); and 〜ましょうか offers help ("Shall I carry that?" / "Shall we start?").',
    examples: [
      {
        japanese: '一緒に昼ごはんを食べませんか。',
        furigana: 'いっしょに ひるごはんを たべませんか。',
        romaji: 'Issho ni hirugohan o tabemasen ka.',
        english: 'Won’t you eat lunch together with me?',
      },
      {
        japanese: 'ええ、食べましょう！荷物も持ちましょうか。',
        furigana: 'ええ、たべましょう！にもつも もちましょうか。',
        romaji: 'Ee, tabemashō! Nimotsu mo mochimashō ka.',
        english: 'Yes, let’s eat! Shall I carry your bag too?',
      },
    ],
    commonMistakes: [
      'Answering 〜ませんか literally with "はい、食べません" when declining—instead decline gently with ちょっと… (That’s a bit difficult…).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-mashou-1',
        prompt: 'Invite a friend gently: "Won’t you drink tea at that café?" (飲む)',
        japaneseCue: 'あのカフェでお茶を [ ？ ]。',
        options: [
          { id: 'a', label: '飲みませんか', sublabel: 'polite invitation' },
          { id: 'b', label: '飲みましたか', sublabel: 'did you drink' },
          { id: 'c', label: '飲んでいますか', sublabel: 'are you drinking' },
          { id: 'd', label: '飲まないですか', sublabel: 'unnatural phrasing' },
        ],
        correctOptionId: 'a',
        explanation: 'Use [stem] + ませんか to extend a polite invitation.',
      },
      {
        id: 'gp-n5-mashou-2',
        prompt: 'Offer help to a classmate: "Shall I open the window?" (開ける)',
        japaneseCue: '窓を [ ？ ]。',
        options: [
          { id: 'a', label: '開けましょうか', sublabel: 'polite offer of help' },
          { id: 'b', label: '開けませんか', sublabel: 'inviting them to open it' },
          { id: 'c', label: '開けました', sublabel: 'already opened' },
          { id: 'd', label: '開けません', sublabel: 'will not open' },
        ],
        correctOptionId: 'a',
        explanation: '〜ましょうか offers to do something for someone ("Shall I ~?").',
      },
    ],
  },
  {
    id: 'gram-n5-naide-kudasai',
    track: 'N5',
    pattern: '〜ないでください',
    meaning: 'Please do not do ~',
    formation: '[Verb ない-form] + でください',
    explanation:
      'Attaches でください to the plain negative ない-form of a verb to make a polite negative request ("Please don’t ~"). Essential for signage, classroom etiquette, and everyday requests.',
    examples: [
      {
        japanese: '電車の中で携帯電話を使わないでください。',
        furigana: 'でんしゃのなかで けいたいでんわを つかわないでください。',
        romaji: 'Densha no naka de keitai denwa o tsukawanaide kudasai.',
        english: 'Please do not use mobile phones inside the train.',
      },
      {
        japanese: '美術館では写真を撮らないでください。',
        furigana: 'びじゅつかんでは しゃしんを とらないでください。',
        romaji: 'Bijutsukan de wa shashin o toranaide kudasai.',
        english: 'Please do not take photos in the art museum.',
      },
    ],
    commonMistakes: [
      'Attaching でください to 〜ません ("tsukaimasen de kudasai" is incorrect; always use the ない-form: 使わないでください).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-naide-1',
        prompt: 'Say "Please do not forget your key" (忘れる → 忘れない):',
        japaneseCue: '家の鍵を [ ？ ]。',
        options: [
          { id: 'a', label: '忘れないでください', sublabel: 'ない-form + でください' },
          { id: 'b', label: '忘れませんください', sublabel: 'incorrect ます form' },
          { id: 'c', label: '忘れてください', sublabel: 'means please forget' },
          { id: 'd', label: '忘れたくない', sublabel: 'don’t want to forget' },
        ],
        correctOptionId: 'a',
        explanation: 'For polite negative requests, use ない-form + でください: 忘れないでください.',
      },
      {
        id: 'gp-n5-naide-2',
        prompt: 'Say "Please don’t smoke here" (吸う → 吸わない):',
        japaneseCue: 'ここでタバコを [ ？ ]。',
        options: [
          { id: 'a', label: '吸わないでください', sublabel: 'polite negative request' },
          { id: 'b', label: '吸ってください', sublabel: 'means please smoke' },
          { id: 'c', label: '吸いませんでください', sublabel: 'wrong form' },
          { id: 'd', label: '吸うないでください', sublabel: 'missing a-stem shift' },
        ],
        correctOptionId: 'a',
        explanation: 'U-verbs ending in う shift to わ before ない: 吸う → 吸わないでください.',
      },
    ],
  },
  {
    id: 'gram-n5-noun-past-neg',
    track: 'N5',
    pattern: '名詞：〜じゃありません / 〜でした / 〜じゃありませんでした',
    meaning: 'Polite past & negative forms for Nouns',
    formation: '[Noun] です / じゃありません (ではありません) / でした / じゃありませんでした',
    explanation:
      'Nouns never conjugate themselves—conjugate the copula です! じゃありません (conversational) and ではありません (formal/written) mean "is not"; でした means "was"; じゃありませんでした means "was not".',
    examples: [
      {
        japanese: '昨日は雨じゃありませんでした。晴れでした。',
        furigana: 'きのうは あめじゃありませんでした。はれでした。',
        romaji: 'Kinō wa ame ja arimasen deshita. Hare deshita.',
        english: 'Yesterday was not rainy. It was sunny.',
      },
      {
        japanese: '高橋さんは学生ではありません。先生です。',
        furigana: 'たかはしさんは がくせいではありません。せんせいです。',
        romaji: 'Takahashi-san wa gakusei dewa arimasen. Sensei desu.',
        english: 'Takahashi-san is not a student. They are a teacher.',
      },
    ],
    commonMistakes: [
      'Using ません directly after a noun ("gakusei masen") instead of じゃありません.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-nounpast-1',
        prompt: 'Complete: "Yesterday was not my day off (休み)."',
        japaneseCue: '昨日は 休み [ ？ ]。',
        options: [
          { id: 'a', label: 'じゃありませんでした', sublabel: 'past negative noun' },
          { id: 'b', label: 'くなかったです', sublabel: 'い-adj ending' },
          { id: 'c', label: 'でした', sublabel: 'past affirmative' },
          { id: 'd', label: 'ません', sublabel: 'verb ending' },
        ],
        correctOptionId: 'a',
        explanation: 'Nouns form polite past negative with じゃありませんでした (or ではありませんでした).',
      },
      {
        id: 'gp-n5-nounpast-2',
        prompt: 'Complete: "Two years ago, I was a university student."',
        japaneseCue: '二年前、私は大学生 [ ？ ]。',
        options: [
          { id: 'a', label: 'でした', sublabel: 'polite past of です' },
          { id: 'b', label: 'です', sublabel: 'present' },
          { id: 'c', label: 'いました', sublabel: 'existence verb' },
          { id: 'd', label: 'かった', sublabel: 'い-adj past' },
        ],
        correctOptionId: 'a',
        explanation: 'Use でした to put a noun predicate into the past tense.',
      },
    ],
  },
  {
    id: 'gram-n5-adj-linking-noun',
    track: 'N5',
    pattern: 'い-adj〜くて / な-adj〜で & Noun Modification',
    meaning: 'Connecting adjectives & modifying nouns (い vs な)',
    formation: 'い-adj + [Noun]  /  い-adj〜くて  |  な-adj + な + [Noun]  /  な-adj〜で',
    explanation:
      'Before a noun, い-adjectives attach directly (高い時計), whereas な-adjectives require な (静かな町). When linking two descriptions in one sentence, い-adjectives change い → くて, and な-adjectives add で.',
    examples: [
      {
        japanese: 'この店の料理は安くておいしいです。',
        furigana: 'このみせの りょうりは やすくて おいしいです。',
        romaji: 'Kono mise no ryōri wa yasukute oishii desu.',
        english: 'The food at this shop is cheap and delicious.',
      },
      {
        japanese: 'ここは静かで便利な町です。',
        furigana: 'ここは しずかで べんりな まちです。',
        romaji: 'Koko wa shizuka de benri na machi desu.',
        english: 'This is a quiet and convenient town.',
      },
    ],
    commonMistakes: [
      'Forgetting な before a noun with な-adjectives ("kirei hana" → きれいな花) or accidentally adding な to い-adjectives ("takai na tokei").',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-adjlink-1',
        prompt: 'Choose the right form before the noun 町 (town): "a famous town"',
        japaneseCue: 'ここは [ ？ ] 町です。',
        options: [
          { id: 'a', label: '有名な', sublabel: 'な-adj + な + Noun' },
          { id: 'b', label: '有名', sublabel: 'missing な' },
          { id: 'c', label: '有名い', sublabel: 'not an い-adj' },
          { id: 'd', label: '有名で', sublabel: 'clause linker, not noun modifier' },
        ],
        correctOptionId: 'a',
        explanation: '有名 is a な-adjective, so it takes な directly before a noun: 有名な町.',
      },
      {
        id: 'gp-n5-adjlink-2',
        prompt: 'Join two い-adjectives: "This bag is big and light (軽い)."',
        japaneseCue: 'このかばんは [ ？ ] 軽いです。',
        options: [
          { id: 'a', label: '大きくて', sublabel: 'drop い + くて' },
          { id: 'b', label: '大きいで', sublabel: 'wrong linker' },
          { id: 'c', label: '大きな', sublabel: 'pre-noun form only' },
          { id: 'd', label: '大きいと', sublabel: 'incorrect connector' },
        ],
        correctOptionId: 'a',
        explanation: 'Drop final い and add くて to link い-adjectives: 大きくて軽いです.',
      },
    ],
  },
  {
    id: 'gram-n5-wh-questions',
    track: 'N5',
    pattern: '何・どこ・だれ・いつ・どう・いくら・どの',
    meaning: 'Essential N5 Question Words',
    formation: '[Topic] は [Question Word] ですか  /  どの [Noun]  /  どれ',
    explanation:
      'Japanese question words sit right in the position of the missing answer—no word-order inversion needed! Use いくら for prices, いつ for time, どこ for places, and どの + [Noun] when choosing from 3+ specific items.',
    examples: [
      {
        japanese: 'その黒い傘はいくらですか。',
        furigana: 'その くろい かさは いくらですか。',
        romaji: 'Sono kuroi kasa wa ikura desu ka.',
        english: 'How much is that black umbrella?',
      },
      {
        japanese: 'あなたの自転車はどれですか。',
        furigana: 'あなたの じてんしゃは どれですか。',
        romaji: 'Anata no jitensha wa dore desu ka.',
        english: 'Which one is your bicycle?',
      },
    ],
    commonMistakes: [
      'Putting に after いつ ("itsu ni ikimasu ka" — いつ never takes に).',
      'Confusing どれ (which one? standalone) with どの (which + Noun?).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-wh-1',
        prompt: 'Ask a shop clerk the price: "How much is this watch?"',
        japaneseCue: 'この時計は [ ？ ] ですか。',
        options: [
          { id: 'a', label: 'いくら', sublabel: 'how much (money)' },
          { id: 'b', label: 'いつ', sublabel: 'when' },
          { id: 'c', label: 'だれ', sublabel: 'who' },
          { id: 'd', label: 'どこ', sublabel: 'where' },
        ],
        correctOptionId: 'a',
        explanation: 'Ask prices with いくらですか.',
      },
      {
        id: 'gp-n5-wh-2',
        prompt: 'Ask "Which bag is yours?" before a noun (かばん):',
        japaneseCue: 'あなたのかばんは [ ？ ] かばんですか。',
        options: [
          { id: 'a', label: 'どの', sublabel: 'which + Noun' },
          { id: 'b', label: 'どれ', sublabel: 'stands alone without noun' },
          { id: 'c', label: 'どこ', sublabel: 'where' },
          { id: 'd', label: 'だれ', sublabel: 'who' },
        ],
        correctOptionId: 'a',
        explanation: 'Use どの directly before a noun (どのかばん), and どれ without a noun.',
      },
    ],
  },
  {
    id: 'gram-n5-positions',
    track: 'N5',
    pattern: '[Place] の 上・下・中・前・後ろ・隣 に',
    meaning: 'Describing spatial positions accurately',
    formation: '[Landmark] の [上 / 下 / 中 / 前 / 後ろ / 隣 / 近く] に [Thing] が あります・います',
    explanation:
      'Location nouns behave like landmarks linked by の: 駅の隣 (next to the station), かばんの中 (inside the bag), 机の上 (on top of the desk). Pair them with に + あります/います to state where things are, or で when an action happens inside/in front of that spot.',
    examples: [
      {
        japanese: 'かばんの中に財布と鍵があります。',
        furigana: 'かばんのなかに さいふと かぎが あります。',
        romaji: 'Kaban no naka ni saifu to kagi ga arimasu.',
        english: 'Inside the bag there are a wallet and keys.',
      },
      {
        japanese: '郵便局は銀行のとなりにあります。',
        furigana: 'ゆうびんきょくは ぎんこうのとなりに あります。',
        romaji: 'Yūbinkyoku wa ginkō no tonari ni arimasu.',
        english: 'The post office is next to the bank.',
      },
    ],
    commonMistakes: [
      'Omitting の between the landmark and position word ("eki tonari ni" should be 駅の隣に).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-pos-1',
        prompt: 'Complete: "There is a cat under the desk."',
        japaneseCue: '机の [ ？ ] にねこがいます。',
        options: [
          { id: 'a', label: '下', sublabel: 'した · under / below' },
          { id: 'b', label: '上', sublabel: 'うえ · on top of' },
          { id: 'c', label: '中', sublabel: 'なか · inside' },
          { id: 'd', label: '隣', sublabel: 'となり · next to' },
        ],
        correctOptionId: 'a',
        explanation: '下 (した) means "under / below".',
      },
      {
        id: 'gp-n5-pos-2',
        prompt: 'Link landmark and position: "in front of the station":',
        japaneseCue: '駅 [ ？ ] 前にバス停があります。',
        options: [
          { id: 'a', label: 'の', sublabel: 'links landmark + position' },
          { id: 'b', label: 'を', sublabel: 'object marker' },
          { id: 'c', label: 'と', sublabel: 'and / with' },
          { id: 'd', label: 'も', sublabel: 'also' },
        ],
        correctOptionId: 'a',
        explanation: 'Always connect landmark + position noun using の: 駅の前に.',
      },
    ],
  },
  {
    id: 'gram-n5-counters',
    track: 'N5',
    pattern: '〜人・〜枚・〜本・〜つ・〜時間',
    meaning: 'Essential N5 Counters & Time Duration',
    formation: '[Object] を [Number + Counter] ください / 買います  |  [Duration] + [Verb]',
    explanation:
      'Japanese attaches specific counters to numbers: 〜人 for people (ひとり, ふたり, さんにん), 〜枚 for flat items (tickets/paper), 〜本 for long items (bottles/pens/umbrellas: いっぽん, にほん, さんぼん), and native 〜つ (ひとつ〜とお) for general items. Duration expressions (二時間, 三十分) do NOT take に!',
    examples: [
      {
        japanese: '切符を二枚と傘を一本買いました。',
        furigana: 'きっぷを にまいと かさを いっぽん かいました。',
        romaji: 'Kippu o nimai to kasa o ippon kaimashita.',
        english: 'I bought two tickets and one umbrella.',
      },
      {
        japanese: '毎日二時間日本語を勉強します。',
        furigana: 'まいにち にじかん にほんごを べんきょうします。',
        romaji: 'Mainichi nijikan Nihongo o benkyō shimasu.',
        english: 'I study Japanese for two hours every day.',
      },
    ],
    commonMistakes: [
      'Saying "ににん" for two people (always ふたり) or putting に after duration ("nijikan ni benkyō shimasu").',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-cnt-1',
        prompt: 'Order "two cups of coffee" using the native general counter:',
        japaneseCue: 'コーヒーを [ ？ ] お願いします。',
        options: [
          { id: 'a', label: 'ふたつ', sublabel: 'two (general counter)' },
          { id: 'b', label: 'ふたり', sublabel: 'two people' },
          { id: 'c', label: 'にまい', sublabel: 'two flat sheets' },
          { id: 'd', label: 'にじかん', sublabel: 'two hours' },
        ],
        correctOptionId: 'a',
        explanation: 'ひとつ (1), ふたつ (2), みっつ (3) count general items cleanly.',
      },
      {
        id: 'gp-n5-cnt-2',
        prompt: 'Count "three bottles of water" (水 + 本):',
        japaneseCue: '水を [ ？ ] 買いました。',
        options: [
          { id: 'a', label: 'さんぼん', sublabel: 'sound shift 3 + 本' },
          { id: 'b', label: 'さんほん', sublabel: 'missing ぼん shift' },
          { id: 'c', label: 'さんにん', sublabel: 'three people' },
          { id: 'd', label: 'さんまい', sublabel: 'three flat items' },
        ],
        correctOptionId: 'a',
        explanation: 'With 本 (ほん), 3 shifts to さんぼん (and 1 shifts to いっぽん).',
      },
    ],
  },
  {
    id: 'gram-n5-preferences',
    track: 'N5',
    pattern: '〜が 好きです / 嫌いです / 上手です / ほしいです',
    meaning: 'Expressing likes, dislikes, skill, and wanted objects',
    formation: '[Person] は [Noun] が 好きです / 嫌いです / 上手です / 下手です / ほしいです',
    explanation:
      'Words describing feelings, ability, or desire (好き = like, 嫌い = dislike, 上手 = good at, 下手 = poor at, ほしい = want [a thing]) mark the target noun with が rather than を! Note: 好き and 嫌い are な-adjectives, while ほしい is an い-adjective.',
    examples: [
      {
        japanese: '私は日本の音楽が好きです。でも、漢字がまだ少し苦手です。',
        furigana: 'わたしは にほんの おんがくが すきです。でも、かんじが まだ すこし にがてです。',
        romaji: 'Watashi wa Nihon no ongaku ga suki desu. Demo, kanji ga mada sukoshi nigate desu.',
        english: 'I like Japanese music. However, Kanji is still a little tough for me.',
      },
      {
        japanese: '新しい時計がほしいです。',
        furigana: 'あたらしい とけいが ほしいです。',
        romaji: 'Atarashii tokei ga hoshii desu.',
        english: 'I want a new watch.',
      },
    ],
    commonMistakes: [
      'Marking the liked or wanted object with を ("ongaku o suki desu")—always use が!',
      'Using 〜ほしい for actions ("tokei o kaitai" takes 〜たい, while nouns take 〜がほしい).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-pref-1',
        prompt: 'Choose the right particle: "My younger sister likes fruit."',
        japaneseCue: '妹は 果物 [ ？ ] 好きです。',
        options: [
          { id: 'a', label: 'が', sublabel: 'object of preference' },
          { id: 'b', label: 'を', sublabel: 'transitive action object' },
          { id: 'c', label: 'へ', sublabel: 'direction' },
          { id: 'd', label: 'で', sublabel: 'place / means' },
        ],
        correctOptionId: 'a',
        explanation: 'Adjectives of preference and ability like 好きです, 上手です, and ほしいです mark their target with が.',
      },
      {
        id: 'gp-n5-pref-2',
        prompt: 'Say "I want a new bicycle" (a noun object):',
        japaneseCue: '新しい自転車が [ ？ ]。',
        options: [
          { id: 'a', label: 'ほしいです', sublabel: 'want [noun]' },
          { id: 'b', label: 'ほしたいです', sublabel: 'wrong verb suffix' },
          { id: 'c', label: '好きでした', sublabel: 'liked (past)' },
          { id: 'd', label: '上手です', sublabel: 'skilled at' },
        ],
        correctOptionId: 'a',
        explanation: 'Use [Noun] が ほしいです to want an object, and [Verb stem] + たいです to want to do an action.',
      },
    ],
  },
  {
    id: 'gram-n5-sentence-connectors',
    track: 'N5',
    pattern: '〜て、〜 / 〜から / 〜が・けれど',
    meaning: 'Connecting actions in sequence, reasons, and contrast',
    formation: '[Verb 1 て-form]、[Verb 2]  |  [Reason] から、[Result]  |  [Clause 1] が、[Clause 2]',
    explanation:
      'Connect two actions in time order with て-form (起きて、朝ごはんを食べます). Give a polite reason with [Clause] から (雨が降っていますから、バスで行きます). Show gentle contrast ("but") with が or けれど(も).',
    examples: [
      {
        japanese: '図書館へ行って、本を借ります。',
        furigana: 'としょかんへ いって、ほんを かります。',
        romaji: 'Toshokan e itte, hon o karimasu.',
        english: 'I go to the library and borrow a book.',
      },
      {
        japanese: '明日はテストがありますから、今晩勉強します。',
        furigana: 'あしたは てすとが ありますから、こんばん べんきょうします。',
        romaji: 'Ashita wa tesuto ga arimasu kara, konban benkyō shimasu.',
        english: 'Because I have a test tomorrow, I will study tonight.',
      },
      {
        japanese: 'この靴は少し高いですが、とても軽いです。',
        furigana: 'この くつは すこし たかいですが、とても かるいです。',
        romaji: 'Kono kutsu wa sukoshi takai desu ga, totemo karui desu.',
        english: 'These shoes are a little expensive, but they are very light.',
      },
    ],
    commonMistakes: [
      'Putting the past tense on BOTH verbs in a て-sequence ("okimashita te tabemashita")—only the final verb carries the sentence tense!',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-conn-1',
        prompt: 'Connect sequential actions: "I get up, drink coffee, and go to school."',
        japaneseCue: '朝 [ ？ ]、コーヒーを飲んで、学校へ行きます。',
        options: [
          { id: 'a', label: '起きて', sublabel: 'て-form sequence' },
          { id: 'b', label: '起きます', sublabel: 'ends sentence prematurely' },
          { id: 'c', label: '起きた', sublabel: 'plain past' },
          { id: 'd', label: '起きない', sublabel: 'negative' },
        ],
        correctOptionId: 'a',
        explanation: 'Link sequential actions using the て-form (起きて、飲んで、行きます).',
      },
      {
        id: 'gp-n5-conn-2',
        prompt: 'Give a reason: "Because it is cold today, I will wear a warm coat."',
        japaneseCue: '今日は寒いです [ ？ ]、あたたかいコートを着ます。',
        options: [
          { id: 'a', label: 'から', sublabel: 'because / since' },
          { id: 'b', label: 'が', sublabel: 'but / contrast' },
          { id: 'c', label: 'より', sublabel: 'than' },
          { id: 'd', label: 'まで', sublabel: 'until' },
        ],
        correctOptionId: 'a',
        explanation: '[Reason] から connects cause to result.',
      },
    ],
  },
  {
    id: 'gram-n5-comparisons-frequency',
    track: 'N5',
    pattern: '〜より / 一番 & Frequency (いつも・よく・時々・あまり〜ません)',
    meaning: 'Simple comparisons, superlatives, and frequency adverbs',
    formation: 'A は B より [Adj] です  |  [Group] の中で [X] が一番 [Adj]  |  あまり [Negative Verb/Adj]',
    explanation:
      'Compare two nouns with A は B より [Adj] ("A is more [Adj] than B"), or ask with A と B とどちらが〜ですか. Pick the #1 item with 一番 (いちばん). Note that あまり (not very) and 全然 (not at all) MUST pair with a negative verb or negative adjective!',
    examples: [
      {
        japanese: 'バスより地下鉄のほうが速くて便利です。',
        furigana: 'ばすより ちかてつのほうが はやくて べんりです。',
        romaji: 'Basu yori chikatetsu no hō ga hayakute benri desu.',
        english: 'The subway is faster and more convenient than the bus.',
      },
      {
        japanese: '季節の中で秋が一番好きです。',
        furigana: 'きせつのなかで あきが いちばん すきです。',
        romaji: 'Kisetsu no naka de aki ga ichiban suki desu.',
        english: 'Among the seasons, I like autumn the best.',
      },
      {
        japanese: '夜はあまりコーヒーを飲みません。',
        furigana: 'よるは あまり こーひーを のみません。',
        romaji: 'Yoru wa amari kōhī o nomimasen.',
        english: 'I do not drink coffee very often at night.',
      },
    ],
    commonMistakes: [
      'Using あまり with a positive verb ("amari nomimasu")—あまり always requires a negative ending!',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-comp-1',
        prompt: 'Complete the negative frequency sentence: "I do not watch TV very much."',
        japaneseCue: 'テレビは あまり [ ？ ]。',
        options: [
          { id: 'a', label: '見ません', sublabel: 'negative required with あまり' },
          { id: 'b', label: '見ます', sublabel: 'positive mismatches あまり' },
          { id: 'c', label: '見ましょう', sublabel: 'let’s watch' },
          { id: 'd', label: '見たいです', sublabel: 'want to watch' },
        ],
        correctOptionId: 'a',
        explanation: 'Adverbs like あまり (not very) and 全然 (not at all) always take a negative ending.',
      },
      {
        id: 'gp-n5-comp-2',
        prompt: 'Complete the comparison: "Summer is hotter than spring."',
        japaneseCue: '夏は 春 [ ？ ] 暑いです。',
        options: [
          { id: 'a', label: 'より', sublabel: 'than (comparison)' },
          { id: 'b', label: 'から', sublabel: 'from' },
          { id: 'c', label: 'まで', sublabel: 'until' },
          { id: 'd', label: 'ほど', sublabel: 'N4 negative degree pattern' },
        ],
        correctOptionId: 'a',
        explanation: 'Use [Baseline] より to mean "more [adjective] than [Baseline]".',
      },
    ],
  },
  // --- Phase 5H: 4 Additional Core N5 Grammar Patterns ---
  {
    id: 'gram-n5-purpose-ni-iku',
    track: 'N5',
    pattern: '[Verb ます-stem] に 行く・来る・帰る',
    meaning: 'Go / come / return to do ~ (purpose of movement)',
    formation: '[Verb ます-stem / Event Noun] に 行きます・来ます・帰ります',
    explanation:
      'Attach に to a verb’s ます-stem (食べ → 食べに, 見 → 見に) or an activity noun (買い物に, 旅行に) before a motion verb to state the purpose of going or coming somewhere.',
    examples: [
      {
        japanese: '土曜日、友達とラーメンを食べに行きます。',
        furigana: 'どようび、ともだちと らーめんを たべに いきます。',
        romaji: 'Doyōbi, tomodachi to rāmen o tabe ni ikimasu.',
        english: 'On Saturday I am going to eat ramen with a friend.',
      },
      {
        japanese: '週末は京都へ旅行に行きたいです。',
        furigana: 'しゅうまつは きょうとへ りょこうに いきたいです。',
        romaji: 'Shūmatsu wa Kyōto e ryokō ni ikitai desu.',
        english: 'I want to go on a trip to Kyoto this weekend.',
      },
    ],
    commonMistakes: [
      'Using the dictionary form before に ("taberu ni ikimasu") instead of the ます-stem (食べに行きます).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-pni-1',
        prompt: 'Complete: "I went to the park to take photos" (撮る → 撮り):',
        japaneseCue: '公園へ 写真を [ ？ ] 行きました。',
        options: [
          { id: 'a', label: '撮りに', sublabel: 'ます-stem + に (purpose)' },
          { id: 'b', label: '撮るに', sublabel: 'dictionary form (incorrect)' },
          { id: 'c', label: '撮ってに', sublabel: 'て-form + に (incorrect)' },
          { id: 'd', label: '撮ったに', sublabel: 'past form (incorrect)' },
        ],
        correctOptionId: 'a',
        explanation: 'Drop ます from 撮ります → 撮り, then add に before 行きました.',
      },
      {
        id: 'gp-n5-pni-2',
        prompt: 'Complete: "Won’t you go eat lunch with me?" (食べる → 食べ):',
        japaneseCue: '一緒に 昼ごはんを [ ？ ] 行きませんか。',
        options: [
          { id: 'a', label: '食べに', sublabel: 'purpose of movement' },
          { id: 'b', label: '食べて', sublabel: 'sequence ("eat and go")' },
          { id: 'c', label: '食べるの', sublabel: 'nominalizer (wrong here)' },
          { id: 'd', label: '食べます', sublabel: 'ends clause early' },
        ],
        correctOptionId: 'a',
        explanation: 'Use [ます-stem] + に + 行きませんか to invite someone to go do something.',
      },
    ],
  },
  {
    id: 'gram-n5-te-kara',
    track: 'N5',
    pattern: '〜てから',
    meaning: 'After doing ~',
    formation: '[Verb 1 て-form] + から、[Verb 2]',
    explanation:
      'Attaching から after a verb’s て-form emphasizes clear step-by-step order ("right after finishing A, do B"). Just like regular て-sequences, only the final verb carries past tense.',
    examples: [
      {
        japanese: '朝起きてから、部屋の掃除をします。',
        furigana: 'あさ おきてから、へやの そうじを します。',
        romaji: 'Asa okite kara, heya no sōji o shimasu.',
        english: 'After waking up in the morning, I clean my room.',
      },
      {
        japanese: '五分ぐらい読んでから、となりの人と話してください。',
        furigana: 'ごふん ぐらい よんでから、となりの ひとと はなしてください。',
        romaji: 'Gofun gurai yonde kara, tonari no hito to hanashite kudasai.',
        english: 'After reading for about five minutes, please talk with the person next to you.',
      },
    ],
    commonMistakes: [
      'Putting から after the past 〜た form ("okita kara" means "because I woke up", not "after waking up").',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-tk-1',
        prompt: 'Say "Please eat after washing your hands" (洗う → 洗って):',
        japaneseCue: '手を [ ？ ] 食べてください。',
        options: [
          { id: 'a', label: '洗ってから', sublabel: 'て-form + から (after)' },
          { id: 'b', label: '洗うから', sublabel: 'reason ("because")' },
          { id: 'c', label: '洗いますから', sublabel: 'polite reason ("because")' },
          { id: 'd', label: '洗わないで', sublabel: 'without washing' },
        ],
        correctOptionId: 'a',
        explanation: 'Verb て-form + から means "after doing ~": 洗ってから.',
      },
      {
        id: 'gp-n5-tk-2',
        prompt: 'Say "After finishing homework, I will watch a movie" (終わる → 終わって):',
        japaneseCue: '宿題が [ ？ ] 映画を見ます。',
        options: [
          { id: 'a', label: '終わってから', sublabel: 'after finishing' },
          { id: 'b', label: '終わった前', sublabel: 'ungrammatical' },
          { id: 'c', label: '終わります', sublabel: 'breaks sentence' },
          { id: 'd', label: '終わる前に', sublabel: 'means "before finishing"' },
        ],
        correctOptionId: 'a',
        explanation: 'Use 終わってから to state that the movie comes after homework is done.',
      },
    ],
  },
  {
    id: 'gram-n5-mae-ni-ato-de',
    track: 'N5',
    pattern: '〜前に / 〜後で',
    meaning: 'Before ~ / After ~',
    formation: '[Noun] の / [Verb dictionary] 前に  |  [Noun] の / [Verb た-form] 後で',
    explanation:
      'To place an event in time relative to another, link nouns with の (授業の前に, 仕事の後で). With verbs, 前に always takes the dictionary form—even for past sentences—while 後で takes the plain past た-form.',
    examples: [
      {
        japanese: '寝る前に、少し本を読みます。',
        furigana: 'ねる まえに、すこし ほんを よみます。',
        romaji: 'Neru mae ni, sukoshi hon o yomimasu.',
        english: 'Before sleeping, I read a book for a little while.',
      },
      {
        japanese: '授業の後で、図書館へ行きました。',
        furigana: 'じゅぎょうの あとで、としょかんへ いきました。',
        romaji: 'Jugyō no ato de, toshokan e ikimashita.',
        english: 'After class, I went to the library.',
      },
    ],
    commonMistakes: [
      'Forgetting の after a noun ("shigoto ato de" should be 仕事の後で) or using 〜た before 前に.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-ma-1',
        prompt: 'Complete: "I want to study before tomorrow’s test."',
        japaneseCue: '明日のテスト [ ？ ] 前に勉強したいです。',
        options: [
          { id: 'a', label: 'の', sublabel: 'Noun + の + 前に' },
          { id: 'b', label: 'を', sublabel: 'direct object' },
          { id: 'c', label: 'で', sublabel: 'location' },
          { id: 'd', label: 'に', sublabel: 'time point' },
        ],
        correctOptionId: 'a',
        explanation: 'Always connect a noun to 前に or 後で with の: テストの前に.',
      },
      {
        id: 'gp-n5-ma-2',
        prompt: 'Complete: "After eating dinner, I watched TV" (食べる):',
        japaneseCue: '晩ごはんを [ ？ ] 後で、テレビを見ました。',
        options: [
          { id: 'a', label: '食べた', sublabel: 'plain past + 後で' },
          { id: 'b', label: '食べる', sublabel: 'dictionary form (used with 前に)' },
          { id: 'c', label: '食べて', sublabel: 'て-form (used with から)' },
          { id: 'd', label: '食べます', sublabel: 'polite non-past' },
        ],
        correctOptionId: 'a',
        explanation: '後で takes the plain past た-form of a verb: 食べた後で.',
      },
    ],
  },
  {
    id: 'gram-n5-ni-naru',
    track: 'N5',
    pattern: '〜になります / 〜くなります',
    meaning: 'Become ~ / Change of state',
    formation: '[Noun / な-adj] に なる  |  [い-adj drop い] く なる',
    explanation:
      'Use なる (polite: なります) to describe a natural change in age, time, season, or condition. Nouns and な-adjectives take に (八歳になりました, 静かになります), while い-adjectives replace い with く (寒くなりました).',
    examples: [
      {
        japanese: '妹は今年八歳になりました。',
        furigana: 'いもうとは ことし はっさいに なりました。',
        romaji: 'Imōto wa kotoshi hassai ni narimashita.',
        english: 'My younger sister turned eight this year.',
      },
      {
        japanese: '夜になると、少し寒くなります。',
        furigana: 'よるに なると、すこし さむく なります。',
        romaji: 'Yoru ni naru to, sukoshi samuku narimasu.',
        english: 'When night comes, it gets a little cold.',
      },
    ],
    commonMistakes: [
      'Using に with い-adjectives ("samui ni narimasu") instead of く (寒くなります).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n5-naru-1',
        prompt: 'Complete: "My room became quiet" (静か — な-adjective):',
        japaneseCue: '部屋が [ ？ ] なりました。',
        options: [
          { id: 'a', label: '静かに', sublabel: 'な-adj + に + なる' },
          { id: 'b', label: '静かく', sublabel: 'い-adj rule (incorrect)' },
          { id: 'c', label: '静かな', sublabel: 'pre-noun form' },
          { id: 'd', label: '静かで', sublabel: 'clause linker' },
        ],
        correctOptionId: 'a',
        explanation: 'Nouns and な-adjectives take に before なります: 静かになりました.',
      },
      {
        id: 'gp-n5-naru-2',
        prompt: 'Complete: "It is getting warm" (暖かい — い-adjective):',
        japaneseCue: 'だんだん [ ？ ] なります。',
        options: [
          { id: 'a', label: '暖かく', sublabel: 'drop い + く + なる' },
          { id: 'b', label: '暖かいに', sublabel: 'wrong particle' },
          { id: 'c', label: '暖かで', sublabel: 'wrong な-adj form' },
          { id: 'd', label: '暖かい', sublabel: 'missing く shift' },
        ],
        correctOptionId: 'a',
        explanation: 'For い-adjectives, replace the final い with く before なります: 暖かくなります.',
      },
    ],
  },
];
