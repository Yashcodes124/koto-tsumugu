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

---

## 6. Phase 5A — N5 Curriculum Expansion & Educational Quality

**Phase 5A** focuses on educational depth and practical coverage for the JLPT N5 tier while strictly preserving all legacy IDs, learner progress, Supabase schemas, and FSRS review schedules. Content is authored against Japan Foundation *Irodori* & *Minato*, *NHK WORLD-JAPAN Easy Japanese*, and official JLPT N5 sample formats without copying commercial textbooks or external decks.

### Previous vs. New N5 Content Counts

| Educational Domain | Previous Count | New Phase 5A Count | Total Across Foundation → N3 |
| :--- | :---: | :---: | :---: |
| **N5 Vocabulary Bank (`src/data/vocabulary/n5.ts`)** | 18 | **124** (+106) | **176** (Foundation 20, N5 124, N4 16, N3 16) |
| **N5 Grammar Patterns (`src/data/grammar/n5.ts`)** | 6 | **20** (+14) | **37** (Foundation 5, N5 20, N4 6, N3 6) |
| **N5 Grammar Practice Questions** | 6 | **40** (+34) | **57** |
| **Practice Studio — N5 Vocabulary Drills** | 0 *(bug fixed)* | **124** | **176** |
| **Practice Studio — N5 Sentence Construction** | 2 | **7** (+5) | **12** |
| **N5 Learning Journey Exercises (`curriculum/n5`)** | 16 | **21** (+5) | 36 playable lessons total (8 N5) |

> **Audit Fix:** Discovered and fixed a truncation slice (`ALL_VOCABULARY.slice(0, 20)`) in `src/data/practiceData.ts` that previously hid all N5, N4, and N3 vocabulary items from Practice Studio drills, and added unique-meaning distractor selection plus a Study Bank search/topic filter in `PracticeView.tsx`.

### Covered N5-Oriented Categories

- **Vocabulary (12 thematic groups):** Greetings & Introductions, Family & People, Numbers/Dates & Time, Food & Drinks, Places & Transportation, College & School, Everyday Activities & Hobbies, Common Verbs, Adjectives (`い`/`な`), Shopping & Daily Necessities, Weather & Seasons, and Question Words & Expressions.
- **Grammar (20 core patterns):** Action vs. static location (`で` vs `に`), existence (`あります`/`います`), object/direction/accompaniment/addition (`を・へ・と・も`), range & duration (`〜から 〜まで`), non-exhaustive listing (`や・など`), polite verb tenses (`ます/ません/ました/ませんでした`), invitations & offers (`ましょう/ませんか/ましょうか`), polite requests & negative requests (`てください`, `ないでください`), ongoing state (`ています`), desire (`たいです` & `がほしい`), noun past/negative (`じゃありません/でした`), adjective conjugations & linking (`くて/で`), question words (`いくら/どの/どれ`), spatial positions (`上・下・中・前・後ろ・隣`), essential counters (`人・枚・本・つ・時間`), preferences & ability (`が好き・嫌い・上手・下手`), sentence connectors (`て-sequence`, reason `から`, contrast `が`), and comparisons & negative frequency adverbs (`より・一番・あまり〜ません`).

### Classification & Scope Transparency Notes

- **N5-Oriented Framing:** Because official JLPT administrators do not publish exhaustive official N5 vocabulary lists, all Phase 5A entries are classified as **N5-oriented / commonly associated with beginner N5 study**, not an official JLPT inventory.
- **Honest Completeness Note:** Expanding from 18 to 124 N5-oriented words is a focused **Phase 5A batch**—broad beginner N5 proficiency typically involves ~700–800 lexical items. Further batches will continue expanding N5, N4, and N3 depth.
- **Pedagogical & Boundary Notes:**
  - N5 vocabulary verbs are presented in polite `-masu` form (`来ます`, `書きます`, `待ちます`) so beginners can speak politely immediately, while dictionary/te/nai stems are explicitly taught in grammar patterns (`ないでください`, `てください`) and N4 transitions.
  - Boundary items such as `携帯電話` (mobile phone), `ので` vs `から` (subtle reason), and `〜より〜のほうが` appear in beginner curricula across both late N5 and early N4; KOTO introduces high-utility polite survival usages in N5 while reserving multi-clause nuances and conditionals for N4 Kyoto.

---

## 7. Phase 5B — N5 Kanji, Reading, Listening & Writing Expansion

**Phase 5B** completes the beginner N5 core across the remaining four domains—**Kanji, Reading, Listening, and Writing**—while preserving all Phase 5A gains, legacy IDs, learner progress, Supabase schemas, and `ts-fsrs` review schedules.

### Before vs. After Phase 5B Counts

| Educational Domain | Phase 5A Baseline | Phase 5B Count | Total Across Foundation → N3 |
| :--- | :---: | :---: | :---: |
| **N5 Kanji (`src/data/kanji/n5.ts`)** | 30 (6 units) | **80** (+50 · 16 units) | **140** (N5 80, N4 30, N3 30) |
| **N5 Reading Passages (`src/data/reading/index.ts`)** | 1 (2 questions) | **8** (+7 passages · 24 questions) | **11** (Foundation 1, N5 8, N4 1, N3 1) |
| **N5 Listening Dialogues (`src/data/listening/index.ts`)** | 3 | **10** (+7 dialogues) | **19** (Foundation 3, N5 10, N4 3, N3 3) |
| **N5 Writing Prompts (`src/data/writing/index.ts`)** | 1 | **6** (+5 prompts) | **11** (Foundation 1, N5 6, N4 2, N3 2) |

### Key Studio Enhancements & Transparency Notes

