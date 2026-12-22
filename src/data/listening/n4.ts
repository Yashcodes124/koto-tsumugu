import type { ListeningDialogue } from '../../types/curriculum';

/**
 * Phase 6E — N4 Listening Curriculum Expansion (21 total dialogues across 5 stages)
 *
 * All 3 preserved original dialogues (`ld-n4-1`, `ld-n4-2`, `ld-n4-3`) remain defined
 * in `src/data/listening/index.ts` with their original IDs, lines, audioText, questions,
 * options, correctOptionId, and explanations intact, and are ordered seamlessly within
 * their pedagogical stages here via exported stage arrays.
 *
 * Every dialogue keeps `audioText === lines.map((l) => l.japanese).join('')` with no
 * speaker labels, romaji, or English embedded in spoken audio.
 */

export const N4_LISTENING_STAGE_1: ListeningDialogue[] = [
  {
    id: 'ld-n4-4',
    track: 'N4',
    title: 'Asking About Store Discounts',
    setting: 'Kyoto Clothing Shop',
    difficulty: 'Beginner',
    speakers: ['Shopper', 'Clerk'],
    lines: [
      {
        speaker: 'Shopper',
        japanese: 'すみません、この青いセーターは千八百円ですか。',
        romaji: 'Sumimasen, kono aoi sētā wa senhappyaku-en desu ka.',
        english: 'Excuse me, is this blue sweater 1,800 yen?',
      },
      {
        speaker: 'Clerk',
        japanese: 'はい。でも今日はセールで二割引きになりますから、千四百四十円です。',
        romaji: 'Hai. Demo kyō wa sēru de niwaribiki ni narimasu kara, senyonhyakuyonjū-en desu.',
        english: 'Yes. However, today it is 20% off for the sale, so it comes to 1,440 yen.',
      },
      {
        speaker: 'Shopper',
        japanese: '安いですね！じゃあ、試着してもいいですか。',
        romaji: 'Yasui desu ne! Jā, shichaku shite mo ii desu ka.',
        english: 'That’s a great price! Then, may I try it on?',
      },
    ],
    audioText:
      'すみません、この青いセーターは千八百円ですか。はい。でも今日はセールで二割引きになりますから、千四百四十円です。安いですね！じゃあ、試着してもいいですか。',
    expressionNotes: [
      { expression: '二割引き', reading: 'にわりびき', level: 'Beyond N5', note: '20% off (1割 = 10%, so 2割 = 20% discount).' },
      { expression: '試着してもいいですか', reading: 'しちゃくしてもいいですか', level: 'Beyond N5', note: 'May I try it on? (〜てもいいですか asks permission).' },
    ],
    question: 'How much does the blue sweater cost during today’s sale?',
    options: [
      { id: 'a', label: '1,800 yen' },
      { id: 'b', label: '1,440 yen' },
      { id: 'c', label: '1,600 yen' },
      { id: 'd', label: '1,240 yen' },
    ],
    correctOptionId: 'b',
    explanation: '今日はセールで二割引きになりますから、千四百四十円です confirms the 20% discounted price is 1,440 yen.',
  },
  {
    id: 'ld-n4-5',
    track: 'N4',
    title: 'Confirming a Dentist Appointment',
    setting: 'Clinic Phone Call',
    difficulty: 'Beginner',
    speakers: ['Receptionist', 'Patient'],
    lines: [
      {
        speaker: 'Receptionist',
        japanese: 'もしもし、桜歯科です。金曜日の午後四時半のご予約の確認でお電話しました。',
        romaji: 'Moshimoshi, Sakura Shika desu. Kin’yōbi no gogo yojihan no go-yoyaku no kakunin de odenwa shimashita.',
        english: 'Hello, this is Sakura Dental Clinic. I’m calling to confirm your appointment on Friday at 4:30 PM.',
      },
      {
        speaker: 'Patient',
        japanese: 'はい、間違いありません。何か持っていく物はありますか。',
        romaji: 'Hai, machigai arimasen. Nanika motte iku mono wa arimasu ka.',
        english: 'Yes, that’s right. Is there anything I should bring with me?',
      },
      {
        speaker: 'Receptionist',
        japanese: '保険証を必ずお持ちください。初めての診察なので、十分前の四時二十分ごろにお越しください。',
        romaji: 'Hokenshō o kanarazu omochi kudasai. Hajimete no shinsatsu nanode, juppun mae no yoji nijuppun goro ni okoshi kudasai.',
        english: 'Please be sure to bring your insurance card. Since it’s your first visit, please arrive ten minutes early, around 4:20 PM.',
      },
    ],
    audioText:
      'もしもし、桜歯科です。金曜日の午後四時半のご予約の確認でお電話しました。はい、間違いありません。何か持っていく物はありますか。保険証を必ずお持ちください。初めての診察なので、十分前の四時二十分ごろにお越しください。',
    expressionNotes: [
      { expression: '確認', reading: 'かくにん', level: 'Beyond N5', note: 'Confirmation / checking details.' },
      { expression: '保険証', reading: 'ほけんしょう', level: 'Beyond N5', note: 'Health insurance card (commonly requested at clinics).' },
      { expression: 'お越しください', reading: 'おこしください', level: 'Beyond N5', note: 'Polite honorific way to say “please come.”' },
    ],
    question: 'When should the patient arrive, and what must they bring?',
    options: [
      { id: 'a', label: 'Friday at 4:30 PM with a passport' },
      { id: 'b', label: 'Thursday at 4:20 PM with a reservation ticket' },
      { id: 'c', label: 'Friday at 4:20 PM with their health insurance card' },
      { id: 'd', label: 'Friday at 4:40 PM with nothing needed' },
    ],
    correctOptionId: 'c',
    explanation: '保険証を必ずお持ちください and 十分前の四時二十分ごろにお越しください specify 4:20 PM and the health insurance card.',
  },
  {
    id: 'ld-n4-6',
    track: 'N4',
    title: 'Asking Directions to the Museum',
    setting: 'Outside Kyoto Station Exit',
    difficulty: 'Beginner',
    speakers: ['Visitor', 'Local'],
    lines: [
      {
        speaker: 'Visitor',
        japanese: 'すみません、近代美術館へはどう行けばいいですか。',
        romaji: 'Sumimasen, Kindai Bijutsukan e wa dō ikeba ii desu ka.',
        english: 'Excuse me, how should I get to the Museum of Modern Art?',
      },
      {
        speaker: 'Local',
        japanese: '改札を出てから右へ曲がってください。コンビニの前を通り過ぎて、五分ぐらい歩くと左手に見えますよ。',
        romaji: 'Kaisatsu o dete kara migi e magatte kudasai. Konbini no mae o tōrisugite, gofun gurai aruku to hidarite ni miemasu yo.',
        english: 'After exiting the ticket gate, turn right. Go past the convenience store and walk for about five minutes—you’ll see it on your left.',
      },
      {
        speaker: 'Visitor',
        japanese: 'ありがとうございます。すぐわかりそうです。',
        romaji: 'Arigatō gozaimasu. Sugu wakarisō desu.',
        english: 'Thank you. It sounds easy to find right away.',
      },
    ],
    audioText:
      'すみません、近代美術館へはどう行けばいいですか。改札を出てから右へ曲がってください。コンビニの前を通り過ぎて、五分ぐらい歩くと左手に見えますよ。ありがとうございます。すぐわかりそうです。',
    expressionNotes: [
      { expression: 'どう行けばいいですか', reading: 'どういけばいいですか', level: 'Beyond N5', note: 'How should I go? (〜ばいい asks for advice or directions).' },
      { expression: '通り過ぎて', reading: 'とおりすぎて', level: 'Beyond N5', note: 'Passing by / going past a landmark.' },
      { expression: 'わかりそうです', reading: 'わかりそうです', level: 'Beyond N5', note: 'It looks/sounds easy to understand (appearance 〜そうです).' },
    ],
    question: 'Which way should the visitor walk to reach the museum?',
    options: [
      { id: 'a', label: 'Turn left at the ticket gate and walk fifteen minutes' },
      { id: 'b', label: 'Go straight past the bank; it is on the right' },
      { id: 'c', label: 'Turn right at the convenience store and take a bus' },
      { id: 'd', label: 'Turn right after the gate, pass the convenience store, and look on the left after 5 minutes' },
    ],
    correctOptionId: 'd',
    explanation: '改札を出てから右へ曲がってください。コンビニの前を通り過ぎて、五分ぐらい歩くと左手に見えますよ gives each step in order.',
  },
  {
    id: 'ld-n4-7',
    track: 'N4',
    title: 'Checking a Delivery Arrival Time',
    setting: 'Home Intercom / Phone Call',
    difficulty: 'Beginner',
    speakers: ['Customer', 'Courier'],
    lines: [
      {
        speaker: 'Customer',
        japanese: 'すみません、今日届く予定の荷物なんですが、何時ごろ着きますか。',
        romaji: 'Sumimasen, kyō todoku yotei no nimotsu nan desu ga, nanji goro tsukimasu ka.',
        english: 'Excuse me, regarding the package scheduled to arrive today, around what time will it get here?',
      },
      {
        speaker: 'Courier',
        japanese: 'お調べしますね。今夜、六時から八時の間にお届けする予定になっています。',
        romaji: 'Oshirabe shimasu ne. Kon’ya, rokuji kara hachiji no aida ni otodoke suru yotei ni natte imasu.',
        english: 'Let me check for you. It is scheduled to be delivered tonight between 6:00 and 8:00 PM.',
      },
      {
        speaker: 'Customer',
        japanese: 'そうですか。じゃあ、その間は家にいるようにします。',
        romaji: 'Sō desu ka. Jā, sono aida wa ie ni iru yō ni shimasu.',
        english: 'I see. Then I’ll make sure to stay home during that window.',
      },
    ],
    audioText:
      'すみません、今日届く予定の荷物なんですが、何時ごろ着きますか。お調べしますね。今夜、六時から八時の間にお届けする予定になっています。そうですか。じゃあ、その間は家にいるようにします。',
    expressionNotes: [
      { expression: '〜間（に）', reading: '〜あいだ（に）', level: 'Beyond N5', note: 'During / within a time window (6:00–8:00 PM).' },
      { expression: 'いるようにします', reading: 'いるようにします', level: 'Beyond N5', note: 'I will make an effort / make sure to stay home.' },
    ],
    question: 'When is the package scheduled to be delivered?',
    options: [
      { id: 'a', label: 'Tomorrow morning between 6:00 and 8:00 AM' },
      { id: 'b', label: 'Tonight between 6:00 and 8:00 PM' },
      { id: 'c', label: 'Tonight after 8:00 PM' },
      { id: 'd', label: 'This afternoon between 2:00 and 4:00 PM' },
    ],
    correctOptionId: 'b',
    explanation: '今夜、六時から八時の間にお届けする予定になっています clearly states tonight between 6:00 and 8:00 PM.',
  },
];

