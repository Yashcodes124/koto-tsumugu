-- ============================================================================
-- KOTO — Phase 5: Community Library RLS & Supabase Storage Security (ZERO ORMs)
-- Migration 006: Least-Privilege Grants, Table RLS & Private Storage Bucket
--
-- Prerequisite:
--   Run 004_community_library_schema.sql and 005_community_library_functions.sql first.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Explicit table privilege hardening (Principle of Least Privilege)
--    Guests (anon) can ONLY read approved public resources.
--    All uploads, bookmarks, and reports require an authenticated Supabase session.
-- ----------------------------------------------------------------------------
revoke all on public.community_moderators from anon, authenticated;
revoke all on public.community_resources from anon, authenticated;
revoke all on public.resource_bookmarks from anon, authenticated;
revoke all on public.resource_reports from anon, authenticated;

grant select on public.community_moderators to authenticated;
grant select on public.community_resources to anon;
grant select, insert, update, delete on public.community_resources to authenticated;
grant select, insert, delete on public.resource_bookmarks to authenticated;
grant select, insert, update on public.resource_reports to authenticated;

-- ----------------------------------------------------------------------------
-- 2. Enable Row Level Security on all Community Library tables
-- ----------------------------------------------------------------------------
alter table public.community_moderators enable row level security;
alter table public.community_resources enable row level security;
alter table public.resource_bookmarks enable row level security;
alter table public.resource_reports enable row level security;

-- ----------------------------------------------------------------------------
-- 3. public.community_moderators RLS
--    Users may only check their own moderator row; admins/moderators can list team.
-- ----------------------------------------------------------------------------
drop policy if exists "moderators_select_self_or_team" on public.community_moderators;
create policy "moderators_select_self_or_team"
  on public.community_moderators
  for select
  to authenticated
  using (
    user_id = auth.uid()
    or public.is_community_moderator(auth.uid())
  );

-- ----------------------------------------------------------------------------
-- 4. public.community_resources RLS
--    - Guests & learners see ONLY status = 'approved' items publicly.
--    - Uploaders can see, edit, and delete their own submissions in any state.
--    - Moderators can view and moderate all submissions.
--    - New inserts MUST satisfy uploader_id = auth.uid() AND status = 'pending'.
-- ----------------------------------------------------------------------------
drop policy if exists "community_resources_select_approved_public" on public.community_resources;
create policy "community_resources_select_approved_public"
  on public.community_resources
  for select
  to anon, authenticated
  using (status = 'approved');

drop policy if exists "community_resources_select_own" on public.community_resources;
create policy "community_resources_select_own"
  on public.community_resources
  for select
  to authenticated
  using (uploader_id = auth.uid());

drop policy if exists "community_resources_select_moderator" on public.community_resources;
create policy "community_resources_select_moderator"
  on public.community_resources
  for select
  to authenticated
  using (public.is_community_moderator(auth.uid()));

drop policy if exists "community_resources_insert_own_pending" on public.community_resources;
create policy "community_resources_insert_own_pending"
  on public.community_resources
  for insert
  to authenticated
  with check (
    uploader_id = auth.uid()
    and status = 'pending'
    and editor_featured = false
  );

drop policy if exists "community_resources_update_own_or_moderator" on public.community_resources;
create policy "community_resources_update_own_or_moderator"
  on public.community_resources
  for update
  to authenticated
  using (
    uploader_id = auth.uid()
    or public.is_community_moderator(auth.uid())
  )
  with check (
    uploader_id = auth.uid()
    or public.is_community_moderator(auth.uid())
  );

drop policy if exists "community_resources_delete_own_or_moderator" on public.community_resources;
create policy "community_resources_delete_own_or_moderator"
  on public.community_resources
  for delete
  to authenticated
  using (
    uploader_id = auth.uid()
    or public.is_community_moderator(auth.uid())
  );

-- ----------------------------------------------------------------------------
-- 5. public.resource_bookmarks RLS
--    Users can only manage their own bookmarks, and can only bookmark approved items.
-- ----------------------------------------------------------------------------
drop policy if exists "resource_bookmarks_select_own" on public.resource_bookmarks;
create policy "resource_bookmarks_select_own"
  on public.resource_bookmarks
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "resource_bookmarks_insert_own_approved" on public.resource_bookmarks;
create policy "resource_bookmarks_insert_own_approved"
  on public.resource_bookmarks
  for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1
      from public.community_resources r
      where r.id = resource_id
        and r.status = 'approved'
    )
  );

drop policy if exists "resource_bookmarks_delete_own" on public.resource_bookmarks;
create policy "resource_bookmarks_delete_own"
  on public.resource_bookmarks
  for delete
  to authenticated
  using (user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- 6. public.resource_reports RLS
--    - Authenticated learners can submit reports on approved resources.
--    - Reporters can read their own reports; moderators can read & update all reports.
-- ----------------------------------------------------------------------------
drop policy if exists "resource_reports_select_own_or_moderator" on public.resource_reports;
create policy "resource_reports_select_own_or_moderator"
  on public.resource_reports
  for select
  to authenticated
  using (
    reporter_id = auth.uid()
    or public.is_community_moderator(auth.uid())
  );

drop policy if exists "resource_reports_insert_authenticated" on public.resource_reports;
create policy "resource_reports_insert_authenticated"
  on public.resource_reports
  for insert
  to authenticated
  with check (
    reporter_id = auth.uid()
    and status = 'open'
    and exists (
      select 1
      from public.community_resources r
      where r.id = resource_id
        and r.status = 'approved'
    )
  );

drop policy if exists "resource_reports_update_moderator_only" on public.resource_reports;
create policy "resource_reports_update_moderator_only"
  on public.resource_reports
  for update
  to authenticated
  using (public.is_community_moderator(auth.uid()))
  with check (public.is_community_moderator(auth.uid()));

-- ----------------------------------------------------------------------------
-- 7. Supabase Storage Bucket & Strict Object RLS Policies
--    Bucket is PRIVATE (public = false) so pending uploads CANNOT be read by
--    anonymous users or other learners. Downloads use signed URLs governed by
--    storage.objects SELECT policies that check community_resources.status = 'approved'.
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'community-resources',
  'community-resources',
  false,
  15728640, -- 15 MB strict cap
  array[
    'application/pdf',
    'text/csv',
    'text/plain',
    'text/markdown',
    'application/json',
    'application/zip',
    'application/x-zip-compressed',
    'application/octet-stream'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "community_storage_insert_own_folder" on storage.objects;
create policy "community_storage_insert_own_folder"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'community-resources'
    and (storage.foldername(name))[1] = auth.uid()::text
    and position('..' in name) = 0
  );

drop policy if exists "community_storage_select_approved_owner_or_mod" on storage.objects;
create policy "community_storage_select_approved_owner_or_mod"
  on storage.objects
  for select
  to anon, authenticated
  using (
    bucket_id = 'community-resources'
    and (
      -- Uploader can always preview their own uploaded file
      (auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text)
      -- Moderators can inspect pending files before approving
      or (auth.uid() is not null and public.is_community_moderator(auth.uid()))
      -- Public & learners can download ONLY after the linked row is approved
      or exists (
        select 1
        from public.community_resources r
        where r.storage_path = name
          and r.status = 'approved'
      )
    )
  );

drop policy if exists "community_storage_delete_own_or_mod" on storage.objects;
create policy "community_storage_delete_own_or_mod"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'community-resources'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_community_moderator(auth.uid())
    )
  );
