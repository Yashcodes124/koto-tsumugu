import type { JlptTrack } from '../../types/adventure';
import type { WritingPrompt } from '../../types/curriculum';

export const WRITING_PROMPTS: WritingPrompt[] = [
  {
    id: 'wr-f-msg-1',
    track: 'Foundation',
    kind: 'message',
    title: 'Quick Hello Message to a Friend',
    japaneseTitle: 'ともだちへのメッセージ',
    scenario:
      'Send a short friendly message introducing yourself to Hana and saying what you like to drink.',
    targetPatterns: ['わたしは〜です', '〜がすきです', 'よろしくおねがいします'],
    requiredKeywords: ['わたし', 'です'],
    checklist: [
      'Greet politely (こんにちは or はじめまして)',
      'State your name with わたしは [Name] です',
      'Mention one favorite drink or food',
    ],
    modelJapanese:
      'はじめまして！わたしはアレックスです。あたたかいおちゃがすきです。よろしくおねがいします。',
    modelRomaji:
      'Hajimemashite! Watashi wa Arekkusu desu. Atatakai ocha ga suki desu. Yoroshiku onegaishimasu.',
    modelEnglish:
      'Nice to meet you! I am Alex. I like warm green tea. Please treat me kindly.',
  },
  {
    id: 'wr-n5-diary-1',
    track: 'N5',
    kind: 'diary',
    title: 'Weekend Outing Diary Entry',
    japaneseTitle: 'しゅうまつの日記',
    learningObjective: 'Practice past-tense polite verbs (〜ました), action location marker で, and closing impressions.',
    instructions: 'Write 3–4 short sentences in past polite style describing where you went, what you did, and how it felt.',
    scenario:
      'Write a 3-sentence diary entry about where you went last weekend, what you did there, and how it felt.',
    targetPatterns: ['〜へ行きました', '〜で〜をしました', 'とても楽しかったです'],
    usefulVocabulary: [
      { japanese: '土曜日', reading: 'どようび', english: 'Saturday' },
      { japanese: '公園', reading: 'こうえん', english: 'park' },
      { japanese: '友達と', reading: 'ともだちと', english: 'with a friend' },
      { japanese: '楽しかった', reading: 'たのしかった', english: 'was fun' },
    ],
    requiredKeywords: ['ました', 'で'],
    checklist: [
      'Use past polite tense (〜ました)',
      'Mark the location of your action with で',
      'Close with an adjective describing the day (たのしかったです / おいしかったです)',
    ],
    modelJapanese:
      '土曜日に友達とさくら公園へ行きました。公園で写真を撮って、お弁当を食べました。天気もよくて、とても楽しかったです。',
    modelRomaji:
      'Doyōbi ni tomodachi to Sakura Kōen e ikimashita. Kōen de shashin o totte, obentō o tabemashita. Tenki mo yokute, totemo tanoshikatta desu.',
    modelEnglish:
      'On Saturday I went to Sakura Park with a friend. We took photos and ate bento at the park. The weather was nice too, and it was very fun.',
  },
  {
    id: 'wr-n5-intro',
    track: 'N5',
    kind: 'paragraph',
    title: 'N5 Self-Introduction Profile',
    japaneseTitle: 'じこしょうかい',
    learningObjective: 'Combine name, hometown or occupation, hobbies/likes, and polite greetings smoothly.',
    instructions: 'Write a 3–4 sentence polite introduction for a new Japanese study group.',
    scenario:
      'Introduce yourself to a Japanese conversation circle: share your name, where you are from or what you study/do, one hobby, and a polite closing.',
    targetPatterns: ['わたしは〜です', '〜から来ました', '趣味は〜です / 〜が好きです'],
    usefulVocabulary: [
      { japanese: 'はじめまして', reading: 'はじめまして', english: 'Nice to meet you' },
      { japanese: '学生', reading: 'がくせい', english: 'student' },
      { japanese: '日本語', reading: 'にほんご', english: 'Japanese language' },
      { japanese: 'よろしくお願いします', reading: 'よろしくおねがいします', english: 'Please treat me well' },
    ],
    requiredKeywords: ['は', 'です'],
    checklist: [
      'Open with はじめまして and state your name',
      'Share your city, school, or work using です',
      'Mention one hobby or favorite thing with が好きです',
      'Close politely with よろしくお願いします',
    ],
    modelJapanese:
      'はじめまして。わたしはみどりです。カナダから来ました。毎日少し日本語を勉強しています。料理と音楽が好きです。よろしくお願いします。',
    modelRomaji:
      'Hajimemashite. Watashi wa Midori desu. Kanada kara kimashita. Mainichi sukoshi Nihongo o benkyō shite imasu. Ryōri to ongaku ga suki desu. Yoroshiku onegaishimasu.',
    modelEnglish:
      'Nice to meet you. I am Midori. I came from Canada. Every day I study a little Japanese. I like cooking and music. Pleased to meet you.',
  },
  {
    id: 'wr-n5-routine',
    track: 'N5',
    kind: 'diary',
    title: 'My Everyday Routine',
    japaneseTitle: '毎日のスケジュール',
    learningObjective: 'Use time expressions with に, frequency adverbs, and present polite verbs (〜ます).',
    instructions: 'Write 3–4 sentences describing your morning, daytime activity, and evening routine.',
    scenario:
      'Describe a typical weekday: what time you wake up, how you travel to school or work, and what you do in the evening.',
    targetPatterns: ['〜時に起きます', '〜で〜へ行きます', '夜〜をします'],
    usefulVocabulary: [
      { japanese: '毎朝', reading: 'まいあさ', english: 'every morning' },
      { japanese: '電車で', reading: 'でんしゃで', english: 'by train' },
      { japanese: '午前 / 午後', reading: 'ごぜん / ごご', english: 'AM / PM' },
      { japanese: '寝ます', reading: 'ねます', english: 'go to sleep' },
    ],
    requiredKeywords: ['に', 'ます'],
    checklist: [
      'State at least two clock times marked with に',
      'Include a transportation method or action location',
      'Use present polite verbs (〜ます) consistently',
    ],
    modelJapanese:
      '毎朝七時に起きます。パンとコーヒーの朝ご飯を食べて、八時に電車で学校へ行きます。夜は本を読んで、十一時ごろ寝ます。',
    modelRomaji:
      'Maiasa shichiji ni okimasu. Pan to kōhī no asagohan o tabete, hachiji ni densha de gakkō e ikimasu. Yoru wa hon o yonde, jūichiji goro nemasu.',
    modelEnglish:
      'I wake up at seven every morning. After eating a breakfast of bread and coffee, I go to school by train at eight. At night I read a book and go to sleep around eleven.',
  },
  {
    id: 'wr-n5-family',
    track: 'N5',
    kind: 'paragraph',
    title: 'Describing Your Family or Close Friends',
    japaneseTitle: '家族や友達の紹介',
    learningObjective: 'Practice existence verbs (います), counters for people (〜人), and descriptive adjectives.',
    instructions: 'Write 3–4 sentences introducing two family members or close friends and what they like or do.',
    scenario:
      'Write a short paragraph telling a Japanese pen pal how many people are in your family (or circle) and describing one or two people.',
    targetPatterns: ['〜は〜人です', '〜に〜がいます', '〜が上手です / 好きです'],
    usefulVocabulary: [
      { japanese: '家族', reading: 'かぞく', english: 'family' },
      { japanese: '父 / 母', reading: 'ちち / はは', english: 'my father / my mother' },
      { japanese: '優しい', reading: 'やさしい', english: 'kind' },
      { japanese: '元気です', reading: 'げんきです', english: 'healthy / lively' },
    ],
    requiredKeywords: ['と', 'です'],
    checklist: [
      'List people using と or state a headcount',
      'Describe someone’s hobby, job, or personality',
      'Keep polite 〜です / 〜ます endings throughout',
    ],
    modelJapanese:
      'わたしの家族は三人です。父と母とわたしです。父は音楽が好きで、ギターが上手です。母はとても優しく、毎日花を育てています。',
    modelRomaji:
      'Watashi no kazoku wa sannin desu. Chichi to haha to watashi desu. Chichi wa ongaku ga suki de, gitā ga jōzu desu. Haha wa totemo yasashiku, mainichi hana o sodatete imasu.',
    modelEnglish:
      'There are three people in my family: my father, my mother, and me. My father likes music and is good at guitar. My mother is very kind and grows flowers every day.',
  },
  {
    id: 'wr-n5-place',
    track: 'N5',
    kind: 'paragraph',
    title: 'My Favorite Spot in Town',
    japaneseTitle: 'わたしの好きな場所',
    learningObjective: 'Combine location nouns (上, 下, 前, 近く), あります, and i-/na-adjective descriptions.',
    instructions: 'Write 3–4 sentences describing a favorite café, park, or library near your home or station.',
    scenario:
      'Describe a place in your neighborhood you enjoy visiting: say where it is, what it looks or feels like, and what you do there.',
    targetPatterns: ['〜の近くに〜があります', 'とても〜て、〜です', 'よくそこで〜ます'],
    usefulVocabulary: [
      { japanese: '近く', reading: 'ちかく', english: 'nearby' },
      { japanese: '静か', reading: 'しずか', english: 'quiet' },
      { japanese: '図書館', reading: 'としょかん', english: 'library' },
      { japanese: 'あります', reading: 'あります', english: 'there is (place/thing)' },
    ],
    requiredKeywords: ['に', 'あります'],
    checklist: [
      'Use あります to state where the place is located',
      'Include two descriptive adjectives (e.g., 静か, きれい, 新しい)',
      'Mention one activity you do there',
    ],
    modelJapanese:
      '駅の東口の近くに小さい図書館があります。中が明るくてとても静かです。私は毎週土曜日にそこで日本語の本を読みます。',
    modelRomaji:
      'Eki no higashiguchi no chikaku ni chiisai toshokan ga arimasu. Naka ga akarukute totemo shizuka desu. Watashi wa maishū doyōbi ni soko de Nihongo no hon o yomimasu.',
    modelEnglish:
      'There is a small library near the east exit of the station. Inside it is bright and very quiet. Every Saturday I read Japanese books there.',
  },
  {
    id: 'wr-n5-invite',
    track: 'N5',
    kind: 'message',
    title: 'Inviting a Friend for Weekend Tea',
    japaneseTitle: '週末のおさそいメッセージ',
    learningObjective: 'Use 〜ませんか to make a polite invitation and coordinate time and meeting spot.',
    instructions: 'Write a short friendly message inviting a classmate to study or have tea this weekend.',
    scenario:
      'Message your friend Sora to suggest meeting on Saturday or Sunday afternoon, naming both the time and place.',
    targetPatterns: ['〜ませんか', '〜時に〜で会いましょう', 'どうですか'],
    usefulVocabulary: [
      { japanese: '土曜日', reading: 'どようび', english: 'Saturday' },
      { japanese: '駅前', reading: 'えきまえ', english: 'in front of the station' },
      { japanese: '一緒（に）', reading: 'いっしょ（に）', english: 'together' },
      { japanese: '会いませんか', reading: 'あいませんか', english: 'won’t you meet?' },
    ],
    requiredKeywords: ['ませんか', 'に'],
    checklist: [
      'Suggest a specific day and time using に',
      'Make an invitation with 〜ませんか',
      'Propose a clear meeting spot (カフェ / 駅前 / 公園)',
    ],
    modelJapanese:
      'そらさん、こんにちは！今度の日曜日の午後二時に、駅前のカフェで一緒にお茶を飲みませんか。都合がよかったら、返事をください。',
    modelRomaji:
      'Sora-san, konnichiwa! Kondo no nichiyōbi no gogo niji ni, ekimae no kafe de issho ni ocha o nomimasen ka. Tsugō ga yokattara, henji o kudasai.',
    modelEnglish:
      'Hi Sora! Would you like to get tea together at 2:00 PM this coming Sunday at the café in front of the station? If that works for you, please let me know.',
  },
  {
    id: 'wr-n4-msg-1',
    track: 'N4',
    kind: 'message',
    title: 'Rescheduling a Dinner Meetup',
    japaneseTitle: '予定変更のメッセージ',
    scenario:
      'Message Ren to politely ask if you can move tonight’s meetup from 6:00 PM to 7:00 PM because work ran late.',
    targetPatterns: ['〜ので (reason)', '〜てもいいですか (permission)', 'すみません'],
    requiredKeywords: ['ので', 'いいですか'],
    checklist: [
      'Apologize briefly for the sudden change',
      'Explain the reason naturally with 〜ので or 〜から',
      'Ask permission politely with 〜てもいいですか',
    ],
    modelJapanese:
      'れんさん、すみません。今日の仕事が少し長引きそうなので、会う時間を七時に変えてもいいですか。駅に着いたら連絡します。',
    modelRomaji:
      'Ren-san, sumimasen. Kyō no shigoto ga sukoshi nagabikisō na node, au jikan o shichiji ni kaete mo ii desu ka. Eki ni tsuitara renraku shimasu.',
    modelEnglish:
      'Ren, I’m sorry. Since work looks like it will run a bit late today, may we move our meeting time to seven? I’ll message you when I reach the station.',
  },
  {
    id: 'wr-n4-para-1',
    track: 'N4',
    kind: 'paragraph',
    title: 'My Favorite Season in Japan',
    japaneseTitle: '好きな季節についての段落',
    scenario:
      'Write a short paragraph explaining which season you enjoy most, giving at least one conditional or experience example.',
    targetPatterns: ['〜になると', '〜ことがあります', '〜と思います'],
    requiredKeywords: ['と', '思います'],
    checklist: [
      'Name your favorite season clearly',
      'Use a natural seasonal conditional (〜になると)',
      'Conclude with a personal impression (〜と思います)',
    ],
    modelJapanese:
      '私が一番好きな季節は秋です。十月になると、涼しくなって山の木がきれいに赤くなります。去年京都へ行ったことがありますが、もみじの景色が最高でした。散歩するのに一番いい季節だと思います。',
    modelRomaji:
      'Watashi ga ichiban suki na kisetsu wa aki desu. Jūgatsu ni naru to, suzushiku natte yama no ki ga kirei ni akaku narimasu. Kyonen Kyōto e itta koto ga arimasu ga, momiji no keshiki ga saikō deshita. Sanpo suru no ni ichiban ii kisetsu da to omoimasu.',
    modelEnglish:
      'My favorite season is autumn. When October comes, it gets cool and the mountain trees turn a beautiful red. I visited Kyoto last year and the autumn leaves scenery was wonderful. I think it is the best season for walking.',
  },
  {
    id: 'wr-n3-para-1',
    track: 'N3',
    kind: 'paragraph',
    title: 'Balanced Opinion: Digital vs. Paper Notebooks',
    japaneseTitle: 'デジタルと紙のノートについての意見文',
    scenario:
      'Write a concise N3 opinion paragraph weighing both benefits and drawbacks of digital vs. paper study notes, then state your conclusion.',
    targetPatterns: ['〜一方で', '〜にとって', '〜ようにしている'],
    requiredKeywords: ['一方で', 'にとって'],
    checklist: [
      'Contrast two sides using 〜一方で',
      'Frame your personal learning perspective with 〜にとって',
      'Mention one habit you consciously keep (〜ようにしている / 〜ことにしている)',
    ],
    modelJapanese:
      'デジタルノートは検索しやすく持ち運びにも便利な一方で、漢字の細かい形が頭に入りにくいと感じることがある。私にとって、実際に手を動かして書く時間は理解を深めるために大切だ。そのため、授業中はデジタルで記録し、復習するときは紙のノートにまとめるようにしている。',
    modelRomaji:
      'Dejitaru nōto wa kensaku shiyasuku mochihakobi ni mo benri na ippō de, kanji no komakai katachi ga atama ni hairinikui to kanjiru koto ga aru. Watashi ni totte, jissai ni te o ugokashite kaku jikan wa rikai o fukameru tame ni taisetsu da. Sono tame, jugyōchū wa dejitaru de kiroku shi, fukushū suru toki wa kami no nōto ni matomeru yō ni shite iru.',
    modelEnglish:
      'While digital notes are easy to search and convenient to carry, on the other hand I sometimes feel fine Kanji shapes stick less well. For me, physically moving my hand to write is vital for deepening understanding. Therefore, I take notes digitally in class and make a point of summarizing in a paper notebook when reviewing.',
  },
  {
    id: 'wr-n3-diary-1',
    track: 'N3',
    kind: 'diary',
    title: 'Reflective Journal: Overcoming a Language Challenge',
    japaneseTitle: '学習の振り返り日記',
    scenario:
      'Write a reflective N3 diary entry describing a Japanese skill that used to feel hard, what helped you improve, and how it changed.',
    targetPatterns: ['〜ようになった', '〜おかげで', '〜わけではない'],
    requiredKeywords: ['ようになった', 'おかげで'],
    checklist: [
      'Describe a gradual improvement with 〜ようになった',
      'Credit a specific habit or person with 〜おかげで',
      'Stay modest and realistic using 〜わけではない',
    ],
    modelJapanese:
      '半年前は自然な速さの日本語がほとんど聞き取れなかったが、毎日短い会話を声に出して練習したおかげで、少しずつ内容がつかめるようになった。まだ全部理解できるわけではないけれど、前より自信を持って話せるようになったのがうれしい。',
    modelRomaji:
      'Hantoshi mae wa shizen na hayasa no Nihongo ga hotondo kikitorenakatta ga, mainichi mijikai kaiwa o koe ni dashite renshū shita okage de, sukoshi zutsu naiyō ga tsukameru yō ni natta. Mada zenbu rikai dekiru wake de wa nai keredo, mae yori jishin o motte hanaseru yō ni natta no ga ureshii.',
    modelEnglish:
      'Six months ago I could barely catch natural-speed Japanese, yet thanks to practicing short dialogues aloud every day, I gradually became able to grasp the meaning. It’s not that I understand everything yet, but I’m happy I can speak with more confidence than before.',
  },
];

export function getWritingByTrack(track: JlptTrack | 'All'): WritingPrompt[] {
  if (track === 'All') return WRITING_PROMPTS;
  return WRITING_PROMPTS.filter((item) => item.track === track);
}
