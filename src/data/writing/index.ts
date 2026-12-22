import type { JlptTrack } from '../../types/adventure';
import type { WritingPrompt } from '../../types/curriculum';
import {
  N4_WRITING_STAGE_1,
  N4_WRITING_STAGE_2,
  N4_WRITING_STAGE_3,
  N4_WRITING_STAGE_4,
} from './n4';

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
    id: 'wr-n5-intro',
    track: 'N5',
    kind: 'paragraph',
    stage: 1,
    stageLabel: 'Sentence Building',
    audience: 'New Japanese study group',
    title: 'N5 Self-Introduction Profile',
    japaneseTitle: 'じこしょうかい',
    learningObjective: 'Combine name, hometown or occupation, hobbies/likes, and polite greetings smoothly.',
    instructions: 'Write a 3–4 sentence polite introduction for a new Japanese study group.',
    scenario:
      'Introduce yourself to a Japanese conversation circle: share your name, where you are from or what you study/do, one hobby, and a polite closing.',
    targetPatterns: ['わたしは〜です', '〜から来ました', '〜が好きです'],
    usefulVocabulary: [
      { japanese: 'はじめまして', reading: 'はじめまして', english: 'Nice to meet you' },
      { japanese: '学生', reading: 'がくせい', english: 'student' },
      { japanese: '日本語', reading: 'にほんご', english: 'Japanese language' },
      { japanese: 'よろしくお願いします', reading: 'よろしくおねがいします', english: 'Please treat me well' },
    ],
    expressionNotes: [
      { expression: '〜から来ました', reading: 'からきました', level: 'Beginner Extension', note: 'Common set phrase meaning "I came from..." in introductions.' },
      { expression: '勉強しています', reading: 'べんきょうしています', level: 'Core N5', note: 'Ongoing habit expressed with 〜ています.' },
      { expression: '〜が好きです', reading: 'がすきです', level: 'Core N5', note: 'Marks the liked noun with が.' },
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
    modelFurigana:
      'はじめまして。わたしは みどりです。かなだから きました。まいにち すこし にほんごを べんきょうしています。りょうりと おんがくが すきです。よろしく おねがいします。',
    modelRomaji:
      'Hajimemashite. Watashi wa Midori desu. Kanada kara kimashita. Mainichi sukoshi Nihongo o benkyō shite imasu. Ryōri to ongaku ga suki desu. Yoroshiku onegaishimasu.',
    modelEnglish:
      'Nice to meet you. I am Midori. I came from Canada. Every day I study a little Japanese. I like cooking and music. Pleased to meet you.',
  },
  {
    id: 'wr-n5-likes',
    track: 'N5',
    kind: 'paragraph',
    stage: 1,
    stageLabel: 'Sentence Building',
    audience: 'Language exchange partner',
    title: 'My Likes, Dislikes & Favorites',
    japaneseTitle: '好きなこと・苦手なこと',
    learningObjective: 'Express simple preferences clearly using が好きです, polite negation, and everyday frequency adverbs.',
    instructions: 'Write 3–4 short sentences sharing two things you like, one thing you do not like much, and one hobby you do often.',
    scenario:
      'Tell a new language partner about your favorite foods, drinks, or music, plus one food or activity you are not very fond of.',
    targetPatterns: ['〜が好きです', 'あまり〜ません / 好きじゃありません', 'よく〜ます'],
    usefulVocabulary: [
      { japanese: '緑茶', reading: 'りょくちゃ', english: 'green tea' },
      { japanese: '辛い', reading: 'からい', english: 'spicy' },
      { japanese: '食べ物', reading: 'たべもの', english: 'food' },
      { japanese: 'あまり', reading: 'あまり', english: 'not very (with negative)' },
      { japanese: 'よく', reading: 'よく', english: 'often' },
    ],
    expressionNotes: [
      { expression: '〜が好きです', reading: 'がすきです', level: 'Core N5', note: 'Core preference pattern pairing が with the na-adjective 好き.' },
      { expression: 'あまり〜じゃありません', reading: 'あまり〜じゃありません', level: 'Core N5', note: 'Soft polite negative meaning "not very..." (〜ではありません is equally polite).' },
      { expression: 'よく', reading: 'よく', level: 'Core N5', note: 'Frequency adverb meaning "often" before an affirmative verb.' },
    ],
    requiredKeywords: ['が好きです', 'ません'],
    checklist: [
      'Name one or two favorites using が好きです',
      'Include one mild dislike using a negative ending (〜じゃありません / 〜ではありません / 〜ません)',
      'Add a simple habit using よく or 毎日',
    ],
    modelJapanese:
      'わたしはラーメンと緑茶が好きです。毎日朝に温かいお茶を飲みます。でも、辛い食べ物はあまり好きじゃありません。週末はよく音楽を聞きます。',
    modelFurigana:
      'わたしは らーめんと りょくちゃが すきです。まいにち あさに あたたかい おちゃを のみます。でも、からい たべものは あまり すきじゃありません。しゅうまつは よく おんがくを ききます。',
    modelRomaji:
      'Watashi wa rāmen to ryokucha ga suki desu. Mainichi asa ni atatakai ocha o nomimasu. Demo, karai tabemono wa amari suki ja arimasen. Shūmatsu wa yoku ongaku o kikimasu.',
    modelEnglish:
      'I like ramen and green tea. Every morning I drink warm tea. However, I do not like spicy food very much. On weekends I often listen to music.',
  },
  {
    id: 'wr-n5-routine',
    track: 'N5',
    kind: 'paragraph',
    stage: 2,
    stageLabel: 'Connected Sentences',
    audience: 'Classmate or study buddy',
    title: 'My Everyday Routine',
    japaneseTitle: '毎日のスケジュール',
    learningObjective: 'Use time expressions with に, transportation marker で, and present polite verbs (〜ます) consistently.',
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
    expressionNotes: [
      { expression: '〜時に', reading: 'じに', level: 'Core N5', note: 'Marks specific clock times for actions.' },
      { expression: '電車で', reading: 'でんしゃで', level: 'Core N5', note: 'Particle で marks means of transportation.' },
      { expression: '〜ごろ', reading: 'ごろ', level: 'Beginner Extension', note: 'Placed directly after a clock time to mean "around / approximately".' },
    ],
    requiredKeywords: ['に', 'ます'],
    checklist: [
      'State at least two clock times marked with に',
      'Include a transportation method or action location with で',
      'Use present polite verbs (〜ます) consistently',
    ],
    modelJapanese:
      '毎朝七時に起きます。パンとコーヒーの朝ごはんを食べて、八時に電車で学校へ行きます。夜は本を読んで、十一時ごろ寝ます。',
    modelFurigana:
      'まいあさ しちじに おきます。ぱんと こーひーの あさごはんを たべて、はちじに でんしゃで がっこうへ いきます。よるは ほんを よんで、じゅういちじごろ ねます。',
    modelRomaji:
      'Maiasa shichiji ni okimasu. Pan to kōhī no asagohan o tabete, hachiji ni densha de gakkō e ikimasu. Yoru wa hon o yonde, jūichiji goro nemasu.',
    modelEnglish:
      'I wake up at seven every morning. After eating a breakfast of bread and coffee, I go to school by train at eight. At night I read a book and go to sleep around eleven.',
  },
  {
    id: 'wr-n5-family',
    track: 'N5',
    kind: 'paragraph',
    stage: 2,
    stageLabel: 'Connected Sentences',
    audience: 'Japanese pen pal',
    title: 'Describing Your Family or Close Friends',
    japaneseTitle: '家族や友達の紹介',
    learningObjective: 'Practice people counters (〜人), linking adjectives with て-form, and describing hobbies or habits.',
    instructions: 'Write 3–4 sentences introducing two family members or close friends and what they like or do.',
    scenario:
      'Write a short paragraph telling a Japanese pen pal how many people are in your family (or circle) and describing one or two people.',
    targetPatterns: ['〜は〜人です', 'い-adj〜くて / な-adj〜で', '〜が上手です / 好きです'],
    usefulVocabulary: [
      { japanese: '家族', reading: 'かぞく', english: 'family' },
      { japanese: '父 / 母', reading: 'ちち / はは', english: 'my father / my mother' },
      { japanese: '優しい', reading: 'やさしい', english: 'kind' },
      { japanese: '元気です', reading: 'げんきです', english: 'healthy / lively' },
    ],
    expressionNotes: [
      { expression: '三人です', reading: 'さんにんです', level: 'Core N5', note: 'Standard counter 〜人 for counting people.' },
      { expression: '好きで / 優しくて', reading: 'すきで / やさしくて', level: 'Core N5', note: 'Connects two clauses using na-adj 〜で and i-adj 〜くて.' },
      { expression: '〜ています', reading: 'ています', level: 'Core N5', note: 'Describes a regular ongoing activity or habit.' },
    ],
    requiredKeywords: ['と', 'です'],
    checklist: [
      'List people using と or state a headcount',
      'Describe someone’s hobby, job, or personality',
      'Keep polite 〜です / 〜ます endings throughout',
    ],
    modelJapanese:
      'わたしの家族は三人です。父と母とわたしです。父は音楽が好きで、ギターが上手です。母はとても優しくて、毎日花を育てています。',
    modelFurigana:
      'わたしの かぞくは さんにんです。ちちと ははと わたしです。ちちは おんがくが すきで、ぎたーが じょうずです。ははは とても やさしくて、まいにち はなを そだてています。',
    modelRomaji:
      'Watashi no kazoku wa sannin desu. Chichi to haha to watashi desu. Chichi wa ongaku ga suki de, gitā ga jōzu desu. Haha wa totemo yasashikute, mainichi hana o sodatete imasu.',
    modelEnglish:
      'There are three people in my family: my father, my mother, and me. My father likes music and is good at guitar. My mother is very kind and grows flowers every day.',
  },
  {
    id: 'wr-n5-place',
    track: 'N5',
    kind: 'paragraph',
    stage: 2,
    stageLabel: 'Connected Sentences',
    audience: 'A friend visiting your town',
    title: 'My Favorite Spot in Town',
    japaneseTitle: 'わたしの好きな場所',
    learningObjective: 'Combine location nouns (近く, 前, 中), あります, and i-/na-adjective descriptions.',
    instructions: 'Write 3–4 sentences describing a favorite café, park, or library near your home or station.',
    scenario:
      'Describe a place in your neighborhood you enjoy visiting: say where it is, what it looks or feels like, and what you do there.',
    targetPatterns: ['〜の近くに〜があります', 'い-adj〜くて / な-adj〜で', 'よくそこで〜ます'],
    usefulVocabulary: [
      { japanese: '近く', reading: 'ちかく', english: 'nearby' },
      { japanese: '静か', reading: 'しずか', english: 'quiet' },
      { japanese: '図書館', reading: 'としょかん', english: 'library' },
      { japanese: 'あります', reading: 'あります', english: 'there is (place/thing)' },
    ],
    expressionNotes: [
      { expression: '〜の近くに〜があります', reading: 'のちかくに〜があります', level: 'Core N5', note: 'Location noun + に + あります states where places are.' },
      { expression: '明るくて', reading: 'あかるくて', level: 'Core N5', note: 'Connects two adjectives with i-adjective 〜くて.' },
      { expression: 'そこで', reading: 'そこで', level: 'Core N5', note: 'Particle で marks the location where an action happens.' },
    ],
    requiredKeywords: ['に', 'あります'],
    checklist: [
      'Use あります to state where the place is located',
      'Include two descriptive adjectives (e.g., 静か, きれい, 新しい)',
      'Mention one activity you do there',
    ],
    modelJapanese:
      '駅の東口の近くに小さい図書館があります。中が明るくてとても静かです。私は毎週土曜日にそこで日本語の本を読みます。',
    modelFurigana:
      'えきの ひがしぐちの ちかくに ちいさい としょかんが あります。なかが あかるくて とても しずかです。わたしは まいしゅう どようびに そこで にほんごの ほんを よみます。',
    modelRomaji:
      'Eki no higashiguchi no chikaku ni chiisai toshokan ga arimasu. Naka ga akarukute totemo shizuka desu. Watashi wa maishū doyōbi ni soko de Nihongo no hon o yomimasu.',
    modelEnglish:
      'There is a small library near the east exit of the station. Inside it is bright and very quiet. Every Saturday I read Japanese books there.',
  },
  {
    id: 'wr-n5-invite',
    track: 'N5',
    kind: 'message',
    stage: 3,
    stageLabel: 'Practical Communication',
    audience: 'Your friend Sora',
    title: 'Inviting a Friend for Weekend Tea',
    japaneseTitle: '週末のおさそいメッセージ',
    learningObjective: 'Use 〜ませんか to make a polite invitation and coordinate time and meeting spot.',
    instructions: 'Write a short friendly message inviting a classmate to study or have tea this weekend.',
    scenario:
      'Message your friend Sora to suggest meeting on Saturday or Sunday afternoon, naming both the time and place.',
    targetPatterns: ['〜ませんか', '〜時に〜で (time & place)', '都合がよかったら'],
    usefulVocabulary: [
      { japanese: '日曜日', reading: 'にちようび', english: 'Sunday' },
      { japanese: '駅前', reading: 'えきまえ', english: 'in front of the station' },
      { japanese: '一緒（に）', reading: 'いっしょ（に）', english: 'together' },
      { japanese: '飲みませんか', reading: 'のみませんか', english: 'won’t you drink?' },
    ],
    expressionNotes: [
      { expression: '〜ませんか', reading: 'ませんか', level: 'Core N5', note: 'Polite negative-question invitation ("Won’t you...?").' },
      { expression: '一緒に', reading: 'いっしょに', level: 'Core N5', note: 'Means "together" with an activity.' },
      { expression: '都合がよかったら', reading: 'つごうがよかったら', level: 'Beginner Extension', note: 'Conditional 〜たら + 都合 (schedule) meaning "if that works for you" (common in real texts; N4 grammar).' },
      { expression: '返事をください', reading: 'へんじをください', level: 'Beginner Extension', note: 'Polite closing asking for a reply (返事 = reply).' },
    ],
    requiredKeywords: ['ませんか', 'に'],
    checklist: [
      'Suggest a specific day and time using に',
      'Make an invitation with 〜ませんか',
      'Propose a clear meeting spot (カフェ / 駅前 / 公園)',
    ],
    modelJapanese:
      'そらさん、こんにちは！今度の日曜日の午後二時に、駅前のカフェで一緒にお茶を飲みませんか。都合がよかったら、返事をください。',
    modelFurigana:
      'そらさん、こんにちは！こんどの にちようびの ごご にじに、えきまえの かふぇで いっしょに おちゃを のみませんか。つごうが よかったら、へんじを ください。',
    modelRomaji:
      'Sora-san, konnichiwa! Kondo no nichiyōbi no gogo niji ni, ekimae no kafe de issho ni ocha o nomimasen ka. Tsugō ga yokattara, henji o kudasai.',
    modelEnglish:
      'Hi Sora! Would you like to get tea together at 2:00 PM this coming Sunday at the café in front of the station? If that works for you, please let me know.',
  },
  {
    id: 'wr-n5-reply-accept',
    track: 'N5',
    kind: 'message',
    stage: 3,
    stageLabel: 'Practical Communication',
    audience: 'Your friend Sora',
    title: 'Accepting a Friend’s Invitation',
    japaneseTitle: 'おさそいへの返事（行く）',
    learningObjective: 'Reply warmly to an invitation, confirm the time and place accurately, and close with 〜ましょう.',
    instructions: 'Write a short 3-sentence reply accepting a friend’s weekend tea invitation and confirming the details.',
    scenario:
      'Sora invited you to meet for tea at 2:00 PM on Sunday at the café in front of the station. Reply to thank Sora, accept happily, and confirm when and where you will meet.',
    targetPatterns: ['ありがとうございます', '〜時に〜で会いましょう', '楽しみにしています'],
    usefulVocabulary: [
      { japanese: 'さそってくれて', reading: 'さそってくれて', english: 'for inviting me' },
      { japanese: '会いましょう', reading: 'あいましょう', english: 'let’s meet' },
      { japanese: '駅前のカフェ', reading: 'えきまえのかふぇ', english: 'café in front of the station' },
      { japanese: '楽しみにしています', reading: 'たのしみにしています', english: 'I am looking forward to it' },
    ],
    expressionNotes: [
      { expression: 'さそってくれて', reading: 'さそってくれて', level: 'Beginner Extension', note: '〜てくれてありがとう thanks someone for an action (here, inviting you).' },
      { expression: '会いましょう', reading: 'あいましょう', level: 'Core N5', note: 'Volitional polite 〜ましょう suggests or confirms doing something together.' },
      { expression: '楽しみにしています', reading: 'たのしみにしています', level: 'Beginner Extension', note: 'Natural set phrase for "I’m looking forward to it."' },
    ],
    requiredKeywords: ['ありがとう', 'ましょう'],
    checklist: [
      'Greet your friend and thank them for the invitation',
      'Confirm the day, time (に), and meeting place (で)',
      'Accept warmly using 〜ましょう',
    ],
    modelJapanese:
      'そらさん、こんにちは！さそってくれて、ありがとうございます。日曜日の午後二時に、駅前のカフェで会いましょう。楽しみにしています。',
    modelFurigana:
      'そらさん、こんにちは！さそってくれて、ありがとう ございます。にちようびの ごご にじに、えきまえの かふぇで あいましょう。たのしみに しています。',
    modelRomaji:
      'Sora-san, konnichiwa! Sasotte kurete, arigatō gozaimasu. Nichiyōbi no gogo niji ni, ekimae no kafe de aimashō. Tanoshimi ni shite imasu.',
    modelEnglish:
      'Hi Sora! Thank you for inviting me. Let’s meet on Sunday at 2:00 PM at the café in front of the station. I’m looking forward to it.',
  },
  {
    id: 'wr-n5-reply-decline',
    track: 'N5',
    kind: 'message',
    stage: 3,
    stageLabel: 'Practical Communication',
    audience: 'Your friend Sora',
    title: 'Politely Declining & Suggesting Another Day',
    japaneseTitle: 'おさそいへの返事（断る）',
    learningObjective: 'Decline an invitation gently, give a brief reason with 〜から, and offer an alternative with 〜はどうですか.',
    instructions: 'Write a 3-sentence reply politely declining Saturday plans, explaining why, and suggesting Sunday next week.',
    scenario:
      'You cannot meet Sora this Saturday because you have work. Thank Sora for asking, apologize softly, state your reason with 〜から, and propose another day.',
    targetPatterns: ['すみません', '〜から (reason)', '〜はどうですか'],
    usefulVocabulary: [
      { japanese: 'おさそい', reading: 'おさそい', english: 'invitation' },
      { japanese: '仕事', reading: 'しごと', english: 'work' },
      { japanese: 'ちょっとむずかしいです', reading: 'ちょっとむずかしいです', english: 'is a bit difficult' },
      { japanese: '来週', reading: 'らいしゅう', english: 'next week' },
    ],
    expressionNotes: [
      { expression: '〜から', reading: 'から', level: 'Core N5', note: 'Follows a clause to give a straightforward reason ("because...").' },
      { expression: 'ちょっとむずかしいです', reading: 'ちょっとむずかしいです', level: 'Beginner Extension', note: 'Everyday soft, indirect refusal (same pragmatic family as 〜はちょっと…); sounds gentler than a blunt no.' },
      { expression: '〜はどうですか', reading: 'はどうですか', level: 'Core N5', note: 'Polite way to ask "How about...?" when suggesting a new date.' },
    ],
    requiredKeywords: ['から', 'どうですか'],
    checklist: [
      'Thank your friend for the invitation and apologize briefly',
      'Give a simple reason using 〜から',
      'Propose another day or time using 〜はどうですか',
    ],
    modelJapanese:
      'そらさん、おさそいありがとうございます。すみません、今週の土曜日は仕事があるから、ちょっとむずかしいです。来週の日曜日はどうですか。',
    modelFurigana:
      'そらさん、おさそい ありがとう ございます。すみません、こんしゅうの どようびは しごとが あるから、ちょっと むずかしいです。らいしゅうの にちようびは どうですか。',
    modelRomaji:
      'Sora-san, osasoi arigatō gozaimasu. Sumimasen, konshū no doyōbi wa shigoto ga aru kara, chotto muzukashii desu. Raishū no nichiyōbi wa dō desu ka.',
    modelEnglish:
      'Sora, thank you for the invitation. I’m sorry, I have work this Saturday, so it’s a bit difficult. How about next Sunday?',
  },
  {
    id: 'wr-n5-request',
    track: 'N5',
    kind: 'message',
    stage: 3,
    stageLabel: 'Practical Communication',
    audience: 'Your classmate Ren',
    title: 'Making a Simple Polite Request',
    japaneseTitle: 'ていねいなおねがいメッセージ',
    learningObjective: 'Ask for a favor clearly with 〜てください and state your purpose with 〜たいです.',
    instructions: 'Write a 3-sentence message asking a classmate to share yesterday’s class notes before tomorrow’s test.',
    scenario:
      'You missed Japanese class yesterday. Message Ren politely to ask if Ren can send a photo of the notes, explaining you want to study before tomorrow’s test.',
    targetPatterns: ['すみませんが', '〜てください', '〜たいです'],
    usefulVocabulary: [
      { japanese: '昨日', reading: 'きのう', english: 'yesterday' },
      { japanese: 'ノート', reading: 'のーと', english: 'notes / notebook' },
      { japanese: '写真で', reading: 'しゃしんで', english: 'by photo' },
      { japanese: '送ってください', reading: 'おくってください', english: 'please send' },
      { japanese: '明日', reading: 'あした', english: 'tomorrow' },
    ],
    expressionNotes: [
      { expression: 'すみませんが', reading: 'すみませんが', level: 'Beginner Extension', note: 'Polite cushion before making a request ("Excuse me, but...").' },
      { expression: '〜てください', reading: 'てください', level: 'Core N5', note: 'Standard polite request pattern.' },
      { expression: '勉強したいです', reading: 'べんきょうしたいです', level: 'Core N5', note: 'Expresses the speaker’s wish using 〜たいです.' },
    ],
    requiredKeywords: ['ください', 'たいです'],
    checklist: [
      'Start politely with a greeting and すみません / すみませんが',
      'Make a clear request using 〜てください',
      'Briefly explain why with 〜たいです and close politely',
    ],
    modelJapanese:
      'れんさん、こんにちは。すみませんが、昨日の日本語のノートを写真で送ってください。明日のテストの前に勉強したいです。よろしくお願いします。',
    modelFurigana:
      'れんさん、こんにちは。すみませんが、きのうの にほんごの のーとを しゃしんで おくってください。あしたの てすとの まえに べんきょうしたいです。よろしく おねがいします。',
    modelRomaji:
      'Ren-san, konnichiwa. Sumimasen ga, kinō no Nihongo no nōto o shashin de okutte kudasai. Ashita no tesuto no mae ni benkyō shitai desu. Yoroshiku onegaishimasu.',
    modelEnglish:
      'Hi Ren. Excuse me, but please send a photo of yesterday’s Japanese notes. I want to study before tomorrow’s test. Thank you in advance.',
  },
  {
    id: 'wr-n5-thanks',
    track: 'N5',
    kind: 'message',
    stage: 3,
    stageLabel: 'Practical Communication',
    audience: 'Your friend Hana',
    title: 'Short Thank-You Message',
    japaneseTitle: 'ありがとうのメッセージ',
    learningObjective: 'Thank someone in past polite style, share a positive impression with 〜かったです, and suggest meeting again.',
    instructions: 'Write 3–4 short sentences thanking a friend for a meal, gift, or study help you received yesterday.',
    scenario:
      'Hana cooked curry for you and lent you a Japanese book yesterday. Send a warm thank-you message mentioning both and suggesting eating together again.',
    targetPatterns: ['ありがとうございました', '〜かったです', 'また〜ましょう'],
    usefulVocabulary: [
      { japanese: 'おいしかった', reading: 'おいしかった', english: 'was delicious' },
      { japanese: '貸してくれて', reading: 'かしてくれて', english: 'for lending me' },
      { japanese: 'うれしかった', reading: 'うれしかった', english: 'was happy' },
      { japanese: 'また', reading: 'また', english: 'again' },
    ],
    expressionNotes: [
      { expression: 'ありがとうございました', reading: 'ありがとうございました', level: 'Core N5', note: 'Past polite thank-you for something already finished.' },
      { expression: 'おいしかったです', reading: 'おいしかったです', level: 'Core N5', note: 'Past polite form of an i-adjective.' },
      { expression: '貸してくれて', reading: 'かしてくれて', level: 'Beginner Extension', note: '〜てくれて thanks a friend for doing a favor for you.' },
    ],
    requiredKeywords: ['ありがとう', 'かったです'],
    checklist: [
      'Use past polite ありがとうございました for something already done',
      'Share one past feeling or impression using 〜かったです',
      'Close warmly with また〜ましょう',
    ],
    modelJapanese:
      'はなさん、昨日はありがとうございました。はなさんのカレーはとてもおいしかったです。日本語の本も貸してくれて、うれしかったです。また一緒に食べましょう。',
    modelFurigana:
      'はなさん、きのうは ありがとう ございました。はなさんの かれーは とても おいしかったです。にほんごの ほんも かしてくれて、うれしかったです。また いっしょに たべましょう。',
    modelRomaji:
      'Hana-san, kinō wa arigatō gozaimashita. Hana-san no karē wa totemo oishikatta desu. Nihongo no hon mo kashite kurete, ureshikatta desu. Mata issho ni tabemashō.',
    modelEnglish:
      'Hana, thank you for yesterday. Your curry was very delicious. I was also happy that you lent me a Japanese book. Let’s eat together again.',
  },
  {
    id: 'wr-n5-diary-1',
    track: 'N5',
    kind: 'diary',
    stage: 4,
    stageLabel: 'Short Composition',
    audience: 'Personal Japanese diary',
    title: 'Weekend Outing Diary Entry',
    japaneseTitle: 'しゅうまつの日記',
    learningObjective: 'Practice past-tense polite verbs (〜ました), action location marker で, and closing impressions.',
    instructions: 'Write 3–4 short sentences in past polite style describing where you went, what you did, and how it felt.',
    scenario:
      'Write a 3–4 sentence diary entry about where you went last weekend, what you did there, and how it felt.',
    targetPatterns: ['〜へ行きました', '〜で〜をしました', 'とても楽しかったです'],
    usefulVocabulary: [
      { japanese: '土曜日', reading: 'どようび', english: 'Saturday' },
      { japanese: '公園', reading: 'こうえん', english: 'park' },
      { japanese: '友達と', reading: 'ともだちと', english: 'with a friend' },
      { japanese: '楽しかった', reading: 'たのしかった', english: 'was fun' },
    ],
    expressionNotes: [
      { expression: '〜へ行きました', reading: 'へいきました', level: 'Core N5', note: 'Particle へ marks destination with motion verbs.' },
      { expression: '撮って', reading: 'とって', level: 'Core N5', note: 'Verb て-form links sequential actions.' },
      { expression: 'よくて', reading: 'よくて', level: 'Core N5', note: 'Irregular て-form of the i-adjective いい (good).' },
    ],
    requiredKeywords: ['ました', 'で'],
    checklist: [
      'Use past polite tense (〜ました)',
      'Mark the location of your action with で',
      'Close with an adjective describing the day (たのしかったです / おいしかったです)',
    ],
    modelJapanese:
      '土曜日に友達とさくら公園へ行きました。公園で写真を撮って、お弁当を食べました。天気もよくて、とても楽しかったです。',
    modelFurigana:
      'どようびに ともだちと さくらこうえんへ いきました。こうえんで しゃしんを とって、おべんとうを たべました。てんきも よくて、とても たのしかったです。',
    modelRomaji:
      'Doyōbi ni tomodachi to Sakura Kōen e ikimashita. Kōen de shashin o totte, obentō o tabemashita. Tenki mo yokute, totemo tanoshikatta desu.',
    modelEnglish:
      'On Saturday I went to Sakura Park with a friend. We took photos and ate bento at the park. The weather was nice too, and it was very fun.',
  },
  {
    id: 'wr-n5-plan',
    track: 'N5',
    kind: 'paragraph',
    stage: 4,
    stageLabel: 'Short Composition',
    audience: 'Class journal or friend',
    title: 'My Next Weekend Plan',
    japaneseTitle: '今度の週末の予定',
    learningObjective: 'Connect 3–4 sentences about future plans using 〜たいです, 〜て chaining, time/place particles, and a reason with 〜から.',
    instructions: 'Write 3–4 sentences describing where you want to go next weekend, what you want to do, and one Sunday plan with a simple reason.',
    scenario:
      'Share your plans for the upcoming weekend: Saturday’s trip and activities, plus what you will do on Sunday and why.',
    targetPatterns: ['〜たいです', '〜て、〜', '〜から (reason)'],
    usefulVocabulary: [
      { japanese: '今度の週末', reading: 'こんどのしゅうまつ', english: 'this coming weekend' },
      { japanese: '出発します', reading: 'しゅっぱつします', english: 'depart / leave' },
      { japanese: 'お寺', reading: 'おてら', english: 'temple' },
      { japanese: 'ゆっくり', reading: 'ゆっくり', english: 'slowly / relaxingly' },
    ],
    expressionNotes: [
      { expression: '〜たいです', reading: 'たいです', level: 'Core N5', note: 'Verb stem + たいです expresses what you want to do.' },
      { expression: '見て', reading: 'みて', level: 'Core N5', note: 'Links two planned activities smoothly in one sentence.' },
      { expression: '〜ありますから', reading: 'ありますから', level: 'Core N5', note: 'Gives a clear reason ("because there is...").' },
    ],
    requiredKeywords: ['たいです', 'から'],
    checklist: [
      'State at least two things you want to do using 〜たいです',
      'Include a time or transport marker (に / で)',
      'Connect two actions with て-form and give one reason with 〜から',
    ],
    modelJapanese:
      '今度の週末は京都へ行きたいです。土曜日の朝に電車で出発します。お寺を見て、おいしいお茶を飲みたいです。来週テストがありますから、日曜日は家でゆっくり勉強します。',
    modelFurigana:
      'こんどの しゅうまつは きょうとへ いきたいです。どようびの あさに でんしゃで しゅっぱつします。おてらを みて、おいしい おちゃを のみたいです。らいしゅう てすとが ありますから、にちようびは いえで ゆっくり べんきょうします。',
    modelRomaji:
      'Kondo no shūmatsu wa Kyōto e ikitai desu. Doyōbi no asa ni densha de shuppatsu shimasu. Otera o mite, oishii ocha o nomitai desu. Raishū tesuto ga arimasu kara, nichiyōbi wa ie de yukkuri benkyō shimasu.',
    modelEnglish:
      'This coming weekend I want to go to Kyoto. I will leave by train on Saturday morning. I want to see temples and drink delicious tea. Because there is a test next week, I will study quietly at home on Sunday.',
  },
  {
    id: 'wr-n4-msg-1',
    track: 'N4',
    kind: 'message',
    stage: 1,
    stageLabel: 'Functional Messages',
    audience: 'Friend you are meeting',
    title: 'Rescheduling a Dinner Meetup',
    japaneseTitle: '予定変更のメッセージ',
    learningObjective:
      'Apologize briefly and reschedule a meetup politely using 〜そうなので, 〜てもいいですか, and a follow-up with 〜たら.',
    instructions:
      'Write 3 short sentences apologizing for the change, explaining the reason with 〜ので (or 〜から), asking permission to move the time, and promising to message when you leave or arrive.',
    scenario:
      'Message Ren to politely ask if you can move tonight’s meetup from 6:00 PM to 7:00 PM because work ran late.',
    targetPatterns: ['〜ので (reason)', '〜てもいいですか (permission)', 'すみません'],
    usefulVocabulary: [
      { japanese: '仕事', reading: 'しごと', english: 'work' },
      { japanese: '長引く', reading: 'ながびく', english: 'drag on / run late' },
      { japanese: '変える', reading: 'かえる', english: 'change' },
      { japanese: '連絡する', reading: 'れんらくする', english: 'contact / message' },
    ],
    expressionNotes: [
      {
        expression: '〜そうなので',
        reading: 'そうなので',
        level: 'Beyond N5',
        note: 'Combines appearance 〜そう ("looks like it will...") with polite reason 〜ので.',
      },
      {
        expression: '〜てもいいですか',
        reading: 'てもいいですか',
        level: 'Core N5',
        note: 'Politely asks permission to adjust the agreed meeting time.',
      },
      {
        expression: '〜着いたら',
        reading: 'ついたら',
        level: 'Beyond N5',
        note: 'Time conditional meaning "once I arrive at the station."',
      },
    ],
    requiredKeywords: ['ので', 'いいですか'],
    checklist: [
      'Apologize briefly for the sudden change',
      'Explain the reason naturally with 〜ので or 〜から',
      'Ask permission politely with 〜てもいいですか',
    ],
    modelJapanese:
      'れんさん、すみません。今日の仕事が少し長引きそうなので、会う時間を七時に変えてもいいですか。駅に着いたら連絡します。',
    modelFurigana:
      'れんさん、すみません。きょうの しごとが すこし ながびきそうなので、あう じかんを しちじに かえても いいですか。えきに ついたら れんらくします。',
    modelRomaji:
      'Ren-san, sumimasen. Kyō no shigoto ga sukoshi nagabikisō na node, au jikan o shichiji ni kaete mo ii desu ka. Eki ni tsuitara renraku shimasu.',
    modelEnglish:
      'Ren, I’m sorry. Since work looks like it will run a bit late today, may we move our meeting time to seven? I’ll message you when I reach the station.',
  },
  ...N4_WRITING_STAGE_1,
  {
    id: 'wr-n4-para-1',
    track: 'N4',
    kind: 'paragraph',
    stage: 2,
    stageLabel: 'Connected Paragraphs',
    audience: 'Class journal or friend',
    title: 'My Favorite Season in Japan',
    japaneseTitle: '好きな季節についての段落',
    learningObjective:
      'Describe a favorite season using 〜になると for seasonal change, 〜ことがあります for life experience (paired cleanly with non-specific time), and 〜と思います for a personal conclusion.',
    instructions:
      'Write 4 connected sentences naming your favorite season, describing what changes when it arrives, sharing a relevant travel experience, and ending with your opinion.',
    scenario:
      'Write a short paragraph explaining which season you enjoy most, giving at least one conditional or experience example.',
    targetPatterns: ['〜になると', '〜ことがあります', '〜と思います'],
    usefulVocabulary: [
      { japanese: '季節', reading: 'きせつ', english: 'season' },
      { japanese: '涼しい', reading: 'すずしい', english: 'cool (weather)' },
      { japanese: 'もみじ', reading: 'もみじ', english: 'autumn leaves / maple' },
      { japanese: '景色', reading: 'けしき', english: 'scenery / view' },
    ],
    expressionNotes: [
      {
        expression: '〜になると',
        reading: 'になると',
        level: 'Beyond N5',
        note: 'Natural conditional for recurring seasonal changes ("when October comes...").',
      },
      {
        expression: '〜たことがあります',
        reading: 'たことがあります',
        level: 'Beyond N5',
        note: 'Expresses general life experience ("I have been several times"); avoid pairing directly with a single specific past time like 去年.',
      },
      {
        expression: '〜のに (purpose)',
        reading: 'のに',
        level: 'Beyond N5',
        note: 'Verb dictionary form + のに means "for doing ~" ("the best season for walking").',
      },
    ],
    requiredKeywords: ['と', '思います'],
    checklist: [
      'Name your favorite season clearly',
      'Use a natural seasonal conditional (〜になると)',
      'Conclude with a personal impression (〜と思います)',
    ],
    modelJapanese:
      '私が一番好きな季節は秋です。十月になると、涼しくなって山の木がきれいに赤くなります。何度か京都へ行ったことがありますが、去年見たもみじの景色が最高でした。散歩するのに一番いい季節だと思います。',
    modelFurigana:
      'わたしが いちばん すきな きせつは あきです。じゅうがつに なると、すずしく なって やまの きが きれいに あかく なります。なんどか きょうとへ いった ことが ありますが、きょねん みた もみじの けしきが さいこうでした。さんぽ するのに いちばん いい きせつだと おもいます。',
    modelRomaji:
      'Watashi ga ichiban suki na kisetsu wa aki desu. Jūgatsu ni naru to, suzushiku natte yama no ki ga kirei ni akaku narimasu. Nandoka Kyōto e itta koto ga arimasu ga, kyonen mita momiji no keshiki ga saikō deshita. Sanpo suru no ni ichiban ii kisetsu da to omoimasu.',
    modelEnglish:
      'My favorite season is autumn. When October comes, it gets cool and the mountain trees turn a beautiful red. I have been to Kyoto several times, and the autumn leaves scenery I saw last year was wonderful. I think it is the best season for walking.',
  },
  ...N4_WRITING_STAGE_2,
  ...N4_WRITING_STAGE_3,
  ...N4_WRITING_STAGE_4,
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
