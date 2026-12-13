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
    scenario:
      'Write a 3-sentence diary entry about where you went last weekend, what you did there, and how it felt.',
    targetPatterns: ['〜へ行きました', '〜で〜をしました', 'とても楽しかったです'],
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
