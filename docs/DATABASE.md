# KOTO — PostgreSQL Database Architecture & SQL Setup

KOTO uses **Supabase PostgreSQL** with **100% raw PostgreSQL SQL migrations** and `@supabase/supabase-js` for frontend authentication and secure API/RPC access.

> **Architecture Rule — Zero ORMs:** Prisma, Drizzle, Sequelize, TypeORM, and schema generators are intentionally excluded. Every table, constraint, index, trigger, PostgreSQL function, RPC, and Row Level Security (RLS) policy is authored and versioned directly in SQL under `supabase/migrations/`.

---

## 1. Required SQL Scripts to Execute in Supabase SQL Editor

Before cloud sign-in and synchronization can run against your Supabase project, execute the core migrations (`001`–`003`) and, for the Community Library, migrations `004`–`006`, **in exact numerical order** inside **Supabase Dashboard → SQL Editor**:

1. **`supabase/migrations/001_initial_schema.sql`** — Creates the `pgcrypto` extension, all 4 core tables (`profiles`, `learner_progress`, `review_cards`, `review_logs`), primary/foreign keys, check constraints, unique constraints, and indexes.
2. **`supabase/migrations/002_functions_and_triggers.sql`** — Creates `set_updated_at()` triggers, the `on_auth_user_created` automatic profile trigger (`handle_new_user()`), and atomic PostgreSQL RPC functions (`record_review_attempt`, `reset_learner_progress`).
3. **`supabase/migrations/003_rls_policies.sql`** — Revokes anonymous access, grants scoped `authenticated` privileges, enables Row Level Security on every user-owned table, and installs `auth.uid()` ownership policies.
4. **`supabase/migrations/004_community_library_schema.sql`** — Community Resource Library schema (`community_moderators`, `community_resources`, `resource_bookmarks`, `resource_reports`).
5. **`supabase/migrations/005_community_library_functions.sql`** — Community Library triggers and moderation/download RPCs.
6. **`supabase/migrations/006_community_library_rls_and_storage.sql`** — Community Library RLS policies and private `community-resources` Storage bucket policies (detailed in [`docs/COMMUNITY_LIBRARY_DATABASE.md`](./COMMUNITY_LIBRARY_DATABASE.md)).

