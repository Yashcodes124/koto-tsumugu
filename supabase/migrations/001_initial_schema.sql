-- ============================================================================
-- KOTO — Phase 3: Raw PostgreSQL Schema (No ORM)
-- Migration 001: Initial Schema, Constraints & Indexes
--
-- Execution order in Supabase SQL Editor:
--   1. supabase/migrations/001_initial_schema.sql
--   2. supabase/migrations/002_functions_and_triggers.sql
--   3. supabase/migrations/003_rls_policies.sql
--
-- Tables created:
--   - public.profiles
--   - public.learner_progress
--   - public.review_cards
--   - public.review_logs
-- ============================================================================

-- Required for gen_random_uuid() on UUID primary keys
create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. public.profiles
--    1:1 learner profile linked to auth.users
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Traveler'
    constraint chk_profiles_display_name_len
      check (char_length(trim(display_name)) between 1 and 60),
  avatar_url text default 'mochi'
    constraint chk_profiles_avatar_url_safe
      check (
        avatar_url is null
        or avatar_url in ('mochi', 'hana', 'ren', 'sora')
        or (
          char_length(avatar_url) <= 500
          and avatar_url ~* '^https://'
        )
      ),
  preferred_level text not null default 'Foundation'
    constraint chk_profiles_preferred_level
      check (preferred_level in ('Foundation', 'N5', 'N4', 'N3')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.profiles is
  'User-owned KOTO traveler profile linked 1:1 to auth.users.';
comment on column public.profiles.avatar_url is
  'Built-in KOTO character key (mochi, hana, ren, sora) or a validated https:// avatar URL.';

create index if not exists idx_profiles_updated_at
  on public.profiles (updated_at desc);

-- ----------------------------------------------------------------------------
-- 2. public.learner_progress
--    Authoritative per-user adventure progress snapshot stored as JSONB
-- ----------------------------------------------------------------------------
create table if not exists public.learner_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  progress_data jsonb not null default '{}'::jsonb
    constraint chk_learner_progress_json_object
      check (jsonb_typeof(progress_data) = 'object'),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.learner_progress is
  'Authoritative JSONB learning progress snapshot per authenticated learner.';

create index if not exists idx_learner_progress_updated_at
  on public.learner_progress (updated_at desc);

-- ----------------------------------------------------------------------------
-- 3. public.review_cards
--    Per-item spaced-repetition memory card state
-- ----------------------------------------------------------------------------
create table if not exists public.review_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null
    constraint chk_review_cards_item_id_len
      check (char_length(trim(item_id)) between 1 and 120),
  review_data jsonb not null default '{}'::jsonb
    constraint chk_review_cards_json_object
      check (jsonb_typeof(review_data) = 'object'),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint uq_review_cards_user_item unique (user_id, item_id)
);

comment on table public.review_cards is
  'Spaced-repetition review state per learner and curriculum item.';

create index if not exists idx_review_cards_user_id
  on public.review_cards (user_id);

create index if not exists idx_review_cards_user_updated
  on public.review_cards (user_id, updated_at desc);

-- ----------------------------------------------------------------------------
-- 4. public.review_logs
--    Append-only review attempt history (integer rating: 1=Again, 2=Hard, 3=Good, 4=Easy)
-- ----------------------------------------------------------------------------
create table if not exists public.review_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null
    constraint chk_review_logs_item_id_len
      check (char_length(trim(item_id)) between 1 and 120),
  rating integer not null
    constraint chk_review_logs_rating_range
      check (rating between 1 and 4),
  reviewed_at timestamptz not null default timezone('utc', now())
);

comment on table public.review_logs is
  'Append-only history of individual review attempts (rating: 1=Again, 2=Hard, 3=Good, 4=Easy).';

create index if not exists idx_review_logs_user_reviewed
  on public.review_logs (user_id, reviewed_at desc);

create index if not exists idx_review_logs_user_item_reviewed
  on public.review_logs (user_id, item_id, reviewed_at desc);
