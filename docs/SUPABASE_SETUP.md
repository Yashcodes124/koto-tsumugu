# KOTO — Supabase Setup Guide (Phase 3)

Follow these steps to connect your Supabase project to KOTO for email/password authentication and cloud progress synchronization.

---

## 1. Configure Environment Variables

In your local `.env` (or AI Studio Secrets / environment configuration), set your Supabase project URL and public key:

```env
VITE_SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
VITE_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY"
```

> **Note:** KOTO also supports `VITE_SUPABASE_PUBLISHABLE_KEY` if your project uses Supabase's newer `sb_publishable_...` key format. **Never** place a `service_role` or secret key in any `VITE_*` variable or frontend code.

---

## 2. Apply the Database Migration

Run the migration file located at:

```text
supabase/migrations/202612120001_koto_auth_and_progress.sql
```

You can apply it either way:

### Option A: Supabase Dashboard SQL Editor
1. Open your Supabase project dashboard → **SQL Editor**.
2. Create a new query, paste the contents of `supabase/migrations/202612120001_koto_auth_and_progress.sql`, and click **Run**.

### Option B: Supabase CLI
```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

This creates:
- `public.profiles` (auto-created on registration via the `on_auth_user_created` trigger)
- `public.learner_progress` (JSONB progress snapshot per user)
- `public.review_cards` (per-item spaced-repetition card state)
- `public.review_logs` (review history per recall rating)
- Indexes and Row Level Security (`RLS`) policies ensuring users can only read and modify their own rows.

---

## 3. Configure Supabase Auth Settings

In your Supabase Dashboard → **Authentication → URL Configuration**:
1. Set **Site URL** to your deployed or preview app URL (e.g., `http://localhost:3000` for local development).
2. Add your app URLs to **Redirect URLs** so email verification and password reset links return cleanly to KOTO.
3. Under **Authentication → Providers → Email**, ensure Email authentication is enabled.

---

## 4. Guest Learning & Cloud Migration Behavior

- Learners can explore KOTO and complete lessons immediately as a **Guest** (saved locally under `koto_adventure_progress_v1`).
- When a guest with local progress registers or signs in:
  - If the account has **no cloud progress yet**, KOTO offers to save the guest progress to the cloud (or start fresh).
  - If the account **already has cloud progress**, KOTO lets the learner choose between **Merging Progress** (deduplicating completed lessons and XP so nothing is double-counted) or **Using Cloud Progress**.
  - Local guest progress is only replaced after the cloud save succeeds.
