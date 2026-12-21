# KOTO — Kanji Learning Center Curriculum & Methodology

## 1. Audit of Pre-Phase 5 Kanji Implementation

Prior to Phase 5, KOTO's Kanji support lived solely as a sub-tab inside `PracticeView` (`src/data/kanji/`) containing **32 Kanji** total:
- **N5:** 12 characters (`日, 月, 火, 水, 木, 山, 川, 人, 口, 大, 学, 行`)
- **N4:** 10 characters (`京, 都, 駅, 旅, 館, 教, 勉, 強, 意, 味`)
- **N3:** 10 characters (`影, 響, 環, 境, 解, 決, 努, 責, 任, 判`)

### Gaps Identified in Audit
1. **Insufficient coverage:** Only 10–12 Kanji per JLPT level, missing foundational numbers, time, core verbs, directions, school/town life, seasons, society, and information vocabulary.
2. **Missing structured lesson components:** Entries lacked full example sentences with furigana, romaji, and English translations, lacked explicit radical/component breakdowns, and had no animated stroke-order playback.
3. **Limited activity variety:** Only meaning recognition and a separate canvas tracing tab existed—missing Onyomi/Kunyomi drills, compound matching, sentence completion, stroke-order practice, timed Kanji challenges, and level-wise Kanji assessments.
4. **No per-Kanji progression:** There were no level-based learning units, daily Kanji targets, per-Kanji mastery indicators, weak-Kanji revision queues, or spaced-review scheduling timestamps.

---

## 2. Curriculum Sources & Classification Methodology

**Important Transparency Note:** Since the 2010 JLPT revision, Japan Educational Exchanges and Services (JEES) and the Japan Foundation **do not publish official level-wise Kanji lists** for N5, N4, or N3.

To maintain educational integrity without fabricating readings, meanings, or classifications, KOTO aligns its Kanji Learning Center using the following established public linguistic references:
1. **MEXT Kyōiku Kanji & Jōyō Kanji Table (常用漢字表):** Primary reference for official standard Kanji shapes, Joyo stroke counts, and standard On'yomi / Kun'yomi readings.
2. **Pre-2010 JLPT Level Specifications & Modern Corpus Frequency Lists (Tanaka Corpus / BCCWJ):** Used to assign high-frequency foundational Kanji to N5, everyday communicative Kanji to N4, and intermediate abstract/social/news Kanji to N3.
3. **KanjiVG Project (Ulrich Apel, CC BY-SA 3.0):** Reference standard for Japanese stroke order and 109×109 coordinate-space vector stroke paths (`src/data/kanji/strokePaths.ts`). Exact multi-stroke KanjiVG vector paths are included for **36** curated core characters (**24** in N5, **4** in N4 [`京, 味, 考, 心`], **8** in N3; `KanjiVG Animated Vector Tracing` badge); all **235** Kanji entries also provide verified step-by-step standard stroke sequences (`Guided Sequence` instructional fallback for the remaining **199** characters) and interactive HTML5 Canvas tracing. No vector paths are guessed or fabricated.

---

## 3. Structured Level-Wise Curriculum (235 Kanji · 47 Learning Units)

