-- ============================================================================
-- KOTO — Phase 3: Raw PostgreSQL Row Level Security Policies (No ORM)
-- Migration 003: Privilege Hardening & Per-User RLS Policies
--
-- Prerequisites:
--   Run 001_initial_schema.sql and 002_functions_and_triggers.sql first.
--
-- Security Model:
--   - All four user-owned tables enforce RLS via auth.uid().
--   - Anonymous (anon) callers have zero access to user-owned tables.
--   - Curriculum content stays publicly readable from local app data.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Explicit table privilege hygiene (authenticated role only)
-- ----------------------------------------------------------------------------
revoke all on public.profiles from anon, public;
revoke all on public.learner_progress from anon, public;
revoke all on public.review_cards from anon, public;
revoke all on public.review_logs from anon, public;

grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.learner_progress to authenticated;
grant select, insert, update, delete on public.review_cards to authenticated;
grant select, insert, delete on public.review_logs to authenticated;

-- ----------------------------------------------------------------------------
-- 1. public.profiles RLS
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- 2. public.learner_progress RLS
-- ----------------------------------------------------------------------------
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
-- 3. public.review_cards RLS
-- ----------------------------------------------------------------------------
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
-- 4. public.review_logs RLS (append-only history; no UPDATE policy)
-- ----------------------------------------------------------------------------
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
