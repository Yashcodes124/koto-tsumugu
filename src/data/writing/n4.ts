import type { WritingPrompt } from '../../types/curriculum';

export const N4_WRITING_STAGE_1: WritingPrompt[] = [
  {
    id: 'wr-n4-s1-confirm',
    track: 'N4',
    kind: 'message',
    stage: 1,
    stageLabel: 'Functional Messages',
    audience: 'Friend or classmate (polite casual)',
    title: 'Confirming a Weekend Appointment',
    japaneseTitle: '週末の約束を確認するメッセージ',
    learningObjective:
      'Confirm meeting time and place clearly while using 〜ことになっています and a conditional check with 〜たら.',
    instructions:
      'Write 3 short sentences confirming Saturday’s meeting time and station exit, checking whether the friend is still free, and offering to contact them if anything changes.',
    scenario:
      'You planned to meet your friend Yuta on Saturday afternoon to visit a museum. Send a quick message confirming the time, meeting spot, and what to do if plans change.',
    targetPatterns: ['〜ことになっています', '〜たら (if / when)', '〜よろしくおねがいします'],
    usefulVocabulary: [
      { japanese: '約束', reading: 'やくそく', english: 'appointment / promise' },
      { japanese: '改札', reading: 'かいさつ', english: 'ticket gate' },
      { japanese: '博物館', reading: 'はくぶつかん', english: 'museum' },
      { japanese: '都合', reading: 'つごう', english: 'convenience / availability' },
    ],
    expressionNotes: [
      {
        expression: '〜ことになっています',
        reading: 'ことになっています',
        level: 'Beyond N5',
        note: 'States a scheduled arrangement or plan already decided together.',
      },
      {
        expression: '〜たら',
        reading: 'たら',
        level: 'Beyond N5',
        note: 'Sets a practical condition ("if something changes / if your schedule changes").',
      },
      {
        expression: '〜大丈夫ですか',
        reading: 'だいじょうぶですか',
        level: 'Core N5',
        note: 'Polite, friendly way to confirm whether a time or place still works.',
      },
    ],
    requiredKeywords: ['ことになって', 'たら'],
    checklist: [
      'Mention the scheduled meeting time and place with 〜ことになっています',
      'Ask politely if the friend’s schedule is still okay',
      'Add a conditional follow-up using 〜たら',
    ],
    modelJapanese:
      'ゆたさん、こんにちは。今週の土曜日の二時に、駅の東の改札で会うことになっていますね。博物館へ行く予定ですが、都合は大丈夫ですか。もし時間が変わったら、早めに連絡してください。',
    modelFurigana:
      'ゆたさん、こんにちは。こんしゅうの どようびの にじに、えきの ひがしの かいさつで あう ことになって いますね。はくぶつかんへ いく よていですが、つごうは だいじょうぶですか。もし じかんが かわったら、はやめに れんらくして ください。',
    modelRomaji:
      'Yuta-san, konnichiwa. Konshū no doyōbi no niji ni, eki no higashi no kaisatsu de au koto ni natte imasu ne. Hakubutsukan e iku yotei desu ga, tsugō wa daijōbu desu ka. Moshi jikan ga kawattara, hayame ni renraku shite kudasai.',
    modelEnglish:
      'Hi Yuta. We are scheduled to meet at the station’s east ticket gate at two o’clock this Saturday, right? We plan to go to the museum—does that still work with your schedule? If the time changes, please contact me early.',
  },
  {
    id: 'wr-n4-s1-favor',
    track: 'N4',
    kind: 'message',
    stage: 1,
    stageLabel: 'Functional Messages',
    audience: 'Close classmate or coworker',
    title: 'Asking a Friend for a Small Favor',
    japaneseTitle: '友だちに小さなお願いをするメッセージ',
    learningObjective:
      'Make a polite request for help using 〜てもらえますか and give a clear reason with 〜ので.',
    instructions:
      'Write 3 sentences explaining why you need help, asking a friend politely to take notes or pick something up, and offering to treat them to a drink later as thanks.',
    scenario:
      'You have to leave class early for a dentist appointment. Ask your classmate Mika if she can share today’s handout or class notes afterward.',
    targetPatterns: ['〜ので (reason)', '〜てもらえますか (polite request)', 'お礼に〜'],
    usefulVocabulary: [
      { japanese: '歯医者', reading: 'はいしゃ', english: 'dentist' },
      { japanese: '早退する', reading: 'そうたいする', english: 'leave early (from class/work)' },
      { japanese: 'プリント', reading: 'ぷりんと', english: 'handout' },
      { japanese: 'お礼', reading: 'おれい', english: 'thanks / token of gratitude' },
    ],
    expressionNotes: [
      {
        expression: '〜ので',
        reading: 'ので',
        level: 'Beyond N5',
        note: 'Gives a softer, more courteous reason than 〜から when asking for a favor.',
      },
      {
        expression: '〜てもらえますか',
        reading: 'てもらえますか',
        level: 'Beyond N5',
        note: 'Polite N4 request meaning "could you please do ~ for me?"',
      },
      {
        expression: 'お礼に',
        reading: 'おれいに',
        level: 'Beyond N5',
        note: 'Means "in return / as a thank-you" when offering something back.',
      },
    ],
    requiredKeywords: ['ので', 'もらえますか'],
    checklist: [
      'State your reason politely using 〜ので',
      'Make a polite request with 〜てもらえますか',
      'Include a brief thank-you or offer in return',
    ],
    modelJapanese:
      'みかさん、すみません。今日は歯医者の予約があって早く出るので、あとで授業のプリントの写真を送ってもらえますか。明日、お礼にコーヒーをごちそうします。よろしくお願いします。',
    modelFurigana:
      'みかさん、すみません。きょうは はいしゃの よやくが あって はやく でるので、あとで じゅぎょうの ぷりんとの しゃしんを おくって もらえますか。あした、おれいに こーひーを ごちそうします。よろしく おねがいします。',
    modelRomaji:
      'Mika-san, sumimasen. Kyō wa haisha no yoyaku ga atte hayaku deru node, ato de jugyō no purinto no shashin o okutte moraemasu ka. Ashita, orei ni kōhī o gochisō shimasu. Yoroshiku onegaishimasu.',
    modelEnglish:
      'Sorry to bother you, Mika. I have a dentist appointment today and am leaving early, so could you send me a photo of the class handout later? Tomorrow I’ll treat you to coffee to say thanks. Thank you in advance.',
  },
  {
    id: 'wr-n4-s1-absence',
    track: 'N4',
    kind: 'message',
    stage: 1,
    stageLabel: 'Functional Messages',
    audience: 'Classmate or study group partner',
    title: 'Informing a Classmate About an Absence',
    japaneseTitle: '休むことを伝えるメッセージ',
    learningObjective:
      'Report an illness or absence politely using 〜てしまう or 〜そうです, and promise to catch up using 〜ておきます.',
    instructions:
      'Write 3–4 short sentences apologizing for missing today’s study session, briefly stating the reason, and mentioning how you will prepare for next time.',
    scenario:
      'You caught a cold and need to rest instead of attending tonight’s Japanese study group. Message your group partner Kenji to let him know.',
    targetPatterns: ['〜てしまいました', '〜ので (reason)', '〜ておきます (preparation)'],
    usefulVocabulary: [
      { japanese: '風邪', reading: 'かぜ', english: 'cold (illness)' },
      { japanese: '熱', reading: 'ねつ', english: 'fever' },
      { japanese: '休む', reading: 'やすむ', english: 'be absent / take a rest' },
      { japanese: '復習する', reading: 'ふくしゅうする', english: 'review (lessons)' },
    ],
    expressionNotes: [
      {
        expression: '〜てしまいました',
        reading: 'てしまいました',
        level: 'Beyond N5',
        note: 'Expresses regret or an unintended outcome (here, catching a cold).',
      },
      {
        expression: '〜ておきます',
        reading: 'ておきます',
        level: 'Beyond N5',
        note: 'Indicates doing an action in advance to prepare for something later.',
      },
    ],
    requiredKeywords: ['てしまいました', 'ておきます'],
    checklist: [
      'Apologize briefly for missing the session',
      'Explain what happened using 〜てしまいました',
      'State how you will prepare ahead using 〜ておきます',
    ],
    modelJapanese:
      'けんじさん、すみません。朝から少し熱があって、風邪をひいてしまいました。今日はゆっくり休みたいので、勉強会を休みます。次の回までに、今週の漢字を家で復習しておきます。',
    modelFurigana:
      'けんじさん、すみません。あさから すこし ねつが あって、かぜを ひいて しまいました。きょうは ゆっくり やすみたいので、べんきょうかいを やすみます。つぎの かいまでに、こんしゅうの かんじを いえで ふくしゅうして おきます。',
    modelRomaji:
      'Kenji-san, sumimasen. Asa kara sukoshi netsu ga atte, kaze o hiite shimaimashita. Kyō wa yukkuri yasumitai node, benkyōkai o yasumimasu. Tsugi no kai made ni, konshū no kanji o ie de fukushū shite okimasu.',
    modelEnglish:
      'Kenji, I’m sorry. I’ve had a slight fever since morning and ended up catching a cold. I want to rest properly today, so I’ll miss the study session. By our next meeting, I’ll review this week’s kanji at home in advance.',
  },
  {
    id: 'wr-n4-s1-borrow',
    track: 'N4',
    kind: 'message',
    stage: 1,
    stageLabel: 'Functional Messages',
    audience: 'Senior student, coworker, or friendly neighbor',
    title: 'Asking Permission to Borrow an Item',
    japaneseTitle: '物を借りるお願いメッセージ',
    learningObjective:
      'Ask permission politely using 〜てもいいですか, explain the situation with 〜てしまった, and promise when you will return the item.',
    instructions:
      'Write 3 sentences explaining why you need to borrow a textbook or umbrella, asking permission politely, and clearly stating when you will return it.',
    scenario:
      'It suddenly started raining outside and you forgot your umbrella at home. Send a polite message to your coworker Aoi asking if you can borrow her spare folding umbrella until tomorrow.',
    targetPatterns: ['〜てしまいました', '〜てもいいですか', '〜までに返します'],
    usefulVocabulary: [
      { japanese: '急に', reading: 'きゅうに', english: 'suddenly' },
      { japanese: '傘', reading: 'かさ', english: 'umbrella' },
      { japanese: '借りる', reading: 'かりる', english: 'borrow' },
      { japanese: '返す', reading: 'かえす', english: 'return (an item)' },
    ],
    expressionNotes: [
      {
        expression: '〜忘れてしまいました',
        reading: 'わすれてしまいました',
        level: 'Beyond N5',
        note: 'Conveys accidentally forgetting something with mild regret.',
      },
      {
        expression: '〜てもいいですか',
        reading: 'てもいいですか',
        level: 'Core N5',
        note: 'Standard polite permission pattern ("may I ~?").',
      },
      {
        expression: '〜までに',
        reading: 'までに',
        level: 'Beyond N5',
        note: 'Sets a clear deadline ("by tomorrow morning").',
      },
    ],
    requiredKeywords: ['いいですか', '返します'],
    checklist: [
      'Explain why you need the item (e.g., forgot yours)',
      'Ask politely using 〜てもいいですか',
      'Promise a clear return time using 返します',
    ],
    modelJapanese:
      'あおいさん、急に雨が降ってきましたが、家に傘を忘れてしまいました。もし予備の傘を持っていたら、一本借りてもいいですか。きれいにふいて、明日の朝までに必ず返します。',
    modelFurigana:
      'あおいさん、きゅうに あめが ふって きましたが、いえに かさを わすれて しまいました。もし よびの かさを もって いたら、いっぽん かりても いいですか。きれいに ふいて、あしたの あさまでに かならず かえします。',
    modelRomaji:
      'Aoi-san, kyū ni ame ga futte kimashita ga, ie ni kasa o wasurete shimaimashita. Moshi yobi no kasa o motte itara, ippon karite mo ii desu ka. Kirei ni fuite, ashita no asa made ni kanarazu kaeshimasu.',
    modelEnglish:
      'Aoi, it suddenly started raining, and I accidentally left my umbrella at home. If you have a spare umbrella, may I borrow one? I’ll wipe it dry and definitely return it by tomorrow morning.',
  },
  {
    id: 'wr-n4-s1-change',
    track: 'N4',
    kind: 'message',
    stage: 1,
    stageLabel: 'Functional Messages',
    audience: 'Friend you are meeting',
    title: 'Letting a Friend Know About a Changed Plan',
    japaneseTitle: '予定が変わったことを知らせるメッセージ',
    learningObjective:
      'Communicate a change in plans smoothly using 〜ことになりました and propose an alternative using 〜ませんか or 〜ほうがいいと思います.',
    instructions:
      'Write 3–4 short sentences explaining why the original plan changed, proposing a new option clearly, and checking what your friend prefers.',
    scenario:
      'The cafe you planned to visit with Hana is closed for renovations today. Message her about the change and suggest meeting at the bakery next to the station instead.',
    targetPatterns: ['〜ことになりました', '〜のとなりに', '〜ませんか'],
    usefulVocabulary: [
      { japanese: '休み', reading: 'やすみ', english: 'closed / day off' },
      { japanese: 'パン屋', reading: 'ぱんや', english: 'bakery' },
      { japanese: 'となり', reading: 'となり', english: 'next door / beside' },
      { japanese: '代わり', reading: 'かわり', english: 'replacement / instead' },
    ],
    expressionNotes: [
      {
        expression: '〜ことになりました',
        reading: 'ことになりました',
        level: 'Beyond N5',
        note: 'Describes a situation or change decided externally (not just by personal whim).',
      },
      {
        expression: '〜代わりに',
        reading: 'かわりに',
        level: 'Beyond N5',
        note: 'Introduces a practical alternative ("instead of ~").',
      },
      {
        expression: '〜ませんか',
        reading: 'ませんか',
        level: 'Core N5',
        note: 'Polite invitation asking the reader to agree to a new suggestion.',
      },
    ],
    requiredKeywords: ['代わりに', 'ませんか'],
    checklist: [
      'Explain clearly why the original plan changed',
      'Suggest an alternative location using 代わりに',
      'Invite or check agreement politely with 〜ませんか',
    ],
    modelJapanese:
      'はなさん、さっき確認したら、行く予定だったカフェは今日休みだそうです。別の店にすることになりましたが、代わりに駅のとなりのパン屋へ行きませんか。そこはごはんもコーヒーもおいしいと聞きました。',
    modelFurigana:
      'はなさん、さっき かくにんしたら、いく よていだった かふぇは きょう やすみだそうです。べつの みせに する ことに なりましたが、かわりに えきの となりの ぱんやへ いきませんか。そこは ごはんも こーひーも おいしいと ききました。',
    modelRomaji:
      'Hana-san, sakki kakunin shitara, iku yotei datta kafe wa kyō yasumi da sō desu. Betsu no mise ni suru koto ni narimashita ga, kawari ni eki no tonari no panya e ikimasen ka. Soko wa gohan mo kōhī mo oishii to kikimashita.',
    modelEnglish:
      'Hana, I checked just now and heard the cafe we planned to visit is closed today. We’ll have to choose a different place, so would you like to go to the bakery next to the station instead? I heard both the food and coffee there are delicious.',
  },
];

