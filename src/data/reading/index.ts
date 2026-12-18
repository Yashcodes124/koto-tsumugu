import type { JlptTrack } from '../../types/adventure';
import type { ReadingPassage } from '../../types/curriculum';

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
    romajiSummary:
      'Ohayō gozaimasu. Watashi wa Mochi desu. Kyō wa ii tenki desu. Asa, umi no chikaku no kafe de atatakai ocha o nomimashita. Pan mo tabemashita. Totemo oishikatta desu. Kore kara eki e itte, tomodachi no Hana-san to aimasu.',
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
    romajiSummary:
      'Senshū no doyōbi, tomodachi to futari de Sakura Kōen e ikimashita. Eki no higashiguchi kara kōen made aruite juppun gurai deshita. Kōen no sakura wa mō takusan saite imashita. Watashitachi wa ki no shita de shashin o tottari, oishii obentō o tabetari shimashita. Gogo wa sukoshi ame ga futta node, chikaku no toshokan ni haitte, shizuka ni hon o yomimashita.',
    englishTranslation:
      'Last Saturday, my friend and I went together to Sakura Park. It took about ten minutes on foot from the station’s east exit to the park. Many cherry blossoms were already blooming there. We took photos under the trees and ate a delicious bento. Because it rained a little in the afternoon, we went into a nearby library and read books quietly. It was a very fun day.',
    glossary: [
      { term: '東口', reading: 'ひがしぐち', meaning: 'east exit' },
      { term: '咲いていました', reading: 'さいていました', meaning: 'were blooming' },
      { term: 'お弁当', reading: 'おべんとう', meaning: 'boxed lunch' },
    ],
    questions: [
      {
        id: 'rq-n5-1',
        prompt: 'How did the friends travel from the station’s east exit to the park?',
        options: [
          { id: 'a', label: 'About 10 minutes on foot' },
          { id: 'b', label: 'About 10 minutes by bus' },
          { id: 'c', label: 'About 20 minutes by bicycle' },
          { id: 'd', label: 'About 5 minutes by taxi' },
        ],
        correctOptionId: 'a',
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
      '午前の授業は九時に始まります。教室で日本語と歴史を勉強します。十二時半に友達と食堂で昼ご飯を食べます。カレーライスが安くておいしいです。',
      '午後は図書館で宿題をして、四時ごろ家に帰ります。毎日忙しいですが、大学生活はとても楽しいです。',
    ],
    furiganaParagraphs: [
      'わたし は だいがくせい です。 げつようび から きんようび まで、 まいにち でんしゃ で だいがく へ かよっています。',
      'ごぜん の じゅぎょう は くじ に はじまります。 きょうしつ で にほんご と れきし を べんきょう します。 じゅうにじはん に ともだち と しょくどう で ひるごはん を たべます。 かれーらいす が やすくて おいしい です。',
      'ごご は としょかん で しゅくだい を して、 よじ ごろ いえ に かえります。 まいにち いそがしい です が、 だいがく せいかつ は とても たのしい です。',
    ],
    romajiSummary:
      'Watashi wa daigakusei desu. Getsuyōbi kara kin’yōbi made, mainichi densha de daigaku e kayotte imasu. Gozen no jugyō wa kuji ni hajimarimasu. Jūnijihan ni shokudō de hirugohan o tabemasu. Gogo wa toshokan de shukudai o shite, yoji goro ie ni kaerimasu.',
    englishTranslation:
      'I am a university student. From Monday to Friday, I commute to university by train every day. Morning classes start at nine o’clock. I study Japanese and history in the classroom. At 12:30, I eat lunch with my friends in the cafeteria. The curry rice is inexpensive and delicious. In the afternoon I do homework at the library and go home around four o’clock. Every day is busy, but university life is very enjoyable.',
    glossary: [
      { term: '通っています', reading: 'かよっています', meaning: 'commute regularly' },
      { term: '授業', reading: 'じゅぎょう', meaning: 'class / lesson' },
      { term: '食堂', reading: 'しょくどう', meaning: 'cafeteria / dining hall' },
    ],
    questions: [
      {
        id: 'rq-n5-college-1',
        prompt: 'How does Kenji travel to university?',
        options: [
          { id: 'a', label: 'By train every weekday' },
          { id: 'b', label: 'On foot with classmates' },
          { id: 'c', label: 'By car only on Mondays' },
          { id: 'd', label: 'By bus after lunch' },
        ],
        correctOptionId: 'a',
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
        prompt: 'Where does he do homework before going home?',
        options: [
          { id: 'a', label: 'At a station café' },
          { id: 'b', label: 'In the cafeteria' },
          { id: 'c', label: 'At the university library' },
          { id: 'd', label: 'On the train' },
        ],
        correctOptionId: 'c',
        explanation: '午後は図書館で宿題をして shows he finishes homework at the library.',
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
      '七時ごろ朝ご飯を作ります。たいてい卵とパンと果物を食べます。それから、暖かいコーヒーを飲みながら、少し日本のニュースを読みます。',
      '七時四十五分に家を出ます。駅まで歩いて八分かかりますから、急ぎません。',
    ],
    furiganaParagraphs: [
      'わたし は まいあさ ろくじはん に おきます。 まず かお を あらって、 つめたい みず を のみます。',
      'しちじ ごろ あさごはん を つくります。 たいてい たまご と ぱん と くだもの を たべます。 それから、 あたたかい こーひー を のみながら、 すこし にほん の にゅーす を よみます。',
      'しちじ よんじゅうごふん に いえ を でます。 えき まで あるいて はっぷん かかります から、 いそぎません。',
    ],
    romajiSummary:
      'Maiasa rokujihan ni okimasu. Mazu kao o aratte, tsumetai mizu o nomimasu. Shichiji goro asagohan o tsukurimasu. Kōhī o nominagara nyūsu o yomimasu. Shichiji yonjūgofun ni ie o demasu.',
    englishTranslation:
      'I wake up at 6:30 every morning. First I wash my face and drink cold water. Around seven o’clock I make breakfast. Usually I eat eggs, bread, and fruit. After that, while drinking warm coffee, I read a bit of Japanese news. I leave home at 7:45. Because it takes eight minutes on foot to the station, I don’t rush.',
    glossary: [
      { term: 'たいてい', reading: 'たいてい', meaning: 'usually / mostly' },
      { term: '〜ながら', reading: 'ながら', meaning: 'while doing ~' },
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
          { id: 'a', label: 'Eggs, bread, and fruit' },
          { id: 'b', label: 'Soup and grilled fish' },
          { id: 'c', label: 'Curry rice and salad' },
          { id: 'd', label: 'Only green tea' },
        ],
        correctOptionId: 'a',
        explanation: 'たいてい卵とパンと果物を食べます lists eggs, bread, and fruit.',
      },
      {
        id: 'rq-n5-routine-3',
        prompt: 'Why doesn’t the writer need to hurry at 7:45?',
        options: [
          { id: 'a', label: 'Their classes start in the afternoon' },
          { id: 'b', label: 'A friend picks them up by car' },
          { id: 'c', label: 'The walk to the station takes only eight minutes' },
          { id: 'd', label: 'They work from home' },
        ],
        correctOptionId: 'c',
        explanation: '駅まで歩いて八分かかりますから explains the station is just an 8-minute walk away.',
      },
    ],
  },
  {
    id: 'read-n5-shopping',
    track: 'N5',
    title: 'Shopping at the Neighborhood Market',
    japaneseTitle: '町のお店で買い物',
    genre: 'Everyday Dialogue & Note',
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
    romajiSummary:
      'Eki no chikaku no atarashii omise de ringo o mittsu to ryokucha o ippon kaimashita. Ringo wa hitotsu hyakunijū-en, ocha wa hyakugojū-en de, zenbu de gohyakujū-en deshita. Jibun no baggu o motte ita node fukuro wa irimasen deshita.',
    englishTranslation:
      'Today I went to a new shop near the station. They sell fruit, vegetables, and inexpensive tea too. I bought three apples and one bottle of green tea. One apple was 120 yen. Since the tea was 150 yen, the total was 510 yen. The store clerk was very kind and asked, "Do you need a bag?" Because I had my own bag, I said, "No, I’m fine."',
    glossary: [
      { term: '全部で', reading: 'ぜんぶで', meaning: 'altogether / in total' },
      { term: '袋', reading: 'ふくろ', meaning: 'shopping bag' },
      { term: 'いりますか', reading: 'いりますか', meaning: 'do you need ~?' },
    ],
    questions: [
      {
        id: 'rq-n5-shopping-1',
        prompt: 'What items did the shopper buy?',
        options: [
          { id: 'a', label: 'Three apples and one bottle of green tea' },
          { id: 'b', label: 'Two oranges and three bottles of water' },
          { id: 'c', label: 'Fresh bread and vegetables' },
          { id: 'd', label: 'One apple and two cups of coffee' },
        ],
        correctOptionId: 'a',
        explanation: 'りんごを三つと、緑茶を一本買いました specifies three apples and one green tea.',
      },
      {
        id: 'rq-n5-shopping-2',
        prompt: 'How much was the total purchase?',
        options: [
          { id: 'a', label: '270 yen' },
          { id: 'b', label: '450 yen' },
          { id: 'c', label: '510 yen' },
          { id: 'd', label: '600 yen' },
        ],
        correctOptionId: 'c',
        explanation: '(120 × 3) + 150 = 510 yen (全部で五百十円でした).',
      },
      {
        id: 'rq-n5-shopping-3',
        prompt: 'Why did the shopper decline the store bag?',
        options: [
          { id: 'a', label: 'They forgot their wallet' },
          { id: 'b', label: 'They already brought their own bag' },
          { id: 'c', label: 'They wanted to eat the apples outside' },
          { id: 'd', label: 'The shop ran out of bags' },
        ],
        correctOptionId: 'b',
        explanation: '自分のバッグを持っていましたから explains they brought their own bag.',
      },
    ],
  },
  {
    id: 'read-n5-transit',
    track: 'N5',
    title: 'Getting Around by Train and Bus',
    japaneseTitle: '電車とバスの乗り方',
    genre: 'Travel Guide',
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
    romajiSummary:
      'Nihon no densha wa jikandōri ni kimasu. IC kādo o tsukau to kaisatsu ga hayakute raku desu. Ōkii eki de wa deguchi o kimete oku to anshin desu. Bijutsukan e wa ekimae kara niban no basu ni notte jūgofun gurai desu.',
    englishTranslation:
      'Trains in Japan arrive on time, so they are very convenient. You can buy paper tickets, though using an IC card makes the ticket gates fast and easy. Large stations have many exits such as North, South, East, and West. When meeting friends, deciding which exit beforehand gives peace of mind. To reach the art museum far from the station, ride Bus #2 from the stop in front of the station; you arrive at the museum entrance in about fifteen minutes.',
    glossary: [
      { term: '時間どおり', reading: 'じかんどおり', meaning: 'on schedule / on time' },
      { term: '改札', reading: 'かいさつ', meaning: 'ticket gate' },
      { term: 'バス停', reading: 'ばすてい', meaning: 'bus stop' },
    ],
    questions: [
      {
        id: 'rq-n5-transit-1',
        prompt: 'Why does the guide recommend using an IC card?',
        options: [
          { id: 'a', label: 'It passes through ticket gates quickly and easily' },
          { id: 'b', label: 'It makes every train trip free on Sundays' },
          { id: 'c', label: 'It reserves seats at every museum' },
          { id: 'd', label: 'Paper tickets are no longer sold' },
        ],
        correctOptionId: 'a',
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
        prompt: 'How long does Bus #2 take to reach the art museum entrance?',
        options: [
          { id: 'a', label: 'About 5 minutes' },
          { id: 'b', label: 'About 10 minutes' },
          { id: 'c', label: 'About 15 minutes' },
          { id: 'd', label: 'About 30 minutes' },
        ],
        correctOptionId: 'c',
        explanation: '十五分ぐらいで美術館の入口に着きます specifies about 15 minutes.',
      },
    ],
  },
  {
    id: 'read-n5-family',
    track: 'N5',
    title: 'Introducing My Family',
    japaneseTitle: 'わたしの家族',
    genre: 'Personal Profile',
    paragraphs: [
      'わたしの家族は四人です。父と母と、小さい妹とわたしです。みんな元気です。',
      '父は東京の会社で働いています。料理が上手で、日曜日によく晩ご飯を作ります。母は小学校の先生です。優しくて、いつも本を読んでいます。',
      '妹は今十歳で、絵をかくのが大好きです。家族みんなで時々海へ出かけます。',
    ],
    furiganaParagraphs: [
      'わたし の かぞく は よにん です。 ちち と はは と、 ちいさい いもうと と わたし です。 みんな げんき です。',
      'ちち は とうきょう の かいしゃ で はたらいています。 りょうり が じょうず で、 にちようび に よく ばんごはん を つくります。 はは は しょうがっこう の せんせい です。 やさしくて、 いつも ほん を よんでいます。',
      'いもうと は いま じゅっさい で、 え を かく の が だいすき です。 かぞく みんな で ときどき うみ へ でかけます。',
    ],
    romajiSummary:
      'Kazoku wa yonin desu: chichi, haha, imōto, watashi. Chichi wa kaisha de hataraite ite ryōri ga jōzu desu. Haha wa shōgakkō no sensei desu. Imōto wa jussai de e o kaku no ga daisuki desu.',
    englishTranslation:
      'There are four people in my family: my father, my mother, my little sister, and me. Everyone is doing well. My father works at a company in Tokyo. He is good at cooking and often makes dinner on Sundays. My mother is an elementary school teacher. She is kind and is always reading books. My younger sister is ten years old now and loves drawing pictures. Sometimes the whole family goes out together to the sea.',
    glossary: [
      { term: '妹', reading: 'いもうと', meaning: 'younger sister' },
      { term: '働いています', reading: 'はたらいています', meaning: 'works at / is working' },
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
        explanation: '料理が上手で、日曜日によく晩ご飯を作ります notes he cooks well on Sundays.',
      },
      {
        id: 'rq-n5-family-2',
        prompt: 'What is the mother’s job?',
        options: [
          { id: 'a', label: 'Company employee' },
          { id: 'b', label: 'Elementary school teacher' },
          { id: 'c', label: 'Bookstore clerk' },
          { id: 'd', label: 'Hospital doctor' },
        ],
        correctOptionId: 'b',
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
    genre: 'Seasonal Essay',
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
    romajiSummary:
      'Haru wa ohanami, natsu no yoru wa hanabi, aki wa suzushii kaze, fuyu wa aoi sora to kirei na kūki. Watashi wa aki no sanpo ga ichiban suki desu.',
    englishTranslation:
      'Spring is warm, and many pretty flowers bloom. When April comes, many people enjoy blossom viewing in the parks. In summer, August is the hottest, though at night you can watch fireworks over the river. In autumn a cool breeze blows and the mountains turn bright red. Winter is cold, yet the sky is blue and the air is crisp and clean. Walking in autumn is my favorite.',
    glossary: [
      { term: 'お花見', reading: 'おはなみ', meaning: 'cherry-blossom viewing' },
      { term: '花火', reading: 'はなび', meaning: 'fireworks' },
      { term: '空気', reading: 'くうき', meaning: 'air' },
    ],
    questions: [
      {
        id: 'rq-n5-weather-1',
        prompt: 'What can people watch at night during the summer?',
        options: [
          { id: 'a', label: 'Fireworks over the river' },
          { id: 'b', label: 'Cherry blossoms in the mountains' },
          { id: 'c', label: 'Red autumn leaves' },
          { id: 'd', label: 'Snowy blue skies' },
        ],
        correctOptionId: 'a',
        explanation: '夜は川の上で花火を見ることができます describes watching fireworks above the river at night.',
      },
      {
        id: 'rq-n5-weather-2',
        prompt: 'How is winter described in the passage?',
        options: [
          { id: 'a', label: 'Rainy and windy every day' },
          { id: 'b', label: 'Cold, with a blue sky and clean air' },
          { id: 'c', label: 'Warm enough for picnics' },
          { id: 'd', label: 'Hottest season of the year' },
        ],
        correctOptionId: 'b',
        explanation: '冬は寒いですが、空が青くて空気がきれいです contrasts cold temperatures with clear blue skies.',
      },
      {
        id: 'rq-n5-weather-3',
        prompt: 'Which activity does the author like best?',
        options: [
          { id: 'a', label: 'Viewing April blossoms' },
          { id: 'b', label: 'Watching summer fireworks' },
          { id: 'c', label: 'Taking walks in autumn' },
          { id: 'd', label: 'Staying indoors in winter' },
        ],
        correctOptionId: 'c',
        explanation: 'わたしは秋の散歩が一番好きです clearly states autumn walks are the favorite.',
      },
    ],
  },
  {
    id: 'read-n5-message',
    track: 'N5',
    title: 'Weekend Study & Café Invitation',
    japaneseTitle: '土曜日のお知らせメモ',
    genre: 'Message & Notice',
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
    romajiSummary:
      'Sakura-san e: Doyōbi no gogo niji ni eki no kitaguchi no chiisai kafe de aimasen ka. Raishū kanji no tesuto ga arimasu kara, issho ni nijikan gurai renshū shitai desu. Kin’yōbi no yūgata made ni henji o kudasai.',
    englishTranslation:
      'To Sakura: Would you like to meet at 2:00 PM this Saturday at the small café by the station’s north exit? Since there is a Kanji test next week, I want to practice together for about two hours. The café is quiet and also has delicious matcha cake. If it’s convenient for you, please reply by Friday evening. I’ll be waiting. — From Ren',
    glossary: [
      { term: '都合がよかったら', reading: 'つごうがよかったら', meaning: 'if your schedule works' },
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
          { id: 'a', label: 'There is a Kanji test next week' },
          { id: 'b', label: 'They are planning a trip to Hokkaido' },
          { id: 'c', label: 'The library is closed on weekdays' },
          { id: 'd', label: 'Sakura lost her notebook' },
        ],
        correctOptionId: 'a',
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
    romajiSummary:
      'Check-in begins at 3:00 PM, though early guests can leave luggage at the front desk. The communal bath is open until 11:00 PM. Breakfast is served from 7:30 to 9:00 AM on the first floor; please inform the desk by 8:00 PM tonight whether you prefer Japanese or Western style.',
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
    romajiSummary:
      'With remote work spreading, more people work from neighborhood cafés on weekdays because home feels distracting while libraries do not allow online meetings. Yet long stays lower table turnover. Rather than banning laptops outright and risking losing regulars, many cafés now add dedicated workspace seats or ask for a fresh order every two hours so both shops and guests benefit.',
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