All six migrations are idempotent (`CREATE TABLE IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, `DROP TRIGGER/POLICY IF EXISTS`) and can be re-run safely if needed. Future schema changes must be added as new numbered files rather than mutating applied history. **`docs/MIGRATION_007_PROPOSAL.md` and `docs/COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md` are unapplied proposals and must not be executed without separate approval.**

---

## 2. Schema Reference

### `public.profiles`
Stores traveler display details linked 1:1 to `auth.users`.

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `REFERENCES auth.users(id) ON DELETE CASCADE` | Matches `auth.uid()` |
| `display_name` | `text` | `NOT NULL DEFAULT 'Traveler'`, trimmed length `1..60` | Shown on Home & Profile |
| `avatar_url` | `text` | `DEFAULT 'mochi'`, companion key (`mochi`/`hana`/`ren`/`sora`) or `https://` URL (`<= 500` chars) | Rejects unsafe URL schemes |
| `preferred_level` | `text` | `NOT NULL DEFAULT 'Foundation'`, `IN ('Foundation', 'N5', 'N4', 'N3')` | Learner's target JLPT track |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT timezone('utc', now())` | Account profile creation time |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT timezone('utc', now())` | Maintained by `trg_profiles_updated_at` |

### `public.learner_progress`
Stores the learner's authoritative adventure progress snapshot (XP, streak, completed lessons, unlocked achievements, practice/speaking counts).

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `user_id` | `uuid` | `PRIMARY KEY`, `REFERENCES auth.users(id) ON DELETE CASCADE` | One row per user |
| `progress_data` | `jsonb` | `NOT NULL DEFAULT '{}'::jsonb`, `jsonb_typeof = 'object'` | Validated on read/write by `sanitizeProgressPayload` (includes `fsrsSettings` & `reviewHistory` cache) |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT timezone('utc', now())` | Maintained by `trg_learner_progress_updated_at` |

### `public.review_cards`
Stores per-item `ts-fsrs` spaced-repetition memory state for each learner.

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Surrogate card ID |
| `user_id` | `uuid` | `NOT NULL`, `REFERENCES auth.users(id) ON DELETE CASCADE` | Owner ID |
| `item_id` | `text` | `NOT NULL`, trimmed length `1..120` | Matches KOTO catalog ID (`rev-*`, `vocab:*`, `grammar:*`, `kanji:*`, `kana:*`) |
| `review_data` | `jsonb` | `NOT NULL DEFAULT '{}'::jsonb`, `jsonb_typeof = 'object'` | Serialized `ts-fsrs` state (`due`, `stability`, `difficulty`, `reps`, `lapses`, `state`, `last_review`) + `contentType` & `jlptLevel` |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT timezone('utc', now())` | Maintained by `trg_review_cards_updated_at` |

- **Unique Constraint:** `uq_review_cards_user_item UNIQUE (user_id, item_id)`
- **Indexes:** `idx_review_cards_user_id (user_id)`, `idx_review_cards_user_updated (user_id, updated_at DESC)`

### `public.review_logs`
Append-only log of individual FSRS review attempts powering retention and daily review analytics.

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Log entry ID |
| `user_id` | `uuid` | `NOT NULL`, `REFERENCES auth.users(id) ON DELETE CASCADE` | Owner ID |
| `item_id` | `text` | `NOT NULL`, trimmed length `1..120` | Reviewed catalog item |
| `rating` | `integer` | `NOT NULL CHECK (rating BETWEEN 1 AND 4)` | `1 = Again`, `2 = Hard`, `3 = Good`, `4 = Easy` |
| `reviewed_at` | `timestamptz` | `NOT NULL DEFAULT timezone('utc', now())` | UTC timestamp of review |

- **Indexes:** `idx_review_logs_user_reviewed (user_id, reviewed_at DESC)`, `idx_review_logs_user_item_reviewed (user_id, item_id, reviewed_at DESC)`

---

## 3. PostgreSQL Functions, Triggers & RPCs

| Object | Type | Security Mode | Purpose |
| :--- | :--- | :--- | :--- |
| `public.set_updated_at()` | Trigger function | `INVOKER`, `search_path = public` | Automatically refreshes `updated_at` on `UPDATE` for `profiles`, `learner_progress`, and `review_cards`. |
| `public.handle_new_user()` | Trigger function (`on_auth_user_created`) | `SECURITY DEFINER`, `search_path = public` | Auto-inserts a `public.profiles` row whenever a user registers in `auth.users`, clamping `display_name` and validating `avatar_url`. |
| `public.record_review_attempt(p_item_id, p_rating, p_review_data)` | RPC function | `SECURITY INVOKER`, `search_path = public` | Atomically upserts `review_cards` and appends to `review_logs` using `auth.uid()` directly (never accepting client-supplied `user_id`). |
| `public.reset_learner_progress(p_fresh_progress)` | RPC function | `SECURITY INVOKER`, `search_path = public` | Atomically clears `review_cards` and resets `learner_progress` for `auth.uid()`. |

---

## 4. Row Level Security (RLS) Policy Matrix

| Table | `anon` | `authenticated` SELECT | `authenticated` INSERT | `authenticated` UPDATE | `authenticated` DELETE |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `profiles` | Denied | `auth.uid() = id` | `auth.uid() = id` | `auth.uid() = id` | `auth.uid() = id` |
| `learner_progress` | Denied | `auth.uid() = user_id` | `auth.uid() = user_id` | `auth.uid() = user_id` | `auth.uid() = user_id` |
| `review_cards` | Denied | `auth.uid() = user_id` | `auth.uid() = user_id` | `auth.uid() = user_id` | `auth.uid() = user_id` |
| `review_logs` | Denied | `auth.uid() = user_id` | `auth.uid() = user_id` | Denied (append-only) | `auth.uid() = user_id` |

Curriculum content (`src/data/curriculum.ts`) remains bundled locally and publicly readable without database round-trips.

---

## 5. Post-Migration Verification Queries

After running migrations `001`, `002`, and `003` in the Supabase SQL Editor, run this read-only verification query to confirm tables, RLS, triggers, and RPCs are installed:

```sql
-- 1. Confirm all 4 tables exist with RLS enabled
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in ('profiles', 'learner_progress', 'review_cards', 'review_logs')
order by tablename;

-- 2. Confirm all expected RLS policies exist
select tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public'
  and tablename in ('profiles', 'learner_progress', 'review_cards', 'review_logs')
order by tablename, policyname;

-- 3. Confirm triggers and RPC functions exist
select routine_name, security_type
from information_schema.routines
where routine_schema = 'public'
  and routine_name in (
    'set_updated_at',
    'handle_new_user',
    'record_review_attempt',
    'reset_learner_progress'
  )
order by routine_name;
```

### Verifying RLS Isolation Between Two Users
1. Register **User A** in KOTO, complete Lesson 1, and confirm `learner_progress` has a row for User A.
2. Log out and register **User B**; confirm User B starts with 0 XP and cannot read User A's progress.
3. Optionally, verify in SQL Editor by simulating User B's JWT claims (`set local role authenticated; select set_config('request.jwt.claim.sub', '<USER_B_UUID>', true); select * from public.learner_progress;`) — only User B's row (if any) will be returned.
