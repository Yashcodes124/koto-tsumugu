# KOTO — Application Architecture

This document explains the navigation structure, decoupled data modules, progression rules, interactive lesson runner, audio engine, and Supabase-ready persistence layer powering **KOTO — Japanese Adventure Learning**.

---

## 1. Navigation & Responsive Layout (`src/components/layout/AppShell.tsx`)

KOTO implements eight primary destinations (`AppTab`), with lazy-loaded views registered in `src/app/lazyViews.tsx`:
1. **Home (`home`)** — Mochi greeting, active quest hero, daily XP goal, streak, total XP, rank, Foundation-to-N3 track progress, and Daily Side Quests.
2. **Learning Journey (`journey`)** — Illustrated interactive Japanese world map with six clickable region markers, quick region bar, environment showcase, local guide dialog, and region quest cards.
3. **Kanji Center (`kanji`)** — Dedicated 235-Kanji curriculum (`N5`, `N4`, `N3`, 47 units) with `KanjiStrokeAnimator` (56 verified KanjiVG vectors / 179 Guided Sequence fallbacks), tracing pad, focused drills, `KanjiTimedSprintPanel`, and `KanjiAssessmentPanel`.
4. **Practice (`practice`)** — Standalone interactive dojo covering *Kana* (`KanaStudio`), *Vocabulary*, *Grammar*, *Reading* (`ReadingStudioPanel`), *Writing* (tracing + guided composition), and *Sentence Construction*.
5. **Speaking (`speaking`)** — Three-mode studio for *Conversations* (21 RPG roleplays), *Pronunciation & Pitch* (Tokyo pitch-accent SVG visualizer), and *Listening Check* (43 dialogues).
6. **Review (`review`)** — Intelligent `ts-fsrs` spaced-repetition *Review Sanctuary* supporting Vocabulary, Grammar, Kanji, Kana, and Lesson seeds, with 4-grade recall (`Again`, `Hard`, `Good`, `Easy`), configurable desired retention, domain enrollment, 7-day workload forecasting, and real review-log analytics.
7. **Community Library (`library`)** — Approved moderated community uploads (private Supabase Storage + signed URLs + reporting) alongside 10 verified curated external learning references (`src/data/learningResources.ts`).
8. **Profile (`profile`)** — Traveler rank, study statistics, Foundation → N3 mastery breakdown, Achievement Medal gallery, and a cleanly separated **JLPT N5/N4/N3 Mock Exam Center** (`JlptExamCenter.tsx`).

### Viewport Adaptation
- **Desktop (`>= 1024px`):** Fixed `248px` left adventure rail with brand mark, navigation links (with live due-review count), and bottom level/streak/XP summary card.
- **Mobile (`< 1024px`):** Slim `52px` top header (brand + streak/XP) and compact bottom navigation (`>= 44px` tap targets).

---

## 2. Curriculum & World Map Structure (`src/data/curriculum.ts`)

Curriculum content is strictly separated from UI components in `src/data/`:

| Region | Japanese | Track | Map Anchor | Lessons |
| :--- | :--- | :--- | :--- | :--- |
| **Hiragana Harbor** | ひらがな港 | Foundation | `(16%, 75%)` | 12 Foundation Lessons (Units across Harbor, Market, Village) |
| **Katakana Market** | カタカナ市場 | Foundation | `(40%, 63%)` | Katakana, Self-Introduction, Polite Etiquette & Conversations |
| **Foundation Village** | はじまりの里 | Foundation | `(61%, 57%)` | Core Vocabulary, Sentence Structure, Particles, Verbs & Adjectives |
| **N5 Sakura District** | N5 さくら町 | N5 | `(49%, 34%)` | 8 Playable JLPT N5 Lessons |
| **N4 Kyoto** | N4 京都 | N4 | `(67%, 29%)` | 8 Playable JLPT N4 Lessons |
| **N3 Mountain Journey** | N3 富士の道 | N3 | `(85%, 26%)` | 8 Playable JLPT N3 Lessons |

---

## 3. Interactive Lesson Flow (`src/components/lesson/LessonRunnerView.tsx`)

Every playable Foundation-to-N3 lesson runs through four focused, bite-sized stages:
1. **Intro (`intro`):** Guide character delivers a concise plain-English explanation plus a friendly cultural/memory tip.
2. **Examples (`examples`):** Interactive cards presenting Japanese script, romaji, English meaning, usage note, and **Normal / Slow Japanese audio playback**.
3. **Interactive Practice & Assessment (`exercise`):** Supports four exercise kinds (`multiple_choice`, `audio_match`, `particle_fill`, `sentence_build`) split between practice prompts and a final Quick Assessment Check. Every submission gives immediate character reaction (`celebrating` on correct, `encouraging` on incorrect with explanation and retry).
4. **Celebration (`celebration`):** Animated victory card featuring celebratory Mochi artwork, `CelebrationBurst`, XP earned, accuracy percentage, newly unlocked quests, newly unlocked achievements, and direct navigation to the next lesson or back to the map.

---

## 4. Pure Progression & FSRS Engine (`src/utils/progression.ts` barrel, `src/utils/fsrsEngine.ts`, `src/utils/reviewCatalog.ts`)