- **Kanji Center & Tracing (`KanjiStrokeAnimator.tsx`, `strokePaths.ts`):** All 80 N5 Kanji include meanings, On'yomi/Kunyomi, radicals, components, stroke steps, compounds, furigana/romaji/English example sentences, and FSRS Review Catalog entries (`kanji:<id>`). Characters with curated KanjiVG (`CC BY-SA 3.0`) paths render vector stroke playback; remaining characters clearly display the **Guided Sequence** instructional fallback without inventing vector geometry.
- **Reading Comprehension (`PracticeView.tsx`):** Added **Study Mode** (helpers & glossary open) vs **Challenge Mode** (native text, hidden glossary unless toggled), toggleable Kana/Furigana reading guide, and English + Romaji support across all 8 N5 themes (weekend park trip, university day, morning routine, market shopping, trains & buses, family introduction, weather/seasons, and weekend invitation message).
- **Listening Lab (`SpeakingView.tsx`):** Added 7 N5 situational dialogues (ordering food, shopping, family photos, campus commute, clinic booking, weekend weather/plans, phone call), clip quick-selector pills, Normal / Slow / Replay playback controls, transcript toggle, and an explicit notice that audio uses the browser's `ja-JP` Web Speech synthesizer rather than native studio recordings.
- **Guided Writing Studio (`PracticeView.tsx`):** Added 5 N5 prompts (self-introduction, daily routine, family description, neighborhood spot, weekend invitation), clickable useful-vocabulary chips, Japanese punctuation quick-insert buttons, interactive self-check items, and an explicit notice that live keyword cues are structural self-practice indicators rather than automated AI grammar grading.

---

## 8. Phase 5C — N5 Kanji Coverage Audit & Completion

**Phase 5C** audited the 80-character N5 Kanji bank against the pre-2010 JLPT Level 4 103-character baseline, Genki I (Lessons 3–12), MEXT Kyōiku Grade 1, and KOTO's N5 corpus, expanding **N5 Kanji** from **80 (16 units) → 105 (21 units)** and **total Kanji** from **140 → 165** across **33 units** (`N4: 30` and `N3: 30` unchanged). All 80 prior N5 IDs and 6 boundary Kanji (`駅, 店, 買, 話, 語` in N4; `社` in N3) were preserved untouched. Verified `KanjiVG` vector path count is **36** (`N5: 24, N4: 4, N3: 8`); the remaining **129** use the honest `Guided Sequence` instructional fallback. See [`docs/KANJI_CURRICULUM.md`](./KANJI_CURRICULUM.md) for the full Unit 1–21 table and audit rationale.

---

## 9. Phase 5D — N5 Reading Curriculum Audit & Completion

**Phase 5D** audited KOTO's N5 Reading Comprehension bank (`src/data/reading/index.ts`) against KOTO's N5 vocabulary (`124`), grammar (`20`), and Kanji (`105`) banks, expanding **N5 passages** from **8 → 14** (+6 new passages) and **total graded passages** from **11 → 17** (`Foundation: 1`, `N5: 14`, `N4: 1`, `N3: 1`). Foundation, N4, N3, Kanji, Listening, Writing, Supabase schemas, auth, and FSRS scheduling were left untouched.

### Key Improvements
- **Audit Fixes Across the 8 Existing N5 Passages (all IDs & 24 question IDs preserved):**
  - Completed truncated `romajiSummary` entries across all 8 passages so they match the full Japanese paragraphs sentence by sentence.
  - Corrected beverage temperature Kanji in `read-n5-routine`: `暖かいコーヒー` → `温かいコーヒー` (added `温かい` to glossary).
  - Standardized genre labels (`Everyday Information`, `Informational Passage`, `Simple Description`, `Invitation`) and expanded glossaries with explicit notes for beginner-extension patterns (`〜たり〜たり`, `〜ので`, `〜になると`, `決めておく`, `歴史`, `大学生活`, `親切`, `自分`, `美術館`, `優しい`, `練習`).
  - Upgraded recall-heavy items (`rq-n5-college-3`, `rq-n5-shopping-3`, `rq-n5-transit-3`, `rq-n5-weather-3`) to sequence, contextual-meaning, practical-interpretation, and main-idea comprehension checks.
  - Rebalanced answer-key distribution across all **42 N5 questions** from `{ a: 10, b: 9, c: 5, d: 0 }` to **`{ a: 11, b: 13, c: 8, d: 10 }`**.
- **6 New Format-Gap N5 Passages (3 comprehension questions each = 18 new questions):**
  - `read-n5-reply` (*Personal Message & Reply* — `れんさんへの返事` / Sakura’s Reply to Ren)
  - `read-n5-dialogue` (*Everyday Conversation* — `カフェの前で` / Meeting Outside the Café)
  - `read-n5-notice` (*Notice & Announcement* — `さくら図書館からのお知らせ` / Town Library Notice)
  - `read-n5-schedule` (*Schedule & Timetable* — `土曜日のバスと学校の予定` / Saturday Bus & School Event Schedule)
  - `read-n5-instructions` (*Simple Instructions* — `おいしいお茶のいれ方` / How to Make Warm Green Tea)
  - `read-n5-diary` (*Short Diary Entry* — `雨の日曜日の日記` / A Rainy Sunday Diary)
- **Reading Format Coverage:** Everyday Essay, Campus Journal, Daily Routine, Everyday Information, Informational Passage (×2), Simple Description, Invitation, Personal Message & Reply, Everyday Conversation, Notice & Announcement, Schedule & Timetable, Simple Instructions, and Short Diary Entry.
- **Practice Studio Default Fix (`src/components/views/PracticeView.tsx`):** Updated `showReadingFurigana` initial state from `false` → `true` so default **Study Mode (Helpers Open)** displays hiragana reading guides immediately on load while **Challenge Mode (Native Text)** continues to hide furigana, translation/romaji, and glossary (with `Reveal Glossary Hint`).
- **Scope Note:** Because the official JLPT does not publish definitive level-wise reading, vocabulary, or grammar lists, these 14 passages provide broad **N5-oriented** beginner reading practice rather than claiming official JLPT completeness. Useful beginner-extension forms (`〜たり〜たり`, `〜ので`, `〜ながら`, `〜ておく`, `〜になると`, `〜たら`, `〜てもいいですか`, `〜たところ`, `〜のため`, `〜ことがあります`) are retained intentionally with furigana and glossary support.

---

## 10. Phase 5E — N5 Listening Curriculum Audit & Completion

**Phase 5E** audited KOTO's N5 Listening Comprehension bank (`src/data/listening/index.ts`), `src/utils/audio.ts`, and `src/components/views/SpeakingView.tsx` against KOTO's N5 vocabulary (`124`), grammar (`20`), and Kanji (`105`) banks—expanding **N5 dialogues** from **10 → 16** (+6 new dialogues) and **total dialogues** from **19 → 25** (`Foundation: 3`, `N5: 16`, `N4: 3`, `N3: 3`). Foundation, N4, N3, Reading, Writing, Kanji, Supabase schemas, auth, and FSRS scheduling were left untouched.