export const N4_LISTENING_STAGE_2_NEW: ListeningDialogue[] = [
  {
    id: 'ld-n4-8',
    track: 'N4',
    title: 'Rescheduling a Study Group',
    setting: 'University Hallway',
    difficulty: 'Core',
    speakers: ['Yuki', 'Daichi'],
    lines: [
      {
        speaker: 'Yuki',
        japanese: 'だいちさん、水曜日の五時の勉強会だけど、アルバイトが入ってしまったので木曜日に変えてもいいかな。',
        romaji: 'Daichi-san, suiyōbi no goji no benkyōkai da kedo, arubaito ga haitte shimatta node mokuyōbi ni kaete mo ii kana.',
        english: 'Daichi, about Wednesday’s 5:00 PM study session—I got scheduled for a part-time shift, so could we move it to Thursday?',
      },
      {
        speaker: 'Daichi',
        japanese: '木曜日は大丈夫だよ。五時でいい？それとも、少し遅くした方がいい？',
        romaji: 'Mokuyōbi wa daijōbu da yo. Goji de ii? Soretomo, sukoshi osoku shita hō ga ii?',
        english: 'Thursday works for me. Is 5:00 fine, or should we make it a little later?',
      },
      {
        speaker: 'Yuki',
        japanese: '四時間目の授業が五時半に終わるから、六時に三百二号室で始めることにしよう。',
        romaji: 'Yojikanme no jugyō ga gojihan ni owaru kara, rokuji ni sanbyakunigōshitsu de hajimeru koto ni shiyō.',
        english: 'My fourth-period class ends at 5:30, so let’s decide to start at 6:00 PM in Room 302.',
      },
      {
        speaker: 'Daichi',
        japanese: 'わかった。みんなにもメッセージを送っておくね。',
        romaji: 'Wakatta. Minna ni mo messēji o okutte oku ne.',
        english: 'Got it. I’ll message everyone else in advance too.',
      },
    ],
    audioText:
      'だいちさん、水曜日の五時の勉強会だけど、アルバイトが入ってしまったので木曜日に変えてもいいかな。木曜日は大丈夫だよ。五時でいい？それとも、少し遅くした方がいい？四時間目の授業が五時半に終わるから、六時に三百二号室で始めることにしよう。わかった。みんなにもメッセージを送っておくね。',
    expressionNotes: [
      { expression: '入ってしまった', reading: 'はいってしまった', level: 'Beyond N5', note: '〜てしまう indicates something happened unexpectedly or regrettably.' },
      { expression: '始めることにしよう', reading: 'はじめることにしよう', level: 'Beyond N5', note: 'Let’s decide to start (volitional form of 〜ことにする).' },
      { expression: '送っておくね', reading: 'おくっておくね', level: 'Beyond N5', note: '〜ておく means doing something in advance as preparation.' },
    ],
    question: 'When and where will the study group meet now?',
    options: [
      { id: 'a', label: 'Wednesday at 5:00 PM in Room 302' },
      { id: 'b', label: 'Thursday at 5:30 PM in the library' },
      { id: 'c', label: 'Thursday at 6:00 PM in Room 302' },
      { id: 'd', label: 'Friday at 6:00 PM in Room 203' },
    ],
    correctOptionId: 'c',
    explanation: '木曜日に変えてもいいかな and 六時に三百二号室で始めることにしよう establish the revised plan: Thursday at 6:00 PM in Room 302.',
  },
  {
    id: 'ld-n4-9',
    track: 'N4',
    title: 'Train Delay Backup Plan',
    setting: 'Train Platform',
    difficulty: 'Core',
    speakers: ['Hana', 'Ken'],
    lines: [
      {
        speaker: 'Hana',
        japanese: 'あっ、案内板を見て！信号の点検で、特急が二十五分遅れるらしいよ。',
        romaji: 'A, annaiban o mite! Shingō no tenken de, tokkyū ga nijūgofun okureru rashii yo.',
        english: 'Oh, look at the departure board! Apparently the limited express is delayed 25 minutes for a signal inspection.',
      },
      {
        speaker: 'Ken',
        japanese: 'えっ、待っていたら約束に間に合わないね。各駅停車はすぐ来る？',
        romaji: 'E, matte itara yakusoku ni maniawanai ne. Kakueki teisha wa sugu kuru?',
        english: 'What? If we wait, we won’t make our appointment. Is the local train coming soon?',
      },
      {
        speaker: 'Hana',
        japanese: '五分後に三番線に来るよ。各駅停車の方が十分早く着きそうだから、そっちに乗った方がいいよ。',
        romaji: 'Gofungo ni sanbansen ni kuru yo. Kakueki teisha no hō ga juppun hayaku tsukisō da kara, socchi ni notta hō ga ii yo.',
        english: 'It comes to Platform 3 in five minutes. The local looks like it’ll arrive ten minutes earlier, so we should take that one.',
      },
    ],
    audioText:
      'あっ、案内板を見て！信号の点検で、特急が二十五分遅れるらしいよ。えっ、待っていたら約束に間に合わないね。各駅停車はすぐ来る？五分後に三番線に来るよ。各駅停車の方が十分早く着きそうだから、そっちに乗った方がいいよ。',
    expressionNotes: [
      { expression: '遅れるらしい', reading: 'おくれるらしい', level: 'Beyond N5', note: 'It seems / apparently it’s delayed (based on reading the board).' },
      { expression: '間に合わない', reading: 'まにあわない', level: 'Beyond N5', note: 'Won’t make it in time (negative of 間に合う).' },
      { expression: '各駅停車', reading: 'かくえきていしゃ', level: 'Beyond N5', note: 'Local train that stops at every station.' },
    ],
    question: 'Why do Hana and Ken decide to take the local train?',
    options: [
      { id: 'a', label: 'The local train is free because of the inspection' },
      { id: 'b', label: 'The limited express was completely canceled for the day' },
      { id: 'c', label: 'They want to get off at a small station in twenty-five minutes' },
      { id: 'd', label: 'The limited express is delayed 25 minutes, so the local arrives 10 minutes earlier' },
    ],
    correctOptionId: 'd',
    explanation: '特急が二十五分遅れるらしいよ and 各駅停車の方が十分早く着きそうだから explain choosing the local train to arrive 10 minutes sooner.',
  },
  {
    id: 'ld-n4-10',
    track: 'N4',
    title: 'Choosing a Sunday Activity',
    setting: 'Saturday Evening Chat',
    difficulty: 'Core',
    speakers: ['Mina', 'Tomoya'],
    lines: [
      {
        speaker: 'Mina',
        japanese: '明日行こうと思っていた美術館、オンラインのチケットがもう売り切れてしまったんだ。',
        romaji: 'Ashita ikō to omotte ita bijutsukan, onrain no chiketto ga mō urikirete shimatta n da.',
        english: 'The tickets online for the art museum we were planning to visit tomorrow have already sold out.',
      },
      {
        speaker: 'Tomoya',
        japanese: '残念だね。それなら、ずっと行ってみたかった植物園に行くのはどう？',
        romaji: 'Zannen da ne. Sore nara, zutto itte mitakatta shokubutsuen ni iku no wa dō?',
        english: 'That’s a shame. In that case, how about going to the botanical garden I’ve been wanting to try visiting?',
      },
      {
        speaker: 'Mina',
        japanese: 'いいね！天気もよさそうだし、帰りに近くのカフェでケーキも食べようよ。',
        romaji: 'Ii ne! Tenki mo yosasō da shi, kaeri ni chikaku no kafe de kēki mo tabeyō yo.',
        english: 'Sounds great! The weather looks nice too, and let’s have cake at a nearby café on the way back.',
      },
    ],
    audioText:
      '明日行こうと思っていた美術館、オンラインのチケットがもう売り切れてしまったんだ。残念だね。それなら、ずっと行ってみたかった植物園に行くのはどう？いいね！天気もよさそうだし、帰りに近くのカフェでケーキも食べようよ。',
    expressionNotes: [
      { expression: '売り切れてしまった', reading: 'うりきれてしまった', level: 'Beyond N5', note: 'Sold out completely (regretful 〜てしまう).' },
      { expression: 'それなら', reading: 'それなら', level: 'Beyond N5', note: '“In that case / if so,” introducing a revised suggestion.' },
      { expression: '行ってみたかった', reading: 'いってみたかった', level: 'Beyond N5', note: 'Wanted to try going (〜てみる + たい).' },
    ],
    question: 'What did Mina and Tomoya decide to do tomorrow instead?',
    options: [
      { id: 'a', label: 'Wait outside the art museum for spare tickets' },
      { id: 'b', label: 'Visit the botanical garden and stop at a nearby café' },
      { id: 'c', label: 'Stay home and watch a movie because of rain' },
      { id: 'd', label: 'Go to the museum next Sunday morning' },
    ],
    correctOptionId: 'b',
    explanation: '植物園に行くのはどう？ followed by いいね！…帰りに近くのカフェでケーキも食べようよ confirms the new plan.',
  },
];

