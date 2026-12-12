# KOTO — Supabase Setup Guide (Phase 3 · Raw PostgreSQL SQL)

Follow these steps to connect your Supabase PostgreSQL project to KOTO for email/password authentication and cloud progress synchronization.

> **No ORM:** KOTO uses raw PostgreSQL SQL migrations and `@supabase/supabase-js` directly. See [`docs/DATABASE.md`](./DATABASE.md) for the full table, constraint, trigger, RPC, and RLS reference.

---

## 1. Configure Public Environment Variables

In your local `.env` (or environment configuration), set your Supabase project URL and publishable key:

```env
VITE_SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="YOUR_SUPABASE_PUBLISHABLE_KEY"
```

> **Security Rule:** **Never** place PostgreSQL connection strings, database passwords, Supabase `service_role` keys, or secret API keys in `VITE_*` variables or frontend code.

---

## 2. Run the Raw PostgreSQL Migrations (Required Before Live Sync)

Execute the three SQL scripts under `supabase/migrations/` **in numerical order** inside **Supabase Dashboard → SQL Editor**:

1. `supabase/migrations/001_initial_schema.sql` — Tables (`profiles`, `learner_progress`, `review_cards`, `review_logs`), constraints, and indexes.
2. `supabase/migrations/002_functions_and_triggers.sql` — `set_updated_at()` triggers, automatic `on_auth_user_created` profile creation trigger, and atomic RPC functions (`record_review_attempt`, `reset_learner_progress`).
3. `supabase/migrations/003_rls_policies.sql` — Role privilege hardening and `auth.uid()` Row Level Security policies on every table.

Or via Supabase CLI:
```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

After running all three scripts, execute the verification queries in [`docs/DATABASE.md`](./DATABASE.md) to confirm every table, trigger, RPC, and RLS policy is active.

---

## 3. Configure Supabase Auth Settings

In your Supabase Dashboard → **Authentication → URL Configuration**:
1. Set **Site URL** to your deployed or preview app URL (e.g., `http://localhost:3000` for local development).
2. Add your app URLs to **Redirect URLs** so email confirmation and password recovery links return cleanly to KOTO.
3. Under **Authentication → Providers → Email**, confirm Email authentication is enabled.

---

## 4. Guest Learning & Cloud Migration Behavior

- Learners can explore KOTO and complete lessons immediately as a **Guest** (`GuestProgressRepository`, saved locally under `koto_adventure_progress_v1`).
- When a guest with local progress registers or logs in:
  - If the account has **no cloud progress yet**, KOTO offers to save the guest progress to the cloud (or start fresh).
  - If the account **already has cloud progress**, KOTO lets the learner choose between **Merging Progress** (deduplicating completed lessons and XP so nothing is double-counted) or **Using Cloud Progress**.
  - Local guest progress is cleared only after the cloud save succeeds.