### Audit Methodology & Fixes
- **Answer-key rebalancing:** Corrected severe bias across existing N5 questions (`{ a: 6, b: 4, c: 0, d: 0 }`) to an exact balanced distribution across all **16 N5 dialogues**: **`{ a: 4, b: 4, c: 4, d: 4 }`**.
- **Distractor sharpening:** Tightened plausible distractors on `ld-n5-1`, `ld-n5-2`, `ld-n5-3`, `ld-n5-4`, `ld-n5-5`, `ld-n5-6`, `ld-n5-7`, `ld-n5-8`, `ld-n5-9`, and `ld-n5-10` so questions require careful listening rather than elimination of unrelated choices.
- **Real-world expression classification (`expressionNotes`):** Retained authentic Japanese service/station phrasing and tagged every key expression across all 16 N5 dialogues as `Core N5`, `Beginner Extension`, or `Beyond N5` (including `参ります` / `お下がりください` in `ld-n5-3`, `ご注文は何になさいますか` / `かしこまりました` / `お作りするのに…よろしいですか` in `ld-n5-4`, `お待ちしています` in `ld-n5-8`, `晴れるそうです` in `ld-n5-9`, and `待っていてくれますか` / `見ながら` in `ld-n5-10`).
- **6 New Gap-Filling N5 Dialogues (all 10 original IDs `ld-n5-1`–`ld-n5-10` preserved verbatim):**
  - `ld-n5-11` (*Meeting a New Classmate* — Beginner, 2 speakers): Everyday greetings & self-introductions.
  - `ld-n5-12` (*Café Takeout Order* — Beginner, 2 speakers): Core N5 food ordering & counters without heavy keigo (bridges into `ld-n5-4`).
  - `ld-n5-13` (*Rescheduling a Study Session* — Core, 2 speakers): Invitations, polite indirect refusal (`〜はちょっと…`), and proposing an alternative time.
  - `ld-n5-14` (*Teacher’s Classroom Instructions* — Core, 1 speaker): Sequential requests, `〜ないでください`, `〜てから`, and homework deadline.
  - `ld-n5-15` (*Library Closing Announcement* — Core, 1 speaker): Beginner-friendly single-speaker public announcement (hours & return counter).
  - `ld-n5-16` (*Planning Saturday Lunch Together* — Challenge, **3 speakers**): Multi-speaker detail tracking (time, place, spice preference, budget).
- **Difficulty Progression (`Beginner: 5`, `Core: 6`, `Challenge: 5`):**
  - **Beginner (5):** `ld-n5-1`, `ld-n5-2`, `ld-n5-6`, `ld-n5-11`, `ld-n5-12`.
  - **Core (6):** `ld-n5-5`, `ld-n5-7`, `ld-n5-8`, `ld-n5-13`, `ld-n5-14`, `ld-n5-15`.
  - **Challenge (5):** `ld-n5-3`, `ld-n5-4`, `ld-n5-9`, `ld-n5-10`, `ld-n5-16`.
- **Speaker Variety:** 3 single-speaker announcements/instructions, 12 two-speaker dialogues, and 1 three-speaker group conversation.
- **Listening Lab & Audio Safeguards (`src/components/views/SpeakingView.tsx`, `src/utils/audio.ts`):**
  - Tracked answered clips per ID (`listenAnswers`) to **prevent duplicate XP awards** when switching clips.
  - Added **Challenge Mode (Listen First)** (default, hides transcript & notes until revealed or answered) vs. **Study Mode (Script & Notes)**.
  - Added progressive sorting and **Tier filter** (`All`, `Beginner`, `Core`, `Challenge`) for N5 clips, speaker-count labels, answered checkmarks, `stopJapaneseSpeech()` cancellation on clip/tab switches, and length-scaled headless fallback timeout.
  - **Transparency & Limitations:** Playback uses browser **`ja-JP` Web Speech API** synthesis rather than native studio recordings (voice naturalness and availability vary by browser/OS). Official JLPT exams do not publish definitive level-wise listening vocabulary or grammar lists; these 16 clips provide **N5-oriented** progressive listening practice rather than claiming official JLPT completeness.

---

## 11. Phase 5F — N5 Writing Curriculum Audit & Completion

**Phase 5F** audited KOTO's N5 Writing and Guided Composition bank (`src/data/writing/index.ts`), `src/types/curriculum.ts`, and `src/components/views/PracticeView.tsx` against KOTO's N5 vocabulary (`124`), grammar (`20`), and Kanji (`105`) banks—expanding **N5 writing prompts** from **6 → 12** (+6 new prompts) and **total writing prompts** from **11 → 17** (`Foundation: 1`, `N5: 12`, `N4: 2`, `N3: 2`). Foundation, N4, N3, Reading, Listening, Kanji, Supabase schemas, auth, and FSRS scheduling were left untouched.

### Audit Fixes Across the 6 Existing N5 Prompts (All IDs Preserved Verbatim)
- **`wr-n5-intro` (`paragraph` — Stage 1):** Added `audience` and `expressionNotes` labeling `〜から来ました` as `Beginner Extension` and `勉強しています` / `〜が好きです` as `Core N5`.
- **`wr-n5-routine` (`paragraph` — Stage 2):** Reclassified `kind` from `'diary'` → `'paragraph'` (describes a habitual weekday rather than a dated past-tense diary entry) and tagged `〜ごろ` as `Beginner Extension`.
- **`wr-n5-family` (`paragraph` — Stage 2):** Replaced literary continuative `優しく、` (`yasashiku`) with standard N5 い-adjective て-form **`優しくて、`** (`yasashikute`) and aligned `targetPatterns`.
- **`wr-n5-place` (`paragraph` — Stage 2):** Aligned `targetPatterns` to `い-adj〜くて / な-adj〜で` and added `expressionNotes`.
- **`wr-n5-invite` (`message` — Stage 3):** Aligned `targetPatterns` honestly with `modelJapanese` (removed unused `どうですか` / `会いましょう`) and tagged `都合がよかったら` and `返事をください` as `Beginner Extension`.
- **`wr-n5-diary-1` (`diary` — Stage 4):** Aligned `scenario` (`3–4 sentence`) with `instructions` and added `expressionNotes` (including irregular `いい → よくて`).

