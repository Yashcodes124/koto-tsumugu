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
    romajiSummary:
      'Senshū no doyōbi, tomodachi to futari de Sakura Kōen e ikimashita. Eki no higashiguchi kara kōen made aruite juppun gurai deshita. Kōen no sakura wa mō takusan saite imashita. Watashitachi wa ki no shita de shashin o tottari, oishii obentō o tabetari shimashita. Gogo wa sukoshi ame ga futta node, chikaku no toshokan ni haitte, shizuka ni hon o yomimashita.',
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