`src/utils/progression.ts` re-exports four cohesive, acyclic modules (`progressionDates.ts`, `progressionCore.ts`, `progressionAwards.ts`, `progressionReviews.ts`) so existing callers keep stable imports. All learning and scheduling rules are pure, deterministic functions independent from React and covered by `node:test` unit tests:
- **`fsrsEngine.ts` (`ts-fsrs`):** Wraps the official `ts-fsrs` scheduler (`fsrs`, `generatorParameters`, `createEmptyCard`, `State`, `Rating`) for card creation, difficulty/stability tracking, `Learning`/`Review`/`Relearning` transitions, 4-rating interval previews (`Again=1`, `Hard=2`, `Good=3`, `Easy=4`), configurable `desiredRetention` (`0.75`–`0.97`), timezone-safe local day boundaries (`getLocalDayBounds`, `classifyFsrsCardSchedule`), non-destructive legacy card migration (`migrateLegacyReviewEntry`), and honest review statistics (`computeFsrsStatistics`).
- **`reviewCatalog.ts`:** Unifies Lesson `reviewSeeds`, Vocabulary, Grammar, Kanji, and Kana into a single deduplicated catalog (`isCatalogItemAlreadyEnrolled`) so studying any domain can enroll FSRS cards without creating duplicate entries.
- **`computeLessonStatuses` & `computeRegionStatus`:** Derives `completed`, `active`, `available`, and `locked` states from completed prerequisites without hardcoding progress in JSX.
- **`recordLessonCompletion`, `toggleKanaMastery`, `recordKanjiStudyAttempt`:** Calculate XP/accuracy, auto-enroll newly encountered seeds/Kana/Kanji into the FSRS queue (preserving existing cards), unlock lessons, and evaluate achievements.
- **`recordReviewResult` & `getReviewDeck`:** Grade cards with any FSRS rating (`1..4`), append real review logs to `reviewHistory`, sort the deck by overdue/due-now/new priority, and update review XP.
- **`computeTrackProgress`:** Aggregates real completion metrics across Foundation, N5, N4, and N3.

---

## 5. Audio & Pronunciation Engine (`src/utils/audio.ts` + `src/utils/studyLogic.ts`)

- **Japanese Speech (`speakJapanese`):** Uses the browser Web Speech API (`speechSynthesis`) targeting `ja-JP` voices with normal (`0.96×`) and slow (`0.72×`) playback speeds and graceful fallback timers when voices are unavailable.
- **Feedback Chimes (`playFeedbackTone`):** Lightweight Web Audio API synthesized tones for taps, correct answers, gentle retries, and pentatonic celebration arpeggios.
- **Pitch-Accent Visualizer:** Reuses `buildPitchContour` (`src/utils/studyLogic.ts`) inside `SpeakingView` to render interactive Tokyo pitch-accent curves (`Heiban`, `Atamadaka`, `Nakadaka`, `Odaka`).

---

## 6. Hybrid Persistence Layer (`src/services/progressRepository.ts`, `guestProgressStorage.ts`, `progressReconciliation.ts`)

Guest localStorage/cache serialization lives in `guestProgressStorage.ts`, authenticated hydration/offline fallback logic lives in `progressReconciliation.ts`, and `progressRepository.ts` coordinates the async `ProgressRepository` contract and re-exports all helpers:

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
  4. `004_community_library_schema.sql` — Community Resource Library schema, constraints, and indexes (`community_moderators`, `community_resources`, `resource_bookmarks`, `resource_reports`).
  5. `005_community_library_functions.sql` — Community Library triggers and moderator/download RPC functions.
  6. `006_community_library_rls_and_storage.sql` — Community Library RLS policies and private `community-resources` Storage bucket policies.

---

## 8. Guest-to-Account Migration (`src/utils/progressMigration.ts`, `src/components/auth/MigrationModal.tsx`)

When a guest signs up or logs in with local progress:
1. Reads local guest progress (`koto_adventure_progress_v1`) and checks `hasMeaningfulProgress(localProgress)`.
2. Queries `SupabaseProgressRepository.loadCloudSnapshot()` to determine whether cloud progress already exists.
3. **If cloud progress exists:** Presents `MigrationModal` comparing local vs. cloud progress and offering **Merge Progress (Recommended)** or **Use Cloud Progress Only**.
4. **If no cloud progress exists:** Offers **Save Guest Progress to Cloud** or **Start Fresh in Cloud**.
5. **Anti-Duplication (`mergeLearnerProgress`):** Deduplicates completed lessons, counts, review cards, and unlocked achievements, keeping the highest best accuracy/strength per item and awarding XP only for non-overlapping completions.
6. **Crash-Safe Commit Order:** Local guest progress is cleared (`clearGuestLocalProgress()`) only *after* the cloud save succeeds; if saving fails (e.g. network offline), local data stays intact and the user can retry.

---

## 9. Assets, TypeScript Settings, CI & Deferred Decomposition

- **Static Artwork (`public/images/`):** All 7 active illustrations are served as optimized WebP files (`1.40 MB` total, down from `6.99 MB` JPEGs) referenced via `/images/*.webp` in `src/data/assets.ts`. Vite copies `public/` natively without any custom asset-copy plugin.
- **TypeScript Strictness (`tsconfig.json`):** Enabled incremental flags: `noImplicitAny`, `strictNullChecks`, `noFallthroughCasesInSwitch`, `noImplicitReturns`, `noUnusedLocals`, `noUnusedParameters`, and `forceConsistentCasingInFileNames` (not full `strict: true`).
- **Continuous Integration (`.github/workflows/ci.yml`):** GitHub Actions workflow running `bun install --frozen-lockfile`, `bun run typecheck`, `bun run test` (13 test files via `tsx --test`), and `bun run build` with no secrets required.
- **Deferred Decomposition Review:** `App.tsx` (`972` lines), `PracticeView.tsx` (`1,726` lines), `KanjiCenterView.tsx` (`1,346` lines), and `SpeakingView.tsx` (`1,044` lines) retain cohesive view-local state after prior extractions (`app/lazyViews.tsx`, `ReadingStudioPanel.tsx`, `KanjiTimedSprintPanel.tsx`, `KanjiAssessmentPanel.tsx`). Further splitting was intentionally deferred to avoid excessive prop-drilling or speculative abstractions.
