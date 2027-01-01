# KOTO Build & Progress Log

Living milestone tracker for **KOTO — Japanese Adventure Learning**. Updated in place as each milestone is completed and verified.

---

## Phase A1 — Authentication & Deployment Readiness (`Implemented Locally — External Config & Live Verification Pending`)

**Date:** 2027-01-01  
**Goal:** Add Google OAuth via Supabase Auth PKCE without replacing existing auth or touching migrations/hosted SQL, review email authentication flows, add KOTO-branded companion Supabase email templates, verify redirect/environment handling, evaluate deployment readiness (Cloudflare Pages vs Cloud Run), and document manual Supabase/Google Cloud configuration honestly.

### 1. Source Files Inspected
- `src/services/authService.ts`, `src/services/authHydration.ts`, `src/services/authHydration.test.ts`
- `src/components/auth/AuthModal.tsx`, `src/App.tsx`, `src/utils/authRedirect.ts`, `src/utils/authRedirect.test.ts`
- `src/lib/supabaseClient.ts`, `.env.example`, `package.json`, `vite.config.ts`
- `supabase/templates/confirm_signup.html`, `supabase/templates/reset_password.html`
- `docs/AUTH_AND_EMAIL_BRANDING.md`, `docs/SUPABASE_SETUP.md`

### 2. Files Modified / Added
- **Modified:** `src/utils/authRedirect.ts`, `src/services/authService.ts`, `src/services/authHydration.ts`, `src/components/auth/AuthModal.tsx`, `.env.example`
- **Added templates (local, not deployed to Supabase Dashboard):** `supabase/templates/change_email.html`, `supabase/templates/magic_link.html`, `supabase/templates/reauthenticate.html`
- **Tests:** `src/utils/authRedirect.test.ts`, `src/services/authHydration.test.ts`
- **Docs:** `docs/AUTH_AND_EMAIL_BRANDING.md`, `docs/SUPABASE_SETUP.md`, `docs/PROGRESS_LOG.md`

### 3. Exact Implementation Changes
- **Google OAuth (`src/services/authService.ts`, `src/utils/authRedirect.ts`, `src/components/auth/AuthModal.tsx`):** Added `AuthFlowType` `'oauth'`, `signInWithGoogle()` using `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo, queryParams: { prompt: 'select_account' } } })`, safe dynamic redirect resolution (`/?auth_flow=oauth`), duplicate in-flight lock (`oauth:google` + modal `oauthLockRef`/`oauthLoading`), explicit error mappings (disabled provider, redirect mismatch, cancellation, network/unconfigured), and a matching KOTO **Continue with Google** button + divider on Log In / Create Account tabs (disabled when Supabase is unconfigured or busy).
- **Callback & Metadata Handling (`src/services/authService.ts`, `src/services/authHydration.ts`):** Added dedicated callback notices for `oauth` (success, empty session, expired, canceled) plus `token_hash` `email_change` and `magiclink`. Updated `AuthHydrationController.hydrate()` metadata resolution to fall back from `display_name` to Google's `full_name` / `name` while keeping the single `AuthHydrationController`, account isolation, guest migration, and five-way `ProfileFetchStatus` error reporting completely intact.
- **Email Auth Review:** Verified existing signup duplicate detection (`identities.length === 0`), unconfirmed login resend with 30s cooldown, duplicate submission locks, `otp_expired` / reused-link handling, recovery modal (`update_password`), and password confirmation validation remain intact.
- **Branded Email Templates:** Preserved `confirm_signup.html` and `reset_password.html` untouched; added `change_email.html` (`{{ .ConfirmationURL }}`, `{{ .Email }}`, `{{ .NewEmail }}`, `{{ .SiteURL }}`), `magic_link.html` (`{{ .ConfirmationURL }}`, `{{ .Email }}`, `{{ .SiteURL }}`), and `reauthenticate.html` (`{{ .Token }}`, `{{ .Email }}`, `{{ .SiteURL }}`). Zero hardcoded `localhost:3000` links or unsupported variables.
- **Environment & Secret Check:** Clarified in `.env.example` that Google OAuth client secrets and SMTP credentials never belong in `VITE_*` variables. Verified via grep that no `GOCSPX-`, `service_role`, `GOOGLE_CLIENT_SECRET`, or `SMTP_PASSWORD` values exist in `src/`, `supabase/templates/`, or `.env.example`.

### 4. Tests & Actual Results
Command executed: `bun run typecheck && bun run test && bun run build` (exit `0`)
- **`bun run typecheck`** (`tsc --noEmit`): passed (exit `0`).
- **`bun run test`**: **130 / 130 pass**, 0 fail, 5 suites, `5339.98ms` (includes new tests for `buildAuthRedirectUrl('oauth')`, `signInWithGoogle` request construction / error mapping / duplicate guard / thrown errors, OAuth & `email_change`/`magiclink` callbacks, all 5 email templates, and Google `full_name`/`name` hydration metadata precedence).
- **`bun run build`** (`vite build`): passed in **`1.21s`** (`2,224` modules; standard chunk-size warning on `index-BsjIOpjT.js` `1,695.45 kB`).
- **Pending manual verification:** Live Google OAuth sign-in/cancellation, live email template rendering/delivery, PKCE confirmation/recovery email redemption, and `supabase/verification/02_live_rls_test_matrix.md` are **not yet executed**.

