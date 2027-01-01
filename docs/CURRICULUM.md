# Curriculum Reference (Foundation → JLPT N3)

Every count below was queried directly from `src/data/` and `src/utils/`. Official JLPT bodies (JEES & The Japan Foundation) do **not** publish exhaustive level-wise vocabulary, grammar, Kanji, or reading lists; KOTO's tracks represent a structured **N5/N4/N3-oriented** core curriculum rather than official inventories.

<table>
  <tr>
    <td width="33%"><img src="./assets/journey-desktop.png" alt="Learning Journey map" /><p align="center"><sub>6 regions · 36 playable lessons</sub></p></td>
    <td width="33%"><img src="./assets/practice-desktop.png" alt="Practice Studio Kana grid" /><p align="center"><sub>Kana, vocab, grammar, reading & writing</sub></p></td>
    <td width="33%"><img src="./assets/kanji-desktop.png" alt="Kanji Center" /><p align="center"><sub>235 Kanji · 47 units · N5–N3</sub></p></td>
  </tr>
</table>

---

## 1. Verified Live Content Counts

| Domain | Total | Breakdown | Source |
| :--- | :---: | :--- | :--- |
| **World Regions** | **6** | `hiragana-harbor` (4), `katakana-market` (4), `foundation-village` (4), `n5-sakura-district` (8), `n4-kyoto` (8), `n3-mountain-journey` (8) | `src/data/curriculum.ts` |
| **Playable Lessons** | **36** | Foundation (12), N5 (8), N4 (8), N3 (8) · **40** lesson review seeds · **10** achievements | `src/data/curriculum/` |
| **Hiragana** | **104** | 46 basic + 25 dakuten/handakuten + 33 yōon (+ 2 rule guides) | `src/data/kana/hiragana.ts` |
| **Katakana** | **120** | 46 basic + 25 dakuten/handakuten + 33 yōon + 16 foreign combos (+ 2 rule guides, 20 loanwords) | `src/data/kana/katakana.ts` |
| **Vocabulary** | **306** | Foundation (20), N5 (125), N4 (145), N3 (16) | `src/data/vocabulary/` |
| **Grammar Patterns** | **81** | Foundation (5), N5 (24), N4 (46), N3 (6) | `src/data/grammar/` |
| **Kanji** | **235** | **47** units: N5 (`105` / 21 units), N4 (`100` / 20 units), N3 (`30` / 6 units) | `src/data/kanji/` |
| **KanjiVG Stroke Vectors** | **56 / 235** | **23.8%** (`N5: 39`, `N4: 9`, `N3: 8`) — remaining **179** use *Guided Sequence* fallback | `src/data/kanji/strokePaths.ts` |
| **Reading Passages** | **37** | **111** questions: Foundation (`1` / 2 Qs), N5 (`14` / 42 Qs), N4 (`21` / 65 Qs), N3 (`1` / 2 Qs) | `src/data/reading/` |
| **Listening Dialogues** | **43** | Foundation (3), N5 (16), N4 (21), N3 (3) | `src/data/listening/` |
| **Speaking Roleplays** | **21** | Foundation (3), N5 (5), N4 (8), N3 (5) + **12** pitch-accent words | `src/data/speaking/` |
| **Writing Prompts** | **39** | Foundation (1), N5 (12), N4 (24), N3 (2) | `src/data/writing/` |
| **JLPT Mock Exams** | **3** | N5 (12 min, 18 Qs), N4 (15 min, 18 Qs), N3 (18 min, 18 Qs) | `src/data/jlpt/mockExams.ts` |
| **Practice Drills** | **658** | Vocabulary (306), Grammar (105), Kanji (235), Sentences (12) | `src/data/practiceData.ts` |
| **FSRS Review Catalog** | **886** | Kana (228), Vocabulary (318), Grammar (99), Kanji (241) | `src/utils/reviewCatalog.ts` |

---

## 2. Kanji Learning Center & Stroke Attribution

- **Classification references:** MEXT Kyōiku & Jōyō Kanji table (standard shapes, stroke counts, readings), pre-2010 JLPT level specifications & corpus frequency lists, and **KanjiVG** (Ulrich Apel, `CC BY-SA 3.0`) for verified 109×109 stroke vector geometry.
- **No fabricated vector paths:** Characters without an imported KanjiVG entry (`179 / 235`) explicitly display a **Guided Sequence** instructional fallback alongside the interactive HTML5 Canvas tracing pad.
- **10 supported study modes:** Character recognition, meaning recognition, reading recognition, on'yomi/kun'yomi drill, compound matching, sentence completion, stroke-order playback, canvas tracing, 60-second timed sprint, and level checkpoint exams.
- **Unlock rule:** Completing or mastering 3 of 5 Kanji in Unit *N* unlocks Unit *N+1*; learners can switch freely between N5, N4, and N3 tracks.
- **Per-Kanji persistence:** Stored in `LearnerProgress.skillMastery.kanjiProgress` (`masteryLevel 0–5`, `attempts`, `correct`, `weakCount`, `traced`, `lastPracticedAt`, `nextReviewAt`), syncing seamlessly across `localStorage` and Supabase JSONB.

---

## 3. Assessment Integrity & House Style

- **Deterministic option ordering (`src/utils/optionOrder.ts`):** Uses FNV-1a 32-bit hashing + seeded Fisher-Yates shuffling keyed by stable question IDs across grammar drills, lesson MCQs, and JLPT mock exams to remove index-0 answer-position bias without mutating saved IDs.
- **Orthography conventions:**
  - `ごはん` (hiragana preferred in N5/N4 prose because `飯` is outside all three Kanji banks).
  - `となり` (hiragana preferred in prose because `隣` is outside all three Kanji banks).
  - `私` vs `わたし` (kana-friendly in Foundation/intro prose; `私` introduced in N5 Kanji Unit 21).
  - Pure-kana furigana reading guides ship toggleably (`Show Kana` / `Hide Kana`).

---

## 4. Honest Educational & Technical Disclosures

- **Listening audio:** Playback uses the browser's **`ja-JP` Web Speech API** synthesizer rather than native studio recordings; voice naturalness varies by OS/browser.
- **Writing evaluation:** Keyword cues (`src/utils/writingEvaluator.ts`) are deterministic substring checks labeled explicitly as *self-practice form indicators — not AI grammar or semantic grading*.
- **Session-scoped practice states:** Individual reading radio choices, writing prompt drafts, and listening answered checkmarks live in React session state; aggregate XP, streaks, and per-skill attempt/accuracy totals persist to `localStorage` / Supabase.
- **Deferred minor polish items:** `pickUniqueVocabDistractors` can occasionally pick same-topic distractors in vocabulary drills; 9 paired N4 Kanji share a `compounds[0].meaning` (`意味`, `地図`, `最近`, `予定`, `準備`, `卒業`, `文法`, `結婚`, `美術館`).