### 6 New Gap-Filling N5 Writing Prompts
- **`wr-n5-likes`** (*Stage 1 — Sentence Building*, `paragraph`): *My Likes, Dislikes & Favorites* (`好きなこと・苦手なこと`) — preferences, soft polite negation, and `よく`.
- **`wr-n5-reply-accept`** (*Stage 3 — Practical Communication*, `message`): *Accepting a Friend’s Invitation* (`おさそいへの返事（行く）`) — confirming time/place with `〜ましょう` and `楽しみにしています`.
- **`wr-n5-reply-decline`** (*Stage 3 — Practical Communication*, `message`): *Politely Declining & Suggesting Another Day* (`おさそいへの返事（断る）`) — gentle refusal, reason with `〜から`, alternative with `〜はどうですか`.
- **`wr-n5-request`** (*Stage 3 — Practical Communication*, `message`): *Making a Simple Polite Request* (`ていねいなおねがいメッセージ`) — `すみませんが`, `〜てください`, and `〜たいです`.
- **`wr-n5-thanks`** (*Stage 3 — Practical Communication*, `message`): *Short Thank-You Message* (`ありがとうのメッセージ`) — past polite `ありがとうございました`, `〜かったです`, and `また〜ましょう`.
- **`wr-n5-plan`** (*Stage 4 — Short Composition*, `paragraph`): *My Next Weekend Plan* (`今度の週末の予定`) — connecting future plans with `〜たいです`, `〜て` chaining, and reason `〜から`.

### Progression Stages & Format Coverage
- **By Stage (12 N5 prompts):** Stage 1 Sentence Building (**2**: `wr-n5-intro`, `wr-n5-likes`); Stage 2 Connected Sentences (**3**: `wr-n5-routine`, `wr-n5-family`, `wr-n5-place`); Stage 3 Practical Communication (**5**: `wr-n5-invite`, `wr-n5-reply-accept`, `wr-n5-reply-decline`, `wr-n5-request`, `wr-n5-thanks`); Stage 4 Short Composition (**2**: `wr-n5-diary-1`, `wr-n5-plan`).
- **By Format (12 N5 prompts):** `paragraph` (**6**), `message` (**5**), `diary` (**1**).

### Writing Studio Safeguards & Transparency Notes
- **Guided Composition UX (`src/components/views/PracticeView.tsx`):** Added `Stage:` filter pills and progressive Stage 1→4 sorting, per-prompt draft preservation (`draftsByPromptId` with `Draft` card badge and `Clear draft`), `Audience` headers, `Key Expression Notes` (`Core N5` / `Beginner Extension` / `Beyond N5`), and `completedPromptIds` duplicate-XP guard (disabled `Entry Logged (+25 XP)` button).
- **Assessment Honesty:** Live keyword cues remain deterministic substring checks labeled explicitly as *self-practice indicators, not AI grading*. Model responses remain hidden by default until the learner clicks *Compare with Model Japanese*.
- **Scope Note:** The official JLPT does not include a writing section or publish an official writing syllabus; these 12 prompts provide practical **N5-oriented** beginner writing practice rather than claiming official JLPT completeness.
- **Session Persistence Note:** Individual prompt drafts and completion checkmarks are session-scoped in React state, while XP and Writing mastery statistics persist via `recordSkillAttempt('writing', true, 25)` to `localStorage` / Supabase without schema changes.

---

## 12. Phase 5H — N5 Curriculum Corrections, House Orthography & Assessment Integrity

**Phase 5H** implemented the approved corrections from the Phase 5G cross-domain audit without modifying Supabase schemas, authentication, FSRS scheduling, existing IDs, Kanji/KanjiVG assets, or N4/N3 curriculum content.

### Updated Live Curriculum Counts (After Phase 5H)
- **N5 Vocabulary:** `124 → 125` (`ALL_VOCABULARY`: `176 → 177`; added `voc-n5-yasashii-kind` `優しい` = kind/gentle alongside preserved `voc-n5-yasashii` `易しい` = easy/simple).
- **N5 Grammar:** `20 → 24` (`ALL_GRAMMAR`: `37 → 41`; added `gram-n5-purpose-ni-iku`, `gram-n5-te-kara`, `gram-n5-mae-ni-ato-de`, `gram-n5-ni-naru`).
- **Practice Drills (`PRACTICE_QUESTIONS`):** `410 → 419` (N5 Grammar drills: `40 → 48`; N5 Vocabulary drills: `124 → 125`).
- **Unchanged Domains:** Kanji (`N5: 105`, `N4: 30`, `N3: 30`; `36` KanjiVG / `129` Guided Sequence), Reading (`N5: 14`, total `17`), Listening (`N5: 16`, total `25`), Writing (`N5: 12`, total `17`), Speaking (`9`).

### Assessment Integrity (Answer-Position Bias Fix)
- Added pure helper `orderOptionsDeterministically(options, seedKey)` (`src/utils/optionOrder.ts`) using FNV-1a 32-bit hashing + seeded Fisher-Yates shuffling keyed by stable IDs (`q.id`, `lessonId:exerciseId`, `examId:q.id`).
- Applied across all three previously index-0-biased assessment surfaces without mutating question IDs, option IDs, labels, or saved answers:
  - **N5 Grammar Practice Drills (`src/data/practiceData.ts`):** `48` questions — `[48, 0, 0, 0] → [6, 15, 16, 11]`.
  - **N5 Lesson MCQs (`src/components/lesson/LessonRunnerView.tsx`):** `17` questions — `[17, 0, 0, 0] → [3, 6, 4, 4]`.
  - **JLPT Mock Exams N5/N4/N3 (`src/components/assessment/JlptExamCenter.tsx`):** `18` questions — `[18, 0, 0, 0] → [2, 7, 4, 5]`.

### Grammar Classification Decisions (No N4 Duplication)
- **Added to `N5_GRAMMAR` (4 Core N5 entries):** `[Verb ます-stem] に 行く・来る・帰る` (`gram-n5-purpose-ni-iku`), `〜てから` (`gram-n5-te-kara`), `〜前に / 〜後で` (`gram-n5-mae-ni-ato-de`), and `〜になります / 〜くなります` (`gram-n5-ni-naru`).
- **Retained Outside `N5_GRAMMAR`:** `〜てもいいですか` stays in `N4_GRAMMAR` (`gram-n4-temoii-tewaikenai`); `〜ことができます` remains tagged as a `Beginner Extension` in notices bridged to N4 potential (`gram-n4-potential`).
- **Pragmatic Refusal Standardization:** Both `ld-n5-13` (`金曜日はちょっと…`) and `wr-n5-reply-decline` (`ちょっとむずかしいです`) are tagged `Beginner Extension` as everyday indirect Japanese refusals.

