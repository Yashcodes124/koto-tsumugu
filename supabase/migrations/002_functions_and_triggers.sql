-- ============================================================================
-- KOTO — Phase 3: Raw PostgreSQL Functions & Triggers (No ORM)
-- Migration 002: Triggers, Automatic Profile Creation & Atomic RPC Functions
--
-- Prerequisite:
--   Run 001_initial_schema.sql first.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Shared updated_at maintenance trigger function
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

drop trigger if exists trg_learner_progress_updated_at on public.learner_progress;
create trigger trg_learner_progress_updated_at
  before update on public.learner_progress
  for each row
  execute function public.set_updated_at();

drop trigger if exists trg_review_cards_updated_at on public.review_cards;
create trigger trg_review_cards_updated_at
  before update on public.review_cards
  for each row
  execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. Automatic secure profile creation on new auth.users registration
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_name text;
  safe_name text;
  raw_avatar text;
  safe_avatar text;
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

  raw_avatar := nullif(trim(coalesce(new.raw_user_meta_data ->> 'avatar_url', '')), '');
  if raw_avatar in ('mochi', 'hana', 'ren', 'sora')
     or (raw_avatar is not null and char_length(raw_avatar) <= 500 and raw_avatar ~* '^https://') then
    safe_avatar := raw_avatar;
  else
    safe_avatar := 'mochi';
  end if;

  insert into public.profiles (id, display_name, avatar_url, preferred_level)
  values (new.id, safe_name, safe_avatar, 'Foundation')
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
-- 3. Authenticated PostgreSQL RPC: Atomically record a review card & log entry
--    Uses SECURITY INVOKER so PostgreSQL RLS policies are enforced natively,
--    and derives user_id strictly from auth.uid() (never trusting client input).
-- ----------------------------------------------------------------------------
create or replace function public.record_review_attempt(
  p_item_id text,
  p_rating integer,
  p_review_data jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user_id uuid;
  v_clean_item_id text;
  v_log_id uuid;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  v_clean_item_id := trim(coalesce(p_item_id, ''));
  if char_length(v_clean_item_id) < 1 or char_length(v_clean_item_id) > 120 then
    raise exception 'Invalid review item_id' using errcode = '22023';
  end if;

  if p_rating is null or p_rating < 1 or p_rating > 4 then
    raise exception 'Review rating must be an integer between 1 and 4' using errcode = '22023';
  end if;

  if p_review_data is null or jsonb_typeof(p_review_data) <> 'object' then
    raise exception 'review_data must be a JSON object' using errcode = '22023';
  end if;

  insert into public.review_cards (user_id, item_id, review_data)
  values (v_user_id, v_clean_item_id, p_review_data)
  on conflict (user_id, item_id)
  do update set
    review_data = excluded.review_data,
    updated_at = timezone('utc', now());

  insert into public.review_logs (user_id, item_id, rating)
  values (v_user_id, v_clean_item_id, p_rating)
  returning id into v_log_id;

  return v_log_id;
end;
$$;

revoke all on function public.record_review_attempt(text, integer, jsonb) from public;
grant execute on function public.record_review_attempt(text, integer, jsonb) to authenticated;

-- ----------------------------------------------------------------------------
-- 4. Authenticated PostgreSQL RPC: Atomically reset learner progress & cards
-- ----------------------------------------------------------------------------
create or replace function public.reset_learner_progress(
  p_fresh_progress jsonb
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user_id uuid;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if p_fresh_progress is null or jsonb_typeof(p_fresh_progress) <> 'object' then
    raise exception 'p_fresh_progress must be a JSON object' using errcode = '22023';
  end if;

  delete from public.review_cards
  where user_id = v_user_id;

  insert into public.learner_progress (user_id, progress_data)
  values (v_user_id, p_fresh_progress)
  on conflict (user_id)
  do update set
    progress_data = excluded.progress_data,
    updated_at = timezone('utc', now());
end;
$$;

revoke all on function public.reset_learner_progress(jsonb) from public;
grant execute on function public.reset_learner_progress(jsonb) to authenticated;
