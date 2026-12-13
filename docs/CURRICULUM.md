# KOTO — Curriculum Audit & Complete Learning Architecture (Foundation → JLPT N3)

This document records the Phase 4 curriculum audit, coverage matrix, modular data organization, reference sources, and honest scope boundaries for **KOTO — Japanese Adventure Learning**.

---

## 1. Phase 4 Curriculum Audit & Coverage Matrix

### Pre-Phase 4 Baseline vs. Phase 4 Engineered Curriculum

| Educational Area | Pre-Phase 4 Baseline | Gaps Identified in Audit | Phase 4 Implementation | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Hiragana** | 5 vowels (`あいうえお`) in Lesson 1 | Missing 41 basic chars, 25 dakuten/handakuten, 33 yōon, small `っ`, long vowels, confusing pairs, stroke tracing | Full 46 basic chars + 25 dakuten/handakuten + 33 yōon + small `っ` + long vowel patterns + 6 confusing-pair comparisons + Kana Studio charts, 4 drill modes (incl. timed recall), and stroke-order tracing | **Complete** |
| **Katakana** | 4 loanwords in Lesson 3 | Missing 46 basic chars, 25 dakuten/handakuten, 33 yōon, small `ッ`, `ー`, foreign combinations, loanwords, stroke tracing | Full 46 basic chars + 25 dakuten/handakuten + 33 yōon + small `ッ` + `ー` + 16 foreign combinations + 20 loanwords + 6 confusing-pair comparisons + Kana Studio drills & stroke tracing | **Complete** |
| **Foundation Path** | 6 short lessons | Missing pronunciation/mora, numbers/dates/time, polite expressions, introductory verbs & adjectives, everyday situations | 12 structured playable Foundation lessons across Hiragana Harbor, Katakana Market, and Foundation Village | **Complete** |
| **JLPT N5** | 2 lessons, 9 practice items, 3-item sample quiz | Missing verb conjugations, adjectives, counters, questions/existence, N5 Kanji readings, reading passages, listening comprehension, timed JLPT N5 mock | 8 structured playable N5 lessons + N5 Vocabulary, Kanji, Grammar (with formation & common mistakes), Reading, Listening, and a timed 6-section JLPT N5 Mock Assessment | **Core Complete** *(see scope note)* |
| **JLPT N4** | 2 unplayable roadmap placeholders | Zero playable N4 lessons, vocab, kanji, grammar, conditionals, giving/receiving, comparisons, reading, listening, or mock exam | 8 structured playable N4 lessons in N4 Kyoto + N4 Vocabulary, Kanji, Grammar, Reading, Listening, and a timed 6-section JLPT N4 Mock Assessment | **Core Complete** *(see scope note)* |
| **JLPT N3** | 2 unplayable roadmap placeholders | Zero playable N3 lessons, vocab, kanji, nuance/connectors/compound expressions, extended reading, natural listening, or mock exam | 8 structured playable N3 lessons in N3 Mountain Journey + N3 Vocabulary, Kanji, Grammar, Reading, Listening, and a timed 6-section JLPT N3 Mock Assessment | **Core Complete** *(see scope note)* |
| **Practical Communication** | 2 short chats, 4 pitch words, 3 audio clips, 0 writing | Missing shopping, directions, travel, university/workplace, opinions, experiences, multi-speaker dialogues, writing practice | Separate Practical Communication Studios: 9 Speaking roleplay scenarios, 12 Pitch-Accent words, 12 multi-speaker Listening dialogues, and Writing Studio (Kana/Kanji tracing, Sentence builder, Messages, Paragraphs, Diary) | **Complete** |
| **Mastery & Assessment Tracking** | XP + lesson completion counts only | No domain-level mastery tracking across Kana, Vocab, Grammar, Kanji, Reading, Listening, Speaking, Writing, or JLPT mock history | Full real-attempt `skillMastery` tracking inside existing Supabase-compatible `LearnerProgress` JSONB (`kanaMasteredIds`, 8 skill domain attempt/accuracy counters, N5/N4/N3 JLPT mock history) | **Complete** |

> **Honest Scope Transparency:** Official JLPT examinations draw from broad open-ended vocabulary (~800 N5 / ~1,500 N4 / ~3,750 N3 words) and Kanji pools (~100 N5 / ~300 N4 / ~650 N3 characters). KOTO Phase 4 delivers a **genuinely playable, high-yield core syllabus** covering all required Kana systems (100% complete), all 12 Foundation modules, 24 progressive N5/N4/N3 adventure lessons, structured vocabulary/kanji/grammar/reading/listening/writing libraries, and timed multi-section JLPT N5/N4/N3 mock practice sets. It is designed as a structured core mastery foundation and mock practice suite—not a claim to contain every lexical entry ever tested on official JLPT exams.

---

## 2. Reference Frameworks & Educational Quality Standards