export const N4_WRITING_STAGE_2: WritingPrompt[] = [
  {
    id: 'wr-n4-s2-trip',
    track: 'N4',
    kind: 'paragraph',
    stage: 2,
    stageLabel: 'Connected Paragraphs',
    audience: 'Class journal or travel-minded friend',
    title: 'A Memorable Weekend Trip',
    japaneseTitle: '思い出に残った週末旅行',
    learningObjective:
      'Narrate a past short trip in connected order using 〜てから, weather/appearance cues, and a clear concluding impression.',
    instructions:
      'Write 4–5 connected sentences describing where you went, how you got there, two things you did in order, and why the trip stayed in your memory.',
    scenario:
      'Write a short paragraph about a memorable day trip or weekend trip you took by train—maybe to the mountains, a seaside town, or a historic neighborhood.',
    targetPatterns: ['〜てから (after doing)', '〜のが見えました / 〜できました', '〜と思います'],
    usefulVocabulary: [
      { japanese: '思い出', reading: 'おもいで', english: 'memory' },
      { japanese: '海', reading: 'うみ', english: 'sea / ocean' },
      { japanese: '景色', reading: 'けしき', english: 'scenery / view' },
      { japanese: '旅館', reading: 'りょかん', english: 'traditional inn' },
    ],
    expressionNotes: [
      {
        expression: '〜てから',
        reading: 'てから',
        level: 'Beyond N5',
        note: 'Clearly sequences two events ("after arriving, we walked...").',
      },
      {
        expression: '〜ことができました',
        reading: 'ことができました',
        level: 'Beyond N5',
        note: 'Past potential expression highlighting what you were able to enjoy or achieve.',
      },
      {
        expression: 'また〜たいです',
        reading: 'またたいです',
        level: 'Core N5',
        note: 'Natural way to close a travel reflection ("I want to visit again").',
      },
    ],
    requiredKeywords: ['てから', 'ことができました'],
    checklist: [
      'State where and when you traveled',
      'Sequence two activities clearly using 〜てから',
      'Mention something you were able to see or do (〜ことができました)',
      'Close with a personal feeling or wish to return',
    ],
    modelJapanese:
      '先月、友だちと電車で海に近い町へ一泊旅行に行きました。駅に着いてから、まず自転車を借りて、海辺の道をゆっくり走りました。天気がよかったので、遠くの山までよく見ることができました。夜はおいしいごはんを食べて、またいつか行きたいと思いました。',
    modelFurigana:
      'せんげつ、ともだちと でんしゃで うみに ちかい まちへ いっぱく りょこうに いきました。えきに ついてから、まず じてんしゃを かりて、うみべの みちを ゆっくり はしりました。てんきが よかったので、とおくの やままで よく みる ことが できました。よるは おいしい ごはんを たべて、また いつか いきたいと おもいました。',
    modelRomaji:
      'Sengetsu, tomodachi to densha de umi ni chikai machi e ippaku ryokō ni ikimashita. Eki ni tsuite kara, mazu jitensha o karite, umibe no michi o yukkuri hashirimashita. Tenki ga yokatta node, tōku no yama made yoku miru koto ga dekimashita. Yoru wa oishii gohan o tabete, mata itsuka ikitai to omoimashita.',
    modelEnglish:
      'Last month I took an overnight trip by train with a friend to a town near the sea. After arriving at the station, we first rented bicycles and rode slowly along the coastal road. Because the weather was fine, we were able to see all the way to the distant mountains. At night we ate delicious food, and I thought I want to go again someday.',
  },
  {
    id: 'wr-n4-s2-recommend',
    track: 'N4',
    kind: 'paragraph',
    stage: 2,
    stageLabel: 'Connected Paragraphs',
    audience: 'Newcomer or visiting friend',
    title: 'A Place I Recommend Visiting',
    japaneseTitle: 'おすすめの場所の紹介',
    learningObjective:
      'Recommend a specific place using 〜やすい, a practical tip with 〜ておく or 〜ほうがいい, and a clear reason with 〜からです.',
    instructions:
      'Write 4 connected sentences introducing a library, park, cafe, or neighborhood you recommend, explaining why it is great, and adding one helpful tip for visitors.',
    scenario:
      'A friend who just moved to your city asks for a quiet place to read or relax. Write a short recommendation paragraph.',
    targetPatterns: ['〜やすい (easy to)', '〜ておく / 〜ほうがいい', '〜なら (if it’s about)'],
    usefulVocabulary: [
      { japanese: 'おすすめ', reading: 'おすすめ', english: 'recommendation' },
      { japanese: '静か', reading: 'しずか', english: 'quiet' },
      { japanese: '入りやすい', reading: 'はいりやすい', english: 'easy to enter / welcoming' },
      { japanese: '窓', reading: 'まど', english: 'window' },
    ],
    expressionNotes: [
      {
        expression: '〜やすい',
        reading: 'やすい',
        level: 'Beyond N5',
        note: 'Verb stem + やすい describes something easy to do or comfortable to use.',
      },
      {
        expression: '〜ほうがいいです',
        reading: 'ほうがいいです',
        level: 'Beyond N5',
        note: 'Gives practical advice ("it is better to go in the morning").',
      },
      {
        expression: '〜からです',
        reading: 'からです',
        level: 'Beyond N5',
        note: 'Explains a reason cleanly at the end of a follow-up sentence.',
      },
    ],
    requiredKeywords: ['やすい', 'ほうがいい'],
    checklist: [
      'Name the place and describe its atmosphere',
      'Highlight a strength using 〜やすい',
      'Give one practical tip using 〜ほうがいいです',
    ],
    modelJapanese:
      '静かに本を読みたいなら、川のとなりの市立図書館がおすすめです。明るくて席が多いので、一人でも入りやすいです。週末の午後は少しこむので、午前中に行ったほうがいいです。窓の近くの席からきれいな木が見えるからです。',
    modelFurigana:
      'しずかに ほんを よみたいなら、かわの となりの しりつ としょかんが おすすめです。あかるくて せきが おおいので、ひとりでも はいりやすいです。しゅうまつの ごごは すこし こむので、ごぜんちゅうに いった ほうが いいです。まどの ちかくの せきから きれいな きが みえる からです。',
    modelRomaji:
      'Shizuka ni hon o yomitai nara, kawa no tonari no shiritsu toshokan ga osusume desu. Akarukute seki ga ōi node, hitori de mo hairiyasui desu. Shūmatsu no gogo wa sukoshi komu node, gozenchū ni itta hō ga ii desu. Mado no chikaku no seki kara kirei na ki ga mieru kara desu.',
    modelEnglish:
      'If you want to read quietly, I recommend the city library next to the river. It is bright and has many seats, so it is easy to drop in even alone. Since weekend afternoons get a bit crowded, it is better to go in the morning. That is because you can see lovely trees from the seats near the window.',
  },
  {
    id: 'wr-n4-s2-skill',
    track: 'N4',
    kind: 'paragraph',
    stage: 2,
    stageLabel: 'Connected Paragraphs',
    audience: 'Language partner or teacher',
    title: 'My Experience Learning a New Skill',
    japaneseTitle: '新しいことを学んだ経験',
    learningObjective:
      'Describe progress over time using 〜てみる, 〜にくかった (difficulty), and 〜ようになりました (change in ability).',
    instructions:
      'Write 4 connected sentences about a skill you tried learning—such as cooking, swimming, cycling, or an instrument—contrasting the beginning with how you do now.',
    scenario:
      'In class, everyone is sharing one skill they started learning recently and how it felt at first versus now.',
    targetPatterns: ['〜てみました', '〜にくいです (hard to)', '〜ようになりました'],
    usefulVocabulary: [
      { japanese: '初めて', reading: 'はじめて', english: 'for the first time' },
      { japanese: 'ギター', reading: 'ぎたー', english: 'guitar' },
      { japanese: '難しい', reading: 'むずかしい', english: 'difficult' },
      { japanese: '練習する', reading: 'れんしゅうする', english: 'practice' },
    ],
    expressionNotes: [
      {
        expression: '〜てみました',
        reading: 'てみました',
        level: 'Beyond N5',
        note: 'Expresses trying something out to see how it goes.',
      },
      {
        expression: '〜ようになりました',
        reading: 'ようになりました',
        level: 'Beyond N5',
        note: 'Shows a gradual change in ability or habit over time.',
      },
      {
        expression: '〜にくいです',
        reading: 'にくいです',
        level: 'Beyond N5',
        note: 'Verb stem + にくい expresses that something is hard or awkward to do.',
      },
    ],
    requiredKeywords: ['てみました', 'ようになりました'],
    checklist: [
      'Introduce the skill you tried using 〜てみました',
      'Mention one early difficulty (e.g., 〜にくかった or 難しかった)',
      'Describe your progress clearly using 〜ようになりました',
    ],
    modelJapanese:
      '去年の春から、家でギターを弾いてみました。最初は指が痛くて、音も出しにくかったです。でも、毎日二十分だけ練習を続けました。今は簡単な曲なら、楽に弾けるようになりました。',
    modelFurigana:
      'きょねんの はるから、いえで ぎたーを ひいて みました。さいしょは ゆびが いたくて、おとも だしにくかったです。でも、まいにち にじゅっぷんだけ れんしゅうを つづけました。いまは かんたんな きょくなら、らくに ひける ように なりました。',
    modelRomaji:
      'Kyonen no haru kara, ie de gitā o hiite mimashita. Saisho wa yubi ga itakute, oto mo dashinikukatta desu. Demo, mainichi nijuppun dake renshū o tsuzukemashita. Ima wa kantan na kyoku nara, raku ni hikeru yō ni narimashita.',
    modelEnglish:
      'Since last spring, I tried playing the guitar at home. At first my fingers hurt, and it was hard to make clean sounds. However, I kept practicing for just twenty minutes every day. Now, if it is a simple song, I have become able to play it comfortably.',
  },
  {
    id: 'wr-n4-s2-routine',
    track: 'N4',
    kind: 'paragraph',
    stage: 2,
    stageLabel: 'Connected Paragraphs',
    audience: 'Self-study log or classmate',
    title: 'Changes in My Daily Routine',
    japaneseTitle: '毎日の生活が変わったこと',
    learningObjective:
      'Contrast past and present habits clearly using 〜ようになりました, 〜ことにしています, and a time transition.',
    instructions:
      'Write 4 sentences describing one habit in your morning or evening routine that changed this year and how that change feels.',
    scenario:
      'Write a short paragraph explaining how your weekday routine has changed compared to last year.',
    targetPatterns: ['〜ようにしています / 〜ようになりました', '〜ながら (while doing)', '前より〜'],
    usefulVocabulary: [
      { japanese: '習慣', reading: 'しゅうかん', english: 'habit / routine' },
      { japanese: '目覚まし', reading: 'めざまし', english: 'alarm clock' },
      { japanese: 'ストレッチ', reading: 'すとれっち', english: 'stretching' },
      { japanese: '元気', reading: 'げんき', english: 'energetic / healthy' },
    ],
    expressionNotes: [
      {
        expression: '〜ながら',
        reading: 'ながら',
        level: 'Beyond N5',
        note: 'Combines two simultaneous actions by the same person ("while listening to music").',
      },
      {
        expression: '〜前より',
        reading: 'まえより',
        level: 'Beyond N5',
        note: 'Directly contrasts your present state with the past ("compared to before").',
      },
      {
        expression: '〜ようにしています',
        reading: 'ようにしています',
        level: 'Beyond N5',
        note: 'Shows an ongoing conscious effort to maintain a good habit.',
      },
    ],
    requiredKeywords: ['ながら', '前より'],
    checklist: [
      'State what you used to do or what changed',
      'Include two simultaneous actions with 〜ながら',
      'Compare past and present using 前より',
    ],
    modelJapanese:
      '前は毎朝ぎりぎりに起きて、あわてて家を出ることが多かったです。でも、今は三十分早く起きて、音楽を聞きながら軽くストレッチをしています。そのあとゆっくり朝ごはんを食べるようにしています。前より仕事に集中できるようになりました。',
    modelFurigana:
      'まえは まいあさ ぎりぎりに おきて、あわてて いえを でることが おおかったです。でも、いまは さんじゅっぷん はやく おきて、おんがくを ききながら かるく すとれっちを して います。そのあと ゆっくり あさごはんを たべる ように して います。まえより しごとに しゅうちゅう できる ように なりました。',
    modelRomaji:
      'Mae wa maiasa girigiri ni okite, awatete ie o deru koto ga ōkatta desu. Demo, ima wa sanjuppun hayaku okite, ongaku o kikinagara karuku sutoretchi o shite imasu. Sono ato yukkuri asagohan o taberu yō ni shite imasu. Mae yori shigoto ni shūchū dekiru yō ni narimashita.',
    modelEnglish:
      'Before, I often woke up at the last minute every morning and rushed out of the house. Now, however, I wake up thirty minutes earlier and do light stretching while listening to music. After that, I make sure to eat breakfast calmly. I’ve become able to focus on work better than before.',
  },
  {
    id: 'wr-n4-s2-meal',
    track: 'N4',
    kind: 'paragraph',
    stage: 2,
    stageLabel: 'Connected Paragraphs',
    audience: 'Friend or food journal',
    title: 'A Meal I Prepared for Someone',
    japaneseTitle: 'だれかのために作った料理',
    learningObjective:
      'Describe cooking for someone else using 〜てあげる, 〜すぎる, and 〜てくれてありがとう / 〜喜んでくれました.',
    instructions:
      'Write 4 connected sentences about a meal you cooked for family or a friend: what you made, one small surprise or adjustment, and their reaction.',
    scenario:
      'You cooked dinner for a friend who visited your home last weekend. Describe the meal and how it turned out.',
    targetPatterns: ['〜てあげました (did for someone)', '〜すぎる (too much)', '〜てくれました (did for me)'],
    usefulVocabulary: [
      { japanese: 'カレー', reading: 'かれー', english: 'curry' },
      { japanese: '野菜', reading: 'やさい', english: 'vegetables' },
      { japanese: '辛い', reading: 'からい', english: 'spicy' },
      { japanese: '喜ぶ', reading: 'よろこぶ', english: 'be delighted / pleased' },
    ],
    expressionNotes: [
      {
        expression: '〜てあげました',
        reading: 'てあげました',
        level: 'Beyond N5',
        note: 'Expresses doing a thoughtful action for someone else.',
      },
      {
        expression: '〜すぎました',
        reading: 'すぎました',
        level: 'Beyond N5',
        note: 'Adjective stem + すぎる describes something exceeding the right amount ("too spicy").',
      },
      {
        expression: '〜てくれました',
        reading: 'てくれました',
        level: 'Beyond N5',
        note: 'Expresses gratitude for an action someone kindly did for you.',
      },
    ],
    requiredKeywords: ['あげました', 'すぎました'],
    checklist: [
      'Name who you cooked for and what you prepared (〜てあげました)',
      'Mention one small mistake or excess using 〜すぎました',
      'Describe how the guest reacted or helped',
    ],
    modelJapanese:
      '先週の土曜日、遊びに来た友だちに野菜のカレーとごはんを作ってあげました。少しこしょうを入れすぎましたが、友だちは「おいしい」と言って喜んでくれました。食後は友だちが甘いケーキを出してくれて、とても楽しい時間でした。',
    modelFurigana:
      'せんしゅうの どようび、あそびに きた ともだちに やさいの かれーと ごはんを つくって あげました。すこし こしょうを いれすぎましたが、ともだちは「おいしい」と いって よろこんで くれました。しょくごは ともだちが あまい けーきを だして くれて、とても たのしい じかんでした。',
    modelRomaji:
      'Senshū no doyōbi, asobi ni kita tomodachi ni yasai no karē to gohan o tsukutte agemashita. Sukoshi koshō o iresugimashita ga, tomodachi wa “oishii” to itte yorokonde kuremashita. Shokugo wa tomodachi ga amai kēki o dashite kurete, totemo tanoshii jikan deshita.',
    modelEnglish:
      'Last Saturday, I cooked vegetable curry and rice for a friend who came to visit. I put in a little too much pepper, but my friend said “It’s delicious!” and was delighted. After the meal, my friend brought out sweet cake for us, and it was a really fun time.',
  },
];

