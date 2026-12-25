import type { ReadingPassage } from '../../types/curriculum';

/**
 * Phase 6D — 20 new structured JLPT N4-oriented Reading passages.
 * Ordered progressively from short practical notices/messages through
 * narratives, instructions, diaries, written conversations, informational
 * essays, opinions, and multi-condition schedules/comparisons.
 *
 * Note: Not an official or exhaustive JLPT syllabus. All passages, fictional
 * venues, schedules, and comprehension questions are original.
 */
export const N4_NEW_READING_PASSAGES: ReadingPassage[] = [
  // =========================================================================
  // STAGE 1: Short Practical Notices, Emails & Messages (5 new passages)
  // =========================================================================
  {
    id: 'read-n4-museum-notice',
    track: 'N4',
    title: 'Autumn Art Museum Visitor Notice',
    japaneseTitle: 'さくら美術館からのご案内',
    genre: 'Practical Notice',
    paragraphs: [
      '「秋の風景展」は午前九時半から午後五時まで開いています。最終入場は午後四時半です。月曜日はお休みです。',
      '展示室の中では、写真を撮ってはいけません。大きな荷物は、一階のロッカーに入れてください。',
      '入館料は大人が八百円、学生は学生証を見せれば五百円になります。',
    ],
    furiganaParagraphs: [
      '「あき の ふうけいてん」 は ごぜん くじはん から ごご ごじ まで あいています。 さいしゅう にゅうじょう は ごご よじはん です。 げつようび は おやすみ です。',
      'てんじしつ の なか では、 しゃしん を とって は いけません。 おおきな にもつ は、 いっかい の ろっかー に いれて ください。',
      'にゅうかんりょう は おとな が はっぴゃくえん、 がくせい は がくせいしょう を みせれば ごひゃくえん に なります。',
    ],
    romajiParagraphs: [
      '"Aki no Fūkeiten" wa gozen kujihan kara gogo goji made aite imasu. Saishū nyūjō wa gogo yojihan desu. Getsuyōbi wa oyasumi desu.',
      'Tenjishitsu no naka de wa, shashin o totte wa ikemasen. Ōkina nimotsu wa, ikkai no rokkā ni irete kudasai.',
      'Nyūkanryō wa otona ga happyaku-en, gakusei wa gakuseishō o misereba gohyaku-en ni narimasu.',
    ],
    romajiSummary:
      '"Aki no Fūkeiten" wa gozen kujihan kara gogo goji made aite imasu. Saishū nyūjō wa gogo yojihan desu. Getsuyōbi wa oyasumi desu. Tenjishitsu no naka de wa, shashin o totte wa ikemasen. Ōkina nimotsu wa, ikkai no rokkā ni irete kudasai. Nyūkanryō wa otona ga happyaku-en, gakusei wa gakuseishō o misereba gohyaku-en ni narimasu.',
    englishParagraphs: [
      'The "Autumn Scenery Exhibition" is open from 9:30 AM to 5:00 PM. Last admission is 4:30 PM. The museum is closed on Mondays.',
      'You must not take photographs inside the exhibition rooms. Please place large luggage in the first-floor lockers.',
      'Admission is 800 yen for adults, and 500 yen for students if they show a student ID card.',
    ],
    englishTranslation:
      'The "Autumn Scenery Exhibition" is open from 9:30 AM to 5:00 PM. Last admission is 4:30 PM. The museum is closed on Mondays. You must not take photographs inside the exhibition rooms. Please place large luggage in the first-floor lockers. Admission is 800 yen for adults, and 500 yen for students if they show a student ID card.',
    glossary: [
      { term: '最終入場', reading: 'さいしゅうにゅうじょう', meaning: 'last entry / final admission' },
      { term: '展示室', reading: 'てんじしつ', meaning: 'exhibition room / gallery' },
      { term: '荷物', reading: 'にもつ', meaning: 'luggage / bags' },
      { term: '学生証', reading: 'がくせいしょう', meaning: 'student ID card' },
    ],
    questions: [
      {
        id: 'rq-n4-museum-1',
        prompt: 'What is the latest time a visitor can enter the exhibition?',
        options: [
          { id: 'a', label: '5:00 PM' },
          { id: 'b', label: '4:30 PM' },
          { id: 'c', label: '4:00 PM' },
          { id: 'd', label: '9:30 AM' },
        ],
        correctOptionId: 'b',
        explanation: '最終入場は午後四時半です states that last admission is 4:30 PM, thirty minutes before closing at 5:00 PM.',
      },
      {
        id: 'rq-n4-museum-2',
        prompt: 'What must visitors NOT do inside the exhibition rooms?',
        options: [
          { id: 'a', label: 'Look at the autumn scenery' },
          { id: 'b', label: 'Use the first-floor lockers' },
          { id: 'c', label: 'Take photographs' },
          { id: 'd', label: 'Show a student ID card' },
        ],
        correctOptionId: 'c',
        explanation: '展示室の中では、写真を撮ってはいけません prohibits taking photos inside the exhibition rooms.',
      },
      {
        id: 'rq-n4-museum-3',
        prompt: 'How can a student pay the 500-yen admission fee?',
        options: [
          { id: 'a', label: 'By visiting only on Mondays' },
          { id: 'b', label: 'By arriving after 4:30 PM' },
          { id: 'c', label: 'By leaving a bag in a locker' },
          { id: 'd', label: 'By showing a student ID card' },
        ],
        correctOptionId: 'd',
        explanation: '学生は学生証を見せれば五百円になります specifies showing a student ID for the 500-yen rate.',
      },
    ],
  },
  {
    id: 'read-n4-station-notice',
    track: 'N4',
    title: 'Limited Express Platform Change Notice',
    japaneseTitle: '特急電車のおくれと乗りばのお知らせ',
    genre: 'Practical Notice',
    paragraphs: [
      '強い風のため、京都十時十五分発の特急「かも五号」は、二十分おくれて十時三十五分に出発する予定です。',
      '乗りばも二番線から五番線に変わりましたので、お間違いのないようにご注意ください。',
      'お急ぎの方は、三番線の十時二十分発の各駅停車をご利用ください。特急料金は受付でお返しします。',
    ],
    furiganaParagraphs: [
      'つよい かぜ の ため、 きょうと じゅうじ じゅうごふん はつ の とっきゅう 「かも ごごう」 は、 にじゅっぷん おくれて じゅうじ さんじゅうごふん に しゅっぱつ する よてい です。',
      'のりば も にばんせん から ごばんせん に かわりました ので、 おまちがい の ない ように ごちゅうい ください。',
      'おいそぎ の かた は、 さんばんせん の じゅうじ にじゅっぷん はつ の かくえきていしゃ を ごりよう ください。 とっきゅうりょうきん は うけつけ で おかえし します。',
    ],
    romajiParagraphs: [
      'Tsuyoi kaze no tame, Kyōto jūji jūgofun hatsu no tokkyū "Kamo go-gō" wa, nijuppun okurete jūji sanjūgofun ni shuppatsu suru yotei desu.',
      'Noriba mo nibansen kara gobansen ni kawarimashita node, omachigai no nai yō ni gochūi kudasai.',
      'Oisogi no kata wa, sanbansen no jūji nijuppun hatsu no kakuekiteisha o goriyō kudasai. Tokkyūryōkin wa uketsuke de okaeshi shimasu.',
    ],
    romajiSummary:
      'Tsuyoi kaze no tame, Kyōto jūji jūgofun hatsu no tokkyū "Kamo go-gō" wa, nijuppun okurete jūji sanjūgofun ni shuppatsu suru yotei desu. Noriba mo nibansen kara gobansen ni kawarimashita node, omachigai no nai yō ni gochūi kudasai. Oisogi no kata wa, sanbansen no jūji nijuppun hatsu no kakuekiteisha o goriyō kudasai. Tokkyūryōkin wa uketsuke de okaeshi shimasu.',
    englishParagraphs: [
      'Due to strong winds, Limited Express "Kamo No. 5," scheduled to depart Kyoto at 10:15, is expected to leave twenty minutes late at 10:35.',
      'The boarding platform has also changed from Track 2 to Track 5, so please be careful not to go to the wrong track.',
      'Passengers in a hurry may take the 10:20 local train on Track 3. Limited express fees will be refunded at the service counter.',
    ],
    englishTranslation:
      'Due to strong winds, Limited Express "Kamo No. 5," scheduled to depart Kyoto at 10:15, is expected to leave twenty minutes late at 10:35. The boarding platform has also changed from Track 2 to Track 5, so please be careful not to go to the wrong track. Passengers in a hurry may take the 10:20 local train on Track 3. Limited express fees will be refunded at the service counter.',
    glossary: [
      { term: '特急', reading: 'とっきゅう', meaning: 'limited express train' },
      { term: '出発', reading: 'しゅっぱつ', meaning: 'departure' },
      { term: '乗りば', reading: 'のりば', meaning: 'platform / boarding area' },
      { term: '各駅停車', reading: 'かくえきていしゃ', meaning: 'local train (stops at all stations)' },
      { term: '受付', reading: 'うけつけ', meaning: 'service counter / reception' },
    ],
    questions: [
      {
        id: 'rq-n4-station-1',
        prompt: 'Why is the Limited Express "Kamo No. 5" delayed?',
        options: [
          { id: 'a', label: 'Because Track 5 is closed for repairs' },
          { id: 'b', label: 'Because of heavy snow at the counter' },
          { id: 'c', label: 'Because the local train broke down' },
          { id: 'd', label: 'Because of strong winds' },
        ],
        correctOptionId: 'd',
        explanation: '強い風のため gives strong winds as the cause of the twenty-minute delay.',
      },
      {
        id: 'rq-n4-station-2',
        prompt: 'Where should passengers now board "Kamo No. 5"?',
        options: [
          { id: 'a', label: 'Track 2 at 10:15' },
          { id: 'b', label: 'Track 3 at 10:20' },
          { id: 'c', label: 'Track 5 at 10:35' },
          { id: 'd', label: 'Track 5 at 10:15' },
        ],
        correctOptionId: 'c',
        explanation: '二番線から五番線に変わりました and 十時三十五分に出発する予定です show the new platform (Track 5) and revised time (10:35).',
      },
      {
        id: 'rq-n4-station-3',
        prompt: 'What can passengers do if they choose the 10:20 local train instead?',
        options: [
          { id: 'a', label: 'Board it directly from Track 2' },
          { id: 'b', label: 'Get their limited express fee refunded at the counter' },
          { id: 'c', label: 'Exchange their ticket for next Tuesday' },
          { id: 'd', label: 'Pay an extra fee on the train' },
        ],
        correctOptionId: 'b',
        explanation: '特急料金は受付でお返しします explains the limited express surcharge is refunded at the counter.',
      },
    ],
  },
  {
    id: 'read-n4-invite-email',
    track: 'N4',
    title: 'Email Invitation to a Kyoto Concert',
    japaneseTitle: 'コンサートのご招待メール',
    genre: 'Email & Invitation',
    paragraphs: [
      '件名：来週の土曜日、コンサートに行きませんか',
      'ケンさんへ：来週の十一月十五日（土）の夜、さくらホールでピアノのコンサートがあります。六時半から始まりますが、会場は六時に開きます。',
      'チケットが一枚二千五百円で、まだ二枚残っています。行くつもりだったら、十一月十二日（水）の夜までに返事をくださいね。当日は五時四十五分に駅の東口で会いましょう。　―― ユミより',
    ],
    furiganaParagraphs: [
      'けんめい： らいしゅう の どようび、 こんさーと に いきませんか',
      'けんさん へ： らいしゅう の じゅういちがつ じゅうごにち（ど） の よる、 さくら ほーる で ぴあの の こんさーと が あります。 ろくじはん から はじまります が、 かいじょう は ろくじ に あきます。',
      'ちけっと が いちまい にせんごひゃくえん で、 まだ にまい のこっています。 いく つもり だったら、 じゅういちがつ じゅうににち（すい） の よる まで に へんじ を ください ね。 とうじつ は ごじ よんじゅうごふん に えき の ひがしぐち で あいましょう。 ―― ゆみ より',
    ],
    romajiParagraphs: [
      'Kenmei: Raishū no doyōbi, konsāto ni ikimasen ka.',
      'Ken-san e: Raishū no jūichigatsu jūgonichi (do) no yoru, Sakura Hōru de piano no konsāto ga arimasu. Rokujihan kara hajimarimasu ga, kaijō wa rokuji ni akimasu.',
      'Chiketto ga ichimai nisengohyaku-en de, mada nimai nokotte imasu. Iku tsumori dattara, jūichigatsu jūninichi (sui) no yoru made ni henji o kudasai ne. Tōjitsu wa goji yonjūgofun ni eki no higashiguchi de aimashō. — Yumi yori',
    ],
    romajiSummary:
      'Kenmei: Raishū no doyōbi, konsāto ni ikimasen ka. Ken-san e: Raishū no jūichigatsu jūgonichi (do) no yoru, Sakura Hōru de piano no konsāto ga arimasu. Rokujihan kara hajimarimasu ga, kaijō wa rokuji ni akimasu. Chiketto ga ichimai nisengohyaku-en de, mada nimai nokotte imasu. Iku tsumori dattara, jūichigatsu jūnichi (sui) no yoru made ni henji o kudasai ne. Tōjitsu wa goji yonjūgofun ni eki no higashiguchi de aimashō. — Yumi yori',
    englishParagraphs: [
      'Subject: Would you like to go to a concert next Saturday?',
      'To Ken: Next Saturday night, November 15, there is a piano concert at Sakura Hall. It starts at 6:30, and the hall opens at 6:00.',
      'Tickets are 2,500 yen each, and two are still available. If you plan to go, please reply by Wednesday night, November 12. Let’s meet at the station’s East Exit at 5:45 on the day. — From Yumi',
    ],
    englishTranslation:
      'Subject: Would you like to go to a concert next Saturday? To Ken: Next Saturday night, November 15, there is a piano concert at Sakura Hall. It starts at 6:30, and the hall opens at 6:00. Tickets are 2,500 yen each, and two are still available. If you plan to go, please reply by Wednesday night, November 12. Let’s meet at the station’s East Exit at 5:45 on the day. — From Yumi',
    glossary: [
      { term: '件名', reading: 'けんめい', meaning: 'email subject line' },
      { term: '残っています', reading: 'のこっています', meaning: 'are left / remain available' },
      { term: '〜つもり', reading: 'つもり', meaning: 'plan / intend to' },
      { term: '当日', reading: 'とうじつ', meaning: 'that day / the day of the event' },
    ],
    questions: [
      {
        id: 'rq-n4-invite-1',
        prompt: 'What is the main purpose of Yumi’s email?',
        options: [
          { id: 'a', label: 'To cancel a Saturday dinner reservation' },
          { id: 'b', label: 'To explain how to buy piano sheets online' },
          { id: 'c', label: 'To ask Ken to lend her 2,500 yen' },
          { id: 'd', label: 'To invite Ken to a Saturday piano concert' },
        ],
        correctOptionId: 'd',
        explanation: 'Yumi invites Ken to a piano concert on Saturday, November 15, and shares the ticket price, deadline, and meeting place.',
      },
      {
        id: 'rq-n4-invite-2',
        prompt: 'What time does Yumi suggest meeting at the station?',
        options: [
          { id: 'a', label: '5:30 PM at the ticket counter' },
          { id: 'b', label: '6:00 PM at Sakura Hall' },
          { id: 'c', label: '6:30 PM at the West Exit' },
          { id: 'd', label: '5:45 PM at the East Exit' },
        ],
        correctOptionId: 'd',
        explanation: '当日は五時四十五分に駅の東口で会いましょう specifies meeting at 5:45 PM at the East Exit.',
      },
      {
        id: 'rq-n4-invite-3',
        prompt: 'By when should Ken reply if he plans to attend?',
        options: [
          { id: 'a', label: 'Saturday night, November 15' },
          { id: 'b', label: 'Wednesday night, November 12' },
          { id: 'c', label: 'Monday morning, November 10' },
          { id: 'd', label: 'Any time before 6:00 PM on the day' },
        ],
        correctOptionId: 'b',
        explanation: '十一月十二日（水）の夜までに返事をくださいね sets the reply deadline as Wednesday night, November 12.',
      },
    ],
  },
  {
    id: 'read-n4-absence-msg',
    track: 'N4',
    title: 'Message Explaining a Missed Meeting',
    japaneseTitle: '会議欠席の連絡メッセージ',
    genre: 'Message & Explanation',
    paragraphs: [
      '佐藤さん、おはようございます。今朝から喉が痛くて、三十七度八分の熱が出てしまいました。',
      'さっき病院で調べてもらったんですが、風邪だそうです。今日は家で休まなければならないので、午後四時の会議には行けません。本当にすみません。',
      '発表の資料は今夜までにメールで送ります。明日の朝には少し良くなっているはずですが、また連絡します。　―― リン',
    ],
    furiganaParagraphs: [
      'さとうさん、 おはよう ございます。 けさ から のど が いたくて、 さんじゅうななど はちぶ の ねつ が でて しまいました。',
      'さっき びょういん で しらべて もらった ん です が、 かぜ だ そう です。 きょう は いえ で やすまなければ ならない ので、 ごご よじ の かいぎ に は いけません。 ほんとう に すみません。',
      'はっぴょう の しりょう は こんや まで に めーる で おくります。 あした の あさ に は すこし よく なっている はず です が、 また れんらく します。 ―― りん',
    ],
    romajiParagraphs: [
      'Satō-san, ohayō gozaimasu. Kesa kara nodo ga itakute, sanjūnanado hachibu no netsu ga dete shimaimashita.',
      'Sakki byōin de shirabete moratta n desu ga, kaze da sō desu. Kyō wa ie de yasumanakereba naranai node, gogo yoji no kaigi ni wa ikemasen. Hontō ni sumimasen.',
      'Happyō no shiryō wa kon’ya made ni mēru de okurimasu. Ashita no asa ni wa sukoshi yoku natte iru hazu desu ga, mata renraku shimasu. — Rin',
    ],
    romajiSummary:
      'Satō-san, ohayō gozaimasu. Kesa kara nodo ga itakute, sanjūnanado hachibu no netsu ga dete shimaimashita. Sakki byōin de shirabete moratta n desu ga, kaze da sō desu. Kyō wa ie de yasumanakereba naranai node, gogo yoji no kaigi ni wa ikemasen. Hontō ni sumimasen. Happyō no shiryō wa kon’ya made ni mēru de okurimasu. Ashita no asa ni wa sukoshi yoku natte iru hazu desu ga, mata renraku shimasu. — Rin',
    englishParagraphs: [
      'Good morning, Sato. Since this morning my throat has hurt, and I have come down with a 37.8°C fever.',
      'I just got checked at the hospital, and they said it’s a cold. Because I have to rest at home today, I can’t attend the 4:00 PM meeting. I’m really sorry.',
      'I will send the presentation materials by email by tonight. I should be feeling a little better by tomorrow morning, and I’ll contact you again. — Rin',
    ],
    englishTranslation:
      'Good morning, Sato. Since this morning my throat has hurt, and I have come down with a 37.8°C fever. I just got checked at the hospital, and they said it’s a cold. Because I have to rest at home today, I can’t attend the 4:00 PM meeting. I’m really sorry. I will send the presentation materials by email by tonight. I should be feeling a little better by tomorrow morning, and I’ll contact you again. — Rin',
    glossary: [
      { term: '喉', reading: 'のど', meaning: 'throat' },
      { term: '熱', reading: 'ねつ', meaning: 'fever' },
      { term: '〜だそうです', reading: 'だそうです', meaning: 'I heard / they said (hearsay)' },
      { term: '発表の資料', reading: 'はっぴょうのしりょう', meaning: 'presentation materials / slides' },
    ],
    questions: [
      {
        id: 'rq-n4-absence-1',
        prompt: 'Why cannot Rin attend the 4:00 PM meeting?',
        options: [
          { id: 'a', label: 'Rin forgot the meeting was today' },
          { id: 'b', label: 'Rin is visiting Kyoto for work' },
          { id: 'c', label: 'Rin has a cold with a fever and must rest at home' },
          { id: 'd', label: 'The hospital appointment is at 4:00 PM' },
        ],
        correctOptionId: 'c',
        explanation: '喉が痛くて、三十七度八分の熱が出てしまいました…風邪だそうです。今日は家で休まなければならないので gives the medical reason.',
      },
      {
        id: 'rq-n4-absence-2',
        prompt: 'What action does Rin promise to take by tonight?',
        options: [
          { id: 'a', label: 'Drop off paper notes at Sato’s house' },
          { id: 'b', label: 'Call the hospital again for medicine' },
          { id: 'c', label: 'Lead the meeting from a café' },
          { id: 'd', label: 'Send the presentation materials by email' },
        ],
        correctOptionId: 'd',
        explanation: '発表の資料は今夜までにメールで送ります states Rin will email the presentation files tonight.',
      },
      {
        id: 'rq-n4-absence-3',
        prompt: 'What does 「風邪だそうです」 indicate in this message?',
        options: [
          { id: 'a', label: 'Rin heard from the hospital staff that it is a cold' },
          { id: 'b', label: 'Rin guesses it looks like a cold without seeing anyone' },
          { id: 'c', label: 'Sato told Rin to take cold medicine' },
          { id: 'd', label: 'Rin recovered completely from a cold yesterday' },
        ],
        correctOptionId: 'a',
        explanation: 'Plain form + そうです expresses hearsay—reporting what the doctor/hospital told Rin.',
      },
    ],
  },
  {
    id: 'read-n4-time-change',
    track: 'N4',
    title: 'Changing Tomorrow’s Study Session',
    japaneseTitle: '明日の勉強会の時間変更',
    genre: 'Message & Schedule Change',
    paragraphs: [
      'たけしさんへ：明日の木曜日は、午後三時から図書館の二階で一緒に文法を勉強する予定でしたね。',
      '急なアルバイトが入ってしまい、三時に行けなくなりました。本当にごめんなさい。代わりに、金曜日の午後四時半から駅前のカフェで会うのはどうでしょうか。',
      '図書館より少しにぎやかですが、落ち着いて話せる席があります。都合が悪ければ、別の日に変えたほうがいいと思いますので、相談させてください。　―― あや',
    ],
    furiganaParagraphs: [
      'たけしさん へ： あした の もくようび は、 ごご さんじ から としょかん の にかい で いっしょ に ぶんぽう を べんきょう する よてい でした ね。',
      'きゅうな あるばいと が はいって しまい、 さんじ に いけなく なりました。 ほんとう に ごめんなさい。 かわり に、 きんようび の ごご よじはん から えきまえ の かふぇ で あう の は どう でしょうか。',
      'としょかん より すこし にぎやか です が、 おちついて はなせる せき が あります。 つごう が わるければ、 べつ の ひ に かえた ほう が いい と おもいます ので、 そうだん させて ください。 ―― あや',
    ],
    romajiParagraphs: [
      'Takeshi-san e: Ashita no mokuyōbi wa, gogo sanji kara toshokan no nikai de issho ni bunpō o benkyō suru yotei deshita ne.',
      'Kyūna arubaito ga haitte shimai, sanji ni ikenaku narimashita. Hontō ni gomennasai. Kawari ni, kin’yōbi no gogo yojihan kara ekimae no kafe de au no wa dō deshō ka.',
      'Toshokan yori sukoshi nigiyaka desu ga, ochitsuite hanaseru seki ga arimasu. Tsugō ga warukereba, betsu no hi ni kaeta hō ga ii to omoimasu node, sōdan sasete kudasai. — Aya',
    ],
    romajiSummary:
      'Takeshi-san e: Ashita no mokuyōbi wa, gogo sanji kara toshokan no nikai de issho ni bunpō o benkyō suru yotei deshita ne. Kyūna arubaito ga haitte shimai, sanji ni ikenaku narimashita. Hontō ni gomennasai. Kawari ni, kin’yōbi no gogo yojihan kara ekimae no kafe de au no wa dō deshō ka. Toshokan yori sukoshi nigiyaka desu ga, ochitsuite hanaseru seki ga arimasu. Tsugō ga warukereba, betsu no hi ni kaeta hō ga ii to omoimasu node, sōdan sasete kudasai. — Aya',
    englishParagraphs: [
      'To Takeshi: Tomorrow (Thursday), we were planning to study grammar together at 3:00 PM on the second floor of the library, right?',
      'A sudden part-time work shift came up, so I can’t make it at 3:00 anymore. I’m really sorry. Instead, how about meeting on Friday at 4:30 PM at the café in front of the station?',
      'It’s a little livelier than the library, but it has seats where we can talk calmly. If that’s inconvenient, I think it’s better to change to another day, so let’s talk it over. — Aya',
    ],
    englishTranslation:
      'To Takeshi: Tomorrow (Thursday), we were planning to study grammar together at 3:00 PM on the second floor of the library, right? A sudden part-time work shift came up, so I can’t make it at 3:00 anymore. I’m really sorry. Instead, how about meeting on Friday at 4:30 PM at the café in front of the station? It’s a little livelier than the library, but it has seats where we can talk calmly. If that’s inconvenient, I think it’s better to change to another day, so let’s talk it over. — Aya',
    glossary: [
      { term: '急な', reading: 'きゅうな', meaning: 'sudden / unexpected' },
      { term: '代わりに', reading: 'かわりに', meaning: 'instead' },
      { term: 'にぎやか', reading: 'にぎやか', meaning: 'lively / bustling' },
      { term: '相談する', reading: 'そうだんする', meaning: 'to consult / discuss together' },
    ],
    questions: [
      {
        id: 'rq-n4-time-change-1',
        prompt: 'What was the ORIGINAL plan before the change?',
        options: [
          { id: 'a', label: 'Friday at 4:30 PM at the station café' },
          { id: 'b', label: 'Thursday at 3:00 PM on Library 2F' },
          { id: 'c', label: 'Thursday at 4:30 PM at the station café' },
          { id: 'd', label: 'Friday at 3:00 PM on Library 2F' },
        ],
        correctOptionId: 'b',
        explanation: '明日の木曜日は、午後三時から図書館の二階で一緒に文法を勉強する予定でしたね confirms the original time and place.',
      },
      {
        id: 'rq-n4-time-change-2',
        prompt: 'Why does Aya ask to change the schedule?',
        options: [
          { id: 'a', label: 'The library second floor is too noisy' },
          { id: 'b', label: 'Takeshi asked to study on Friday instead' },
          { id: 'c', label: 'She got a sudden part-time work shift' },
          { id: 'd', label: 'She forgot her grammar notebook' },
        ],
        correctOptionId: 'c',
        explanation: '急なアルバイトが入ってしまい、三時に行けなくなりました gives the unexpected work shift as the reason.',
      },
      {
        id: 'rq-n4-time-change-3',
        prompt: 'What does Aya suggest if Friday at 4:30 PM does not work for Takeshi?',
        options: [
          { id: 'a', label: 'Discussing together to pick a different day' },
          { id: 'b', label: 'Canceling the grammar study permanently' },
          { id: 'c', label: 'Meeting at 3:00 PM Thursday anyway' },
          { id: 'd', label: 'Studying at the library without her' },
        ],
        correctOptionId: 'a',
        explanation: '都合が悪ければ、別の日に変えたほうがいいと思いますので、相談させてください offers to discuss another day.',
      },
    ],
  },

  // =========================================================================
  // STAGE 2: Everyday Narratives & Instructions (5 new passages)
  // =========================================================================
  {
    id: 'read-n4-kyoto-trip',
    track: 'N4',
    title: 'An Autumn Day in Kyoto',
    japaneseTitle: '秋の京都旅行',
    genre: 'Everyday Narrative',
    paragraphs: [
      '先週、初めて家族と一緒に京都へ旅行しました。前に写真を見たことがありましたが、実際に見るお寺や神社はとても美しかったです。',
      'まず朝早く起きて、混雑する前に有名なお寺を回りました。それから、川の近くの古い町を散歩して、きれいな景色をたくさん楽しみました。',
      '午後は雨が少し降りそうだったので、早めに駅へ戻ってお土産を買っておきました。帰りの電車でみんなとても眠くなりましたが、いい思い出になりました。',
    ],
    furiganaParagraphs: [
      'せんしゅう、 はじめて かぞく と いっしょ に きょうと へ りょこう しました。 まえ に しゃしん を みた こと が ありました が、 じっさい に みる おてら や じんじゃ は とても うつくしかった です。',
      'まず あさ はやく おきて、 こんざつ する まえ に ゆうめいな おてら を まわりました。 それから、 かわ の ちかく の ふるい まち を さんぽ して、 きれいな けしき を たくさん たのしみました。',
      'ごご は あめ が すこし ふりそう だった ので、 はやめ に えき へ もどって おみやげ を かって おきました。 かえり の でんしゃ で みんな とても ねむく なりました が、 いい おもいで に なりました。',
    ],
    romajiParagraphs: [
      'Senshū, hajimete kazoku to issho ni Kyōto e ryokō shimashita. Mae ni shashin o mita koto ga arimashita ga, jissai ni miru otera ya jinja wa totemo utsukushikatta desu.',
      'Mazu asa hayaku okite, konzatsu suru mae ni yūmeina otera o mawarimashita. Sorekara, kawa no chikaku no furui machi o sanpo shite, kireina keshiki o takusan tanoshimimashita.',
      'Gogo wa ame ga sukoshi furisō datta node, hayame ni eki e modotte omiyage o katte okimashita. Kaeri no densha de minna totemo nemuku narimashita ga, ii omoide ni narimashita.',
    ],
    romajiSummary:
      'Senshū, hajimete kazoku to issho ni Kyōto e ryokō shimashita. Mae ni shashin o mita koto ga arimashita ga, jissai ni miru otera ya jinja wa totemo utsukushikatta desu. Mazu asa hayaku okite, konzatsu suru mae ni yūmeina otera o mawarimashita. Sorekara, kawa no chikaku no furui machi o sanpo shite, kireina keshiki o takusan tanoshimimashita. Gogo wa ame ga sukoshi furisō datta node, hayame ni eki e modotte omiyage o katte okimashita. Kaeri no densha de minna totemo nemuku narimashita ga, ii omoide ni narimashita.',
    englishParagraphs: [
      'Last week, I traveled to Kyoto with my family for the first time. I had seen photos before, but the temples and shrines looked even more beautiful in person.',
      'First, we woke up early in the morning and visited famous temples before they got crowded. After that, we strolled through an old town near the river and enjoyed lots of lovely scenery.',
      'Because it looked like it might rain a little in the afternoon, we returned to the station early and bought souvenirs in advance. Everyone got very sleepy on the train home, yet it became a wonderful memory.',
    ],
    englishTranslation:
      'Last week, I traveled to Kyoto with my family for the first time. I had seen photos before, but the temples and shrines looked even more beautiful in person. First, we woke up early in the morning and visited famous temples before they got crowded. After that, we strolled through an old town near the river and enjoyed lots of lovely scenery. Because it looked like it might rain a little in the afternoon, we returned to the station early and bought souvenirs in advance. Everyone got very sleepy on the train home, yet it became a wonderful memory.',
    glossary: [
      { term: '実際', reading: 'じっさい', meaning: 'in reality / in person' },
      { term: '混雑する', reading: 'こんざつする', meaning: 'to get crowded' },
      { term: '景色', reading: 'けしき', meaning: 'scenery / view' },
      { term: 'お土産', reading: 'おみやげ', meaning: 'souvenir' },
      { term: '思い出', reading: 'おもいで', meaning: 'memory' },
    ],
    questions: [
      {
        id: 'rq-n4-kyoto-trip-1',
        prompt: 'Why did the family wake up early to visit the temples?',
        options: [
          { id: 'a', label: 'The temples closed at noon' },
          { id: 'b', label: 'They wanted to buy souvenirs before breakfast' },
          { id: 'c', label: 'They wanted to visit before the temples got crowded' },
          { id: 'd', label: 'Their return train departed at 10:00 AM' },
        ],
        correctOptionId: 'c',
        explanation: '混雑する前に有名なお寺を回りました explains they went early to avoid crowds.',
      },
      {
        id: 'rq-n4-kyoto-trip-2',
        prompt: 'Why did they return to the station early in the afternoon?',
        options: [
          { id: 'a', label: 'It looked like it was about to rain' },
          { id: 'b', label: 'They lost their train tickets' },
          { id: 'c', label: 'The old town shops were all closed' },
          { id: 'd', label: 'They wanted to eat lunch at home' },
        ],
        correctOptionId: 'a',
        explanation: '午後は雨が少し降りそうだったので uses appearance 〜そう to indicate it looked like rain.',
      },
      {
        id: 'rq-n4-kyoto-trip-3',
        prompt: 'What does this passage show about the writer’s trip?',
        options: [
          { id: 'a', label: 'They visit Kyoto every month alone' },
          { id: 'b', label: 'They did not have time to buy any souvenirs' },
          { id: 'c', label: 'They were disappointed that temples looked like photos' },
          { id: 'd', label: 'It was their first trip to Kyoto and left good memories' },
        ],
        correctOptionId: 'd',
        explanation: '初めて家族と一緒に京都へ旅行しました and いい思い出になりました show it was a memorable first trip.',
      },
    ],
  },
  {
    id: 'read-n4-parttime-job',
    track: 'N4',
    title: 'First Day at a Neighborhood Bakery',
    japaneseTitle: 'パン屋での初めてのアルバイト',
    genre: 'Everyday Narrative',
    paragraphs: [
      '昨日、家の近くのパン屋で初めてのアルバイトをしました。最初はレジの使い方が複雑で、少し緊張しました。',
      'でも、先輩の店員さんが丁寧に教えてくれたので、だんだん慣れてきました。「いらっしゃいませ」と笑顔で言いながら、袋にパンを入れる仕事が楽しかったです。',
      'お客さんに「領収書をください」と言われたときは少し驚きましたが、ちゃんと渡すことができました。これからも仕事を続けたいと思います。',
    ],
    furiganaParagraphs: [
      'きのう、 いえ の ちかく の ぱんや で はじめて の あるばいと を しました。 さいしょ は れじ の つかいかた が ふくざつ で、 すこし きんちょう しました。',
      'でも、 せんぱい の てんいんさん が ていねい に おしえて くれた ので、 だんだん なれて きました。 「いらっしゃいませ」 と えがお で いいながら、 ふくろ に ぱん を いれる しごと が たのしかった です。',
      'おきゃくさん に 「りょうしゅうしょ を ください」 と いわれた とき は すこし おどろきました が、 ちゃんと わたす こと が できました。 これからも しごと を つづけたい と おもいます。',
    ],
    romajiParagraphs: [
      'Kinō, ie no chikaku no pan’ya de hajimete no arubaito o shimashita. Saisho wa reji no tsukaikata ga fukuzatsu de, sukoshi kinchō shimashita.',
      'Demo, senpai no ten’in-san ga teinei ni oshiete kureta node, dandan narete kimashita. "Irasshaimase" to egao de iinagara, fukuro ni pan o ireru shigoto ga tanoshikatta desu.',
      'Okyakusan ni "ryōshūsho o kudasai" to iwareta toki wa sukoshi odorokimashita ga, chanto watasu koto ga dekimashita. Korekara mo shigoto o tsuzuketai to omoimasu.',
    ],
    romajiSummary:
      'Kinō, ie no chikaku no pan’ya de hajimete no arubaito o shimashita. Saisho wa reji no tsukaikata ga fukuzatsu de, sukoshi kinchō shimashita. Demo, senpai no ten’in-san ga teinei ni oshiete kureta node, dandan narete kimashita. "Irasshaimase" to egao de iinagara, fukuro ni pan o ireru shigoto ga tanoshikatta desu. Okyakusan ni "ryōshūsho o kudasai" to iwareta toki wa sukoshi odorokimashita ga, chanto watasu koto ga dekimashita. Korekara mo shigoto o tsuzuketai to omoimasu.',
    englishParagraphs: [
      'Yesterday, I worked my first part-time shift at a bakery near my home. At first the register was complicated to use, so I felt a little nervous.',
      'However, because a senior clerk kindly taught me step by step, I gradually got used to it. I enjoyed packing bread into bags while smiling and saying "Welcome!"',
      'When a customer asked me, "Please give me a receipt," I was a little surprised, but I managed to hand one over properly. I want to keep working here from now on too.',
    ],
    englishTranslation:
      'Yesterday, I worked my first part-time shift at a bakery near my home. At first the register was complicated to use, so I felt a little nervous. However, because a senior clerk kindly taught me step by step, I gradually got used to it. I enjoyed packing bread into bags while smiling and saying "Welcome!" When a customer asked me, "Please give me a receipt," I was a little surprised, but I managed to hand one over properly. I want to keep working here from now on too.',
    glossary: [
      { term: '複雑', reading: 'ふくざつ', meaning: 'complicated' },
      { term: '緊張する', reading: 'きんちょうする', meaning: 'to feel nervous' },
      { term: '丁寧', reading: 'ていねい', meaning: 'polite / careful' },
      { term: '慣れてきました', reading: 'なれてきました', meaning: 'gradually got used to (〜てくる)' },
      { term: '領収書', reading: 'りょうしゅうしょ', meaning: 'official receipt' },
    ],
    questions: [
      {
        id: 'rq-n4-parttime-1',
        prompt: 'Why did the writer feel nervous at the start of the shift?',
        options: [
          { id: 'a', label: 'The bakery was far from home' },
          { id: 'b', label: 'No customers came into the shop' },
          { id: 'c', label: 'No one explained any rules' },
          { id: 'd', label: 'Using the register seemed complicated at first' },
        ],
        correctOptionId: 'd',
        explanation: '最初はレジの使い方が複雑で、少し緊張しました explains the initial nervousness.',
      },
      {
        id: 'rq-n4-parttime-2',
        prompt: 'What helped the writer gradually get used to the work?',
        options: [
          { id: 'a', label: 'They only cleaned the tables all day' },
          { id: 'b', label: 'They watched videos on the internet' },
          { id: 'c', label: 'A family member worked next to them' },
          { id: 'd', label: 'A senior clerk patiently taught them' },
        ],
        correctOptionId: 'd',
        explanation: '先輩の店員さんが丁寧に教えてくれたので credits the senior clerk’s careful teaching.',
      },
      {
        id: 'rq-n4-parttime-3',
        prompt: 'How does the writer feel about continuing the job?',
        options: [
          { id: 'a', label: 'They decided to quit after one day' },
          { id: 'b', label: 'They want to keep working there' },
          { id: 'c', label: 'They only want to work on Sundays' },
          { id: 'd', label: 'They think receipts are too hard to handle' },
        ],
        correctOptionId: 'b',
        explanation: 'これからも仕事を続けたいと思います states clearly they want to continue.',
      },
    ],
  },
  {
    id: 'read-n4-shopping-fix',
    track: 'N4',
    title: 'A Receipt Mistake at the Bookshop',
    japaneseTitle: '本屋での間違い',
    genre: 'Everyday Narrative',
    paragraphs: [
      '昨日、駅前の本屋で小説とノートを買いました。セールだったので、小説は二割引きになるはずでした。',
      '家でレシートを見たら、割引が入っていないのに気づきました。それで、今日もう一度店に行って、店員さんに説明しました。',
      '店員さんはすぐに調べてくれて、「大変失礼しました」と言って、差額の二百円を返してくれました。レシートはすぐ捨てないで、確認しておいたほうがいいですね。',
    ],
    furiganaParagraphs: [
      'きのう、 えきまえ の ほんや で しょうせつ と のーと を かいました。 せーる だった ので、 しょうせつ は にわりびき に なる はず でした。',
      'いえ で れしーと を みたら、 わりびき が はいって いない の に きづきました。 それで、 きょう もう いちど みせ に いって、 てんいんさん に せつめい しました。',
      'てんいんさん は すぐ に しらべて くれて、 「たいへん しつれい しました」 と いって、 さがく の にひゃくえん を かえして くれました。 れしーと は すぐ すてないで、 かくにん して おいた ほう が いい です ね。',
    ],
    romajiParagraphs: [
      'Kinō, ekimae no hon’ya de shōsetsu to nōto o kaimashita. Sēru datta node, shōsetsu wa niwaribiki ni naru hazu deshita.',
      'Ie de reshīto o mitara, waribiki ga haitte inai no ni kizukimashita. Sorede, kyō mō ichido mise ni itte, ten’in-san ni setsumei shimashita.',
      'Ten’in-san wa sugu ni shirabete kurete, "taihen shitsurei shimashita" to itte, sagaku no nihyaku-en o kaeshite kuremashita. Reshīto wa sugu sutenaide, kakunin shite oita hō ga ii desu ne.',
    ],
    romajiSummary:
      'Kinō, ekimae no hon’ya de shōsetsu to nōto o kaimashita. Sēru datta node, shōsetsu wa niwaribiki ni naru hazu deshita. Ie de reshīto o mitara, waribiki ga haitte inai no ni kizukimashita. Sorede, kyō mō ichido mise ni itte, ten’in-san ni setsumei shimashita. Ten’in-san wa sugu ni shirabete kurete, "taihen shitsurei shimashita" to itte, sagaku no nihyaku-en o kaeshite kuremashita. Reshīto wa sugu sutenaide, kakunin shite oita hō ga ii desu ne.',
    englishParagraphs: [
      'Yesterday, I bought a novel and a notebook at the bookshop in front of the station. Since there was a sale, the novel was supposed to be 20% off.',
      'When I checked the receipt at home, I noticed the discount hadn’t been applied. So today I went back to the store and explained it to a clerk.',
      'The clerk checked right away, said "I am terribly sorry," and refunded the 200-yen difference. It’s best not to throw away receipts immediately and to check them.',
    ],
    englishTranslation:
      'Yesterday, I bought a novel and a notebook at the bookshop in front of the station. Since there was a sale, the novel was supposed to be 20% off. When I checked the receipt at home, I noticed the discount hadn’t been applied. So today I went back to the store and explained it to a clerk. The clerk checked right away, said "I am terribly sorry," and refunded the 200-yen difference. It’s best not to throw away receipts immediately and to check them.',
    glossary: [
      { term: '小説', reading: 'しょうせつ', meaning: 'novel' },
      { term: '二割引き', reading: 'にわりびき', meaning: '20% discount' },
      { term: '差額', reading: 'さがく', meaning: 'price difference' },
      { term: '確認する', reading: 'かくにんする', meaning: 'to check / confirm' },
    ],
    questions: [
      {
        id: 'rq-n4-shopfix-1',
        prompt: 'What problem did the shopper notice at home?',
        options: [
          { id: 'a', label: 'The clerk gave them the wrong novel' },
          { id: 'b', label: 'The notebook was missing from the bag' },
          { id: 'c', label: 'The 20% sale discount was not applied on the receipt' },
          { id: 'd', label: 'The credit card reader was broken' },
        ],
        correctOptionId: 'c',
        explanation: '割引が入っていないのに気づきました explains the expected 20% discount was missing.',
      },
      {
        id: 'rq-n4-shopfix-2',
        prompt: 'How did the clerk solve the issue the next day?',
        options: [
          { id: 'a', label: 'Checked quickly, apologized, and refunded 200 yen' },
          { id: 'b', label: 'Refused to refund without the store manager' },
          { id: 'c', label: 'Offered a free novel instead of money' },
          { id: 'd', label: 'Asked the shopper to mail back the notebook' },
        ],
        correctOptionId: 'a',
        explanation: 'すぐに調べてくれて…差額の二百円を返してくれました describes the prompt check, apology, and 200-yen refund.',
      },
      {
        id: 'rq-n4-shopfix-3',
        prompt: 'What lesson does the writer share at the end?',
        options: [
          { id: 'a', label: 'Always buy books online instead of in stores' },
          { id: 'b', label: 'Don’t throw away receipts before checking them' },
          { id: 'c', label: 'Never shop during seasonal sales' },
          { id: 'd', label: 'Only pay for notebooks with cash' },
        ],
        correctOptionId: 'b',
        explanation: 'レシートはすぐ捨てないで、確認しておいたほうがいいですね advises keeping and checking receipts.',
      },
    ],
  },
  {
    id: 'read-n4-cooking-guide',
    track: 'N4',
    title: 'How to Make Simple Teriyaki Chicken',
    japaneseTitle: 'かんたん照り焼きチキンの作り方',
    genre: 'Instructions & Procedure',
    paragraphs: [
      '【材料（二人分）】とり肉一枚、塩少し、しょうゆ大さじ二、砂糖大さじ一、みりん大さじ二。まず、しょうゆと砂糖とみりんを混ぜておきます。',
      '次にとり肉に少し塩をふって、フライパンで皮のほうから四分ぐらい焼きます。色がついたら裏返して、ふたをして三分ほど蒸し焼きにします。',
      '最後に、混ぜておいたたれを入れて、全体にからめながら焼きます。こげやすいので、火は強くしすぎないほうがいいです。ごはんによく合いますよ。',
    ],
    furiganaParagraphs: [
      '【ざいりょう（ふたりぶん）】 とりにく いちまい、 しお すこし、 しょうゆ おおさじ に、 さとう おおさじ いち、 みりん おおさじ に。 まず、 しょうゆ と さとう と みりん を まぜて おきます。',
      'つぎ に とりにく に すこし しお を ふって、 ふらいぱん で かわ の ほう から よんぷん ぐらい やきます。 いろ が ついたら うらがえして、 ふた を して さんぷん ほど むしやき に します。',
      'さいご に、 まぜて おいた たれ を いれて、 ぜんたい に からめながら やきます。 こげやすい ので、 ひ は つよく しすぎない ほう が いい です。 ごはん に よく あいます よ。',
    ],
    romajiParagraphs: [
      'Zairyō (futaribun): toriniku ichimai, shio sukoshi, shōyu ōsaji ni, satō ōsaji ichi, mirin ōsaji ni. Mazu, shōyu to satō to mirin o mazete okimasu.',
      'Tsugi ni toriniku ni sukoshi shio o futte, furaipan de kawa no hō kara yonpun gurai yakimasu. Iro ga tsuitara uragaeshite, futa o shite sanpun hodo mushiyaki ni shimasu.',
      'Saigo ni, mazete oita tare o irete, zentai ni karamenagara yakimasu. Kogeyasui node, hi wa tsuyoku shisuginai hō ga ii desu. Gohan ni yoku aimasu yo.',
    ],
    romajiSummary:
      'Zairyō (futaribun): toriniku ichimai, shio sukoshi, shōyu ōsaji ni, satō ōsaji ichi, mirin ōsaji ni. Mazu, shōyu to satō to mirin o mazete okimasu. Tsugi ni toriniku ni sukoshi shio o futte, furaipan de kawa no hō kara yonpun gurai yakimasu. Iro ga tsuitara uragaeshite, futa o shite sanpun hodo mushiyaki ni shimasu. Saigo ni, mazete oita tare o irete, zentai ni karamenagara yakimasu. Kogeyasui node, hi wa tsuyoku shisuginai hō ga ii desu. Gohan ni yoku aimasu yo.',
    englishParagraphs: [
      '[Ingredients (serves 2)] 1 chicken thigh/piece, a pinch of salt, 2 tbsp soy sauce, 1 tbsp sugar, 2 tbsp mirin. First, mix the soy sauce, sugar, and mirin in advance.',
      'Next, sprinkle a little salt on the chicken and pan-fry it skin-side down for about four minutes. When it gets browned, flip it over, put a lid on, and steam-cook for about three minutes.',
      'Finally, add the prepared sauce and cook while coating the whole piece. Because it burns easily, it’s better not to turn the heat too high. It goes very well with rice!',
    ],
    englishTranslation:
      '[Ingredients (serves 2)] 1 chicken thigh/piece, a pinch of salt, 2 tbsp soy sauce, 1 tbsp sugar, 2 tbsp mirin. First, mix the soy sauce, sugar, and mirin in advance. Next, sprinkle a little salt on the chicken and pan-fry it skin-side down for about four minutes. When it gets browned, flip it over, put a lid on, and steam-cook for about three minutes. Finally, add the prepared sauce and cook while coating the whole piece. Because it burns easily, it’s better not to turn the heat too high. It goes very well with rice!',
    glossary: [
      { term: '大さじ', reading: 'おおさじ', meaning: 'tablespoon' },
      { term: '裏返して', reading: 'うらがえして', meaning: 'flip / turn over' },
      { term: 'たれ', reading: 'たれ', meaning: 'sauce / glaze' },
      { term: 'こげやすい', reading: 'こげやすい', meaning: 'burns easily (〜やすい)' },
    ],
    questions: [
      {
        id: 'rq-n4-cook-1',
        prompt: 'Which three ingredients are mixed together FIRST?',
        options: [
          { id: 'a', label: 'Salt, water, and chicken' },
          { id: 'b', label: 'Soy sauce, sugar, and mirin' },
          { id: 'c', label: 'Salt, sugar, and oil' },
          { id: 'd', label: 'Soy sauce, rice, and salt' },
        ],
        correctOptionId: 'b',
        explanation: 'まず、しょうゆと砂糖とみりんを混ぜておきます instructs mixing those three seasonings first.',
      },
      {
        id: 'rq-n4-cook-2',
        prompt: 'When should you flip the chicken and cover the pan?',
        options: [
          { id: 'a', label: 'Right before mixing the sauce' },
          { id: 'b', label: 'After adding rice to the pan' },
          { id: 'c', label: 'After cooking skin-side down until browned (~4 min)' },
          { id: 'd', label: 'Before turning on the stove' },
        ],
        correctOptionId: 'c',
        explanation: '皮のほうから四分ぐらい焼きます。色がついたら裏返して、ふたをして三分ほど蒸し焼きにします gives that exact sequence.',
      },
      {
        id: 'rq-n4-cook-3',
        prompt: 'Why should you avoid turning the heat too high at the final step?',
        options: [
          { id: 'a', label: 'Because the sauce burns easily' },
          { id: 'b', label: 'Because the lid might melt' },
          { id: 'c', label: 'Because the chicken becomes too salty' },
          { id: 'd', label: 'Because it takes thirty minutes to boil' },
        ],
        correctOptionId: 'a',
        explanation: 'こげやすいので、火は強くしすぎないほうがいいです warns that the glazed dish burns easily.',
      },
    ],
  },
  {
    id: 'read-n4-library-guide',
    track: 'N4',
    title: 'How to Reserve Library Books Online',
    japaneseTitle: 'インターネットで本を予約する方法',
    genre: 'Instructions & Procedure',
    paragraphs: [
      '借りたい本が貸し出し中のときは、パソコンやスマホのアプリから予約することができます。まず、図書館のカード番号でログインしてください。',
      '次に、本の名前を検索して、受け取りたい図書館を選びます。本が準備できたら、登録したメールアドレスに連絡が届きます。',
      '連絡が届いてから一週間以内に受け取りに行かなければなりません。もしキャンセルしたいときは、窓口に行かなくてもいいです。アプリで簡単に手続きできます。',
    ],
    furiganaParagraphs: [
      'かりたい ほん が かしだしちゅう の とき は、 ぱそこん や すまほ の あぷり から よやく する こと が できます。 まず、 としょかん の かーどばんごう で ろぐいん して ください。',
      'つぎ に、 ほん の なまえ を けんさく して、 うけとりたい としょかん を えらびます。 ほん が じゅんび できたら、 とうろく した めーるあどれす に れんらく が とどきます。',
      'れんらく が とどいて から いっしゅうかん いない に うけとり に いかなければ なりません。 もし きゃんせる したい とき は、 まどぐち に いかなくても いい です。 あぷり で かんたん に てつづき できます。',
    ],
    romajiParagraphs: [
      'Karitai hon ga kashidashichū no toki wa, pasokon ya sumaho no apuri kara yoyaku suru koto ga dekimasu. Mazu, toshokan no kādobangō de roguin shite kudasai.',
      'Tsugi ni, hon no namae o kensaku shite, uketoritai toshokan o erabimasu. Hon ga junbi dekitara, tōroku shita mēru adoresu ni renraku ga todokimasu.',
      'Renraku ga todoite kara isshūkan inai ni uketori ni ikanakereba narimasen. Moshi kyanseru shitai toki wa, madoguchi ni ikanakute mo ii desu. Apuri de kantan ni tetsuzuki dekimasu.',
    ],
    romajiSummary:
      'Karitai hon ga kashidashichū no toki wa, pasokon ya sumaho no apuri kara yoyaku suru koto ga dekimasu. Mazu, toshokan no kādobangō de roguin shite kudasai. Tsugi ni, hon no namae o kensaku shite, uketoritai toshokan o erabimasu. Hon ga junbi dekitara, tōroku shita mēru adoresu ni renraku ga todokimasu. Renraku ga todoite kara isshūkan inai ni uketori ni ikanakereba narimasen. Moshi kyanseru shitai toki wa, madoguchi ni ikanakute mo ii desu. Apuri de kantan ni tetsuzuki dekimasu.',
    englishParagraphs: [
      'When a book you want to borrow is checked out, you can reserve it from a computer or smartphone app. First, please log in with your library card number.',
      'Next, search the book’s title and choose the library where you want to pick it up. Once the book is ready, a notice will arrive at your registered email address.',
      'You must pick it up within one week after receiving the notice. If you want to cancel, you don’t need to go to the counter—you can handle it easily in the app.',
    ],
    englishTranslation:
      'When a book you want to borrow is checked out, you can reserve it from a computer or smartphone app. First, please log in with your library card number. Next, search the book’s title and choose the library where you want to pick it up. Once the book is ready, a notice will arrive at your registered email address. You must pick it up within one week after receiving the notice. If you want to cancel, you don’t need to go to the counter—you can handle it easily in the app.',
    glossary: [
      { term: '貸し出し中', reading: 'かしだしちゅう', meaning: 'currently checked out / on loan' },
      { term: '検索する', reading: 'けんさくする', meaning: 'to search (online)' },
      { term: '一週間以内', reading: 'いっしゅうかんいない', meaning: 'within one week' },
      { term: '窓口', reading: 'まどぐち', meaning: 'service counter / window' },
    ],
    questions: [
      {
        id: 'rq-n4-libguide-1',
        prompt: 'What do you need first in order to reserve a book online?',
        options: [
          { id: 'a', label: 'A credit card number' },
          { id: 'b', label: 'Your library card number to log in' },
          { id: 'c', label: 'A signed paper form from the counter' },
          { id: 'd', label: 'A phone call to the main branch' },
        ],
        correctOptionId: 'b',
        explanation: 'まず、図書館のカード番号でログインしてください specifies logging in with your library card number first.',
      },
      {
        id: 'rq-n4-libguide-2',
        prompt: 'How long do you have to pick up the book after receiving the email?',
        options: [
          { id: 'a', label: 'Within one week' },
          { id: 'b', label: 'By 5:00 PM the same day' },
          { id: 'c', label: 'Within two weeks' },
          { id: 'd', label: 'Within one month' },
        ],
        correctOptionId: 'a',
        explanation: '連絡が届いてから一週間以内に受け取りに行かなければなりません sets a one-week pickup limit.',
      },
      {
        id: 'rq-n4-libguide-3',
        prompt: 'What must someone do to cancel a reservation?',
        options: [
          { id: 'a', label: 'Visit the library counter in person' },
          { id: 'b', label: 'Pay a cancellation fee in cash' },
          { id: 'c', label: 'Send a postcard to the library' },
          { id: 'd', label: 'Cancel easily inside the app without going to the counter' },
        ],
        correctOptionId: 'd',
        explanation: '窓口に行かなくてもいいです。アプリで簡単に手続きできます explains you do not need to visit the counter.',
      },
    ],
  },

  // =========================================================================
  // STAGE 3: Personal Diaries & Written Conversations (4 new passages)
  // =========================================================================
  {
    id: 'read-n4-exam-diary',
    track: 'N4',
    title: 'Preparing for the Japanese Test',
    japaneseTitle: '試験前の日記',
    genre: 'Personal Diary',
    paragraphs: [
      '十二月四日（木）曇り',
      '来月の日本語の試験に向けて、今月から毎日少しずつ勉強することにした。前は週末だけまとめて勉強していたが、すぐ意味を忘れてしまうことが多かった。',
      'だから最近は、朝ごはんを食べる前に新しい単語を十個覚え、夜に文法の問題を解くようにしている。おかげさまで、短い文章なら前より速く読めるようになってきた。これからも無理なく続けたい。',
    ],
    furiganaParagraphs: [
      'じゅうにがつ よっか（もく） くもり',
      'らいげつ の にほんご の しけん に むけて、 こんげつ から まいにち すこし ずつ べんきょう する こと に した。 まえ は しゅうまつ だけ まとめて べんきょう していた が、 すぐ いみ を わすれて しまう こと が おおかった。',
      'だから さいきん は、 あさごはん を たべる まえ に あたらしい たんご を じゅっこ おぼえ、 よる に ぶんぽう の もんだい を とく ように している。 おかげさまで、 みじかい ぶんしょう なら まえ より はやく よめる ように なって きた。 これからも むり なく つづけたい。',
    ],
    romajiParagraphs: [
      'Jūnigatsu yokka (moku), kumori.',
      'Raigetsu no Nihongo no shiken ni mukete, kongetsu kara mainichi sukoshi zutsu benkyō suru koto ni shita. Mae wa shūmatsu dake matomete benkyō shite ita ga, sugu imi o wasurete shimau koto ga ōkatta.',
      'Dakara saikin wa, asagohan o taberu mae ni atarashii tango o jukko oboe, yoru ni bunpō no mondai o toku yō ni shite iru. Okagesama de, mijikai bunshō nara mae yori hayaku yomeru yō ni natte kita. Korekara mo muri naku tsuzuketai.',
    ],
    romajiSummary:
      'Jūnigatsu yokka (moku), kumori. Raigetsu no Nihongo no shiken ni mukete, kongetsu kara mainichi sukoshi zutsu benkyō suru koto ni shita. Mae wa shūmatsu dake matomete benkyō shite ita ga, sugu imi o wasurete shimau koto ga ōkatta. Dakara saikin wa, asagohan o taberu mae ni atarashii tango o jukko oboe, yoru ni bunpō no mondai o toku yō ni shite iru. Okagesama de, mijikai bunshō nara mae yori hayaku yomeru yō ni natte kita. Korekara mo muri naku tsuzuketai.',
    englishParagraphs: [
      'December 4 (Thu) — Cloudy.',
      'Toward next month’s Japanese exam, I decided to study a little every day starting this month. Before, I used to cram only on weekends, but I often ended up forgetting the meanings right away.',
      'So lately I make a habit of memorizing ten new words before breakfast and solving grammar questions at night. Thanks to that, I’ve started being able to read short passages faster than before. I want to keep this up without overdoing it.',
    ],
    englishTranslation:
      'December 4 (Thu) — Cloudy. Toward next month’s Japanese exam, I decided to study a little every day starting this month. Before, I used to cram only on weekends, but I often ended up forgetting the meanings right away. So lately I make a habit of memorizing ten new words before breakfast and solving grammar questions at night. Thanks to that, I’ve started being able to read short passages faster than before. I want to keep this up without overdoing it.',
    glossary: [
      { term: '〜に向けて', reading: 'にむけて', meaning: 'toward / preparing for' },
      { term: 'まとめて', reading: 'まとめて', meaning: 'all at once / in one batch' },
      { term: '〜ようにしている', reading: 'ようにしている', meaning: 'make an effort/habit to' },
      { term: '無理なく', reading: 'むりなく', meaning: 'without overdoing it' },
    ],
    questions: [
      {
        id: 'rq-n4-examdiary-1',
        prompt: 'What problem did the writer have with their OLD study routine?',
        options: [
          { id: 'a', label: 'They stayed up too late every morning' },
          { id: 'b', label: 'They studied only on weekends and quickly forgot meanings' },
          { id: 'c', label: 'They had no grammar textbook at home' },
          { id: 'd', label: 'They failed every reading quiz' },
        ],
        correctOptionId: 'b',
        explanation: '前は週末だけまとめて勉強していたが、すぐ意味を忘れてしまうことが多かった states the exact weakness.',
      },
      {
        id: 'rq-n4-examdiary-2',
        prompt: 'When does the writer memorize ten new words now?',
        options: [
          { id: 'a', label: 'Right before eating breakfast' },
          { id: 'b', label: 'During lunch break at school' },
          { id: 'c', label: 'Late at night after dinner' },
          { id: 'd', label: 'Only on Sunday mornings' },
        ],
        correctOptionId: 'a',
        explanation: '朝ごはんを食べる前に新しい単語を十個覚え clearly gives the timing.',
      },
      {
        id: 'rq-n4-examdiary-3',
        prompt: 'What improvement has the writer noticed lately?',
        options: [
          { id: 'a', label: 'They passed the N3 mock exam already' },
          { id: 'b', label: 'They can speak quickly with strangers' },
          { id: 'c', label: 'They can read short passages faster than before' },
          { id: 'd', label: 'They no longer need to review grammar' },
        ],
        correctOptionId: 'c',
        explanation: '短い文章なら前より速く読めるようになってきた describes their reading speed progress.',
      },
    ],
  },
  {
    id: 'read-n4-moving-diary',
    track: 'N4',
    title: 'Moving Into a New Apartment',
    japaneseTitle: '引っ越しの日',
    genre: 'Personal Diary',
    paragraphs: [
      '三月二十日（金）晴れ',
      '今日、新しいアパートに引っ越した。エレベーターがないので、階段で重い箱を運ぶのが大変だったけれど、友達が二人手伝ってくれて本当に助かった。',
      '夕方までに部屋はだいたい片付いて、テーブルや本棚ももう置いてある。でも、燃えるゴミの日はまだ確認していないので、あとで管理室に聞いておこうと思う。近所は静かで、コンビニも近いから安心だ。',
    ],
    furiganaParagraphs: [
      'さんがつ はつか（きん） はれ',
      'きょう、 あたらしい あぱーと に ひっこした。 えれべーたー が ない ので、 かいだん で おもい はこ を はこぶ の が たいへん だった けれど、 ともだち が ふたり てつだって くれて ほんとう に たすかった。',
      'ゆうがた まで に へや は だいたい かたづいて、 てーぶる や ほんだな も もう おいて ある。 でも、 もえる ごみ の ひ は まだ かくにん して いない ので、 あと で かんりしつ に きいて おこう と おもう。 きんじょ は しずか で、 こんびに も ちかい から あんしん だ。',
    ],
    romajiParagraphs: [
      'Sangatsu hatsuka (kin), hare.',
      'Kyō, atarashii apāto ni hikkoshita. Erebētā ga nai node, kaidan de omoi hako o hakobu no ga taihen datta keredo, tomodachi ga futari tetsudatte kurete hontō ni tasukatta.',
      'Yūgata made ni heya wa daitai katazuite, tēburu ya hondana mo mō oite aru. Demo, moeru gomi no hi wa mada kakunin shite inai node, ato de kanrishitsu ni kiite okō to omou. Kinjo wa shizuka de, konbini mo chikai kara anshin da.',
    ],
    romajiSummary:
      'Sangatsu hatsuka (kin), hare. Kyō, atarashii apāto ni hikkoshita. Erebētā ga nai node, kaidan de omoi hako o hakobu no ga taihen datta keredo, tomodachi ga futari tetsudatte kurete hontō ni tasukatta. Yūgata made ni heya wa daitai katazuite, tēburu ya hondana mo mō oite aru. Demo, moeru gomi no hi wa mada kakunin shite inai node, ato de kanrishitsu ni kiite okō to omou. Kinjo wa shizuka de, konbini mo chikai kara anshin da.',
    englishParagraphs: [
      'March 20 (Fri) — Sunny.',
      'Today I moved into a new apartment. Since there is no elevator, carrying heavy boxes up the stairs was hard, yet two friends helped me out and it was a huge relief.',
      'By evening the room was mostly tidied up, and the table and bookshelf are already placed. However, I still haven’t checked which day is for burnable trash, so I plan to ask the management office later. The neighborhood is quiet and a convenience store is close, so I feel at ease.',
    ],
    englishTranslation:
      'March 20 (Fri) — Sunny. Today I moved into a new apartment. Since there is no elevator, carrying heavy boxes up the stairs was hard, yet two friends helped me out and it was a huge relief. By evening the room was mostly tidied up, and the table and bookshelf are already placed. However, I still haven’t checked which day is for burnable trash, so I plan to ask the management office later. The neighborhood is quiet and a convenience store is close, so I feel at ease.',
    glossary: [
      { term: '引っ越した', reading: 'ひっこした', meaning: 'moved house' },
      { term: '階段', reading: 'かいだん', meaning: 'stairs' },
      { term: '片付いて', reading: 'かたづいて', meaning: 'tidied up (intransitive)' },
      { term: '燃えるゴミ', reading: 'もえるごみ', meaning: 'burnable trash' },
      { term: '管理室', reading: 'かんりしつ', meaning: 'building management office' },
    ],
    questions: [
      {
        id: 'rq-n4-moving-1',
        prompt: 'Why was carrying heavy boxes difficult during the move?',
        options: [
          { id: 'a', label: 'It rained hard all morning' },
          { id: 'b', label: 'The friends arrived late in the evening' },
          { id: 'c', label: 'The table was too wide for the door' },
          { id: 'd', label: 'The apartment building has no elevator' },
        ],
        correctOptionId: 'd',
        explanation: 'エレベーターがないので、階段で重い箱を運ぶのが大変だった states there is no elevator.',
      },
      {
        id: 'rq-n4-moving-2',
        prompt: 'What has the writer NOT done yet by Friday evening?',
        options: [
          { id: 'a', label: 'Placed the table and bookshelf' },
          { id: 'b', label: 'Checked which day is for burnable trash' },
          { id: 'c', label: 'Carried the heavy boxes upstairs' },
          { id: 'd', label: 'Tidied up most of the room' },
        ],
        correctOptionId: 'b',
        explanation: '燃えるゴミの日はまだ確認していないので shows the trash schedule still needs checking.',
      },
      {
        id: 'rq-n4-moving-3',
        prompt: 'Why does the writer feel at ease in the new neighborhood?',
        options: [
          { id: 'a', label: 'It is quiet and near a convenience store' },
          { id: 'b', label: 'Rent is free for the first month' },
          { id: 'c', label: 'Two friends live next door' },
          { id: 'd', label: 'The train station is downstairs' },
        ],
        correctOptionId: 'a',
        explanation: '近所は静かで、コンビニも近いから安心だ gives both reasons for peace of mind.',
      },
    ],
  },
  {
    id: 'read-n4-conv-trip',
    track: 'N4',
    title: 'Planning a Weekend Trip Together',
    japaneseTitle: '旅行の相談（チャット）',
    genre: 'Written Conversation',
    paragraphs: [
      'ミカ：「今度の三連休、海か山へ遊びに行かない？ずっと仕事が忙しかったから、ゆっくりしたいんだ。」',
      'コウジ：「いいね！海沿いの小さい島はどう？フェリーで三十分ぐらいで行けるし、魚もおいしいって聞いたよ。」',
      'ミカ：「それ、楽しそう！でも、まだ旅館の予約をしていないから、もう満室かもしれないね。」',
      'コウジ：「じゃあ、今夜のうちに地図と空いている旅館を調べておくよ。見つかったら、すぐ連絡するね。」',
    ],
    furiganaParagraphs: [
      'みか：「こんど の さんれんきゅう、 うみ か やま へ あそび に いかない？ ずっと しごと が いそがしかった から、 ゆっくり したい ん だ。」',
      'こうじ：「いい ね！ うみぞい の ちいさい しま は どう？ ふぇりー で さんじゅっぷん ぐらい で いける し、 さかな も おいしい って きいた よ。」',
      'みか：「それ、 たのしそう！ でも、 まだ りょかん の よやく を して いない から、 もう まんしつ かもしれない ね。」',
      'こうじ：「じゃあ、 こんや の うち に ちず と あいて いる りょかん を しらべて おく よ。 みつかったら、 すぐ れんらく する ね。」',
    ],
    romajiParagraphs: [
      'Mika: "Kondo no sanrenkyū, umi ka yama e asobi ni ikanai? Zutto shigoto ga isogashikatta kara, yukkuri shitai n da."',
      'Kōji: "Ii ne! Umizoi no chiisai shima wa dō? Ferī de sanjuppun gurai de ikeru shi, sakana mo oishii tte kiita yo."',
      'Mika: "Sore, tanoshisō! Demo, mada ryokan no yoyaku o shite inai kara, mō manshitsu kamo shirenai ne."',
      'Kōji: "Jā, kon’ya no uchi ni chizu to aite iru ryokan o shirabete oku yo. Mitsukattara, sugu renraku suru ne."',
    ],
    romajiSummary:
      'Mika: "Kondo no sanrenkyū, umi ka yama e asobi ni ikanai? Zutto shigoto ga isogashikatta kara, yukkuri shitai n da." Kōji: "Ii ne! Umizoi no chiisai shima wa dō? Ferī de sanjuppun gurai de ikeru shi, sakana mo oishii tte kiita yo." Mika: "Sore, tanoshisō! Demo, mada ryokan no yoyaku o shite inai kara, mō manshitsu kamo shirenai ne." Kōji: "Jā, kon’ya no uchi ni chizu to aite iru ryokan o shirabete oku yo. Mitsukattara, sugu renraku suru ne."',
    englishParagraphs: [
      'Mika: "For the coming three-day weekend, want to take a trip to the sea or mountains? Work has been busy nonstop, so I want to relax."',
      'Koji: "Sounds good! How about a small island along the coast? You can reach it in about 30 minutes by ferry, and I heard the fish is delicious."',
      'Mika: "That sounds fun! Though we haven’t reserved a ryokan yet, so they might already be fully booked."',
      'Koji: "Then tonight I’ll look up maps and available ryokans in advance. Once I find one, I’ll contact you right away."',
    ],
    englishTranslation:
      'Mika: "For the coming three-day weekend, want to take a trip to the sea or mountains? Work has been busy nonstop, so I want to relax." Koji: "Sounds good! How about a small island along the coast? You can reach it in about 30 minutes by ferry, and I heard the fish is delicious." Mika: "That sounds fun! Though we haven’t reserved a ryokan yet, so they might already be fully booked." Koji: "Then tonight I’ll look up maps and available ryokans in advance. Once I find one, I’ll contact you right away."',
    glossary: [
      { term: '三連休', reading: 'さんれんきゅう', meaning: 'three-day weekend' },
      { term: '満室', reading: 'まんしつ', meaning: 'fully booked / no vacancies' },
      { term: '〜かもしれない', reading: 'かもしれない', meaning: 'might / maybe' },
      { term: '調べておく', reading: 'しらべておく', meaning: 'look up in advance' },
    ],
    questions: [
      {
        id: 'rq-n4-convtrip-1',
        prompt: 'Why does Mika want to relax on the three-day weekend?',
        options: [
          { id: 'a', label: 'She just finished moving houses' },
          { id: 'b', label: 'She has been busy with work nonstop' },
          { id: 'c', label: 'She wants to escape a typhoon' },
          { id: 'd', label: 'Her friend gave her free ferry tickets' },
        ],
        correctOptionId: 'b',
        explanation: 'ずっと仕事が忙しかったから、ゆっくりしたいんだ explains Mika’s busy work streak.',
      },
      {
        id: 'rq-n4-convtrip-2',
        prompt: 'What concern does Mika raise about staying on the island?',
        options: [
          { id: 'a', label: 'The ferry takes more than three hours' },
          { id: 'b', label: 'She does not like eating fish' },
          { id: 'c', label: 'The ryokans might already be fully booked' },
          { id: 'd', label: 'There are no maps of the island' },
        ],
        correctOptionId: 'c',
        explanation: 'まだ旅館の予約をしていないから、もう満室かもしれないね expresses worry about vacancies.',
      },
      {
        id: 'rq-n4-convtrip-3',
        prompt: 'What will Koji do tonight?',
        options: [
          { id: 'a', label: 'Look up a map and available ryokans, then message Mika' },
          { id: 'b', label: 'Buy ferry tickets at Kyoto Station' },
          { id: 'c', label: 'Ask Mika’s boss for another day off' },
          { id: 'd', label: 'Cancel the trip and stay home' },
        ],
        correctOptionId: 'a',
        explanation: '今夜のうちに地図と空いている旅館を調べておくよ。見つかったら、すぐ連絡するね gives Koji’s exact plan.',
      },
    ],
  },
  {
    id: 'read-n4-conv-lost',
    track: 'N4',
    title: 'Finding a Lost Wallet on the Bus',
    japaneseTitle: 'バスの忘れ物（やりとり）',
    genre: 'Written Conversation',
    paragraphs: [
      '客：「すみません、さっき五番のバスを降りたとき、青いさいふを落としてしまったんです。」',
      '係員：「青いさいふですね。少し待ってください。今、運転手さんに連絡して確認します。」',
      '（五分後）係員：「見つかりましたよ！次の終点に着いてから、この事務所に届けてくれるそうです。」',
      '客：「本当ですか！本当に心配していたので、安心しました。ありがとうございます。」',
    ],
    furiganaParagraphs: [
      'きゃく：「すみません、 さっき ごばん の ばす を おりた とき、 あおい さいふ を おとして しまった ん です。」',
      'かかりいん：「あおい さいふ です ね。 すこし まって ください。 いま、 うんてんしゅさん に れんらく して かくにん します。」',
      '（ごふんご） かかりいん：「みつかりました よ！ つぎ の しゅうてん に ついて から、 この じむしょ に とどけて くれる そう です。」',
      'きゃく：「ほんとう です か！ ほんとう に しんぱい していた ので、 あんしん しました。 ありがとう ございます。」',
    ],
    romajiParagraphs: [
      'Kyaku: "Sumimasen, sakki goban no basu o orita toki, aoi saifu o otoshite shimatta n desu."',
      'Kakariin: "Aoi saifu desu ne. Sukoshi matte kudasai. Ima, untenshu-san ni renraku shite kakunin shimasu."',
      '(Gofungo) Kakariin: "Mitsukarimashita yo! Tsugi no shūten ni tsuite kara, kono jimusho ni todokete kureru sō desu."',
      'Kyaku: "Hontō desu ka! Hontō ni shinpai shite ita node, anshin shimashita. Arigatō gozaimasu."',
    ],
    romajiSummary:
      'Kyaku: "Sumimasen, sakki goban no basu o orita toki, aoi saifu o otoshite shimatta n desu." Kakariin: "Aoi saifu desu ne. Sukoshi matte kudasai. Ima, untenshu-san ni renraku shite kakunin shimasu." (Gofungo) Kakariin: "Mitsukarimashita yo! Tsugi no shūten ni tsuite kara, kono jimusho ni todokete kureru sō desu." Kyaku: "Hontō desu ka! Hontō ni shinpai shite ita node, anshin shimashita. Arigatō gozaimasu."',
    englishParagraphs: [
      'Passenger: "Excuse me, when I got off Bus #5 a moment ago, I accidentally dropped my blue wallet."',
      'Attendant: "A blue wallet, right? Please wait a moment. I’ll contact the driver and check now."',
      '(Five minutes later) Attendant: "It’s been found! The driver said they’ll bring it to this office after reaching the next terminal."',
      'Passenger: "Really?! I was so worried, so I’m relieved. Thank you very much."',
    ],
    englishTranslation:
      'Passenger: "Excuse me, when I got off Bus #5 a moment ago, I accidentally dropped my blue wallet." Attendant: "A blue wallet, right? Please wait a moment. I’ll contact the driver and check now." (Five minutes later) Attendant: "It’s been found! The driver said they’ll bring it to this office after reaching the next terminal." Passenger: "Really?! I was so worried, so I’m relieved. Thank you very much."',
    glossary: [
      { term: '落としてしまった', reading: 'おとしてしまった', meaning: 'accidentally dropped (regret)' },
      { term: '係員', reading: 'かかりいん', meaning: 'staff member / attendant' },
      { term: '終点', reading: 'しゅうてん', meaning: 'final stop / terminal' },
      { term: '安心しました', reading: 'あんしんしました', meaning: 'felt relieved' },
    ],
    questions: [
      {
        id: 'rq-n4-convlost-1',
        prompt: 'What problem did the passenger report?',
        options: [
          { id: 'a', label: 'They got on the wrong bus number' },
          { id: 'b', label: 'They could not find the terminal office' },
          { id: 'c', label: 'They lost their blue bus pass on the train' },
          { id: 'd', label: 'They dropped a blue wallet getting off Bus #5' },
        ],
        correctOptionId: 'd',
        explanation: '五番のバスを降りたとき、青いさいふを落としてしまったんです states the lost blue wallet on Bus #5.',
      },
      {
        id: 'rq-n4-convlost-2',
        prompt: 'How long did it take the attendant to confirm the wallet was found?',
        options: [
          { id: 'a', label: 'Five minutes' },
          { id: 'b', label: 'Fifteen minutes' },
          { id: 'c', label: 'Half an hour' },
          { id: 'd', label: 'Until the next morning' },
        ],
        correctOptionId: 'a',
        explanation: '（五分後） shows the attendant reported back five minutes later.',
      },
      {
        id: 'rq-n4-convlost-3',
        prompt: 'When will the wallet be brought to the office?',
        options: [
          { id: 'a', label: 'Before the bus leaves the current stop' },
          { id: 'b', label: 'After the bus reaches the next terminal stop' },
          { id: 'c', label: 'By postal mail next week' },
          { id: 'd', label: 'After the passenger buys a new ticket' },
        ],
        correctOptionId: 'b',
        explanation: '次の終点に着いてから、この事務所に届けてくれるそうです specifies delivery after reaching the terminal.',
      },
    ],
  },

  // =========================================================================
  // STAGE 4: Longer Informational & Opinion Passages (3 new passages)
  // =========================================================================
  {
    id: 'read-n4-health-habits',
    track: 'N4',
    title: 'Simple Habits for Staying Healthy in Winter',
    japaneseTitle: '冬の健康を守る習慣',
    genre: 'Informational Passage',
    paragraphs: [
      '冬は気温が下がり、空気も乾燥しやすい季節です。そのため、外から帰ったときはすぐに手洗いとうがいをしたほうがいいと言われています。',
      'また、体が冷えると具合が悪くなりやすいので、温かい飲み物を飲んだり、軽い運動を続けたりすることも大切です。眠いときは無理に夜おそくまで起きないで、しっかり寝るようにしましょう。',
      'それでも熱が出たり、喉が痛くなったりした場合は、自分で判断して薬を飲む前に、早めにお医者さんに相談するのが安全です。',
    ],
    furiganaParagraphs: [
      'ふゆ は きおん が さがり、 くうき も かんそう しやすい きせつ です。 その ため、 そと から かえった とき は すぐ に てあらい と うがい を した ほう が いい と いわれて います。',
      'また、 からだ が ひえる と ぐあい が わるく なりやすい ので、 あたたかい のみもの を のんだり、 かるい うんどう を つづけたり する こと も たいせつ です。 ねむい とき は むり に よる おそく まで おきないで、 しっかり ねる ように しましょう。',
      'それでも ねつ が でたり、 のど が いたく なったり した ばあい は、 じぶん で はんだん して くすり を のむ まえ に、 はやめ に おいしゃさん に そうだん する の が あんぜん です。',
    ],
    romajiParagraphs: [
      'Fuyu wa kion ga sagari, kūki mo kansō shiyasui kisetsu desu. Sono tame, soto kara kaetta toki wa sugu ni tearai to ugai o shita hō ga ii to iwarete imasu.',
      'Mata, karada ga hieru to guai ga waruku nariyasui node, atatakai nomimono o nondari, karui undō o tsuzuketari suru koto mo taisetsu desu. Nemui toki wa muri ni yoru osoku made okinaide, shikkari neru yō ni shimashō.',
      'Soredemo netsu ga detari, nodo ga itaku nattari shita baai wa, jibun de handan shite kusuri o nomu mae ni, hayame ni oishasan ni sōdan suru no ga anzen desu.',
    ],
    romajiSummary:
      'Fuyu wa kion ga sagari, kūki mo kansō shiyasui kisetsu desu. Sono tame, soto kara kaetta toki wa sugu ni tearai to ugai o shita hō ga ii to iwarete imasu. Mata, karada ga hieru to guai ga waruku nariyasui node, atatakai nomimono o nondari, karui undō o tsuzuketari suru koto mo taisetsu desu. Nemui toki wa muri ni yoru osoku made okinaide, shikkari neru yō ni shimashō. Soredemo netsu ga detari, nodo ga itaku nattari shita baai wa, jibun de handan shite kusuri o nomu mae ni, hayame ni oishasan ni sōdan suru no ga anzen desu.',
    englishParagraphs: [
      'Winter is a season when temperatures drop and the air easily becomes dry. For that reason, it is said that you should wash your hands and gargle right after coming home from outside.',
      'Also, since it is easy to feel unwell when your body gets cold, drinking warm beverages and continuing light exercise are important too. When you feel sleepy, don’t force yourself to stay up late—try to sleep well.',
      'Even then, if you get a fever or sore throat, it is safest to consult a doctor early before deciding on medicine yourself.',
    ],
    englishTranslation:
      'Winter is a season when temperatures drop and the air easily becomes dry. For that reason, it is said that you should wash your hands and gargle right after coming home from outside. Also, since it is easy to feel unwell when your body gets cold, drinking warm beverages and continuing light exercise are important too. When you feel sleepy, don’t force yourself to stay up late—try to sleep well. Even then, if you get a fever or sore throat, it is safest to consult a doctor early before deciding on medicine yourself.',
    glossary: [
      { term: '気温', reading: 'きおん', meaning: 'air temperature' },
      { term: '乾燥しやすい', reading: 'かんそうしやすい', meaning: 'tends to get dry' },
      { term: 'うがい', reading: 'うがい', meaning: 'gargling' },
      { term: '判断する', reading: 'はんだんする', meaning: 'to judge / decide' },
    ],
    questions: [
      {
        id: 'rq-n4-health-1',
        prompt: 'What is the main idea of this passage?',
        options: [
          { id: 'a', label: 'How to compare prices of winter medicine' },
          { id: 'b', label: 'Why summer heat is harder than winter' },
          { id: 'c', label: 'Practical habits to stay healthy during dry, cold winters' },
          { id: 'd', label: 'How to train for a marathon in winter' },
        ],
        correctOptionId: 'c',
        explanation: 'Every paragraph gives practical winter health habits: handwashing/gargling, warmth/exercise/sleep, and seeing a doctor when ill.',
      },
      {
        id: 'rq-n4-health-2',
        prompt: 'What should you do when you feel sleepy at night?',
        options: [
          { id: 'a', label: 'Avoid forcing yourself to stay up late and sleep well' },
          { id: 'b', label: 'Take cold medicine right away' },
          { id: 'c', label: 'Go outside for heavy running' },
          { id: 'd', label: 'Drink iced water before bed' },
        ],
        correctOptionId: 'a',
        explanation: '眠いときは無理に夜おそくまで起きないで、しっかり寝るようにしましょう advises resting properly.',
      },
      {
        id: 'rq-n4-health-3',
        prompt: 'According to paragraph 3, what is safest if you develop a fever or sore throat?',
        options: [
          { id: 'a', label: 'Buy random medicine without checking' },
          { id: 'b', label: 'Wait until summer arrives' },
          { id: 'c', label: 'Stop drinking warm beverages' },
          { id: 'd', label: 'Consult a doctor early before taking medicine on your own' },
        ],
        correctOptionId: 'd',
        explanation: '自分で判断して薬を飲む前に、早めにお医者さんに相談するのが安全です gives that recommendation.',
      },
    ],
  },
  {
    id: 'read-n4-festival-info',
    track: 'N4',
    title: 'The River Lantern Festival',
    japaneseTitle: '川のあかり祭り',
    genre: 'Informational Passage',
    paragraphs: [
      '「川のあかり祭り」は、この町で五十年以上続いている秋のお祭りです。毎年十月の終わりに開かれ、近くの神社やお寺の周りにたくさんの人が集まります。',
      '日がくれて暗くなると、紙のあかりが川のそばに並べられます。地元の人の話では、昔、旅行の安全を祈るために始まったそうです。',
      '雨の日は少しすべりやすいですが、小雨なら開くことになっています。ただし、台風や強い風のときは安全のため中止になります。行く前に町のアプリで天気を調べておくと便利です。',
    ],
    furiganaParagraphs: [
      '「かわ の あかりまつり」 は、 この まち で ごじゅうねん いじょう つづいて いる あき の おまつり です。 まいとし じゅうがつ の おわり に ひらかれ、 ちかく の じんじゃ や おてら の まわり に たくさん の ひと が あつまります。',
      'ひ が くれて くらく なる と、 かみ の あかり が かわ の そば に ならべられます。 じもと の ひと の はなし では、 むかし、 りょこう の あんぜん を いのる ため に はじまった そう です。',
      'あめ の ひ は すこし すべりやすい です が、 こさめ なら ひらく こと に なって います。 ただし、 たいふう や つよい かぜ の とき は あんぜん の ため ちゅうし に なります。 いく まえ に まち の あぷり で てんき を しらべて おく と べんり です。',
    ],
    romajiParagraphs: [
      '"Kawa no Akari Matsuri" wa, kono machi de gojūnen ijō tsuzuite iru aki no omatsuri desu. Maitoshi jūgatsu no owari ni hirakare, chikaku no jinja ya otera no mawari ni takusan no hito ga atsumarimasu.',
      'Hi ga kurete kuraku naru to, kami no akari ga kawa no soba ni naraberaremasu. Jimoto no hito no hanashi de wa, mukashi, ryokō no anzen o inoru tame ni hajimatta sō desu.',
      'Ame no hi wa sukoshi suberiyasui desu ga, kosame nara hiraku koto ni natte imasu. Tadashi, taifū ya tsuyoi kaze no toki wa anzen no tame chūshi ni narimasu. Iku mae ni machi no apuri de tenki o shirabete oku to benri desu.',
    ],
    romajiSummary:
      '"Kawa no Akari Matsuri" wa, kono machi de gojūnen ijō tsuzuite iru aki no omatsuri desu. Maitoshi jūgatsu no owari ni hirakare, chikaku no jinja ya otera no mawari ni takusan no hito ga atsumarimasu. Hi ga kurete kuraku naru to, kami no akari ga kawa no soba ni naraberaremasu. Jimoto no hito no hanashi de wa, mukashi, ryokō no anzen o inoru tame ni hajimatta sō desu. Ame no hi wa sukoshi suberiyasui desu ga, kosame nara hiraku koto ni natte imasu. Tadashi, taifū ya tsuyoi kaze no toki wa anzen no tame chūshi ni narimasu. Iku mae ni machi no apuri de tenki o shirabete oku to benri desu.',
    englishParagraphs: [
      'The "River Lantern Festival" is an autumn festival that has continued for over fifty years in this town. It is held at the end of October every year, and many people gather around the nearby shrines and temples.',
      'Once the sun sets and it gets dark, paper lanterns are lined up beside the river. According to local residents, it is said to have begun long ago to pray for safe travels.',
      'On rainy days the paths are a little slippery, though in light rain the festival still goes ahead. However, during typhoons or strong winds, it is canceled for safety. It is convenient to check the weather in the town app before going.',
    ],
    englishTranslation:
      'The "River Lantern Festival" is an autumn festival that has continued for over fifty years in this town. It is held at the end of October every year, and many people gather around the nearby shrines and temples. Once the sun sets and it gets dark, paper lanterns are lined up beside the river. According to local residents, it is said to have begun long ago to pray for safe travels. On rainy days the paths are a little slippery, though in light rain the festival still goes ahead. However, during typhoons or strong winds, it is canceled for safety. It is convenient to check the weather in the town app before going.',
    glossary: [
      { term: '地元', reading: 'じもと', meaning: 'local area / residents' },
      { term: '祈る', reading: 'いのる', meaning: 'to pray / wish for' },
      { term: '小雨', reading: 'こさめ', meaning: 'light rain' },
      { term: '中止', reading: 'ちゅうし', meaning: 'cancellation' },
    ],
    questions: [
      {
        id: 'rq-n4-festival-1',
        prompt: 'Why is the festival said to have started long ago?',
        options: [
          { id: 'a', label: 'To sell autumn apples beside the station' },
          { id: 'b', label: 'To pray for safe travels' },
          { id: 'c', label: 'To welcome a new town library' },
          { id: 'd', label: 'To celebrate the end of summer exams' },
        ],
        correctOptionId: 'b',
        explanation: '昔、旅行の安全を祈るために始まったそうです states it started to pray for travel safety.',
      },
      {
        id: 'rq-n4-festival-2',
        prompt: 'Under which weather condition is the festival CANCELED?',
        options: [
          { id: 'a', label: 'Light rain' },
          { id: 'b', label: 'Cool cloudy skies' },
          { id: 'c', label: 'Typhoons or strong winds' },
          { id: 'd', label: 'Any evening after sunset' },
        ],
        correctOptionId: 'c',
        explanation: '小雨なら開くことになっています contrasts with 台風や強い風のときは安全のため中止になります.',
      },
      {
        id: 'rq-n4-festival-3',
        prompt: 'How does the passage suggest preparing before going?',
        options: [
          { id: 'a', label: 'Checking the weather in the town app' },
          { id: 'b', label: 'Buying a lantern at the temple office' },
          { id: 'c', label: 'Reserving a seat by phone a month ahead' },
          { id: 'd', label: 'Walking from the station in the morning' },
        ],
        correctOptionId: 'a',
        explanation: '行く前に町のアプリで天気を調べておくと便利です gives that exact advice.',
      },
    ],
  },
  {
    id: 'read-n4-morning-opinion',
    track: 'N4',
    title: 'Why I Started Studying in the Morning',
    japaneseTitle: '朝に勉強する理由',
    genre: 'Opinion & Explanation',
    paragraphs: [
      '私は大学生になってから、ずっと夜に勉強していました。しかし、一日の終わりは疲れているのに、むずかしい漢字を覚えようとして、なかなか集中できませんでした。',
      'そこで、二か月前から朝三十分早く起きて、静かなうちに読む練習をすることにしました。最初は眠くて少しつらかったですが、今はだいぶ慣れてきました。',
      '夜は二十分しか勉強できない日もありますが、朝なら頭がはっきりしています。将来の目標に向けて、これからも朝の時間を大切に使っていきたいと思います。',
    ],
    furiganaParagraphs: [
      'わたし は だいがくせい に なって から、 ずっと よる に べんきょう して いました。 しかし、 いちにち の おわり は つかれて いる の に、 むずかしい かんじ を おぼえよう と して、 なかなか しゅうちゅう できません でした。',
      'そこ で、 にかげつまえ から あさ さんじゅっぷん はやく おきて、 しずか な うち に よむ れんしゅう を する こと に しました。 さいしょ は ねむくて すこし つらかった です が、 いま は だいぶ なれて きました。',
      'よる は にじゅっぷん しか べんきょう できない ひ も あります が、 あさ なら あたま が はっきり して います。 しょうらい の もくひょう に むけて、 これからも あさ の じかん を たいせつ に つかって いきたい と おもいます。',
    ],
    romajiParagraphs: [
      'Watashi wa daigakusei ni natte kara, zutto yoru ni benkyō shite imashita. Shikashi, ichinichi no owari wa tsukarete iru noni, muzukashii kanji o oboeyō to shite, nakanaka shūchū dekimasen deshita.',
      'Soko de, nikagetsu mae kara asa sanjuppun hayaku okite, shizukana uchi ni yomu renshū o suru koto ni shimashita. Saisho wa nemukute sukoshi tsurakatta desu ga, ima wa daibu narete kimashita.',
      'Yoru wa nijuppun shika benkyō dekinai hi mo arimasu ga, asa nara atama ga hakkiri shite imasu. Shōrai no mokuhyō ni mukete, korekara mo asa no jikan o taisetsu ni tsukatte ikitai to omoimasu.',
    ],
    romajiSummary:
      'Watashi wa daigakusei ni natte kara, zutto yoru ni benkyō shite imashita. Shikashi, ichinichi no owari wa tsukarete iru noni, muzukashii kanji o oboeyō to shite, nakanaka shūchū dekimasen deshita. Soko de, nikagetsu mae kara asa sanjuppun hayaku okite, shizukana uchi ni yomu renshū o suru koto ni shimashita. Saisho wa nemukute sukoshi tsurakatta desu ga, ima wa daibu narete kimashita. Yoru wa nijuppun shika benkyō dekinai hi mo arimasu ga, asa nara atama ga hakkiri shite imasu. Shōrai no mokuhyō ni mukete, korekara mo asa no jikan o taisetsu ni tsukatte ikitai to omoimasu.',
    englishParagraphs: [
      'Ever since becoming a university student, I had always studied at night. However, even though I was tired at the end of the day, I tried to memorize difficult Kanji and couldn’t focus very well.',
      'So two months ago, I decided to wake up 30 minutes earlier and practice reading while it is still quiet. At first I was sleepy and it was a bit tough, but now I’ve gotten quite used to it.',
      'On some days I can only study for 20 minutes at night, yet in the morning my mind is clear. Moving toward my future goals, I want to keep making good use of my morning time.',
    ],
    englishTranslation:
      'Ever since becoming a university student, I had always studied at night. However, even though I was tired at the end of the day, I tried to memorize difficult Kanji and couldn’t focus very well. So two months ago, I decided to wake up 30 minutes earlier and practice reading while it is still quiet. At first I was sleepy and it was a bit tough, but now I’ve gotten quite used to it. On some days I can only study for 20 minutes at night, yet in the morning my mind is clear. Moving toward my future goals, I want to keep making good use of my morning time.',
    glossary: [
      { term: '集中する', reading: 'しゅうちゅうする', meaning: 'to concentrate / focus' },
      { term: '〜のに', reading: 'のに', meaning: 'even though / despite' },
      { term: 'だいぶ', reading: 'だいぶ', meaning: 'considerably / quite' },
      { term: 'はっきりしている', reading: 'はっきりしている', meaning: 'clear / sharp' },
    ],
    questions: [
      {
        id: 'rq-n4-opinion-1',
        prompt: 'Why did studying at night stop working well for the writer?',
        options: [
          { id: 'a', label: 'The apartment lights turned off early' },
          { id: 'b', label: 'Friends always visited late at night' },
          { id: 'c', label: 'They were tired and struggled to concentrate on hard Kanji' },
          { id: 'd', label: 'The morning buses were too crowded' },
        ],
        correctOptionId: 'c',
        explanation: '一日の終わりは疲れているのに、むずかしい漢字を覚えようとして、なかなか集中できませんでした explains the fatigue problem.',
      },
      {
        id: 'rq-n4-opinion-2',
        prompt: 'What change did the writer make two months ago?',
        options: [
          { id: 'a', label: 'Bought a tablet to read at lunch' },
          { id: 'b', label: 'Stopped studying Kanji completely' },
          { id: 'c', label: 'Joined a night-time study club' },
          { id: 'd', label: 'Started waking up 30 minutes earlier to practice reading' },
        ],
        correctOptionId: 'd',
        explanation: '二か月前から朝三十分早く起きて、静かなうちに読む練習をすることにしました describes the new morning routine.',
      },
      {
        id: 'rq-n4-opinion-3',
        prompt: 'What advantage of morning study does the writer emphasize?',
        options: [
          { id: 'a', label: 'You never feel sleepy at first' },
          { id: 'b', label: 'Your mind is clear and the house is quiet' },
          { id: 'c', label: 'Teachers are available to help online' },
          { id: 'd', label: 'Exams are always held at 7:00 AM' },
        ],
        correctOptionId: 'b',
        explanation: '静かなうちに and 朝なら頭がはっきりしています point to quietness and mental clarity.',
      },
    ],
  },

  // =========================================================================
  // STAGE 5: Multi-Condition Schedules & Comparisons (3 passages, 4 Qs each)
  // =========================================================================
  {
    id: 'read-n4-clinic-schedule',
    track: 'N4',
    title: 'Neighborhood Clinic Hours & Rules',
    japaneseTitle: 'かわむらクリニックの受付案内',
    genre: 'Schedule & Rules',
    paragraphs: [
      '【診療時間】月・火・水・金：午前 9:00〜12:30 ／ 午後 14:30〜18:00。木・土：午前 9:00〜12:30 のみ（午後は休み）。日・祝日：一日お休み。',
      '【受付について】初めての方は、終わる時間の三十分前まで（午前は12:00、午後は17:30まで）に受付をして、保険証を必ず持ってきてください。',
      '【熱のある方へ】三十七度五分以上の熱がある方は、病院に来る前に必ず電話で連絡しなければなりません。熱のない再診の方は予約はなくてもいいです。',
    ],
    furiganaParagraphs: [
      '【しんりょうじかん】 げつ・か・すい・きん： ごぜん くじ 〜 じゅうにじはん ／ ごご じゅうよじはん 〜 じゅうはちじ。 もく・ど： ごぜん くじ 〜 じゅうにじはん のみ（ごご は やすみ）。 にち・しゅくじつ： いちにち おやすみ。',
      '【うけつけ に ついて】 はじめて の かた は、 おわる じかん の さんじゅっぷん まえ まで（ごぜん は じゅうにじ、 ごご は じゅうしちじはん まで） に うけつけ を して、 ほけんしょう を かならず もって きて ください。',
      '【ねつ の ある かた へ】 さんじゅうななど ごぶ いじょう の ねつ が ある かた は、 びょういん に くる まえ に かならず でんわ で れんらく しなければ なりません。 ねつ の ない さいしん の かた は よやく は なくても いい です。',
    ],
    romajiParagraphs: [
      'Shinryō jikan: Getsu, Ka, Sui, Kin: gozen 9:00–12:30 / gogo 14:30–18:00. Moku, Do: gozen 9:00–12:30 nomi (gogo wa yasumi). Nichi, shukujitsu: ichinichi oyasumi.',
      'Uketsuke ni tsuite: Hajimete no kata wa, owaru jikan no sanjuppun mae made (gozen wa 12:00, gogo wa 17:30 made) ni uketsuke o shite, hokenshō o kanarazu motte kite kudasai.',
      'Netsu no aru kata e: Sanjūnanado gobu ijō no netsu ga aru kata wa, byōin ni kuru mae ni kanarazu denwa de renraku shinakereba narimasen. Netsu no nai saishin no kata wa yoyaku wa nakute mo ii desu.',
    ],
    romajiSummary:
      'Shinryō jikan: Getsu, Ka, Sui, Kin: gozen 9:00–12:30 / gogo 14:30–18:00. Moku, Do: gozen 9:00–12:30 nomi (gogo wa yasumi). Nichi, shukujitsu: ichinichi oyasumi. Uketsuke ni tsuite: Hajimete no kata wa, owaru jikan no sanjuppun mae made (gozen wa 12:00, gogo wa 17:30 made) ni uketsuke o shite, hokenshō o kanarazu motte kite kudasai. Netsu no aru kata e: Sanjūnanado gobu ijō no netsu ga aru kata wa, byōin ni kuru mae ni kanarazu denwa de renraku shinakereba narimasen. Netsu no nai saishin no kata wa yoyaku wa nakute mo ii desu.',
    englishParagraphs: [
      '[Clinic Hours] Mon, Tue, Wed, Fri: 9:00–12:30 AM / 14:30–18:00 PM. Thu & Sat: 9:00–12:30 AM only (closed in the afternoon). Sun & Holidays: Closed all day.',
      '[Reception] First-time visitors must check in at least 30 minutes before closing (by 12:00 in the morning, by 17:30 in the afternoon) and must bring their insurance card.',
      '[For Patients with a Fever] Anyone with a fever of 37.5°C or higher must call before coming to the clinic. Returning patients without a fever do not need a reservation.',
    ],
    englishTranslation:
      '[Clinic Hours] Mon, Tue, Wed, Fri: 9:00–12:30 AM / 14:30–18:00 PM. Thu & Sat: 9:00–12:30 AM only (closed in the afternoon). Sun & Holidays: Closed all day. [Reception] First-time visitors must check in at least 30 minutes before closing (by 12:00 in the morning, by 17:30 in the afternoon) and must bring their insurance card. [For Patients with a Fever] Anyone with a fever of 37.5°C or higher must call before coming to the clinic. Returning patients without a fever do not need a reservation.',
    glossary: [
      { term: '診療時間', reading: 'しんりょうじかん', meaning: 'medical consultation hours' },
      { term: '保険証', reading: 'ほけんしょう', meaning: 'health insurance card' },
      { term: '再診', reading: 'さいしん', meaning: 'returning visit (existing patient)' },
      { term: '祝日', reading: 'しゅくじつ', meaning: 'national holiday' },
    ],
    questions: [
      {
        id: 'rq-n4-clinic-1',
        prompt: 'Can a patient visit the clinic on Thursday afternoon at 3:00 PM?',
        options: [
          { id: 'a', label: 'No, Thursday is open in the morning only' },
          { id: 'b', label: 'Yes, if they bring an insurance card' },
          { id: 'c', label: 'Yes, afternoon hours end at 18:00 every weekday' },
          { id: 'd', label: 'Only if they have a fever of 37.5°C or higher' },
        ],
        correctOptionId: 'a',
        explanation: '木・土：午前 9:00〜12:30 のみ（午後は休み） specifies Thursday afternoon is closed.',
      },
      {
        id: 'rq-n4-clinic-2',
        prompt: 'What is the latest check-in time for a FIRST-TIME patient on Friday afternoon?',
        options: [
          { id: 'a', label: '18:00' },
          { id: 'b', label: '17:30' },
          { id: 'c', label: '14:30' },
          { id: 'd', label: '12:00' },
        ],
        correctOptionId: 'b',
        explanation: '初めての方は、終わる時間の三十分前まで（午後は17:30まで） sets the Friday afternoon cutoff at 17:30.',
      },
      {
        id: 'rq-n4-clinic-3',
        prompt: 'What MUST a patient with a 38.0°C fever do before coming?',
        options: [
          { id: 'a', label: 'Wait until Sunday to visit' },
          { id: 'b', label: 'Arrive after 18:00 without calling' },
          { id: 'c', label: 'Call the clinic before coming' },
          { id: 'd', label: 'Reserve a room at the counter next door' },
        ],
        correctOptionId: 'c',
        explanation: '三十七度五分以上の熱がある方は、病院に来る前に必ず電話で連絡しなければなりません applies to 38.0°C.',
      },
      {
        id: 'rq-n4-clinic-4',
        prompt: 'Who does NOT need to make a reservation beforehand?',
        options: [
          { id: 'a', label: 'A first-time patient coming at 17:50' },
          { id: 'b', label: 'A patient with a 37.8°C fever' },
          { id: 'c', label: 'Someone visiting on a national holiday' },
          { id: 'd', label: 'A returning patient without a fever' },
        ],
        correctOptionId: 'd',
        explanation: '熱のない再診の方は予約はなくてもいいです states returning patients without fever do not need a reservation.',
      },
    ],
  },
  {
    id: 'read-n4-compare-routes',
    track: 'N4',
    title: 'Choosing How to Travel to Kanazawa',
    japaneseTitle: '金沢への行き方の比較',
    genre: 'Comparison & Decision',
    paragraphs: [
      '今週の土曜日、京都から金沢へ行くために、二つの行き方を比べました。お昼の十二時までに着きたいし、大きいスーツケースが二つあります。',
      '【A：特急列車】8:40発 → 10:55着（二時間十五分）。乗り換えは一回だけで、料金は6,800円です。大きい荷物も無料で置けます。',
      '【B：高速バス】8:00発 → 11:45着（三時間四十五分）。乗り換えなしで、料金は3,600円です。ただし、荷物一つまで無料で、二つ目は1,000円かかります。',
      'どちらもお昼の十二時前に着きますが、Aは一時間半速いです。一方、Bは二つ目の荷物代を入れても4,600円なので、Aより2,200円安いです。',
    ],
    furiganaParagraphs: [
      'こんしゅう の どようび、 きょうと から かなざわ へ いく ため に、 ふたつ の いきかた を くらべました。 おひる の じゅうにじ まで に つきたい し、 おおきい すーつけーす が ふたつ あります。',
      '【A： とっきゅうれっしゃ】 はちじ よんじゅっぷん はつ → じゅうじ ごじゅうごふん ちゃく（にじかん じゅうごふん）。 のりかえ は いっかい だけ で、 りょうきん は ろくせんはっぴゃくえん です。 おおきい にもつ も むりょう で おけます。',
      '【B： こうそくばす】 はちじ はつ → じゅういちじ よんじゅうごふん ちゃく（さんじかん よんじゅうごふん）。 のりかえ なし で、 りょうきん は さんぜんろっぴゃくえん です。 ただし、 にもつ ひとつ まで むりょう で、 ふたつめ は せんえん かかります。',
      'どちら も おひる の じゅうにじ まえ に つきます が、 A は いちじかんはん はやい です。 いっぽう、 B は ふたつめ の にもつだい を いれて も よんせんろっぴゃくえん なので、 A より にせんにひゃくえん やすい です。',
    ],
    romajiParagraphs: [
      'Konshū no doyōbi, Kyōto kara Kanazawa e iku tame ni, futatsu no ikikata o kurabemashita. Ohiru no jūniji made ni tsukitai shi, ōkii sūtsukēsu ga futatsu arimasu.',
      '[A: Tokkyū ressha] 8:40 hatsu → 10:55 chaku (nijikan jūgofun). Norikae wa ikkai dake de, ryōkin wa 6,800-en desu. Ōkii nimotsu mo muryō de okemasu.',
      '[B: Kōsoku basu] 8:00 hatsu → 11:45 chaku (sanjikan yonjūgofun). Norikae nashi de, ryōkin wa 3,600-en desu. Tadashi, nimotsu hitotsu made muryō de, futatsume wa 1,000-en kakarimasu.',
      'Dochira mo ohiru no jūniji mae ni tsukimasu ga, A wa ichijikanhan hayai desu. Ippō, B wa futatsume no nimotsudai o irete mo 4,600-en nanode, A yori 2,200-en yasui desu.',
    ],
    romajiSummary:
      'Konshū no doyōbi, Kyōto kara Kanazawa e iku tame ni, futatsu no ikikata o kurabemashita. Ohiru no jūniji made ni tsukitai shi, ōkii sūtsukēsu ga futatsu arimasu. [A: Tokkyū ressha] 8:40 hatsu → 10:55 chaku (nijikan jūgofun). Norikae wa ikkai dake de, ryōkin wa 6,800-en desu. Ōkii nimotsu mo muryō de okemasu. [B: Kōsoku basu] 8:00 hatsu → 11:45 chaku (sanjikan yonjūgofun). Norikae nashi de, ryōkin wa 3,600-en desu. Tadashi, nimotsu hitotsu made muryō de, futatsume wa 1,000-en kakarimasu. Dochira mo ohiru no jūniji mae ni tsukimasu ga, A wa ichijikanhan hayai desu. Ippō, B wa futatsume no nimotsudai o irete mo 4,600-en nanode, A yori 2,200-en yasui desu.',
    englishParagraphs: [
      'To go from Kyoto to Kanazawa this Saturday, I compared two travel options. I want to arrive by 12:00 noon, and I have two large suitcases.',
      '[A: Limited Express Train] Departs 8:40 → Arrives 10:55 (2 hr 15 min). Just one transfer, and the fare is 6,800 yen. Large luggage can also be placed for free.',
      '[B: Highway Bus] Departs 8:00 → Arrives 11:45 (3 hr 45 min). No transfers, and the fare is 3,600 yen. However, only one piece of luggage is free, and a second piece costs 1,000 yen.',
      'Both arrive before noon, and A is 1.5 hours faster. On the other hand, even adding the second suitcase fee, B is 4,600 yen—2,200 yen cheaper than A.',
    ],
    englishTranslation:
      'To go from Kyoto to Kanazawa this Saturday, I compared two travel options. I want to arrive by 12:00 noon, and I have two large suitcases. [A: Limited Express Train] Departs 8:40 → Arrives 10:55 (2 hr 15 min). Just one transfer, and the fare is 6,800 yen. Large luggage can also be placed for free. [B: Highway Bus] Departs 8:00 → Arrives 11:45 (3 hr 45 min). No transfers, and the fare is 3,600 yen. However, only one piece of luggage is free, and a second piece costs 1,000 yen. Both arrive before noon, and A is 1.5 hours faster. On the other hand, even adding the second suitcase fee, B is 4,600 yen—2,200 yen cheaper than A.',
    glossary: [
      { term: '比べました', reading: 'くらべました', meaning: 'compared' },
      { term: '乗り換え', reading: 'のりかえ', meaning: 'transfer (trains/buses)' },
      { term: '高速バス', reading: 'こうそくばす', meaning: 'highway bus' },
      { term: '荷物代', reading: 'にもつだい', meaning: 'luggage fee' },
    ],
    questions: [
      {
        id: 'rq-n4-routes-1',
        prompt: 'Which option lets a traveler avoid transferring completely?',
        options: [
          { id: 'a', label: 'Option A (Limited Express Train)' },
          { id: 'b', label: 'Option B (Highway Bus)' },
          { id: 'c', label: 'Both require one transfer' },
          { id: 'd', label: 'Neither reaches Kanazawa before noon' },
        ],
        correctOptionId: 'b',
        explanation: 'Option B states 乗り換えなしで (zero transfers), whereas Option A has 乗り換えは一回だけ.',
      },
      {
        id: 'rq-n4-routes-2',
        prompt: 'How much does Option B cost in total with TWO large suitcases?',
        options: [
          { id: 'a', label: '3,600 yen' },
          { id: 'b', label: '5,600 yen' },
          { id: 'c', label: '4,600 yen' },
          { id: 'd', label: '6,800 yen' },
        ],
        correctOptionId: 'c',
        explanation: '¥3,600 base fare + ¥1,000 for the second suitcase = ¥4,600.',
      },
      {
        id: 'rq-n4-routes-3',
        prompt: 'How much time does Option A save compared with Option B?',
        options: [
          { id: 'a', label: '30 minutes' },
          { id: 'b', label: '1 hour' },
          { id: 'c', label: '2 hours' },
          { id: 'd', label: '1 hour and 30 minutes' },
        ],
        correctOptionId: 'd',
        explanation: '3 hr 45 min (B) minus 2 hr 15 min (A) = 1 hr 30 min (一時間半速いです).',
      },
      {
        id: 'rq-n4-routes-4',
        prompt: 'Which option is best for someone who wants the LOWEST cost and NO transfers before noon?',
        options: [
          { id: 'a', label: 'Option A with a luggage fee' },
          { id: 'b', label: 'Option A (Limited Express Train)' },
          { id: 'c', label: 'Option B (Highway Bus)' },
          { id: 'd', label: 'Neither meets the noon deadline' },
        ],
        correctOptionId: 'c',
        explanation: 'Option B arrives at 11:45 (before noon), has zero transfers, and is 2,200 yen cheaper even with two suitcases.',
      },
    ],
  },
  {
    id: 'read-n4-compare-rooms',
    track: 'N4',
    title: 'Selecting a Stay Near Kyoto Station',
    japaneseTitle: '京都駅近くの宿えらび',
    genre: 'Comparison & Decision',
    paragraphs: [
      '友達と二人で京都に一泊する予定です。条件は三つあります。①二人で一泊16,000円以下であること。②朝ごはんが付くこと。③京都駅に着くのが夜八時半なので、その時間にチェックインできることです。',
      '【山田旅館】駅から歩いて十二分。二人で15,000円（朝ごはん込み）で、静かな和室です。ただし、最終チェックインは夜八時までとなっています。',
      '【あおいホテル】駅から歩いて三分。二人で13,600円です。朝ごはんは別料金で一人1,000円かかりますが、夜十一時までチェックインできます。駅に近く、夜も安全に歩けます。',
      'あおいホテルは二人分の朝ごはんを付けても15,600円なので、予算の中に入ります。到着時間を考えると、山田旅館では間に合わないはずです。',
    ],
    furiganaParagraphs: [
      'ともだち と ふたり で きょうと に いっぱく する よてい です。 じょうけん は みっつ あります。 ① ふたり で いっぱく いちまんろくせんえん いか で ある こと。 ② あさごはん が つく こと。 ③ きょうとえき に つく の が よる はちじはん なので、 その じかん に ちぇっくいん できる こと です。',
      '【やまだりょかん】 えき から あるいて じゅうにふん。 ふたり で いちまんごせんえん（あさごはん こみ） で、 しずかな わしつ です。 ただし、 さいしゅう ちぇっくいん は よる はちじ まで と なって います。',
      '【あおいほてる】 えき から あるいて さんぷん。 ふたり で いちまんさんぜんろっぴゃくえん です。 あさごはん は べつりょうきん で ひとり せんえん かかります が、 よる じゅういちじ まで ちぇっくいん できます。 えき に ちかく、 よる も あんぜん に あるけます。',
      'あおいほてる は ふたりぶん の あさごはん を つけて も いちまんごせんろっぴゃくえん なので、 よさん の なか に はいります。 とうちゃく じかん を かんがえる と、 やまだりょかん では まにあわない はず です。',
    ],
    romajiParagraphs: [
      'Tomodachi to futari de Kyōto ni ippaku suru yotei desu. Jōken wa mittsu arimasu. (1) Futari de ippaku 16,000-en ika de aru koto. (2) Asagohan ga tsuku koto. (3) Kyōto-eki ni tsuku no ga yoru hachijihan nanode, sono jikan ni chekkuin dekiru koto desu.',
      '[Yamada Ryokan] Eki kara aruite jūnifun. Futari de 15,000-en (asagohan komi) de, shizukana washitsu desu. Tadashi, saishū chekkuin wa yoru hachiji made to natte imasu.',
      '[Aoi Hoteru] Eki kara aruite sanpun. Futari de 13,600-en desu. Asagohan wa betsuryōkin de hitori 1,000-en kakarimasu ga, yoru jūichiji made chekkuin dekimasu. Eki ni chikaku, yoru mo anzen ni arukemasu.',
      'Aoi Hoteru wa futaribun no asagohan o tsukete mo 15,600-en nanode, yosan no naka ni hairimasu. Tōchaku jikan o kangaeru to, Yamada Ryokan de wa maniawanai hazu desu.',
    ],
    romajiSummary:
      'Tomodachi to futari de Kyōto ni ippaku suru yotei desu. Jōken wa mittsu arimasu. (1) Futari de ippaku 16,000-en ika de aru koto. (2) Asagohan ga tsuku koto. (3) Kyōto-eki ni tsuku no ga yoru hachijihan nanode, sono jikan ni chekkuin dekiru koto desu. [Yamada Ryokan] Eki kara aruite jūnifun. Futari de 15,000-en (asagohan komi) de, shizukana washitsu desu. Tadashi, saishū chekkuin wa yoru hachiji made to natte imasu. [Aoi Hoteru] Eki kara aruite sanpun. Futari de 13,600-en desu. Asagohan wa betsuryōkin de hitori 1,000-en kakarimasu ga, yoru jūichiji made chekkuin dekimasu. Eki ni chikaku, yoru mo anzen ni arukemasu. Aoi Hoteru wa futaribun no asagohan o tsukete mo 15,600-en nanode, yosan no naka ni hairimasu. Tōchaku jikan o kangaeru to, Yamada Ryokan de wa maniawanai hazu desu.',
    englishParagraphs: [
      'My friend and I plan to stay one night in Kyoto. We have three conditions: (1) 16,000 yen or less per night for two people, (2) breakfast included, and (3) able to check in at our arrival time, since we reach Kyoto Station at 8:30 PM.',
      '[Yamada Ryokan] 12 minutes on foot from the station. 15,000 yen for two (breakfast included), with quiet Japanese-style rooms. However, final check-in is 8:00 PM.',
      '[Aoi Hotel] 3 minutes on foot from the station. 13,600 yen for two. Breakfast costs an extra 1,000 yen per person, though check-in is open until 11:00 PM. It is close to the station and safe to walk at night.',
      'Even adding breakfast for two, Aoi Hotel is 15,600 yen, so it fits the budget. Considering the arrival time, we wouldn’t make it in time for Yamada Ryokan.',
    ],
    englishTranslation:
      'My friend and I plan to stay one night in Kyoto. We have three conditions: (1) 16,000 yen or less per night for two people, (2) breakfast included, and (3) able to check in at our arrival time, since we reach Kyoto Station at 8:30 PM. [Yamada Ryokan] 12 minutes on foot from the station. 15,000 yen for two (breakfast included), with quiet Japanese-style rooms. However, final check-in is 8:00 PM. [Aoi Hotel] 3 minutes on foot from the station. 13,600 yen for two. Breakfast costs an extra 1,000 yen per person, though check-in is open until 11:00 PM. It is close to the station and safe to walk at night. Even adding breakfast for two, Aoi Hotel is 15,600 yen, so it fits the budget. Considering the arrival time, we wouldn’t make it in time for Yamada Ryokan.',
    glossary: [
      { term: '一泊', reading: 'いっぱく', meaning: 'one-night stay' },
      { term: '条件', reading: 'じょうけん', meaning: 'condition / requirement' },
      { term: '和室', reading: 'わしつ', meaning: 'Japanese-style room' },
      { term: '予算', reading: 'よさん', meaning: 'budget' },
    ],
    questions: [
      {
        id: 'rq-n4-rooms-1',
        prompt: 'Why does Yamada Ryokan NOT satisfy the travelers’ conditions?',
        options: [
          { id: 'a', label: 'It does not offer breakfast' },
          { id: 'b', label: 'Its price is over 16,000 yen' },
          { id: 'c', label: 'Check-in closes at 8:00 PM, before their 8:30 PM arrival' },
          { id: 'd', label: 'It only accepts solo travelers' },
        ],
        correctOptionId: 'c',
        explanation: '最終チェックインは夜八時まで conflicts with arriving at Kyoto Station at 8:30 PM (夜八時半).',
      },
      {
        id: 'rq-n4-rooms-2',
        prompt: 'What is the total cost for TWO people at Aoi Hotel WITH breakfast?',
        options: [
          { id: 'a', label: '13,600 yen' },
          { id: 'b', label: '14,600 yen' },
          { id: 'c', label: '15,000 yen' },
          { id: 'd', label: '15,600 yen' },
        ],
        correctOptionId: 'd',
        explanation: '¥13,600 room + (¥1,000 × 2 breakfasts) = ¥15,600.',
      },
      {
        id: 'rq-n4-rooms-3',
        prompt: 'How much closer to Kyoto Station is Aoi Hotel than Yamada Ryokan?',
        options: [
          { id: 'a', label: '9 minutes closer on foot' },
          { id: 'b', label: '3 minutes closer on foot' },
          { id: 'c', label: '12 minutes closer on foot' },
          { id: 'd', label: 'Both are the same distance' },
        ],
        correctOptionId: 'a',
        explanation: '12 minutes (Yamada Ryokan) minus 3 minutes (Aoi Hotel) = 9 minutes closer.',
      },
      {
        id: 'rq-n4-rooms-4',
        prompt: 'Which stay satisfies ALL three conditions?',
        options: [
          { id: 'a', label: 'Yamada Ryokan' },
          { id: 'b', label: 'Neither stay satisfies all three' },
          { id: 'c', label: 'Aoi Hotel (without breakfast)' },
          { id: 'd', label: 'Aoi Hotel (with breakfast added)' },
        ],
        correctOptionId: 'd',
        explanation: 'Aoi Hotel with breakfast costs ¥15,600 (≤ ¥16,000), includes breakfast, and accepts check-in until 23:00.',
      },
    ],
  },
];
