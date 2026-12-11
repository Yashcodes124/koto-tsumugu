# KOTO — Application Architecture

This document explains the navigation structure, decoupled data modules, progression rules, interactive lesson runner, audio engine, and Supabase-ready persistence layer powering **KOTO — Japanese Adventure Learning**.

---

## 1. Navigation & Responsive Layout (`src/components/layout/AppShell.tsx`)

KOTO implements six primary destinations (`AppTab`):
1. **Home (`home`)** — Mochi greeting, active quest hero, daily XP goal, streak, total XP, rank, Foundation-to-N3 track progress, and Daily Side Quests.
2. **Learning Journey (`journey`)** — Illustrated interactive Japanese world map with six clickable region markers, quick region bar, environment showcase, local guide dialog, and region quest cards.
3. **Practice (`practice`)** — Standalone interactive dojo with four segmented tabs: *Vocabulary*, *Grammar*, *Kanji*, and *Sentence Construction*.
4. **Speaking (`speaking`)** — Three-mode studio for *Conversations* (multi-turn RPG roleplay), *Pronunciation & Pitch* (Tokyo pitch-accent SVG visualizer), and *Listening Check*.
5. **Review (`review`)** — Spaced-repetition *Review Sanctuary* showing due vs. all learned concepts, interactive recall flashcards, and concept strength meters.
6. **Profile (`profile`)** — Traveler rank, study statistics, Foundation → N3 mastery breakdown, Achievement Medal gallery, and a cleanly separated **JLPT N5 Readiness Assessment**.

### Viewport Adaptation
- **Desktop (`>= 1024px`):** Fixed `248px` left adventure rail with brand mark, six single-line nav links (with live due-review count), and bottom level/streak/XP summary card.
- **Mobile (`< 1024px`):** Slim `52px` top header (brand + streak/XP) and `62px` bottom 6-tab bar (`>= 44px` tap targets; combined sticky height `114px` stays under 15% of standard mobile viewport height).

---

## 2. Curriculum & World Map Structure (`src/data/curriculum.ts`)

Curriculum content is strictly separated from UI components in `src/data/`:

| Region | Japanese | Track | Map Anchor | Lessons |
| :--- | :--- | :--- | :--- | :--- |
| **Hiragana Harbor** | ひらがな港 | Foundation | `(16%, 75%)` | 1. Hiragana Recognition · 2. Basic Greetings |
| **Katakana Market** | カタカナ市場 | Foundation | `(40%, 63%)` | 3. Katakana Recognition · 4. Self-Introduction |
| **Foundation Village** | はじまりの里 | Foundation | `(61%, 57%)` | 5. Basic Vocabulary · 6. Introductory Grammar |
| **N5 Sakura District** | N5 さくら町 | N5 | `(49%, 34%)` | 7. Particle Exercises · 8. Sentence Construction |
| **N4 Kyoto** | N4 京都 | N4 | `(67%, 29%)` | 9. Polite Te-Form Requests · 10. Expressing Wishes (Roadmap) |
| **N3 Mountain Journey** | N3 富士の道 | N3 | `(85%, 26%)` | 11. Sharing Opinions · 12. Natural Storytelling (Roadmap) |

---

## 3. Interactive Lesson Flow (`src/components/lesson/LessonRunnerView.tsx`)

Every playable Foundation-to-N5 lesson runs through four focused, bite-sized stages:
1. **Intro (`intro`):** Guide character delivers a concise plain-English explanation plus a friendly cultural/memory tip.
2. **Examples (`examples`):** Interactive cards presenting Japanese script, romaji, English meaning, usage note, and **Normal / Slow Japanese audio playback**.
3. **Interactive Practice & Assessment (`exercise`):** Supports four exercise kinds (`multiple_choice`, `audio_match`, `particle_fill`, `sentence_build`) split between practice prompts and a final Quick Assessment Check. Every submission gives immediate character reaction (`celebrating` on correct, `encouraging` on incorrect with explanation and retry).
4. **Celebration (`celebration`):** Animated victory card featuring celebratory Mochi artwork, `CelebrationBurst`, XP earned, accuracy percentage, newly unlocked quests, newly unlocked achievements, and direct navigation to the next lesson or back to the map.

---

## 4. Pure Progression Logic (`src/utils/progression.ts`)

All learning rules are pure, deterministic functions covered by `node:test` unit tests (`src/utils/progression.test.ts`):
- **`computeLessonStatuses` & `computeRegionStatus`:** Derives `completed`, `active` (first playable incomplete quest), `available`, and `locked` states from completed prerequisites without hardcoding progress in JSX.
- **`recordLessonCompletion`:** Calculates lesson XP + perfect-accuracy bonus, adds lesson `reviewSeeds` to the learner's Review Sanctuary deck, increments streak/daily XP, unlocks newly eligible lessons, and evaluates achievements.
- **`computeLearnerRank`:** Maps total XP across 7 adventure ranks (*Harbor Arrival* → *Summit Traveler*).
- **`checkSentenceSequence`:** Validates exact Japanese SOV word-tile ordering.
- **`recordReviewResult` & `getReviewDeck`:** Updates per-item strength (`1..5`), `needsReview` flags, and review XP.
- **`computeTrackProgress`:** Aggregates real completion metrics across Foundation, N5, N4, and N3.

---

## 5. Audio & Pronunciation Engine (`src/utils/audio.ts` + `src/utils/studyLogic.ts`)

- **Japanese Speech (`speakJapanese`):** Uses the browser Web Speech API (`speechSynthesis`) targeting `ja-JP` voices with normal (`0.96×`) and slow (`0.72×`) playback speeds and graceful fallback timers when voices are unavailable.
- **Feedback Chimes (`playFeedbackTone`):** Lightweight Web Audio API synthesized tones for taps, correct answers, gentle retries, and pentatonic celebration arpeggios.
- **Pitch-Accent Visualizer:** Reuses `buildPitchContour` (`src/utils/studyLogic.ts`) inside `SpeakingView` to render interactive Tokyo pitch-accent curves (`Heiban`, `Atamadaka`, `Nakadaka`, `Odaka`).

---

## 6. Supabase-Ready Persistence Layer (`src/services/progressRepository.ts`)

Data persistence is abstracted behind a minimal async `ProgressRepository` contract:

```ts
export interface ProgressRepository {
  load(): Promise<LearnerProgress>;
  save(progress: LearnerProgress): Promise<void>;
  reset(): Promise<LearnerProgress>;
}
```

- **Current implementation:** `LocalStorageProgressRepository` (`koto_adventure_progress_v1`).
- **Future Supabase integration:** Implement `SupabaseProgressRepository` against tables for `learner_profiles`, `lesson_completions`, `review_items`, and `unlocked_achievements`, and swap the exported `progressRepository` instance with zero changes to views or progression logic.
