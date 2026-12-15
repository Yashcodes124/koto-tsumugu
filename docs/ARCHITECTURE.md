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

## 6. Hybrid Persistence Layer (`src/services/progressRepository.ts`)

Data persistence is abstracted behind a minimal async `ProgressRepository` contract so all views and pure progression functions remain storage-agnostic:

```ts
export interface ProgressRepository {
  load(): Promise<LearnerProgress>;
  save(progress: LearnerProgress): Promise<void>;
  reset(): Promise<LearnerProgress>;
}
```

- **Guest Mode (`GuestProgressRepository`):** Uses localStorage key `koto_adventure_progress_v1` (with backwards-compatible `LocalStorageProgressRepository` alias) so visitors can explore Japan and complete lessons immediately without signing in.
- **Cloud Mode (`SupabaseProgressRepository`):** Persists authenticated learners' progress to Supabase PostgreSQL (zero ORMs) via `learner_progress`, `review_cards`, and atomic PostgreSQL RPC functions (`record_review_attempt`, `reset_learner_progress`), verifying `auth.getSession()` matches the repository's `userId` on every call (`requireAuthorizedClient`).
- **Safe Hydration Guard:** `App.tsx` tracks `hydratedUserIdRef` and loads a nullable cloud snapshot (`loadCloudSnapshot()`) before enabling cloud writes, ensuring an existing cloud record is never overwritten by empty initial state during sign-in, reload, or account switching.
- **Error & Session Handling:** Surfaces typed `RepositoryError` codes (`UNCONFIGURED`, `SESSION_EXPIRED`, `UNAUTHORIZED`, `NETWORK_ERROR`) so expired sessions or transient network failures display non-destructive alerts and preserve local progress.

---

## 7. Authentication, Callbacks & Raw PostgreSQL Schema (`src/lib/supabaseClient.ts`, `src/services/authService.ts`, `src/utils/authRedirect.ts`, `supabase/migrations/`)

- **Zero-ORM Decision:** All tables, constraints, indexes, triggers, PostgreSQL functions/RPCs, and RLS policies live in versioned raw PostgreSQL SQL under `supabase/migrations/` (detailed in `docs/DATABASE.md`). Existing database schemas are preserved and never replaced by client-invented tables.
- **Centralized Browser Client (`src/lib/supabaseClient.ts`):** Initialized strictly from public environment variables (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` or `VITE_SUPABASE_PUBLISHABLE_KEY`) with `flowType: 'pkce'`, `persistSession: true`, `autoRefreshToken: true`, and `detectSessionInUrl: true`. Database connection strings, passwords, service-role keys, SMTP credentials, and secret API keys are never referenced in frontend code.
- **Auth & Callback Flows (`src/services/authService.ts`, `src/utils/authRedirect.ts`, `src/components/auth/AuthModal.tsx`):**
  - Supports email/password registration (with display name & `avatar_url` metadata), login, inline-confirmed logout (`ProfileView`), forgot-password emails, and in-app password reset completion (`PASSWORD_RECOVERY` / `update_password` mode).
  - Resolves confirmation and recovery redirects from optional `VITE_APP_URL` / `VITE_SITE_URL` or live `window.location.origin` (`/?auth_flow=signup` and `/?auth_flow=recovery`), guarding against stale `localhost` redirects in hosted HTTPS builds and rejecting unsafe URL schemes.
  - Processes PKCE `?code=...`, `?token_hash=...&type=...`, implicit hash tokens, and expired/invalid link errors (`otp_expired`), immediately scrubbing sensitive query/hash parameters from the address bar via `window.history.replaceState`.
  - Prevents duplicate signup/reset submissions via in-flight locks, detects Supabase's silent existing-account response (`user.identities.length === 0`), and provides a 30-second cooldown confirmation resend flow.
- **Modular Raw SQL Migrations (`supabase/migrations/`):**
  1. `001_initial_schema.sql` — `public.profiles` (`id`, `display_name`, `avatar_url`, `preferred_level`, `created_at`, `updated_at`), `public.learner_progress` (`user_id`, `progress_data`, `updated_at`), `public.review_cards` (`id`, `user_id`, `item_id`, `review_data`, `updated_at`), and `public.review_logs` (`id`, `user_id`, `item_id`, integer `rating` 1..4, `reviewed_at`) with constraints and indexes.
  2. `002_functions_and_triggers.sql` — `set_updated_at()` triggers, `handle_new_user()` (`SECURITY DEFINER SET search_path = public`) on `auth.users`, and `SECURITY INVOKER` PostgreSQL RPCs (`record_review_attempt`, `reset_learner_progress`).
  3. `003_rls_policies.sql` — Revokes anonymous access, grants scoped `authenticated` permissions, enables Row Level Security on all four tables, and enforces `auth.uid()` ownership policies. Public curriculum content stays readable from local `src/data/` modules without exposing private learner records.

---

## 8. Guest-to-Account Migration (`src/utils/progressMigration.ts`, `src/components/auth/MigrationModal.tsx`)

When a guest signs up or logs in with local progress:
1. Reads local guest progress (`koto_adventure_progress_v1`) and checks `hasMeaningfulProgress(localProgress)`.
2. Queries `SupabaseProgressRepository.loadCloudSnapshot()` to determine whether cloud progress already exists.
3. **If cloud progress exists:** Presents `MigrationModal` comparing local vs. cloud progress and offering **Merge Progress (Recommended)** or **Use Cloud Progress Only**.
4. **If no cloud progress exists:** Offers **Save Guest Progress to Cloud** or **Start Fresh in Cloud**.
5. **Anti-Duplication (`mergeLearnerProgress`):** Deduplicates completed lessons, counts, review cards, and unlocked achievements, keeping the highest best accuracy/strength per item and awarding XP only for non-overlapping completions.
6. **Crash-Safe Commit Order:** Local guest progress is cleared (`clearGuestLocalProgress()`) only *after* the cloud save succeeds; if saving fails (e.g. network offline), local data stays intact and the user can retry.