export const N4_LISTENING_STAGE_3_NEW: ListeningDialogue[] = [
  {
    id: 'ld-n4-11',
    track: 'N4',
    title: 'Exchanging a Damaged Cup',
    setting: 'Kitchenware Store Counter',
    difficulty: 'Core',
    speakers: ['Customer', 'Clerk'],
    lines: [
      {
        speaker: 'Customer',
        japanese: 'すみません、昨日ここで買った千二百円のマグカップなんですが、開けたら少し割れていたんです。交換してもらえますか。',
        romaji: 'Sumimasen, kinō koko de katta sen’nihyaku-en no magukappu nan desu ga, aketara sukoshi warete ita n desu. Kōkan shite moraemasu ka.',
        english: 'Excuse me, I bought this 1,200-yen mug here yesterday, and when I opened it, it was slightly cracked. Could I have it exchanged?',
      },
      {
        speaker: 'Clerk',
        japanese: '大変申し訳ありません。同じ柄が売り切れておりますが、こちらの白いカップなら千円でお取り替えできます。',
        romaji: 'Taihen mōshiwake arimasen. Onaji gara ga urikirete orimasu ga, kochira no shiroi kappu nara sen-en de otorikae dekimasu.',
        english: 'We are terribly sorry. The same pattern is sold out, though we can exchange it for this white cup at 1,000 yen.',
      },
      {
        speaker: 'Customer',
        japanese: 'じゃあ、白いのにします。領収書も持ってきました。',
        romaji: 'Jā, shiroi no ni shimasu. Ryōshūsho mo motte kimashita.',
        english: 'Then I’ll go with the white one. I brought the receipt too.',
      },
      {
        speaker: 'Clerk',
        japanese: 'ありがとうございます。差額の二百円をお返しいたします。',
        romaji: 'Arigatō gozaimasu. Sagaku no nihyaku-en o okaeshi itashimasu.',
        english: 'Thank you. We will refund the 200-yen difference.',
      },
    ],
    audioText:
      'すみません、昨日ここで買った千二百円のマグカップなんですが、開けたら少し割れていたんです。交換してもらえますか。大変申し訳ありません。同じ柄が売り切れておりますが、こちらの白いカップなら千円でお取り替えできます。じゃあ、白いのにします。領収書も持ってきました。ありがとうございます。差額の二百円をお返しいたします。',
    expressionNotes: [
      { expression: '交換してもらえますか', reading: 'こうかんしてもらえますか', level: 'Beyond N5', note: 'Could you exchange it for me? (potential of 〜てもらう).' },
      { expression: '領収書', reading: 'りょうしゅうしょ', level: 'Beyond N5', note: 'Official receipt.' },
      { expression: '差額', reading: 'さがく', level: 'Beyond N5', note: 'Price difference (¥1,200 − ¥1,000 = ¥200).' },
    ],
    question: 'What is the outcome of the customer’s request?',
    options: [
      { id: 'a', label: 'They receive the exact same pattern and pay 200 yen extra' },
      { id: 'b', label: 'They receive a full 1,200-yen refund with no cup' },
      { id: 'c', label: 'They exchange it for a white cup and get 200 yen back' },
      { id: 'd', label: 'The store cannot help because the receipt is missing' },
    ],
    correctOptionId: 'c',
    explanation: '白いカップなら千円でお取り替えできます and 差額の二百円をお返しいたします confirm the white-cup exchange plus ¥200 refund.',
  },
  {
    id: 'ld-n4-12',
    track: 'N4',
    title: 'First-Day Café Opening Checklist',
    setting: 'Neighborhood Café Kitchen',
    difficulty: 'Core',
    speakers: ['Manager', 'Staff'],
    lines: [
      {
        speaker: 'Manager',
        japanese: 'おはようございます。開店前にまずテーブルを拭いてから、氷を準備してください。',
        romaji: 'Ohayō gozaimasu. Kaiten mae ni mazu tēburu o fuite kara, kōri o junbi shite kudasai.',
        english: 'Good morning. Before opening, please wipe the tables first and then prepare the ice.',
      },
      {
        speaker: 'Staff',
        japanese: 'はい、わかりました。オーブンもすぐつけなければなりませんか。',
        romaji: 'Hai, wakarimashita. Ōbun mo sugu tsukenakereba narimasen ka.',
        english: 'Yes, understood. Do I need to turn on the oven right away too?',
      },
      {
        speaker: 'Manager',
        japanese: 'まだつけなくてもいいです。パンを焼くのは九時からなので、八時半につけておけば大丈夫ですよ。',
        romaji: 'Mada tsukenakute mo ii desu. Pan o yaku no wa kuji kara nanode, hachijihan ni tsukete okeba daijōbu desu yo.',
        english: 'You don’t have to turn it on yet. We start baking at 9:00, so turning it on at 8:30 will be fine.',
      },
    ],
    audioText:
      'おはようございます。開店前にまずテーブルを拭いてから、氷を準備してください。はい、わかりました。オーブンもすぐつけなければなりませんか。まだつけなくてもいいです。パンを焼くのは九時からなので、八時半につけておけば大丈夫ですよ。',
    expressionNotes: [
      { expression: '〜てから', reading: '〜てから', level: 'Core N5', note: 'Indicates sequence (“after wiping the tables, prepare the ice”).' },
      { expression: 'つけなくてもいい', reading: 'つけなくてもいい', level: 'Beyond N5', note: 'You do not have to turn it on (opposite of 〜なければならない).' },
    ],
    question: 'When should the new staff member turn on the oven?',
    options: [
      { id: 'a', label: 'Immediately before wiping the tables' },
      { id: 'b', label: 'At 9:30 AM after customers arrive' },
      { id: 'c', label: 'They do not need to use the oven today' },
      { id: 'd', label: 'At 8:30 AM, thirty minutes before baking starts' },
    ],
    correctOptionId: 'd',
    explanation: 'パンを焼くのは九時からなので、八時半につけておけば大丈夫ですよ specifies turning it on at 8:30 AM.',
  },
  {
    id: 'ld-n4-13',
    track: 'N4',
    title: 'Using the Station Coin Locker',
    setting: 'Kyoto Station Concourse',
    difficulty: 'Core',
    speakers: ['Traveler', 'Attendant'],
    lines: [
      {
        speaker: 'Traveler',
        japanese: 'すみません、このコインロッカーの使い方を教えてもらえますか。ICカードで払いたいです。',
        romaji: 'Sumimasen, kono koin rokkā no tsukaikata o oshiete moraemasu ka. Ai-Shī kādo de haraitai desu.',
        english: 'Excuse me, could you show me how to use this coin locker? I want to pay with an IC card.',
      },
      {
        speaker: 'Attendant',
        japanese: 'はい。荷物を入れてドアを閉めてから、画面の「預ける」を押してください。中サイズなら四百円です。',
        romaji: 'Hai. Nimotsu o irete doa o shimete kara, gamen no “azukeru” o oshite kudasai. Chū saizu nara yonhyaku-en desu.',
        english: 'Certainly. Put your bag in, close the door, and then press “Store” on the screen. A medium locker is 400 yen.',
      },
      {
        speaker: 'Attendant',
        japanese: 'カードをタッチするとレシートが出ますから、出すときに必要なのでなくさないようにしてくださいね。',
        romaji: 'Kādo o tatchi suru to reshīto ga demasu kara, dasu toki ni hitsuyō nanode nakusanai yō ni shite kudasai ne.',
        english: 'A receipt prints after you tap your card; you’ll need it to retrieve your bag, so please be sure not to lose it.',
      },
    ],
    audioText:
      'すみません、このコインロッカーの使い方を教えてもらえますか。ICカードで払いたいです。はい。荷物を入れてドアを閉めてから、画面の「預ける」を押してください。中サイズなら四百円です。カードをタッチするとレシートが出ますから、出すときに必要なのでなくさないようにしてくださいね。',
    expressionNotes: [
      { expression: '使い方', reading: 'つかいかた', level: 'Beyond N5', note: 'How to use (verb stem + 方).' },
      { expression: 'なくさないようにしてください', reading: 'なくさないようにしてください', level: 'Beyond N5', note: 'Please be careful not to lose it (negative 〜ようにする).' },
    ],
    question: 'Why must the traveler keep the receipt carefully?',
    options: [
      { id: 'a', label: 'To receive a 400-yen refund later' },
      { id: 'b', label: 'Because it is required to take the luggage back out' },
      { id: 'c', label: 'To enter the museum for free' },
      { id: 'd', label: 'Because IC cards cannot be used without a receipt' },
    ],
    correctOptionId: 'b',
    explanation: '出すときに必要なのでなくさないようにしてくださいね directly states the receipt is needed when retrieving the bag.',
  },
  {
    id: 'ld-n4-14',
    track: 'N4',
    title: 'Community Center Pool Rules',
    setting: 'Pool Reception Desk',
    difficulty: 'Core',
    speakers: ['Member', 'Staff'],
    lines: [
      {
        speaker: 'Member',
        japanese: '初めてプールを使います。気をつけることはありますか。',
        romaji: 'Hajimete pūru o tsukaimasu. Ki o tsukeru koto wa arimasu ka.',
        english: 'It’s my first time using the pool. Are there any rules I should keep in mind?',
      },
      {
        speaker: 'Staff',
        japanese: '水泳帽を必ずかぶらなければなりません。あと、時計やアクセサリーは外してください。',
        romaji: 'Suieibō o kanarazu kaburanakereba narimasen. Ato, tokei ya akusesarī wa hazushite kudasai.',
        english: 'You must wear a swim cap. Also, please remove watches and accessories.',
      },
      {
        speaker: 'Member',
        japanese: 'わかりました。ロッカーにお金はかかりますか。',
        romaji: 'Wakarimashita. Rokkā ni okane wa kakarimasu ka.',
        english: 'Got it. Do the lockers cost money?',
      },
      {
        speaker: 'Staff',
        japanese: '百円玉を入れますが、終わったら戻ってきます。なお、混んでいる日は五十分までとなっています。',
        romaji: 'Hyakuendama o iremasu ga, owattara modotte kimasu. Nao, konde iru hi wa gojuppun made to natte imasu.',
        english: 'You insert a 100-yen coin, though it comes back when you finish. On crowded days, use is limited to 50 minutes.',
      },
    ],
    audioText:
      '初めてプールを使います。気をつけることはありますか。水泳帽を必ずかぶらなければなりません。あと、時計やアクセサリーは外してください。わかりました。ロッカーにお金はかかりますか。百円玉を入れますが、終わったら戻ってきます。なお、混んでいる日は五十分までとなっています。',
    expressionNotes: [
      { expression: 'かぶらなければなりません', reading: 'かぶらなければなりません', level: 'Beyond N5', note: 'Must wear (on the head) — obligation form 〜なければならない.' },
      { expression: '戻ってきます', reading: 'もどってきます', level: 'Beyond N5', note: 'Comes back / is returned (〜てくる).' },
    ],
    question: 'What is true about the locker coin and pool rules?',
    options: [
      { id: 'a', label: 'Lockers cost 500 yen and never return the money' },
      { id: 'b', label: 'Swim caps are optional on quiet weekday mornings' },
      { id: 'c', label: 'The 100-yen locker coin is returned, and a swim cap is required' },
      { id: 'd', label: 'Visitors must keep their watches on while swimming' },
    ],
    correctOptionId: 'c',
    explanation: '水泳帽を必ずかぶらなければなりません and 百円玉を入れますが、終わったら戻ってきます confirm both points.',
  },
];

