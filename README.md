# KOTO — Japanese Adventure Learning

**KOTO** (言葉) is an interactive Japanese adventure language-learning application inspired by the playful clarity of Duolingo, the structured Japanese pedagogy of LingoDeer, and classic Japanese RPG world exploration.

Learners travel across an illustrated Japanese world alongside **Mochi** (モチ) and a recurring cast of original local guides—progressing from **Hiragana Harbor** and **Katakana Market** through **Foundation Village**, **N5 Sakura District**, **N4 Kyoto**, and **N3 Mountain Journey**—with seamless guest learning and optional **Supabase Authentication & Cloud Progress Synchronization**.

---

## Product Highlights

- **Original Illustrated World & Cast:** Original illustrated world map, companion portraits (default & celebratory), and Japanese environments served as optimized WebP static assets from `public/images/` (`1.40 MB` total, down from `6.99 MB` JPEGs) paired with four recurring guides (*Mochi*, *Hana*, *Ren*, *Sora*).
- **Responsive Adventure Navigation:** Desktop left navigation rail and mobile compact header + bottom tab bar covering **Home**, **Learning Journey**, **Kanji Center**, **Practice**, **Speaking**, **Review**, **Community Library**, and **Profile**.
- **Supabase Authentication & Cloud Persistence (Zero ORMs):**
  - Email/password registration, login, password reset + in-app password update (`PASSWORD_RECOVERY`), PKCE & `token_hash` callback handling, session restoration across page reloads, and inline logout confirmation.
  - **Guest Learning First:** Learners can explore and complete lessons immediately without registering (`LocalStorageProgressRepository` / `GuestProgressRepository` using key `koto_adventure_progress_v1`).
  - **Safe Guest-to-Account Migration:** Detects local guest progress on sign-in, compares it against existing cloud progress, and presents `MigrationModal` so learners choose to migrate, merge (deduplicating completed lessons, XP, and reviews), or keep cloud data—never silently overwriting cloud records.
  - **Raw PostgreSQL SQL Architecture:** Uses `@supabase/supabase-js` with parameterized PostgREST queries, atomic `SECURITY INVOKER` PostgreSQL RPCs (`record_review_attempt`, `reset_learner_progress`), and strict `auth.uid()` Row Level Security policies.
  - **Configurable Redirects & Branded Emails:** Resolves confirmation/recovery redirects from `VITE_APP_URL` or live browser origin (never hardcoding `localhost` in production) and includes KOTO-branded HTML templates under `supabase/templates/`.
- **Interactive Japanese Adventure Curriculum (Foundation → JLPT N3):**
  - **36** playable structured lessons across **6** map regions (`Foundation: 12, N5: 8, N4: 8, N3: 8`), complete Kana Learning Studio, **306** vocabulary entries (`Foundation: 20, N5: 125, N4: 145, N3: 16`), **81** grammar patterns (`Foundation: 5, N5: 24, N4: 46, N3: 6`), **235** Kanji across **47** units (`N5: 105 / 21 units, N4: 100 / 20 units, N3: 30 / 6 units`) with **56** verified KanjiVG CC BY-SA 3.0 vector stroke-path entries (**179** Guided Sequence fallback), Practice Dojo (**37** graded Reading passages, **39** Guided Writing prompts, **658** practice questions), Speaking Studio (**21** RPG conversations, **12** Tokyo pitch-accent words, **43** Listening dialogues), **FSRS-Powered Spaced-Repetition Review Sanctuary** (`ts-fsrs`), **Community Resource Library** (with **10** verified curated external learning links & zero fabricated counters), and Timed JLPT Examination Center.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | React 19 + TypeScript |
