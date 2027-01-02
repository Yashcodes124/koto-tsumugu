# Architecture

KOTO is a client-side **React 19 + TypeScript + Vite 8** single-page application styled with **Tailwind CSS v4** and backed directly by **Supabase Auth, PostgreSQL (raw SQL migrations, zero ORMs), and private Supabase Storage**. Learners can study completely offline as a Guest and optionally sign in to synchronize progress and participate in the moderated Community Library.

---

## 1. Tech Stack & Runtime Boundaries

| Layer | Choice | Version (`package.json`) | Rationale |
| :--- | :--- | :--- | :--- |
| UI Runtime | React | `^19.0.1` | Functional components & hooks |
| Language | TypeScript | `^7.0.2` | `noImplicitAny`, `strictNullChecks`, `noImplicitReturns`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch` |
| Bundler | Vite | `^8.3.0` | Fast ES module builds (`dist/` static output) |
| Styling | Tailwind CSS + `@tailwindcss/vite` | `^4.3.3` | Design tokens via `@theme` in `src/index.css` |
| Motion | `motion` (`motion/react`) | `^12.23.24` | Compositor-only transitions respecting `prefers-reduced-motion` |
| Icons | `lucide-react` | `^0.546.0` | Consistent vector UI iconography |
| Spaced Repetition | `ts-fsrs` | `^6.0.1` | Deterministic FSRS memory scheduling |
| Cloud Client | `@supabase/supabase-js` | `^2.120.0` | Direct PKCE auth, PostgREST RLS queries, RPCs, signed Storage URLs |
| Tests | Node `node:test` via `tsx` | `tsx ^4.21.0` | Pure logic & controller unit/integration tests (14 files, 135 tests) |

There is **no custom Node.js backend, no ORM (Prisma/Drizzle/etc.), and no AI/LLM runtime dependency**. Static curriculum data lives under `src/data/` so learning views render without database round-trips.

---

## 2. Repository Layout

```text
.
├── .github/workflows/ci.yml     # Bun 1.4.5: install, typecheck, test, build
├── .env.example                 # Public VITE_* placeholder contract (no secrets)
├── public/images/               # 7 optimized WebP illustrations (1.40 MB total)
├── supabase/
│   ├── migrations/              # Raw PostgreSQL SQL migrations 001–006
│   ├── templates/               # 5 branded HTML auth email templates
│   └── verification/            # Read-only preflight/postflight SQL & live RLS matrix
├── docs/
│   ├── assets/                  # Real Chromium screenshots (desktop & mobile)
│   └── *.md                     # This documentation suite
└── src/
    ├── App.tsx                  # Root orchestration, auth hydration, tab routing
    ├── main.tsx                 # React 19 root mount
    ├── index.css                # Tailwind v4 @theme tokens & tactile utilities
    ├── app/lazyViews.tsx        # Code-split secondary views via React.lazy
    ├── lib/supabaseClient.ts    # Public env reader & PKCE Supabase client factory
    ├── types/                   # adventure, auth, community, curriculum, koto
    ├── data/                    # Bundled curriculum, kana, vocab, grammar, kanji, exams
    ├── components/
    │   ├── layout/AppShell.tsx  # Desktop sidebar + mobile slim header & bottom nav
    │   ├── views/               # Home, JourneyMap, KanjiCenter, Practice, Speaking, Review, CommunityLibrary, Profile
    │   ├── lesson/              # LessonRunnerView
    │   ├── assessment/          # JlptExamCenter
    │   ├── auth/                # AuthModal, MigrationModal
    │   ├── kanji/               # KanjiStrokeAnimator, KanjiAssessmentPanel, KanjiTimedSprintPanel
    │   ├── library/             # ResourceDetailModal, ResourceUploadModal, ModerationQueuePanel, SupplementaryResourcesBar
    │   ├── practice/            # KanaStudio, ReadingStudioPanel, StrokeTracingPad
    │   ├── character/           # CompanionAvatar
    │   └── ui/                  # AdventureMotion, IllustrationIcons, NotificationProvider
    ├── services/
    │   ├── authService.ts       # Email/password, Google OAuth, OTP, profile result classification
    │   ├── authHydration.ts     # AuthHydrationController (token-guarded state machine)
    │   ├── guestProgressStorage.ts
    │   ├── progressReconciliation.ts
    │   ├── progressRepository.ts # GuestProgressRepository & SupabaseProgressRepository
    │   └── communityRepository.ts # Classified Supabase error handling & Storage cleanup
    └── utils/
        ├── authRedirect.ts      # Safe redirect origin resolver & URL parameter scrubber
        ├── communityValidation.ts # File extension/MIME/size & URL safety checks
        ├── fsrsEngine.ts        # ts-fsrs card scheduling wrapper
        ├── kanjiEngine.ts & kanjiVg.ts
        ├── notificationQueue.ts # Deduplicated, capped toast queue state machine
        ├── optionOrder.ts       # FNV-1a seeded deterministic quiz option shuffling
        ├── progression*.ts      # Ranks, XP, streaks, daily goals, achievements, reviews
        ├── progressMigration.ts # Payload sanitization & guest/cloud merge
        ├── reviewCatalog.ts     # 886-item FSRS review catalog builder
        ├── studyLogic.ts        # Kana/drill logic
        ├── audio.ts             # Browser ja-JP Web Speech synthesis wrapper
        └── writingEvaluator.ts  # Deterministic substring cues (not AI grading)