export const N4_WRITING_STAGE_3: WritingPrompt[] = [
  {
    id: 'wr-n4-s3-reserve',
    track: 'N4',
    kind: 'message',
    stage: 3,
    stageLabel: 'Situational Communication',
    audience: 'Restaurant staff (polite service register)',
    title: 'Requesting a Change to a Restaurant Reservation',
    japaneseTitle: 'レストランの予約変更のお願い',
    learningObjective:
      'Communicate a reservation update politely to staff using 〜の件で / 〜のですが and 〜いただけますか or 〜でしょうか.',
    instructions:
      'Write 4 polite sentences giving your reservation name and date, explaining the change in party size and time, and asking whether the change is possible.',
    scenario:
      'You booked a table for two at a small restaurant for Friday at 6:30 PM, but one more friend wants to join. Write a polite message asking to change the reservation to three people at 7:00 PM.',
    targetPatterns: ['〜のですが (polite context)', '〜に変更する', '〜でしょうか (polite question)'],
    usefulVocabulary: [
      { japanese: '予約', reading: 'よやく', english: 'reservation' },
      { japanese: '人数', reading: 'にんずう', english: 'number of people' },
      { japanese: '変更', reading: 'へんこう', english: 'change / modification' },
      { japanese: '可能', reading: 'かのう', english: 'possible' },
    ],
    expressionNotes: [
      {
        expression: '〜のですが',
        reading: 'のですが',
        level: 'Beyond N5',
        note: 'Softens a request or introduces background details politely to staff.',
      },
      {
        expression: '〜でしょうか',
        reading: 'でしょうか',
        level: 'Beyond N5',
        note: 'Softer, more polite way to ask a question than 〜ですか.',
      },
      {
        expression: 'おそれいりますが',
        reading: 'おそれいりますが',
        level: 'Beyond N5',
        note: 'Set polite phrase used before requesting a favor or change.',
      },
    ],
    requiredKeywords: ['予約', '変更'],
    checklist: [
      'Include the reservation date, original time, and name',
      'State both the new party size and new time clearly',
      'Ask politely whether the change is possible (〜でしょうか / 〜いいですか)',
    ],
    modelJapanese:
      'お世話になっております。金曜日の六時半に二人で予約しているアレックスです。友だちが一人ふえるので、三人にして、時間を七時に変更したいのですが可能でしょうか。お忙しいところすみませんが、お返事をお待ちしております。',
    modelFurigana:
      'おせわに なって おります。きんようびの ろくじはんに ふたりで よやくして いる あれっくすです。ともだちが ひとり ふえるので、さんにんに して、じかんを しちじに へんこうしたいのですが かのうでしょうか。おいそがしい ところ すみませんが、おへんじを おまちして おります。',
    modelRomaji:
      'Osewa ni natte orimasu. Kinyōbi no rokujihan ni futari de yoyaku shite iru Arekkusu desu. Tomodachi ga hitori fueru node, sannin ni shite, jikan o shichiji ni henkō shitai no desu ga kanō deshō ka. Oisogashii tokoro sumimasen ga, ohenji o omachi shite orimasu.',
    modelEnglish:
      'Hello, thank you for your help. This is Alex, with a reservation for two at 6:30 on Friday. One more friend is joining, so I would like to change the party to three and the time to 7:00—would that be possible? I apologize for troubling you while busy, and I look forward to your reply.',
  },
  {
    id: 'wr-n4-s3-damaged',
    track: 'N4',
    kind: 'message',
    stage: 3,
    stageLabel: 'Situational Communication',
    audience: 'Online shop customer support',
    title: 'Reporting a Damaged Purchase',
    japaneseTitle: '商品の破損を伝える連絡',
    learningObjective:
      'Report a product issue clearly and politely using passive/state phrasing (〜ていました) and request an exchange with 〜ていただけますか.',
    instructions:
      'Write 4–5 polite sentences stating what you ordered and when it arrived, describing the damage objectively, and asking for an exchange or guidance on next steps.',
    scenario:
      'A ceramic mug you ordered online arrived with a crack on the handle. Write a calm, polite inquiry to the shop’s support desk.',
    targetPatterns: ['〜ていました (resultant state)', '〜ので (reason)', '〜ていただけますか'],
    usefulVocabulary: [
      { japanese: '注文する', reading: 'ちゅうもんする', english: 'order' },
      { japanese: '届く', reading: 'とどく', english: 'arrive / be delivered' },
      { japanese: 'われる', reading: 'われる', english: 'crack / break' },
      { japanese: '交換', reading: 'こうかん', english: 'exchange' },
    ],
    expressionNotes: [
      {
        expression: '〜ていました',
        reading: 'ていました',
        level: 'Beyond N5',
        note: 'Describes the condition you observed when opening the box ("it was cracked").',
      },
      {
        expression: '〜ていただけますか',
        reading: 'ていただけますか',
        level: 'Beyond N5',
        note: 'Respectful request suitable for customer service messages.',
      },
    ],
    requiredKeywords: ['届き', '交換'],
    checklist: [
      'Specify what item you ordered and when it arrived',
      'Describe the damage clearly and calmly',
      'Request an exchange or ask what procedure to follow',
    ],
    modelJapanese:
      'こんにちは。先週注文したコップが昨日届きましたが、箱を開けたところ、持ち手が少しわれていました。使えないので、新しいものに交換していただけますか。必要であれば、すぐに写真を送ります。',
    modelFurigana:
      'こんにちは。せんしゅう ちゅうもんした こっぷが きのう とどきましたが、はこを あけた ところ、もちてが すこし われて いました。つかえないので、あたらしい ものに こうかんして いただけますか。ひつようで あれば、すぐに しゃしんを おくります。',
    modelRomaji:
      'Konnichiwa. Senshū chūmon shita koppu ga kinō todokimashita ga, hako o aketa tokoro, mochite ga sukoshi warete imashita. Tsukaenai node, atarashii mono ni kōkan shite itadakemasu ka. Hitsuyō de areba, sugu ni shashin o okurimasu.',
    modelEnglish:
      'Hello. The mug I ordered last week arrived yesterday, and when I opened the box, the handle was slightly cracked. Since I cannot use it, could you please exchange it for a new one? If needed, I can send a photo right away.',
  },
  {
    id: 'wr-n4-s3-teacher',
    track: 'N4',
    kind: 'message',
    stage: 3,
    stageLabel: 'Situational Communication',
    audience: 'Japanese teacher (polite respectful register)',
    title: 'Asking a Teacher for Clarification',
    japaneseTitle: '先生に質問するメッセージ',
    learningObjective:
      'Ask a respectful clarification question about grammar or homework using 〜がよく分かりません and 〜教えていただけませんか.',
    instructions:
      'Write 4 polite sentences greeting the teacher, referencing the exact lesson or exercise, explaining what feels confusing, and asking for advice or a short time to check.',
    scenario:
      'You are reviewing Chapter 6 homework and feel unsure about the difference between 〜ために and 〜ように. Send a polite message to Tanaka-sensei asking for a quick explanation.',
    targetPatterns: ['〜と〜の違い', '〜がよく分かりません', '〜教えていただけませんか'],
    usefulVocabulary: [
      { japanese: '宿題', reading: 'しゅくだい', english: 'homework' },
      { japanese: '違い', reading: 'ちがい', english: 'difference' },
      { japanese: '復習', reading: 'ふくしゅう', english: 'review' },
      { japanese: 'お手すきのとき', reading: 'おてすきのとき', english: 'when you have a free moment' },
    ],
    expressionNotes: [
      {
        expression: '〜と〜の違い',
        reading: 'とちがい',
        level: 'Beyond N5',
        note: 'Clear phrasing for comparing two grammar forms or meanings.',
      },
      {
        expression: '〜教えていただけませんか',
        reading: 'おしえていただけませんか',
        level: 'Beyond N5',
        note: 'Very polite negative-question request suitable when emailing a teacher.',
      },
    ],
    requiredKeywords: ['違い', 'いただけませんか'],
    checklist: [
      'Greet the teacher politely and state the topic/homework',
      'Name the specific point that feels confusing',
      'Ask politely for clarification using 〜いただけませんか',
    ],
    modelJapanese:
      '田中先生、おつかれさまです。今週の宿題を復習しているのですが、「ために」と「ように」の違いがよく分かりません。例文を作ってみましたが、これで合っているか少し不安です。お手すきのときに、教えていただけませんか。',
    modelFurigana:
      'たなか せんせい、おつかれさまです。こんしゅうの しゅくだいを ふくしゅうして いる のですが、「ために」と「ように」の ちがいが よく わかりません。れいぶんを つくって みましたが、これで あって いるか すこし ふあんです。おてすきの ときに、おしえて いただけませんか。',
    modelRomaji:
      'Tanaka-sensei, otsukaresama desu. Konshū no shukudai o fukushū shite iru no desu ga, “tame ni” to “yō ni” no chigai ga yoku wakarimasen. Reibun o tsukutte mimashita ga, kore de atte iru ka sukoshi fuan desu. Otesuki no toki ni, oshiete itadakemasen ka.',
    modelEnglish:
      'Professor Tanaka, thank you for your hard work. While reviewing this week’s homework, I don’t quite understand the difference between “tame ni” and “yō ni.” I tried making example sentences, but I’m a little unsure if they are right. When you have a free moment, could you please explain?',
  },
  {
    id: 'wr-n4-s3-deadline',
    track: 'N4',
    kind: 'message',
    stage: 3,
    stageLabel: 'Situational Communication',
    audience: 'Team leader or project coordinator',
    title: 'Explaining a Missed Deadline',
    japaneseTitle: '提出が遅れることの連絡',
    learningObjective:
      'Take responsibility politely using 〜てしまって申し訳ありません, explain the cause clearly, and commit to a firm new deadline.',
    instructions:
      'Write 4 polite sentences apologizing for the late submission, giving a concise honest reason, stating the exact new submission time, and checking if that works.',
    scenario:
      'Your part of a group presentation slide deck will be half a day late because you had to re-check survey numbers. Message your team lead Saito-san.',
    targetPatterns: ['〜てしまい申し訳ありません', '〜ため (formal reason)', '〜までに必ず出します'],
    usefulVocabulary: [
      { japanese: '資料', reading: 'しりょう', english: 'documents / slides / materials' },
      { japanese: '提出', reading: 'ていしゅつ', english: 'submission' },
      { japanese: '遅れる', reading: 'おくれる', english: 'be late / delayed' },
      { japanese: '確認', reading: 'かくにん', english: 'check / verification' },
    ],
    expressionNotes: [
      {
        expression: '〜遅れてしまい',
        reading: 'おくれてしまい',
        level: 'Beyond N5',
        note: 'Combines regretful 〜てしまう with formal apology to own a delay honestly.',
      },
      {
        expression: '〜ため',
        reading: 'ため',
        level: 'Beyond N5',
        note: 'Slightly more formal written cause marker than 〜から.',
      },
      {
        expression: '〜までに必ず',
        reading: 'までにかならず',
        level: 'Beyond N5',
        note: 'Commits clearly to a firm new deadline.',
      },
    ],
    requiredKeywords: ['遅れて', 'までに'],
    checklist: [
      'Apologize directly and sincerely for the delay',
      'Give a brief, honest reason without excuses',
      'Commit to a concrete new deadline using 〜までに',
    ],
    modelJapanese:
      'さいとうさん、すみません。今日の資料の提出が遅れてしまい、本当に申し訳ありません。アンケートの数字をもう一度確認する必要があったため、少し時間がかかっています。明日の昼の十二時までに必ず送りますので、よろしくお願いします。',
    modelFurigana:
      'さいとうさん、すみません。きょうの しりょうの ていしゅつが おくれて しまい、ほんとうに もうしわけ ありません。あんけーとの すうじを もう いちど かくにんする ひつようが あったため、すこし じかんが かかって います。あしたの ひるの じゅうにじまでに かならず おくりますので、よろしく おねがいします。',
    modelRomaji:
      'Saitō-san, sumimasen. Kyō no shiryō no teishutsu ga okurete shimai, hontō ni mōshiwake arimasen. Ankēto no sūji o mō ichido kakunin suru hitsuyō ga atta tame, sukoshi jikan ga kakatte imasu. Ashita no hiru no jūniji made ni kanarazu okurimasu node, yoroshiku onegaishimasu.',
    modelEnglish:
      'Saito-san, I’m sorry. I am truly sorry that submitting today’s materials has been delayed. Because I needed to double-check the survey numbers, it is taking a bit more time. I will definitely send them by 12:00 noon tomorrow—thank you for your understanding.',
  },
  {
    id: 'wr-n4-s3-visitor',
    track: 'N4',
    kind: 'paragraph',
    stage: 3,
    stageLabel: 'Situational Communication',
    audience: 'Out-of-town guest visiting for the first time',
    title: 'Writing Directions & Tips for a Visitor',
    japaneseTitle: '訪問者への道案内とアドバイス',
    learningObjective:
      'Give clear sequential directions using 〜たら, landmark markers like となり, and helpful advice with 〜ほうがいいです.',
    instructions:
      'Write 4–5 clear sentences guiding a visitor from the station to your neighborhood spot, including one landmark and one useful practical tip.',
    scenario:
      'A friend from overseas is visiting your neighborhood for the first time. Write short directions from the station to the community center and add a tip about timing or cash.',
    targetPatterns: ['〜たら (when you do)', '〜をまっすぐ行って', '〜ほうがいいです'],
    usefulVocabulary: [
      { japanese: '出口', reading: 'でぐち', english: 'exit' },
      { japanese: '信号', reading: 'しんごう', english: 'traffic light' },
      { japanese: '角', reading: 'かど', english: 'corner' },
      { japanese: '現金', reading: 'げんきん', english: 'cash' },
    ],
    expressionNotes: [
      {
        expression: '〜を出て',
        reading: 'をでて',
        level: 'Beyond N5',
        note: 'Uses を to mark the point you exit or depart from (e.g., an exit or station).',
      },
      {
        expression: '〜たら',
        reading: 'たら',
        level: 'Beyond N5',
        note: 'Connects sequential walking instructions cleanly ("when you see the light, turn right").',
      },
      {
        expression: '〜持ってきたほうがいいです',
        reading: 'もってきたほうがいいです',
        level: 'Beyond N5',
        note: 'Combines directional 〜てくる with advice 〜ほうがいい.',
      },
    ],
    requiredKeywords: ['たら', 'ほうがいい'],
    checklist: [
      'Specify the station exit to start from',
      'Give a turn-by-turn cue using 〜たら and a clear landmark',
      'Add one useful visitor tip with 〜ほうがいいです',
    ],
    modelJapanese:
      '駅の南の出口を出て、広い道を五分ほどまっすぐ歩いてください。二つ目の信号に着いたら、右に曲がると、銀行のとなりに青い建物があります。そこが今日の会場です。自動販売機はカードが使えないことがあるので、少し現金を持ってきたほうがいいです。',
    modelFurigana:
      'えきの みなみの でぐちを でて、ひろい みちを ごふんほど まっすぐ あるいて ください。ふたつめの しんごうに ついたら、みぎに まがると、ぎんこうの となりに あおい たてものが あります。そこが きょうの かいじょうです。じどう はんばいきは かーどが つかえない ことが あるので、すこし げんきんを もって きた ほうが いいです。',
    modelRomaji:
      'Eki no minami no deguchi o dete, hiroi michi o gofun hodo massugu aruite kudasai. Futatsume no shingō ni tsuitara, migi ni magaru to, ginkō no tonari ni aoi tatemono ga arimasu. Soko ga kyō no kaijō desu. Jidō hanbaiki wa kādo ga tsukaenai koto ga aru node, sukoshi genkin o motte kita hō ga ii desu.',
    modelEnglish:
      'Go out the south exit of the station and walk straight along the wide street for about five minutes. When you reach the second traffic light, turn right and you’ll see a blue building next to the bank. That is today’s venue. The vending machines sometimes don’t take cards, so it’s better to bring a little cash.',
  },
  {
    id: 'wr-n4-s3-invite-cond',
    track: 'N4',
    kind: 'message',
    stage: 3,
    stageLabel: 'Situational Communication',
    audience: 'Friend or colleague',
    title: 'Replying to an Invitation with Conditions',
    japaneseTitle: '条件つきで誘いに返事するメッセージ',
    learningObjective:
      'Accept an invitation warmly while expressing a polite condition using 〜なら / 〜できれば and 〜かもしれません.',
    instructions:
      'Write 4 sentences thanking the friend for the invitation, explaining the condition that determines your timing, and proposing how to coordinate on the day.',
    scenario:
      'Your friend Daiki invited you to a picnic on Sunday afternoon. You would love to go, though you might arrive slightly late if it rains or if your morning errand runs long.',
    targetPatterns: ['〜たら / 〜ば (condition)', '〜かもしれません', '〜ぜひ行きたいです'],
    usefulVocabulary: [
      { japanese: '誘い', reading: 'さそい', english: 'invitation' },
      { japanese: 'ピクニック', reading: 'ぴくにっく', english: 'picnic' },
      { japanese: '少し遅れる', reading: 'すこしおくれる', english: 'be a little late' },
      { japanese: '晴れ', reading: 'はれ', english: 'sunny weather' },
    ],
    expressionNotes: [
      {
        expression: '〜かもしれません',
        reading: 'かもしれません',
        level: 'Beyond N5',
        note: 'States a realistic possibility ("I might be about 20 minutes late").',
      },
      {
        expression: '〜なら',
        reading: 'なら',
        level: 'Beyond N5',
        note: 'Frames a condition clearly ("if the weather is sunny...").',
      },
      {
        expression: '〜ておきます',
        reading: 'ておきます',
        level: 'Beyond N5',
        note: 'Useful for offering to prepare drinks or snacks ahead of time.',
      },
    ],
    requiredKeywords: ['なら', 'かもしれません'],
    checklist: [
      'Thank the friend warmly for the invitation',
      'State one condition clearly using 〜なら',
      'Mention a possibility politely with 〜かもしれません',
    ],
    modelJapanese:
      'だいきさん、お誘いありがとうございます。日曜日のピクニック、ぜひ行きたいです！晴れなら昼前から参加できますが、朝の用事が長引いたら、二十分ほど遅れるかもしれません。飲み物は途中で買っていきますので、決まったらまた連絡しますね。',
    modelFurigana:
      'だいきさん、おさそい ありがとう ございます。にちようびの ぴくにっく、ぜひ いきたいです！はれなら ひるまえから さんか できますが、あさの ようじが ながびいたら、にじゅっぷんほど おくれる かも しれません。のみものは とちゅうで かって いきますので、きまったら また れんらくしますね。',
    modelRomaji:
      'Daiki-san, osasoi arigatō gozaimasu. Nichiyōbi no pikunikku, zehi ikitai desu! Hare nara hirumae kara sanka dekimasu ga, asa no yōji ga nagabiitara, nijuppun hodo okureru kamo shiremasen. Nomimono wa tochū de katte ikimasu node, kimattara mata renraku shimasu ne.',
    modelEnglish:
      'Daiki, thank you for the invitation. I’d definitely love to join Sunday’s picnic! If it’s sunny I can join from late morning, though if my morning errand runs long, I might be about twenty minutes late. I’ll buy drinks on the way, and I’ll message you again once it’s settled.',
  },
];