| Build & Dev Server | Vite 8 (`port 3000`) |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`, `@theme` tokens in `src/index.css`) |
| Motion | `motion` (`motion/react` with `<MotionConfig reducedMotion="user">`) |
| Icons | `lucide-react` + custom SVG adventure emblems (`IllustrationIcons.tsx`) |
| Audio | Web Speech API (`ja-JP` normal & slow speed) + Web Audio API feedback chimes |
| Fonts | Google Fonts — *Outfit*, *Zen Maru Gothic*, *IBM Plex Mono* |
| Auth & Cloud Database | `@supabase/supabase-js` + Supabase Auth + Raw PostgreSQL SQL & RLS (Zero ORMs) |
| Persistence Abstraction | `ProgressRepository` (`LocalStorageProgressRepository` for guests, `SupabaseProgressRepository` for signed-in users) |
| Spaced Repetition | Official `ts-fsrs` FSRS engine (`fsrsEngine.ts`) + multi-domain `reviewCatalog.ts` |
| Unit Testing | Node built-in `node:test` + `node:assert/strict` executed via `tsx` |

---

## Environment Configuration

Configure your public Supabase browser credentials in `.env` (see `.env.example`):

```env
VITE_SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
VITE_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
# Or use VITE_SUPABASE_PUBLISHABLE_KEY="YOUR_SUPABASE_PUBLISHABLE_KEY"
# Optional: set explicitly for production auth redirects; leave blank to use live browser origin
VITE_APP_URL=""
```

> **Security Rule:** Never expose Supabase `service_role` keys, PostgreSQL connection strings, database passwords, or SMTP credentials in `VITE_*` variables or frontend code.

---

## Folder Structure

```text
.
├── .env.example                                # Public browser env template (zero secrets)
├── index.html                                  # Entry HTML, metadata & Google Fonts
├── package.json                                # Scripts & dependencies
├── vite.config.ts                              # Vite + Tailwind v4 configuration
├── .github/workflows/ci.yml                    # GitHub Actions CI (frozen install, typecheck, tests, build)
├── public/images/                              # 7 optimized static WebP illustrations (1.40 MB total)
├── supabase/
│   ├── migrations/
│   │   ├── 001_initial_schema.sql              # profiles, learner_progress, review_cards, review_logs
│   │   ├── 002_functions_and_triggers.sql      # updated_at, handle_new_user, record_review_attempt, reset_learner_progress
│   │   ├── 003_rls_policies.sql                # Role hygiene & auth.uid() RLS policies
│   │   ├── 004_community_library_schema.sql    # Community Library schema
│   │   ├── 005_community_library_functions.sql # Community Library triggers & moderator RPCs
│   │   └── 006_community_library_rls_and_storage.sql
│   └── templates/
│       ├── confirm_signup.html                 # KOTO-branded Supabase confirmation email
│       └── reset_password.html                 # KOTO-branded Supabase password recovery email
├── docs/
│   ├── DESIGN_SYSTEM.md                        # Daylight Adventure tokens, typography, art & motion
│   ├── ARCHITECTURE.md                         # App shell, curriculum, auth, cloud sync & migration
│   ├── DATABASE.md                             # Raw PostgreSQL tables, constraints, triggers, RPCs & RLS
│   ├── SUPABASE_SETUP.md                       # Step-by-step Supabase project configuration guide
│   ├── COMMUNITY_LIBRARY.md                    # Community Library workflow, moderation & persistence notes
│   ├── LEARNING_RESOURCES.md                   # Verified free/freemium/open-license external catalog & KanjiVG coverage
│   ├── COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md # Unapplied SQL proposal for FTS RPC & saved external bookmarks
│   ├── MIGRATION_007_PROPOSAL.md               # Unapplied SQL proposal for RPC concurrency & idempotency
│   ├── AUTH_AND_EMAIL_BRANDING.md              # Redirect handling, callback UX, email templates & SMTP
│   └── PROGRESS_LOG.md                         # Milestone-by-milestone build & verification log
└── src/
    ├── app/
    │   └── lazyViews.tsx                       # Lazy-loaded route view registrations & loading fallback
    ├── lib/
    │   └── supabaseClient.ts                   # Centralized PKCE Supabase browser client
    ├── data/
    │   ├── learningResources.ts                # Verified curated free/freemium/open-license resource catalog (10 sites)
    │   ├── communityResources.ts               # Community categories, formats & curated catalog adapter
    │   └── kanji/strokePaths.ts                # 56 verified KanjiVG CC BY-SA 3.0 vector stroke entries
    ├── services/
    │   ├── authService.ts                      # Auth flows, duplicate guards, callbacks & profile CRUD
    │   ├── guestProgressStorage.ts             # Guest localStorage & user cache serialization/validation
    │   ├── progressReconciliation.ts           # Authenticated cloud hydration & offline fallback logic
    │   ├── progressRepository.ts               # ProgressRepository, GuestProgressRepository & SupabaseProgressRepository
    │   └── communityRepository.ts              # Community Resource Library repository (sanitized ILIKE search + pagination)
    ├── utils/
    │   ├── fsrsEngine.ts                       # Pure ts-fsrs scheduler, timezone bounds & honest stats
    │   ├── reviewCatalog.ts                    # Deduplicated Vocabulary/Grammar/Kanji/Kana/Lesson catalog
    │   ├── progressionDates.ts                 # Local date & streak helpers
    │   ├── progressionCore.ts                  # Initial state, status derivation, deck & XP/rank helpers
    │   ├── progressionAwards.ts                # Lesson, practice, Kanji, reading, writing & listening awards
    │   ├── progressionReviews.ts               # FSRS enrollment & review grading handlers
    │   ├── progression.ts                      # Backward-compatible barrel re-exporting progression* modules
    │   ├── progressMigration.ts                # Sanitization & anti-duplication cloud/guest merge engine
    │   ├── kanjiVg.ts                          # KanjiVG SVG extraction, validation & coverage reporting
    │   ├── authRedirect.ts                     # Safe redirect resolver, callback parser & URL scrubber
    │   └── *.test.ts                           # Deterministic node:test unit tests
    └── components/
        ├── auth/
        │   ├── AuthModal.tsx                   # Login, Register, Forgot Password & Update Password modal
        │   └── MigrationModal.tsx              # Guest-to-account migration & merge chooser
        ├── kanji/                              # KanjiStrokeAnimator, KanjiTimedSprintPanel, KanjiAssessmentPanel
        ├── practice/                           # KanaStudio, ReadingStudioPanel, StrokeTracingPad
        ├── library/                            # ResourceDetailModal, ResourceUploadModal, ModerationQueuePanel, SupplementaryResourcesBar
        ├── layout/AppShell.tsx                 # Responsive rail/nav, sync indicators & auth callback banner
        └── views/                              # Home, JourneyMap, KanjiCenter, Practice, Speaking, Review, Library, Profile
