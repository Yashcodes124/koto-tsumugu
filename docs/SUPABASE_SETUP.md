# KOTO — Supabase Setup Guide (Phase 3 · Raw PostgreSQL SQL)

Follow these steps to connect your Supabase PostgreSQL project to KOTO for email/password authentication and cloud progress synchronization.

> **No ORM:** KOTO uses raw PostgreSQL SQL migrations and `@supabase/supabase-js` directly. See [`docs/DATABASE.md`](./DATABASE.md) for the full table, constraint, trigger, RPC, and RLS reference.

---

## 1. Configure Public Environment Variables

In your local `.env` (or environment configuration), set your Supabase project URL and publishable key:

```env
VITE_SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
VITE_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
# Or: VITE_SUPABASE_PUBLISHABLE_KEY="YOUR_SUPABASE_PUBLISHABLE_KEY"
# Optional: set explicitly for production; leave empty to use the live browser origin
VITE_APP_URL=""
```

> **Security Rule:** **Never** place PostgreSQL connection strings, database passwords, Supabase `service_role` keys, SMTP credentials, or secret API keys in `VITE_*` variables or frontend code. Unused `GEMINI_API_KEY` and server `APP_URL` placeholders were removed from `.env.example`.

---

## 2. Run the Raw PostgreSQL Migrations (Required Before Live Sync)

Execute the SQL scripts under `supabase/migrations/` **in numerical order** inside **Supabase Dashboard → SQL Editor**:

1. `supabase/migrations/001_initial_schema.sql` — Tables (`profiles`, `learner_progress`, `review_cards`, `review_logs`), constraints, and indexes.
2. `supabase/migrations/002_functions_and_triggers.sql` — `set_updated_at()` triggers, automatic `on_auth_user_created` profile creation trigger, and atomic RPC functions (`record_review_attempt`, `reset_learner_progress`).
3. `supabase/migrations/003_rls_policies.sql` — Role privilege hardening and `auth.uid()` Row Level Security policies on every table.
4. `supabase/migrations/004_community_library_schema.sql` — Community Resource Library tables (`community_moderators`, `community_resources`, `resource_bookmarks`, `resource_reports`), constraints, and indexes.
5. `supabase/migrations/005_community_library_functions.sql` — Community Library triggers, moderation status protection, and RPC functions (`moderate_community_resource`, `resolve_resource_report`, `increment_resource_download`).
6. `supabase/migrations/006_community_library_rls_and_storage.sql` — Community Library RLS policies and private `community-resources` Storage bucket policies.

> **Do not apply unapproved proposals automatically:** `docs/MIGRATION_007_PROPOSAL.md` and `docs/COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md` are proposal-only documents and are not included in `supabase/migrations/`.

Or via Supabase CLI:
```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

After running the scripts, execute the verification queries in [`docs/DATABASE.md`](./DATABASE.md) to confirm every table, trigger, RPC, and RLS policy is active.

---

## 3. Configure Supabase Auth URLs, Email Branding & Custom SMTP

In your Supabase Dashboard → **Authentication → URL Configuration**:
1. Set **Site URL** to your live deployed or preview KOTO URL (do **not** leave `http://localhost:3000` when using a hosted URL).
2. Add your hosted preview URL, production domain, and (optionally) `http://localhost:3000/**` to **Redirect URLs** so email confirmation (`/?auth_flow=signup`), password recovery (`/?auth_flow=recovery`), and Google OAuth (`/?auth_flow=oauth`) return cleanly to KOTO.
3. Under **Authentication → Providers → Email**, confirm Email authentication and email confirmation are enabled.
4. *(Optional)* Under **Authentication → Providers → Google**, configure Google OAuth using your Google Cloud Console Web Application **Client ID** and **Client Secret**, and add Supabase's callback URL (`https://<YOUR_PROJECT_REF>.supabase.co/auth/v1/callback`) to Google Cloud Console. Never store the Google Client Secret in `.env` or frontend code.
5. Paste KOTO's branded HTML templates from `supabase/templates/` into **Authentication → Emails → Templates** (`confirm_signup.html`, `reset_password.html`, and optionally `change_email.html`, `magic_link.html`, `reauthenticate.html` only if those flows are enabled).

For complete redirect allowlist rules, Google Cloud Console instructions, email branding setup, and Custom SMTP requirements (SPF/DKIM/DMARC), see [`docs/AUTH_AND_EMAIL_BRANDING.md`](./AUTH_AND_EMAIL_BRANDING.md).

---

## 4. Guest Learning & Cloud Migration Behavior

- Learners can explore KOTO and complete lessons immediately as a **Guest** (`GuestProgressRepository`, saved locally under `koto_adventure_progress_v1`).
- When a guest with local progress registers or logs in:
  - If the account has **no cloud progress yet**, KOTO offers to save the guest progress to the cloud (or start fresh).
  - If the account **already has cloud progress**, KOTO lets the learner choose between **Merging Progress** (deduplicating completed lessons and XP so nothing is double-counted) or **Using Cloud Progress**.
  - Local guest progress is cleared only after the cloud save succeeds.

---

## 5. Safe Manual Rollout Sequence (Migrations `004`–`006` Verification)

Use this exact sequence when enabling Community Library tables on a live Supabase project (do **not** apply Migration `007` or `docs/COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md` as part of this rollout):

