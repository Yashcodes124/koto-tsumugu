-- ============================================================================
-- KOTO — Phase 3: Supabase Authentication & Cloud Progress Synchronization
-- Migration: 202612120001_koto_auth_and_progress.sql
--
-- Tables:
--   1. public.profiles          (user profile linked 1:1 to auth.users)
--   2. public.learner_progress  (authoritative learner progress JSONB snapshot)
--   3. public.review_cards      (per-item spaced-repetition card state)
--   4. public.review_logs       (append-only review history per card rating)
--
-- Security:
--   - Row Level Security (RLS) enabled on EVERY user-owned table.
--   - Users may only read, insert, update, and delete their own records.
--   - Automatic profile creation trigger runs with fixed search_path = public.
--   - Curriculum content remains served from local public data.
-- ============================================================================

-- Ensure pgcrypto is available for gen_random_uuid()
create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Shared updated_at trigger helper
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. profiles
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Traveler'
    check (char_length(trim(display_name)) between 1 and 60),
  avatar text not null default 'mochi'
    check (avatar in ('mochi', 'hana', 'ren', 'sora')),
  preferred_level text not null default 'Foundation'
    check (preferred_level in ('Foundation', 'N5', 'N4', 'N3')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own"
  on public.profiles
  for delete
  to authenticated
  using (auth.uid() = id);

-- Automatically create a profile row when a new auth.users account registers
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_name text;
  safe_name text;
begin
  raw_name := coalesce(
    new.raw_user_meta_data ->> 'display_name',
    split_part(coalesce(new.email, ''), '@', 1),
    'Traveler'
  );
  safe_name := left(nullif(trim(raw_name), ''), 60);
  if safe_name is null then
    safe_name := 'Traveler';
  end if;

  insert into public.profiles (id, display_name, avatar, preferred_level)
  values (new.id, safe_name, 'mochi', 'Foundation')
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. learner_progress
-- ----------------------------------------------------------------------------
create table if not exists public.learner_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  progress_data jsonb not null default '{}'::jsonb
    check (jsonb_typeof(progress_data) = 'object'),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_learner_progress_updated_at
  on public.learner_progress (updated_at desc);

drop trigger if exists trg_learner_progress_updated_at on public.learner_progress;
create trigger trg_learner_progress_updated_at
  before update on public.learner_progress
  for each row
  execute function public.set_updated_at();

alter table public.learner_progress enable row level security;

drop policy if exists "learner_progress_select_own" on public.learner_progress;
create policy "learner_progress_select_own"
  on public.learner_progress
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "learner_progress_insert_own" on public.learner_progress;
create policy "learner_progress_insert_own"
  on public.learner_progress
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "learner_progress_update_own" on public.learner_progress;
create policy "learner_progress_update_own"
  on public.learner_progress
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "learner_progress_delete_own" on public.learner_progress;
create policy "learner_progress_delete_own"
  on public.learner_progress
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 3. review_cards
-- ----------------------------------------------------------------------------
create table if not exists public.review_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null check (char_length(trim(item_id)) between 1 and 120),
  review_data jsonb not null default '{}'::jsonb
    check (jsonb_typeof(review_data) = 'object'),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint uq_review_cards_user_item unique (user_id, item_id)
);

create index if not exists idx_review_cards_user_id
  on public.review_cards (user_id);

create index if not exists idx_review_cards_user_updated
  on public.review_cards (user_id, updated_at desc);

drop trigger if exists trg_review_cards_updated_at on public.review_cards;
create trigger trg_review_cards_updated_at
  before update on public.review_cards
  for each row
  execute function public.set_updated_at();

alter table public.review_cards enable row level security;

drop policy if exists "review_cards_select_own" on public.review_cards;
create policy "review_cards_select_own"
  on public.review_cards
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "review_cards_insert_own" on public.review_cards;
create policy "review_cards_insert_own"
  on public.review_cards
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "review_cards_update_own" on public.review_cards;
create policy "review_cards_update_own"
  on public.review_cards
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "review_cards_delete_own" on public.review_cards;
create policy "review_cards_delete_own"
  on public.review_cards
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 4. review_logs
-- ----------------------------------------------------------------------------
create table if not exists public.review_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null check (char_length(trim(item_id)) between 1 and 120),
  rating text not null check (rating in ('again', 'good')),
  reviewed_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_review_logs_user_reviewed
  on public.review_logs (user_id, reviewed_at desc);

create index if not exists idx_review_logs_user_item
  on public.review_logs (user_id, item_id, reviewed_at desc);

alter table public.review_logs enable row level security;

drop policy if exists "review_logs_select_own" on public.review_logs;
create policy "review_logs_select_own"
  on public.review_logs
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "review_logs_insert_own" on public.review_logs;
create policy "review_logs_insert_own"
  on public.review_logs
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "review_logs_delete_own" on public.review_logs;
create policy "review_logs_delete_own"
  on public.review_logs
  for delete
  to authenticated
  using (auth.uid() = user_id);