### 5. Manual Supabase Configuration Still Required
- Set **Site URL** and **Redirect URLs** (`https://<active-origin>/**`) in **Authentication → URL Configuration**.
- Enable **Google** under **Authentication → Providers → Google** with real Client ID and Client Secret (and copy Supabase's callback URL `https://<YOUR_PROJECT_REF>.supabase.co/auth/v1/callback`).
- Paste `supabase/templates/confirm_signup.html` and `reset_password.html` (plus optional `change_email.html`, `magic_link.html`, `reauthenticate.html` only if enabled) into **Authentication → Emails → Templates**.
- Configure **Custom SMTP** (plus SPF/DKIM/DMARC DNS records) before public production launch.

### 6. Google Cloud Configuration Still Required
- Create/configure **OAuth consent screen** (app name, support email, authorized domains, test users).
- Create **Web application** OAuth Client ID; add actual app origins to **Authorized JavaScript origins** (not the AI Studio editor URL) and Supabase's exact callback URL (`https://<YOUR_PROJECT_REF>.supabase.co/auth/v1/callback`) to **Authorized redirect URIs**.
- Copy generated Client ID and Client Secret strictly into Supabase Dashboard (never into git or frontend code).

### 7. Deployment Tasks Still Pending
- Choose hosting target (**Cloudflare Pages** recommended for static Vite `dist/` SPA, or **Cloud Run** with static Nginx/Caddy container), connect repo, set public `VITE_*` variables only, deploy to obtain a stable HTTPS origin, set `VITE_APP_URL`, and update Supabase + Google Cloud origin allowlists. No domain purchased, DNS altered, or production deployment performed.

### 8. Security Concerns & Rollback
- **Concerns:** Google OAuth will return a provider error until enabled in Supabase Dashboard; built-in Supabase email sender is rate-limited until Custom SMTP is configured; email templates are local files until pasted into Supabase Dashboard; `vite build` has a non-blocking bundle-size warning (`index-BsjIOpjT.js` `1,695.45 kB`).
- **Rollback:** Revert the local edits in `src/utils/authRedirect.ts`, `src/services/authService.ts`, `src/services/authHydration.ts`, `src/components/auth/AuthModal.tsx`, `.env.example`, and the 3 new files in `supabase/templates/` (zero database or migration rollback needed).

---

## Phase 8 — Hosted Supabase Security Reconciliation & Audit (`Reconciled — Live RLS Matrix Pending`)

**Date:** 2026-12-30  
**Goal:** Reconcile local repository state with verified hosted Supabase migrations `004`–`006` and the hosted Storage `INSERT` 7-extension allowlist (without executing hosted SQL or altering applied migrations `001`–`006`), audit all 8 Community Library / Auth / Progress security and reliability areas, apply minimal backward-compatible client fixes with regression tests, and update verification docs and the live RLS test matrix.

### Key Deliverables Implemented
- **Hosted State Reconciled (Read-Only):** Documented verified hosted `community-resources` bucket (`public = false`, 15 MB limit, MIME allowlist, authenticated first-folder `INSERT` with `..` traversal check and case-insensitive 7-extension allowlist `pdf, csv, txt, md, json, zip, apkg` via `lower(split_part(regexp_replace(name, '/+$', ''), '.', -1))`) and noted drift vs untouched local `006` plus the minor `uid/.pdf` dotfile edge case. Kept Migration `007`, `COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md`, and `PHASE_8A_BASELINE_PRIVILEGE_REMEDIATION_PROPOSAL.md` unapplied.
- **Local Client Fixes (`src/services/progressRepository.ts`, `src/services/authService.ts`):**
  - Fixed `SupabaseProgressRepository.loadCloudSnapshot()` so orphan `review_cards` / `review_logs` are recovered into `{ ...createInitialProgress(), learnerName: this.displayName }` when `learner_progress.progress_data` is absent (still returns `null` when all three are empty).
  - Added `ProfileFetchStatus`, `ProfileFetchResult`, `ProfileClientLike`, and `fetchOrEnsureUserProfileResult()` distinguishing all five outcomes (`retrieved`, `self_healed`, `not_configured`, `select_error`, `upsert_error`), integrated it into `AuthHydrationController` and `src/App.tsx` (preserving backward-compatible `fetchOrEnsureUserProfile()`), kept valid sessions signed in with isolated per-user caching, surfaced fallback errors honestly via `syncStatus: 'error'` and `syncError` without misleading `'synced'` state across hydration/migration/saves/reviews/resets, retried profile fetch on manual sync, and cleared fallback state on sign-out, account switch, or successful profile update.
- **Regression Tests Added (`progressRepository.test.ts`, `authHydration.test.ts`, `communityLibrary.test.ts`):** Added focused Phase 8 tests covering orphan card/log recovery (preserving `displayName`), standalone `fetchOrEnsureUserProfileResult()` and full `AuthHydrationController` integration across all 5 profile outcomes, pending migration error preservation, stale account-switch isolation, sign-out cleanup, all 7 allowed uppercase extensions, all 15 forbidden extensions under `application/octet-stream`, malformed/dotfile edge cases, and `sanitizeCommunitySearchTerm()` (`%_,()*\` stripping + 100-char cap).
- **Security Findings Documented (Proposal-Only, No DB Changes Executed):** Identified `enforce_resource_moderation_guard()` `UPDATE` branch missing `storage_path` `uploader_id/` prefix re-check (`005:94–124`), unreset metadata columns on `UPDATE`, `resource_reports` `INSERT` omitting `reviewed_by is null and resolution_note is null` (`006:148–165`), unauthenticated `increment_resource_download` counter inflation + external modal link bypass, and unused GIN search index (`idx_community_resources_search_gin`).
- **Docs & Matrix Synced:** Updated `docs/COMMUNITY_LIBRARY.md`, `docs/COMMUNITY_LIBRARY_DATABASE.md`, `docs/PHASE_8_SECURITY_REMEDIATION_PROPOSAL.md`, `supabase/verification/01_postflight_read_only.sql` (informational note only), `supabase/verification/02_live_rls_test_matrix.md` (`C9`/`C10`, `D9`, `E3`–`E5`, all rows `Not yet executed`), and `docs/PROGRESS_LOG.md`.
- **Verification Snapshot:** `bun run typecheck` (`tsc --noEmit`) exit `0`; `bun run lint` absent (`Script not found "lint"`); `bun run test` **125 / 125 pass** (`4` suites, `5,331.59ms`); `bun run build` (`vite build`) exit `0` in **`1.12s`** (`2,224` modules; chunk-size warning on `index-C6P2U6t8.js` `1,688.19 kB`). Hosted `is_community_moderator` body confirmation and live authenticated RLS matrix (`anon`, User A, User B, Moderator) remain **not yet executed**.

---

## Phase 7 — Workspace Recovery, Reconciliation & Supabase Integration Hardening (`Completed`)

**Date:** 2026-12-28  
**Goal:** Recover and verify workspace state sequentially, harden Community Library failure handling without altering Supabase migrations `001`–`006` (Migration `007` and `COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md` remain unapplied), add read-only SQL verification tooling and a manual live RLS matrix, expand unit tests, and reconcile setup/database docs with honest verification classifications.

### Key Deliverables Implemented
- **Workspace Recovery & Baseline Integrity:** Verified migrations `001`–`006`, `bun.lock`, `.env.example`, `.github/workflows/ci.yml`, `public/images/*.webp`, `src/data/assets.ts`, `tsconfig.json`, and `.aistudio/` remain intact with zero empty files.
- **Community Library Error-Handling Hardening (`src/services/communityRepository.ts`, `src/components/views/CommunityLibraryView.tsx`):** Added `classifyCommunityError()` so `42P01`/`PGRST205` (`missing_schema`), `401`/`PGRST301` (`session_expired`), `42501`/`403` (`permission_denied`), and network errors are classified accurately instead of misreporting RLS failures as missing tables. Added backward-compatible `*Result` / `checkModeratorStatus` methods that surface failures explicitly (failing closed on moderator-check errors), wired a retryable error banner in `CommunityLibraryView.tsx`, surfaced orphan Storage cleanup failures in `submitCommunityResource()`, verified deleted DB rows via `.select('id')` before Storage removal in `deleteOwnResource()`, and safely caught non-fatal `increment_resource_download` RPC rejections in `getSignedDownloadUrl()`.
- **Read-Only Supabase Verification Suite (`supabase/verification/`):** Created strictly read-only `00_preflight_read_only.sql`, `01_postflight_read_only.sql` (`PASS`/`WARN`/`NOT FOUND` checks covering tables, RLS, indexes, functions, `search_path`, triggers, policies, `anon` grants, and private Storage bucket), and `02_live_rls_test_matrix.md` (all rows marked `Not yet executed` pending live execution).
- **Tests (`src/services/communityLibrary.test.ts`, `src/data/kanji.test.ts`):** Added **6** targeted Phase 7 Community Library tests (covering error classification, fail-closed moderator check, upload/orphan cleanup failures, zero-row/partial delete, report/moderation error propagation, and rejected download-counter RPC). Fixed a pre-existing date-expiration issue in `src/data/kanji.test.ts` line 358 (`futureDueIso` hardcoded to `'2026-12-28T12:00:00.000Z'`, which had just passed UTC wall-clock time) by computing it dynamically 30 days ahead of `max(now, Date.now())`.
- **Documentation Sync:** Updated `docs/SUPABASE_SETUP.md` (14-step safe manual rollout sequence), `docs/COMMUNITY_LIBRARY_DATABASE.md` (read-only SQL audit observations & links), `docs/COMMUNITY_LIBRARY.md` (error-handling guarantees & non-production-ready status until live `004`–`006` + RLS verification), and `docs/PROGRESS_LOG.md`.
- **Verification Snapshot:** `bun install --frozen-lockfile` exit `0` (`61` installs / `151` packages); `bun run typecheck` exit `0`; `bun run test` **120 / 120 pass** (`4,042ms`); `bun run build` **`1.15s`** (`dist/` `4.0M`); `bun audit` **0 vulnerabilities** (`148` packages); headless Chromium (`playwright-cli`) Desktop (`1440×900`) and Mobile (`390×844`) verified across Home, Learning Journey, Kanji Center, Practice Studio, Reading, Speaking, Review Sanctuary, Profile, and Community Library with zero runtime errors and zero overflow (only expected remote Supabase HTTP `404` on unprovisioned `/rest/v1/community_resources`, accurately classified as `missing_schema`). Live authenticated Supabase writes, moderator approval, and RLS matrix execution remain **not verified**.

---

## Engineering Closure Pass & Reproducible Verification (`Completed`)

**Date:** 2026-12-27  
**Goal:** Close remaining verified hygiene, lockfile, asset-pipeline, TypeScript, documentation, and CI items without starting a new feature phase or touching Supabase migrations `001`–`006` (Migration `007` and `COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md` remain unapplied).

### Key Deliverables Implemented
- **Lockfile Consistency (`bun.lock`):** Regenerated lockfile natively via `bun install --lockfile-only` (Bun `1.4.5`, zero manual lockfile edits) so workspace name matches `koto-tsumugu` instead of stale `react-example`; confirmed `bun install --frozen-lockfile` exits `0` (`61` installs across `151` packages). Semver-compatible patch/minor updates resolved within declared ranges (`vite 8.4.2 → 8.4.6`, `typescript 7.0.2 → 7.1.2`, `tsx 4.23.15 → 4.23.16`, `@supabase/supabase-js → 2.121.0`, `@vitejs/plugin-react → 6.4.0`, `@types/react → 19.3.4`).
- **Stale AI Config & Repository Hygiene (`.env.example`, `.gitignore`, `metadata.json`):** Removed unused `GEMINI_API_KEY` and server `APP_URL` placeholders from `.env.example` (zero references in `src/`); kept `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, commented `VITE_SUPABASE_PUBLISHABLE_KEY`, and optional `VITE_APP_URL`. Retained `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API` in `metadata.json` to satisfy AI Studio Build runtime/preview platform requirements (documented honestly). Added `.aistudio/` and `*.tsbuildinfo` to `.gitignore` without deleting project evidence.
- **Asset Pipeline & WebP Optimization (`public/images/`, `src/data/assets.ts`, `vite.config.ts`):** Converted all 7 active illustrations from JPEG (`6,991,662 B` / `6.99 MB`) to WebP (`1,402,908 B` / `1.40 MB`, `-80.0%`) via ImageMagick `libwebp 1.2.2` (`-strip -quality 82 -define webp:method=6`), preserving exact dimensions (`1376×768` map/environments, `1024×1024` portraits). Moved them to Vite's conventional `public/images/` directory, updated `src/data/assets.ts` to `/images/*.webp`, removed `src/assets/images/` originals, and removed the custom `copy-unbundled-src-assets` plugin and unused `fs` import from `vite.config.ts`.
- **Resource Catalog & Code Quality (`src/data/learningResources.ts`, `src/components/views/CommunityLibraryView.tsx`):** Re-verified all 10 curated external URLs (`2026-12-27`: 9 returned HTTP `200`, Official JLPT returned HTTP `200` at final URL `https://www.jlpt.jp/maintenance.html` and remains flagged `maintenance_at_check`). Confirmed `catalogResources` appears once in `useMemo` dependencies (no duplicate), included `attribution` in `filterLearningResources()`, and reused `filterLearningResources()` directly in `CommunityLibraryView.tsx` instead of duplicating curated facet-filtering logic. Clarified approximate JLPT recommendations and access-model definitions in `docs/LEARNING_RESOURCES.md`.
- **TypeScript Incremental Strictness (`tsconfig.json`):** Enabled `noImplicitAny: true` alongside existing `strictNullChecks`, `noFallthroughCasesInSwitch`, `noImplicitReturns`, `noUnusedLocals`, `noUnusedParameters`, and `forceConsistentCasingInFileNames` (not full `strict: true`).
- **Deferred Decomposition Review:** Reviewed `App.tsx` (`972` lines), `PracticeView.tsx` (`1,726`), `KanjiCenterView.tsx` (`1,346`), and `SpeakingView.tsx` (`1,044`); further splits deferred to avoid unnecessary prop-drilling.
- **GitHub Actions CI (`.github/workflows/ci.yml`):** Added zero-secret CI workflow running `bun install --frozen-lockfile`, `bun run typecheck`, `bun run test` (13 files via `tsx --test`), and `bun run build` on `push` (`main`/`master`) and `pull_request`.
- **Docs Updated:** `README.md`, `docs/ARCHITECTURE.md`, `docs/LEARNING_RESOURCES.md`, `docs/COMMUNITY_LIBRARY.md`, `docs/SUPABASE_SETUP.md`, and `docs/PROGRESS_LOG.md`.
- **Verification Snapshot:** `bun install --frozen-lockfile` exit `0`; `bun run typecheck` exit `0`; `bun run test` **114 / 114 pass** (`5,200ms`); `bun run build` **`1.14s`**, **`dist/` `4.0M`** (down from `11M`). Full desktop (`1440×900`) and mobile (`390×844`) browser checks verified post-build; live authenticated Supabase writes/community uploads remain **not verified** (remote DB lacks migrations `004`–`006`).

---

## Engineering Stabilization & Free Learning Resource Expansion (`Completed`)

**Date:** 2026-12-27  
**Goal:** Stabilize package hygiene, remove dead legacy modules and assets, decompose oversized modules along responsibility boundaries, expand verified free/freemium/open-license learning resources across KOTO, fix Community Library data integrity, and modestly expand verified KanjiVG CC BY-SA 3.0 stroke paths without modifying Supabase migrations `001`–`006`.

### Key Deliverables Implemented
- **Package & Legacy Cleanup:** Renamed `package.json` to `koto-tsumugu`, removed unused `express`, `dotenv`, `@types/express`, `autoprefixer`, and `esbuild`, replaced mislabeled `lint` with `typecheck` and added `test` covering all 13 test files. Deleted 10 confirmed unreachable legacy source files and 9 unreferenced JPGs (~7.1 MB), retaining active `practiceData.ts`, `speakingData.ts`, and `.aistudio/`.
- **Safe Module Decompositions:** Split `progression.ts` into `progressionDates.ts`, `progressionCore.ts`, `progressionAwards.ts`, `progressionReviews.ts` (barrel preserved); split `progressRepository.ts` into `guestProgressStorage.ts` and `progressReconciliation.ts`; extracted `src/app/lazyViews.tsx`, `KanjiTimedSprintPanel.tsx`, `KanjiAssessmentPanel.tsx`, and `ReadingStudioPanel.tsx`.
- **Free Learning Resource Ecosystem & Community Library Integrity:** Added typed 10-resource catalog (`src/data/learningResources.ts`) verified live on `2026-12-27` (`IRODORI`, `Minato`, `Tofugu`, `NHK News Web Easy`, `NHK World Easy Japanese`, `Satori Reader`, `JapanesePod101`, `KanjiVG`, `Jisho.org`, `Official JLPT`). Removed fabricated bookmark/open counts, separated DB-persisted bookmarks from session-only curated pins, added Skill & Access Model filters, sanitized PostgREST `ILIKE` search + range pagination (`DEFAULT_COMMUNITY_PAGE_SIZE = 50`), and wired `SupplementaryResourcesBar.tsx` across Kana, Practice, Reading, Speaking, Kanji, and JLPT views.
- **KanjiVG Expansion (`src/utils/kanjiVg.ts`, `src/data/kanji/strokePaths.ts`):** Added and stroke-count-validated **20** official KanjiVG CC BY-SA 3.0 entries (`15` N5, `5` N4), expanding coverage from **36 → 56 / 235 Kanji (24%)** with `179` using Guided Sequence fallback.
- **Docs & Unapplied Proposals:** Added `docs/LEARNING_RESOURCES.md` and unapplied `docs/COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md`; synced `README.md`, `docs/SUPABASE_SETUP.md`, `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, and `docs/COMMUNITY_LIBRARY.md`.
- **Tests:** Added `learningResources.test.ts` and `kanjiVg.test.ts`; updated `kanji.test.ts` (**104 → 114 passing tests**).

---

## Phase 6F — N4 Writing Audit & Curriculum Expansion (`Completed`)

**Date:** 2026-12-22  
**Goal:** Audit and expand KOTO's N4 Writing curriculum exclusively—preserving `wr-n4-msg-1` and `wr-n4-para-1`, Foundation/N5/N3 Writing, all unrelated curriculum domains, `PRACTICE_QUESTIONS` (`658`), `REVIEW_CATALOG` (`886`), Supabase schema, auth, FSRS scheduling, `src/types/curriculum.ts`, `PracticeView.tsx`, and the Daylight Adventure UI.

### Key Deliverables Implemented
- **N4 Writing Expansion (`src/data/writing/n4.ts`, `src/data/writing/index.ts`):** Expanded N4 Writing from **2 → 24 prompts** (**+22** new; `WRITING_PROMPTS`: **17 → 39** [`F: 1, N5: 12, N4: 24, N3: 2`]). Balanced across **4 progressive stages** (`6` prompts each): Stage 1 Functional Messages (`58–95` chars), Stage 2 Connected Paragraphs (`84–119` chars), Stage 3 Situational Communication (`91–117` chars), and Stage 4 Explanations & Reflection (`129–165` chars). Formats: **`message: 11 · paragraph: 12 · diary: 1`**.
- **Existing Prompt Audit & Fix (`wr-n4-msg-1`, `wr-n4-para-1`):** Preserved both IDs and learning objectives; added full optional scaffolding (`stage`, `stageLabel`, `audience`, `learningObjective`, `instructions`, `usefulVocabulary`, `expressionNotes`, pure-kana `modelFurigana`) to both. Fixed genuine tense/aspect defect in `wr-n4-para-1` (`去年京都へ行ったことがありますが` → `何度か京都へ行ったことがありますが、去年見たもみじの景色が最高でした。`) and updated its `modelRomaji` and `modelEnglish` to match.
- **Quality & Accessibility:** Confirmed **`0`** duplicate IDs across all 39 prompts, **`0`** Kanji leaks in `modelFurigana` / `usefulVocabulary[].reading` / `expressionNotes[].reading`, **`0`** `ご飯`/`隣` violations (hiragana `ごはん`/`となり` house orthography), all `48` required keywords present verbatim in `modelJapanese`, and valid `'Core N5' | 'Beyond N5'` note levels.
- **Evaluation Honesty & Tests (`src/data/curriculum.test.ts`, `docs/CURRICULUM.md`, `docs/PROGRESS_LOG.md`):** Updated `WRITING_PROMPTS` (`39`) and `N4` (`24`) assertions (including Phase 6E line 1240) and added Phase 6F regression test covering preserved prompts, `wr-n4-para-1` fix, pure-kana invariants, stage/kind distribution, Stage 4 comparisons, and unchanged unrelated domains. Explicitly documented that UI keyword checks are substring self-practice indicators, not AI semantic grading.
- **Deferred Issues Carried Forward:** Phase 6A vocabulary distractor diversity, Phase 6C Kanji `compound_matching` note / tile truncation, Phase 6D multi-paragraph Reading layout & per-question persistence, Phase 6E per-clip Listening persistence & physical audio check, and live authenticated Supabase cloud sync testing.

---

## Phase 6E — N4 Listening Audit & Curriculum Expansion (`Completed`)

**Date:** 2026-12-22  
**Goal:** Audit and expand KOTO's N4 Listening curriculum exclusively—preserving `ld-n4-1..3`, Foundation/N5/N3 Listening, all other curriculum domains, `PRACTICE_QUESTIONS` (`658`), `REVIEW_CATALOG` (`886`), Supabase schema, auth, FSRS scheduling, audio architecture, and the Daylight Adventure UI.

### Key Deliverables Implemented
- **N4 Listening Expansion (`src/data/listening/n4.ts`, `src/data/listening/index.ts`):** Expanded N4 Listening from **3 → 21 dialogues** (**+18** new; `LISTENING_DIALOGUES`: **25 → 43** [`F: 3, N5: 16, N4: 21, N3: 3`]). Ordered progressively across 5 stages: Stage 1 (4 short everyday exchanges, `Beginner`), Stage 2 (5 plans/changes/decisions, `Core`), Stage 3 (5 instructions/practical communication, `Core`), Stage 4 (3 single-speaker announcements/voicemail), and Stage 5 (4 multi-condition inference dialogues, `Challenge`).
- **Existing Dialogue Audit (`ld-n4-1`, `ld-n4-2`, `ld-n4-3`):** Verified accurate Japanese, Hepburn romaji, English, `audioText`, questions, options, and explanations with **0** linguistic/factual defects. Preserved verbatim and added `difficulty: 'Core'` plus pure-kana `expressionNotes` (`Beyond N5`).
- **Quality & Assessment Integrity:** Confirmed exact `audioText === lines.map(l => l.japanese).join('')` across all **21** N4 dialogues (59–186 chars, avg **119**), zero speaker labels/English in audio, pure-kana `expressionNotes` readings, **`0`** `ご飯`/`隣` violations, exact source-order answer-key balance **`{ a: 5, b: 6, c: 5, d: 5 }`**, and verified arithmetic on discounts (`¥1,800 → ¥1,440`), refunds (`¥1,200 − ¥1,000 = ¥200`), transit arrival times (`1:45 PM` vs `2:15 PM`), clinic constraints (Fri `10:30 AM`), restaurant conditions (Shop C `¥1,800`), and gift budgets (`¥3,200 + ¥300 = ¥3,500`).
- **Tests & Docs (`src/data/curriculum.test.ts`, `docs/CURRICULUM.md`, `docs/PROGRESS_LOG.md`):** Updated `LISTENING_DIALOGUES` (`43`) and `N4` (`21`) assertions and added dedicated Phase 6E regression test covering preserved IDs, `audioText` integrity, pure-kana notes, balanced answers, Stage 5 facts, and unchanged counts across all unrelated domains.
- **Deferred Issues Carried Forward:** Phase 6A vocabulary distractor diversity, Phase 6C Kanji `compound_matching` paired-meaning note / minor tile label truncation, Phase 6D multi-paragraph Reading translation/romaji layout & per-question persistence, and live authenticated Supabase cloud sync testing.

---

## Phase 6D — N4 Reading Audit & Curriculum Expansion (`Completed`)

**Date:** 2026-12-22  
**Goal:** Audit and expand KOTO's N4 Reading curriculum exclusively—preserving `read-n4-kyoto-notice` and its question IDs, Foundation/N5/N3 Reading, all other curriculum domains, `PRACTICE_QUESTIONS` (`658`), `REVIEW_CATALOG` (`886`), Supabase schema, auth, FSRS scheduling, and the Daylight Adventure UI.

### Key Deliverables Implemented
- **N4 Reading Expansion (`src/data/reading/n4.ts`, `src/data/reading/index.ts`):** Expanded N4 Reading from **1 → 21 passages** (**+20** new passages, **+63** new comprehension questions; **65** total N4 questions; `READING_PASSAGES`: **17 → 37**). Organized across 5 progressive stages (short notices/emails/messages, everyday narratives/instructions, personal diaries/written conversations, informational/opinion passages, and multi-condition schedules/comparisons) spanning **126–320 Japanese characters** (avg **197**).
- **Existing Passage Refinement (`read-n4-kyoto-notice`):** Preserved ID, Japanese title, Japanese paragraphs, glossary, and question IDs (`rq-n4-1`, `rq-n4-2`) verbatim while adding pure-kana `furiganaParagraphs`, full Hepburn `romajiSummary` transcription, and accurate `englishTranslation`.
- **Quality & Assessment Integrity:** Fixed `read-n4-absence-msg` glossary reading string (`のど`), `read-n4-morning-opinion` polite-form romaji (`koto ni shimashita`), and `read-n4-compare-rooms` English pronoun (`we wouldn’t make it`). Confirmed **0** Kanji leaks in furigana/glossary readings, **0** `ご飯`/`隣` violations, **0** duplicate passage/question IDs across all 37 passages, and exact source-order answer-key balance **`{ a: 16, b: 16, c: 16, d: 17 }`** across all 65 N4 questions.
- **Kanji Alignment:** Of **375** unique Kanji in the 21 N4 passages, **174 (46%)** belong to KOTO's 235-char bank (`N5: 83 / 105`, `N4: 81 / 100`, `N3: 10 / 30`); **201** additional Kanji are fully scaffolded by pure-kana furigana and glossary entries.
- **Tests & Docs (`src/data/curriculum.test.ts`, `docs/CURRICULUM.md`, `docs/PROGRESS_LOG.md`):** Updated `READING_PASSAGES` (`37`) and `N4` (`21`) assertions and added dedicated Phase 6D regression test validating structure, preserved IDs, helpers, pure-kana invariants, exact answer balance, Stage 5 facts, and unchanged `PRACTICE_QUESTIONS` (`658`) / `REVIEW_CATALOG` (`886`).
- **Deferred Observations Carried Forward:** Phase 6A `pickUniqueVocabDistractors` topic clustering and Phase 6C Kanji `compound_matching` paired-meaning note / minor tile label truncation / live Supabase cloud sync check remain deferred to Phase 6H.

---

## Phase 6C — N4 Kanji Audit & Curriculum Expansion (`Completed`)

**Date:** 2026-12-21  
**Goal:** Audit and expand KOTO's N4 Kanji bank exclusively—preserving all 30 existing N4 IDs and Units 1–6, N5 (`105`) and N3 (`30`) Kanji, all other domains, `KANJI_STROKE_PATHS`, Supabase schema, auth, FSRS scheduling, and the Daylight Adventure UI.

### Key Deliverables Implemented
- **N4 Kanji Bank Expansion (`src/data/kanji/n4.ts`):** Expanded `N4_KANJI` from **30 → 100** (**+70** new characters across **Units 7–20**, 5 Kanji per unit; `ALL_KANJI`: **165 → 235** across **47 units**). Themes cover seasons/weather/nature, geography, boarding/lodging, transit/distance, time/planning, preparation/continuity, daily actions, work/society, rules/expression, health/body, family/relationships, communication/inquiry, culture/history, and safety/depth.
- **Minimal Corrections to Existing 30 Entries:** Fixed `kanji-n4-uru` (`売`) radical label (`さむらい (Scholar/Samurai)`, meaning `scholar / person`) and removed non-Jōyō On'yomi `カイ` from `kanji-n4-todoku` (`届` → `onyomi: []`, `kunyomi: ['とど']`).
- **Quality & Honesty Standards:** Zero duplicate IDs or characters across all `235` Kanji; pure-kana `audioText`, `furigana`, and compound readings across all `100` N4 entries; head character present in every compound and example sentence; house orthography (`ごはん`) respected. Cleaned draft editorial note on `kanji-n4-gyou` (`業`). `KANJI_STROKE_PATHS` remains unchanged at **36** verified KanjiVG vectors (`N4: 4 [京, 味, 考, 心]`); all **70** new N4 Kanji use the `Guided Sequence` instructional fallback + Canvas tracing.
- **N4 Vocabulary Alignment:** Unique Kanji coverage across KOTO's 145-word `N4_VOCABULARY` (`174` unique Kanji) increased from **45 / 174 (25.9%; 129 uncovered)** → **113 / 174 (64.9%; 61 uncovered)** (`N5: 24`, `N4: 81`, `N3: 8`).
- **Automatic Practice & Review Integration:** `PRACTICE_QUESTIONS`: **588 → 658** (`kanji: 235`); `REVIEW_CATALOG`: **816 → 886** (`kanji: 241` = `N5: 107`, `N4: 101`, `N3: 33`). Zero UI modifications needed.
- **Tests & Docs (`src/data/kanji.test.ts`, `src/data/curriculum.test.ts`, `docs/KANJI_CURRICULUM.md`, `docs/CURRICULUM.md`, `docs/PROGRESS_LOG.md`):** Updated exact assertions and added Phase 6C regression test covering preserved IDs, corrections, pure-kana invariants, vector path count, all 9 N4 quiz modes, Unit 6 → Unit 7+ sequential unlocking, and duplicate-free FSRS enrollment.
- **Deferred Observations:**
  - From Phase 6A (carried forward): `pickUniqueVocabDistractors` in `src/data/practiceData.ts` steps `+1` from one offset and can occasionally draw same-topic distractors in N4 vocabulary drills.
  - Phase 6C minor note: 9 canonical jukugo pairs share `compounds[0].meaning` across two paired N4 Kanji (`意味`, `地図`, `最近`, `予定`, `準備`, `卒業`, `文法`, `結婚`, `美術館`); `compound_matching` guards against matching the target's meaning, though rare draws could pick both members of a different pair as distractors.

---

## Phase 6B — N4 Grammar Audit & Curriculum Expansion (`Completed`)

**Date:** 2026-12-21  
**Goal:** Audit and expand KOTO's N4 Grammar bank exclusively—preserving all 6 existing N4 grammar IDs and question IDs, Foundation/N5/N3 grammar, all other curriculum domains, Supabase schema, auth, FSRS scheduling, and the Daylight Adventure UI.

### Key Deliverables Implemented
- **N4 Grammar Bank Expansion (`src/data/grammar/n4.ts`):** Expanded `N4_GRAMMAR` from **6 → 46** (+40 structured, non-overlapping N4 entries; `ALL_GRAMMAR`: **41 → 81**). Aligned directly with Kyoto N4 lessons including previously unrepresented seeds **`〜つもりです`** (`rev-tsumori`), **`〜たほうがいい`** (`rev-hougaii`), and **`敬語入門`** (`n4-comparisons-keigo`).
- **Minimal Refinements to Existing 6 Entries:** Preserved all 6 original IDs and `gp-n4-*-1` question IDs verbatim while adding `〜ば` formation & `ば`/`なら` examples (`gram-n4-tara-conditionals`), `来る → こられる` & Ichidan passive/potential note (`gram-n4-potential`), Ichidan/irregular forms (`gram-n4-passive-causative`), particle clarity (`gram-n4-giving-receiving`), and a `と言いました` example (`gram-n4-quotation-to-omou`).
- **Reading Accessibility & Linguistic Checks:** Added pure-kana `furigana` to all 96 examples across all 46 N4 entries (0 kanji leaks), enforced house orthography (`ごはん`, `となり`), separated appearance vs. hearsay `〜そうです`, contrasted `〜たことがある` vs. `〜ことがある`, and cross-referenced N3 nuance patterns (`〜ことにする`, `〜ようになる`, `〜はず`, `〜ようだ`) cleanly. Fixed `gram-n4-yotei` draft typo (`終わる` / `撮る`) and clarified `gram-n4-yasui-nikui-sugiru` (`しょっぱいです`).
- **Practice & Review Catalog Integration:** Automatic expansion of `PRACTICE_QUESTIONS` (**548 → 588**, N4 grammar drills **6 → 46**, deterministically balanced **`[10, 13, 10, 13]`**) and `REVIEW_CATALOG` (**776 → 816**, N4 grammar catalog items **13 → 53** = 7 lesson seeds + 46 bank entries). Zero UI edits required — `PracticeView.tsx` already renders `pattern`, `meaning`, `formation`, `explanation`, `examples`, `furigana` toggle, `romaji`, `english`, audio buttons, and `commonMistakes`.
- **Tests & Docs (`src/data/curriculum.test.ts`, `docs/CURRICULUM.md`, `docs/PROGRESS_LOG.md`):** Updated exact assertions (`81` grammar, `588` practice drills) and added Phase 6B regression tests covering ID preservation, formation refinements, pure-kana furigana, orthography, deterministic option balance, Review Catalog completeness, and FSRS enrollment/reviewing.
- **Deferred Observation (Phase 6A):** `pickUniqueVocabDistractors` in `src/data/practiceData.ts` steps `+1` from one offset and can occasionally draw same-topic distractors for N4 vocabulary drills. Explicitly deferred — untouched in Phase 6B.

---

## Phase 6A — N4 Vocabulary Curriculum Audit & Expansion (`Completed`)

**Date:** 2026-12-21  
**Goal:** Audit and expand KOTO's N4 Vocabulary bank exclusively—preserving all 16 existing N4 IDs, Foundation/N5/N3 entries, all other domains (Grammar, Kanji, Reading, Listening, Writing, Speaking), Supabase schema, auth, FSRS scheduling, and the Daylight Adventure UI.

### Key Deliverables Implemented
- **N4 Vocabulary Bank Expansion (`src/data/vocabulary/n4.ts`):** Expanded from **16 → 145** (+129 curated, high-frequency N4 entries) across **18 cohesive topics** (`5–15` words per topic, zero orphan 1-word topics), aligned with KOTO's 8 N4 Kyoto lessons and future Phase 6B–6F N4 modules (`ALL_VOCABULARY`: **177 → 306**).
- **Linguistic & Accessibility Quality:** Standardized N4 verbs in dictionary form (`普通形 / 辞書形`), added pure-kana `reading` and `audioText` (zero Kanji leaks), synchronized romaji/English, applied N5 house orthography (`ごはん`, `となり`), and authored `exampleNote` guidance for transitive/intransitive pairs (`見つける/見つかる`, `続く/続ける`, `集める/集まる`, `直す/治る`, `沸かす`, `焼く`, `片付ける`, `決める`, `落とす`, `届ける`, `伝える`), register distinctions (`試験`, `領収書`, humble own-family terms `祖父/祖母/夫/妻`), and homophones (`風邪` vs `風`, `変える` vs `帰る`, `泊まる` vs `止まる`, `怒る` vs `起こる`).
- **Example Reading Support (`src/components/views/PracticeView.tsx`):** Surfaced the existing required `item.exampleRomaji` field subtly inside Vocabulary Study Bank cards so learners transitioning from N5 have full reading support on every example sentence without schema changes or UI redesign.
- **Practice & Review Catalog Integration:** Automatic expansion of `PRACTICE_QUESTIONS` (**419 → 548**, N4 vocab drills **16 → 145** balanced `{ a: 36, b: 37, c: 36, d: 36 }`) and `REVIEW_CATALOG` (**647 → 776**, all unique IDs, duplicate-free FSRS enrollment verified).
- **Tests & Docs (`src/data/curriculum.test.ts`, `docs/CURRICULUM.md`, `docs/PROGRESS_LOG.md`):** Updated exact total assertions (`306` vocab, `548` practice drills) and added Phase 6A regression tests covering legacy ID preservation, uniqueness, kana-only readings/audioText, orthography, homophone/pair notes, option distribution, Review Catalog mapping, and FSRS enrollment.

---

## Phase 5H — N5 Curriculum Corrections & Assessment Integrity (`Completed`)

**Date:** 2026-12-20  
**Goal:** Resolve verified Phase 5G audit findings—eliminating systematic index-0 answer bias across Grammar, Lessons, and JLPT Mock Exams; correcting Japanese phrasing & Sakura Library continuity; adding pure-kana reading accessibility for Grammar examples and Writing models; classifying borderline grammar honestly without N4 duplication; and documenting N5 house orthography—while preserving all existing IDs, Supabase schema, auth, FSRS scheduling, and Daylight Adventure UI.

### Key Deliverables Implemented
- **Deterministic Answer Option Ordering (`src/utils/optionOrder.ts`, `src/data/practiceData.ts`, `src/components/lesson/LessonRunnerView.tsx`, `src/components/assessment/JlptExamCenter.tsx`):** Added pure FNV-1a + Mulberry32 Fisher-Yates helper keyed by stable IDs (`q.id` / `lessonId:exerciseId` / `examId:q.id`). Eliminated 100% index-0 bias across **48 N5 grammar drills** (`[6, 15, 16, 11]`), **17 N5 lesson MCQs** (`[3, 6, 4, 4]`), and **18 JLPT mock exam questions** across N5/N4/N3 (`[2, 7, 4, 5]`) without mutating IDs, option meanings, or saved answers.
- **Vocabulary & Language Fixes (`src/data/vocabulary/n5.ts`, `src/types/curriculum.ts`):** Fixed `voc-n5-sanpo` (`川のそばを散歩します`), simplified `voc-n5-kagi` (`忘れないでくださいね`) and `voc-n5-souji` (`起きてから`), added explicit N4 extension `exampleNote` labels on `voc-n5-kasa` and `voc-n5-itadakimasu`, and added `voc-n5-yasashii-kind` (`優しい` = kind / gentle) alongside preserved `voc-n5-yasashii` (`易しい` = easy / simple). **`N5_VOCABULARY`: 124 → 125 (`ALL_VOCABULARY`: 176 → 177).**
- **Sakura Library Continuity & Pragmatic Alignment (`src/data/listening/index.ts`, `src/data/writing/index.ts`):** Updated `ld-n5-15` opening time from `朝九時` (9:00 AM) to **`朝九時半` (9:30 AM)** across Japanese, romaji, `audioText`, and English to match `read-n5-notice`. Standardized `〜はちょっと…` / `ちょっとむずかしいです` as **`Beginner Extension`** in both `ld-n5-13` and `wr-n5-reply-decline`, and updated `ld-n5-6` (`八歳になりました`) to `Core N5`.
- **N5 Grammar Additions (`src/data/grammar/n5.ts`):** Added 4 concise, non-duplicate Core N5 entries (`gram-n5-purpose-ni-iku`, `gram-n5-te-kara`, `gram-n5-mae-ni-ato-de`, `gram-n5-ni-naru`) with pure-kana `furigana`, `commonMistakes`, and 2 practice questions each (**`N5_GRAMMAR`: 20 → 24; `ALL_GRAMMAR`: 37 → 41; `PRACTICE_QUESTIONS`: 410 → 419**). Left `〜てもいいですか` in `N4_GRAMMAR` (`gram-n4-temoii-tewaikenai`) and `〜ことができます` as a `Beginner Extension` bridged to `gram-n4-potential`.
- **Kana Reading Accessibility (`src/data/grammar/n5.ts`, `src/data/writing/index.ts`, `src/components/views/PracticeView.tsx`):** Added pure-kana `furigana` to all 24 N5 grammar entries' examples and `modelFurigana` to all 12 N5 writing prompts, surfaced with toggleable **`Hide Kana` / `Show Kana`** controls (default `true`).
- **House Orthography (`src/data/reading/index.ts`, `src/data/writing/index.ts`, `src/data/grammar/n5.ts`, `docs/CURRICULUM.md`):** Standardized `ご飯` → `ごはん` in N5 Reading/Writing prose, `隣` → `となり` in `gram-n5-positions` prose example, `よろしくおねがいします` → `よろしくお願いします` in `wr-n5-request`, and documented the `私` (Unit 21) vs `わたし` progression policy.

---

## Phase 5F — N5 Writing Curriculum Audit & Completion (`Completed`)

**Date:** 2026-12-19  
**Goal:** Audit and complete KOTO's N5 Writing and Guided Composition bank exclusively—preserving all 11 existing prompt IDs (`Foundation: 1`, `N5: 6`, `N4: 2`, `N3: 2`), Reading/Listening/Kanji banks, Supabase schema, auth, FSRS scheduling, and the Daylight Adventure Practice Studio UI.

### Key Deliverables Implemented
- **Existing N5 Prompt Audit & Fixes (`src/data/writing/index.ts`, `src/types/curriculum.ts`):** Preserved all 6 existing N5 IDs (`wr-n5-intro`, `wr-n5-routine`, `wr-n5-family`, `wr-n5-place`, `wr-n5-invite`, `wr-n5-diary-1`) plus Foundation/N4/N3 verbatim:
  - Fixed `wr-n5-family` from literary continuative `優しく、` (`yasashiku`) to standard N5 い-adjective て-form **`優しくて、`** (`yasashikute`).
  - Reclassified `wr-n5-routine` `kind` from `'diary'` → `'paragraph'`, aligned `wr-n5-place` `targetPatterns` (`い-adj〜くて / な-adj〜で`), aligned `wr-n5-invite` `targetPatterns` with its actual model (`都合がよかったら` tagged `Beginner Extension`), and aligned `wr-n5-diary-1` sentence-count wording (`3–4 sentences`).
  - Added optional `stage`, `stageLabel`, `audience`, and `expressionNotes` (`Core N5` / `Beginner Extension` / `Beyond N5`) metadata across all 12 N5 prompts.
- **6 New Gap-Filling N5 Writing Prompts (`src/data/writing/index.ts`):** Expanded `N5` from **6 → 12** (`WRITING_PROMPTS`: **11 → 17**): `wr-n5-likes` (Stage 1), `wr-n5-reply-accept` (Stage 3), `wr-n5-reply-decline` (Stage 3), `wr-n5-request` (Stage 3), `wr-n5-thanks` (Stage 3), and `wr-n5-plan` (Stage 4). Final progression: **Stage 1 (2)**, **Stage 2 (3)**, **Stage 3 (5)**, **Stage 4 (2)**; formats: **`paragraph` (6)**, **`message` (5)**, **`diary` (1)**.
- **Guided Composition UX & Safeguards (`src/components/views/PracticeView.tsx`):**
  - Replaced single `compositionText` state with per-prompt `draftsByPromptId` (preserving drafts when switching prompts, with `Draft` badge & `Clear draft` button).
  - Added `Stage:` filter pills, progressive Stage 1→4 sorting, `Audience` line, `Key Expression Notes` cards, session-scoped persistence transparency note, and preserved the `completedPromptIds` duplicate-XP guard and non-AI cue disclaimer.
- **Tests & Docs (`src/data/curriculum.test.ts`, `docs/CURRICULUM.md`, `README.md`):** Updated assertions to `17` total (`Foundation: 1`, `N5: 12`, `N4: 2`, `N3: 2`) and added checks for all 11 preserved IDs, keyword presence in `modelJapanese`, 4-stage balance, `優しくて` and `paragraph` fixes, and `recordSkillAttempt('writing', true, 25)` persistence.
- **Verification Summary:** **53/53** `node:test` assertions pass across all 8 test suites; `tsc --noEmit` (`lint_applet`) and `vite build` (`compile_applet`) pass with 0 errors; headless Chromium verified Desktop (`1440×900`) and Mobile (`390×844`) Practice Studio → Writing → Guided Composition (`12` N5 prompts sorted Stage 1→4, `Stage 3 (5)` filter, Japanese input + punctuation + vocab chip insertion, `Key forms included: 2 / 2`, self-check checkbox, Model Japanese reveal + `Hear Model`, `+25 XP` & duplicate-XP guard across prompt switches, draft preservation, `25 XP` + `writing { attempts: 1, correct: 1 }` reload persistence, 0 console errors/warnings, 0 horizontal overflow `scrollWidth: 390 / innerWidth: 390`).

---

## Phase 5E — N5 Listening Curriculum Audit & Completion (`Completed`)

**Date:** 2026-12-19  
**Goal:** Audit and complete KOTO's N5 Listening Comprehension bank exclusively—preserving all 19 existing dialogue IDs (`Foundation: 3`, `N5: 10`, `N4: 3`, `N3: 3`), Reading/Writing/Kanji banks, Supabase schema, auth, FSRS scheduling, and the Daylight Adventure Speaking & Listening Studio UI.

### Key Deliverables Implemented
- **Existing N5 Dialogue Audit & Rebalancing (`src/data/listening/index.ts`, `src/types/curriculum.ts`):** Preserved all 10 existing N5 IDs (`ld-n5-1`–`ld-n5-10`) plus Foundation/N4/N3 verbatim:
  - Fixed severe answer-position bias from `{ a: 6, b: 4, c: 0, d: 0 }` to an exact **`{ a: 4, b: 4, c: 4, d: 4 }`** across all **16 N5 dialogues**.
  - Tightened distractors across existing clips and added optional `difficulty` (`Beginner` / `Core` / `Challenge`) and `expressionNotes` (`Core N5` / `Beginner Extension` / `Beyond N5`) metadata explaining real-world keigo/formulas (`参ります`, `お下がりください`, `ご注文は何になさいますか`, `かしこまりました`, `お待ちしています`, `晴れるそうです`, `待っていてくれますか`, `見ながら`).
- **6 New Gap-Filling N5 Dialogues (`src/data/listening/index.ts`):** Expanded `N5` from **10 → 16** (`LISTENING_DIALOGUES`: **19 → 25**): `ld-n5-11` (*Meeting a New Classmate*), `ld-n5-12` (*Café Takeout Order*), `ld-n5-13` (*Rescheduling a Study Session*), `ld-n5-14` (*Teacher’s Classroom Instructions*), `ld-n5-15` (*Library Closing Announcement*), and `ld-n5-16` (*Planning Saturday Lunch Together*, 3 speakers). Final progression: **Beginner (5)**, **Core (6)**, **Challenge (5)** with 1-, 2-, and 3-speaker variety.
- **Listening Lab UX & Duplicate-XP Fix (`src/components/views/SpeakingView.tsx`, `src/utils/audio.ts`):**
  - Replaced single-clip `listenSelected` state with per-clip `listenAnswers: Record<string, string>` so revisiting an answered clip preserves feedback/disabled buttons and **cannot award duplicate XP**.
  - Added **Challenge Mode (Listen First)** (default) vs. **Study Mode (Script & Notes)** toggle, progressive N5 sorting, `Tier:` filter pills, speaker count & answered indicators, `stopJapaneseSpeech()` cancellation helper on clip/tab switches, `Playing…` label, and length-scaled headless fallback timeout.
  - Preserved transparent **`ja-JP` Web Speech API** notice (no native studio recording claims).
- **Tests & Docs (`src/data/curriculum.test.ts`, `docs/CURRICULUM.md`, `README.md`):** Updated assertions to `25` total (`Foundation: 3`, `N5: 16`, `N4: 3`, `N3: 3`) and added checks for all 19 preserved IDs, exact `audioText` sync with concatenated Japanese lines, speaker/line completeness, `expressionNotes`, `{ a: 4, b: 4, c: 4, d: 4 }` answer distribution, difficulty & speaker variety, and `recordSkillAttempt('listening', ...)` XP tracking.
- **Verification Summary:** **53/53** `node:test` assertions pass across all 8 test suites; `tsc --noEmit` (`lint_applet`) and `vite build` (`compile_applet`) pass with 0 errors; headless Chromium verified Desktop (`1440×900`) and Mobile (`390×844`) Listening Lab (`Listening Lab (25)`, `Clip 1 of 16`, Challenge Mode hidden transcript, `Play`/`Slow`/`Replay`, Study Mode `Beyond N5` notes on `Station Platform Announcement`, `+15 XP` correct + `+5 XP` incorrect = `20 XP`, duplicate-XP guard returning to Clip 1, reload persistence, 0 console errors/warnings, 0 horizontal overflow `scrollWidth: 390 / innerWidth: 390`).

---

## Phase 5D — N5 Reading Curriculum Audit & Completion (`Completed`)

**Date:** 2026-12-19  
**Goal:** Audit and complete KOTO's N5 Reading Comprehension bank exclusively—preserving all existing passage/question IDs, Foundation/N4/N3 entries, Kanji/Listening/Writing banks, Supabase schema, auth, FSRS scheduling, and the Daylight Adventure Practice Studio UI.

### Key Deliverables Implemented
- **Existing N5 Passage Audit & Fixes (`src/data/reading/index.ts`):** Audited all 8 original N5 passages (preserving all 8 passage IDs and all 24 question IDs; leaving Foundation, N4, and N3 unchanged):
  - Completed truncated `romajiSummary` entries across all 8 passages to match the full Japanese paragraphs.
  - Fixed incorrect Kanji in `read-n5-routine` (`暖かいコーヒー` → `温かいコーヒー`) and added `温かい` to the glossary.
  - Standardized genre labels, expanded glossaries with beginner-extension notes (`〜たり〜たり`, `〜ので`, `〜になると`, `決めておく`, `歴史`, `美術館`, `親切`, etc.), and upgraded `rq-n5-college-3`, `rq-n5-shopping-3`, `rq-n5-transit-3`, and `rq-n5-weather-3` to higher-order comprehension questions.
  - Rebalanced answer-key positions across N5 from `{ a: 10, b: 9, c: 5, d: 0 }` to **`{ a: 11, b: 13, c: 8, d: 10 }`** across **42 N5 questions**.
- **6 New Format-Gap N5 Passages (`src/data/reading/index.ts`):** Expanded `N5` from **8 → 14** (`READING_PASSAGES`: **11 → 17**) with 3 questions each (18 new questions): `read-n5-reply` (*Personal Message & Reply*), `read-n5-dialogue` (*Everyday Conversation*), `read-n5-notice` (*Notice & Announcement*), `read-n5-schedule` (*Schedule & Timetable*), `read-n5-instructions` (*Simple Instructions*), and `read-n5-diary` (*Short Diary Entry*).
- **Study Mode Default Fix (`src/components/views/PracticeView.tsx`):** Initialized `showReadingFurigana` to `true` so default **Study Mode (Helpers Open)** displays hiragana reading guides immediately while **Challenge Mode (Native Text)** hides furigana, translation/romaji, and glossary (`Reveal Glossary Hint`).
- **Tests & Docs (`src/data/curriculum.test.ts`, `docs/CURRICULUM.md`, `README.md`):** Updated assertions to `17` total (`Foundation: 1`, `N5: 14`, `N4: 1`, `N3: 1`) and added checks for ID preservation, zero Kanji leaks in `furiganaParagraphs`, complete fields, unique options, balanced N5 answer keys, and `温かいコーヒー`.
- **Verification Summary:** **53/53** `node:test` assertions pass across all 8 test suites; `tsc --noEmit` (`lint_applet`) and `vite build` (`compile_applet`) pass with 0 errors; headless Chromium verified Desktop (`1440×900`) and Mobile (`390×844`) Practice Studio → Reading (`17 graded passages (All)`, `14 graded passages (N5)`, Study Mode furigana/glossary/translation/romaji, Q1 `+20 XP` + `1/3` badge, Challenge Mode hidden helpers + `Reveal Glossary Hint`, `20 XP` reload persistence, 0 console errors/warnings, 0 horizontal overflow `scrollWidth: 390 / innerWidth: 390`).

---

## Phase 5C — N5 Kanji Coverage Audit & Completion (`Completed`)

**Date:** 2026-12-19  
**Goal:** Audit KOTO's 80-character N5 Kanji curriculum against established beginner references and expand it only where justified by coverage gaps—preserving all existing IDs, N4/N3 entries, Supabase raw PostgreSQL schema, `ts-fsrs` review scheduling, and the Daylight Adventure UI.

### Key Deliverables Implemented
- **Coverage Audit & Gap Resolution (`src/data/kanji/n5.ts`):** Audited the existing 80 N5 Kanji against the pre-2010 JLPT Level 4 103-character baseline, Genki I (Lessons 3–12), MEXT Kyōiku Grade 1 (80 characters), and KOTO's N5 vocabulary/example corpus. Expanded `N5_KANJI` from **80 → 105** (+25 characters across **Units 17–21**, 5 Kanji per unit), bringing `ALL_KANJI` from **140 → 165** across **33 units** (`N5: 105`, `N4: 30`, `N3: 30`).
  - Added 18 missing pre-2010 JLPT Level 4 baseline Kanji (`万, 分, 魚, 道, 白, 手, 言, 立, 高, 安, 新, 古, 多, 少, 長, 耳, 目, 足`).
  - Added 7 essential beginner textbook / KOTO N5-corpus Kanji (`曜, 朝, 明, 好, 元, 物, 私`).
  - Preserved 6 boundary Kanji in their existing levels (`駅, 店, 買, 話, 語` in `N4_KANJI`; `社` in `N3_KANJI`) untouched.
- **Data & UI Fixes:**
  - Fixed `kanji-n5-kuni` (`国`) `audioText` in `src/data/kanji/n5.ts` from mixed script to pure hiragana (`いろいろなくにのひととはなしたいです`).
  - Replaced hardcoded `"all 30 {activeLevel} Kanji"` in `src/components/views/KanjiCenterView.tsx` Level Exam overview with dynamic `levelStats.total`.
  - Corrected documented KanjiVG vector path count in `docs/KANJI_CURRICULUM.md` from `31` to the verified **`36`** (`N5: 24`, `N4: 4`, `N3: 8`; remaining `129` use `Guided Sequence`).
- **Tests & Docs (`src/data/kanji.test.ts`, `src/data/curriculum.test.ts`, `docs/KANJI_CURRICULUM.md`, `docs/CURRICULUM.md`, `README.md`):** Updated count assertions to `105` N5 / `165` total and added checks for pure-kana `audioText`, head character presence in compounds/example sentences, boundary Kanji preservation, Unit 16 → Unit 17 progression unlock, and duplicate-free FSRS enrollment.
- **Verification Summary:** **53/53** `node:test` assertions pass across all 8 test suites; `tsc --noEmit` (`lint_applet`) and `vite build` (`compile_applet`) pass with 0 errors; headless Chromium verified Desktop (`1440×900`) and Mobile (`390×844`) Kanji Center (`165 Verified Kanji`, `N5 0/105`, Units 17–21, Level Exam `all 105 N5 Kanji`, `KanjiVG` badge on `日`, 0 console errors, 0 horizontal overflow).

---

## Phase 5B — N5 Kanji, Reading, Listening & Writing Expansion (`Completed`)

**Date:** 2026-12-18  
**Goal:** Expand the remaining N5-oriented domains (Kanji, Reading, Listening, and Writing) while preserving all existing lesson/item IDs, learner progress, Supabase raw PostgreSQL schemas, authentication, FSRS scheduling, and the Daylight Adventure UI.

### Key Deliverables Implemented
- **N5 Kanji Expansion (`src/data/kanji/n5.ts`):** Expanded from **30 → 80** (+50 curated N5-oriented Kanji), organized into **16 progressive 5-Kanji units** (`ALL_KANJI`: **90 → 140** across N5 80 / N4 30 / N3 30). Preserved Units 1–6 IDs and entries verbatim, updated dynamic Kanji denominators in `progression.ts`, `KanjiCenterView.tsx`, `HomeView.tsx`, and `PracticeView.tsx`, and surfaced clear attribution/fallback badges in `KanjiStrokeAnimator.tsx` (`KanjiVG · CC BY-SA 3.0` vs `Guided Sequence`).
- **N5 Reading Comprehension Expansion (`src/data/reading/index.ts`, `src/components/views/PracticeView.tsx`):** Expanded N5 passages from **1 → 8** (`READING_PASSAGES`: **4 → 11**) with `furiganaParagraphs`, `englishTranslation`, glossaries, and 3 unambiguous 4-option comprehension questions each. Added **Study Mode vs. Challenge Mode**, toggleable Kana reading helper, and English/Romaji support in `PracticeView.tsx`.
- **N5 Listening Expansion (`src/data/listening/index.ts`, `src/components/views/SpeakingView.tsx`):** Expanded N5 dialogues from **3 → 10** (`LISTENING_DIALOGUES`: **12 → 19**) covering ordering food, shopping, family photos, daily routine, appointments, weekend weather/plans, and phone calls. Added clip quick-selector pills, Replay control, dynamic counts, and browser `ja-JP` Web Speech synthesis transparency notice.
- **N5 Writing Expansion (`src/data/writing/index.ts`, `src/components/views/PracticeView.tsx`):** Expanded N5 prompts from **1 → 6** (`WRITING_PROMPTS`: **6 → 11**) covering self-introduction, daily routine, weekend diary, describing family, describing a place, and invitation messages. Added learning objectives, clickable useful-vocabulary chips, punctuation quick-insert buttons, interactive self-check items, and an explicit non-AI structural self-practice note.
- **Verification Summary:** **53/53** `node:test` assertions pass across all 8 test suites (`kanji.test.ts`, `curriculum.test.ts`, `fsrsEngine.test.ts`, `progression.test.ts`, `progressMigration.test.ts`, `studyLogic.test.ts`, `authRedirect.test.ts`, `communityLibrary.test.ts`); `npm run lint` (`tsc --noEmit`) and `npm run build` (`vite build`) pass cleanly; headless Chromium verified Desktop (`1440×900`) and Mobile (`390×844`) layouts across Kanji Center, Reading, Writing, Listening, Review Sanctuary, and Learning Journey with zero console errors.

---

## Phase 5A — N5 Curriculum Expansion & Educational Quality (`Completed`)

**Date:** 2026-12-17  
**Goal:** Deepen the N5-oriented educational content across Vocabulary, Grammar, Practice Studio, Learning Journey, and FSRS Review Sanctuary while strictly preserving legacy IDs, learner progress, Supabase schemas, auth, and Daylight Adventure UI.

### Key Deliverables Implemented
- **N5 Vocabulary Expansion (`src/data/vocabulary/n5.ts`):** Expanded from **18 → 124** (+106) curated N5-oriented entries across all 12 thematic groups (Greetings & Introductions, Family, Numbers/Dates & Time, Food & Drinks, Places & Transit, School & Study, Everyday Activities, Common Verbs, Adjectives, Shopping & Daily Necessities, Weather & Seasons, Question Words & Expressions), bringing `ALL_VOCABULARY` from **70 → 176**.
- **N5 Grammar Expansion (`src/data/grammar/n5.ts`):** Expanded from **6 → 20** (+14) distinct N5-oriented patterns, each with formation notes, natural Japanese/romaji/English examples, common mistakes, and 2 unambiguous 4-option exercises (**6 → 40** N5 grammar drills; `ALL_GRAMMAR` **23 → 37**).
- **Practice Studio, Learning Journey & FSRS Integration (`src/data/practiceData.ts`, `src/data/curriculum/n5/index.ts`, `src/components/views/PracticeView.tsx`, `src/utils/reviewCatalog.ts`):**
  - Fixed a bug in `practiceData.ts` (`ALL_VOCABULARY.slice(0, 20)`) so all **124 N5**, **16 N4**, and **16 N3** vocabulary words now generate unambiguous 4-option Practice drills (total live Practice drills after Phase 5C Kanji expansion: **410**, corrected from stale `335` entry during Phase 5H; **419** after Phase 5H additions).
  - Added 5 N5 Sentence Construction drills (**2 → 7**), enriched N5 lessons (**16 → 21** exercises + examples/seeds), added lightweight search & topic filters in the Practice Study Bank, and ensured deduplicated FSRS enrollment for `rev-*` lesson seeds vs. domain cards.
- **Validation & Transparency (`src/data/curriculum.test.ts`, `docs/CURRICULUM.md`, `README.md`):** Added automated checks verifying counts, legacy ID preservation, valid kana readings, zero duplicate headwords, unique non-ambiguous exercise options, and FSRS review enrollment. Explicitly framed entries as N5-oriented (Phase 5A batch).

---

## Phase 4 — Intelligent Spaced Repetition Engine (`ts-fsrs` Integrated)

**Date:** 2026-12-16  
**Goal:** Replace basic review scheduling with the official `ts-fsrs` spaced repetition engine while strictly preserving KOTO's Daylight Adventure UI, existing Supabase SQL schema (`review_cards`, `review_logs`, `record_review_attempt`, `learner_progress`), guest persistence, and multi-domain curriculum.

### Key Deliverables Implemented
- **Official `ts-fsrs` Scheduling Engine (`src/utils/fsrsEngine.ts`):** Integrated `ts-fsrs` (`fsrs`, `generatorParameters`, `createEmptyCard`, `State`, `Rating`) outside React components for card creation, difficulty/stability tracking, `Learning`/`Review`/`Relearning` states, all 4 recall grades (`Again=1`, `Hard=2`, `Good=3`, `Easy=4`), exact next-review interval previews, configurable `desiredRetention` (`85%`–`95%`), timezone-safe local day boundaries, non-destructive legacy card migration, and zero-fabrication statistics.
- **Unified Multi-Domain Review Catalog (`src/utils/reviewCatalog.ts`):** Connected Vocabulary, Grammar, Kanji, Kana, and Lesson review seeds with deduplicated IDs and automatic enrollment when completing lessons, mastering Kana, or practicing Kanji.
- **Supabase & Guest Synchronization (`src/services/progressRepository.ts`, `src/utils/progressMigration.ts`):** Expanded `reviewRatingToInt` and `recordReviewLog` to persist ratings `1..4` and full `ts-fsrs` state into `review_cards.review_data` and `review_logs` via `record_review_attempt`, hydrating real `review_logs` on cloud load and preserving FSRS state during guest-to-account merges.
- **Upgraded Review Sanctuary (`src/components/views/ReviewView.tsx`):** Added queue & domain filters, live KPI bar (Due Today, New Cards, Overdue, Reviewed Today, Streak, Est. Time), retention selector, domain enrollment controls, 4-button FSRS recall grading with dynamic intervals, 7-day workload forecast, attention cards, and real review history.

---

## Phase 3 Verification & Auth Reliability Update (`Live Supabase Schema, RPCs & Auth Connected`)

**Date:** 2026-12-15  
**Goal:** Verify KOTO's live connection to the existing Supabase project (`profiles`, `learner_progress`, `review_cards`, `review_logs`, atomic RPCs, and Auth) without recreating tables or adding ORMs, while completing auth reliability, configurable redirects, branded email templates, inline logout confirmation, and documentation updates.

### Key Deliverables & Live Audit Results
- **Live Supabase Schema & RPC Verification:** Confirmed via live browser runtime checks against the connected Supabase project that all four Phase 3 tables (`public.profiles`, `public.learner_progress`, `public.review_cards`, `public.review_logs`) and both atomic RPC signatures (`record_review_attempt(p_item_id, p_rating, p_review_data)`, `reset_learner_progress(p_fresh_progress)`) exist in the live schema and reject unauthenticated `anon` access with PostgreSQL `42501` (`permission denied`), confirming least-privilege grants and RLS lockdown are active. Live Supabase Auth endpoint connectivity was also confirmed.
- **Community Library Migrations (`004`–`006`) Status:** Live check confirmed `community_resources`, `community_moderators`, `resource_bookmarks`, and `resource_reports` are not yet provisioned (`PGRST205`); Community Library continues to operate cleanly in editorial fallback mode until migrations `004`–`006` are run in the Supabase SQL Editor.
- **Auth Reliability & Logout Confirmation:** Added PKCE/`token_hash`/recovery callback parsing and URL scrubbing (`src/utils/authRedirect.ts`), in-app **Choose a New Password** modal (`PASSWORD_RECOVERY`), duplicate signup & in-flight locks, confirmation resend cooldown, expired-link callback banner (`AppShell.tsx`), and inline **Confirm Log Out** confirmation (`ProfileView.tsx`).
- **Branded Email Templates & Docs:** Added `supabase/templates/confirm_signup.html` and `supabase/templates/reset_password.html`, authored `docs/AUTH_AND_EMAIL_BRANDING.md`, and updated `README.md`, `docs/ARCHITECTURE.md`, and `docs/SUPABASE_SETUP.md`.
- **Verification Summary:** All 43 unit tests, TypeScript checks (`tsc --noEmit`), production build (`vite build`), and headless Chromium checks (live Supabase Auth/table/RPC probe, guest review XP + reload persistence, Profile, Auth modal, and expired-link callback banner) pass. Authenticated end-to-end email confirmation and multi-device sign-in still require signing in with a real learner account once Supabase Dashboard URL Configuration includes your live app URL.

---

## Phase 5 — Dedicated Kanji Learning Center + Community Resource Library (`Kanji Center Complete · Community Library Code & SQL Ready, Awaiting Live Supabase SQL Execution`)

**Date:** 2026-12-13  
**Goal:** Expand KOTO's Kanji offering from 32 entries inside Practice into a dedicated 90-character **Kanji Learning Center (N5 → N3)** with animated KanjiVG stroke playback, full lessons, 10 interactive activities, and per-Kanji spaced progression—and add a moderated **KOTO Community Resource Library** backed by raw PostgreSQL SQL migrations (ZERO ORMs) and private Supabase Storage.

### Key Deliverables Implemented
- **Part A — Dedicated Kanji Learning Center (`src/data/kanji/`, `src/utils/kanjiEngine.ts`, `src/components/kanji/KanjiStrokeAnimator.tsx`, `src/components/views/KanjiCenterView.tsx`, `docs/KANJI_CURRICULUM.md`):**
  - Expanded curriculum from 32 to **90 verified Kanji** across **N5 (30)**, **N4 (30)**, and **N3 (30)** organized into **18 unlockable 5-Kanji units** (6 units per level), transparently documenting that JLPT publishes no official level-wise Kanji list.
  - Every Kanji includes English meanings, On'yomi, Kun'yomi, verified stroke count, radical & component breakdown, common compounds with readings/meanings, contextual example sentence with Furigana/Romaji/English, and Japanese pronunciation audio.
  - Added animated KanjiVG SVG stroke-order playback (`KanjiStrokeAnimator`) for 34 core N5–N3 characters alongside step-by-step calligraphy guides and HTML5 Canvas tracing (`StrokeTracingPad`).
  - Implemented all 10 learning activities: Character Recognition, Meaning Recognition, Reading Recognition, On'yomi vs Kun'yomi, Compound Matching, Sentence Completion, Stroke-Order Check, Writing & Tracing Canvas, 60-Second Timed Kanji Sprint, and Graded Level-Wise Assessments (N5/N4/N3).
  - Persisted per-Kanji mastery (`masteryLevel` 0..5, `weakCount`, `traced`, `nextReviewAt`), adjustable daily Kanji targets, and assessment seals inside `LearnerProgress.skillMastery` JSONB with lossless cloud migration. Removed duplicate Kanji drill tabs from `PracticeView` in favor of a direct shortcut to the dedicated Center.
- **Part B — KOTO Community Resource Library (`supabase/migrations/004`–`006`, `src/services/communityRepository.ts`, `src/utils/communityValidation.ts`, `src/components/views/CommunityLibraryView.tsx`, `src/components/library/`, `docs/COMMUNITY_LIBRARY.md`, `docs/COMMUNITY_LIBRARY_DATABASE.md`):**
  - Authored 3 raw PostgreSQL SQL migrations (ZERO ORMs): `community_moderators`, `community_resources`, `resource_bookmarks`, `resource_reports`, server-side moderation guard triggers, bookmark counter triggers, moderator RPCs (`moderate_community_resource`, `resolve_resource_report`), least-privilege RLS policies, and private `community-resources` Storage bucket (`public = false`, 15 MB cap, strict MIME allowlist).
  - Built discovery UI with cohesive generated artwork (`GENERATED_ASSETS.communityLibrary`), search, 10 categories, JLPT level & format filters, Recently Uploaded / Popular / Editor Approved / Saved / My Uploads / Moderation Queue tabs, authenticated upload modal, detail modal with signed downloads & copyright/policy reporting, and guest-friendly browsing with sign-in prompts.
  - **Honest Readiness Status:** Local code, unit tests, and SQL migrations are complete, but live Community Library production readiness requires executing migrations `004`–`006` in the Supabase SQL Editor, registering a moderator in `public.community_moderators`, and testing live Storage uploads, pending isolation, moderation approval, and multi-user RLS against your live Supabase project.

---

## Phase 4 — Complete Curriculum Engineering: Foundation → JLPT N3 (`Completed`)

**Date:** 2026-12-13  
**Goal:** Transform KOTO from an 8-lesson prototype into a comprehensive, structured Japanese learning system covering **Foundation, JLPT N5, JLPT N4, and JLPT N3** across all core writing, vocabulary, grammar, Kanji, reading, listening, practical communication, writing, and timed JLPT exam domains—while strictly preserving KOTO's visual identity, adventure characters, 6-destination navigation, and Supabase PostgreSQL persistence (`learner_progress.progress_data` JSONB backward-compatible with zero SQL schema changes).

### Key Deliverables Implemented
- **Curriculum Audit & Transparency Matrix (`docs/CURRICULUM.md`, `src/types/curriculum.ts`):**
  - Audited pre-existing coverage gaps and documented scope transparency, JLPT N5–N3 reference alignment, and modular educational architecture.
- **Complete Kana Learning Studio (`src/data/kana/`, `src/components/practice/KanaStudio.tsx`, `StrokeTracingPad.tsx`):**
  - Full 46 basic Hiragana + 46 basic Katakana gojūon charts with verified stroke counts/orders, 25 dakuten/handakuten each, 33 yōon combinations each, small `っ`/`ッ` & long vowel/`ー` rules, 16 Katakana foreign-word combinations, 20 loanwords, 12 confusing-character comparisons, 4 drill modes (including 60-second Timed Recall), per-character mastery tracking, and an HTML5 Canvas stroke-order tracing pad.
- **36 Playable Structured Adventure Lessons (`src/data/curriculum/{foundation,n5,n4,n3}/`, `src/data/curriculum.ts`):**
  - Replaced all N4/N3 placeholders with 36 fully playable, unit-grouped lessons: **12 Foundation** (Hiragana Harbor, Katakana Market, Foundation Village), **8 JLPT N5** (Sakura District), **8 JLPT N4** (Autumn Kyoto), and **8 JLPT N3** (Mountain Journey), plus unit filter chips and Kana Studio shortcuts on the Journey Map.
- **Modular Skill Banks & Practice/Speaking/Writing Studios (`src/data/{vocabulary,grammar,kanji,reading,listening,speaking,writing}/`, `PracticeView.tsx`, `SpeakingView.tsx`):**
  - Added 70 curated vocabulary items, 23 structured grammar patterns (with formation, examples, and common mistakes), 32 N5–N3 Kanji with stroke-order tracing, 4 graded reading passages with glossaries and comprehension checks, 12 multi-speaker listening dialogues, 9 practical communication roleplays (distinct from JLPT), and 6 guided writing prompts (messages, paragraphs, diary entries).
- **8-Domain Performance-Driven Skill Mastery & Dedicated JLPT Exam Center (`src/utils/progression.ts`, `progressMigration.ts`, `JlptExamCenter.tsx`, `ProfileView.tsx`):**
  - Added real-time performance-driven mastery tracking across Kana, Vocabulary, Grammar, Kanji, Reading, Listening, Speaking, and Writing (`skillMastery` seamlessly sanitized & merged in `progressMigration.ts`), alongside a timed **JLPT Examination Center** (N5, N4, N3) covering all 6 exam sections with diagnostic score breakdowns.

---

## Phase 3 — Supabase Integration Using Raw PostgreSQL SQL (`Code & SQL Ready · Awaiting Supabase SQL Editor Execution`)

**Date:** 2026-12-12  
**Goal:** Integrate Supabase PostgreSQL and Supabase Auth using **raw PostgreSQL SQL migrations (zero ORMs)**, `@supabase/supabase-js`, Row Level Security, PostgreSQL triggers/RPCs, and safe guest-to-account migration while preserving KOTO's existing visual identity, guest learning experience, and all six navigation sections.

### Key Deliverables Implemented
- **Supabase Client & Public Env Config (`src/lib/supabaseClient.ts`, `.env.example`, `docs/SUPABASE_SETUP.md`):**
  - Uses `@supabase/supabase-js` with public `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` variables only (zero ORMs, zero DB connection strings/passwords, zero service-role keys).
- **Modular Raw PostgreSQL Migrations & Database Docs (`supabase/migrations/`, `docs/DATABASE.md`):**
  - `001_initial_schema.sql` — `profiles` (`avatar_url`, `display_name`, `preferred_level`), `learner_progress`, `review_cards`, and `review_logs` (integer `rating` 1..4) with PKs, FKs, check constraints, unique constraints, and indexes.
  - `002_functions_and_triggers.sql` — `set_updated_at()` triggers, `handle_new_user()` profile trigger on `auth.users`, and `SECURITY INVOKER` RPC functions (`record_review_attempt`, `reset_learner_progress`).
  - `003_rls_policies.sql` — Revokes `anon` table privileges, enables RLS on all 4 tables, and enforces `auth.uid()` ownership policies.
- **Repositories & Safe Guest Migration (`src/services/progressRepository.ts`, `src/utils/progressMigration.ts`, `src/components/auth/`):**
  - Implemented `GuestProgressRepository` (`koto_adventure_progress_v1`) and `SupabaseProgressRepository` using parameterized PostgREST queries and atomic PostgreSQL RPCs (`record_review_attempt`, `reset_learner_progress`), strict session ownership verification, anti-duplicate `mergeLearnerProgress`, and crash-safe migration modals.

### Verification Status
- **Unit Tests:** `npx --yes tsx --test src/utils/progression.test.ts src/utils/progressMigration.test.ts src/utils/studyLogic.test.ts` — 16/16 passing (covering progression, pitch accent, `GuestProgressRepository`, anti-duplicate migration, `avatar_url` sanitization, integer review log RPCs, atomic reset RPC, account isolation, and expired-session handling).
- **Dependency Audit:** `bun audit` — 0 vulnerabilities found; zero ORM packages present in `package.json`.
- **Type Check & Production Build:** `npm run lint` (`tsc --noEmit`) and `npm run build` (`vite build`) — passing with zero errors.
- **Browser Verification:** Verified in headless Chromium across Desktop (`1440x900`) and Mobile (`390x844`) covering guest learning, Profile cloud sync card, Auth modal tabs & `VITE_SUPABASE_PUBLISHABLE_KEY` setup notice, reload persistence, and zero console errors.
- **Remote Supabase Database Status:** SQL migration scripts (`001` → `002` → `003`) are ready and must be executed in your Supabase project's SQL Editor (and env vars populated) to complete live end-to-end cloud & multi-user RLS verification.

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
| **Phase 3 — Supabase Auth & Cloud Sync** | Implement `SupabaseProgressRepository`, user accounts, RLS SQL migrations, and safe guest-to-account migration. | **Completed** |
| **Phase 4 — Complete Curriculum Engineering (Foundation → N3)** | Build complete Kana Studio, 36 playable Foundation–N3 lessons, Vocab/Grammar/Kanji/Reading/Listening/Writing studios, 8-domain mastery tracking, and timed JLPT N5/N4/N3 Mock Exams. | **Completed** |
| **Phase 5 — Expanded Audio & Speech Recognition** | Add studio-recorded Japanese voice packs, optional Google OAuth, and microphone pronunciation shadowing. | Planned |
