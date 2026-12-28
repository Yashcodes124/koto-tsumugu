-- ============================================================================
-- KOTO — Supabase Preflight Inventory (READ-ONLY)
-- File: supabase/verification/00_preflight_read_only.sql
--
-- PURPOSE:
--   Safely inspect the current state of your Supabase PostgreSQL database
--   BEFORE applying migrations 004, 005, and 006 (or diagnosing a live project).
--
-- SAFETY:
--   - Contains ONLY SELECT statements against PostgreSQL catalogs,
--     information_schema, and storage.buckets.
--   - Makes ZERO schema, data, policy, grant, or storage mutations.
--   - Safe to run repeatedly even if migrations 004–006 are NOT applied yet:
--     missing objects are reported as 'NOT FOUND' without raising errors.
-- ============================================================================

-- 1. Expected Public Tables & RLS Status (Migrations 001 + 004)
with expected_tables(schema_name, table_name, migration_ref) as (
  values
    ('public', 'profiles',             '001_initial_schema.sql'),
    ('public', 'learner_progress',     '001_initial_schema.sql'),
    ('public', 'review_cards',         '001_initial_schema.sql'),
    ('public', 'review_logs',          '001_initial_schema.sql'),
    ('public', 'community_moderators', '004_community_library_schema.sql'),
    ('public', 'community_resources',  '004_community_library_schema.sql'),
    ('public', 'resource_bookmarks',   '004_community_library_schema.sql'),
    ('public', 'resource_reports',     '004_community_library_schema.sql')
)
select
  e.migration_ref,
  e.table_name,
  case when c.oid is not null then 'FOUND' else 'NOT FOUND' end as table_status,
  case
    when c.oid is null then 'NOT FOUND'
    when c.relrowsecurity then 'ENABLED'
    else 'DISABLED'
  end as rls_status
from expected_tables e
left join pg_namespace n on n.nspname = e.schema_name
left join pg_class c on c.relnamespace = n.oid and c.relname = e.table_name and c.relkind = 'r'
order by e.migration_ref, e.table_name;

-- 2. Expected Columns (only shown for existing tables)
select
  table_name,
  ordinal_position,
  column_name,
  data_type,
  is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name in (
    'profiles', 'learner_progress', 'review_cards', 'review_logs',
    'community_moderators', 'community_resources', 'resource_bookmarks', 'resource_reports'
  )
order by table_name, ordinal_position;

-- 3. Expected Constraints (PK / FK / UNIQUE / CHECK)
select
  tc.table_name,
  tc.constraint_type,
  tc.constraint_name
from information_schema.table_constraints tc
where tc.table_schema = 'public'
  and tc.table_name in (
    'profiles', 'learner_progress', 'review_cards', 'review_logs',
    'community_moderators', 'community_resources', 'resource_bookmarks', 'resource_reports'
  )
order by tc.table_name, tc.constraint_type, tc.constraint_name;

-- 4. Expected Indexes (Migrations 001 + 004)
with expected_indexes(index_name, migration_ref) as (
  values
    ('idx_profiles_updated_at',                 '001'),
    ('idx_learner_progress_updated_at',         '001'),
    ('idx_review_cards_user_id',                '001'),
    ('idx_review_cards_user_updated',           '001'),
    ('idx_review_logs_user_reviewed',           '001'),
    ('idx_review_logs_user_item_reviewed',      '001'),
    ('idx_community_resources_status_created',  '004'),
    ('idx_community_resources_discovery',       '004'),
    ('idx_community_resources_popular',         '004'),
    ('idx_community_resources_featured',        '004'),
    ('idx_community_resources_uploader',        '004'),
    ('idx_community_resources_storage_path',    '004'),
    ('idx_community_resources_tags_gin',        '004'),
    ('idx_community_resources_search_gin',      '004'),
    ('idx_resource_bookmarks_user',             '004'),
    ('idx_resource_bookmarks_resource',         '004'),
    ('idx_resource_reports_status_created',     '004'),
    ('idx_resource_reports_resource',           '004'),
    ('idx_resource_reports_reporter',           '004')
)
select
  e.migration_ref,
  e.index_name,
  case when i.indexname is not null then 'FOUND' else 'NOT FOUND' end as index_status
from expected_indexes e
left join pg_indexes i on i.schemaname = 'public' and i.indexname = e.index_name
order by e.migration_ref, e.index_name;