export const N4_WRITING_STAGE_4: WritingPrompt[] = [
  {
    id: 'wr-n4-s4-travel-cmp',
    track: 'N4',
    kind: 'paragraph',
    stage: 4,
    stageLabel: 'Explanations & Reflection',
    audience: 'Class essay or travel blog',
    title: 'Comparing Two Ways to Travel',
    japaneseTitle: '二つの移動方法の比較',
    learningObjective:
      'Compare two transport options clearly using 〜より〜のほうが and 〜のに, then explain which option you prefer and why.',
    instructions:
      'Write 5 connected sentences comparing train vs. bus (or bicycle vs. train) for a day trip. Mention one advantage of each option, then conclude with your preference.',
    scenario:
      'A friend asks whether it is better to take the train or the highway bus when visiting Kyoto for the day. Write a balanced comparison paragraph.',
    targetPatterns: ['〜より〜のほうが', '〜やすい / 〜安い', '〜と思います'],
    usefulVocabulary: [
      { japanese: '高速バス', reading: 'こうそくばす', english: 'highway bus' },
      { japanese: '料金', reading: 'りょうきん', english: 'fare / price' },
      { japanese: '時間どおり', reading: 'じかんどおり', english: 'on schedule' },
      { japanese: '選ぶ', reading: 'えらぶ', english: 'choose / pick' },
    ],
    expressionNotes: [
      {
        expression: '〜より〜のほうが',
        reading: 'よりのほうが',
        level: 'Beyond N5',
        note: 'Core comparative structure contrasting two options directly.',
      },
      {
        expression: '〜には',
        reading: 'には',
        level: 'Beyond N5',
        note: 'Sets the goal or context ("for going to Kyoto, there are...").',
      },
      {
        expression: '〜から〜を選びます',
        reading: 'からえらびます',
        level: 'Core N5',
        note: 'States your personal conclusion clearly with its reason.',
      },
    ],
    requiredKeywords: ['より', 'ほうが'],
    checklist: [
      'Compare both options using 〜より〜のほうが',
      'Give at least one advantage of the first option and one of the second',
      'Conclude with your own preference and a clear reason',
    ],
    modelJapanese:
      '京都へ行くには、電車と高速バスがあります。料金は、電車より高速バスのほうが安くて便利です。しかし、バスは道がこむと時間がかかることがあります。短い旅行なら、時間どおりに着きやすい電車のほうが安心だと思います。私は観光する時間を長くしたいので、電車を選びます。',
    modelFurigana:
      'きょうとへ いくには、でんしゃと こうそくばすが あります。りょうきんは、でんしゃより こうそくばすの ほうが やすくて べんりです。しかし、ばすは みちが こむと じかんが かかる ことが あります。みじかい りょこうなら、じかんどおりに つきやすい でんしゃの ほうが あんしんだと おもいます。わたしは かんこうする じかんを ながく したいので、でんしゃを えらびます。',
    modelRomaji:
      'Kyōto e iku ni wa, densha to kōsoku basu ga arimasu. Ryōkin wa, densha yori kōsoku basu no hō ga yasukute benri desu. Shikashi, basu wa michi ga komu to jikan ga kakaru koto ga arimasu. Mijikai ryokō nara, jikandōri ni tsukiyasui densha no hō ga anshin da to omoimasu. Watashi wa kankō suru jikan o nagaku shitai node, densha o erabimasu.',
    modelEnglish:
      'To go to Kyoto, there are trains and highway buses. For fares, highway buses are cheaper and convenient compared to trains. However, buses can take longer when the roads are crowded. For a short trip, I think trains—which arrive easily on schedule—feel more reassuring. Because I want more time for sightseeing, I choose the train.',
  },
  {
    id: 'wr-n4-s4-study-cmp',
    track: 'N4',
    kind: 'paragraph',
    stage: 4,
    stageLabel: 'Explanations & Reflection',
    audience: 'Study partner or language forum',
    title: 'Choosing Between Two Study Methods',
    japaneseTitle: '二つの勉強方法の選び方',
    learningObjective:
      'Weigh two study methods using 〜より〜のほうが, 〜ために, and 〜ことにしています.',
    instructions:
      'Write 5 sentences comparing self-study with a textbook/app vs. studying in a group or class. Explain one strength of each and state how you combine or choose between them.',
    scenario:
      'Share your practical view on whether studying alone or with friends helps more when preparing for N4.',
    targetPatterns: ['〜より〜のほうが', '〜ために (in order to)', '〜ことにしています'],
    usefulVocabulary: [
      { japanese: '一人', reading: 'ひとり', english: 'alone' },
      { japanese: '会話', reading: 'かいわ', english: 'conversation' },
      { japanese: '続ける', reading: 'つづける', english: 'continue' },
      { japanese: '組み合わせる', reading: 'くみあわせる', english: 'combine' },
    ],
    expressionNotes: [
      {
        expression: '〜ために',
        reading: 'ために',
        level: 'Beyond N5',
        note: 'States clear study purpose ("in order to improve conversation").',
      },
      {
        expression: '〜ことにしています',
        reading: 'ことにしています',
        level: 'Beyond N5',
        note: 'Describes a personal rule or deliberate study policy you keep.',
      },
    ],
    requiredKeywords: ['より', 'ことにしています'],
    checklist: [
      'Compare solo study and group study using 〜より〜のほうが',
      'Explain a specific goal using 〜ために',
      'State your own study rule using 〜ことにしています',
    ],
    modelJapanese:
      '日本語を勉強する方法には、一人でアプリを使う方法と、友だちと話す方法があります。漢字を覚えるには、にぎやかな教室より静かな一人の時間のほうが集中しやすいです。一方、自然な会話に慣れるためには、だれかと一緒に練習するほうがいいと思います。だから私は、平日は一人で復習し、週末は友だちと話すことにしています。',
    modelFurigana:
      'にほんごを べんきょうする ほうほうには、ひとりで あぷりを つかう ほうほうと、ともだちと はなす ほうほうが あります。かんじを おぼえるには、にぎやかな きょうしつより しずかな ひとりの じかんの ほうが しゅうちゅう しやすいです。いっぽう、しぜんな かいわに なれる ためには、だれかと いっしょに れんしゅうする ほうが いいと おもいます。だから わたしは、へいじつは ひとりで ふくしゅうし、しゅうまつは ともだちと はなす ことに して います。',
    modelRomaji:
      'Nihongo o benkyō suru hōhō ni wa, hitori de apuri o tsukau hōhō to, tomodachi to hanasu hōhō ga arimasu. Kanji o oboeru ni wa, nigiyaka na kyōshitsu yori shizuka na hitori no jikan no hō ga shūchū shiyasui desu. Ippō, shizen na kaiwa ni nareru tame ni wa, dareka to issho ni renshū suru hō ga ii to omoimasu. Dakara watashi wa, heijitsu wa hitori de fukushū shi, shūmatsu wa tomodachi to hanasu koto ni shite imasu.',
    modelEnglish:
      'Methods for studying Japanese include using an app alone and speaking with friends. For memorizing kanji, quiet solo time is easier to focus in than a lively classroom. On the other hand, to get used to natural conversation, I think practicing with someone is better. So I make it a rule to review alone on weekdays and talk with friends on weekends.',
  },
  {
    id: 'wr-n4-s4-weekend-dec',
    track: 'N4',
    kind: 'paragraph',
    stage: 4,
    stageLabel: 'Explanations & Reflection',
    audience: 'Friend or journal reader',
    title: 'Explaining a Weekend Plan Decision',
    japaneseTitle: '週末の計画を決めた理由',
    learningObjective:
      'Explain a personal decision clearly using 〜ことにしました, contrasting options with 〜のに or 〜ので, and stating expected benefit.',
    instructions:
      'Write 4–5 connected sentences explaining what you decided to do this weekend, why you rejected another option, and how you will prepare.',
    scenario:
      'You could either stay home and rest all weekend or take a short cooking class on Saturday. Explain what you decided and why.',
    targetPatterns: ['〜ことにしました (decided)', '〜ので / 〜けれど', '〜ておきます (preparation)'],
    usefulVocabulary: [
      { japanese: '料理教室', reading: 'りょうりきょうしつ', english: 'cooking class' },
      { japanese: '疲れる', reading: 'つかれる', english: 'get tired' },
      { japanese: '申し込む', reading: 'もうしこむ', english: 'sign up / apply' },
      { japanese: '楽しみ', reading: 'たのしみ', english: 'looking forward to' },
    ],
    expressionNotes: [
      {
        expression: '〜ことにしました',
        reading: 'ことにしました',
        level: 'Beyond N5',
        note: 'States a choice you personally made after thinking it over.',
      },
      {
        expression: '〜ておきます',
        reading: 'ておきます',
        level: 'Beyond N5',
        note: 'Shows practical preparation done before the event.',
      },
    ],
    requiredKeywords: ['ことにしました', 'ので'],
    checklist: [
      'Mention both options you considered',
      'State your final choice clearly using 〜ことにしました',
      'Explain the reason and one small preparation step',
    ],
    modelJapanese:
      '今週は仕事が忙しかったので、週末は家でずっと寝ようかと思っていました。でも、たまには新しいことをして気分を変えたかったので、土曜日に料理教室へ行くことにしました。日曜日はゆっくり休む時間もあるので、無理なく楽しめそうです。前日に必要なメモを用意しておきます。',
    modelFurigana:
      'こんしゅうは しごとが いそがしかったので、しゅうまつは いえで ずっと ねようかと おもって いました。でも、たまには あたらしい ことを して きぶんを かえたかったので、どようびに りょうり きょうしつへ いく ことに しました。にちようびは ゆっくり やすむ じかんも あるので、むりなく たのしめそうです。ぜんじつに ひつような めもを よういして おきます。',
    modelRomaji:
      'Konshū wa shigoto ga isogashikatta node, shūmatsu wa ie de zutto neyō ka to omotte imashita. Demo, tama ni wa atarashii koto o shite kibun o kaetakatta node, doyōbi ni ryōri kyōshitsu e iku koto ni shimashita. Nichiyōbi wa yukkuri yasumu jikan mo aru node, murinaku tanoshimesō desu. Zenjitsu ni hitsuyō na memo o yōi shite okimasu.',
    modelEnglish:
      'Because work was busy this week, I thought about sleeping at home all weekend. However, I wanted to try something new for a change of pace, so I decided to attend a cooking class on Saturday. Since I’ll also have time to rest calmly on Sunday, it looks enjoyable without overdoing it. I’ll prepare the notes I need the day before.',
  },
  {
    id: 'wr-n4-s4-habit',
    track: 'N4',
    kind: 'paragraph',
    stage: 4,
    stageLabel: 'Explanations & Reflection',
    audience: 'Personal goal tracker or classmate',
    title: 'A Habit I Am Trying to Develop',
    japaneseTitle: '続けようとしている習慣',
    learningObjective:
      'Articulate an intentional habit using 〜ようにしています, realistic difficulty with 〜てしまう, and a motivating future goal.',
    instructions:
      'Write 5 sentences explaining one habit you are working to build (sleep, reading, exercise, or saving money), why it matters, what sometimes gets in the way, and what keeps you going.',
    scenario:
      'Describe a healthy or productive habit you started trying to build this month and how it is going so far.',
    targetPatterns: ['〜ようにしています', '〜てしまいます', '〜ために (goal)'],
    usefulVocabulary: [
      { japanese: '健康', reading: 'けんこう', english: 'health' },
      { japanese: 'スマホ', reading: 'すまほ', english: 'smartphone' },
      { japanese: '意識する', reading: 'いしきする', english: 'be mindful of' },
      { japanese: '続ける', reading: 'つづける', english: 'keep up / continue' },
    ],
    expressionNotes: [
      {
        expression: '〜ようにしています',
        reading: 'ようにしています',
        level: 'Beyond N5',
        note: 'Highlights a repeated, intentional effort to build a habit.',
      },
      {
        expression: '〜てしまいます',
        reading: 'てしまいます',
        level: 'Beyond N5',
        note: 'Candidly admits a slip-up or temptation you sometimes fall into.',
      },
    ],
    requiredKeywords: ['ようにしています', 'てしまい'],
    checklist: [
      'State the habit you are trying to build with 〜ようにしています',
      'Give the reason or benefit you want from it',
      'Acknowledge one realistic challenge (〜てしまいます)',
      'End with a realistic next step',
    ],
    modelJapanese:
      '最近、健康のために、夜十一時までにスマホを置くようにしています。寝る前に明るい画面を見ると、なかなか眠れなくなってしまうからです。疲れた日はつい動画を見てしまいますが、無理をせず、まず平日だけ続けています。少しずつ朝が楽になってきたので、来月もがんばりたいです。',
    modelFurigana:
      'さいきん、けんこうの ために、よる じゅういちじまでに すまほを おく ように して います。ねる まえに あかるい がめんを みると、なかなか ねむれなく なって しまう からです。つかれた ひは つい どうがを みて しまいますが、むりを せず、まず へいじつだけ つづけて います。すこしずつ あさが らくに なって きたので、らいげつも がんばりたいです。',
    modelRomaji:
      'Saikin, kenkō no tame ni, yoru jūichiji made ni sumaho o oku yō ni shite imasu. Neru mae ni akarui gamen o miru to, nakanaka nemurenaku natte shimau kara desu. Tsukareta hi wa tsui dōga o mite shimaimasu ga, muri o sezu, mazu heijitsu dake tsuzukete imasu. Sukoshi zutsu asa ga raku ni natte kita node, raigetsu mo ganbaritai desu.',
    modelEnglish:
      'Recently, for my health, I’ve been making an effort to put down my smartphone by 11:00 PM. That’s because looking at a bright screen before bed makes it hard to fall asleep. On tired days I end up watching videos without meaning to, so without pushing too hard, I’m sticking to weekdays first. Since mornings have gradually gotten easier, I want to keep it up next month too.',
  },
  {
    id: 'wr-n4-s4-problem',
    track: 'N4',
    kind: 'paragraph',
    stage: 4,
    stageLabel: 'Explanations & Reflection',
    audience: 'Mentor or classmate',
    title: 'A Problem and How I Solved It',
    japaneseTitle: '困ったことと解決した方法',
    learningObjective:
      'Structure a problem–solution narrative using 〜のに (contrast/frustration), 〜ので (cause), and 〜ことにしました (resolution).',
    instructions:
      'Write 5 connected sentences describing a small real-life problem you faced, why it was frustrating, the action you decided to take, and what you learned.',
    scenario:
      'Describe a practical challenge—like losing your train pass, missing a bus, or forgetting a key—and explain how you handled it.',
    targetPatterns: ['〜のに (despite / even though)', '〜てもらって / 〜てくれて', '〜ことにしました'],
    usefulVocabulary: [
      { japanese: '定期券', reading: 'ていきけん', english: 'commuter pass' },
      { japanese: 'あわてる', reading: 'あわてる', english: 'panic / rush' },
      { japanese: '駅員', reading: 'えきいん', english: 'station staff' },
      { japanese: '安心する', reading: 'あんしんする', english: 'feel relieved' },
    ],
    expressionNotes: [
      {
        expression: '〜のに',
        reading: 'のに',
        level: 'Beyond N5',
        note: 'Expresses unexpected frustration ("even though I put it in my bag...").',
      },
      {
        expression: '〜ことにしました',
        reading: 'ことにしました',
        level: 'Beyond N5',
        note: 'Summarizes the smart preventive step you decided to adopt afterward.',
      },
    ],
    requiredKeywords: ['のに', 'ことにしました'],
    checklist: [
      'State the problem and why it surprised you (〜のに)',
      'Explain clearly what action solved the situation',
      'End with a lesson or preventive decision (〜ことにしました)',
    ],
    modelJapanese:
      '先月、駅でかばんに定期券を入れたはずなのに、改札の前で見つかりませんでした。とてもあわてましたが、まず駅員さんに相談して、落とした場所を調べてもらいました。すると、ホームのベンチで見つかって、本当に安心しました。それからは、改札の前でカードを確認して、同じポケットに入れることにしました。',
    modelFurigana:
      'せんげつ、えきで かばんに ていきけんを いれた はずなのに、かいさつの まえで みつかりませんでした。とても あわてましたが、まず えきいんさんに そうだんして、おとした ばしょを しらべて もらいました。すると、ほーむの べんちで みつかって、ほんとうに あんしん しました。それからは、かいさつの まえで かーどを かくにんして、おなじ ぽけっとに いれる ことに しました。',
    modelRomaji:
      'Sengetsu, eki de kaban ni teikiken o ireta hazu na noni, kaisatsu no mae de mitsukarimasen deshita. Totemo awatemashita ga, mazu ekiin-san ni sōdan shite, otoshita basho o shirabete moraimashita. Suru to, hōmu no benchi de mitsukatte, hontō ni anshin shimashita. Sore kara wa, kaisatsu no mae de kādo o kakunin shite, onaji poketto ni ireru koto ni shimashita.',
    modelEnglish:
      'Last month, even though I was sure I had put my commuter pass in my bag at the station, I couldn’t find it at the ticket gate. I panicked a lot, but first I asked the station staff and had them check where I might have dropped it. Then it turned up on a platform bench, and I felt truly relieved. Since then, I decided to check my card before the gate and always keep it in the same pocket.',
  },
  {
    id: 'wr-n4-s4-diary',
    track: 'N4',
    kind: 'diary',
    stage: 4,
    stageLabel: 'Explanations & Reflection',
    audience: 'Personal Japanese journal',
    title: 'Reflective Diary Entry: My Progress in Japanese',
    japaneseTitle: '日本語学習の振り返り日記',
    learningObjective:
      'Write a personal plain-style diary entry reflecting on growth using 〜ようになった, 〜のに, and a future goal with 〜たい.',
    instructions:
      'Write 5–6 plain-style diary sentences looking back at what used to feel hard in Japanese, one moment you noticed real progress, and what you want to work on next.',
    scenario:
      'It is the end of the month. Reflect on your N4 Japanese studies in your private journal (natural plain form like 〜た・〜だ・〜と思う is ideal for a diary).',
    targetPatterns: ['〜ようになった', '〜てみた', '〜と思う / 〜たい'],
    usefulVocabulary: [
      { japanese: '振り返る', reading: 'ふりかえる', english: 'look back / reflect' },
      { japanese: '自信', reading: 'じしん', english: 'confidence' },
      { japanese: '店員', reading: 'てんいん', english: 'shop clerk' },
      { japanese: '表現', reading: 'ひょうげん', english: 'expression' },
    ],
    expressionNotes: [
      {
        expression: '〜ようになった',
        reading: 'ようになった',
        level: 'Beyond N5',
        note: 'Plain past form ideal for diaries, capturing gradual language growth.',
      },
      {
        expression: '〜てみた',
        reading: 'てみた',
        level: 'Beyond N5',
        note: 'Describes bravely trying out a skill in real life.',
      },
      {
        expression: 'Plain diary style',
        reading: 'ふつうけい',
        level: 'Beyond N5',
        note: 'Personal diaries typically end sentences with 〜た / 〜だ / 〜と思う rather than 〜です／ます.',
      },
    ],
    requiredKeywords: ['ようになった', 'と思う'],
    checklist: [
      'Use natural diary style (plain form) consistently',
      'Describe a concrete improvement with 〜ようになった',
      'Mention one real-life moment or challenge',
      'Close with a realistic next goal using 〜たい or 〜と思う',
    ],
    modelJapanese:
      '今日は今月の日本語の勉強を振り返ってみた。半年前は、短い説明文を読むだけでも時間がかかったのに、今は前よりずっと早く読めるようになった。昨日も、店で店員さんの質問を聞いて、自分の言葉で答えてみることができた。まだ間違いも多いけれど、少しずつ自信がついてきたと思う。来月は、もっと自然な表現を覚えて、長い日記も書けるようになりたい。',
    modelFurigana:
      'きょうは こんげつの にほんごの べんきょうを ふりかえって みた。はんとし まえは、みじかい せつめいぶんを よむ だけでも じかんが かかったのに、いまは まえより ずっと はやく よめる ように なった。きのうも、みせで てんいんさんの しつもんを きいて、じぶんの ことばで こたえて みる ことが できた。まだ まちがいも おおいけれど、すこしずつ じしんが ついて きたと おもう。らいげつは、もっと しぜんな ひょうげんを おぼえて、ながい にっきも かける ように なりたい。',
    modelRomaji:
      'Kyō wa kongetsu no Nihongo no benkyō o furikaette mita. Hantoshi mae wa, mijikai setsumeibun o yomu dake de mo jikan ga kakatta noni, ima wa mae yori zutto hayaku yomeru yō ni natta. Kinō mo, mise de ten’in-san no shitsumon o kiite, jibun no kotoba de kotaete miru koto ga dekita. Mada machigai mo ōi keredo, sukoshi zutsu jishin ga tsuite kita to omou. Raigetsu wa, motto shizen na hyōgen o oboete, nagai nikki mo kakeru yō ni naritai.',
    modelEnglish:
      'Today I looked back on this month’s Japanese studies. Six months ago, even reading a short explanatory text took time, yet now I can read much faster than before. Yesterday too, I listened to a shop clerk’s question and managed to try answering in my own words. I still make plenty of mistakes, but I think I’ve gradually gained confidence. Next month, I want to learn more natural expressions and become able to write longer diary entries too.',
  },
];