export const N4_LISTENING_STAGE_4_NEW: ListeningDialogue[] = [
  {
    id: 'ld-n4-15',
    track: 'N4',
    title: 'Department Store Closing & Lost Item',
    setting: 'Department Store PA Announcement',
    difficulty: 'Challenge',
    speakers: ['Announcer'],
    lines: [
      {
        speaker: 'Announcer',
        japanese: 'お客様にお知らせいたします。当店はあと十五分、夜八時半をもちまして閉店いたします。',
        romaji: 'Okyakusama ni oshirase itashimasu. Tōten wa ato jūgofun, yoru hachijihan o mochimashite heiten itashimasu.',
        english: 'Attention shoppers. This store will close in 15 minutes, at 8:30 PM.',
      },
      {
        speaker: 'Announcer',
        japanese: 'また、先ほど三階のエスカレーター付近で、青い折りたたみ傘が見つかりました。一階の案内所でお預かりしております。',
        romaji: 'Mata, sakihodo sangai no esukarētā fukin de, aoi oritatamigasa ga mitsukarimashita. Ikkai no annaijo de oazukari shite orimasu.',
        english: 'Also, a blue folding umbrella was just found near the third-floor escalator. We are keeping it at the first-floor information desk.',
      },
      {
        speaker: 'Announcer',
        japanese: 'お心当たりのある方は、閉店までにお越しください。',
        romaji: 'Okokoroatari no aru kata wa, heiten made ni okoshi kudasai.',
        english: 'If this belongs to you, please come pick it up before closing time.',
      },
    ],
    audioText:
      'お客様にお知らせいたします。当店はあと十五分、夜八時半をもちまして閉店いたします。また、先ほど三階のエスカレーター付近で、青い折りたたみ傘が見つかりました。一階の案内所でお預かりしております。お心当たりのある方は、閉店までにお越しください。',
    expressionNotes: [
      { expression: '折りたたみ傘', reading: 'おりたたみがさ', level: 'Beyond N5', note: 'Folding umbrella.' },
      { expression: 'お預かりしております', reading: 'おあずかりしております', level: 'Beyond N5', note: 'Humble announcement phrase: “We are holding it for safekeeping.”' },
      { expression: 'お心当たりのある方', reading: 'おこころあたりのあるかた', level: 'Beyond N5', note: 'Standard polite lost-and-found phrasing: “Anyone who thinks it might be theirs.”' },
    ],
    question: 'Where should the owner of the blue umbrella go, and by when?',
    options: [
      { id: 'a', label: 'Third-floor escalator before 8:15 PM' },
      { id: 'b', label: 'Second-floor café before 9:00 PM' },
      { id: 'c', label: 'Main entrance after closing at 8:30 PM' },
      { id: 'd', label: 'First-floor information desk before 8:30 PM' },
    ],
    correctOptionId: 'd',
    explanation: '一階の案内所でお預かりしております and 夜八時半をもちまして閉店いたします…閉店までにお越しください specify the 1F info desk before 8:30 PM.',
  },
  {
    id: 'ld-n4-16',
    track: 'N4',
    title: 'Voicemail About a Library Book',
    setting: 'Home Answering Machine',
    difficulty: 'Core',
    speakers: ['Library Staff'],
    lines: [
      {
        speaker: 'Library Staff',
        japanese: 'お電話ありがとうございます。中央図書館でございます。',
        romaji: 'Odenwa arigatō gozaimasu. Chūō Toshokan de gozaimasu.',
        english: 'Thank you for taking our call. This is the Central Library.',
      },
      {
        speaker: 'Library Staff',
        japanese: 'ご予約いただいた小説の準備ができましたので、ご連絡いたしました。',
        romaji: 'Go-yoyaku itadaita shōsetsu no junbi ga dekimashita node, go-renraku itashimashita.',
        english: 'We are contacting you because the novel you reserved is now ready.',
      },
      {
        speaker: 'Library Staff',
        japanese: '今週の日曜日の午後五時まで二階のカウンターでお取り置きしております。図書カードをお持ちになってお越しください。',
        romaji: 'Konshū no nichiyōbi no gogo goji made nikai no kauntā de otorioki shite orimasu. Tosho kādo o omochi ni natte okoshi kudasai.',
        english: 'We are holding it at the second-floor counter until 5:00 PM this Sunday. Please bring your library card when you come.',
      },
    ],
    audioText:
      'お電話ありがとうございます。中央図書館でございます。ご予約いただいた小説の準備ができましたので、ご連絡いたしました。今週の日曜日の午後五時まで二階のカウンターでお取り置きしております。図書カードをお持ちになってお越しください。',
    expressionNotes: [
      { expression: 'お取り置きしております', reading: 'おとりおきしております', level: 'Beyond N5', note: 'Humble expression meaning “we are holding / setting it aside for you.”' },
      { expression: 'お持ちになって', reading: 'おもちになって', level: 'Beyond N5', note: 'Honorific form お〜になる applied to 持つ (“please bring”).' },
    ],
    question: 'What is the deadline and pickup location for the reserved novel?',
    options: [
      { id: 'a', label: 'Second-floor counter by 5:00 PM this Sunday' },
      { id: 'b', label: 'First-floor counter by 5:00 PM this Saturday' },
      { id: 'c', label: 'Second-floor counter by 7:00 PM next Monday' },
      { id: 'd', label: 'The book will be mailed home automatically' },
    ],
    correctOptionId: 'a',
    explanation: '今週の日曜日の午後五時まで二階のカウンターでお取り置きしております specifies Sunday 5:00 PM at the 2F counter.',
  },
  {
    id: 'ld-n4-17',
    track: 'N4',
    title: 'Festival Shuttle Bus Announcement',
    setting: 'River Lantern Festival Notice',
    difficulty: 'Challenge',
    speakers: ['Event Staff'],
    lines: [
      {
        speaker: 'Event Staff',
        japanese: '秋のあかり祭りにお越しの皆様へご案内します。会場へは駅の西口四番乗り場から無料バスが出ています。',
        romaji: 'Aki no Akari Matsuri ni okoshi no minasama e go-annai shimasu. Kaijō e wa eki no nishiguchi yonban noriba kara muryō basu ga dete imasu.',
        english: 'An announcement for everyone attending the Autumn Lantern Festival: free shuttle buses depart for the venue from West Exit Stop 4.',
      },
      {
        speaker: 'Event Staff',
        japanese: 'バスは二十分おきに走っており、会場まで約十分かかります。最終便は夜九時です。',
        romaji: 'Basu wa nijuppun-oki ni hashitte ori, kaijō made yaku juppun kakarimasu. Saishūbin wa yoru kuji desu.',
        english: 'Buses run every 20 minutes and take about 10 minutes to reach the venue. The last bus is at 9:00 PM.',
      },
      {
        speaker: 'Event Staff',
        japanese: 'なお、今夜強い雨が降る場合は、外の音楽イベントは市民ホールの二階で行うそうです。',
        romaji: 'Nao, kon’ya tsuyoi ame ga furu baai wa, soto no ongaku ibento wa shimin hōru no nikai de okonau sō desu.',
        english: 'Also, if it rains heavily tonight, I hear the outdoor music event will be held on the second floor of City Hall.',
      },
    ],
    audioText:
      '秋のあかり祭りにお越しの皆様へご案内します。会場へは駅の西口四番乗り場から無料バスが出ています。バスは二十分おきに走っており、会場まで約十分かかります。最終便は夜九時です。なお、今夜強い雨が降る場合は、外の音楽イベントは市民ホールの二階で行うそうです。',
    expressionNotes: [
      { expression: '二十分おきに', reading: 'にじゅっぷんおきに', level: 'Beyond N5', note: 'Every 20 minutes (interval expression).' },
      { expression: '〜場合は', reading: '〜ばあいは', level: 'Beyond N5', note: '“In the event / case that ~” (formal conditional).' },
      { expression: '行うそうです', reading: 'おこなうそうです', level: 'Beyond N5', note: 'Hearsay そうです (“I heard / organizers say it will be held”).' },
    ],
    question: 'What happens if there is heavy rain tonight?',
    options: [
      { id: 'a', label: 'The shuttle bus changes to East Exit Stop 2' },
      { id: 'b', label: 'The entire festival is postponed until next Sunday' },
      { id: 'c', label: 'The outdoor music event moves to the 2nd floor of City Hall' },
      { id: 'd', label: 'The final shuttle bus departs at 8:00 PM instead of 9:00 PM' },
    ],
    correctOptionId: 'c',
    explanation: '強い雨が降る場合は、外の音楽イベントは市民ホールの二階で行うそうです confirms the indoor fallback location.',
  },
];