-- 5. Expected Functions & Security Attributes (Migrations 002 + 005)
with expected_functions(function_name, migration_ref) as (
  values
    ('set_updated_at',                  '002'),
    ('handle_new_user',                 '002'),
    ('record_review_attempt',           '002'),
    ('reset_learner_progress',          '002'),
    ('is_community_moderator',          '005'),
    ('enforce_resource_moderation_guard','005'),
    ('sync_resource_bookmark_count',    '005'),
    ('moderate_community_resource',     '005'),
    ('resolve_resource_report',         '005'),
    ('increment_resource_download',     '005')
)
select
  e.migration_ref,
  e.function_name,
  case when p.oid is not null then 'FOUND' else 'NOT FOUND' end as function_status,
  case when p.oid is null then null else case when p.prosecdef then 'SECURITY DEFINER' else 'SECURITY INVOKER' end end as security_mode,
  case when p.oid is null then null else pg_get_function_identity_arguments(p.oid) end as arguments
from expected_functions e
left join pg_namespace n on n.nspname = 'public'
left join pg_proc p on p.pronamespace = n.oid and p.proname = e.function_name
order by e.migration_ref, e.function_name;

-- 6. Expected Triggers (Migrations 002 + 005)
with expected_triggers(trigger_name, table_name, migration_ref) as (
  values
    ('trg_profiles_updated_at',              'profiles',            '002'),
    ('trg_learner_progress_updated_at',      'learner_progress',    '002'),
    ('trg_review_cards_updated_at',          'review_cards',        '002'),
    ('on_auth_user_created',                 'users',               '002'),
    ('trg_community_resources_updated_at',   'community_resources', '005'),
    ('trg_resource_reports_updated_at',      'resource_reports',    '005'),
    ('trg_community_resources_moderation_guard', 'community_resources', '005'),
    ('trg_resource_bookmarks_count',         'resource_bookmarks',  '005')
)
select
  e.migration_ref,
  e.table_name,
  e.trigger_name,
  case when t.oid is not null then 'FOUND' else 'NOT FOUND' end as trigger_status
from expected_triggers e
left join pg_class c on c.relname = e.table_name
left join pg_namespace n on n.oid = c.relnamespace
  and ((e.table_name = 'users' and n.nspname = 'auth') or (e.table_name <> 'users' and n.nspname = 'public'))
left join pg_trigger t on t.tgrelid = c.oid and t.tgname = e.trigger_name and not t.tgisinternal
order by e.migration_ref, e.table_name, e.trigger_name;

-- 7. Existing RLS Policies (public tables + storage.objects)
select
  schemaname,
  tablename,
  policyname,
  cmd,
  roles
from pg_policies
where (schemaname = 'public' and tablename in (
    'profiles', 'learner_progress', 'review_cards', 'review_logs',
    'community_moderators', 'community_resources', 'resource_bookmarks', 'resource_reports'
  ))
  or (schemaname = 'storage' and tablename = 'objects' and policyname like 'community_storage_%')
order by schemaname, tablename, policyname;

-- 8. Current Table Privileges for anon & authenticated
select
  table_name,
  grantee,
  string_agg(privilege_type, ', ' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public'
  and grantee in ('anon', 'authenticated')
  and table_name in (
    'profiles', 'learner_progress', 'review_cards', 'review_logs',
    'community_moderators', 'community_resources', 'resource_bookmarks', 'resource_reports'
  )
group by table_name, grantee
order by table_name, grantee;

-- 9. Private Storage Bucket Configuration (community-resources)
with target_bucket as (
  select 'community-resources'::text as id
)
select
  tb.id as bucket_id,
  case when b.id is not null then 'FOUND' else 'NOT FOUND' end as bucket_status,
  b.public as is_public,
  b.file_size_limit,
  b.allowed_mime_types
from target_bucket tb
left join storage.buckets b on b.id = tb.id;

-- 10. Current Moderator Table Presence & Estimated Row Count (safe before migration 004)
-- NOTE: Run exact `select count(*) from public.community_moderators;` in 01_postflight_read_only.sql
-- after migration 004 creates the table.
with target_mod as (
  select 'community_moderators'::text as table_name
)
select
  case when c.oid is not null then 'FOUND' else 'NOT FOUND' end as moderators_table_status,
  case when c.oid is not null then greatest(0, coalesce(c.reltuples::bigint, 0)) else null end as estimated_moderator_rows
from target_mod tm
left join pg_namespace n on n.nspname = 'public'
left join pg_class c on c.relnamespace = n.oid and c.relname = tm.table_name and c.relkind = 'r';
