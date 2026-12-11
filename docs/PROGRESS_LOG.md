# KOTO Build & Progress Log

Living milestone tracker for **KOTO — Japanese Adventure Learning**. Updated in place as each milestone is completed and verified.

---

## Milestone 2 — Product Transformation: Japanese Adventure Learning (`Completed`)

**Date:** 2026-12-11  
**Goal:** Transform KOTO from its initial editorial magazine prototype into an engaging, illustrated Japanese adventure language-learning application inspired by Duolingo, LingoDeer, and Japanese RPGs—delivering a complete working Foundation-to-N5 learning journey with original Gemini-generated artwork, recurring characters, interactive lessons, dedicated studios, animations, and a Supabase-ready local data layer.

### Key Deliverables Implemented
- **New Daylight Adventure Visual Identity (`index.html`, `src/index.css`):**
  - Replaced the muted purple editorial palette with crisp Daylight Adventure tokens (Sky-Washi `#F6F8FC`, Torii Vermilion `#E5484D`, Indigo Wave `#2563EB`, Matcha Emerald `#16A34A`, Yuzu Gold `#D97706`, Sakura `#DB2777`), tactile RPG bevel buttons (`.btn-tactile-*`, `.tile-tactile`), and *Outfit* + *Zen Maru Gothic* + *IBM Plex Mono* typography.
- **Original Gemini-Generated Artwork (`src/assets/images/`, `src/data/assets.ts`):**
  - Generated 6 cohesive anime-inspired game illustrations: illustrated Japanese world map (`koto_world_map`), Mochi welcoming companion (`koto_companion_mochi`), Mochi victory celebration (`koto_companion_celebrate`), Hiragana Harbor & Katakana Market boardwalk (`koto_env_harbor_market`), Foundation Village & N5 Sakura District (`koto_env_sakura_village`), and N4 Kyoto & N3 Mountain Journey (`koto_env_kyoto_mountain`).
- **Recurring Cast & Expressive Reactions (`src/data/characters.ts`, `src/components/character/CompanionAvatar.tsx`):**
  - Created *Mochi*, *Hana*, *Ren*, and *Sora* with contextual greeting, explanation, encouragement, and celebration reactions plus animated mood rings and poses.
- **6-Destination Responsive Navigation (`src/components/layout/AppShell.tsx`):**
  - Implemented **Home**, **Learning Journey**, **Practice**, **Speaking**, **Review**, and **Profile** with a desktop left navigation rail and compact mobile top/bottom bars.
- **Illustrated World Map & Foundation-to-N5 Curriculum (`src/data/curriculum.ts`, `src/components/views/JourneyMapView.tsx`, `src/components/lesson/LessonRunnerView.tsx`):**
  - Built 6 clickable world-map regions (*Hiragana Harbor*, *Katakana Market*, *Foundation Village*, *N5 Sakura District*, *N4 Kyoto*, *N3 Mountain Journey*) displaying `Completed`, `Active`, `Available`, and `Locked` states.
  - Built 8 complete interactive Foundation-to-N5 lessons covering Hiragana recognition, Basic greetings, Katakana recognition, Self-introduction, Basic vocabulary, Introductory grammar, Particle exercises, and Sentence construction—each with short explanations, script/romaji/English examples with Japanese audio playback, interactive drills, assessment checks, immediate character feedback, and animated celebrations.
- **Dedicated Learning Studios & Profile (`src/components/views/`):**
  - **PracticeView:** Separate interactive activities for Vocabulary, Grammar, Kanji, and Sentence Construction word tiles.
  - **SpeakingView:** Multi-turn RPG Conversations with Hana and Ren, Tokyo pitch-accent visual pronunciation trainer (reusing `buildPitchContour`), and audio-first Listening checks.
  - **ReviewView:** Spaced-repetition Review Sanctuary populated dynamically from starter & completed lesson items with recall rating and memory strength bars.
  - **ProfileView:** Rank progression, XP/streak stats, Foundation-to-N3 mastery tracks, Achievement Medals, Journey Reset control, and a cleanly separated **JLPT N5 Readiness Assessment**.
- **Pure Progression Engine & Supabase-Ready Abstraction (`src/utils/progression.ts`, `src/services/progressRepository.ts`, `src/utils/audio.ts`):**
  - Decoupled all unlock rules, XP/rank calculations, review scheduling, sentence validation, and achievement triggers into pure TypeScript functions backed by `ProgressRepository`.

### Verification Status
- **Unit Tests:** `npx --yes tsx --test src/utils/progression.test.ts src/utils/studyLogic.test.ts` — 9/9 passing.
- **Type Check & Production Build:** `npm run lint` (`tsc --noEmit`) and `npm run build` (`vite build`) — passing with zero errors.
- **Browser End-to-End & Visual Verification:** Tested in headless Chromium across Desktop (`1440x900`) and Mobile (`390x844`) with zero console errors and zero horizontal overflow—verifying Home, interactive Japan World Map, full Lesson 1 completion with wrong/right character feedback, Celebration & quest unlock, Practice Sentence Construction, Speaking Conversations & Pitch Visualizer, Review recall, Profile badges, and reload persistence.

---

## Phase 1.5 — Murasaki After Rain Editorial Prototype (`Superseded by Milestone 2`)

**Date:** 2026-12-11  
Established the earlier editorial prototype (*Murasaki After Rain*), reusable `buildPitchContour` Tokyo pitch-accent logic (`src/utils/studyLogic.ts`), and `motion/react` setup. Core pitch-accent math and Motion configuration were carried forward into Milestone 2.

---

## Upcoming Planned Phases (`Not Yet Started`)

| Phase | Planned Scope | Status |
| :--- | :--- | :--- |
| **Phase 3 — Supabase Auth & Cloud Sync** | Implement `SupabaseProgressRepository`, user accounts, and cross-device progress/review syncing. | Planned |
| **Phase 4 — N4 Kyoto & N3 Mountain Content** | Expand playable lesson quests across N4 Kyoto and N3 Mountain Journey plus Kanji stroke-order tracing. | Planned |
| **Phase 5 — Expanded Audio & Speech Recognition** | Add high-fidelity recorded Japanese voice clips and optional microphone pronunciation shadowing. | Planned |
