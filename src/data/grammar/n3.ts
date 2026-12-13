import type { GrammarEntry } from '../../types/curriculum';

export const N3_GRAMMAR: GrammarEntry[] = [
  {
    id: 'gram-n3-wakeda-hazuda',
    track: 'N3',
    pattern: '〜わけだ / 〜わけではない / 〜はずだ',
    meaning: 'Logical conclusion / It does not mean that ~ / Should certainly be ~',
    formation: '[Plain Clause] + わけだ · わけではない · はずだ',
    explanation:
      'N3 reasoning patterns distinguish nuance cleanly: わけだ states a natural conclusion from facts; わけではない softens a claim ("not necessarily"); はずだ expresses strong expectation backed by evidence.',
    examples: [
      { japanese: '毎日練習したのだから、上手になるわけだ。', romaji: 'Mainichi renshū shita no da kara, jōzu ni naru wake da.', english: 'Since you practiced every day, no wonder you improved.' },
      { japanese: '甘い物が嫌いなわけではないが、今は控えたい。', romaji: 'Amai mono ga kirai na wake de wa nai ga, ima wa hikaetai.', english: 'It is not that I dislike sweets, but I want to cut back right now.' },
    ],
    commonMistakes: [
      'Using はずだ for personal promises or pure guesses with zero evidence (use だろう / かもしれません instead).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n3-wake-1',
        prompt: 'Express nuanced partial negation: "It’s not that I can’t read Kanji, it just takes time."',
        japaneseCue: '漢字が読めない [ ？ ] が、少し時間がかかります。',
        options: [
          { id: 'a', label: 'わけではない', sublabel: 'not necessarily / not that...' },
          { id: 'b', label: 'はずだ', sublabel: 'strong expectation' },
          { id: 'c', label: 'おかげだ', sublabel: 'thanks to' },
          { id: 'd', label: 'ばかりだ', sublabel: 'only worsening' },
        ],
        correctOptionId: 'a',
        explanation: '〜わけではない clarifies that an extreme assumption is not strictly true.',
      },
    ],
  },
  {
    id: 'gram-n3-youninaru-kotonisuru',
    track: 'N3',
    pattern: '〜ようになる / 〜ことにする',
    meaning: 'Gradual change in ability/habit vs. Deliberate personal decision',
    formation: '[Verb dict./nai-form] + ようになる (natural shift)  |  + ことにする (decided to)',
    explanation:
      'Use ようになる when a capability or state develops organically over time (話せるようになった = came to be able to speak). Use ことにする when you consciously decide to adopt a rule or action.',
    examples: [
      { japanese: '少しずつニュースが聞き取れるようになった。', romaji: 'Sukoshi zutsu nyūsu ga kikitoreru yō ni natta.', english: 'Little by little, I became able to catch the news.' },
      { japanese: '健康のために、毎朝三十分歩くことにした。', romaji: 'Kenkō no tame ni, maiasa sanjuppun aruku koto ni shita.', english: 'For my health, I decided to walk thirty minutes every morning.' },
    ],
    commonMistakes: [
      'Using ようになる for a sudden conscious decision instead of ことにする.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n3-you-1',
        prompt: 'Choose the right expression for a gradual new ability:',
        japaneseCue: '半年勉強して、日本語で日記が書ける [ ？ ]。',
        options: [
          { id: 'a', label: 'ようになった', sublabel: 'gradual change in ability' },
          { id: 'b', label: 'ことにした', sublabel: 'personal decision' },
          { id: 'c', label: 'べきだった', sublabel: 'regret / ought to have' },
          { id: 'd', label: 'せいだ', sublabel: 'negative cause' },
        ],
        correctOptionId: 'a',
        explanation: 'Potential verb + ようになった expresses coming to be able to do something.',
      },
    ],
  },
  {
    id: 'gram-n3-okagede-seide',
    track: 'N3',
    pattern: '〜おかげで / 〜せいで',
    meaning: 'Thanks to ~ (positive) vs. Because of ~ (negative blame)',
    formation: '[Plain Clause / Noun の] + おかげで (positive outcome) · せいで (negative outcome)',
    explanation:
      'Both mean "because of", yet carry opposite emotional polarity. Mixing them reverses gratitude into blame!',
    examples: [
      { japanese: 'みんなの協力のおかげで、イベントが成功した。', romaji: 'Minna no kyōryoku no okage de, ibento ga seikō shita.', english: 'Thanks to everyone’s cooperation, the event succeeded.' },
      { japanese: '大雨のせいで、新幹線が遅れてしまった。', romaji: 'Ōame no sei de, shinkansen ga okurete shimatta.', english: 'Because of the heavy rain, the Shinkansen was unfortunately delayed.' },
    ],
    commonMistakes: [
      'Using おかげで for bad outcomes (unless speaking sarcastically) or せいで for someone’s kind help.',
    ],
    practiceQuestions: [
      {
        id: 'gp-n3-oka-1',
        prompt: 'Complete the negative cause sentence: "Because I stayed up late, I couldn’t concentrate."',
        japaneseCue: '夜遅くまで起きていた [ ？ ]、授業に集中できなかった。',
        options: [
          { id: 'a', label: 'せいで', sublabel: 'negative cause / blame' },
          { id: 'b', label: 'おかげで', sublabel: 'positive gratitude' },
          { id: 'c', label: 'うちに', sublabel: 'while' },
          { id: 'd', label: 'にとって', sublabel: 'for / from viewpoint of' },
        ],
        correctOptionId: 'a',
        explanation: 'Not being able to concentrate is a negative outcome, matching せいで.',
      },
    ],
  },
  {
    id: 'gram-n3-nimokakawarazu',
    track: 'N3',
    pattern: '〜にもかかわらず / 〜一方で',
    meaning: 'In spite of ~ / On the other hand ~',
    formation: '[Plain Clause / Noun] + にもかかわらず  |  [Plain Clause] + 一方で',
    explanation:
      'High-frequency N3 discourse connectors used in news articles, essays, and balanced workplace discussions to contrast unexpected outcomes or competing aspects.',
    examples: [
      { japanese: '雨にもかかわらず、多くの人が祭りに参加した。', romaji: 'Ame ni mo kakawarazu, ōku no hito ga matsuri ni sanka shita.', english: 'In spite of the rain, many people took part in the festival.' },
      { japanese: 'リモートワークは便利な一方で、雑談が減るという意見もある。', romaji: 'Rimōto wāku wa benri na ippō de, zatsudan ga heru to iu iken mo aru.', english: 'While remote work is convenient, on the other hand some say casual chats decrease.' },
    ],
    commonMistakes: [
      'Adding だ after a noun before にもかかわらず (write 雨にもかかわらず, not 雨だにもかかわらず).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n3-kaka-1',
        prompt: 'Connect the unexpected contrast: "Despite being busy, she wrote a detailed reply."',
        japaneseCue: '忙しい [ ？ ]、彼女は丁寧に返事を書いてくれた。',
        options: [
          { id: 'a', label: 'にもかかわらず', sublabel: 'in spite of / despite' },
          { id: 'b', label: 'おかげで', sublabel: 'thanks to' },
          { id: 'c', label: 'に対して', sublabel: 'toward / in contrast to' },
          { id: 'd', label: 'ように', sublabel: 'in order to' },
        ],
        correctOptionId: 'a',
        explanation: 'にもかかわらず connects a condition with a surprising contrasting result.',
      },
    ],
  },
  {
    id: 'gram-n3-nitotte-nitaishite',
    track: 'N3',
    pattern: '〜にとって / 〜に対して / 〜について',
    meaning: 'For (standpoint) / Toward or in contrast to / Regarding',
    formation: '[Noun] + にとって · に対して · について',
    explanation:
      'These three compound particles are a staple of N3 reading and grammar sections: にとって frames an evaluation from someone’s perspective; に対して points an action/attitude at a target (or contrasts two things); について marks a topic being studied or discussed.',
    examples: [
      { japanese: '留学生にとって、住居探しは大切な課題だ。', romaji: 'Ryūgakusei ni totte, jūkyo sagashi wa taisetsu na kadai da.', english: 'For international students, finding housing is an important task.' },
      { japanese: 'お客様の質問に対して、分かりやすく答える。', romaji: 'Okyakusama no shitsumon ni taishite, wakariyasuku kotaeru.', english: 'We answer customer questions clearly.' },
    ],
    commonMistakes: [
      'Confusing について ("about a topic") with にとって ("from the standpoint of someone").',
    ],
    practiceQuestions: [
      {
        id: 'gp-n3-totte-1',
        prompt: 'Frame the perspective: "For me, this café is the most relaxing place."',
        japaneseCue: '私 [ ？ ]、このカフェは一番落ち着く場所だ。',
        options: [
          { id: 'a', label: 'にとって', sublabel: 'from the standpoint of' },
          { id: 'b', label: 'について', sublabel: 'about / regarding' },
          { id: 'c', label: 'によって', sublabel: 'by means of / depending on' },
          { id: 'd', label: 'にかけて', sublabel: 'spanning over' },
        ],
        correctOptionId: 'a',
        explanation: 'にとって introduces the person evaluating the statement that follows.',
      },
    ],
  },
  {
    id: 'gram-n3-rashii-youda-bekida',
    track: 'N3',
    pattern: '〜らしい / 〜ようだ / 〜べきだ',
    meaning: 'Apparently (hearsay) / Seems like (sensory) / Ought to (duty)',
    formation: '[Plain Clause] + らしい (heard) · ようだ (direct observation) · [Dict. Verb] + べきだ (should)',
    explanation:
      'らしい reports second-hand information or prototypical traits; ようだ expresses your own inference from direct clues; べきだ states a moral or practical obligation (する → すべきだ).',
    examples: [
      { japanese: '天気予報によると、明日は雪が降るらしい。', romaji: 'Tenki yohō ni yoru to, ashita wa yuki ga furu rashii.', english: 'According to the weather forecast, it will apparently snow tomorrow.' },
      { japanese: '誤解を防ぐために、早めに確認すべきだ。', romaji: 'Gokai o fusegu tame ni, hayame ni kakunin subeki da.', english: 'To prevent misunderstandings, we ought to confirm early.' },
    ],
    commonMistakes: [
      'Using べきだ casually when offering mild friendly advice (use 〜た方がいい for gentle advice).',
    ],
    practiceQuestions: [
      {
        id: 'gp-n3-beki-1',
        prompt: 'Express principled duty: "One should keep promises."',
        japaneseCue: '一度した約束は、最後まで守る [ ？ ]。',
        options: [
          { id: 'a', label: 'べきだ', sublabel: 'ought to / moral duty' },
          { id: 'b', label: 'らしい', sublabel: 'hearsay' },
          { id: 'c', label: 'せいだ', sublabel: 'blame' },
          { id: 'd', label: 'ところだった', sublabel: 'almost did' },
        ],
        correctOptionId: 'a',
        explanation: 'Dictionary verb + べきだ expresses what one ought to do as a principle.',
      },
    ],
  },
];