### N5 House Style & Orthography Policy
- **`ごはん` (kana preferred):** Because `飯` is outside all three Kanji banks (N5–N3), N5 Reading and Writing prose consistently use `ごはん` (`朝ごはん`, `昼ごはん`, `晩ごはん`).
- **`となり` (kana preferred in prose):** Because `隣` is outside all three Kanji banks, N5 examples and prose prefer `となり` (while the grammar pattern heading `gram-n5-positions` retains `隣` with `となり` reading support for signage recognition).
- **`お願い` (standardized Kanji with kana support):** High-frequency polite closing formulas standardize on `お願いします` in N5 writing models (`wr-n5-request` updated; Foundation `wr-f-msg-1` stays kana-friendly), paired with pure-kana `modelFurigana`.
- **`私` vs `わたし` (intentional progression):** Foundation, Stage 1 introductions, and kana-friendly Reading prose retain `わたし`, while N5 Kanji-supported contexts may use `私` (taught in **N5 Kanji Unit 21**).
- **Reading Accessibility:** All 24 N5 grammar entries' examples (`furigana`) and all 12 N5 writing model responses (`modelFurigana`) ship with pure-kana reading support (toggleable via `Hide Kana` / `Show Kana`, default ON).

---

## 13. Phase 6A — N4 Vocabulary Curriculum Audit & Expansion

**Phase 6A** is strictly limited to auditing and expanding KOTO's **N4 Vocabulary bank** (`src/data/vocabulary/n4.ts`) while preserving all 16 original N4 IDs, all Foundation/N5/N3 entries, all other domains (Grammar, Kanji, Reading, Listening, Writing, Speaking), Supabase schemas, auth, FSRS scheduling, and the Daylight Adventure UI.

### Scope & Target Rationale
- **Official JLPT Note:** The official JLPT does not publish an exhaustive N4 vocabulary list. Commonly cited learner references (*Genki II*, *Minna no Nihongo II*, and Japan Foundation *Irodori* Elementary 1/2) typically span roughly ~700–1,500 cumulative elementary words.
- **KOTO Progression Target:** Expanding from a thin **16** words to **145** curated, high-yield N4 words (**+129 new entries**) establishes an actionable elementary step above KOTO's **125**-word N5 bank without inflating into an unfocused dictionary. All entries directly support the 8 playable N4 Kyoto lessons and future Phase 6B–6F N4 modules.
- **Verb Form & Accessibility Conventions:** N4 verbs are listed in **dictionary form** (`普通形 / 辞書形`) to match existing N4 entries (`紹介する`, `見つかる`, `続ける`) and N4 grammar (`〜つもり`, `〜たら`, `〜られる`, `〜と思います`). Natural Kanji are preserved even outside the current 30-character N4 Kanji bank; learners receive kana readings, romaji, pure-kana `audioText` playback, `exampleRomaji` (now surfaced on Vocabulary Study Bank cards in `PracticeView.tsx`), and concise `exampleNote` entries covering transitive/intransitive pairs, godan/ichidan groups, register (`試験` vs `テスト`, `領収書` vs `レシート`, humble own-family terms `祖父/祖母/夫/妻`), and homophones (`風邪` vs `風`, `変える` vs `帰る`, `泊まる` vs `止まる`, `怒る` vs `起こる`).

### Before vs. After Counts
| Metric | Pre-Phase 6A Baseline | Post-Phase 6A | Delta |
| :--- | :---: | :---: | :---: |
| **Foundation Vocabulary** | 20 | 20 | 0 |
| **N5 Vocabulary** | 125 | 125 | 0 |
| **N4 Vocabulary** | 16 | **145** | **+129** |
| **N3 Vocabulary** | 16 | 16 | 0 |
| **Total Vocabulary (`ALL_VOCABULARY`)** | 177 | **306** | **+129** |
| **Practice Drills (`PRACTICE_QUESTIONS`)** | 419 | **548** | **+129** |
| **Review Catalog (`REVIEW_CATALOG`)** | 647 | **776** | **+129** |

### Topic-Wise N4 Distribution (18 Cohesive Topics, 5–15 Words Each)
| Topic | Before | Added | After |
| :--- | :---: | :---: | :---: |
| Travel & Services | 1 | +10 | **11** |
| Planning | 2 | +6 | **8** |
| Daily Life | 1 | +7 | **8** |
| Family & Relationships *(new)* | 0 | +7 | **7** |
| School & Work *(new)* | 0 | +9 | **9** |
| Shopping & Money *(new)* | 0 | +8 | **8** |
| Food & Cooking *(new)* | 0 | +8 | **8** |
| Health & Body *(new)* | 0 | +7 | **7** |
| Nature & Travel | 1 | +6 | **7** |
| Hobbies | 1 | +6 | **7** |
| Culture | 1 | +4 | **5** |
| Life & Growth | 1 | +4 | **5** |
| Feelings | 1 | +6 | **7** |
| Communication | 3 | +5 | **8** |
| Technology & Objects *(new)* | 0 | +7 | **7** |
| Verbs | 2 | +13 | **15** |
| Adjectives | 2 | +8 | **10** |
| Expressions & Adverbs *(new)* | 0 | +8 | **8** |
| **Total** | **16** | **+129** | **145** |

---

## 14. Phase 6B N4 Grammar Expansion (46 Core Patterns)