In **Phase 5C**, the N5 bank expanded from **80 → 105 N5-oriented Kanji** (**21 progressive 5-Kanji units**). In **Phase 6C**, the N4 bank expanded from **30 → 100 N4-oriented Kanji** (**20 progressive 5-Kanji units**, adding **+70** characters aligned with KOTO's 145-word N4 Vocabulary and 46-pattern N4 Grammar curricula), bringing the total Kanji Learning Center catalog to **235 unique verified characters** across **47 learning units** (N5: 21 units, N4: 20 units, N3: 6 units). Unit 1 of each level is open immediately; completing or mastering at least 3 of 5 Kanji in Unit *N* unlocks Unit *N+1* (while learners can always jump between N5, N4, and N3 tracks).

### JLPT N5 — 105 Core Foundational Kanji (21 Units)
| Unit | Theme | Kanji |
| :--- | :--- | :--- |
| **N5 Unit 1** | Nature & Calendar | 日, 月, 火, 水, 木 |
| **N5 Unit 2** | Landscapes & People | 山, 川, 人, 口, 大 |
| **N5 Unit 3** | Numbers & Time | 一, 二, 三, 年, 時 |
| **N5 Unit 4** | School & Daily Motion | 学, 校, 生, 先, 行 |
| **N5 Unit 5** | Daily Actions & Senses | 見, 聞, 食, 飲, 読 |
| **N5 Unit 6** | Positions & Directions | 上, 下, 中, 東, 西 |
| **N5 Unit 7** | Core Numbers 4–8 | 四, 五, 六, 七, 八 |
| **N5 Unit 8** | Larger Numbers & Currency | 九, 十, 百, 千, 円 |
| **N5 Unit 9** | Calendar & Daily Rhythm | 金, 土, 週, 毎, 今 |
| **N5 Unit 10** | Clock, Order & Questions | 午, 前, 後, 半, 何 |
| **N5 Unit 11** | Family & People | 父, 母, 男, 女, 子 |
| **N5 Unit 12** | Friends, Identity & Home | 友, 名, 家, 国, 間 |
| **N5 Unit 13** | Directions & Space | 南, 北, 左, 右, 外 |
| **N5 Unit 14** | Nature, Weather & Blossoms | 天, 気, 雨, 空, 花 |
| **N5 Unit 15** | Books, Coming & Going | 本, 書, 来, 出, 入 |
| **N5 Unit 16** | Rest, Transit & Scale | 休, 会, 車, 電, 小 |
| **N5 Unit 17** | Counting, Time & Weekdays | 万, 分, 曜, 朝, 明 |
| **N5 Unit 18** | Common Adjectives (Scale & Age) | 高, 安, 新, 古, 長 |
| **N5 Unit 19** | Quantity, Color & Preference | 多, 少, 白, 好, 元 |
| **N5 Unit 20** | Body & Senses | 目, 耳, 手, 足, 言 |
| **N5 Unit 21** | Everyday Movement, Nature & Self | 立, 道, 魚, 物, 私 |

### JLPT N4 — 100 Everyday Communication Kanji (20 Units)
| Unit | Theme | Kanji |
| :--- | :--- | :--- |
| **N4 Unit 1** | Kyoto & Travel | 京, 都, 駅, 旅, 館 |
| **N4 Unit 2** | Study & Challenge | 教, 勉, 強, 習, 試 |
| **N4 Unit 3** | Mind, Flavor & Thought | 意, 味, 思, 考, 心 |
| **N4 Unit 4** | Town, Shopping & Services | 店, 買, 売, 銀, 病 |
| **N4 Unit 5** | Motion & Seasons | 運, 動, 春, 夏, 秋 |
| **N4 Unit 6** | Language & Promises | 話, 語, 送, 届, 約 |
| **N4 Unit 7** | Seasons, Weather & Nature | 冬, 風, 海, 島, 曇 |
| **N4 Unit 8** | Colors, Places & Geography | 色, 赤, 地, 図, 所 |
| **N4 Unit 9** | Travel, Boarding & Lodging | 特, 急, 乗, 着, 泊 |
| **N4 Unit 10** | Transit, Distance & Parcels | 発, 荷, 近, 遠, 付 |
| **N4 Unit 11** | Time, Order & Planning | 初, 最, 度, 遅, 予 |
| **N4 Unit 12** | Preparation & Continuity | 準, 備, 続, 集, 切 |
| **N4 Unit 13** | Daily Actions & Movement | 引, 段, 階, 直, 落 |
| **N4 Unit 14** | Work, School & Society | 業, 卒, 部, 議, 員 |
| **N4 Unit 15** | Rules, Study & Expressions | 文, 法, 説, 表, 定 |
| **N4 Unit 16** | Health & Body | 熱, 薬, 頭, 具, 合 |
| **N4 Unit 17** | Family & Relationships | 祖, 夫, 妻, 結, 婚 |
| **N4 Unit 18** | Communication & Inquiry | 連, 返, 事, 待, 調 |
| **N4 Unit 19** | Culture, Art & History | 美, 術, 神, 寺, 史 |
| **N4 Unit 20** | Safety, Character & Depth | 親, 全, 危, 険, 眠 |

### JLPT N3 — 30 Intermediate & Social Kanji (6 Units)
| Unit | Theme | Kanji |
| :--- | :--- | :--- |
| **N3 Unit 1** | Influence & Environment | 影, 響, 環, 境, 変 |
| **N3 Unit 2** | Analysis & Decisions | 解, 決, 判, 断, 選 |
| **N3 Unit 3** | Effort, Duty & Success | 努, 責, 任, 成, 功 |
| **N3 Unit 4** | Society, Economy & Civics | 社, 経, 済, 政, 治 |
| **N3 Unit 5** | Information & Media | 情, 報, 記, 録, 伝 |
| **N3 Unit 6** | Perception & Experience | 観, 察, 感, 覚, 験 |

### Scope Transparency & Audit Findings
This **235-Kanji** structured library covers a practical **N5-oriented beginner core (105 Kanji across 21 units)**, a practical **N4-oriented core (100 Kanji across 20 units)**, and foundational N3 (30 Kanji across 6 units) sets (~100 N5 / ~300 N4 / ~650 N3 typical study benchmarks; **not official or exhaustive JLPT level lists**). The modular unit schema (`src/data/kanji/{n5,n4,n3}.ts`) lets additional 5-Kanji N4 and N3 units be appended without changing any UI, FSRS review catalog, progression, or persistence logic.

**Phase 5C Audit Breakdown (pre-Phase 5C 80 N5 → 105 N5):**
- **Pre-2010 JLPT Level 4 Baseline (103 unique characters):** 79 were already in KOTO N5 (plus `家`).
- **6 Boundary Characters Kept in N4/N3 (preserved untouched):** `駅, 店, 買, 話, 語` remain in `N4_KANJI` and `社` remains in `N3_KANJI` so existing learner IDs and level progress are never disrupted. (`冬` was held out of N5 in Phase 5C because `春, 夏, 秋` sit in N4; it was added in Phase 6C N4 Unit 7.)
- **18 Missing Baseline Characters Added:** `万, 分, 魚, 道, 白, 手, 言, 立, 高, 安, 新, 古, 多, 少, 長, 耳, 目, 足`.
- **7 High-Frequency Beginner Textbook / KOTO N5-Corpus Characters Added:** `曜, 朝, 明, 好, 元, 物, 私`.
- **Audio & Accuracy Polish:** Fixed `kanji-n5-kuni` (`国`) `audioText` to pure hiragana and replaced the hardcoded `"all 30"` label on the Level Exam overview in `KanjiCenterView.tsx` with `levelStats.total`.

**Phase 6C Audit Breakdown (30 N4 → 100 N4):**
- **Preservation:** All 30 original N4 IDs, characters, and Units 1–6 assignments were preserved verbatim (`N5: 105` and `N3: 30` untouched; `0` duplicate IDs or characters across all `235` Kanji).
- **2 Minimal Factual Corrections:**
  1. `kanji-n4-uru` (`売`): corrected `radical.name` `'さむらい (Merchant/Samurai)'` → `'さむらい (Scholar/Samurai)'` and `radical.meaning` `'person'` → `'scholar / person'`.
  2. `kanji-n4-todoku` (`届`): removed non-Jōyō On'yomi `['カイ']` → `[]` (`kunyomi: ['とど']` covers standard usage cleanly; `kanjiEngine.ts` handles empty `onyomi`).
- **N4 Vocabulary Alignment:** Of **174** unique Kanji appearing in KOTO's 145-word `N4_VOCABULARY`, coverage increased from **45 / 174 (25.9%; 129 uncovered)** to **113 / 174 (64.9%; 61 uncovered)** (`N5: 24`, `N4: 81`, `N3: 8`). The remaining **61** N4-vocab Kanji are intentionally reserved for future incremental N4 expansion or N3 transition study.
- **Stroke Vector Transparency:** `KANJI_STROKE_PATHS` remains unchanged at **36** verified KanjiVG vectors (`N5: 24`, `N4: 4 [京, 味, 考, 心]`, `N3: 8`); all **70** new N4 Kanji use the **`Guided Sequence`** instructional fallback + interactive HTML5 Canvas tracing — zero fabricated SVG paths.
- **Deferred / Minor Notes:**
  - `pickUniqueVocabDistractors` in `src/data/practiceData.ts` (carried forward from Phase 6A) steps `+1` from a single offset and can occasionally draw same-topic distractors in N4 vocabulary drills.
  - Nine canonical jukugo pairs share the same `compounds[0].meaning` across two paired N4 Kanji (`意味`, `地図`, `最近`, `予定`, `準備`, `卒業`, `文法`, `結婚`, `美術館`). `compound_matching` filters out matches with the target's meaning, though rare random draws could theoretically pick both members of another pair as distractors.

---

## 4. Per-Kanji Lesson Anatomy & Activities

Every Kanji entry includes:
- Character, verified Jōyō stroke count, and primary/secondary English meanings.
- Authentic On'yomi (Katakana) and Kun'yomi (Hiragana) readings.
- Radical symbol/name/meaning and structural component breakdown.
- Animated stroke-order playback + step-by-step stroke instructions + interactive HTML5 Canvas tracing pad.
- Common vocabulary compounds with kana readings, romaji, and English meanings.
- Full contextual example sentence with furigana, romaji, English translation, and Japanese speech playback.

### 10 Supported Learning & Assessment Modes
1. **Character Recognition** (English meaning → choose Kanji)
2. **Meaning Recognition** (Kanji → choose English meaning)
3. **Reading Recognition** (Kanji compound → choose kana reading)
4. **On'yomi / Kun'yomi Drill** (distinguish Chinese-origin vs native Japanese readings)
5. **Compound Matching** (match compound words to their meanings)
6. **Sentence Completion** (fill the missing Kanji in a real Japanese sentence)
7. **Stroke-Order Practice** (interactive animated stroke inspection + stroke count verification)
8. **Writing & Tracing** (guided HTML5 Canvas tracing with watermark & undo/clear)
9. **Timed Kanji Challenge** (60-second sprint across unlocked or selected levels)
10. **Level-Wise Assessments** (graded N5, N4, and N3 Kanji checkpoint exams)

---

## 5. Progression & Spaced-Review Readiness

Per-Kanji records (`KanjiProgressRecord`) live inside `LearnerProgress.skillMastery.kanjiProgress` and sync seamlessly through both `GuestProgressRepository` (localStorage) and `SupabaseProgressRepository` (`learner_progress.progress_data` JSONB) with zero breaking SQL schema changes:
- `masteryLevel` (`0` = New, `1–2` = Learning, `3` = Familiar, `4–5` = Mastered)
- `attempts`, `correct`, `weakCount`, `traced`
- `lastPracticedAt` and `nextReviewAt` (ISO timestamps using expanding intervals: 1d → 3d → 7d → 14d → 30d for spaced-review readiness)
- `dailyKanjiTarget` (default 5 Kanji/day) + `dailyKanjiPracticedIds`