1. Back up your database (or confirm point-in-time recovery / snapshot availability in Supabase Dashboard).
2. Confirm `.env` points to the intended project (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` or `VITE_SUPABASE_PUBLISHABLE_KEY`). Never commit secrets or place `service_role` keys in `VITE_*`.
3. Run [`supabase/verification/00_preflight_read_only.sql`](../supabase/verification/00_preflight_read_only.sql) in **Supabase SQL Editor** and save the baseline output.
4. Confirm migrations `001`–`003` (`profiles`, `learner_progress`, `review_cards`, `review_logs`, triggers, RPCs, and RLS policies) are present and RLS is enabled.
5. Run `supabase/migrations/004_community_library_schema.sql` in **Supabase SQL Editor** (if not yet applied).
6. Run `supabase/migrations/005_community_library_functions.sql` in **Supabase SQL Editor**.
7. Run `supabase/migrations/006_community_library_rls_and_storage.sql` in **Supabase SQL Editor**.
8. Run [`supabase/verification/01_postflight_read_only.sql`](../supabase/verification/01_postflight_read_only.sql) and verify every expected table, RLS flag, policy, trigger, function, `anon` grant check, and private Storage bucket returns `PASS`.
9. Verify `storage.buckets` lists `community-resources` with `public = false` and `file_size_limit = 15728640` (15 MB).
10. Sign up your designated admin account in KOTO, copy its UUID from **Authentication → Users**, and insert it into `public.community_moderators` (see [`docs/COMMUNITY_LIBRARY_DATABASE.md`](./COMMUNITY_LIBRARY_DATABASE.md)).
11. Confirm moderator count via `select count(*) from public.community_moderators;` and confirm the **Moderation** tab appears for that account only.
12. Create two non-moderator test learner accounts (**User A** and **User B**) and execute every row in [`supabase/verification/02_live_rls_test_matrix.md`](../supabase/verification/02_live_rls_test_matrix.md), recording actual results honestly.
13. Confirm Auth **Site URL**, **Redirect URLs**, email templates, and SMTP settings match your deployed origin ([`docs/AUTH_AND_EMAIL_BRANDING.md`](./AUTH_AND_EMAIL_BRANDING.md)).
14. Only after **all** matrix rows pass on the live project, remove temporary test uploads/rows and mark the Community Library ready for production use.

---

## 6. Deployment Readiness (No Production Deployment Performed Yet)

KOTO is a pure client-side **Vite + React + TypeScript** SPA (`dist/` output, no Node.js backend required).

| Option | Fit for KOTO | SPA Fallback Handling | Notes |
|---|---|---|---|
| **Cloudflare Pages** *(recommended for static Vite SPA)* | Best fit: zero server containers, global CDN, free tier, automatic HTTPS, instant preview URLs | Built-in SPA fallback when no `404.html` exists (routes unknown paths to `index.html`) | Simplest operational footprint; ideal for static Vite builds |
| **Google Cloud Run** | Good fit if standardizing on GCP alongside existing preview hosting | Requires a lightweight static container (e.g., Nginx/Caddy with `try_files $uri /index.html;`) and a `Dockerfile` | Slightly more maintenance than static hosting for a pure SPA |

### Build & Environment Specification
- **Build command:** `bun run build` (runs `vite build`; verify `bun run typecheck && bun run test` in CI first)
- **Output directory:** `dist`
- **Required public build-time environment variables:**
  - `VITE_SUPABASE_URL` — `https://<YOUR_PROJECT_REF>.supabase.co`
  - `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY`) — public browser key only
  - `VITE_APP_URL` — canonical production HTTPS origin (e.g. `https://koto.yourdomain.com`); leave empty in preview/dev so `window.location.origin` is used
- **SPA route fallback:** Ensure `/auth/callback` and `/auth/confirm` rewrite to `/index.html` (KOTO itself defaults redirects to `/?auth_flow=signup|recovery|oauth` so root `/` works even without custom server rewrites).
- **HTTPS & domain:** Production **must** use HTTPS (`normalizeSafeOrigin()` rejects non-local plain `http://`). No domain has been purchased, DNS configured, or production URL deployed yet.

### Pre-Deployment Checklist
1. Choose host (**Cloudflare Pages** or **Cloud Run**) and connect repository.
2. Configure public `VITE_*` build-time variables only (never secrets, `service_role`, DB passwords, Google Client Secret, or SMTP credentials).
3. Run `bun run typecheck`, `bun run test`, and `bun run build` cleanly.
4. Once the production HTTPS URL exists, set `VITE_APP_URL` to that origin and rebuild if needed.
5. Update **Supabase Dashboard → Authentication → URL Configuration** (`Site URL` and `Redirect URLs`).
6. Add the production origin to **Google Cloud Console → Authorized JavaScript origins** (if Google OAuth is enabled).
7. Paste & test KOTO email templates (and configure Custom SMTP + SPF/DKIM/DMARC before public launch).
8. Execute the live checklist in [`docs/AUTH_AND_EMAIL_BRANDING.md`](./AUTH_AND_EMAIL_BRANDING.md) §4 and [`supabase/verification/02_live_rls_test_matrix.md`](../supabase/verification/02_live_rls_test_matrix.md).