- **Expansion Scope:** `N4_GRAMMAR` (`src/data/grammar/n4.ts`) expanded from **6 → 46** (+40 new entries, **+1 question each = 46 N4 grammar drills**; `ALL_GRAMMAR`: **41 → 81**, `PRACTICE_QUESTIONS`: **548 → 588**, `REVIEW_CATALOG`: **776 → 816**). All **6 original N4 IDs and question IDs** were preserved verbatim (`gram-n4-temoii-tewaikenai`, `gram-n4-tara-conditionals`, `gram-n4-potential`, `gram-n4-giving-receiving`, `gram-n4-passive-causative`, `gram-n4-quotation-to-omou`).
- **Minimal Refinements to Existing Entries:** Added **`〜ば`** conjugation rules and `ば`/`なら` examples to `gram-n4-tara-conditionals`; added **`来る → こられる`** and Ichidan passive/potential ambiguity note to `gram-n4-potential`; added **Ichidan and irregular (`する` / `来る`)** forms to `gram-n4-passive-causative`; clarified `に`/`が` particle roles in `gram-n4-giving-receiving`; added a **`と言いました`** example to `gram-n4-quotation-to-omou`; and added pure-kana `furigana` to **all 96 examples** across all 46 N4 grammar entries so the existing `Hide Kana` / `Show Kana` toggle works uniformly.
- **Category Coverage & Kyoto Alignment:** Covers obligation/permission (`〜なければならない`, `〜なくてもいい`), experience/aspect (`〜たことがある`, `〜ことがある`, `〜たばかり / 〜たところ`, `〜てしまう`), intention/decisions (`〜つもりです` matching `rev-tsumori`, `〜予定です`, `〜ようと思う / 〜ようとする`, `〜ことにする / 〜ことになる`), causative-passive (`〜させられる`), advice/desires (`〜たほうがいい` matching `rev-hougaii`, `〜たらどうですか`, `〜てほしい`), reasons/contrast (`〜ので`, `〜のに`, `〜し`, `〜んです`), appearance/hearsay/inference (`〜そうです` appearance vs. hearsay clearly separated, `〜みたいだ / 〜ようだ`, `〜かもしれない`, `〜でしょう / 〜はず`), states/prep/direction (`〜てある / 〜ておく`, `〜ていく / 〜てくる`, `〜ながら`, `〜たり〜たりする`), change/purpose (`〜ようになる / 〜ようにする`, `〜ために / 〜ように`), time windows/deadlines (`〜間 / 〜間に / 〜うちに`, `〜までに`), nominalization/clauses (`〜こと / 〜の`, `Plain Form + Noun`), restriction/compound suffixes (`〜しか〜ない / 〜だけ / 〜ばかり`, `〜てみる`, `〜やすい / 〜にくい / 〜すぎる`, `〜始める / 〜終わる / 〜続ける`, `〜方 / 〜さ`, `〜ずつ / 〜ほど`), and **Keigo Intro** (`お〜になる / いらっしゃる・いただく`, aligning with `n4-comparisons-keigo`).
- **N3 Cross-References:** Foundational N4 entries for `〜ことにする / 〜ことになる`, `〜ようになる / 〜ようにする`, `〜はず`, and `〜ようだ` focus on core sentence formation and basic meaning without duplicating or contradicting N3 nuance entries (`gram-n3-youninaru-kotonisuru`, `gram-n3-wakeda-hazuda`, `gram-n3-rashii-youda-bekida`).
- **Deferred Observation (from Phase 6A):** `pickUniqueVocabDistractors` in `src/data/practiceData.ts` steps `+1` from a single offset, so vocabulary drill distractors can occasionally come from the same topic (e.g., `予約` drawing 3 `Feelings` distractors). Intentionally left untouched in Phase 6B to preserve strict single-domain scope; tracked for a future assessment polish pass.

---

## 15. Phase 6C N4 Kanji Expansion (100 Core Characters · 20 Units)

- **Expansion Scope:** `N4_KANJI` (`src/data/kanji/n4.ts`) expanded from **30 → 100** (+70 new characters across **Units 7–20**, 5 Kanji per unit; `ALL_KANJI`: **165 → 235** across **47 units**, `PRACTICE_QUESTIONS`: **588 → 658**, `REVIEW_CATALOG`: **816 → 886**, `REVIEW_CATALOG` Kanji items: **171 → 241** [`N5: 107`, `N4: 101`, `N3: 33`]). All **30 original N4 IDs and characters** and Units 1–6 assignments were preserved verbatim; N5 (`105`) and N3 (`30`) were untouched.
- **Minimal Factual Corrections:**
  - `kanji-n4-uru` (`売`): `radical.name` `'さむらい (Merchant/Samurai)'` → `'さむらい (Scholar/Samurai)'`, `radical.meaning` `'person'` → `'scholar / person'`.
  - `kanji-n4-todoku` (`届`): removed non-Jōyō On'yomi `['カイ']` → `[]` (`kunyomi: ['とど']` covers standard usage).
- **N4 Vocabulary Alignment:** Coverage of the **174** unique Kanji inside `N4_VOCABULARY` increased from **45 / 174 (25.9%; 129 uncovered)** to **113 / 174 (64.9%; 61 uncovered)** (`N5: 24`, `N4: 81`, `N3: 8`). Not claimed as an official or exhaustive JLPT Kanji list.
- **Stroke-Vector Integrity:** `KANJI_STROKE_PATHS` remains unchanged at **36** verified KanjiVG vectors (`N5: 24`, `N4: 4 [京, 味, 考, 心]`, `N3: 8`). All **70** new N4 Kanji render the **`Guided Sequence`** instructional fallback alongside interactive HTML5 Canvas tracing — zero fabricated SVG paths.
- **Deferred / Minor Observations:**
  - Carried forward from Phase 6A: `pickUniqueVocabDistractors` in `src/data/practiceData.ts` can occasionally select same-topic distractors in N4 vocabulary drills.
  - Nine canonical jukugo pairs share `compounds[0].meaning` across paired N4 Kanji (`意味`, `地図`, `最近`, `予定`, `準備`, `卒業`, `文法`, `結婚`, `美術館`). `compound_matching` filters matches against the target's meaning, though rare random draws could select both entries of a different pair as distractors.

---

## 16. Phase 6D N4 Reading Expansion (21 Graded Passages · 65 Questions)