export const N4_LISTENING_STAGE_5_NEW: ListeningDialogue[] = [
  {
    id: 'ld-n4-18',
    track: 'N4',
    title: 'Comparing Two Ways to Osaka',
    setting: 'Travel Planning Desk',
    difficulty: 'Challenge',
    speakers: ['Sora', 'Clerk'],
    lines: [
      {
        speaker: 'Sora',
        japanese: '大阪で午後二時から面接があるので、遅くとも一時五十分までには着きたいんです。安い行き方はありますか。',
        romaji: 'Ōsaka de gogo niji kara mensetsu ga aru node, osokutomo ichiji gojuppun made ni wa tsukitai n desu. Yasui ikikata wa arimasu ka.',
        english: 'I have an interview in Osaka starting at 2:00 PM, so I want to arrive by 1:50 PM at the latest. Is there a cheap way to go?',
      },
      {
        speaker: 'Clerk',
        japanese: '高速バスは九百円で安いですが、一時の便に乗っても七十五分かかるので、二時十五分に着いてしまいます。',
        romaji: 'Kōsoku basu wa kyūhyaku-en de yasui desu ga, ichiji no bin ni notte mo nanajūgofun kakaru node, niji jūgofun ni tsuite shimaimasu.',
        english: 'The highway bus is cheap at 900 yen, but even on the 1:00 PM bus it takes 75 minutes, so you’d end up arriving at 2:15 PM.',
      },
      {
        speaker: 'Clerk',
        japanese: '特急電車なら千八百円しますが、一時十分発で三十五分で着きますから、一時四十五分に到着できます。',
        romaji: 'Tokkyū densha nara senhappyaku-en shimasu ga, ichiji juppun hatsu de sanjūgofun de tsukimasu kara, ichiji yonjūgofun ni tōchaku dekimasu.',
        english: 'The limited express train costs 1,800 yen, though it departs at 1:10 PM and takes 35 minutes, arriving at 1:45 PM.',
      },
      {
        speaker: 'Sora',
        japanese: 'バスは安いのに間に合いませんね。じゃあ、安心のために特急電車で行くことにします。',
        romaji: 'Basu wa yasui noni maniaimasen ne. Jā, anshin no tame ni tokkyū densha de iku koto ni shimasu.',
        english: 'Even though the bus is cheap, I wouldn’t make it in time. Then for peace of mind, I’ll decide to take the limited express.',
      },
    ],
    audioText:
      '大阪で午後二時から面接があるので、遅くとも一時五十分までには着きたいんです。安い行き方はありますか。高速バスは九百円で安いですが、一時の便に乗っても七十五分かかるので、二時十五分に着いてしまいます。特急電車なら千八百円しますが、一時十分発で三十五分で着きますから、一時四十五分に到着できます。バスは安いのに間に合いませんね。じゃあ、安心のために特急電車で行くことにします。',
    expressionNotes: [
      { expression: '遅くとも', reading: 'おそくとも', level: 'Beyond N5', note: '“At the very latest.”' },
      { expression: '安いのに', reading: 'やすいのに', level: 'Beyond N5', note: '“Even though it’s cheap” (contrast 〜のに).' },
      { expression: '行くことにします', reading: 'いくことにします', level: 'Beyond N5', note: 'Decision made at the moment of speaking (〜ことにする).' },
    ],
    question: 'Which option does Sora choose, and why?',
    options: [
      { id: 'a', label: 'The 1:00 PM bus, to save 900 yen' },
      { id: 'b', label: 'The 1:10 PM limited express, to arrive at 1:45 PM in time for the interview' },
      { id: 'c', label: 'Walking to Osaka because both options are late' },
      { id: 'd', label: 'A later 1:45 PM express arriving at 2:15 PM' },
    ],
    correctOptionId: 'b',
    explanation: 'The bus arrives at 2:15 PM (too late for 2:00 PM), whereas the 1:10 PM limited express arrives at 1:45 PM (before 1:50 PM).',
  },
  {
    id: 'ld-n4-19',
    track: 'N4',
    title: 'Picking a Clinic Appointment Slot',
    setting: 'Neighborhood Clinic Reception',
    difficulty: 'Challenge',
    speakers: ['Patient', 'Receptionist'],
    lines: [
      {
        speaker: 'Patient',
        japanese: '来週、午前に診察を受けたいんですが、火曜日の午前は仕事があって行けません。木曜日の午前は空いていますか。',
        romaji: 'Raishū, gozen ni shinsatsu o uketai n desu ga, kayōbi no gozen wa shigoto ga atte ikemasen. Mokuyōbi no gozen wa aite imasu ka.',
        english: 'I’d like a morning checkup next week, though I have work on Tuesday morning and can’t make it. Is Thursday morning open?',
      },
      {
        speaker: 'Receptionist',
        japanese: '申し訳ありません、木曜日は一日お休みなんです。水曜日の午後は空いていますが、午前がよろしいですか。',
        romaji: 'Mōshiwake arimasen, mokuyōbi wa ichinichi oyasumi nan desu. Suiyōbi no gogo wa aite imasu ga, gozen ga yoroshii desu ka.',
        english: 'I’m sorry, we are closed all day on Thursday. Wednesday afternoon is open, or do you definitely prefer morning?',
      },
      {
        speaker: 'Patient',
        japanese: '午後は毎日アルバイトを入れているので、午前じゃないといけないんです。',
        romaji: 'Gogo wa mainichi arubaito o irete iru node, gozen ja nai to ikenai n desu.',
        english: 'I schedule my part-time job every afternoon, so it has to be in the morning.',
      },
      {
        speaker: 'Receptionist',
        japanese: 'それなら、金曜日の午前十時半なら空いておりますよ。いかがでしょうか。',
        romaji: 'Sore nara, kin’yōbi no gozen jūjihan nara aite orimasu yo. Ikaga deshō ka.',
        english: 'In that case, Friday at 10:30 AM is available. How does that sound?',
      },
      {
        speaker: 'Patient',
        japanese: 'ぜひお願いします！',
        romaji: 'Zehi onegaishimasu!',
        english: 'Yes, please book that!',
      },
    ],
    audioText:
      '来週、午前に診察を受けたいんですが、火曜日の午前は仕事があって行けません。木曜日の午前は空いていますか。申し訳ありません、木曜日は一日お休みなんです。水曜日の午後は空いていますが、午前がよろしいですか。午後は毎日アルバイトを入れているので、午前じゃないといけないんです。それなら、金曜日の午前十時半なら空いておりますよ。いかがでしょうか。ぜひお願いします！',
    expressionNotes: [
      { expression: '午前じゃないといけない', reading: 'ごぜんじゃないといけない', level: 'Beyond N5', note: 'Colloquial obligation pattern: “It has to be in the morning.”' },
      { expression: 'いかがでしょうか', reading: 'いかがでしょうか', level: 'Beyond N5', note: 'Polite service way to ask “How does that sound?”' },
    ],
    question: 'Which appointment time satisfies all of the patient’s constraints?',
    options: [
      { id: 'a', label: 'Tuesday morning' },
      { id: 'b', label: 'Wednesday afternoon' },
      { id: 'c', label: 'Thursday morning' },
      { id: 'd', label: 'Friday at 10:30 AM' },
    ],
    correctOptionId: 'd',
    explanation: 'Tuesday AM (work), Thursday (clinic closed), and Wednesday PM (part-time job) are ruled out; Friday at 10:30 AM works.',
  },
  {
    id: 'ld-n4-20',
    track: 'N4',
    title: 'Choosing a Dinner Restaurant',
    setting: 'Evening Walk Near the Station',
    difficulty: 'Challenge',
    speakers: ['Ken', 'Lisa'],
    lines: [
      {
        speaker: 'Ken',
        japanese: '一人二千円以下で、野菜だけのメニューもあって、駅から近い店がいいよね。',
        romaji: 'Hitori nisen-en ika de, yasai dake no menyū mo atte, eki kara chikai mise ga ii yo ne.',
        english: 'We want a place under 2,000 yen per person, with a vegetarian option, and close to the station, right?',
      },
      {
        speaker: 'Lisa',
        japanese: 'うん。駅前のA店は近くておいしいけど、一人二千五百円かかるし、ちょっと高いかな。',
        romaji: 'Un. Ekimae no Ē-ten wa chikakute oishii kedo, hitori nisen’gohyaku-en kakaru shi, chotto takai kana.',
        english: 'Yeah. Shop A in front of the station is close and tasty, but it costs 2,500 yen per person—maybe a bit pricey.',
      },
      {
        speaker: 'Ken',
        japanese: 'B店は千六百円だけど、肉や魚の料理しかないらしいよ。C店はどう？千八百円で野菜カレーがあるし、歩いて四分だよ。',
        romaji: 'Bī-ten wa senroppyaku-en da kedo, niku ya sakana no ryōri shika nai rashii yo. Shī-ten wa dō? Senhappyaku-en de yasai karē ga aru shi, aruite yonpun da yo.',
        english: 'Shop B is 1,600 yen, but apparently it only serves meat and fish. How about Shop C? It’s 1,800 yen, has vegetable curry, and is a 4-minute walk.',
      },
      {
        speaker: 'Lisa',
        japanese: 'じゃあ、条件に全部合うC店に行こう！',
        romaji: 'Jā, jōken ni zenbu au Shī-ten ni ikō!',
        english: 'Then let’s go to Shop C, which meets all our conditions!',
      },
    ],
    audioText:
      '一人二千円以下で、野菜だけのメニューもあって、駅から近い店がいいよね。うん。駅前のA店は近くておいしいけど、一人二千五百円かかるし、ちょっと高いかな。B店は千六百円だけど、肉や魚の料理しかないらしいよ。C店はどう？千八百円で野菜カレーがあるし、歩いて四分だよ。じゃあ、条件に全部合うC店に行こう！',
    expressionNotes: [
      { expression: '〜し、〜し', reading: '〜し、〜し', level: 'Beyond N5', note: 'Lists multiple reasons or features smoothly.' },
      { expression: '〜しかない', reading: '〜しかない', level: 'Beyond N5', note: '“Only has ~” (restriction with negative verb).' },
      { expression: '条件に全部合う', reading: 'じょうけんにぜんぶあう', level: 'Beyond N5', note: 'Matches all the requirements/conditions.' },
    ],
    question: 'Why do Ken and Lisa choose Shop C?',
    options: [
      { id: 'a', label: 'It costs 1,800 yen, offers vegetable curry, and is a 4-minute walk' },
      { id: 'b', label: 'It is the cheapest at 1,600 yen with vegetable curry' },
      { id: 'c', label: 'It costs 2,500 yen and sits directly inside the station' },
      { id: 'd', label: 'It only serves meat and fish dishes near the park' },
    ],
    correctOptionId: 'a',
    explanation: 'Shop A is over budget (¥2,500), Shop B has no vegetarian dish, while Shop C meets all three conditions (¥1,800, veg curry, 4 min).',
  },
  {
    id: 'ld-n4-21',
    track: 'N4',
    title: 'Final Decision on a Birthday Gift',
    setting: 'Department Store Gift Floor',
    difficulty: 'Challenge',
    speakers: ['Yumi', 'Brother'],
    lines: [
      {
        speaker: 'Yumi',
        japanese: 'お母さんの誕生日に何か買いたいんだけど、予算は四千円までなんだ。このスカーフ、すてきじゃない？',
        romaji: 'Okāsan no tanjōbi ni nanika kaitai n da kedo, yosan wa yonsen-en made nan da. Kono sukāfu, suteki ja nai?',
        english: 'I want to buy something for Mom’s birthday, and our budget is up to 4,000 yen. Isn’t this scarf lovely?',
      },
      {
        speaker: 'Brother',
        japanese: 'いいけど、四千八百円だから予算オーバーだよ。高すぎるよ。',
        romaji: 'Ii kedo, yonsenhappyaku-en da kara yosan ōbā da yo. Takasugiru yo.',
        english: 'It’s nice, though at 4,800 yen it’s over budget. Too expensive.',
      },
      {
        speaker: 'Yumi',
        japanese: 'じゃあ、この湯のみセットはどう？三千二百円だよ。きれいな箱で包んでもらうと、プラス三百円だって。',
        romaji: 'Jā, kono yunomi setto wa dō? Sanzen’nihyaku-en da yo. Kirei na hako de tsutsunde morau to, purasu sanbyaku-en datte.',
        english: 'Then how about this teacup set? It’s 3,200 yen. They said wrapping it in a nice box is an extra 300 yen.',
      },
      {
        speaker: 'Brother',
        japanese: '合計三千五百円なら五百円おつりが来るし、お母さんはお茶が好きだから喜ぶはずだよ。それにしよう！',
        romaji: 'Gōkei sanzen’gohyaku-en nara gohyaku-en otsuri ga kuru shi, okāsan wa ocha ga suki da kara yorokobu hazu da yo. Sore ni shiyō!',
        english: 'At 3,500 yen total we’d have 500 yen left over, and Mom loves tea so she’s sure to love it. Let’s go with that!',
      },
    ],
    audioText:
      'お母さんの誕生日に何か買いたいんだけど、予算は四千円までなんだ。このスカーフ、すてきじゃない？いいけど、四千八百円だから予算オーバーだよ。高すぎるよ。じゃあ、この湯のみセットはどう？三千二百円だよ。きれいな箱で包んでもらうと、プラス三百円だって。合計三千五百円なら五百円おつりが来るし、お母さんはお茶が好きだから喜ぶはずだよ。それにしよう！',
    expressionNotes: [
      { expression: '高すぎる', reading: 'たかすぎる', level: 'Beyond N5', note: '“Too expensive” (adjective stem + すぎる).' },
      { expression: '包んでもらうと', reading: 'つつんでもらうと', level: 'Beyond N5', note: '“If we have it wrapped” (〜てもらう favor + と conditional).' },
      { expression: '喜ぶはずだよ', reading: 'よろこぶはずだよ', level: 'Beyond N5', note: '“She is bound to / surely will be happy” (inference 〜はず).' },
    ],
    question: 'What do they decide to buy, and how much will it cost in total?',
    options: [
      { id: 'a', label: 'The scarf for 4,800 yen' },
      { id: 'b', label: 'The teacup set with box wrapping for 3,500 yen' },
      { id: 'c', label: 'The teacup set without wrapping for 3,200 yen' },
      { id: 'd', label: 'Green tea leaves and a scarf for 4,000 yen' },
    ],
    correctOptionId: 'b',
    explanation: '三千二百円 + プラス三百円 = 合計三千五百円 (¥3,500 total, ¥500 under the ¥4,000 budget).',
  },
];
