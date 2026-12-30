-- ============================================================================
-- KOTO — Phase 5: Community Resource Library Functions & Triggers (ZERO ORMs)
-- Migration 005: Moderation Guards, Bookmark Counters & Secure RPCs
--
-- Prerequisite:
--   Run 002_functions_and_triggers.sql and 004_community_library_schema.sql first.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. updated_at triggers on Community Library tables
-- ----------------------------------------------------------------------------
drop trigger if exists trg_community_resources_updated_at on public.community_resources;
create trigger trg_community_resources_updated_at
  before update on public.community_resources
  for each row
  execute function public.set_updated_at();

drop trigger if exists trg_resource_reports_updated_at on public.resource_reports;
create trigger trg_resource_reports_updated_at
  before update on public.resource_reports
  for each row
  execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. Helper: Check whether a user is a registered Community Moderator / Admin
--    SECURITY DEFINER with fixed search_path so RLS policies can safely call it
--    without causing recursive policy evaluation.
-- ----------------------------------------------------------------------------
create or replace function public.is_community_moderator(p_uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null
    and p_uid is not null
    and p_uid = auth.uid()
    and exists (
      select 1
      from public.community_moderators m
      where m.user_id = auth.uid()
        and m.role in ('moderator', 'admin')
    );
$$;

revoke all on function public.is_community_moderator(uuid) from public;
grant execute on function public.is_community_moderator(uuid) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 3. Moderation Guard Trigger on public.community_resources
--    - Every new upload MUST begin as status = 'pending' (never auto-published).
--    - Non-moderators cannot self-approve, toggle editor_featured, forge
--      uploader_id, or tamper with counters.
--    - Editing content on a previously approved/rejected item resets it to
--      'pending' so changes cannot bypass review.
-- ----------------------------------------------------------------------------
create or replace function public.enforce_resource_moderation_guard()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_uid uuid;
  v_is_mod boolean;
begin
  v_uid := auth.uid();
  v_is_mod := v_uid is not null and public.is_community_moderator(v_uid);

  if tg_op = 'INSERT' then
    -- Bind uploader strictly to caller when executed through Supabase API
    if v_uid is not null then
      new.uploader_id := v_uid;
    end if;

    -- Enforce pending moderation state on all new submissions
    new.status := 'pending';
    new.editor_featured := false;
    new.approved_by := null;
    new.approved_at := null;
    new.rejection_reason := null;
    new.bookmarks_count := 0;
    new.downloads_count := 0;

    -- Ensure storage_path is scoped under uploader_id when provided
    if new.storage_path is not null
       and left(new.storage_path, char_length(new.uploader_id::text) + 1) <> (new.uploader_id::text || '/') then
      raise exception 'Storage path must reside under uploader folder' using errcode = '42501';
    end if;

    return new;
  end if;

  if tg_op = 'UPDATE' then
    -- Never allow changing ownership
    new.uploader_id := old.uploader_id;

    -- Non-moderators cannot alter moderation fields or server-managed counters
    if not v_is_mod and current_user <> 'postgres' then
      new.editor_featured := old.editor_featured;
      new.approved_by := old.approved_by;
      new.approved_at := old.approved_at;
      new.rejection_reason := old.rejection_reason;
      new.bookmarks_count := old.bookmarks_count;
      new.downloads_count := old.downloads_count;

      if new.status <> old.status then
        raise exception 'Only authorized moderators may change publication status' using errcode = '42501';
      end if;

      -- Any substantive content edit returns the item to pending review
      if new.title <> old.title
         or new.description <> old.description
         or coalesce(new.external_url, '') <> coalesce(old.external_url, '')
         or coalesce(new.storage_path, '') <> coalesce(old.storage_path, '') then
        new.status := 'pending';
        new.approved_by := null;
        new.approved_at := null;
        new.rejection_reason := null;
      end if;
    end if;

    return new;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_community_resources_moderation_guard on public.community_resources;
create trigger trg_community_resources_moderation_guard
  before insert or update on public.community_resources
  for each row
  execute function public.enforce_resource_moderation_guard();

-- ----------------------------------------------------------------------------
-- 4. Server-maintained bookmarks_count trigger
-- ----------------------------------------------------------------------------
create or replace function public.sync_resource_bookmark_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update public.community_resources
    set bookmarks_count = bookmarks_count + 1
    where id = new.resource_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.community_resources
    set bookmarks_count = greatest(0, bookmarks_count - 1)
    where id = old.resource_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_resource_bookmarks_count on public.resource_bookmarks;
create trigger trg_resource_bookmarks_count
  after insert or delete on public.resource_bookmarks
  for each row
  execute function public.sync_resource_bookmark_count();

-- ----------------------------------------------------------------------------
-- 5. Moderator RPC: Approve, Reject, or Remove a Community Resource
-- ----------------------------------------------------------------------------
create or replace function public.moderate_community_resource(
  p_resource_id uuid,
  p_new_status text,
  p_rejection_reason text default null,
  p_editor_featured boolean default null
)
returns public.community_resources
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid;
  v_clean_reason text;
  v_updated public.community_resources;
begin
  v_uid := auth.uid();
  if v_uid is null or not public.is_community_moderator(v_uid) then
    raise exception 'Moderator privileges required' using errcode = '42501';
  end if;

  if p_new_status not in ('pending', 'approved', 'rejected', 'removed') then
    raise exception 'Invalid moderation status' using errcode = '22023';
  end if;

  v_clean_reason := nullif(trim(coalesce(p_rejection_reason, '')), '');
  if p_new_status in ('rejected', 'removed') and v_clean_reason is null then
    raise exception 'A reason is required when rejecting or removing a resource' using errcode = '22023';
  end if;

  update public.community_resources
  set
    status = p_new_status,
    rejection_reason = case
      when p_new_status in ('rejected', 'removed') then left(v_clean_reason, 600)
      else null
    end,
    approved_by = case
      when p_new_status = 'approved' then v_uid
      else approved_by
    end,
    approved_at = case
      when p_new_status = 'approved' then timezone('utc', now())
      else approved_at
    end,
    editor_featured = case
      when p_new_status <> 'approved' then false
      when p_editor_featured is not null then p_editor_featured
      else editor_featured
    end
  where id = p_resource_id
  returning * into v_updated;

  if v_updated.id is null then
    raise exception 'Resource not found' using errcode = 'P0002';
  end if;

  return v_updated;
end;
$$;

revoke all on function public.moderate_community_resource(uuid, text, text, boolean) from public;
grant execute on function public.moderate_community_resource(uuid, text, text, boolean) to authenticated;

-- ----------------------------------------------------------------------------
-- 6. Moderator RPC: Resolve or dismiss a resource / copyright report
-- ----------------------------------------------------------------------------
create or replace function public.resolve_resource_report(
  p_report_id uuid,
  p_status text,
  p_resolution_note text default null
)
returns public.resource_reports
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid;
  v_updated public.resource_reports;
begin
  v_uid := auth.uid();
  if v_uid is null or not public.is_community_moderator(v_uid) then
    raise exception 'Moderator privileges required' using errcode = '42501';
  end if;

  if p_status not in ('reviewed', 'dismissed', 'actioned') then
    raise exception 'Invalid report resolution status' using errcode = '22023';
  end if;

  update public.resource_reports
  set
    status = p_status,
    reviewed_by = v_uid,
    resolution_note = left(nullif(trim(coalesce(p_resolution_note, '')), ''), 600)
  where id = p_report_id
  returning * into v_updated;

  if v_updated.id is null then
    raise exception 'Report not found' using errcode = 'P0002';
  end if;

  return v_updated;
end;
$$;

revoke all on function public.resolve_resource_report(uuid, text, text) from public;
grant execute on function public.resolve_resource_report(uuid, text, text) to authenticated;

-- ----------------------------------------------------------------------------
-- 7. Public/Authenticated RPC: Increment download/open counter on approved items
-- ----------------------------------------------------------------------------
create or replace function public.increment_resource_download(
  p_resource_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.community_resources
  set downloads_count = downloads_count + 1
  where id = p_resource_id
    and status = 'approved';
end;
$$;

revoke all on function public.increment_resource_download(uuid) from public;
grant execute on function public.increment_resource_download(uuid) to anon, authenticated;
