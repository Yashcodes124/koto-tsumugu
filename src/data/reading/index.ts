import type { JlptTrack } from '../../types/adventure';
import type { ReadingPassage } from '../../types/curriculum';
import { N4_NEW_READING_PASSAGES } from './n4';

export const READING_PASSAGES: ReadingPassage[] = [
  {
    id: 'read-f-morning',
    track: 'Foundation',
    title: 'Mochi’s Harbor Morning',
    japaneseTitle: 'もちの あさ',
    genre: 'Short Journal',
    paragraphs: [
      'おはようございます。わたしは もちです。きょうは いいてんきです。',
      'あさ、うみの ちかくの カフェで あたたかい おちゃを のみました。パンも たべました。とても おいしかったです。',
      'これから えきへ いって、ともだちの はなさんと あいます。',
    ],
    romajiParagraphs: [
      'Ohayō gozaimasu. Watashi wa Mochi desu. Kyō wa ii tenki desu.',
      'Asa, umi no chikaku no kafe de atatakai ocha o nomimashita. Pan mo tabemashita. Totemo oishikatta desu.',
      'Kore kara eki e itte, tomodachi no Hana-san to aimasu.',
    ],
    romajiSummary:
      'Ohayō gozaimasu. Watashi wa Mochi desu. Kyō wa ii tenki desu. Asa, umi no chikaku no kafe de atatakai ocha o nomimashita. Pan mo tabemashita. Totemo oishikatta desu. Kore kara eki e itte, tomodachi no Hana-san to aimasu.',
    englishParagraphs: [
      'Good morning. I am Mochi. The weather is nice today.',
      'In the morning, I drank warm green tea at a café near the sea. I also ate bread. It was very delicious.',
      'Next, I am going to the station to meet my friend Hana.',
    ],
    englishTranslation:
      'Good morning. I am Mochi. The weather is nice today. In the morning, I drank warm green tea at a café near the sea. I also ate bread. It was very delicious. Next, I am going to the station to meet my friend Hana.',
    glossary: [
      { term: 'ちかく', reading: 'ちかく', meaning: 'nearby / near' },
      { term: 'あたたかい', reading: 'あたたかい', meaning: 'warm' },
      { term: 'これから', reading: 'これから', meaning: 'from now / next' },
    ],
    questions: [
      {
        id: 'rq-f-1',
        prompt: 'What did Mochi drink at the seaside café?',
        options: [
          { id: 'a', label: 'Warm green tea' },
          { id: 'b', label: 'Iced coffee' },
          { id: 'c', label: 'Orange juice' },
          { id: 'd', label: 'Cold milk' },
        ],
        correctOptionId: 'a',
        explanation: 'The text says あたたかい おちゃを のみました (drank warm green tea).',
      },
      {
        id: 'rq-f-2',
        prompt: 'Where is Mochi heading next?',
        options: [
          { id: 'a', label: 'To the train station to meet Hana' },
          { id: 'b', label: 'To the library to borrow books' },
          { id: 'c', label: 'Home to sleep' },
          { id: 'd', label: 'To the supermarket' },
        ],
        correctOptionId: 'a',
        explanation: 'えきへ いって、ともだちの はなさんと あいます means going to the station to meet Hana.',
      },
    ],
  },
  {
    id: 'read-n5-weekend',
    track: 'N5',
    title: 'Saturday in Sakura District',
    japaneseTitle: 'さくら町の土曜日',
    genre: 'Everyday Essay',
    paragraphs: [
      '先週の土曜日、友達と二人でさくら公園へ行きました。駅の東口から公園まで歩いて十分ぐらいでした。',
      '公園の桜はもうたくさん咲いていました。私たちは木の下で写真を撮ったり、おいしいお弁当を食べたりしました。',
      '午後は少し雨が降ったので、近くの図書館に入って、静かに本を読みました。とても楽しい一日でした。',
    ],
    furiganaParagraphs: [
      'せんしゅう の どようび、 ともだち と ふたり で さくら こうえん へ いきました。 えき の ひがしぐち から こうえん まで あるいて じゅっぷん ぐらい でした。',
      'こうえん の さくら は もう たくさん さいて いました。 わたしたち は き の した で しゃしん を とったり、 おいしい おべんとう を たべたり しました。',
      'ごご は すこし あめ が ふった ので、 ちかく の としょかん に はいって、 しずかに ほん を よみました。 とても たのしい いちにち でした。',
    ],
    romajiParagraphs: [
      'Senshū no doyōbi, tomodachi to futari de Sakura Kōen e ikimashita. Eki no higashiguchi kara kōen made aruite juppun gurai deshita.',
      'Kōen no sakura wa mō takusan saite imashita. Watashitachi wa ki no shita de shashin o tottari, oishii obentō o tabetari shimashita.',
      'Gogo wa sukoshi ame ga futta node, chikaku no toshokan ni haitte, shizuka ni hon o yomimashita. Totemo tanoshii ichinichi deshita.',
    ],
    romajiSummary:
      'Senshū no doyōbi, tomodachi to futari de Sakura Kōen e ikimashita. Eki no higashiguchi kara kōen made aruite juppun gurai deshita. Kōen no sakura wa mō takusan saite imashita. Watashitachi wa ki no shita de shashin o tottari, oishii obentō o tabetari shimashita. Gogo wa sukoshi ame ga futta node, chikaku no toshokan ni haitte, shizuka ni hon o yomimashita. Totemo tanoshii ichinichi deshita.',
    englishParagraphs: [
      'Last Saturday, my friend and I went together to Sakura Park. It took about ten minutes on foot from the station’s east exit to the park.',
      'Many cherry blossoms were already blooming there. We took photos under the trees and ate a delicious bento.',
      'Because it rained a little in the afternoon, we went into a nearby library and read books quietly. It was a very fun day.',
    ],
    englishTranslation:
      'Last Saturday, my friend and I went together to Sakura Park. It took about ten minutes on foot from the station’s east exit to the park. Many cherry blossoms were already blooming there. We took photos under the trees and ate a delicious bento. Because it rained a little in the afternoon, we went into a nearby library and read books quietly. It was a very fun day.',
    glossary: [
      { term: '東口', reading: 'ひがしぐち', meaning: 'east exit' },
      { term: '咲いていました', reading: 'さいていました', meaning: 'were blooming' },
      { term: 'お弁当', reading: 'おべんとう', meaning: 'boxed lunch' },
      { term: '〜たり〜たり', reading: 'たり〜たり', meaning: 'doing things like ~ and ~ (extension)' },
      { term: '〜ので', reading: 'ので', meaning: 'because / since (softer than から, extension)' },
    ],
    questions: [
      {
        id: 'rq-n5-1',
        prompt: 'How did the friends travel from the station’s east exit to the park?',
        options: [
          { id: 'a', label: 'About 5 minutes by taxi' },
          { id: 'b', label: 'About 10 minutes by bus' },
          { id: 'c', label: 'About 20 minutes by bicycle' },
          { id: 'd', label: 'About 10 minutes on foot' },
        ],
        correctOptionId: 'd',
        explanation: '歩いて十分ぐらいでした states it was about ten minutes walking.',
      },
      {
        id: 'rq-n5-2',
        prompt: 'Why did they go into the library in the afternoon?',
        options: [
          { id: 'a', label: 'Because it started raining a little' },
          { id: 'b', label: 'Because the park closed early' },
          { id: 'c', label: 'Because they had an exam tomorrow' },
          { id: 'd', label: 'Because they wanted to meet Ren' },
        ],
        correctOptionId: 'a',
        explanation: '午後は少し雨が降ったので gives the reason ("because it rained a little in the afternoon").',
      },
      {
        id: 'rq-n5-3',
        prompt: 'What did the friends do under the park trees?',
        options: [
          { id: 'a', label: 'They read newspapers and drank coffee' },
          { id: 'b', label: 'They took photos and ate boxed lunches' },
          { id: 'c', label: 'They practiced writing Kanji in notebooks' },
          { id: 'd', label: 'They waited for an evening train' },
        ],
        correctOptionId: 'b',
        explanation: '木の下で写真を撮ったり、おいしいお弁当を食べたりしました means they took photos and ate bento under the trees.',
      },
    ],
  },
  {
    id: 'read-n5-college',
    track: 'N5',
    title: 'Kenji’s University Day',
    japaneseTitle: '大学の一日',
    genre: 'Campus Journal',
    paragraphs: [
      'わたしは大学生です。月曜日から金曜日まで、毎日電車で大学へ通っています。',
      '午前の授業は九時に始まります。教室で日本語と歴史を勉強します。十二時半に友達と食堂で昼ごはんを食べます。カレーライスが安くておいしいです。',
      '午後は図書館で宿題をして、四時ごろ家に帰ります。毎日忙しいですが、大学生活はとても楽しいです。',
    ],
    furiganaParagraphs: [
      'わたし は だいがくせい です。 げつようび から きんようび まで、 まいにち でんしゃ で だいがく へ かよっています。',
      'ごぜん の じゅぎょう は くじ に はじまります。 きょうしつ で にほんご と れきし を べんきょう します。 じゅうにじはん に ともだち と しょくどう で ひるごはん を たべます。 かれーらいす が やすくて おいしい です。',
      'ごご は としょかん で しゅくだい を して、 よじ ごろ いえ に かえります。 まいにち いそがしい です が、 だいがく せいかつ は とても たのしい です。',
    ],
    romajiParagraphs: [
      'Watashi wa daigakusei desu. Getsuyōbi kara kin’yōbi made, mainichi densha de daigaku e kayotte imasu.',
      'Gozen no jugyō wa kuji ni hajimarimasu. Kyōshitsu de Nihongo to rekishi o benkyō shimasu. Jūnijihan ni tomodachi to shokudō de hirugohan o tabemasu. Karē raisu ga yasukute oishii desu.',
      'Gogo wa toshokan de shukudai o shite, yoji goro ie ni kaerimasu. Mainichi isogashii desu ga, daigaku seikatsu wa totemo tanoshii desu.',
    ],
    romajiSummary:
      'Watashi wa daigakusei desu. Getsuyōbi kara kin’yōbi made, mainichi densha de daigaku e kayotte imasu. Gozen no jugyō wa kuji ni hajimarimasu. Kyōshitsu de Nihongo to rekishi o benkyō shimasu. Jūnijihan ni tomodachi to shokudō de hirugohan o tabemasu. Karē raisu ga yasukute oishii desu. Gogo wa toshokan de shukudai o shite, yoji goro ie ni kaerimasu. Mainichi isogashii desu ga, daigaku seikatsu wa totemo tanoshii desu.',
    englishParagraphs: [
      'I am a university student. From Monday to Friday, I commute to university by train every day.',
      'Morning classes start at nine o’clock. I study Japanese and history in the classroom. At 12:30, I eat lunch with my friends in the cafeteria. The curry rice is inexpensive and delicious.',
      'In the afternoon I do homework at the library and go home around four o’clock. Every day is busy, but university life is very enjoyable.',
    ],
    englishTranslation:
      'I am a university student. From Monday to Friday, I commute to university by train every day. Morning classes start at nine o’clock. I study Japanese and history in the classroom. At 12:30, I eat lunch with my friends in the cafeteria. The curry rice is inexpensive and delicious. In the afternoon I do homework at the library and go home around four o’clock. Every day is busy, but university life is very enjoyable.',
    glossary: [
      { term: '通っています', reading: 'かよっています', meaning: 'commute regularly' },
      { term: '授業', reading: 'じゅぎょう', meaning: 'class / lesson' },
      { term: '食堂', reading: 'しょくどう', meaning: 'cafeteria / dining hall' },
      { term: '歴史', reading: 'れきし', meaning: 'history (extension word)' },
      { term: '大学生活', reading: 'だいがくせいかつ', meaning: 'university life' },
    ],
    questions: [
      {
        id: 'rq-n5-college-1',
        prompt: 'How does Kenji travel to university?',
        options: [
          { id: 'a', label: 'By bus after lunch' },
          { id: 'b', label: 'On foot with classmates' },
          { id: 'c', label: 'By train every weekday' },
          { id: 'd', label: 'By car only on Mondays' },
        ],
        correctOptionId: 'c',
        explanation: '月曜日から金曜日まで、毎日電車で大学へ通っています states he commutes by train Monday to Friday.',
      },
      {
        id: 'rq-n5-college-2',
        prompt: 'What does he say about the cafeteria curry rice?',
        options: [
          { id: 'a', label: 'It is sold out before noon' },
          { id: 'b', label: 'It is cheap and delicious' },
          { id: 'c', label: 'It is too spicy for students' },
          { id: 'd', label: 'It is only served on Fridays' },
        ],
        correctOptionId: 'b',
        explanation: 'カレーライスが安くておいしいです means curry rice is inexpensive and tasty.',
      },
      {
        id: 'rq-n5-college-3',
        prompt: 'Which sequence matches Kenji’s afternoon?',
        options: [
          { id: 'a', label: 'Class → train home → lunch' },
          { id: 'b', label: 'Homework at the cafeteria → class' },
          { id: 'c', label: 'Library lunch → history exam' },
          { id: 'd', label: 'Homework at the library → home around 4:00' },
        ],
        correctOptionId: 'd',
        explanation: '午後は図書館で宿題をして、四時ごろ家に帰ります shows he does homework at the library and then goes home around four.',
      },
    ],
  },
  {
    id: 'read-n5-routine',
    track: 'N5',
    title: 'A Calm Morning Routine',
    japaneseTitle: '朝の習慣',
    genre: 'Daily Routine',
    paragraphs: [
      'わたしは毎朝六時半に起きます。まず顔を洗って、冷たい水を飲みます。',
      '七時ごろ朝ごはんを作ります。たいてい卵とパンと果物を食べます。それから、温かいコーヒーを飲みながら、少し日本のニュースを読みます。',
      '七時四十五分に家を出ます。駅まで歩いて八分かかりますから、急ぎません。',
    ],
    furiganaParagraphs: [
      'わたし は まいあさ ろくじはん に おきます。 まず かお を あらって、 つめたい みず を のみます。',
      'しちじ ごろ あさごはん を つくります。 たいてい たまご と ぱん と くだもの を たべます。 それから、 あたたかい こーひー を のみながら、 すこし にほん の にゅーす を よみます。',
      'しちじ よんじゅうごふん に いえ を でます。 えき まで あるいて はっぷん かかります から、 いそぎません。',
    ],
    romajiParagraphs: [
      'Watashi wa maiasa rokujihan ni okimasu. Mazu kao o aratte, tsumetai mizu o nomimasu.',
      'Shichiji goro asagohan o tsukurimasu. Taitei tamago to pan to kudamono o tabemasu. Sorekara, atatakai kōhī o nominagara, sukoshi Nihon no nyūsu o yomimasu.',
      'Shichiji yonjūgofun ni ie o demasu. Eki made aruite happun kakarimasu kara, isogimasen.',
    ],
    romajiSummary:
      'Watashi wa maiasa rokujihan ni okimasu. Mazu kao o aratte, tsumetai mizu o nomimasu. Shichiji goro asagohan o tsukurimasu. Taitei tamago to pan to kudamono o tabemasu. Sorekara, atatakai kōhī o nominagara, sukoshi Nihon no nyūsu o yomimasu. Shichiji yonjūgofun ni ie o demasu. Eki made aruite happun kakarimasu kara, isogimasen.',
    englishParagraphs: [
      'I wake up at 6:30 every morning. First I wash my face and drink cold water.',
      'Around seven o’clock I make breakfast. Usually I eat eggs, bread, and fruit. After that, while drinking warm coffee, I read a bit of Japanese news.',
      'I leave home at 7:45. Because it takes eight minutes on foot to the station, I don’t rush.',
    ],
    englishTranslation:
      'I wake up at 6:30 every morning. First I wash my face and drink cold water. Around seven o’clock I make breakfast. Usually I eat eggs, bread, and fruit. After that, while drinking warm coffee, I read a bit of Japanese news. I leave home at 7:45. Because it takes eight minutes on foot to the station, I don’t rush.',
    glossary: [
      { term: 'たいてい', reading: 'たいてい', meaning: 'usually / mostly' },
      { term: '〜ながら', reading: 'ながら', meaning: 'while doing ~ (extension pattern)' },
      { term: '温かい', reading: 'あたたかい', meaning: 'warm (for food, drinks & touch)' },
      { term: '急ぎません', reading: 'いそぎません', meaning: 'do not rush' },
    ],
    questions: [
      {
        id: 'rq-n5-routine-1',
        prompt: 'What does the writer do right after waking up at 6:30?',
        options: [
          { id: 'a', label: 'Leaves the house for the station' },
          { id: 'b', label: 'Washes their face and drinks cold water' },
          { id: 'c', label: 'Cooks rice and fish' },
          { id: 'd', label: 'Reads the newspaper before coffee' },
        ],
        correctOptionId: 'b',
        explanation: 'まず顔を洗って、冷たい水を飲みます describes the first step after waking up.',
      },
      {
        id: 'rq-n5-routine-2',
        prompt: 'What does the writer usually eat for breakfast?',
        options: [
          { id: 'a', label: 'Soup and grilled fish' },
          { id: 'b', label: 'Curry rice and salad' },
          { id: 'c', label: 'Eggs, bread, and fruit' },
          { id: 'd', label: 'Only green tea' },
        ],
        correctOptionId: 'c',
        explanation: 'たいてい卵とパンと果物を食べます lists eggs, bread, and fruit.',
      },
      {
        id: 'rq-n5-routine-3',
        prompt: 'Why doesn’t the writer need to hurry at 7:45?',
        options: [
          { id: 'a', label: 'The walk to the station takes only eight minutes' },
          { id: 'b', label: 'Their classes start in the afternoon' },
          { id: 'c', label: 'A friend picks them up by car' },
          { id: 'd', label: 'They work from home' },
        ],
        correctOptionId: 'a',
        explanation: '駅まで歩いて八分かかりますから explains the station is just an 8-minute walk away.',
      },
    ],
  },
  {
    id: 'read-n5-shopping',
    track: 'N5',
    title: 'Shopping at the Neighborhood Market',
    japaneseTitle: '町のお店で買い物',
    genre: 'Everyday Information',
    paragraphs: [
      '今日、駅の近くにある新しいお店へ行きました。果物や野菜、それに安いお茶も売っています。',
      'わたしはりんごを三つと、緑茶を一本買いました。りんごは一つ百二十円でした。お茶は百五十円でしたから、全部で五百十円でした。',
      'お店の人はとても親切で、「袋はいりますか」と聞きました。わたしは自分のバッグを持っていましたから、「いいえ、大丈夫です」と言いました。',
    ],
    furiganaParagraphs: [
      'きょう、 えき の ちかく に ある あたらしい おみせ へ いきました。 くだもの や やさい、 それに やすい おちゃ も うっています。',
      'わたし は りんご を みっつ と、 りょくちゃ を いっぽん かいました。 りんご は ひとつ ひゃくにじゅうえん でした。 おちゃ は ひゃくごじゅうえん でした から、 ぜんぶ で ごひゃくじゅうえん でした。',
      'おみせ の ひと は とても しんせつ で、 「ふくろ は いります か」 と ききました。 わたし は じぶん の ばっぐ を もっていました から、 「いいえ、 だいじょうぶ です」 と いいました。',
    ],
    romajiParagraphs: [
      'Kyō, eki no chikaku ni aru atarashii omise e ikimashita. Kudamono ya yasai, sore ni yasui ocha mo utte imasu.',
      'Watashi wa ringo o mittsu to, ryokucha o ippon kaimashita. Ringo wa hitotsu hyakunijū-en deshita. Ocha wa hyakugojū-en deshita kara, zenbu de gohyakujū-en deshita.',
      'Omise no hito wa totemo shinsetsu de, "fukuro wa irimasu ka" to kikimashita. Watashi wa jibun no baggu o motte imashita kara, "iie, daijōbu desu" to iimashita.',
    ],
    romajiSummary:
      'Kyō, eki no chikaku ni aru atarashii omise e ikimashita. Kudamono ya yasai, sore ni yasui ocha mo utte imasu. Watashi wa ringo o mittsu to, ryokucha o ippon kaimashita. Ringo wa hitotsu hyakunijū-en deshita. Ocha wa hyakugojū-en deshita kara, zenbu de gohyakujū-en deshita. Omise no hito wa totemo shinsetsu de, "fukuro wa irimasu ka" to kikimashita. Watashi wa jibun no baggu o motte imashita kara, "iie, daijōbu desu" to iimashita.',
    englishParagraphs: [
      'Today I went to a new shop near the station. They sell fruit, vegetables, and inexpensive tea too.',
      'I bought three apples and one bottle of green tea. One apple was 120 yen. Since the tea was 150 yen, the total was 510 yen.',
      'The store clerk was very kind and asked, "Do you need a bag?" Because I had my own bag, I said, "No, I’m fine."',
    ],
    englishTranslation:
      'Today I went to a new shop near the station. They sell fruit, vegetables, and inexpensive tea too. I bought three apples and one bottle of green tea. One apple was 120 yen. Since the tea was 150 yen, the total was 510 yen. The store clerk was very kind and asked, "Do you need a bag?" Because I had my own bag, I said, "No, I’m fine."',
    glossary: [
      { term: '全部で', reading: 'ぜんぶで', meaning: 'altogether / in total' },
      { term: '親切', reading: 'しんせつ', meaning: 'kind / helpful' },
      { term: '袋', reading: 'ふくろ', meaning: 'shopping bag' },
      { term: 'いりますか', reading: 'いりますか', meaning: 'do you need ~?' },
      { term: '自分', reading: 'じぶん', meaning: 'one’s own / oneself' },
    ],
    questions: [
      {
        id: 'rq-n5-shopping-1',
        prompt: 'What items did the shopper buy?',
        options: [
          { id: 'a', label: 'Two oranges and three bottles of water' },
          { id: 'b', label: 'Fresh bread and vegetables' },
          { id: 'c', label: 'One apple and two cups of coffee' },
          { id: 'd', label: 'Three apples and one bottle of green tea' },
        ],
        correctOptionId: 'd',
        explanation: 'りんごを三つと、緑茶を一本買いました specifies three apples and one green tea.',
      },
      {
        id: 'rq-n5-shopping-2',
        prompt: 'How much was the total purchase?',
        options: [
          { id: 'a', label: '270 yen' },
          { id: 'b', label: '510 yen' },
          { id: 'c', label: '450 yen' },
          { id: 'd', label: '600 yen' },
        ],
        correctOptionId: 'b',
        explanation: '(120 × 3) + 150 = 510 yen (全部で五百十円でした).',
      },
      {
        id: 'rq-n5-shopping-3',
        prompt: 'What does 「いいえ、大丈夫です」 mean in this checkout situation?',
        options: [
          { id: 'a', label: 'No thank you, I do not need a bag' },
          { id: 'b', label: 'Please give me a bigger box' },
          { id: 'c', label: 'The apples look damaged' },
          { id: 'd', label: 'I will come back tomorrow' },
        ],
        correctOptionId: 'a',
        explanation: 'In reply to 「袋はいりますか」 ("Do you need a bag?"), 「いいえ、大丈夫です」 politely declines because the shopper brought their own bag.',
      },
    ],
  },
  {
    id: 'read-n5-transit',
    track: 'N5',
    title: 'Getting Around by Train and Bus',
    japaneseTitle: '電車とバスの乗り方',
    genre: 'Informational Passage',
    paragraphs: [
      '日本の電車は時間どおりに来ますから、とても便利です。切符を買うこともできますが、ICカードを使うと改札が早くて楽です。',
      '大きい駅では、北口・南口・東口・西口など、出口がたくさんあります。友達と会うときは、どの出口の前か決めておくと安心です。',
      '駅から遠い美術館へ行くときは、駅前のバス停から二番のバスに乗ってください。十五分ぐらいで美術館の入口に着きます。',
    ],
    furiganaParagraphs: [
      'にほん の でんしゃ は じかんどおり に きます から、 とても べんり です。 きっぷ を かう こと も できます が、 ICかーど を つかう と かいさつ が はやくて らく です。',
      'おおきい えき では、 きたぐち・ みなみぐち・ ひがしぐち・ にしぐち など、 でぐち が たくさん あります。 ともだち と あう とき は、 どの でぐち の まえ か きめて おく と あんしん です。',
      'えき から とおい びじゅつかん へ いく とき は、 えきまえ の ばすてい から にばん の ばす に のって ください。 じゅうごふん ぐらい で びじゅつかん の いりぐち に つきます。',
    ],
    romajiParagraphs: [
      'Nihon no densha wa jikandōri ni kimasu kara, totemo benri desu. Kippu o kau koto mo dekimasu ga, IC kādo o tsukau to kaisatsu ga hayakute raku desu.',
      'Ōkii eki de wa, kitaguchi, minamiguchi, higashiguchi, nishiguchi nado, deguchi ga takusan arimasu. Tomodachi to au toki wa, dono deguchi no mae ka kimete oku to anshin desu.',
      'Eki kara tōi bijutsukan e iku toki wa, ekimae no basutei kara niban no basu ni notte kudasai. Jūgofun gurai de bijutsukan no iriguchi ni tsukimasu.',
    ],
    romajiSummary:
      'Nihon no densha wa jikandōri ni kimasu kara, totemo benri desu. Kippu o kau koto mo dekimasu ga, IC kādo o tsukau to kaisatsu ga hayakute raku desu. Ōkii eki de wa, kitaguchi, minamiguchi, higashiguchi, nishiguchi nado, deguchi ga takusan arimasu. Tomodachi to au toki wa, dono deguchi no mae ka kimete oku to anshin desu. Eki kara tōi bijutsukan e iku toki wa, ekimae no basutei kara niban no basu ni notte kudasai. Jūgofun gurai de bijutsukan no iriguchi ni tsukimasu.',
    englishParagraphs: [
      'Trains in Japan arrive on time, so they are very convenient. You can buy paper tickets, though using an IC card makes the ticket gates fast and easy.',
      'Large stations have many exits such as North, South, East, and West. When meeting friends, deciding which exit beforehand gives peace of mind.',
      'To reach the art museum far from the station, ride Bus #2 from the stop in front of the station; you arrive at the museum entrance in about fifteen minutes.',
    ],
    englishTranslation:
      'Trains in Japan arrive on time, so they are very convenient. You can buy paper tickets, though using an IC card makes the ticket gates fast and easy. Large stations have many exits such as North, South, East, and West. When meeting friends, deciding which exit beforehand gives peace of mind. To reach the art museum far from the station, ride Bus #2 from the stop in front of the station; you arrive at the museum entrance in about fifteen minutes.',
    glossary: [
      { term: '時間どおり', reading: 'じかんどおり', meaning: 'on schedule / on time' },
      { term: '改札', reading: 'かいさつ', meaning: 'ticket gate' },
      { term: '決めておく', reading: 'きめておく', meaning: 'to decide in advance (〜ておく extension)' },
      { term: '美術館', reading: 'びじゅつかん', meaning: 'art museum' },
      { term: 'バス停', reading: 'ばすてい', meaning: 'bus stop' },
    ],
    questions: [
      {
        id: 'rq-n5-transit-1',
        prompt: 'Why does the guide recommend using an IC card?',
        options: [
          { id: 'a', label: 'It makes every train trip free on Sundays' },
          { id: 'b', label: 'It reserves seats at every museum' },
          { id: 'c', label: 'It passes through ticket gates quickly and easily' },
          { id: 'd', label: 'Paper tickets are no longer sold' },
        ],
        correctOptionId: 'c',
        explanation: 'ICカードを使うと改札が早くて楽です states it makes the gates fast and easy.',
      },
      {
        id: 'rq-n5-transit-2',
        prompt: 'What tip helps when meeting friends at a large station?',
        options: [
          { id: 'a', label: 'Wait inside the ticket office' },
          { id: 'b', label: 'Agree in advance which exit to meet in front of' },
          { id: 'c', label: 'Always use the east exit only' },
          { id: 'd', label: 'Call from the bus stop' },
        ],
        correctOptionId: 'b',
        explanation: 'どの出口の前か決めておくと安心です advises picking the specific exit in advance.',
      },
      {
        id: 'rq-n5-transit-3',
        prompt: 'Which choice is best for someone traveling from the station to the art museum?',
        options: [
          { id: 'a', label: 'Walk for five minutes from the North Exit' },
          { id: 'b', label: 'Ride Bus #1 for about thirty minutes' },
          { id: 'c', label: 'Transfer to another train inside the gate' },
          { id: 'd', label: 'Take Bus #2 from in front of the station (~15 min)' },
        ],
        correctOptionId: 'd',
        explanation: '駅前のバス停から二番のバスに乗ってください。十五分ぐらいで美術館の入口に着きます directs riders to take Bus #2 (~15 minutes).',
      },
    ],
  },
  {
    id: 'read-n5-family',
    track: 'N5',
    title: 'Introducing My Family',
    japaneseTitle: 'わたしの家族',
    genre: 'Simple Description',
    paragraphs: [
      'わたしの家族は四人です。父と母と、小さい妹とわたしです。みんな元気です。',
      '父は東京の会社で働いています。料理が上手で、日曜日によく晩ごはんを作ります。母は小学校の先生です。優しくて、いつも本を読んでいます。',
      '妹は今十歳で、絵をかくのが大好きです。家族みんなで時々海へ出かけます。',
    ],
    furiganaParagraphs: [
      'わたし の かぞく は よにん です。 ちち と はは と、 ちいさい いもうと と わたし です。 みんな げんき です。',
      'ちち は とうきょう の かいしゃ で はたらいています。 りょうり が じょうず で、 にちようび に よく ばんごはん を つくります。 はは は しょうがっこう の せんせい です。 やさしくて、 いつも ほん を よんでいます。',
      'いもうと は いま じゅっさい で、 え を かく の が だいすき です。 かぞく みんな で ときどき うみ へ でかけます。',
    ],
    romajiParagraphs: [
      'Watashi no kazoku wa yonin desu. Chichi to haha to, chiisai imōto to watashi desu. Minna genki desu.',
      'Chichi wa Tōkyō no kaisha de hataraite imasu. Ryōri ga jōzu de, nichiyōbi ni yoku bangohan o tsukurimasu. Haha wa shōgakkō no sensei desu. Yasashikute, itsumo hon o yonde imasu.',
      'Imōto wa ima jussai de, e o kaku no ga daisuki desu. Kazoku minna de tokidoki umi e dekakemasu.',
    ],
    romajiSummary:
      'Watashi no kazoku wa yonin desu. Chichi to haha to, chiisai imōto to watashi desu. Minna genki desu. Chichi wa Tōkyō no kaisha de hataraite imasu. Ryōri ga jōzu de, nichiyōbi ni yoku bangohan o tsukurimasu. Haha wa shōgakkō no sensei desu. Yasashikute, itsumo hon o yonde imasu. Imōto wa ima jussai de, e o kaku no ga daisuki desu. Kazoku minna de tokidoki umi e dekakemasu.',
    englishParagraphs: [
      'There are four people in my family: my father, my mother, my little sister, and me. Everyone is doing well.',
      'My father works at a company in Tokyo. He is good at cooking and often makes dinner on Sundays. My mother is an elementary school teacher. She is kind and is always reading books.',
      'My younger sister is ten years old now and loves drawing pictures. Sometimes the whole family goes out together to the sea.',
    ],
    englishTranslation:
      'There are four people in my family: my father, my mother, my little sister, and me. Everyone is doing well. My father works at a company in Tokyo. He is good at cooking and often makes dinner on Sundays. My mother is an elementary school teacher. She is kind and is always reading books. My younger sister is ten years old now and loves drawing pictures. Sometimes the whole family goes out together to the sea.',
    glossary: [
      { term: '妹', reading: 'いもうと', meaning: 'younger sister' },
      { term: '働いています', reading: 'はたらいています', meaning: 'works at / is working' },
      { term: '優しい', reading: 'やさしい', meaning: 'kind / gentle (different from 易しい easy)' },
      { term: '絵をかく', reading: 'えをかく', meaning: 'to draw pictures' },
    ],
    questions: [
      {
        id: 'rq-n5-family-1',
        prompt: 'What is the father good at doing on Sundays?',
        options: [
          { id: 'a', label: 'Teaching at school' },
          { id: 'b', label: 'Cooking dinner' },
          { id: 'c', label: 'Drawing ocean pictures' },
          { id: 'd', label: 'Cleaning the car' },
        ],
        correctOptionId: 'b',
        explanation: '料理が上手で、日曜日によく晩ごはんを作ります notes he cooks well on Sundays.',
      },
      {
        id: 'rq-n5-family-2',
        prompt: 'What is the mother’s job?',
        options: [
          { id: 'a', label: 'Company employee' },
          { id: 'b', label: 'Bookstore clerk' },
          { id: 'c', label: 'Hospital doctor' },
          { id: 'd', label: 'Elementary school teacher' },
        ],
        correctOptionId: 'd',
        explanation: '母は小学校の先生です states she is an elementary school teacher.',
      },
      {
        id: 'rq-n5-family-3',
        prompt: 'Where does the whole family occasionally go out together?',
        options: [
          { id: 'a', label: 'To the sea' },
          { id: 'b', label: 'To a mountain village' },
          { id: 'c', label: 'To a museum' },
          { id: 'd', label: 'To an airport' },
        ],
        correctOptionId: 'a',
        explanation: '家族みんなで時々海へ出かけます says they go out to the sea together.',
      },
    ],
  },
  {
    id: 'read-n5-weather',
    track: 'N5',
    title: 'Seasons, Weather & Favorite Activities',
    japaneseTitle: '日本の天気と季節の楽しみ',
    genre: 'Informational Passage',
    paragraphs: [
      '春は暖かくて、きれいな花がたくさん咲きます。四月になると、多くの人が公園でお花見をします。',
      '夏は八月が一番暑いですが、夜は川の上で花火を見ることができます。秋は涼しい風が吹いて、山がとても赤くなります。',
      '冬は寒いですが、空が青くて空気がきれいです。わたしは秋の散歩が一番好きです。',
    ],
    furiganaParagraphs: [
      'はる は あたたかくて、 きれいな はな が たくさん さきます。 しがつ に なると、 おおく の ひと が こうえん で おはなみ を します。',
      'なつ は はちがつ が いちばん あつい です が、 よる は かわ の うえ で はなび を みる こと が できます。 あき は すずしい かぜ が ふいて、 やま が とても あかく なります。',
      'ふゆ は さむい です が、 そら が あおくて くうき が きれい です。 わたし は あき の さんぽ が いちばん すき です。',
    ],
    romajiParagraphs: [
      'Haru wa atatakakute, kirei na hana ga takusan sakimasu. Shigatsu ni naru to, ōku no hito ga kōen de ohanami o shimasu.',
      'Natsu wa hachigatsu ga ichiban atsui desu ga, yoru wa kawa no ue de hanabi o miru koto ga dekimasu. Aki wa suzushii kaze ga fuite, yama ga totemo akaku narimasu.',
      'Fuyu wa samui desu ga, sora ga aokute kūki ga kirei desu. Watashi wa aki no sanpo ga ichiban suki desu.',
    ],
    romajiSummary:
      'Haru wa atatakakute, kirei na hana ga takusan sakimasu. Shigatsu ni naru to, ōku no hito ga kōen de ohanami o shimasu. Natsu wa hachigatsu ga ichiban atsui desu ga, yoru wa kawa no ue de hanabi o miru koto ga dekimasu. Aki wa suzushii kaze ga fuite, yama ga totemo akaku narimasu. Fuyu wa samui desu ga, sora ga aokute kūki ga kirei desu. Watashi wa aki no sanpo ga ichiban suki desu.',
    englishParagraphs: [
      'Spring is warm, and many pretty flowers bloom. When April comes, many people enjoy blossom viewing in the parks.',
      'In summer, August is the hottest, though at night you can watch fireworks over the river. In autumn a cool breeze blows and the mountains turn bright red.',
      'Winter is cold, yet the sky is blue and the air is crisp and clean. Walking in autumn is my favorite.',
    ],
    englishTranslation:
      'Spring is warm, and many pretty flowers bloom. When April comes, many people enjoy blossom viewing in the parks. In summer, August is the hottest, though at night you can watch fireworks over the river. In autumn a cool breeze blows and the mountains turn bright red. Winter is cold, yet the sky is blue and the air is crisp and clean. Walking in autumn is my favorite.',
    glossary: [
      { term: 'お花見', reading: 'おはなみ', meaning: 'cherry-blossom viewing' },
      { term: '〜になると', reading: 'になると', meaning: 'when it becomes ~ (extension pattern)' },
      { term: '花火', reading: 'はなび', meaning: 'fireworks' },
      { term: '空気', reading: 'くうき', meaning: 'air' },
    ],
    questions: [
      {
        id: 'rq-n5-weather-1',
        prompt: 'What can people watch at night during the summer?',
        options: [
          { id: 'a', label: 'Cherry blossoms in the mountains' },
          { id: 'b', label: 'Fireworks over the river' },
          { id: 'c', label: 'Red autumn leaves' },
          { id: 'd', label: 'Snowy blue skies' },
        ],
        correctOptionId: 'b',
        explanation: '夜は川の上で花火を見ることができます describes watching fireworks above the river at night.',
      },
      {
        id: 'rq-n5-weather-2',
        prompt: 'How is winter described in the passage?',
        options: [
          { id: 'a', label: 'Rainy and windy every day' },
          { id: 'b', label: 'Warm enough for picnics' },
          { id: 'c', label: 'Cold, with a blue sky and clean air' },
          { id: 'd', label: 'Hottest season of the year' },
        ],
        correctOptionId: 'c',
        explanation: '冬は寒いですが、空が青くて空気がきれいです contrasts cold temperatures with clear blue skies.',
      },
      {
        id: 'rq-n5-weather-3',
        prompt: 'What is the main idea of this passage?',
        options: [
          { id: 'a', label: 'It compares train travel across four Japanese cities' },
          { id: 'b', label: 'It explains weather warnings for typhoon season' },
          { id: 'c', label: 'It gives advice about packing winter clothes' },
          { id: 'd', label: 'It describes each season’s weather and favorite sights' },
        ],
        correctOptionId: 'd',
        explanation: 'Each sentence introduces spring, summer, autumn, and winter weather/activities, ending with the writer’s favorite season.',
      },
    ],
  },
  {
    id: 'read-n5-message',
    track: 'N5',
    title: 'Weekend Study & Café Invitation',
    japaneseTitle: '土曜日のお知らせメモ',
    genre: 'Invitation',
    paragraphs: [
      'さくらさんへ：今週の土曜日の午後二時に、駅の北口にある小さいカフェで会いませんか。',
      '来週、漢字のテストがありますから、一緒に二時間ぐらい練習したいです。カフェは静かで、おいしい抹茶ケーキもありますよ。',
      '都合がよかったら、金曜日の夕方までに返事をくださいね。待っています。　―― れんより',
    ],
    furiganaParagraphs: [
      'さくらさん へ： こんしゅう の どようび の ごご にじ に、 えき の きたぐち に ある ちいさい かふぇ で あいません か。',
      'らいしゅう、 かんじ の てすと が あります から、 いっしょ に にじかん ぐらい れんしゅう したい です。 かふぇ は しずか で、 おいしい まっちゃ けーき も あります よ。',
      'つごう が よかったら、 きんようび の ゆうがた まで に へんじ を ください ね。 まっています。 ―― れん より',
    ],
    romajiParagraphs: [
      'Sakura-san e: Konshū no doyōbi no gogo niji ni, eki no kitaguchi ni aru chiisai kafe de aimasen ka.',
      'Raishū, kanji no tesuto ga arimasu kara, issho ni nijikan gurai renshū shitai desu. Kafe wa shizuka de, oishii matcha kēki mo arimasu yo.',
      'Tsugō ga yokattara, kin’yōbi no yūgata made ni henji o kudasai ne. Matte imasu. — Ren yori',
    ],
    romajiSummary:
      'Sakura-san e: Konshū no doyōbi no gogo niji ni, eki no kitaguchi ni aru chiisai kafe de aimasen ka. Raishū, kanji no tesuto ga arimasu kara, issho ni nijikan gurai renshū shitai desu. Kafe wa shizuka de, oishii matcha kēki mo arimasu yo. Tsugō ga yokattara, kin’yōbi no yūgata made ni henji o kudasai ne. Matte imasu. — Ren yori',
    englishParagraphs: [
      'To Sakura: Would you like to meet at 2:00 PM this Saturday at the small café by the station’s north exit?',
      'Since there is a Kanji test next week, I want to practice together for about two hours. The café is quiet and also has delicious matcha cake.',
      'If it’s convenient for you, please reply by Friday evening. I’ll be waiting. — From Ren',
    ],
    englishTranslation:
      'To Sakura: Would you like to meet at 2:00 PM this Saturday at the small café by the station’s north exit? Since there is a Kanji test next week, I want to practice together for about two hours. The café is quiet and also has delicious matcha cake. If it’s convenient for you, please reply by Friday evening. I’ll be waiting. — From Ren',
    glossary: [
      { term: '練習', reading: 'れんしゅう', meaning: 'practice' },
      { term: '都合がよかったら', reading: 'つごうがよかったら', meaning: 'if your schedule works (〜たら extension)' },
      { term: '夕方までに', reading: 'ゆうがたまでに', meaning: 'by early evening' },
      { term: '返事', reading: 'へんじ', meaning: 'reply / response' },
    ],
    questions: [
      {
        id: 'rq-n5-message-1',
        prompt: 'Where and when does Ren suggest meeting Sakura?',
        options: [
          { id: 'a', label: 'Saturday at 2:00 PM at a small café by the North Exit' },
          { id: 'b', label: 'Friday evening inside the university library' },
          { id: 'c', label: 'Sunday morning at the South Exit bakery' },
          { id: 'd', label: 'Saturday at 10:00 AM at Sakura Park' },
        ],
        correctOptionId: 'a',
        explanation: '土曜日の午後二時に、駅の北口にある小さいカフェ specifies Saturday 2 PM at the north-exit café.',
      },
      {
        id: 'rq-n5-message-2',
        prompt: 'Why does Ren want to study together?',
        options: [
          { id: 'a', label: 'They are planning a trip to Hokkaido' },
          { id: 'b', label: 'The library is closed on weekdays' },
          { id: 'c', label: 'There is a Kanji test next week' },
          { id: 'd', label: 'Sakura lost her notebook' },
        ],
        correctOptionId: 'c',
        explanation: '来週、漢字のテストがありますから gives the reason for practicing together.',
      },
      {
        id: 'rq-n5-message-3',
        prompt: 'By when should Sakura reply to the message?',
        options: [
          { id: 'a', label: 'By Saturday afternoon' },
          { id: 'b', label: 'By Friday evening' },
          { id: 'c', label: 'By Sunday night' },
          { id: 'd', label: 'Next Monday morning' },
        ],
        correctOptionId: 'b',
        explanation: '金曜日の夕方までに返事をください asks for a reply by Friday evening.',
      },
    ],
  },
  // --- Phase 5D New N5 Reading Passages (filling missing reading genres) ---
  {
    id: 'read-n5-reply',
    track: 'N5',
    title: 'Sakura’s Reply to Ren',
    japaneseTitle: 'れんさんへの返事',
    genre: 'Personal Message & Reply',
    paragraphs: [
      'れんさんへ：メッセージありがとうございます。土曜日に一緒に勉強したいです。',
      'でも、その日は一時まで父と昼ごはんを食べますから、二時ちょうどは少し難しいです。二時半に北口のカフェの前で会ってもいいですか。',
      '漢字のノートと小さい辞書を持って行きます。抹茶ケーキも楽しみですね。　―― さくらより',
    ],
    furiganaParagraphs: [
      'れんさん へ： めっせーじ ありがとう ございます。 どようび に いっしょ に べんきょう したい です。',
      'でも、 その ひ は いちじ まで ちち と ひるごはん を たべます から、 にじ ちょうど は すこし むずかしい です。 にじはん に きたぐち の かふぇ の まえ で あって も いい です か。',
      'かんじ の のーと と ちいさい じしょ を もって いきます。 まっちゃ けーき も たのしみ です ね。 ―― さくら より',
    ],
    romajiParagraphs: [
      'Ren-san e: Messēji arigatō gozaimasu. Doyōbi ni issho ni benkyō shitai desu.',
      'Demo, sono hi wa ichiji made chichi to hirugohan o tabemasu kara, niji chōdo wa sukoshi muzukashii desu. Nijihan ni kitaguchi no kafe no mae de atte mo ii desu ka.',
      'Kanji no nōto to chiisai jisho o motte ikimasu. Matcha kēki mo tanoshimi desu ne. — Sakura yori',
    ],
    romajiSummary:
      'Ren-san e: Messēji arigatō gozaimasu. Doyōbi ni issho ni benkyō shitai desu. Demo, sono hi wa ichiji made chichi to hirugohan o tabemasu kara, niji chōdo wa sukoshi muzukashii desu. Nijihan ni kitaguchi no kafe no mae de atte mo ii desu ka. Kanji no nōto to chiisai jisho o motte ikimasu. Matcha kēki mo tanoshimi desu ne. — Sakura yori',
    englishParagraphs: [
      'To Ren: Thank you for your message. I want to study together on Saturday.',
      'However, I am eating lunch with my father until 1:00 that day, so 2:00 sharp is a little difficult. Is it okay if we meet at 2:30 in front of the North Exit café?',
      'I will bring my Kanji notebook and a small dictionary. I am looking forward to the matcha cake too! — From Sakura',
    ],
    englishTranslation:
      'To Ren: Thank you for your message. I want to study together on Saturday. However, I am eating lunch with my father until 1:00 that day, so 2:00 sharp is a little difficult. Is it okay if we meet at 2:30 in front of the North Exit café? I will bring my Kanji notebook and a small dictionary. I am looking forward to the matcha cake too! — From Sakura',
    glossary: [
      { term: 'ちょうど', reading: 'ちょうど', meaning: 'exactly / sharp (time)' },
      { term: '〜てもいいですか', reading: 'てもいいですか', meaning: 'is it okay if I ~? (permission)' },
      { term: '辞書', reading: 'じしょ', meaning: 'dictionary' },
      { term: '楽しみ', reading: 'たのしみ', meaning: 'looking forward to' },
    ],
    questions: [
      {
        id: 'rq-n5-reply-1',
        prompt: 'Why can’t Sakura meet at 2:00 PM sharp?',
        options: [
          { id: 'a', label: 'She is eating lunch with her father until 1:00' },
          { id: 'b', label: 'She has a part-time job until 3:00' },
          { id: 'c', label: 'The North Exit café is closed until 2:30' },
          { id: 'd', label: 'She is going to the library with Hana' },
        ],
        correctOptionId: 'a',
        explanation: '一時まで父と昼ごはんを食べますから explains why 2:00 sharp is tight.',
      },
      {
        id: 'rq-n5-reply-2',
        prompt: 'What does Sakura mean by 「二時ちょうどは少し難しいです」?',
        options: [
          { id: 'a', label: 'She dislikes the café at the North Exit' },
          { id: 'b', label: 'She cannot find the café easily' },
          { id: 'c', label: 'She thinks the Kanji test is too hard' },
          { id: 'd', label: 'Meeting right at 2:00 does not work well for her' },
        ],
        correctOptionId: 'd',
        explanation: 'In polite invitations, 難しいです ("is difficult") gently means that time does not fit one’s schedule.',
      },
      {
        id: 'rq-n5-reply-3',
        prompt: 'What two study items will Sakura bring?',
        options: [
          { id: 'a', label: 'A textbook and colored pens' },
          { id: 'b', label: 'A Kanji notebook and a small dictionary' },
          { id: 'c', label: 'Flashcards and a laptop' },
          { id: 'd', label: 'A practice exam and umbrella' },
        ],
        correctOptionId: 'b',
        explanation: '漢字のノートと小さい辞書を持って行きます lists her Kanji notebook and small dictionary.',
      },
    ],
  },
  {
    id: 'read-n5-dialogue',
    track: 'N5',
    title: 'Meeting Outside the Café',
    japaneseTitle: 'カフェの前で',
    genre: 'Everyday Conversation',
    paragraphs: [
      'はな：「もちさん、お待たせしました。もう中に入りましたか。」',
      'もち：「いいえ、今来たところです。今日は少し寒いですね。」',
      'はな：「そうですね。温かいお茶を飲みませんか。ここのりんごケーキも安くておいしいですよ。」',
      'もち：「いいですね！でも、四時から駅で仕事がありますから、三時四十分に出ましょう。」',
    ],
    furiganaParagraphs: [
      'はな：「もちさん、 おまたせ しました。 もう なか に はいりました か。」',
      'もち：「いいえ、 いま きた ところ です。 きょう は すこし さむい です ね。」',
      'はな：「そう です ね。 あたたかい おちゃ を のみませんか。 ここ の りんご けーき も やすくて おいしい です よ。」',
      'もち：「いい です ね！ でも、 よじ から えき で しごと が あります から、 さんじ よんじゅっぷん に でましょう。」',
    ],
    romajiParagraphs: [
      'Hana: "Mochi-san, omatase shimashita. Mō naka ni hairimashita ka."',
      'Mochi: "Iie, ima kita tokoro desu. Kyō wa sukoshi samui desu ne."',
      'Hana: "Sō desu ne. Atatakai ocha o nomimasen ka. Koko no ringo kēki mo yasukute oishii desu yo."',
      'Mochi: "Ii desu ne! Demo, yoji kara eki de shigoto ga arimasu kara, sanji yonjuppun ni demashō."',
    ],
    romajiSummary:
      'Hana: "Mochi-san, omatase shimashita. Mō naka ni hairimashita ka." Mochi: "Iie, ima kita tokoro desu. Kyō wa sukoshi samui desu ne." Hana: "Sō desu ne. Atatakai ocha o nomimasen ka. Koko no ringo kēki mo yasukute oishii desu yo." Mochi: "Ii desu ne! Demo, yoji kara eki de shigoto ga arimasu kara, sanji yonjuppun ni demashō."',
    englishParagraphs: [
      'Hana: "Mochi, sorry to keep you waiting. Have you already gone inside?"',
      'Mochi: "No, I just got here. It’s a little cold today, isn’t it?"',
      'Hana: "Yes, it is. Would you like to drink warm tea? The apple cake here is cheap and delicious too."',
      'Mochi: "Sounds great! However, I have work at the station from four o’clock, so let’s leave at 3:40."',
    ],
    englishTranslation:
      'Hana: "Mochi, sorry to keep you waiting. Have you already gone inside?" Mochi: "No, I just got here. It’s a little cold today, isn’t it?" Hana: "Yes, it is. Would you like to drink warm tea? The apple cake here is cheap and delicious too." Mochi: "Sounds great! However, I have work at the station from four o’clock, so let’s leave at 3:40."',
    glossary: [
      { term: 'お待たせしました', reading: 'おまたせしました', meaning: 'sorry to keep you waiting' },
      { term: '今来たところです', reading: 'いまきたところです', meaning: 'I just arrived (〜たところ extension)' },
      { term: '出ましょう', reading: 'でましょう', meaning: 'let’s leave / head out' },
    ],
    questions: [
      {
        id: 'rq-n5-dialogue-1',
        prompt: 'What does Mochi mean by 「今来たところです」?',
        options: [
          { id: 'a', label: 'Mochi has been waiting for an hour' },
          { id: 'b', label: 'Mochi is still on the train' },
          { id: 'c', label: 'Mochi just arrived right now' },
          { id: 'd', label: 'Mochi wants to go home early' },
        ],
        correctOptionId: 'c',
        explanation: '今来たところです is a set expression meaning "I just got here."',
      },
      {
        id: 'rq-n5-dialogue-2',
        prompt: 'What does Hana recommend at the café?',
        options: [
          { id: 'a', label: 'Warm tea and apple cake' },
          { id: 'b', label: 'Iced coffee and bread' },
          { id: 'c', label: 'Matcha cake and cold water' },
          { id: 'd', label: 'Curry rice and green tea' },
        ],
        correctOptionId: 'a',
        explanation: '温かいお茶を飲みませんか。ここのりんごケーキも安くておいしいですよ recommends warm tea and apple cake.',
      },
      {
        id: 'rq-n5-dialogue-3',
        prompt: 'When do Hana and Mochi plan to leave the café, and why?',
        options: [
          { id: 'a', label: 'At 4:00, because the café closes then' },
          { id: 'b', label: 'At 3:40, because Mochi starts work at the station at 4:00' },
          { id: 'c', label: 'At 3:00, because Hana has a Japanese test' },
          { id: 'd', label: 'At 4:30, because it starts raining' },
        ],
        correctOptionId: 'b',
        explanation: '四時から駅で仕事がありますから、三時四十分に出ましょう states they will leave at 3:40 for Mochi’s 4:00 shift.',
      },
    ],
  },
  {
    id: 'read-n5-notice',
    track: 'N5',
    title: 'Town Library Notice',
    japaneseTitle: 'さくら図書館からのお知らせ',
    genre: 'Notice & Announcement',
    paragraphs: [
      '【お休みのお知らせ】今週の木曜日（十月十日）は、本の整理のため一日お休みです。本を借りることはできません。',
      '金曜日と土曜日は、朝九時半から夜八時まで開いています。日曜日と月曜日は、朝十時から夕方五時までです。',
      'お休みの日に本を返したい人は、東口の白いポストに入れてください。新しい本のお知らせは、一階のテーブルにあります。',
    ],
    furiganaParagraphs: [
      '【おやすみ の おしらせ】 こんしゅう の もくようび（じゅうがつ とおか） は、 ほん の せいり の ため いちにち おやすみ です。 ほん を かりる こと は できません。',
      'きんようび と どようび は、 あさ くじはん から よる はちじ まで あいています。 にちようび と げつようび は、 あさ じゅうじ から ゆうがた ごじ まで です。',
      'おやすみ の ひ に ほん を かえしたい ひと は、 ひがしぐち の しろい ぽすと に いれて ください。 あたらしい ほん の おしらせ は、 いっかい の てーぶる に あります。',
    ],
    romajiParagraphs: [
      'Oyasumi no oshirase: Konshū no mokuyōbi (jūgatsu tōka) wa, hon no seiri no tame ichinichi oyasumi desu. Hon o kariru koto wa dekimasen.',
      'Kin’yōbi to doyōbi wa, asa kujihan kara yoru hachiji made aite imasu. Nichiyōbi to getsuyōbi wa, asa jūji kara yūgata goji made desu.',
      'Oyasumi no hi ni hon o kaeshitai hito wa, higashiguchi no shiroi posuto ni irete kudasai. Atarashii hon no oshirase wa, ikkai no tēburu ni arimasu.',
    ],
    romajiSummary:
      'Oyasumi no oshirase: Konshū no mokuyōbi (jūgatsu tōka) wa, hon no seiri no tame ichinichi oyasumi desu. Hon o kariru koto wa dekimasen. Kin’yōbi to doyōbi wa, asa kujihan kara yoru hachiji made aite imasu. Nichiyōbi to getsuyōbi wa, asa jūji kara yūgata goji made desu. Oyasumi no hi ni hon o kaeshitai hito wa, higashiguchi no shiroi posuto ni irete kudasai. Atarashii hon no oshirase wa, ikkai no tēburu ni arimasu.',
    englishParagraphs: [
      '[Closure Notice] This Thursday (October 10), the library is closed all day for book organizing. You cannot borrow books.',
      'On Friday and Saturday, it is open from 9:30 AM to 8:00 PM. On Sunday and Monday, hours are 10:00 AM to 5:00 PM.',
      'Anyone who wants to return books on the closed day should put them in the white box at the East Exit. Notices about new books are on the first-floor table.',
    ],
    englishTranslation:
      '[Closure Notice] This Thursday (October 10), the library is closed all day for book organizing. You cannot borrow books. On Friday and Saturday, it is open from 9:30 AM to 8:00 PM. On Sunday and Monday, hours are 10:00 AM to 5:00 PM. Anyone who wants to return books on the closed day should put them in the white box at the East Exit. Notices about new books are on the first-floor table.',
    glossary: [
      { term: '整理のため', reading: 'せいりのため', meaning: 'for organizing / tidying (〜のため extension)' },
      { term: '開いています', reading: 'あいています', meaning: 'is open' },
      { term: '返したい', reading: 'かえしたい', meaning: 'want to return (something)' },
      { term: 'ポスト', reading: 'ぽすと', meaning: 'drop box / postbox' },
    ],
    questions: [
      {
        id: 'rq-n5-notice-1',
        prompt: 'What is the main purpose of this notice?',
        options: [
          { id: 'a', label: 'To announce a book sale on Sunday morning' },
          { id: 'b', label: 'To explain how to get a new library card' },
          { id: 'c', label: 'To inform visitors about a closed day, hours, and book returns' },
          { id: 'd', label: 'To cancel a Japanese class on Friday' },
        ],
        correctOptionId: 'c',
        explanation: 'The notice covers Thursday’s closure, Friday–Monday hours, and how to return books when closed.',
      },
      {
        id: 'rq-n5-notice-2',
        prompt: 'You finish a book on Thursday evening. What should you do?',
        options: [
          { id: 'a', label: 'Leave it on the first-floor table' },
          { id: 'b', label: 'Hand it to a librarian at 7:00 PM' },
          { id: 'c', label: 'Take it to the train station' },
          { id: 'd', label: 'Put it in the white drop box at the East Exit' },
        ],
        correctOptionId: 'd',
        explanation: 'お休みの日に本を返したい人は、東口の白いポストに入れてください gives the exact drop-box instruction.',
      },
      {
        id: 'rq-n5-notice-3',
        prompt: 'Until what time is the library open on Saturday?',
        options: [
          { id: 'a', label: '8:00 PM' },
          { id: 'b', label: '5:00 PM' },
          { id: 'c', label: '9:30 AM' },
          { id: 'd', label: 'Closed all day' },
        ],
        correctOptionId: 'a',
        explanation: '金曜日と土曜日は、朝九時半から夜八時まで開いています states it stays open until 8:00 PM on Saturday.',
      },
    ],
  },
  {
    id: 'read-n5-schedule',
    track: 'N5',
    title: 'Saturday Bus & School Event Schedule',
    japaneseTitle: '土曜日のバスと学校の予定',
    genre: 'Schedule & Timetable',
    paragraphs: [
      '【駅 → さくら学校（土曜日・朝）】① 8:15 発 → 8:30 着　② 8:45 発 → 9:00 着　③ 9:20 発 → 9:35 着',
      '【学校の予定】9:10〜9:50 校長先生の話（大きい教室）／ 10:00〜11:30 歌と音楽の時間 ／ 11:45〜12:30 食堂でお弁当',
      '※ 九時十分の前に教室に入ってください。バスの時間は雨の日に少しおくれることがあります。',
    ],
    furiganaParagraphs: [
      '【えき → さくら がっこう（どようび・あさ）】① はちじ じゅうごふん はつ → はちじ さんじゅっぷん ちゃく ② はちじ よんじゅうごふん はつ → くじ ちゃく ③ くじ にじゅっぷん はつ → くじ さんじゅうごふん ちゃく',
      '【がっこう の よてい】 くじ じゅっぷん 〜 くじ ごじゅっぷん こうちょうせんせい の はなし（おおきい きょうしつ）／ じゅうじ 〜 じゅういちじ さんじゅっぷん うた と おんがく の じかん ／ じゅういちじ よんじゅうごふん 〜 じゅうにじ さんじゅっぷん しょくどう で おべんとう',
      '※ くじ じゅっぷん の まえ に きょうしつ に はいって ください。 ばす の じかん は あめ の ひ に すこし おくれる こと が あります。',
    ],
    romajiParagraphs: [
      'Eki kara Sakura Gakkō (Doyōbi, asa): 1) 8:15 hatsu → 8:30 chaku. 2) 8:45 hatsu → 9:00 chaku. 3) 9:20 hatsu → 9:35 chaku.',
      'Gakkō no yotei: 9:10–9:50 kōchōsensei no hanashi (ōkii kyōshitsu) / 10:00–11:30 uta to ongaku no jikan / 11:45–12:30 shokudō de obentō.',
      'Kuji juppun no mae ni kyōshitsu ni haitte kudasai. Basu no jikan wa ame no hi ni sukoshi okureru koto ga arimasu.',
    ],
    romajiSummary:
      'Eki kara Sakura Gakkō (Doyōbi, asa): 1) 8:15 hatsu → 8:30 chaku. 2) 8:45 hatsu → 9:00 chaku. 3) 9:20 hatsu → 9:35 chaku. Gakkō no yotei: 9:10–9:50 kōchōsensei no hanashi (ōkii kyōshitsu) / 10:00–11:30 uta to ongaku no jikan / 11:45–12:30 shokudō de obentō. Kuji juppun no mae ni kyōshitsu ni haitte kudasai. Basu no jikan wa ame no hi ni sukoshi okureru koto ga arimasu.',
    englishParagraphs: [
      '[Station → Sakura School (Saturday Morning)] (1) Departs 8:15 → Arrives 8:30  (2) Departs 8:45 → Arrives 9:00  (3) Departs 9:20 → Arrives 9:35.',
      '[School Schedule] 9:10–9:50 Principal’s talk (large classroom) / 10:00–11:30 Song & music session / 11:45–12:30 Bento lunch in the cafeteria.',
      '*Please enter the classroom before 9:10. Bus times may be slightly delayed on rainy days.',
    ],
    englishTranslation:
      '[Station → Sakura School (Saturday Morning)] (1) Departs 8:15 → Arrives 8:30  (2) Departs 8:45 → Arrives 9:00  (3) Departs 9:20 → Arrives 9:35. [School Schedule] 9:10–9:50 Principal’s talk (large classroom) / 10:00–11:30 Song & music session / 11:45–12:30 Bento lunch in the cafeteria. *Please enter the classroom before 9:10. Bus times may be slightly delayed on rainy days.',
    glossary: [
      { term: '発 / 着', reading: 'はつ / ちゃく', meaning: 'departure / arrival (timetable signs)' },
      { term: '予定', reading: 'よてい', meaning: 'schedule / plan' },
      { term: 'おくれる', reading: 'おくれる', meaning: 'to be late / delayed' },
      { term: '〜ことがあります', reading: 'ことがあります', meaning: 'sometimes happens (extension)' },
    ],
    questions: [
      {
        id: 'rq-n5-schedule-1',
        prompt: 'Which is the LATEST bus you can take to be in the classroom before 9:10?',
        options: [
          { id: 'a', label: 'The 9:20 bus' },
          { id: 'b', label: 'The 8:45 bus (arrives 9:00)' },
          { id: 'c', label: 'The 9:35 bus' },
          { id: 'd', label: 'Any bus after 9:00' },
        ],
        correctOptionId: 'b',
        explanation: 'The 8:45 bus arrives at 9:00—ten minutes before 9:10—whereas the 9:20 bus arrives at 9:35 (too late).',
      },
      {
        id: 'rq-n5-schedule-2',
        prompt: 'What happens right after the principal’s talk?',
        options: [
          { id: 'a', label: 'A song and music session (10:00–11:30)' },
          { id: 'b', label: 'Bento lunch in the cafeteria' },
          { id: 'c', label: 'The bus back to the station' },
          { id: 'd', label: 'A Kanji quiz in the library' },
        ],
        correctOptionId: 'a',
        explanation: 'The talk ends at 9:50 and is followed by 10:00〜11:30 歌と音楽の時間.',
      },
      {
        id: 'rq-n5-schedule-3',
        prompt: 'Why should visitors be careful on a rainy Saturday?',
        options: [
          { id: 'a', label: 'The cafeteria stops serving lunch' },
          { id: 'b', label: 'All morning buses are canceled' },
          { id: 'c', label: 'The talk moves to the train station' },
          { id: 'd', label: 'Buses may arrive slightly late' },
        ],
        correctOptionId: 'd',
        explanation: 'バスの時間は雨の日に少しおくれることがあります warns of possible rain delays.',
      },
    ],
  },
  {
    id: 'read-n5-instructions',
    track: 'N5',
    title: 'How to Make Warm Green Tea',
    japaneseTitle: 'おいしいお茶のいれ方',
    genre: 'Simple Instructions',
    paragraphs: [
      '① まず、水をわかしてください。あつい水は少しだけさまします。',
      '② つぎに、きゅうすに茶ばを少し入れてください。おゆをゆっくり入れて、一分ぐらい待ちます。',
      '③ さいごに、カップに少しずつ分けて入れてください。あまり長く待つと、苦くなります。あたたかいうちに飲んでください。',
    ],
    furiganaParagraphs: [
      '① まず、 みず を わかして ください。 あつい みず は すこし だけ さまします。',
      '② つぎ に、 きゅうす に ちゃば を すこし いれて ください。 おゆ を ゆっくり いれて、 いっぷん ぐらい まちます。',
      '③ さいご に、 かっぷ に すこし ずつ わけて いれて ください。 あまり ながく まつ と、 にがく なります。 あたたかい うち に のんで ください。',
    ],
    romajiParagraphs: [
      '1) Mazu, mizu o wakashite kudasai. Atsui mizu wa sukoshi dake samashimasu.',
      '2) Tsugi ni, kyūsu ni chaba o sukoshi irete kudasai. Oyu o yukkuri irete, ippun gurai machimasu.',
      '3) Saigo ni, kappu ni sukoshi zutsu wakete irete kudasai. Amari nagaku matsu to, nigaku narimasu. Atatakai uchi ni nonde kudasai.',
    ],
    romajiSummary:
      '1) Mazu, mizu o wakashite kudasai. Atsui mizu wa sukoshi dake samashimasu. 2) Tsugi ni, kyūsu ni chaba o sukoshi irete kudasai. Oyu o yukkuri irete, ippun gurai machimasu. 3) Saigo ni, kappu ni sukoshi zutsu wakete irete kudasai. Amari nagaku matsu to, nigaku narimasu. Atatakai uchi ni nonde kudasai.',
    englishParagraphs: [
      '1) First, boil some water. Let the hot water cool down just a little.',
      '2) Next, put a small amount of tea leaves into a teapot. Pour in the hot water slowly and wait about one minute.',
      '3) Finally, divide the tea little by little into cups. If you wait too long, it becomes bitter. Please drink it while it is warm.',
    ],
    englishTranslation:
      '1) First, boil some water. Let the hot water cool down just a little. 2) Next, put a small amount of tea leaves into a teapot. Pour in the hot water slowly and wait about one minute. 3) Finally, divide the tea little by little into cups. If you wait too long, it becomes bitter. Please drink it while it is warm.',
    glossary: [
      { term: 'わかして', reading: 'わかして', meaning: 'boil (water)' },
      { term: 'さまします', reading: 'さまします', meaning: 'let cool down' },
      { term: 'きゅうす / 茶ば', reading: 'きゅうす / ちゃば', meaning: 'teapot / tea leaves' },
      { term: '苦くなります', reading: 'にがくなります', meaning: 'becomes bitter' },
    ],
    questions: [
      {
        id: 'rq-n5-instructions-1',
        prompt: 'What should you do right AFTER boiling the water?',
        options: [
          { id: 'a', label: 'Wait ten minutes with the tea leaves inside' },
          { id: 'b', label: 'Let the hot water cool down just a little' },
          { id: 'c', label: 'Add cold milk and ice immediately' },
          { id: 'd', label: 'Pour it straight into the cups without leaves' },
        ],
        correctOptionId: 'b',
        explanation: 'あつい水は少しだけさまします instructs letting the hot water cool slightly right after boiling.',
      },
      {
        id: 'rq-n5-instructions-2',
        prompt: 'How long should the tea steep in the teapot?',
        options: [
          { id: 'a', label: 'About one minute' },
          { id: 'b', label: 'About five minutes' },
          { id: 'c', label: 'About thirty seconds' },
          { id: 'd', label: 'About ten minutes' },
        ],
        correctOptionId: 'a',
        explanation: '一分ぐらい待ちます clearly specifies waiting about one minute.',
      },
      {
        id: 'rq-n5-instructions-3',
        prompt: 'What happens if you steep the tea for too long?',
        options: [
          { id: 'a', label: 'It becomes too sweet' },
          { id: 'b', label: 'It turns into iced tea' },
          { id: 'c', label: 'It becomes bitter' },
          { id: 'd', label: 'It loses its color completely' },
        ],
        correctOptionId: 'c',
        explanation: 'あまり長く待つと、苦くなります warns the tea will turn bitter.',
      },
    ],
  },
  {
    id: 'read-n5-diary',
    track: 'N5',
    title: 'A Rainy Sunday Diary',
    japaneseTitle: '雨の日曜日の日記',
    genre: 'Short Diary Entry',
    paragraphs: [
      '十月十二日（日）雨',
      '今日は朝から雨でしたから、あまり外に出ませんでした。朝は家で古い本を読みながら、ゆっくり休みました。',
      '午後は母と一緒に台所で魚と野菜の料理を作りました。少し時間がかかりましたが、とてもおいしかったです。明日は晴れですから、友達と公園へ行きたいです。',
    ],
    furiganaParagraphs: [
      'じゅうがつ じゅうににち（にち） あめ',
      'きょう は あさ から あめ でした から、 あまり そと に でませんでした。 あさ は いえ で ふるい ほん を よみながら、 ゆっくり やすみました。',
      'ごご は はは と いっしょ に だいどころ で さかな と やさい の りょうり を つくりました。 すこし じかん が かかりました が、 とても おいしかったです。 あした は はれ です から、 ともだち と こうえん へ いきたい です。',
    ],
    romajiParagraphs: [
      'Jūgatsu jūninichi (nichi), ame.',
      'Kyō wa asa kara ame deshita kara, amari soto ni demasen deshita. Asa wa ie de furui hon o yominagara, yukkuri yasumimashita.',
      'Gogo wa haha to issho ni daidokoro de sakana to yasai no ryōri o tsukurimashita. Sukoshi jikan ga kakarimashita ga, totemo oishikatta desu. Ashita wa hare desu kara, tomodachi to kōen e ikitai desu.',
    ],
    romajiSummary:
      'Jūgatsu jūninichi (nichi), ame. Kyō wa asa kara ame deshita kara, amari soto ni demasen deshita. Asa wa ie de furui hon o yominagara, yukkuri yasumimashita. Gogo wa haha to issho ni daidokoro de sakana to yasai no ryōri o tsukurimashita. Sukoshi jikan ga kakarimashita ga, totemo oishikatta desu. Ashita wa hare desu kara, tomodachi to kōen e ikitai desu.',
    englishParagraphs: [
      'October 12 (Sun) — Rain.',
      'Because it rained from the morning today, I didn’t go outside much. In the morning I rested comfortably at home while reading an old book.',
      'In the afternoon I cooked a fish and vegetable dish with my mother in the kitchen. It took a little time, but it was very delicious. Tomorrow will be sunny, so I want to go to the park with my friends.',
    ],
    englishTranslation:
      'October 12 (Sun) — Rain. Because it rained from the morning today, I didn’t go outside much. In the morning I rested comfortably at home while reading an old book. In the afternoon I cooked a fish and vegetable dish with my mother in the kitchen. It took a little time, but it was very delicious. Tomorrow will be sunny, so I want to go to the park with my friends.',
    glossary: [
      { term: '日記', reading: 'にっき', meaning: 'diary / journal' },
      { term: '台所', reading: 'だいどころ', meaning: 'kitchen' },
      { term: '時間がかかりました', reading: 'じかんがかかりました', meaning: 'took time' },
      { term: '晴れ', reading: 'はれ', meaning: 'sunny / clear weather' },
    ],
    questions: [
      {
        id: 'rq-n5-diary-1',
        prompt: 'What was the weather like on October 12?',
        options: [
          { id: 'a', label: 'Sunny all day' },
          { id: 'b', label: 'Snowy and very cold' },
          { id: 'c', label: 'Windy without rain' },
          { id: 'd', label: 'Rainy from the morning' },
        ],
        correctOptionId: 'd',
        explanation: '十月十二日（日）雨 and 朝から雨でしたから confirm it rained from the morning.',
      },
      {
        id: 'rq-n5-diary-2',
        prompt: 'What happened in the afternoon?',
        options: [
          { id: 'a', label: 'The writer read an old book at the library' },
          { id: 'b', label: 'The writer cooked fish and vegetables with their mother' },
          { id: 'c', label: 'The writer went shopping for fruit' },
          { id: 'd', label: 'The writer met friends at the park' },
        ],
        correctOptionId: 'b',
        explanation: '午後は母と一緒に台所で魚と野菜の料理を作りました describes cooking together in the kitchen.',
      },
      {
        id: 'rq-n5-diary-3',
        prompt: 'What does the writer want to do tomorrow?',
        options: [
          { id: 'a', label: 'Go to the park with friends' },
          { id: 'b', label: 'Stay home and finish the old book' },
          { id: 'c', label: 'Cook dinner alone again' },
          { id: 'd', label: 'Take a train to the museum' },
        ],
        correctOptionId: 'a',
        explanation: '明日は晴れですから、友達と公園へ行きたいです expresses wanting to visit the park with friends.',
      },
    ],
  },
  {
    id: 'read-n4-kyoto-notice',
    track: 'N4',
    title: 'Kyoto Ryokan Check-In Notice',
    japaneseTitle: '京都の旅館からのお知らせ',
    genre: 'Practical Notice',
    paragraphs: [
      '本日は「もみじ旅館」をご利用いただき、ありがとうございます。チェックインは午後三時からですが、早く着いた場合は、フロントでお荷物をお預かりすることができます。',
      '大浴場は夜十一時までご利用になれます。なお、館内では大きな声で話したり、走ったりしないようにご協力をお願いいたします。',
      '明日の朝ごはんは七時半から九時まで一階の食堂で用意しております。和食か洋食かを今夜八時までにフロントへお知らせください。',
    ],
    furiganaParagraphs: [
      'ほんじつ は「もみじ りょかん」を ごりよう いただき、 ありがとうございます。 チェックイン は ごご さんじ から です が、 はやく ついた ばあい は、 フロント で おにもつ を おあずかり する こと が できます。',
      'だいよくじょう は よる じゅういちじ まで ごりよう に なれます。 なお、 かんない で は おおきな こえ で はなしたり、 はしったり しない よう に ごきょうりょく を おねがい いたします。',
      'あした の あさごはん は しちじはん から くじ まで いっかい の しょくどう で ようい して おります。 わしょく か ようしょく か を こんや はちじ まで に フロント へ おしらせ ください。',
    ],
    romajiParagraphs: [
      'Honjitsu wa “Momiji Ryokan” o go-riyō itadaki, arigatō gozaimasu. Chekkuin wa gogo sanji kara desu ga, hayaku tsuita baai wa, furonto de o-nimotsu o o-azukari suru koto ga dekimasu.',
      'Daiyokujō wa yoru jūichiji made go-riyō ni naremasu. Nao, kannai de wa ōkina koe de hanashitari, hashittari shinai yō ni go-kyōryoku o onegai itashimasu.',
      'Ashita no asagohan wa shichijihan kara kuji made ikkai no shokudō de yōi shite orimasu. Washoku ka yōshoku ka o kon’ya hachiji made ni furonto e o-shirase kudasai.',
    ],
    romajiSummary:
      'Honjitsu wa “Momiji Ryokan” o go-riyō itadaki, arigatō gozaimasu. Chekkuin wa gogo sanji kara desu ga, hayaku tsuita baai wa, furonto de o-nimotsu o o-azukari suru koto ga dekimasu. Daiyokujō wa yoru jūichiji made go-riyō ni naremasu. Nao, kannai de wa ōkina koe de hanashitari, hashittari shinai yō ni go-kyōryoku o onegai itashimasu. Ashita no asagohan wa shichijihan kara kuji made ikkai no shokudō de yōi shite orimasu. Washoku ka yōshoku ka o kon’ya hachiji made ni furonto e o-shirase kudasai.',
    englishParagraphs: [
      'Thank you for staying at Momiji Ryokan today. Check-in begins at 3:00 PM, though if you arrive early, we can hold your luggage at the front desk.',
      'The large communal bath is open until 11:00 PM. We also kindly ask for your cooperation in refraining from speaking loudly or running inside the inn.',
      'Tomorrow’s breakfast will be served from 7:30 to 9:00 AM in the first-floor dining hall. Please inform the front desk by 8:00 PM tonight whether you prefer Japanese-style or Western-style.',
    ],
    englishTranslation:
      'Thank you for staying at Momiji Ryokan today. Check-in begins at 3:00 PM, though if you arrive early, we can hold your luggage at the front desk. The large communal bath is open until 11:00 PM. We also kindly ask for your cooperation in refraining from speaking loudly or running inside the inn. Tomorrow’s breakfast will be served from 7:30 to 9:00 AM in the first-floor dining hall. Please inform the front desk by 8:00 PM tonight whether you prefer Japanese-style or Western-style.',
    glossary: [
      { term: 'お預かりする', reading: 'おあずかりする', meaning: 'to keep/hold (humble polite)' },
      { term: '大浴場', reading: 'だいよくじょう', meaning: 'large communal bath' },
      { term: '和食 / 洋食', reading: 'わしょく / ようしょく', meaning: 'Japanese-style / Western-style meal' },
    ],
    questions: [
      {
        id: 'rq-n4-1',
        prompt: 'What can guests do if they arrive before 3:00 PM?',
        options: [
          { id: 'a', label: 'Leave their luggage at the front desk' },
          { id: 'b', label: 'Use the communal bath immediately' },
          { id: 'c', label: 'Eat lunch in the first-floor dining hall' },
          { id: 'd', label: 'Check in without waiting' },
        ],
        correctOptionId: 'a',
        explanation: '早く着いた場合は、フロントでお荷物をお預かりすることができます explains luggage storage.',
      },
      {
        id: 'rq-n4-2',
        prompt: 'What must guests tell the front desk by 8:00 PM tonight?',
        options: [
          { id: 'a', label: 'Whether they want Japanese or Western breakfast' },
          { id: 'b', label: 'What time they plan to check out' },
          { id: 'c', label: 'Whether they need a Kyoto train ticket' },
          { id: 'd', label: 'How many towels they need' },
        ],
        correctOptionId: 'a',
        explanation: '和食か洋食かを今夜八時までにフロントへお知らせください asks for breakfast choice by 8:00 PM.',
      },
    ],
  },
  ...N4_NEW_READING_PASSAGES,
  {
    id: 'read-n3-remote-work',
    track: 'N3',
    title: 'Neighborhood Cafés & Changing Work Habits',
    japaneseTitle: '働き方の変化と地域のカフェ',
    genre: 'Opinion Column',
    paragraphs: [
      '近年、パソコン一つでどこでも仕事ができる環境が広がったことで、平日の昼間に地域のカフェを利用する人が増えている。自宅だと集中しにくい一方で、静かすぎる図書館ではオンライン会議に参加できないため、適度な活気があるカフェが選ばれているらしい。',
      'しかし、長時間席を占領する利用者が増えた結果、店側にとっては回転率が下がるという課題も生まれている。だからといって、パソコン作業を全面的に禁止すれば、平日の常連客を失うことになりかねない。',
      'そこで最近は、電源やWi-Fiを備えた作業専用席を設けたり、二時間ごとの追加注文をお願いしたりして、店と客の双方が気持ちよく過ごせる工夫を進める店が増えている。新しい働き方に合わせて、街の空間も少しずつ形を変えているようだ。',
    ],
    romajiParagraphs: [
      'Kinnen, pasokon hitotsu de doko demo shigoto ga dekiru kankyō ga hirogatta koto de, heijitsu no hiruma ni chiiki no kafe o riyō suru hito ga fuete iru. Jitaku da to shūchū shinikui ippō de, shizukasugiru toshokan de wa onrain kaigi ni sanka dekinai tame, tekido na kakki ga aru kafe ga erabarete iru rashii.',
      'Shikashi, chōjikan seki o senryō suru riyōsha ga fueta kekka, misegawa ni totte wa kaitenritsu ga sagaru to iu kadai mo umarete iru. Dakara to itte, pasokon sagyō o zenmenteki ni kinshi sureba, heijitsu no jōrenkyaku o ushinau koto ni narikanenai.',
      'Soko de saikin wa, dengen ya Wi-Fi o sonaeta sagyō sen’yō seki o mōketari, nijikan goto no tsuika chūmon o onegai shitari shite, mise to kyaku no sōhō ga kimochi yoku sugoseru kufū o susumeru mise ga fuete iru. Atarashii hatarakikata ni awasete, machi no kūkan mo sukoshi zutsu katachi o kaete iru yō da.',
    ],
    romajiSummary:
      'With remote work spreading, more people work from neighborhood cafés on weekdays because home feels distracting while libraries do not allow online meetings. Yet long stays lower table turnover. Rather than banning laptops outright and risking losing regulars, many cafés now add dedicated workspace seats or ask for a fresh order every two hours so both shops and guests benefit.',
    englishParagraphs: [
      'In recent years, as environments where people can work anywhere with just a laptop have become widespread, more people are using neighborhood cafés during weekday afternoons. Because it can be hard to concentrate at home while overly quiet libraries do not allow people to join online meetings, cafés with a moderate sense of liveliness appear to be the preferred choice.',
      'However, as more customers occupy seats for long periods, shops face the challenge of lower table turnover. Even so, banning laptop work outright could easily cause them to lose their weekday regular customers.',
      'For this reason, more cafés have recently been introducing creative solutions that let both shops and customers enjoy a comfortable stay, such as setting up dedicated workspace seats with power outlets and Wi-Fi or asking guests to place an additional order every two hours. Along with these new ways of working, the spaces in our neighborhoods seem to be gradually changing shape as well.',
    ],
    englishTranslation:
      'In recent years, as environments where people can work anywhere with just a laptop have become widespread, more people are using neighborhood cafés during weekday afternoons. Because it can be hard to concentrate at home while overly quiet libraries do not allow people to join online meetings, cafés with a moderate sense of liveliness appear to be the preferred choice. However, as more customers occupy seats for long periods, shops face the challenge of lower table turnover. Even so, banning laptop work outright could easily cause them to lose their weekday regular customers. For this reason, more cafés have recently been introducing creative solutions that let both shops and customers enjoy a comfortable stay, such as setting up dedicated workspace seats with power outlets and Wi-Fi or asking guests to place an additional order every two hours. Along with these new ways of working, the spaces in our neighborhoods seem to be gradually changing shape as well.',
    glossary: [
      { term: '回転率', reading: 'かいてんりつ', meaning: 'customer turnover rate' },
      { term: '〜なりかねない', reading: 'なりかねない', meaning: 'could easily end up (negative risk)' },
      { term: '工夫', reading: 'くふう', meaning: 'creative solution / device' },
    ],
    questions: [
      {
        id: 'rq-n3-1',
        prompt: 'According to paragraph 1, why do remote workers prefer cafés over libraries?',
        options: [
          { id: 'a', label: 'Libraries are too quiet for online meetings, whereas cafés have a comfortable buzz.' },
          { id: 'b', label: 'Libraries do not open on weekday mornings.' },
          { id: 'c', label: 'Cafés are always cheaper than working at home.' },
          { id: 'd', label: 'Home internet connections are generally unavailable.' },
        ],
        correctOptionId: 'a',
        explanation: '静かすぎる図書館ではオンライン会議に参加できないため、適度な活気があるカフェが選ばれているらしい directly states this contrast.',
      },
      {
        id: 'rq-n3-2',
        prompt: 'Why do many cafés avoid completely banning laptop work?',
        options: [
          { id: 'a', label: 'They risk losing their weekday regular customers.' },
          { id: 'b', label: 'Local laws require cafés to provide Wi-Fi.' },
          { id: 'c', label: 'Laptop users always spend more than dining groups.' },
          { id: 'd', label: 'Staff members also use the tables for meetings.' },
        ],
        correctOptionId: 'a',
        explanation: '平日の常連客を失うことになりかねない warns they could easily lose weekday regulars.',
      },
    ],
  },
];

export function getReadingByTrack(track: JlptTrack | 'All'): ReadingPassage[] {
  if (track === 'All') return READING_PASSAGES;
  return READING_PASSAGES.filter((item) => item.track === track);
}