```

---

## 3. Navigation & Lazy Loading

`AppShell.tsx` renders **8 primary tabs**:

1. `Home` (`HomeView`)
2. `Learning Journey` (`JourneyMapView`)
3. `Kanji Center` (`KanjiCenterView`)
4. `Practice` (`PracticeView`)
5. `Speaking` (`SpeakingView`)
6. `Review` (`ReviewView`)
7. `Community Library` (`CommunityLibraryView`)
8. `Profile` (`ProfileView`)

Secondary views are lazy-loaded through `src/app/lazyViews.tsx` to keep initial startup focused on `Home` while preserving fast in-app switching. Note that the production Vite build currently emits a chunk-size warning on the main bundle (`index-*.js` ~`1,695 kB` before gzip) because bundled curriculum data and core modules remain in the primary graph; further code-splitting of level data banks is optional future work.

---

## 4. Persistence Abstraction & Cache Isolation

KOTO separates guest storage from authenticated user caches so switching accounts on a shared browser cannot expose another learner's progress:

- **Guest storage key:** `koto_adventure_progress_v1` (`GuestProgressRepository`).
- **Per-user isolated cache key:** `koto_adventure_progress_user_v1:<uid>` (`SupabaseProgressRepository`).
- **Orphan recovery:** In `SupabaseProgressRepository.loadCloudSnapshot()`, if `learner_progress.progress_data` is absent while `review_cards` or `review_logs` rows exist, KOTO synthesizes a base snapshot (`createInitialProgress()` with `this.displayName`) and merges those orphan records instead of returning `null`. When all three tables are empty, it still returns `null` so new accounts can receive the guest-to-account migration prompt.
- **Payload validation:** Cloud and local snapshots pass through `sanitizeProgressPayload()` before hydration to guard against malformed JSON or unexpected shapes.

---

## 5. Auth Hydration, Profile Classification & Guest Migration Flow

`AuthHydrationController` (`src/services/authHydration.ts`) coordinates session startup, account switches, profile fetch fallback handling, and guest migration using monotonically guarded tokens so stale async responses from a previous account are discarded.

```mermaid
sequenceDiagram
  autonumber
  participant App as App.tsx
  participant Ctrl as AuthHydrationController
  participant Auth as authService.ts
  participant Repo as SupabaseProgressRepository
  participant DB as Supabase PostgreSQL

  App->>Ctrl: hydrateAuthenticatedSession(session)
  Ctrl->>Auth: fetchOrEnsureUserProfileResult(user)
  Auth->>DB: SELECT profiles (self-heal UPSERT if missing)
  DB-->>Auth: ProfileFetchResult (5-way status)
  alt status = select_error | upsert_error | not_configured
    Ctrl-->>App: Keep session + isolated cache; syncStatus='error' (never false 'synced')
  else status = retrieved | self_healed
    Ctrl->>Repo: loadCloudSnapshot()
    Repo->>DB: SELECT learner_progress, review_cards, review_logs
    DB-->>Repo: Cloud snapshot (or orphan-recovered snapshot / null)
    alt Guest progress exists on device
      Ctrl-->>App: Open MigrationModal (Merge / Use Cloud / Save Guest)
    else No guest conflict
      Ctrl-->>App: Hydrate user cache; syncStatus='synced'
    end
  end
