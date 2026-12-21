import type { GrammarEntry } from '../../types/curriculum';

export const N4_GRAMMAR: GrammarEntry[] = [
  // =========================================================================
  // Core N4 Entries (6 Original IDs Preserved & Minimally Refined)
  // =========================================================================
  {
    id: 'gram-n4-temoii-tewaikenai',
    track: 'N4',
    pattern: '〜てもいいですか / 〜てはいけません',
    meaning: 'May I ~? / Must not ~',
    formation: '[Verb て-form] + もいいですか (permission)  |  + はいけません (prohibition)',
    explanation:
      'Essential pair for polite permission and clear rules in temples, museums, trains, and offices. For い-adjectives use 〜くてもいい, and for な-adjectives/nouns use 〜でもいい.',
    examples: [
      {
        japanese: 'ここで写真を撮ってもいいですか。',
        furigana: 'ここで しゃしんを とっても いいですか。',
        romaji: 'Koko de shashin o totte mo ii desu ka.',
        english: 'May I take photos here?',
      },
      {
        japanese: '図書館で大きな声で話してはいけません。',
        furigana: 'としょかんで おおきな こえで はなしては いけません。',
        romaji: 'Toshokan de ōkina koe de hanashite wa ikemasen.',
        english: 'You must not speak loudly in the library.',
      },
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
    formation:
      'たら: [plain past + ら]  |  ば: Godan u→e+ば · Ichidan る→れば · する→すれば · 来る→くれば · い-adj い→ければ · な-adj/Noun なら  |  と: [plain non-past + と]  |  なら: [plain clause / Noun + なら]',
    explanation:
      'たら works for almost any "if/when" situation including requests; ば highlights a general condition ("provided that ~") and avoids requests unless the predicate is stative; と signals automatic or habitual results (never followed by requests); なら responds to context or what someone just mentioned.',
    examples: [
      {
        japanese: '駅に着いたら、電話してください。',
        furigana: 'えきに ついたら、でんわ して ください。',
        romaji: 'Eki ni tsuitara, denwa shite kudasai.',
        english: 'When you arrive at the station, please call me.',
      },
      {
        japanese: '春になると、桜が咲きます。',
        furigana: 'はるに なると、さくらが さきます。',
        romaji: 'Haru ni naru to, sakura ga sakimasu.',
        english: 'Whenever spring comes, cherry blossoms bloom.',
      },
      {
        japanese: '早めに出発すれば、会議に間に合います。',
        furigana: 'はやめに しゅっぱつ すれば、かいぎに まにあいます。',
        romaji: 'Hayame ni shuppatsu sureba, kaigi ni maniaimasu.',
        english: 'If we depart a little early, we will make it in time for the meeting.',
      },
      {
        japanese: '京都へ行くなら、古いお寺と神社がおすすめです。',
        furigana: 'きょうとへ いくなら、ふるい おてらと じんじゃが おすすめです。',
        romaji: 'Kyōto e iku nara, furui otera to jinja ga osusume desu.',
        english: 'If you are going to Kyoto, I recommend the old temples and shrines.',
      },
    ],
    commonMistakes: [
      'Using と before a request ("Eki ni tsuku to, denwa shite kudasai" is ungrammatical — use 着いたら).',
      'Forgetting that な-adjectives and nouns take なら (not ば) in the ば conditional (e.g., 安全なら, 休みなら).',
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
    formation:
      'Ichidan (Ru-verb): drop る + られる  |  Godan (U-verb): u-row → e-row + る  |  する → できる  |  来る → こられる',
    explanation:
      'Expresses ability or possibility, more concise in conversation than N5-bridge 〜ことができます. Notice that the direct object marker を frequently shifts to が with potential verbs (日本語が話せます). For Ichidan verbs, the potential form (〜られる) looks identical to the passive form, so context clarifies the meaning.',
    examples: [
      {
        japanese: 'ひらがなとカタカナが読めます。',
        furigana: 'ひらがなと カタカナが よめます。',
        romaji: 'Hiragana to Katakana ga yomemasu.',
        english: 'I can read Hiragana and Katakana.',
      },
      {
        japanese: 'ここは静かだから、よく眠れます。',
        furigana: 'ここは しずかだから、よく ねむれます。',
        romaji: 'Koko wa shizuka da kara, yoku nemuremasu.',
        english: 'Because it is quiet here, I can sleep well.',
      },
      {
        japanese: '明日のパーティーに来られますか。',
        furigana: 'あしたの パーティーに こられますか。',
        romaji: 'Ashita no pātī ni koraremasu ka.',
        english: 'Can you come to tomorrow’s party?',
      },
    ],
    commonMistakes: [
      'Using 食べる → 食べれる in formal writing/JLPT exams (use the full standard 食べられる).',
      'Confusing 来る’s potential form (こられる) with くる (plain) or きられる (wrong stem).',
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
    formation:
      '[Verb て-form] + あげる (I do for someone) · もらう (subject receives favor from に/から) · くれる (giver does kindly for me/my group)',
    explanation:
      'Japanese encodes perspective into every favor. Use くれる when someone acts kindly toward you or your in-group (giver marked with が/は); use もらう when the receiver is the sentence subject (giver marked with に/から).',
    examples: [
      {
        japanese: '友達が京都を案内してくれました。',
        furigana: 'ともだちが きょうとを あんない して くれました。',
        romaji: 'Tomodachi ga Kyōto o annai shite kuremashita.',
        english: 'My friend kindly showed me around Kyoto.',
      },
      {
        japanese: '先生に発音を直してもらいました。',
        furigana: 'せんせいに はつおんを なおして もらいました。',
        romaji: 'Sensei ni hatsuon o naoshite moraimashita.',
        english: 'I had my teacher correct my pronunciation.',
      },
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
    formation:
      'Godan (U-verb): a-row + れる / せる  |  Ichidan (Ru-verb): drop る + られる / させる  |  する → される / させる  |  来る → こられる / こさせる',
    explanation:
      'Passive expresses receiving an action (including "adversity passive" like 雨に降られた = got rained on). Causative expresses letting or making someone do an action (person marked with に for transitive verbs, を or に for intransitive verbs).',
    examples: [
      {
        japanese: '帰り道に雨に降られました。',
        furigana: 'かえりみちに あめに ふられました。',
        romaji: 'Kaerimichi ni ame ni furaremashita.',
        english: 'I got caught in the rain on the way home.',
      },
      {
        japanese: '先生は学生に自分の意見を発表させました。',
        furigana: 'せんせいは がくせいに じぶんの いけんを はっぴょう させました。',
        romaji: 'Sensei wa gakusei ni jibun no iken o happyō sasemashita.',
        english: 'The teacher had the students present their own opinions.',
      },
      {
        japanese: '部長に丁寧なメールを褒められました。',
        furigana: 'ぶちょうに ていねいな メールを ほめられました。',
        romaji: 'Buchō ni teinei na mēru o homeraremashita.',
        english: 'I was praised by the department manager for my polite email.',
      },
    ],
    commonMistakes: [
      'Forgetting that the agent of a passive verb is marked by に (雨に降られた).',
      'Applying Godan a-row rules to Ichidan verbs (use 食べられる / 食べさせる, not 食べれる / 食べせる).',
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
    formation: '[Plain Clause (Nouns/な-adj take だ)] + と 思います / 言いました',
    explanation:
      'Before the quotation particle と, verbs and adjectives switch to their plain (dictionary/short) forms even when the whole sentence stays polite. と思います expresses the speaker’s opinion; と言いました reports what someone said.',
    examples: [
      {
        japanese: '明日は晴れると思います。',
        furigana: 'あしたは はれると おもいます。',
        romaji: 'Ashita wa hareru to omoimasu.',
        english: 'I think it will be sunny tomorrow.',
      },
      {
        japanese: 'このお店は静かだと思います。',
        furigana: 'この おみせは しずかだと おもいます。',
        romaji: 'Kono omise wa shizuka da to omoimasu.',
        english: 'I think this shop is quiet.',
      },
      {
        japanese: '店員は「売り切れです」と言いました。',
        furigana: 'てんいんは 「うりきれです」と いいました。',
        romaji: 'Ten’in wa "urikire desu" to iimashita.',
        english: 'The shop clerk said, "It is sold out."',
      },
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

  // =========================================================================
  // A. Obligation & Necessity
  // =========================================================================
  {
    id: 'gram-n4-nakereba-naranai',
    track: 'N4',
    pattern: '〜なければならない / 〜なければいけない',
    meaning: 'Must / have to do ~',
    formation: '[Verb ない-form: drop い] + ければなりません / ければいけません (casual: 〜なきゃ)',
    explanation:
      'Literally "if you do not do ~, it won’t do." なければならない sounds slightly more formal or rule-based; なければいけない is common in everyday obligations. For い-adjectives use 〜くなければならない, and for nouns/な-adjectives use 〜でなければならない.',
    examples: [
      {
        japanese: '風邪が治るまで、毎日薬を飲まなければなりません。',
        furigana: 'かぜが なおるまで、まいにち くすりを のまなければ なりません。',
        romaji: 'Kaze ga naoru made, mainichi kusuri o nomanakereba narimasen.',
        english: 'Until my cold gets better, I must take medicine every day.',
      },
      {
        japanese: '明日は早いから、今夜のうちに準備しなければいけない。',
        furigana: 'あしたは はやいから、こんやのうちに じゅんび しなければ いけない。',
        romaji: 'Ashita wa hayai kara, kon’ya no uchi ni junbi shinakereba ikenai.',
        english: 'Tomorrow is early, so I have to prepare sometime tonight.',
      },
    ],
    commonMistakes: [
      'Forgetting to drop the final い from the ない-form before adding ければなりません (飲まない → 飲まなければ, not 飲まないければ).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-must-1',
        prompt: 'Complete "I have to study for the exam."',
        japaneseCue: '試験のために勉強 [ ？ ]。',
        options: [
          { id: 'a', label: 'してもいいです', sublabel: 'permission' },
          { id: 'b', label: 'しなければなりません', sublabel: 'obligation (must)' },
          { id: 'c', label: 'しなくてもいいです', sublabel: 'not necessary' },
          { id: 'd', label: 'したことがあります', sublabel: 'experience' },
        ],
        correctOptionId: 'b',
        explanation: 'する → しない → しなければなりません expresses obligation ("must do").',
      },
    ],
  },
  {
    id: 'gram-n4-nakutemoii',
    track: 'N4',
    pattern: '〜なくてもいい',
    meaning: 'Do not have to / it is okay not to ~',
    formation: '[Verb ない-form: drop い] + くてもいい(です)  |  い-adj 〜くなくてもいい  |  な-adj/Noun 〜じゃなくてもいい',
    explanation:
      'The logical counterpart to 〜なければならない and 〜てはいけません. It reassures someone that an action is optional rather than forbidden.',
    examples: [
      {
        japanese: '日曜日は早く起きなくてもいいです。',
        furigana: 'にちようびは はやく おきなくても いいです。',
        romaji: 'Nichiyōbi wa hayaku okinakute mo ii desu.',
        english: 'On Sundays, I do not have to wake up early.',
      },
      {
        japanese: '予約は電話じゃなくてもいいですか。',
        furigana: 'よやくは でんわ じゃなくても いいですか。',
        romaji: 'Yoyaku wa denwa ja nakute mo ii desu ka.',
        english: 'Is it okay if I do not make the reservation by phone?',
      },
    ],
    commonMistakes: [
      'Confusing 〜なくてもいい ("don’t have to") with 〜てはいけません ("must not / forbidden").',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-opt-1',
        prompt: 'Say "You don’t have to bring an umbrella today."',
        japaneseCue: '今日は傘を持って [ ？ ]。',
        options: [
          { id: 'a', label: 'きてはいけません', sublabel: 'must not bring' },
          { id: 'b', label: 'こなければなりません', sublabel: 'must bring' },
          { id: 'c', label: 'こなくてもいいです', sublabel: 'do not have to bring' },
          { id: 'd', label: 'きたほうがいいです', sublabel: 'had better bring' },
        ],
        correctOptionId: 'c',
        explanation: '来る → こない → こなくてもいいです means "you do not need to bring it."',
      },
    ],
  },

  // =========================================================================
  // D. Experience, Completion & Aspect
  // =========================================================================
  {
    id: 'gram-n4-ta-koto-ga-aru',
    track: 'N4',
    pattern: '〜たことがある',
    meaning: 'Have done ~ before (past experience)',
    formation: '[Verb た-form] + ことがあります / ありません',
    explanation:
      'States whether someone has ever experienced something in their life. Use it for notable or memorable experiences, not routine actions you did yesterday.',
    examples: [
      {
        japanese: '京都の旅館に泊まったことがあります。',
        furigana: 'きょうとの りょかんに とまった ことが あります。',
        romaji: 'Kyōto no ryokan ni tomatta koto ga arimasu.',
        english: 'I have stayed at a traditional ryokan in Kyoto before.',
      },
      {
        japanese: 'まだ日本の神社でお祭りを見たことがありません。',
        furigana: 'まだ にほんの じんじゃで おまつりを みた ことが ありません。',
        romaji: 'Mada Nihon no jinja de omatsuri o mita koto ga arimasen.',
        english: 'I have never seen a festival at a Japanese shrine yet.',
      },
    ],
    commonMistakes: [
      'Saying 昨日、映画を見たことがあります for a specific recent event (just use the past tense 昨日、映画を見ました).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-exp-1',
        prompt: 'Ask "Have you ever eaten bitter tea?"',
        japaneseCue: '苦いお茶を [ ？ ] ことがありますか。',
        options: [
          { id: 'a', label: '飲む', sublabel: 'dictionary form = sometimes' },
          { id: 'b', label: '飲んで', sublabel: 'て-form incorrect here' },
          { id: 'c', label: '飲まない', sublabel: 'negative non-past' },
          { id: 'd', label: '飲んだ', sublabel: 'た-form = past experience' },
        ],
        correctOptionId: 'd',
        explanation: 'Use the た-form before ことがあります to ask about past life experience.',
      },
    ],
  },
  {
    id: 'gram-n4-koto-ga-aru',
    track: 'N4',
    pattern: '〜ことがある',
    meaning: 'Sometimes do ~ (occasional occurrence)',
    formation: '[Verb dictionary form / ない-form] + ことがあります',
    explanation:
      'Contrast carefully with 〜たことがある! Using the dictionary form before ことがある means something happens occasionally or from time to time rather than once in the past.',
    examples: [
      {
        japanese: '忙しい時は、朝ごはんを食べないことがあります。',
        furigana: 'いそがしい ときは、あさごはんを たべない ことが あります。',
        romaji: 'Isogashii toki wa, asagohan o tabenai koto ga arimasu.',
        english: 'When I am busy, there are times when I do not eat breakfast.',
      },
      {
        japanese: '休みの日に、一人で美術館へ行くことがあります。',
        furigana: 'やすみの ひに、ひとりで びじゅつかんへ いく ことが あります。',
        romaji: 'Yasumi no hi ni, hitori de bijutsukan e iku koto ga arimasu.',
        english: 'On my days off, I sometimes go to the art museum alone.',
      },
    ],
    commonMistakes: [
      'Confusing 行くことがある ("sometimes go") with 行ったことがある ("have been before").',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-occ-1',
        prompt: 'Choose the form meaning "I sometimes get sleepy in meetings":',
        japaneseCue: '会議中に眠く [ ？ ] ことがあります。',
        options: [
          { id: 'a', label: 'なる', sublabel: 'dictionary form = sometimes' },
          { id: 'b', label: 'なった', sublabel: 'past = life experience' },
          { id: 'c', label: 'なって', sublabel: 'ungrammatical here' },
          { id: 'd', label: 'なり', sublabel: 'stem incorrect here' },
        ],
        correctOptionId: 'a',
        explanation: 'Dictionary form (なる) + ことがある expresses an occasional occurrence.',
      },
    ],
  },
  {
    id: 'gram-n4-ta-bakari-tokoro',
    track: 'N4',
    pattern: '〜たばかり / 〜たところ',
    meaning: 'Just finished doing ~',
    formation: '[Verb た-form] + ばかりです (feels recent)  |  + ところです (literally moments ago)',
    explanation:
      'Both mean "just did ~." 〜たところ describes something that literally just ended moments ago. 〜たばかり is subjective and can describe something days, weeks, or even months ago that still feels fresh to the speaker.',
    examples: [
      {
        japanese: 'さっき特急が駅に到着したところです。',
        furigana: 'さっき とっきゅうが えきに とうちゃく した ところです。',
        romaji: 'Sakki tokkyū ga eki ni tōchaku shita tokoro desu.',
        english: 'The limited express train just arrived at the station a moment ago.',
      },
      {
        japanese: '先月、新しい家に引っ越したばかりです。',
        furigana: 'せんげつ、あたらしい いえに ひっこした ばかりです。',
        romaji: 'Sengetsu, atarashii ie ni hikkoshita bakari desu.',
        english: 'I just moved into a new house last month.',
      },
    ],
    commonMistakes: [
      'Using 〜たところ for events last month or last year — use 〜たばかり instead for longer subjective timeframes.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-just-1',
        prompt: 'Say "I just arrived in Japan last week" (still feels fresh):',
        japaneseCue: '先週、日本に [ ？ ] ばかりです。',
        options: [
          { id: 'a', label: '来る', sublabel: 'non-past' },
          { id: 'b', label: '来た', sublabel: 'た-form + ばかり' },
          { id: 'c', label: '来て', sublabel: 'て-form' },
          { id: 'd', label: '来ない', sublabel: 'negative' },
        ],
        correctOptionId: 'b',
        explanation: 'た-form + ばかり expresses that a past event still feels very recent.',
      },
    ],
  },
  {
    id: 'gram-n4-te-shimau',
    track: 'N4',
    pattern: '〜てしまう（〜ちゃう / 〜じゃう）',
    meaning: 'Finish completely / accidentally end up doing ~',
    formation: '[Verb て-form] + しまう  (casual: 〜て→〜ちゃう, 〜で→〜じゃう)',
    explanation:
      'Has two common nuances: (1) complete, thorough completion ("finish reading the whole novel") and (2) regret or an unintended accident ("accidentally dropped my phone").',
    examples: [
      {
        japanese: 'この小説はとても面白かったので、全部読んでしまいました。',
        furigana: 'この しょうせつは とても おもしろかったので、ぜんぶ よんで しまいました。',
        romaji: 'Kono shōsetsu wa totemo omoshirokatta node, zenbu yonde shimaimashita.',
        english: 'This novel was so interesting that I finished reading all of it.',
      },
      {
        japanese: '駅の階段で荷物を落としてしまいました。',
        furigana: 'えきの かいだんで にもつを おとして しまいました。',
        romaji: 'Eki no kaidan de nimotsu o otoshite shimaimashita.',
        english: 'I accidentally dropped my luggage on the station stairs.',
      },
    ],
    commonMistakes: [
      'Forgetting the voiced casual contraction 〜じゃう after で-form verbs (飲んでしまう → 飲んじゃう, not 飲んちゃう).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-shimau-1',
        prompt: 'Express regret: "I accidentally forgot my homework."',
        japaneseCue: '宿題を [ ？ ]。',
        options: [
          { id: 'a', label: '忘れておきました', sublabel: 'in advance (unnatural)' },
          { id: 'b', label: '忘れてみます', sublabel: 'try forgetting' },
          { id: 'c', label: '忘れてしまいました', sublabel: 'regret / accident' },
          { id: 'd', label: '忘れてあります', sublabel: 'intentional state' },
        ],
        correctOptionId: 'c',
        explanation: 'てしまう naturally conveys unintended mistakes or regret.',
      },
    ],
  },

  // =========================================================================
  // E. Intention, Plans, Decisions & Volitional
  // =========================================================================
  {
    id: 'gram-n4-tsumori',
    track: 'N4',
    pattern: '〜つもりです',
    meaning: 'Intend to / plan to ~',
    formation: '[Verb dictionary form / ない-form] + つもりです',
    explanation:
      'States a firm personal intention or plan (matches Kyoto lesson "Wishes, Plans & Intentions"). Negate the verb before つもり (行かないつもりです = intend not to go) to express a plan to avoid doing something.',
    examples: [
      {
        japanese: '将来、日本語を使う仕事を続けるつもりです。',
        furigana: 'しょうらい、にほんごを つかう しごとを つづける つもりです。',
        romaji: 'Shōrai, Nihongo o tsukau shigoto o tsuzukeru tsumori desu.',
        english: 'In the future, I intend to continue a job where I use Japanese.',
      },
      {
        japanese: '明日は台風が来るので、出かけないつもりです。',
        furigana: 'あしたは たいふうが くるので、でかけない つもりです。',
        romaji: 'Ashita wa taifū ga kuru node, dekakenai tsumori desu.',
        english: 'Because a typhoon is coming tomorrow, I plan not to go out.',
      },
    ],
    commonMistakes: [
      'Using 〜つもりです for another person’s plan as a direct statement — attach そうです or と言っていました for third parties.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-tsumori-1',
        prompt: 'Say "I plan to NOT buy expensive souvenirs."',
        japaneseCue: '高いお土産は [ ？ ] つもりです。',
        options: [
          { id: 'a', label: '買わなかった', sublabel: 'past negative' },
          { id: 'b', label: '買って', sublabel: 'て-form' },
          { id: 'c', label: '買い', sublabel: 'stem' },
          { id: 'd', label: '買わない', sublabel: 'ない-form + つもり' },
        ],
        correctOptionId: 'd',
        explanation: 'Use the plain ない-form before つもりです to express an intention not to do something.',
      },
    ],
  },
  {
    id: 'gram-n4-yotei',
    track: 'N4',
    pattern: '〜予定です',
    meaning: 'Be scheduled to / plan to ~',
    formation: '[Verb dictionary form] + 予定です  |  [Noun の] + 予定です',
    explanation:
      'Focuses on fixed schedules, itineraries, meetings, or trips rather than purely private feelings. More objective and official than 〜つもりです.',
    examples: [
      {
        japanese: '会議は午後三時に終わる予定です。',
        furigana: 'かいぎは ごご さんじに おわる よていです。',
        romaji: 'Kaigi wa gogo sanji ni owaru yotei desu.',
        english: 'The meeting is scheduled to end at 3 p.m.',
      },
      {
        japanese: '来週、卒業の写真を撮る予定です。',
        furigana: 'らいしゅう、そつぎょうの しゃしんを とる よていです。',
        romaji: 'Raishū, sotsugyō no shashin o toru yotei desu.',
        english: 'Next week, we are scheduled to take graduation photos.',
      },
    ],
    commonMistakes: [
      'Forgetting の between a noun and 予定です (旅行の予定です, not 旅行予定です).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-yotei-1',
        prompt: 'Choose the correct particle before 予定です:',
        japaneseCue: '来月は大阪へ出張 [ ？ ] 予定です。',
        options: [
          { id: 'a', label: 'の', sublabel: 'noun + の + 予定' },
          { id: 'b', label: 'な', sublabel: 'for な-adjectives' },
          { id: 'c', label: 'に', sublabel: 'wrong connector' },
          { id: 'd', label: 'と', sublabel: 'wrong connector' },
        ],
        correctOptionId: 'a',
        explanation: 'Nouns connect to 予定です with の (出張の予定です).',
      },
    ],
  },
  {
    id: 'gram-n4-volitional-to-omou',
    track: 'N4',
    pattern: '〜ようと思う / 〜ようとする',
    meaning: 'Be thinking of doing / try to do ~',
    formation:
      'Volitional: Godan u→o+う · Ichidan る→よう · する→しよう · 来る→こよう  |  + と思う / + とする',
    explanation:
      '〜ようと思う (often 〜ようと思っています) expresses an emerging or ongoing intention ("I’m thinking of ~"). 〜ようとする expresses attempting an action or being on the verge of doing it.',
    examples: [
      {
        japanese: '今度の日曜日に部屋を片付けようと思っています。',
        furigana: 'こんどの にちようびに へやを かたづけようと おもっています。',
        romaji: 'Kondo no nichiyōbi ni heya o katazukeyō to omotte imasu.',
        english: 'I am thinking of tidying up my room this coming Sunday.',
      },
      {
        japanese: 'パソコンを充電しようとしましたが、故障していました。',
        furigana: 'パソコンを じゅうでん しようと しましたが、こしょう して いました。',
        romaji: 'Pasokon o jūden shiyō to shimashita ga, koshō shite imashita.',
        english: 'I tried to charge my computer, but it was broken.',
      },
    ],
    commonMistakes: [
      'Confusing 〜ようとする ("try to do / make an attempt") with 〜てみる ("try doing to see how it goes").',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-vol-1',
        prompt: 'Choose the volitional form of 調べる (Ichidan: to look up):',
        japaneseCue: '後で地図で [ ？ ] と思っています。',
        options: [
          { id: 'a', label: '調べろう', sublabel: 'wrong Godan pattern' },
          { id: 'b', label: '調べよう', sublabel: 'Ichidan drop る + よう' },
          { id: 'c', label: '調べそう', sublabel: 'appearance' },
          { id: 'd', label: '調べたろう', sublabel: 'wrong ending' },
        ],
        correctOptionId: 'b',
        explanation: 'Ichidan verbs form the volitional by dropping る and adding よう (調べよう).',
      },
    ],
  },
  {
    id: 'gram-n4-koto-ni-suru-naru',
    track: 'N4',
    pattern: '〜ことにする / 〜ことになる',
    meaning: 'Decide to ~ / It has been decided that ~',
    formation: '[Verb dictionary form / ない-form] + ことにする (own choice)  |  + ことになる (outside decision)',
    explanation:
      'Foundational N4 decision pair (expanded with 〜ようになる nuance contrasts in N3). ことにする highlights a personal choice; ことになる signals a rule, schedule, or decision made by others/circumstances.',
    examples: [
      {
        japanese: '健康のために、毎日運動することにしました。',
        furigana: 'けんこうの ために、まいにち うんどう する ことに しました。',
        romaji: 'Kenkō no tame ni, mainichi undō suru koto ni shimashita.',
        english: 'For my health, I decided to exercise every day.',
      },
      {
        japanese: '今度、東京の本社で働くことになりました。',
        furigana: 'こんど、とうきょうの ほんしゃで はたらく ことに なりました。',
        romaji: 'Kondo, Tōkyō no honsha de hataraku koto ni narimashita.',
        english: 'It has been decided that I will work at the Tokyo headquarters next.',
      },
    ],
    commonMistakes: [
      'Using ことにした for a company transfer or school rule imposed on you — use ことになった instead.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-dec-1',
        prompt: 'Report an external decision: "It was decided that the match is canceled."',
        japaneseCue: '試合は中止に [ ？ ] ことになりました。',
        options: [
          { id: 'a', label: 'した', sublabel: 'past personal choice' },
          { id: 'b', label: 'して', sublabel: 'て-form' },
          { id: 'c', label: 'する', sublabel: 'dictionary form + ことになる' },
          { id: 'd', label: 'しよう', sublabel: 'volitional' },
        ],
        correctOptionId: 'c',
        explanation: 'Use dictionary form (する) before ことになりました for an external decision.',
      },
    ],
  },

  // =========================================================================
  // G. Causative-Passive
  // =========================================================================
  {
    id: 'gram-n4-causative-passive',
    track: 'N4',
    pattern: 'Causative-Passive (〜させられる)',
    meaning: 'Be made to do ~ (reluctantly)',
    formation:
      'Godan: a-row + せられる (short: a-row + される, except 〜す verbs)  |  Ichidan: drop る + させられる  |  する → させられる  |  来る → こさせられる',
    explanation:
      'Combines causative ("make someone do") and passive ("have it done to you") to express being forced to do something you did not want to do. Short 〜される forms are very common in speech (待たされる, 飲まされる).',
    examples: [
      {
        japanese: '駅で三十分も待たされました。',
        furigana: 'えきで さんじゅっぷんも またされました。',
        romaji: 'Eki de sanjuppun mo matasaremashita.',
        english: 'I was made to wait for a whole thirty minutes at the station.',
      },
      {
        japanese: '部長に複雑な書類を全部直させられました。',
        furigana: 'ぶちょうに ふくざつな しょるいを ぜんぶ なおさせられました。',
        romaji: 'Buchō ni fukuzatsu na shorui o zenbu naosaseraremashita.',
        english: 'I was made to fix all the complicated documents by my manager.',
      },
    ],
    commonMistakes: [
      'Shortening 〜す verbs like 話す to 話される (that means plain passive "be spoken to") — keep the full 話させられる.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-cp-1',
        prompt: 'Choose the causative-passive of 歩く (to walk): "I was made to walk."',
        japaneseCue: '昨日、一時間も [ ？ ]。',
        options: [
          { id: 'a', label: '歩かれました', sublabel: 'plain passive' },
          { id: 'b', label: '歩かせました', sublabel: 'causative' },
          { id: 'c', label: '歩けました', sublabel: 'potential' },
          { id: 'd', label: '歩かされました', sublabel: 'causative-passive' },
        ],
        correctOptionId: 'd',
        explanation: 'Godan verb 歩く becomes 歩かせられる, commonly shortened to 歩かされる → 歩かされました.',
      },
    ],
  },

  // =========================================================================
  // H. Advice, Suggestions & Desires
  // =========================================================================
  {
    id: 'gram-n4-hou-ga-ii',
    track: 'N4',
    pattern: '〜たほうがいい / 〜ないほうがいい',
    meaning: 'Had better ~ / had better not ~ (advice)',
    formation: '[Verb た-form] + ほうがいいです  |  [Verb ない-form] + ほうがいいです',
    explanation:
      'Gives practical advice or recommendations (matches Kyoto lesson "Comparisons, Advice & Keigo Intro"). Use た-form even though the meaning refers to the present or future.',
    examples: [
      {
        japanese: '喉が痛い時は、温かいお茶を飲んだほうがいいです。',
        furigana: 'のどが いたい ときは、あたたかい おちゃを のんだ ほうが いいです。',
        romaji: 'Nodo ga itai toki wa, atatakai ocha o nonda hō ga ii desu.',
        english: 'When your throat hurts, you had better drink warm tea.',
      },
      {
        japanese: 'ここは危険ですから、夜に行かないほうがいいですよ。',
        furigana: 'ここは きけんですから、よるに いかない ほうが いいですよ。',
        romaji: 'Koko wa kiken desu kara, yoru ni ikanai hō ga ii desu yo.',
        english: 'It is dangerous here, so you had better not go at night.',
      },
    ],
    commonMistakes: [
      'Using the dictionary form (行くほうがいい) for direct personal advice — prefer た-form (行ったほうがいい) in standard N4.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-adv-1',
        prompt: 'Give advice: "You had better check the map first."',
        japaneseCue: '先に地図を [ ？ ] ほうがいいです。',
        options: [
          { id: 'a', label: '調べた', sublabel: 'た-form + ほうがいい' },
          { id: 'b', label: '調べる', sublabel: 'less standard here' },
          { id: 'c', label: '調べて', sublabel: 'ungrammatical' },
          { id: 'd', label: '調べ', sublabel: 'stem only' },
        ],
        correctOptionId: 'a',
        explanation: 'Use the た-form (調べた) before ほうがいいです to give affirmative advice.',
      },
    ],
  },
  {
    id: 'gram-n4-tara-dou',
    track: 'N4',
    pattern: '〜たらどうですか',
    meaning: 'Why don’t you ~? (gentle suggestion)',
    formation: '[Verb た-form] + らどうですか',
    explanation:
      'Offers a softer, friendlier suggestion than 〜たほうがいいです. Great when brainstorming solutions with a classmate or friend.',
    examples: [
      {
        japanese: 'わからない文法は、先生に相談したらどうですか。',
        furigana: 'わからない ぶんぽうは、せんせいに そうだん したら どうですか。',
        romaji: 'Wakaranai bunpō wa, sensei ni sōdan shitara dō desu ka.',
        english: 'Why don’t you ask the teacher about the grammar you do not understand?',
      },
      {
        japanese: '疲れているなら、少し休んだらどうですか。',
        furigana: 'つかれて いるなら、すこし やすんだら どうですか。',
        romaji: 'Tsukarete iru nara, sukoshi yasundara dō desu ka.',
        english: 'If you are tired, why don’t you take a short rest?',
      },
    ],
    commonMistakes: [
      'Using 〜たらどうですか bluntly to a senior boss — prefer 〜てはいかがでしょうか or a gentler indirect phrasing.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-sug-1',
        prompt: 'Suggest gently: "Why don’t you contact them by email?"',
        japaneseCue: 'メールで連絡 [ ？ ] どうですか。',
        options: [
          { id: 'a', label: 'すると', sublabel: 'automatic result' },
          { id: 'b', label: 'したら', sublabel: '〜たらどうですか' },
          { id: 'c', label: 'しても', sublabel: 'even if' },
          { id: 'd', label: 'して', sublabel: 'missing ら' },
        ],
        correctOptionId: 'b',
        explanation: 'する → した + らどうですか forms the friendly suggestion "why don’t you ~?".',
      },
    ],
  },
  {
    id: 'gram-n4-te-hoshii',
    track: 'N4',
    pattern: '〜てほしい / 〜ないでほしい',
    meaning: 'Want someone to do / not do ~',
    formation: '[Person に] + [Verb て-form] + ほしい  |  [Verb ない-form] + でほしい',
    explanation:
      'While 〜たい expresses what YOU want to do, 〜てほしい expresses what you want SOMEONE ELSE to do. Mark the other person with に.',
    examples: [
      {
        japanese: '友達に空港まで迎えに来てほしいです。',
        furigana: 'ともだちに くうこうまで むかえに きて ほしいです。',
        romaji: 'Tomodachi ni kūkō made mukae ni kite hoshii desu.',
        english: 'I want my friend to come pick me up at the airport.',
      },
      {
        japanese: '試験の前日は無理をしないでほしいです。',
        furigana: 'しけんの ぜんじつは むりを しないで ほしいです。',
        romaji: 'Shiken no zenjitsu wa muri o shinaide hoshii desu.',
        english: 'I want you not to overdo it the day before the exam.',
      },
    ],
    commonMistakes: [
      'Saying 〜てほしくない when you mean "I want you NOT to do it" — 〜ないでほしい is the natural way to request avoidance.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-hoshii-1',
        prompt: 'Express "I want you to tell me the result."',
        japaneseCue: '結果を私に伝えて [ ？ ]。',
        options: [
          { id: 'a', label: 'たいです', sublabel: 'my own action' },
          { id: 'b', label: 'おきたいです', sublabel: 'in advance' },
          { id: 'c', label: 'ほしいです', sublabel: 'someone else’s action' },
          { id: 'd', label: 'みます', sublabel: 'try doing' },
        ],
        correctOptionId: 'c',
        explanation: '〜てほしい expresses wanting another person to perform the action.',
      },
    ],
  },

  // =========================================================================
  // I. Reasons, Contrast & Explanations
  // =========================================================================
  {
    id: 'gram-n4-node',
    track: 'N4',
    pattern: '〜ので',
    meaning: 'Because / since (softer objective reason)',
    formation: '[Plain Verb / い-adj] + ので  |  [な-adj / Noun] + なので',
    explanation:
      'Contrasts with N5 〜から by sounding softer, more polite, and more objective — ideal for excuses, customer service, and workplace explanations.',
    examples: [
      {
        japanese: '具合が悪いので、今日は早く帰ります。',
        furigana: 'ぐあいが わるいので、きょうは はやく かえります。',
        romaji: 'Guai ga warui node, kyō wa hayaku kaerimasu.',
        english: 'Because I am feeling unwell, I am going home early today.',
      },
      {
        japanese: '今日は日曜日なので、道が込んでいます。',
        furigana: 'きょうは にちようび なので、みちが こんで います。',
        romaji: 'Kyō wa nichiyōbi na node, michi ga konde imasu.',
        english: 'Since today is Sunday, the roads are crowded.',
      },
    ],
    commonMistakes: [
      'Putting だ before ので with nouns and な-adjectives (use 静かなので / 日曜日なので, NOT 静かだので).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-node-1',
        prompt: 'Connect a noun politely with ので:',
        japaneseCue: '大雨 [ ？ ]、試合は中止になりました。',
        options: [
          { id: 'a', label: 'だので', sublabel: 'ungrammatical' },
          { id: 'b', label: 'なで', sublabel: 'missing の' },
          { id: 'c', label: 'でので', sublabel: 'ungrammatical' },
          { id: 'd', label: 'なので', sublabel: 'noun + なので' },
        ],
        correctOptionId: 'd',
        explanation: 'Nouns and な-adjectives connect to ので using なので.',
      },
    ],
  },
  {
    id: 'gram-n4-noni',
    track: 'N4',
    pattern: '〜のに',
    meaning: 'Even though / despite (unexpected contrast)',
    formation: '[Plain Verb / い-adj] + のに  |  [な-adj / Noun] + なのに',
    explanation:
      'Stronger and more emotional than N5 が/けれど: highlights surprise, frustration, or disappointment that the outcome did not match expectations.',
    examples: [
      {
        japanese: '熱心に準備したのに、テストは難しかったです。',
        furigana: 'ねっしんに じゅんび したのに、テストは むずかしかったです。',
        romaji: 'Nesshin ni junbi shita noni, tesuto wa muzukashikatta desu.',
        english: 'Even though I prepared earnestly, the test was difficult.',
      },
      {
        japanese: '春なのに、今日の気温はとても低いです。',
        furigana: 'はる なのに、きょうの きおんは とても ひくいです。',
        romaji: 'Haru na noni, kyō no kion wa totemo hikui desu.',
        english: 'Even though it is spring, today’s temperature is very low.',
      },
    ],
    commonMistakes: [
      'Using 〜のに before volitional suggestions or requests — use が or けれど for neutral contrast before requests.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-noni-1',
        prompt: 'Express frustration: "Even though I waited an hour, no reply came."',
        japaneseCue: '一時間も待った [ ？ ]、返事が来ません。',
        options: [
          { id: 'a', label: 'のに', sublabel: 'unexpected contrast' },
          { id: 'b', label: 'ので', sublabel: 'because' },
          { id: 'c', label: 'から', sublabel: 'because' },
          { id: 'd', label: 'なら', sublabel: 'if' },
        ],
        correctOptionId: 'a',
        explanation: 'のに expresses disappointment or surprise that something happened despite the first clause.',
      },
    ],
  },
  {
    id: 'gram-n4-shi',
    track: 'N4',
    pattern: '〜し、〜し',
    meaning: 'And besides / listing multiple reasons',
    formation: '[Plain Clause (Nouns/な-adj take だ)] + し',
    explanation:
      'Lists two or more qualities or reasons supporting a conclusion. It implies "not only A, and also B (among other things)."',
    examples: [
      {
        japanese: 'この旅館は景色もきれいだし、ごはんもおいしいです。',
        furigana: 'この りょかんは けしきも きれいだし、ごはんも おいしいです。',
        romaji: 'Kono ryokan wa keshiki mo kirei da shi, gohan mo oishii desu.',
        english: 'At this ryokan, the scenery is pretty, and besides, the food is delicious.',
      },
      {
        japanese: '雨も降っているし、風も強いし、今日は家にいましょう。',
        furigana: 'あめも ふって いるし、かぜも つよいし、きょうは いえに いましょう。',
        romaji: 'Ame mo futte iru shi, kaze mo tsuyoi shi, kyō wa ie ni imashō.',
        english: 'It’s raining and the wind is strong too, so let’s stay home today.',
      },
    ],
    commonMistakes: [
      'Forgetting だ after な-adjectives or nouns before し (きれいだし, not きれいし).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-shi-1',
        prompt: 'Choose the right form to list reasons with し:',
        japaneseCue: 'このアプリは [ ？ ]、値段も安いです。',
        options: [
          { id: 'a', label: '便利し', sublabel: 'missing だ' },
          { id: 'b', label: '便利だし', sublabel: 'な-adj + だ + し' },
          { id: 'c', label: '便利なだし', sublabel: 'extra な' },
          { id: 'd', label: '便利でし', sublabel: 'wrong connector' },
        ],
        correctOptionId: 'b',
        explanation: 'な-adjectives and nouns require だ before し (便利だし).',
      },
    ],
  },
  {
    id: 'gram-n4-ndesu',
    track: 'N4',
    pattern: '〜んです / 〜のです',
    meaning: 'Explanatory tone / giving or asking context',
    formation: '[Plain Verb / い-adj] + んです  |  [な-adj / Noun] + なんです',
    explanation:
      'One of the most frequent spoken N4 patterns. Adds nuance that you are explaining a reason behind an obvious situation, sharing background context, or gently asking why something is the case.',
    examples: [
      {
        japanese: 'どうして遅刻したんですか。',
        furigana: 'どうして ちこく したんですか。',
        romaji: 'Dōshite chikoku shita n desu ka.',
        english: 'Why is it that you were late?',
      },
      {
        japanese: 'すみません、電車が止まってしまったんです。',
        furigana: 'すみません、でんしゃが とまって しまったんです。',
        romaji: 'Sumimasen, densha ga tomatte shimatta n desu.',
        english: 'I’m sorry — the thing is, the train stopped.',
      },
    ],
    commonMistakes: [
      'Overusing 〜んです on flat neutral facts with no background context (e.g., first introducing your name without follow-up).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-ndesu-1',
        prompt: 'Ask for background context: "Are you free tomorrow?"',
        japaneseCue: '明日は [ ？ ] んですか。',
        options: [
          { id: 'a', label: '暇', sublabel: 'missing な' },
          { id: 'b', label: '暇だ', sublabel: 'wrong before んです' },
          { id: 'c', label: '暇な', sublabel: 'な-adj + な + んです' },
          { id: 'd', label: '暇で', sublabel: 'wrong connector' },
        ],
        correctOptionId: 'c',
        explanation: 'Before んです / のです, な-adjectives and nouns take な (暇なんです / 学生なんです).',
      },
    ],
  },

  // =========================================================================
  // J. Appearance, Hearsay & Possibility
  // =========================================================================
  {
    id: 'gram-n4-sou-appearance',
    track: 'N4',
    pattern: '〜そうです（様態）',
    meaning: 'Looks like / seems about to ~ (appearance)',
    formation:
      '[Verb ます-stem] + そう  |  [い-adj drop い] + そう (いい→よさそう, ない→なさそう)  |  [な-adj stem] + そう',
    explanation:
      'Conveys a visual impression or intuitive prediction right in front of you. Distinct in attachment from hearsay 〜そうです! With verbs it often means "looks about to happen."',
    examples: [
      {
        japanese: 'この甘いケーキはおいしそうですね。',
        furigana: 'この あまい ケーキは おいしそうですね。',
        romaji: 'Kono amai kēki wa oishisō desu ne.',
        english: 'This sweet cake looks delicious, doesn’t it?',
      },
      {
        japanese: '空が曇りですから、雨が降りそうです。',
        furigana: 'そらが くもりですから、あめが ふりそうです。',
        romaji: 'Sora ga kumori desu kara, ame ga furisō desu.',
        english: 'Since the sky is cloudy, it looks like it is about to rain.',
      },
    ],
    commonMistakes: [
      'Saying いいそう instead of よさそう for いい ("looks good"), or leaving い on い-adjectives (おいしそう, not おいしいそう).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-sou-app-1',
        prompt: 'Say "That bag looks heavy" (appearance):',
        japaneseCue: 'その荷物は [ ？ ] そうですね。',
        options: [
          { id: 'a', label: '重い', sublabel: 'dictionary form = hearsay' },
          { id: 'b', label: '重くて', sublabel: 'て-form' },
          { id: 'c', label: '重く', sublabel: 'adverb' },
          { id: 'd', label: '重', sublabel: 'drop い before そう' },
        ],
        correctOptionId: 'd',
        explanation: 'Drop final い from 重い to attach appearance そう → 重そうです.',
      },
    ],
  },
  {
    id: 'gram-n4-sou-hearsay',
    track: 'N4',
    pattern: '〜そうです（伝聞）',
    meaning: 'I heard that ~ (hearsay)',
    formation: '[Plain Clause (Nouns/な-adj take だ)] + そうです',
    explanation:
      'Separates clearly from appearance 〜そうです by taking the FULL plain form (including だ for nouns and な-adjectives). Reports information read in the news, forecast, or heard from someone else.',
    examples: [
      {
        japanese: '天気予報によると、明日は気温が下がるそうです。',
        furigana: 'てんきよほうに よると、あしたは きおんが さがる そうです。',
        romaji: 'Tenki yohō ni yoru to, ashita wa kion ga sagaru sō desu.',
        english: 'According to the weather forecast, I heard the temperature will drop tomorrow.',
      },
      {
        japanese: '新しい店員さんはとても親切だそうです。',
        furigana: 'あたらしい てんいんさんは とても しんせつだ そうです。',
        romaji: 'Atarashii ten’in-san wa totemo shinsetsu da sō desu.',
        english: 'I heard that the new store clerk is very kind.',
      },
    ],
    commonMistakes: [
      'Using 降りそうです ("looks about to rain") when quoting the weather forecast (use 降るそうです for hearsay).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-sou-hear-1',
        prompt: 'Report hearsay: "I heard that store’s food is delicious."',
        japaneseCue: 'あのお店の味は [ ？ ] そうです。',
        options: [
          { id: 'a', label: 'おいしい', sublabel: 'plain form = hearsay' },
          { id: 'b', label: 'おいし', sublabel: 'stem = appearance' },
          { id: 'c', label: 'おいしくて', sublabel: 'て-form' },
          { id: 'd', label: 'おいしかった', sublabel: 'means "was delicious"' },
        ],
        correctOptionId: 'a',
        explanation: 'Keep the final い (plain form おいしい) before hearsay そうです ("I heard it is delicious").',
      },
    ],
  },
  {
    id: 'gram-n4-mitai-youda',
    track: 'N4',
    pattern: '〜みたいだ / 〜ようだ',
    meaning: 'Seems like / looks like ~ (situational)',
    formation:
      'みたい: [Plain Verb/い-adj · な-adj/Noun stem] + みたいだ  |  よう: [Plain Verb/い-adj · な-adj な · Noun の] + ようだ',
    explanation:
      'Expresses a guess based on clues, sounds, or observations (expanded alongside N3 〜らしい in N3 grammar). みたいだ is casual and common in speech; ようだ is slightly more formal and written.',
    examples: [
      {
        japanese: '外が濡れているので、夜に雨が降ったみたいです。',
        furigana: 'そとが ぬれて いるので、よるに あめが ふった みたいです。',
        romaji: 'Soto ga nurete iru node, yoru ni ame ga futta mitai desu.',
        english: 'Because it is wet outside, it seems like it rained at night.',
      },
      {
        japanese: '風邪をひいたようですから、薬を飲んで休みます。',
        furigana: 'かぜを ひいた ようですから、くすりを のんで やすみます。',
        romaji: 'Kaze o hiita yō desu kara, kusuri o nonde yasumimasu.',
        english: 'It seems I caught a cold, so I will take medicine and rest.',
      },
    ],
    commonMistakes: [
      'Putting の before みたいだ with nouns (use 子供みたいだ, NOT 子供のみたいだ; only ようだ takes の).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-mitai-1',
        prompt: 'Choose the right connector between a noun and ようです:',
        japaneseCue: '外は台風 [ ？ ] ようです。',
        options: [
          { id: 'a', label: 'だ', sublabel: 'incorrect before よう' },
          { id: 'b', label: 'の', sublabel: 'noun + の + ようだ' },
          { id: 'c', label: 'な', sublabel: 'for な-adjectives' },
          { id: 'd', label: 'に', sublabel: 'wrong particle' },
        ],
        correctOptionId: 'b',
        explanation: 'Nouns connect to ようだ / ようです using の (台風のようです).',
      },
    ],
  },
  {
    id: 'gram-n4-kamoshirenai',
    track: 'N4',
    pattern: '〜かもしれない',
    meaning: 'Might / maybe ~ (possibility)',
    formation: '[Plain Verb / い-adj / な-adj stem / Noun] + かもしれません / かもしれない',
    explanation:
      'Expresses uncertainty (~50% or lower probability). Do NOT put だ between nouns or な-adjectives and かもしれません.',
    examples: [
      {
        japanese: '道が込んでいるので、少し遅刻するかもしれません。',
        furigana: 'みちが こんで いるので、すこし ちこく する かも しれません。',
        romaji: 'Michi ga konde iru node, sukoshi chikoku suru kamo shiremasen.',
        english: 'Because the road is crowded, I might be a little late.',
      },
      {
        japanese: 'この商品は売り切れかもしれません。',
        furigana: 'この しょうひんは うりきれ かも しれません。',
        romaji: 'Kono shōhin wa urikire kamo shiremasen.',
        english: 'This product might be sold out.',
      },
    ],
    commonMistakes: [
      'Inserting だ after nouns or な-adjectives (say 休みかもしれません, NOT 休みだかもしれません).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-kamo-1',
        prompt: 'Say "It might be quiet tomorrow."',
        japaneseCue: '明日は静か [ ？ ] しれません。',
        options: [
          { id: 'a', label: 'だかも', sublabel: 'extra だ' },
          { id: 'b', label: 'なかも', sublabel: 'extra な' },
          { id: 'c', label: 'かも', sublabel: 'no だ/な before かも' },
          { id: 'd', label: 'でかも', sublabel: 'wrong particle' },
        ],
        correctOptionId: 'c',
        explanation: 'な-adjectives and nouns attach directly to かもしれません without だ or な.',
      },
    ],
  },
  {
    id: 'gram-n4-deshou-hazu',
    track: 'N4',
    pattern: '〜でしょう / 〜はず',
    meaning: 'Probably ~ / expected to be ~',
    formation: '[Plain Clause (omit だ for Noun/な-adj with でしょう; use な/の with はず)] + でしょう / はずです',
    explanation:
      '〜でしょう (casual: 〜だろう) expresses a probable guess ("probably"). 〜はず expresses a stronger logical expectation based on a known schedule or rule (expanded with 〜わけだ in N3).',
    examples: [
      {
        japanese: 'きっと明日はいい景色が見られるでしょう。',
        furigana: 'きっと あしたは いい けしきが みられる でしょう。',
        romaji: 'Kitto ashita wa ii keshiki ga mirareru deshō.',
        english: 'Tomorrow we will probably be able to see lovely scenery.',
      },
      {
        japanese: 'もうすぐ荷物が届くはずです。',
        furigana: 'もうすぐ にもつが とどく はずです。',
        romaji: 'Mō sugu nimotsu ga todoku hazu desu.',
        english: 'The luggage should be arriving any minute now.',
      },
    ],
    commonMistakes: [
      'Saying 〜はずだと思います redundantly — はずです already conveys the speaker’s strong expectation.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-hazu-1',
        prompt: 'Express strong expectation: "Because he studied, he should pass."',
        japaneseCue: '毎日勉強したから、試験は大丈夫な [ ？ ]。',
        options: [
          { id: 'a', label: 'かもしれません', sublabel: 'weak possibility' },
          { id: 'b', label: 'ところでした', sublabel: 'almost happened' },
          { id: 'c', label: 'ばかりです', sublabel: 'just did' },
          { id: 'd', label: 'はずです', sublabel: 'logical expectation' },
        ],
        correctOptionId: 'd',
        explanation: 'はず expresses logical expectation backed by a concrete reason (毎日勉強したから).',
      },
    ],
  },

  // =========================================================================
  // K. States, Preparations, Direction & Simultaneous Actions
  // =========================================================================
  {
    id: 'gram-n4-te-aru-te-oku',
    track: 'N4',
    pattern: '〜てある / 〜ておく',
    meaning: 'Intentional result state / do in advance',
    formation: '[Transitive Verb て-form] + ある (is already done)  |  [Verb て-form] + おく (do ahead of time)',
    explanation:
      '〜てある extends N5 〜ている: it describes a state left intentionally by someone (object often marked with が). 〜ておく describes doing something now to prepare for later.',
    examples: [
      {
        japanese: 'ホテルの予約はもうしてあります。',
        furigana: 'ホテルの よやくは もう して あります。',
        romaji: 'Hoteru no yoyaku wa mō shite arimasu.',
        english: 'The hotel reservation has already been made.',
      },
      {
        japanese: '会議の前に、資料を読んでおきます。',
        furigana: 'かいぎの まえに、しりょうを よんで おきます。',
        romaji: 'Kaigi no mae ni, shiryō o yonde okimasu.',
        english: 'I will read the documents in advance before the meeting.',
      },
    ],
    commonMistakes: [
      'Using an intransitive verb with 〜てある (say 窓が開いている for "the window is open," not 開いてある; use 開けてある when intentionally opened).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-oku-1',
        prompt: 'Say "I will buy tickets in advance before the concert."',
        japaneseCue: 'コンサートの前に切符を買って [ ？ ]。',
        options: [
          { id: 'a', label: 'おきます', sublabel: 'do in advance' },
          { id: 'b', label: 'みます', sublabel: 'try doing' },
          { id: 'c', label: 'しまいます', sublabel: 'regret / finish' },
          { id: 'd', label: 'きました', sublabel: 'came / changed up to now' },
        ],
        correctOptionId: 'a',
        explanation: 'ておく expresses preparing something ahead of time for future use.',
      },
    ],
  },
  {
    id: 'gram-n4-te-iku-te-kuru',
    track: 'N4',
    pattern: '〜ていく / 〜てくる',
    meaning: 'Do and go / come to do (direction & change over time)',
    formation: '[Verb て-form] + いく (away / into the future)  |  + くる (toward speaker / up to now)',
    explanation:
      'Works both physically (moving away vs. approaching) and across time: 〜てくる tracks changes developing up to now; 〜ていく tracks changes continuing into the future.',
    examples: [
      {
        japanese: 'だんだん気温が高くなってきましたね。',
        furigana: 'だんだん きおんが たかく なって きましたね。',
        romaji: 'Dandan kion ga takaku natte kimashita ne.',
        english: 'The temperature has gradually been getting warmer, hasn’t it?',
      },
      {
        japanese: 'これからも日本の文化を勉強していきます。',
        furigana: 'これからも にほんの ぶんかを べんきょう して いきます。',
        romaji: 'Kore kara mo Nihon no bunka o benkyō shite ikimasu.',
        english: 'From now on as well, I will continue studying Japanese culture.',
      },
    ],
    commonMistakes: [
      'Mixing up temporal direction: use 〜てきた for a change up to the present, and 〜ていく for continuing into the future.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-ikukuru-1',
        prompt: 'Describe a change up to now: "It has started to get cold recently."',
        japaneseCue: '最近、寒く [ ？ ] ました。',
        options: [
          { id: 'a', label: 'なっていき', sublabel: 'future direction' },
          { id: 'b', label: 'なってき', sublabel: 'change up to now' },
          { id: 'c', label: 'なっておき', sublabel: 'in advance' },
          { id: 'd', label: 'なってみ', sublabel: 'try doing' },
        ],
        correctOptionId: 'b',
        explanation: 'なってきました tracks a gradual change moving up to the present moment.',
      },
    ],
  },
  {
    id: 'gram-n4-nagara',
    track: 'N4',
    pattern: '〜ながら',
    meaning: 'While doing ~ (simultaneous actions)',
    formation: '[Verb ます-stem] + ながら、[Main Verb]',
    explanation:
      'Shows that the SAME person performs two actions at the same time. The main action always goes at the end of the sentence.',
    examples: [
      {
        japanese: '音楽を聞きながら、ごはんを作っています。',
        furigana: 'おんがくを ききながら、ごはんを つくって います。',
        romaji: 'Ongaku o kikinagara, gohan o tsukutte imasu.',
        english: 'I am making a meal while listening to music.',
      },
      {
        japanese: 'アルバイトをしながら、大学で勉強しています。',
        furigana: 'アルバイトを しながら、だいがくで べんきょう して います。',
        romaji: 'Arubaito o shinagara, daigaku de benkyō shite imasu.',
        english: 'While working a part-time job, I am studying at university.',
      },
    ],
    commonMistakes: [
      'Using 〜ながら when two different people perform the actions (use 〜間に instead when subjects differ).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-nagara-1',
        prompt: 'Connect the stem of 歩く (to walk) with ながら:',
        japaneseCue: '[ ？ ] 電話してはいけません。',
        options: [
          { id: 'a', label: '歩くながら', sublabel: 'dictionary form incorrect' },
          { id: 'b', label: '歩いてながら', sublabel: 'て-form incorrect' },
          { id: 'c', label: '歩きながら', sublabel: 'ます-stem + ながら' },
          { id: 'd', label: '歩かながら', sublabel: 'negative stem incorrect' },
        ],
        correctOptionId: 'c',
        explanation: 'Drop ます from 歩きます to get 歩き, then add ながら → 歩きながら.',
      },
    ],
  },
  {
    id: 'gram-n4-tari-tari',
    track: 'N4',
    pattern: '〜たり〜たりする',
    meaning: 'Do things like ~ and ~',
    formation: '[Verb た-form + り]、[Verb た-form + り] + する  |  い-adj 〜かったり  |  な-adj/Noun 〜だったり',
    explanation:
      'Gives representative examples of actions or states without listing everything. Always finish the chain with a conjugated form of する (します / しました / したい).',
    examples: [
      {
        japanese: '週末はアニメを見たり、友達と運動したりします。',
        furigana: 'しゅうまつは アニメを みたり、ともだちと うんどう したり します。',
        romaji: 'Shūmatsu wa anime o mitari, tomodachi to undō shitari shimasu.',
        english: 'On weekends, I do things like watch anime and exercise with friends.',
      },
      {
        japanese: 'この部屋の気温は高かったり、低かったりします。',
        furigana: 'この へやの きおんは たかかったり、ひくかったり します。',
        romaji: 'Kono heya no kion wa takakattari, hikukattari shimasu.',
        english: 'The temperature in this room fluctuates between hot and cold.',
      },
    ],
    commonMistakes: [
      'Forgetting the closing する after the final 〜たり (never end a sentence directly with 〜たり).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-tari-1',
        prompt: 'Finish the pattern "I do things like reading novels and listening to music":',
        japaneseCue: '小説を読んだり、音楽を [ ？ ]。',
        options: [
          { id: 'a', label: '聞いてします', sublabel: 'wrong form' },
          { id: 'b', label: '聞くたりします', sublabel: 'dictionary form incorrect' },
          { id: 'c', label: '聞いたりです', sublabel: 'needs する, not です' },
          { id: 'd', label: '聞いたりします', sublabel: 'た-form + り + します' },
        ],
        correctOptionId: 'd',
        explanation: 'Every item uses た-form + り and the sentence concludes with する (します).',
      },
    ],
  },

  // =========================================================================
  // L. Change & Purpose
  // =========================================================================
  {
    id: 'gram-n4-you-ni-naru-suru',
    track: 'N4',
    pattern: '〜ようになる / 〜ようにする',
    meaning: 'Come to be able / make an effort to ~',
    formation: '[Verb dictionary / potential / ない-form] + ようになる (gradual change)  |  + ようにする (conscious habit)',
    explanation:
      'Foundational N4 pair (revisited in N3 contrast notes). 〜ようになる describes a new ability or habit developing over time; 〜ようにする describes actively trying to maintain a habit.',
    examples: [
      {
        japanese: '毎日練習して、漢字が少しずつ書けるようになりました。',
        furigana: 'まいにち れんしゅう して、かんじが すこしずつ かける ように なりました。',
        romaji: 'Mainichi renshū shite, kanji ga sukoshizutsu kakeru yō ni narimashita.',
        english: 'By practicing every day, I gradually became able to write kanji.',
      },
      {
        japanese: '健康のために、砂糖を減らすようにしています。',
        furigana: 'けんこうの ために、さとうを へらす ように して います。',
        romaji: 'Kenkō no tame ni, satō o herasu yō ni shite imasu.',
        english: 'For my health, I am trying to cut down on sugar.',
      },
    ],
    commonMistakes: [
      'Using 〜ようにする for something outside your control (e.g., forgetting naturally) — use 〜ようになる instead.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-youninaru-1',
        prompt: 'Say "I make an effort not to stay up late":',
        japaneseCue: '遅くまで起きない [ ？ ]。',
        options: [
          { id: 'a', label: 'ようにしています', sublabel: 'conscious effort' },
          { id: 'b', label: 'ようになりました', sublabel: 'natural change' },
          { id: 'c', label: 'ことにしました', sublabel: 'one-time decision' },
          { id: 'd', label: 'ことになりました', sublabel: 'external rule' },
        ],
        correctOptionId: 'a',
        explanation: 'ようにしています describes an ongoing conscious effort to maintain a habit.',
      },
    ],
  },
  {
    id: 'gram-n4-tame-ni-you-ni',
    track: 'N4',
    pattern: '〜ために / 〜ように',
    meaning: 'In order to ~ (volitional vs. non-volitional purpose)',
    formation: '[Volitional Verb / Noun の] + ために  |  [Potential / ない / Intransitive Verb] + ように',
    explanation:
      'Both translate as "so that / in order to." Use ために when you directly control the action (same subject) or with a noun (健康のために); use ように for goals you cannot force directly (e.g., "so that I can speak," "so that I don’t forget").',
    examples: [
      {
        japanese: '新しいパソコンを買うために、アルバイトをしています。',
        furigana: 'あたらしい パソコンを かう ために、アルバイトを して います。',
        romaji: 'Atarashii pasokon o kau tame ni, arubaito o shite imasu.',
        english: 'I am working a part-time job in order to buy a new computer.',
      },
      {
        japanese: '忘れないように、メモを書いておきました。',
        furigana: 'わすれない ように、メモを かいて おきました。',
        romaji: 'Wasurenai yō ni, memo o kaite okimashita.',
        english: 'I wrote a note in advance so that I would not forget.',
      },
    ],
    commonMistakes: [
      'Pairing a potential verb like 話せる or a negative like 忘れない with ために — use ように instead.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-purpose-1',
        prompt: 'Choose the right purpose connector before 話せる (potential):',
        japaneseCue: '日本語が話せる [ ？ ]、毎日練習します。',
        options: [
          { id: 'a', label: 'ために', sublabel: 'volitional verbs only' },
          { id: 'b', label: 'ように', sublabel: 'potential / non-volitional' },
          { id: 'c', label: 'ので', sublabel: 'because' },
          { id: 'd', label: 'のに', sublabel: 'even though' },
        ],
        correctOptionId: 'b',
        explanation: 'Potential verbs like 話せる require ように (not ために) for purpose.',
      },
    ],
  },

  // =========================================================================
  // M. Time Windows & Deadlines
  // =========================================================================
  {
    id: 'gram-n4-aida-uchini',
    track: 'N4',
    pattern: '〜間 / 〜間に / 〜うちに',
    meaning: 'During / while ~ (before the state changes)',
    formation:
      '[Verb ている / Noun の / い-adj / な-adj な] + 間 (throughout) · 間に (point during) · うちに (before it changes)',
    explanation:
      '〜間 marks an action spanning the whole period; 〜間に marks a single event occurring inside that window; 〜うちに urges you to act while a favorable condition still lasts.',
    examples: [
      {
        japanese: '赤ちゃんが寝ている間に、部屋を片付けました。',
        furigana: 'あかちゃんが ねて いる あいだに、へやを かたづけました。',
        romaji: 'Akachan ga nete iru aida ni, heya o katazukemashita.',
        english: 'While the baby was sleeping, I tidied up the room.',
      },
      {
        japanese: 'ごはんが温かいうちに、食べてください。',
        furigana: 'ごはんが あたたかい うちに、たべて ください。',
        romaji: 'Gohan ga atatakai uchi ni, tabete kudasai.',
        english: 'Please eat the meal while it is still warm.',
      },
    ],
    commonMistakes: [
      'Forgetting に after 間 when the second event is short or single (夏休みの間に, not 夏休みの間 for "I climbed Mt. Fuji once during summer break").',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-aida-1',
        prompt: 'Say "Please visit Kyoto while it is still bright":',
        japaneseCue: '明るいうちに [ ？ ]。',
        options: [
          { id: 'a', label: 'ずっと雨が降ります', sublabel: 'continuous weather' },
          { id: 'b', label: '毎日お寺にいました', sublabel: 'whole period' },
          { id: 'c', label: '帰りましょう', sublabel: 'act before it gets dark' },
          { id: 'd', label: '春になりました', sublabel: 'change statement' },
        ],
        correctOptionId: 'c',
        explanation: 'うちに naturally pairs with doing something before a condition changes (like getting dark).',
      },
    ],
  },
  {
    id: 'gram-n4-made-ni',
    track: 'N4',
    pattern: '〜までに',
    meaning: 'By ~ (deadline)',
    formation: '[Time Noun / Verb dictionary form] + までに',
    explanation:
      'Sharp contrast with N5 〜まで ("until", continuous action). 〜までに sets a hard deadline by which a single action must be completed.',
    examples: [
      {
        japanese: 'この領収書は金曜日までに受付に届けてください。',
        furigana: 'この りょうしゅうしょは きんようび までに うけつけに とどけて ください。',
        romaji: 'Kono ryōshūsho wa kin’yōbi made ni uketsuke ni todokete kudasai.',
        english: 'Please deliver this receipt to the reception desk by Friday.',
      },
      {
        japanese: '電車が出発するまでに、お茶を買います。',
        furigana: 'でんしゃが しゅっぱつ する までに、おちゃを かいます。',
        romaji: 'Densha ga shuppatsu suru made ni, ocha o kaimasu.',
        english: 'I will buy tea by the time the train departs.',
      },
    ],
    commonMistakes: [
      'Using まで for deadlines ("Submit the report until Friday" → 届ける is one-shot, so it MUST be 金曜日までに).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-madeni-1',
        prompt: 'Set a deadline: "Please reply by tomorrow."',
        japaneseCue: '明日 [ ？ ] 返事をください。',
        options: [
          { id: 'a', label: 'まで', sublabel: 'continuous "until"' },
          { id: 'b', label: 'ごろ', sublabel: 'approximate time' },
          { id: 'c', label: 'から', sublabel: 'starting from' },
          { id: 'd', label: 'までに', sublabel: 'deadline "by"' },
        ],
        correctOptionId: 'd',
        explanation: 'A one-time completed action (sending a reply) requires the deadline marker までに.',
      },
    ],
  },

  // =========================================================================
  // N. Nominalization & Noun-Modifying Clauses
  // =========================================================================
  {
    id: 'gram-n4-nominalization-koto-no',
    track: 'N4',
    pattern: '〜こと / 〜の（名詞化）',
    meaning: 'Turning verbs into nouns (gerund: "-ing")',
    formation: '[Verb dictionary form] + こと / の + は・が・を',
    explanation:
      'Allows a verb phrase to act as a sentence subject or object (e.g., 趣味は写真を撮ることです). の is preferred with perception verbs (見る・聞く・待つ) and adjectives like 好き/上手/早い; こと is required with ことができます / ことがあります / です.',
    examples: [
      {
        japanese: '私の趣味は古い小説を集めることです。',
        furigana: 'わたしの しゅみは ふるい しょうせつを あつめる ことです。',
        romaji: 'Watashi no shumi wa furui shōsetsu o atsumeru koto desu.',
        english: 'My hobby is collecting old novels.',
      },
      {
        japanese: '祖父は野菜を焼くのがとても上手です。',
        furigana: 'そふは やさいを やくのが とても じょうずです。',
        romaji: 'Sofu wa yasai o yaku no ga totemo jōzu desu.',
        english: 'My grandfather is very good at grilling vegetables.',
      },
    ],
    commonMistakes: [
      'Using a raw dictionary verb before が好きです or を忘れました (say 泳ぐのが好きです, NOT 泳ぐが好きです).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-nom-1',
        prompt: 'Nominalize the verb "making sweets" as the object of 好き:',
        japaneseCue: '甘いお菓子を作る [ ？ ] 好きです。',
        options: [
          { id: 'a', label: 'のが', sublabel: 'verb + の + が好き' },
          { id: 'b', label: 'が', sublabel: 'missing nominalizer' },
          { id: 'c', label: 'のを', sublabel: 'wrong particle with 好き' },
          { id: 'd', label: 'とは', sublabel: 'quotation particle' },
        ],
        correctOptionId: 'a',
        explanation: 'Nominalize with の, then mark the liked activity with が (作るのが好きです).',
      },
    ],
  },
  {
    id: 'gram-n4-relative-clauses',
    track: 'N4',
    pattern: 'Plain Form + Noun (修飾節)',
    meaning: 'Noun-modifying clauses ("the ~ that I did")',
    formation: '[Plain Clause (subject marked with が or の)] + [Noun]',
    explanation:
      'Japanese places descriptive clauses directly BEFORE the noun with no relative pronoun ("who/which/that"). Inside the modifying clause, replace は with が (or の).',
    examples: [
      {
        japanese: '昨日、書店で買った地図はとても便利でした。',
        furigana: 'きのう、しょてんで かった ちずは とても べんり でした。',
        romaji: 'Kinō, shoten de katta chizu wa totemo benri deshita.',
        english: 'The map I bought at the bookstore yesterday was very convenient.',
      },
      {
        japanese: '私が住んでいる近所は静かで安全です。',
        furigana: 'わたしが すんで いる きんじょは しずかで あんぜんです。',
        romaji: 'Watashi ga sunde iru kinjo wa shizuka de anzen desu.',
        english: 'The neighborhood where I live is quiet and safe.',
      },
    ],
    commonMistakes: [
      'Using は inside a noun-modifying clause (say 私が作った料理, NOT 私は作った料理).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-rel-1',
        prompt: 'Choose the right subject particle inside a relative clause:',
        japaneseCue: '姉 [ ？ ] 撮った写真はとてもきれいです。',
        options: [
          { id: 'a', label: 'は', sublabel: 'avoid inside modifying clause' },
          { id: 'b', label: 'が', sublabel: 'subject inside modifying clause' },
          { id: 'c', label: 'を', sublabel: 'direct object particle' },
          { id: 'd', label: 'へ', sublabel: 'direction particle' },
        ],
        correctOptionId: 'b',
        explanation: 'Use が (or の) instead of は for the subject inside a noun-modifying clause.',
      },
    ],
  },

  // =========================================================================
  // O. Restrictions, Emphasis & Everyday Compound Patterns
  // =========================================================================
  {
    id: 'gram-n4-shika-dake-bakari',
    track: 'N4',
    pattern: '〜しか〜ない / 〜だけ / 〜ばかり',
    meaning: 'Only ~ (negative nuance / neutral / "nothing but")',
    formation: '[Noun / Counter] + しか + [Negative Verb]  |  + だけ (neutral)  |  + ばかり (too much / nothing but)',
    explanation:
      'All three translate roughly to "only," with key emotional differences: だけ is neutral; しか〜ない stresses "only this little, not enough"; ばかり complains about doing or having almost exclusively one thing.',
    examples: [
      {
        japanese: 'お祭りまであと三日しかありません。',
        furigana: 'おまつりまで あと みっかしか ありません。',
        romaji: 'Omatsuri made ato mikka shika arimasen.',
        english: 'There are only three days left until the festival.',
      },
      {
        japanese: '弟は毎日アニメばかり見ています。',
        furigana: 'おとうとは まいにち アニメ ばかり みて います。',
        romaji: 'Otōto wa mainichi anime bakari mite imasu.',
        english: 'My younger brother watches nothing but anime every day.',
      },
    ],
    commonMistakes: [
      'Pairing しか with an affirmative verb (say 百円しかありません, NOT 百円しかあります).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-only-1',
        prompt: 'Complete "I have only 500 yen (not enough)":',
        japaneseCue: '財布に五百円しか [ ？ ]。',
        options: [
          { id: 'a', label: 'あります', sublabel: 'affirmative incorrect with しか' },
          { id: 'b', label: 'います', sublabel: 'animate verb' },
          { id: 'c', label: 'ありません', sublabel: 'negative required with しか' },
          { id: 'd', label: 'ありました', sublabel: 'affirmative past' },
        ],
        correctOptionId: 'c',
        explanation: 'しか always pairs with a negative predicate to convey "only / nothing more than."',
      },
    ],
  },
  {
    id: 'gram-n4-te-miru',
    track: 'N4',
    pattern: '〜てみる',
    meaning: 'Try doing ~ (to see what happens)',
    formation: '[Verb て-form] + みる / みます / みたいです',
    explanation:
      'Expresses testing or sampling something out of curiosity to see how it tastes, feels, or turns out — softer than 〜ようとする (making a serious attempt).',
    examples: [
      {
        japanese: '割引の商品を一度試してみたいです。',
        furigana: 'わりびきの しょうひんを いちど ためして みたいです。',
        romaji: 'Waribiki no shōhin o ichido tameshite mitai desu.',
        english: 'I would like to try out the discounted product once.',
      },
      {
        japanese: 'この新しいお茶を飲んでみてください。',
        furigana: 'この あたらしい おちゃを のんで みて ください。',
        romaji: 'Kono atarashii ocha o nonde mite kudasai.',
        english: 'Please try drinking this new tea.',
      },
    ],
    commonMistakes: [
      'Literally reading みる as "look at" — after a て-form, みる functions as an auxiliary meaning "give it a try."',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-temiru-1',
        prompt: 'Politely invite a friend: "Please try using this app."',
        japaneseCue: 'このアプリを使っ [ ？ ] ください。',
        options: [
          { id: 'a', label: 'ておいて', sublabel: 'in advance' },
          { id: 'b', label: 'てしまって', sublabel: 'finish / regret' },
          { id: 'c', label: 'てきて', sublabel: 'come back' },
          { id: 'd', label: 'てみて', sublabel: 'try doing' },
        ],
        correctOptionId: 'd',
        explanation: '使って + みて + ください politely invites someone to try using something.',
      },
    ],
  },
  {
    id: 'gram-n4-yasui-nikui-sugiru',
    track: 'N4',
    pattern: '〜やすい / 〜にくい / 〜すぎる',
    meaning: 'Easy to ~ / hard to ~ / too ~',
    formation:
      '[Verb ます-stem] + やすい / にくい / すぎる  |  [い-adj drop い / な-adj stem] + すぎる',
    explanation:
      'High-frequency compound suffixes that conjugate like い-adjectives (やすい/にくい) or Ichidan verbs (すぎる). Note that いい becomes よすぎる and ない becomes なさすぎる.',
    examples: [
      {
        japanese: 'この道は広くて安全なので、歩きやすいです。',
        furigana: 'この みちは ひろくて あんぜんなので、あるきやすいです。',
        romaji: 'Kono michi wa hirokute anzen na node, arukiyasui desu.',
        english: 'Because this street is wide and safe, it is easy to walk on.',
      },
      {
        japanese: 'このスープは塩が多すぎて、しょっぱいです。',
        furigana: 'この スープは しおが おおすぎて、しょっぱいです。',
        romaji: 'Kono sūpu wa shio ga ōsugite, shoppai desu.',
        english: 'This soup has too much salt and is too salty.',
      },
    ],
    commonMistakes: [
      'Keeping the final い of an い-adjective before すぎる (say 高すぎる, NOT 高いすぎる).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-yasui-1',
        prompt: 'Say "This pen is easy to write with":',
        japaneseCue: 'このペンは [ ？ ] です。',
        options: [
          { id: 'a', label: '書きやすい', sublabel: 'ます-stem + やすい' },
          { id: 'b', label: '書くやすい', sublabel: 'dictionary form incorrect' },
          { id: 'c', label: '書いてやすい', sublabel: 'て-form incorrect' },
          { id: 'd', label: '書かやすい', sublabel: 'negative stem incorrect' },
        ],
        correctOptionId: 'a',
        explanation: 'Use the ます-stem (書き) before やすい → 書きやすい (easy to write with).',
      },
    ],
  },
  {
    id: 'gram-n4-hajimeru-owaru-tsuzukeru',
    track: 'N4',
    pattern: '〜始める / 〜終わる / 〜続ける',
    meaning: 'Start / finish / continue doing ~',
    formation: '[Verb ます-stem] + 始める (begin) · 終わる (finish) · 続ける (keep doing)',
    explanation:
      'Cleanly attaches directly to the ます-stem of verbs to describe the phase of an activity (beginning, ending, or ongoing persistence).',
    examples: [
      {
        japanese: '三年前から日本語を勉強し始めました。',
        furigana: 'さんねんまえから にほんごを べんきょう しはじめました。',
        romaji: 'Sannen mae kara Nihongo o benkyō shihajimemashita.',
        english: 'I started studying Japanese three years ago.',
      },
      {
        japanese: 'この小説を読み終わったら、友達に貸します。',
        furigana: 'この しょうせつを よみおわったら、ともだちに かします。',
        romaji: 'Kono shōsetsu o yomiowattara, tomodachi ni kashimasu.',
        english: 'When I finish reading this novel, I will lend it to my friend.',
      },
    ],
    commonMistakes: [
      'Putting the dictionary form before 始める or 続ける (use 降り始めた, NOT 降る始めた).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-phase-1',
        prompt: 'Say "Please continue practicing every day":',
        japaneseCue: '毎日練習し [ ？ ] ください。',
        options: [
          { id: 'a', label: 'はじめて', sublabel: 'start doing' },
          { id: 'b', label: 'つづけて', sublabel: 'continue doing' },
          { id: 'c', label: 'おわって', sublabel: 'finish doing' },
          { id: 'd', label: 'すぎて', sublabel: 'do too much' },
        ],
        correctOptionId: 'b',
        explanation: '練習し (ます-stem) + 続けてください means "please continue practicing."',
      },
    ],
  },
  {
    id: 'gram-n4-kata-sa',
    track: 'N4',
    pattern: '〜方 / 〜さ',
    meaning: 'How to ~ / adjective noun (-ness)',
    formation: '[Verb ます-stem] + 方 (かた)  |  [い-adj drop い / な-adj stem] + さ (いい→よさ)',
    explanation:
      'Two indispensable word-building suffixes: 〜方 creates "the way of doing ~" nouns (乗り換え方 = how to transfer); 〜さ turns adjectives into measurable degree nouns (深さ = depth, 安全さ = safety).',
    examples: [
      {
        japanese: 'この道具の使い方を教えてください。',
        furigana: 'この どうぐの つかいかたを おしえて ください。',
        romaji: 'Kono dōgu no tsukaikata o oshiete kudasai.',
        english: 'Please teach me how to use this tool.',
      },
      {
        japanese: 'この海の深さはどのくらいですか。',
        furigana: 'この うみの ふかさは どのくらいですか。',
        romaji: 'Kono umi no fukasa wa dono kurai desu ka.',
        english: 'About how deep is this sea?',
      },
    ],
    commonMistakes: [
      'Keeping を before 〜方 (say 漢字の書き方, NOT 漢字を書く方 — the object takes の!).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-kata-1',
        prompt: 'Choose the right expression for "how to read this kanji":',
        japaneseCue: 'この漢字の [ ？ ] がわかりません。',
        options: [
          { id: 'a', label: '読む方', sublabel: 'dictionary form incorrect' },
          { id: 'b', label: '読んで方', sublabel: 'て-form incorrect' },
          { id: 'c', label: '読み方', sublabel: 'ます-stem + 方' },
          { id: 'd', label: '読みさ', sublabel: 'さ attaches to adjectives' },
        ],
        correctOptionId: 'c',
        explanation: 'Use the ます-stem (読み) + 方 to form the noun "how to read."',
      },
    ],
  },
  {
    id: 'gram-n4-zutsu-hodo',
    track: 'N4',
    pattern: '〜ずつ / 〜ほど',
    meaning: 'Each at a time / not as ~ as (degree)',
    formation: '[Quantity / Counter] + ずつ  |  [Noun / Verb] + ほど (+ negative for "not as ~ as")',
    explanation:
      '〜ずつ expresses equal distribution or steady increment (少しずつ = little by little). 〜ほど marks approximate degree or compares two things negatively (去年ほど寒くない = not as cold as last year).',
    examples: [
      {
        japanese: '新しい文法を毎日三つずつ覚えています。',
        furigana: 'あたらしい ぶんぽうを まいにち みっつずつ おぼえて います。',
        romaji: 'Atarashii bunpō o mainichi mittsu zutsu oboete imasu.',
        english: 'I am memorizing three new grammar points each day.',
      },
      {
        japanese: '今日のテストは前回のテストほど難しくありませんでした。',
        furigana: 'きょうの テストは ぜんかいの テストほど むずかしく ありませんでした。',
        romaji: 'Kyō no tesuto wa zenkai no tesuto hodo muzukashiku arimasen deshita.',
        english: 'Today’s test was not as difficult as the previous test.',
      },
    ],
    commonMistakes: [
      'Pairing 〜ほど comparisons with an affirmative adjective instead of 〜より (use AよりBの方が〜 for affirmative, AはBほど〜ない for negative).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-hodo-1',
        prompt: 'Complete "This winter is not as cold as last winter":',
        japaneseCue: '今年の冬は去年 [ ？ ] 寒くありません。',
        options: [
          { id: 'a', label: 'ずつ', sublabel: 'each at a time' },
          { id: 'b', label: 'より', sublabel: 'for affirmative comparison' },
          { id: 'c', label: 'しか', sublabel: 'only' },
          { id: 'd', label: 'ほど', sublabel: 'not as ~ as' },
        ],
        correctOptionId: 'd',
        explanation: 'ほど pairs with a negative predicate to express "not as ~ as ~."',
      },
    ],
  },
  {
    id: 'gram-n4-keigo-intro',
    track: 'N4',
    pattern: '敬語入門：お〜になる / いらっしゃる・いただく',
    meaning: 'Intro to honorific & humble polite speech',
    formation:
      'Honorific (elevates other): お + [ます-stem] + になる · いらっしゃる / おっしゃる  |  Humble (lowers self): お + [ます-stem] + する · いただく / うかがう',
    explanation:
      'Essential introduction to Japanese honorific (尊敬語) and humble (謙譲語) language matching the Kyoto lesson "Comparisons, Advice & Keigo Intro." Use honorifics for the listener’s or customer’s actions, and humble forms for your own actions toward them.',
    examples: [
      {
        japanese: '先生はもうお帰りになりました。',
        furigana: 'せんせいは もう おかえりに なりました。',
        romaji: 'Sensei wa mō okaeri ni narimashita.',
        english: 'The teacher has already gone home.',
      },
      {
        japanese: '荷物は私がお運びします。',
        furigana: 'にもつは わたしが おはこび します。',
        romaji: 'Nimotsu wa watashi ga ohakobi shimasu.',
        english: 'I will humbly carry the luggage for you.',
      },
    ],
    commonMistakes: [
      'Using honorific forms (いらっしゃいます / おっしゃいます) to describe your own actions — reserve them strictly for others.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n4-keigo-1',
        prompt: 'Choose the polite honorific expression for "The manager is in the office":',
        japaneseCue: '部長は今、事務所に [ ？ ]。',
        options: [
          { id: 'a', label: 'いらっしゃいます', sublabel: 'honorific of いる' },
          { id: 'b', label: 'おります', sublabel: 'humble (for self)' },
          { id: 'c', label: 'いただきます', sublabel: 'humble of 食べる/もらう' },
          { id: 'd', label: 'うかがいます', sublabel: 'humble of 聞く/行く' },
        ],
        correctOptionId: 'a',
        explanation: 'いらっしゃいます is the honorific equivalent of いる / 行く / 来る used for superiors or guests.',
      },
    ],
  },
];