- **Expansion Scope:** `N4_NEW_READING_PASSAGES` (`src/data/reading/n4.ts`), aggregated into `READING_PASSAGES` (`src/data/reading/index.ts`), expanded N4 Reading from **1 → 21 passages** (**+20 new passages**, **+63 new comprehension questions**; **65 total N4 Reading questions**; `READING_PASSAGES`: **17 → 37** [`Foundation: 1`, `N5: 14`, `N4: 21`, `N3: 1`]). Reading is rendered directly in `PracticeView.tsx` (`category === 'reading'`) and is **not** enrolled in `PRACTICE_QUESTIONS` (**658**) or `REVIEW_CATALOG` (**886**).
- **Preserved Existing Passage & Refinements:** `read-n4-kyoto-notice` keeps its ID, Japanese title, Japanese paragraphs, glossary, and question IDs (`rq-n4-1`, `rq-n4-2`) verbatim while adding pure-kana `furiganaParagraphs`, full Hepburn `romajiSummary` (replacing the prior English summary that conflicted with the `Romaji Guide:` UI label), and accurate `englishTranslation`.
- **5-Stage Progression & Genre Mix:**
  - **Stage 1 — Short Notices, Emails & Messages (6 passages):** `read-n4-kyoto-notice` *(existing, 2 Qs)*, `read-n4-museum-notice`, `read-n4-station-notice`, `read-n4-invite-email`, `read-n4-absence-msg`, `read-n4-time-change` *(3 Qs each)*.
  - **Stage 2 — Everyday Narratives & Instructions (5 passages, 3 Qs each):** `read-n4-kyoto-trip`, `read-n4-parttime-job`, `read-n4-shopping-fix`, `read-n4-cooking-guide`, `read-n4-library-guide`.
  - **Stage 3 — Personal Diaries & Written Conversations (4 passages, 3 Qs each):** `read-n4-exam-diary`, `read-n4-moving-diary`, `read-n4-conv-trip`, `read-n4-conv-lost`.
  - **Stage 4 — Informational & Opinion Passages (3 passages, 3 Qs each):** `read-n4-health-habits`, `read-n4-festival-info`, `read-n4-morning-opinion`.
  - **Stage 5 — Multi-Condition Schedules & Comparisons (3 passages, 4 Qs each):** `read-n4-clinic-schedule`, `read-n4-compare-routes`, `read-n4-compare-rooms`.
- **Length, Accessibility & Option Balance:** Passage lengths span **126–320 Japanese characters** (average **197**). All **21** N4 passages include 1-to-1 pure-kana `furiganaParagraphs`, full Hepburn `romajiSummary`, `englishTranslation`, and pure-kana `glossary` readings (`0` Kanji leaks, `0` `ご飯`/`隣` orthography violations). Source-order answer keys across all **65** N4 questions are balanced **`{ a: 16, b: 16, c: 16, d: 17 }`**.
- **Kanji Coverage & Honesty Note:** Across all 21 N4 passages, **375** unique Kanji appear; **174 / 375 (46%)** belong to KOTO's existing 235-character bank (`N5: 83`, `N4: 81`, `N3: 10`), and **201** outside-bank Kanji are scaffolded by pure-kana furigana and glossary entries. KOTO's Reading bank is a structured learning curriculum, not an official or exhaustive JLPT reading syllabus.
- **Persistence & Limitations:** Aggregate Reading attempts, accuracy, and XP (`+20` correct / `+5` incorrect) persist via `onRecordSkillAttempt('reading', ...)`. Per-passage answered radio states live in local React component state during the session.
- **Deferred Observations Carried Forward (to Phase 6H):**
  - Phase 6A: `pickUniqueVocabDistractors` in `src/data/practiceData.ts` can draw same-topic distractors in vocabulary drills.
  - Phase 6C: Kanji `compound_matching` can theoretically pick both members of a shared-meaning jukugo pair as distractors; minor desktop tile truncation on long English labels.
  - Phase 6C: Remote authenticated Supabase cloud sync remains untested against a live production session.

---

## 17. Phase 6E N4 Listening Expansion (21 Graded Dialogues · 5 Stages)

- **Expansion Scope:** Added `src/data/listening/n4.ts` exporting 5 stage arrays integrated into `LISTENING_DIALOGUES` (`src/data/listening/index.ts`). Expanded N4 Listening from **3 → 21 dialogues** (**+18** new; `LISTENING_DIALOGUES`: **25 → 43** [`Foundation: 3`, `N5: 16`, `N4: 21`, `N3: 3`]). Rendered in **`SpeakingView.tsx` → `Listening Lab` tab** (`Level: N4`) — **not** enrolled in `PRACTICE_QUESTIONS` (**658**) or `REVIEW_CATALOG` (**886**).
- **Preserved Existing Dialogues (`ld-n4-1`, `ld-n4-2`, `ld-n4-3`):** Audited and found free of factual or grammatical defects. Preserved IDs, speakers, Japanese lines, romaji, English, `audioText`, questions, options, `correctOptionId`, and explanations verbatim; added `difficulty: 'Core'` and pure-kana `expressionNotes` so all three participate seamlessly in Tier filtering and Study Mode notes.
- **5-Stage Progression (displayed in exact array order):**
  - **Stage 1 — Short Everyday Exchanges (4 new, `Beginner`):** `ld-n4-4` *(Asking About Store Discounts)*, `ld-n4-5` *(Confirming a Dentist Appointment)*, `ld-n4-6` *(Asking Directions to the Museum)*, `ld-n4-7` *(Checking a Delivery Arrival Time)*.
  - **Stage 2 — Plans, Changes & Decisions (5 total, `Core`):** `ld-n4-1` *(existing)*, `ld-n4-2` *(existing)*, `ld-n4-8` *(Rescheduling a Study Group)*, `ld-n4-9` *(Train Delay Backup Plan)*, `ld-n4-10` *(Choosing a Sunday Activity)*.
  - **Stage 3 — Instructions & Practical Communication (5 total, `Core`):** `ld-n4-3` *(existing)*, `ld-n4-11` *(Exchanging a Damaged Cup)*, `ld-n4-12` *(First-Day Café Opening Checklist)*, `ld-n4-13` *(Using the Station Coin Locker)*, `ld-n4-14` *(Community Center Pool Rules)*.
  - **Stage 4 — Announcements & Information (3 new, 1-speaker):** `ld-n4-15` *(Department Store Closing & Lost Item, `Challenge`)*, `ld-n4-16` *(Voicemail About a Library Book, `Core`)*, `ld-n4-17` *(Festival Shuttle Bus Announcement, `Challenge`)*.
  - **Stage 5 — Multi-Condition Listening & Inference (4 new, `Challenge`):** `ld-n4-18` *(Comparing Two Ways to Osaka)*, `ld-n4-19` *(Picking a Clinic Appointment Slot)*, `ld-n4-20` *(Choosing a Dinner Restaurant)*, `ld-n4-21` *(Final Decision on a Birthday Gift)*.