```

### Five-Way `ProfileFetchStatus`
- `retrieved` — Profile row loaded from `public.profiles`.
- `self_healed` — Missing row created safely via `UPSERT`.
- `not_configured` — Supabase env vars missing.
- `select_error` — `SELECT` on `public.profiles` failed.
- `upsert_error` — Self-heal `UPSERT` failed.

On any fallback error (`not_configured`, `select_error`, `upsert_error`), KOTO keeps the user signed in with their isolated local cache, surfaces `syncStatus: 'error'` and `syncError`, avoids misleading `'synced'` indicators on subsequent saves/resets/migrations, and retries on manual sync or clears on a successful display-name update.

---

## 6. Error Classification (`communityRepository.ts`)

Community Library repository operations classify failures explicitly rather than swallowing errors or blaming missing setup:

- **Missing schema/tables:** PostgreSQL `42P01` / PostgREST `PGRST205`
- **Session expired / unauthorized:** HTTP `401` / PostgREST `PGRST301`
- **Permission / RLS denial:** PostgreSQL `42501` / HTTP `403`
- **Network / unexpected errors:** surfaced cleanly without empty-state masking
- **Fail-closed moderation check:** On moderator-check failure, `isModerator` stays `false` while surfacing the error explicitly.
- **Upload cleanup safety:** Failed metadata inserts trigger orphan Storage deletion checks; owner deletes verify removed DB rows (`.select('id')`) before deleting the Storage object.
- **Non-fatal download counter:** Rejected `increment_resource_download` calls do not block signed URLs or external links from opening.

---

## 7. Automated Test Suite & CI

`.github/workflows/ci.yml` runs on `push` to `main`/`master` and on every `pull_request` using `oven-sh/setup-bun@v2` (`bun-version: 1.4.5`):

```bash
bun install --frozen-lockfile
bun run typecheck
bun run test
bun run build
```

The 14 automated test files execute via `tsx --test` (**135 / 135** tests passing in the last verified run):

| Category | Test Files |
| :--- | :--- |
| **Curriculum & Assets** | `src/data/curriculum.test.ts`, `src/data/kanji.test.ts`, `src/utils/kanjiVg.test.ts`, `src/utils/learningResources.test.ts` |
| **Core Engines & UI** | `src/utils/fsrsEngine.test.ts`, `src/utils/notificationQueue.test.ts`, `src/utils/progression.test.ts`, `src/utils/progressMigration.test.ts`, `src/utils/studyLogic.test.ts`, `src/utils/writingEvaluator.test.ts` |
| **Auth & Sync** | `src/utils/authRedirect.test.ts`, `src/services/authHydration.test.ts`, `src/services/progressRepository.test.ts` |
| **Community Library** | `src/services/communityLibrary.test.ts` |

Note: `package.json` uses `bun run typecheck` (`tsc --noEmit`); there is no separate ESLint script configured.
