# KOTO — Japanese Adventure Learning

**KOTO** (言葉) is an interactive Japanese adventure language-learning application inspired by the playful clarity of Duolingo, the structured Japanese pedagogy of LingoDeer, and classic Japanese RPG world exploration.

Learners travel across an illustrated Japanese world alongside **Mochi** (モチ) and a recurring cast of original local guides—progressing from **Hiragana Harbor** and **Katakana Market** through **Foundation Village**, **N5 Sakura District**, **N4 Kyoto**, and **N3 Mountain Journey**—with seamless guest learning and optional **Supabase Authentication & Cloud Progress Synchronization**.

---

## Product Highlights

- **Original Illustrated World & Cast:** Custom Gemini-generated anime-inspired world map, companion portraits (default & celebratory), and illustrated Japanese environments paired with four recurring guides (*Mochi*, *Hana*, *Ren*, *Sora*).
- **Responsive Adventure Navigation:** Desktop left navigation rail and mobile compact header + bottom tab bar covering **Home**, **Learning Journey**, **Kanji Center**, **Practice**, **Speaking**, **Review**, **Community Library**, and **Profile**.
- **Supabase Authentication & Cloud Persistence (Zero ORMs):**
  - Email/password registration, login, password reset + in-app password update (`PASSWORD_RECOVERY`), PKCE & `token_hash` callback handling, session restoration across page reloads, and inline logout confirmation.
  - **Guest Learning First:** Learners can explore and complete lessons immediately without registering (`LocalStorageProgressRepository` / `GuestProgressRepository` using key `koto_adventure_progress_v1`).
  - **Safe Guest-to-Account Migration:** Detects local guest progress on sign-in, compares it against existing cloud progress, and presents `MigrationModal` so learners choose to migrate, merge (deduplicating completed lessons, XP, and reviews), or keep cloud data—never silently overwriting cloud records.
  - **Raw PostgreSQL SQL Architecture:** Uses `@supabase/supabase-js` with parameterized PostgREST queries, atomic `SECURITY INVOKER` PostgreSQL RPCs (`record_review_attempt`, `reset_learner_progress`), and strict `auth.uid()` Row Level Security policies.
  - **Configurable Redirects & Branded Emails:** Resolves confirmation/recovery redirects from `VITE_APP_URL` or live browser origin (never hardcoding `localhost` in production) and includes KOTO-branded HTML templates under `supabase/templates/`.
- **Interactive Japanese Adventure Curriculum (Foundation → JLPT N3):**
  - 36 playable structured lessons across 6 map regions, complete Kana Learning Studio, **176+ curated vocabulary entries (124 N5-oriented)**, **37 structured grammar patterns (20 N5-oriented)**, **165-character Dedicated Kanji Learning Center (105 N5-oriented across 21 units, with KanjiVG stroke animation & tracing)**, Practice Dojo (**17 graded Reading passages including 14 N5**, **17 Guided Writing prompts including 12 N5**), Speaking Studio (9 RPG conversations, Tokyo pitch-accent visualizer, **25 Listening dialogues including 16 N5**), **FSRS-Powered Spaced-Repetition Review Sanctuary** (`ts-fsrs` across Vocabulary, Grammar, Kanji, Kana & Lesson seeds), Community Resource Library, and Timed JLPT Examination Center.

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
├── vite.config.ts                              # Vite + Tailwind v4 + asset copy plugin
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
│   ├── AUTH_AND_EMAIL_BRANDING.md              # Redirect handling, callback UX, email templates & SMTP
│   └── PROGRESS_LOG.md                         # Milestone-by-milestone build & verification log
└── src/
    ├── lib/
    │   └── supabaseClient.ts                   # Centralized PKCE Supabase browser client
    ├── services/
    │   ├── authService.ts                      # Auth flows, duplicate guards, callbacks & profile CRUD
    │   ├── progressRepository.ts               # ProgressRepository, LocalStorageProgressRepository & SupabaseProgressRepository
    │   └── communityRepository.ts              # Community Resource Library repository
    ├── utils/
    │   ├── fsrsEngine.ts                       # Pure ts-fsrs scheduler, timezone bounds & honest stats
    │   ├── reviewCatalog.ts                    # Deduplicated Vocabulary/Grammar/Kanji/Kana/Lesson catalog
    │   ├── progression.ts                      # Pure unlock rules, XP/rank curve, review deck & achievements
    │   ├── progressMigration.ts                # Sanitization & anti-duplication cloud/guest merge engine
    │   ├── authRedirect.ts                     # Safe redirect resolver, callback parser & URL scrubber
    │   └── *.test.ts                           # Deterministic node:test unit tests
    └── components/
        ├── auth/
        │   ├── AuthModal.tsx                   # Login, Register, Forgot Password & Update Password modal
        │   └── MigrationModal.tsx              # Guest-to-account migration & merge chooser
        ├── layout/AppShell.tsx                 # Responsive rail/nav, sync indicators & auth callback banner
        └── views/                              # Home, JourneyMap, KanjiCenter, Practice, Speaking, Review, Library, Profile
```

---

## Local Setup & Commands

```bash
# Install dependencies
npm install

# Start local development server (http://localhost:3000)
npm run dev

# Type-check with TypeScript
npm run lint

# Run full unit test suite
npx --yes tsx --test \
  src/utils/fsrsEngine.test.ts \
  src/utils/progression.test.ts \
  src/utils/progressMigration.test.ts \
  src/utils/studyLogic.test.ts \
  src/utils/authRedirect.test.ts \
  src/data/curriculum.test.ts \
  src/data/kanji.test.ts \
  src/services/communityLibrary.test.ts

# Production build
npm run build
```

---

## Documentation Index

- **[`docs/SUPABASE_SETUP.md`](./docs/SUPABASE_SETUP.md)** — Connecting your Supabase project, environment variables, and Auth URL configuration.
- **[`docs/AUTH_AND_EMAIL_BRANDING.md`](./docs/AUTH_AND_EMAIL_BRANDING.md)** — Configurable redirects, PKCE/recovery callbacks, KOTO HTML email templates, and Custom SMTP setup.
- **[`docs/DATABASE.md`](./docs/DATABASE.md)** — Full PostgreSQL schema, triggers, atomic RPCs, and `auth.uid()` RLS security reference.
- **[`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)** — Navigation structure, progression engine, authentication lifecycle, and hybrid persistence layer.
- **[`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md)** — Daylight Adventure color system, typography, tactile RPG buttons, and motion guidelines.
- **[`docs/PROGRESS_LOG.md`](./docs/PROGRESS_LOG.md)** — Complete milestone history and honest verification log.