- **Audio, Balance & Accessibility Metrics:**
  - Exact `audioText === lines.map((l) => l.japanese).join('')` across all **21** N4 dialogues (min **59**, avg **119**, max **186** characters); zero speaker labels, romaji, or English embedded in audio.
  - Answer-key distribution (source order): **`{ a: 5, b: 6, c: 5, d: 5 }`** across 21 questions.
  - Difficulty tiers: **`Beginner: 4 · Core: 11 · Challenge: 6`**. Speaker variety: **`1-speaker: 3 · 2-speaker: 18`**.
  - Every N4 dialogue includes 2–3 pure-kana `expressionNotes` (`0` Kanji leaks, `0` `ご飯`/`隣` violations). Note: existing `ListeningExpressionNote.level` supports `'Core N5' | 'Beginner Extension' | 'Beyond N5'`; N4 items are tagged `'Beyond N5'` to avoid modifying `src/types/curriculum.ts`.
- **Curriculum Honesty & Playback Limitations:** KOTO's Listening bank is a structured learning resource, **not** an official or exhaustive JLPT N4 syllabus. Audio uses the browser's `ja-JP` Web Speech API synthesizer rather than studio recordings. Aggregate listening attempts, accuracy, and XP (`+15` correct / `+5` incorrect) persist via `onRecordSkillAttempt('listening', ...)`; per-clip answer pills live in session-local state.
- **Deferred Issues Carried Forward (to Phase 6H):** Phase 6A vocabulary distractor topic diversity, Phase 6C Kanji `compound_matching` paired-meaning note / minor tile label truncation, Phase 6D multi-paragraph Reading translation/romaji block layout & per-question persistence, and live authenticated Supabase cloud sync testing.

---

## 18. Phase 6F N4 Writing Expansion (24 Guided Prompts · 4 Stages)

- **Expansion Scope:** Added `src/data/writing/n4.ts` exporting 4 stage arrays integrated into `WRITING_PROMPTS` (`src/data/writing/index.ts`). Expanded N4 Writing from **2 → 24 prompts** (**+22** new; `WRITING_PROMPTS`: **17 → 39** [`Foundation: 1`, `N5: 12`, `N4: 24`, `N3: 2`]). Rendered in **`PracticeView.tsx` → `Writing` → `Guided Composition`** (`Level: N4`) — **not** enrolled in `PRACTICE_QUESTIONS` (**658**) or `REVIEW_CATALOG` (**886**).
- **Preserved Existing Prompts & Refinements (`wr-n4-msg-1`, `wr-n4-para-1`):**
  - `wr-n4-msg-1` (*Rescheduling a Dinner Meetup*, Stage 1): Preserved ID, title, scenario, `modelJapanese`, `modelRomaji`, `modelEnglish`, `targetPatterns`, `requiredKeywords`, and `checklist`; added `stage`, `stageLabel`, `audience`, `learningObjective`, `instructions`, `usefulVocabulary` (4 items), `expressionNotes` (3 items), and pure-kana `modelFurigana`.
  - `wr-n4-para-1` (*My Favorite Season in Japan*, Stage 2): Fixed the experiential tense pairing defect (`去年京都へ行ったことがありますが` → `何度か京都へ行ったことがありますが、去年見たもみじの景色が最高でした。`), updated `modelRomaji` and `modelEnglish` to match, and added full optional scaffolding fields (`stage`, `stageLabel`, `audience`, `learningObjective`, `instructions`, `usefulVocabulary`, `expressionNotes`, `modelFurigana`).
- **4-Stage Balanced Progression (`6` prompts per stage = `24` total):**
  - **Stage 1 — Functional Messages (`6`, `message`, 58–95 chars):** `wr-n4-msg-1` *(existing)*, `wr-n4-s1-confirm`, `wr-n4-s1-favor`, `wr-n4-s1-absence`, `wr-n4-s1-borrow`, `wr-n4-s1-change`.
  - **Stage 2 — Connected Paragraphs (`6`, `paragraph`, 84–119 chars):** `wr-n4-para-1` *(existing, fixed)*, `wr-n4-s2-trip`, `wr-n4-s2-recommend`, `wr-n4-s2-skill`, `wr-n4-s2-routine`, `wr-n4-s2-meal`.
  - **Stage 3 — Situational Communication (`6`, 5 `message` + 1 `paragraph`, 91–117 chars):** `wr-n4-s3-reserve`, `wr-n4-s3-damaged`, `wr-n4-s3-teacher`, `wr-n4-s3-deadline`, `wr-n4-s3-visitor`, `wr-n4-s3-invite-cond`.
  - **Stage 4 — Explanations & Reflection (`6`, 5 `paragraph` + 1 `diary`, 129–165 chars):** `wr-n4-s4-travel-cmp`, `wr-n4-s4-study-cmp`, `wr-n4-s4-weekend-dec`, `wr-n4-s4-habit`, `wr-n4-s4-problem`, `wr-n4-s4-diary`.
- **Format Distribution & Accessibility:** Formats cover **`message: 11 · paragraph: 12 · diary: 1`**. Every N4 prompt includes pure-kana `modelFurigana`, 4 `usefulVocabulary` entries (tap-to-insert into draft), 2–3 `expressionNotes` (`level`: `'Core N5' | 'Beyond N5'` to preserve `src/types/curriculum.ts`), 3–4 `checklist` items, Hepburn `modelRomaji`, faithful `modelEnglish`, **`0`** Kanji leaks in readings/furigana, **`0`** `ご飯`/`隣` violations (project house orthography uses hiragana `ごはん` and `となり`), and all `requiredKeywords` present verbatim in `modelJapanese`.
- **Evaluation, Honesty & Persistence Limitations:** Keyword indicators in `PracticeView.tsx` perform simple substring checks (`compositionText.includes(kw)`) and are explicitly labeled as **self-practice structural form cues, not AI semantic or grammar grading**. KOTO's Writing bank is a structured guided composition curriculum, **not** an official or exhaustive JLPT syllabus. Submitting (`≥ 6` trimmed chars) records `+25 XP` and aggregate `writing` skill attempts through `onRecordSkillAttempt('writing', true, 25)`; individual draft text, checklist ticks, and completion badges live in session-local React state.
- **Deferred Issues Carried Forward:** Phase 6A vocabulary distractor topic diversity, Phase 6C Kanji `compound_matching` paired-meaning note / minor tile label truncation, Phase 6D multi-paragraph Reading layout & per-question persistence, Phase 6E per-clip Listening persistence & physical audio check, and live authenticated Supabase cloud sync testing.
