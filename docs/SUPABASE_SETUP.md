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
2. Add your hosted preview URL, production domain, and (optionally) `http://localhost:3000/**` to **Redirect URLs** so email confirmation (`/?auth_flow=signup`) and password recovery (`/?auth_flow=recovery`) links return cleanly to KOTO.
3. Under **Authentication → Providers → Email**, confirm Email authentication and email confirmation are enabled.
4. Paste KOTO's branded HTML templates from `supabase/templates/confirm_signup.html` and `supabase/templates/reset_password.html` into **Authentication → Emails → Templates**.

For complete redirect allowlist rules, email branding setup, and Custom SMTP requirements (SPF/DKIM/DMARC), see [`docs/AUTH_AND_EMAIL_BRANDING.md`](./AUTH_AND_EMAIL_BRANDING.md).

---

## 4. Guest Learning & Cloud Migration Behavior

- Learners can explore KOTO and complete lessons immediately as a **Guest** (`GuestProgressRepository`, saved locally under `koto_adventure_progress_v1`).
- When a guest with local progress registers or logs in:
  - If the account has **no cloud progress yet**, KOTO offers to save the guest progress to the cloud (or start fresh).
  - If the account **already has cloud progress**, KOTO lets the learner choose between **Merging Progress** (deduplicating completed lessons and XP so nothing is double-counted) or **Using Cloud Progress**.
  - Local guest progress is cleared only after the cloud save succeeds.