All original explanations, dialogues, and practice items are authored against verified learning frameworks without copying commercial textbooks or third-party decks:
- **Japan Foundation — Irodori (Japanese for Life in Japan)** & **Minato** (practical everyday Can-Do communication topics)
- **Official JLPT Can-Do & Examination Specifications** (N5, N4, N3 section formats: Vocabulary, Kanji Reading, Grammar Selection, `★` Sentence Ordering, Reading Comprehension, Listening Comprehension)
- **NHK WORLD-JAPAN Easy Japanese** (clear Foundation pronunciation, mora rhythm, and everyday etiquette)
- **KanjiVG stroke-order conventions** (standard Japanese stroke counts and top-to-bottom / left-to-right directional sequences for Kana and Kanji tracing guidance)

---

## 3. Modular Content Architecture (`src/data/`)

```text
src/data/
├── kana/
│   ├── hiragana.ts        # 46 basic + 25 dakuten/handakuten + 33 yōon + っ + long vowels
│   ├── katakana.ts        # 46 basic + 25 dakuten/handakuten + 33 yōon + ッ + ー + 16 foreign combos + 20 loanwords
│   └── kanaExercises.ts   # Confusing-pair comparisons & deterministic drill generators
├── vocabulary/
│   ├── foundation.ts      # High-frequency Foundation vocabulary
│   ├── n5.ts              # Essential JLPT N5 vocabulary
│   ├── n4.ts              # Progressive JLPT N4 vocabulary
│   ├── n3.ts              # Intermediate JLPT N3 vocabulary
│   └── index.ts
├── grammar/
│   ├── foundation.ts      # Formation, explanation, examples, common mistakes, practice
│   ├── n5.ts              # Particles, verbs, adjectives, counters, questions
│   ├── n4.ts              # Te-form, plain form, conditionals, giving/receiving, extensions
│   ├── n3.ts              # Nuance, connectors, compound expressions, conjecture
│   └── index.ts
├── kanji/
│   ├── n5.ts              # Core N5 Kanji (strokes, guides, on/kun readings, compounds)
│   ├── n4.ts              # Core N4 Kanji
│   ├── n3.ts              # Core N3 Kanji
│   └── index.ts
├── reading/index.ts       # Graded passages (Foundation → N3) with glossaries & questions
├── listening/index.ts     # Multi-speaker dialogues & everyday clips (Foundation → N3)
├── speaking/index.ts      # 9 practical communication scenarios + 12 pitch-accent words
├── writing/index.ts       # Short messages, paragraph & diary writing prompts
├── jlpt/mockExams.ts      # Timed multi-section JLPT N5, N4, and N3 mock assessments
└── curriculum/
    ├── foundation/index.ts # 12 playable Foundation lessons
    ├── n5/index.ts         # 8 playable JLPT N5 lessons
    ├── n4/index.ts         # 8 playable JLPT N4 lessons
    └── n3/index.ts         # 8 playable JLPT N3 lessons
```

---

## 4. Structured 36-Lesson Adventure Path (6 Regions)

1. **Hiragana Harbor (`Foundation` · 4 lessons):** Hiragana Mastery → Basic Greetings → Pronunciation & Mora → Numbers, Dates & Time
2. **Katakana Market (`Foundation` · 4 lessons):** Katakana Mastery → Self-Introduction → Polite Expressions → Everyday Conversations
3. **Foundation Village (`Foundation` · 4 lessons):** Essential Vocabulary → Basic Sentence Structure → Basic Particles → Introductory Verbs & Adjectives
4. **N5 Sakura District (`N5` · 8 lessons):** N5 Core Particles → N5 Sentence Construction → Verb Groups & Conjugations → Adjectives Mastery → Counters & Time → Questions & Existence → N5 Kanji Foundations → N5 Reading & Listening
5. **N4 Kyoto (`N4` · 8 lessons):** Te-Form Requests & Permissions → Wishes, Plans & Intentions → Plain Form & Quotations → Potential, Passive & Causative → Conditionals (`たら/ば/と/なら`) → Giving & Receiving → Comparisons, Advice & Keigo Intro → N4 Kanji, Reading & Dialogues
6. **N3 Mountain Journey (`N3` · 8 lessons):** Reasoning & Nuance (`わけだ/はずだ`) → Change, Habits & Effort (`ようになる/ことにする`) → Advanced Connectors (`にもかかわらず/おかげで/せいで`) → Compound Expressions (`にとって/に対して/うちに`) → Conjecture & Expectation (`らしい/ようだ/べきだ`) → N3 Kanji & Context Vocabulary → N3 Extended Reading Analysis → N3 Natural Listening & Implicit Meaning

---

## 5. Distinction of Learning Modes

KOTO separates five distinct study modes so learners always know what kind of skill they are building:
1. **New Learning** — Short, story-driven adventure lessons on the Learning Journey map (`intro` → `examples` → `interactive practice` → `quick check`).
2. **Guided Practice** — Kana Learning Studio (interactive charts, confusing-pair analysis, stroke tracing) and Practice Studio reference drawers (Vocabulary, Grammar, Kanji).
3. **Independent Practice** — Level-filtered Practice Studio drills, Timed Kana Recall, Reading comprehension passages, and Practical Communication (Speaking, Listening, Writing).
4. **Spaced Revision** — Review Sanctuary deck populated from completed lessons.
5. **JLPT Examination Practice** — Dedicated timed N5, N4, and N3 Mock Assessments housed separately inside Profile so everyday learning stays encouraging and exam-free.