```

---

## Local Setup & Commands

The project lockfile is `bun.lock` (**Bun** primary; `npm` commands remain compatible):

```bash
# Install dependencies reproducibly (recommended with bun.lock)
bun install --frozen-lockfile

# Start local development server (http://localhost:3000)
bun run dev

# Type-check with TypeScript (noImplicitAny + incremental strict flags; not full strict: true)
bun run typecheck

# Run full unit test suite (13 test files via tsx + node:test)
bun run test

# Production build & local preview
bun run build
bun run preview
```

> **CI & Linting:** `.github/workflows/ci.yml` runs `bun install --frozen-lockfile`, `bun run typecheck`, `bun run test`, and `bun run build` on push (`main`/`master`) and pull requests with zero Supabase secrets required. Note: `typecheck` runs `tsc --noEmit`; ESLint is intentionally not installed.

---

## Documentation Index

- **[`docs/LEARNING_RESOURCES.md`](./docs/LEARNING_RESOURCES.md)** — Verified curated external Japanese-learning resources, license/access disclosures, KanjiVG stroke-path coverage (56/235), and asset pipeline notes.
- **[`docs/COMMUNITY_LIBRARY.md`](./docs/COMMUNITY_LIBRARY.md)** — Community uploads, private storage, moderation, reporting, and honest session-pin vs. DB-bookmark behavior.
- **[`docs/COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md`](./docs/COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md)** — Unapplied SQL proposal for server-side FTS RPC and persistent curated resource bookmarks.
- **[`docs/SUPABASE_SETUP.md`](./docs/SUPABASE_SETUP.md)** — Connecting your Supabase project, environment variables, migrations `001`–`006`, and Auth URL configuration.
- **[`docs/AUTH_AND_EMAIL_BRANDING.md`](./docs/AUTH_AND_EMAIL_BRANDING.md)** — Configurable redirects, PKCE/recovery callbacks, KOTO HTML email templates, and Custom SMTP setup.
- **[`docs/DATABASE.md`](./docs/DATABASE.md)** — Full PostgreSQL schema, triggers, atomic RPCs, and `auth.uid()` RLS security reference.
- **[`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)** — Navigation structure, decomposed modules, progression engine, authentication lifecycle, and hybrid persistence layer.
- **[`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md)** — Daylight Adventure color system, typography, tactile RPG buttons, and motion guidelines.
- **[`docs/PROGRESS_LOG.md`](./docs/PROGRESS_LOG.md)** — Complete milestone history and honest verification log.
