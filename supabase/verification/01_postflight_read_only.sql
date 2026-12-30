-- ============================================================================
-- KOTO — Supabase Postflight Verification (READ-ONLY)
-- File: supabase/verification/01_postflight_read_only.sql
--
-- PURPOSE:
--   Verify AFTER running migrations 004, 005, and 006 (on top of 001–003) that
--   every expected table, RLS flag, policy, index, trigger, function, grant,
--   and private Storage bucket configuration is in place.
--
-- SAFETY:
--   - Contains ONLY SELECT statements. Zero writes or DDL.
--   - Returns PASS / WARN / NOT FOUND for every check without failing.
--   - Does NOT apply Migration 007 or COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md.
-- ============================================================================

-- 1. Tables & RLS Enforcement
with expected_tables(table_name) as (
  values
    ('profiles'),
    ('learner_progress'),
    ('review_cards'),
    ('review_logs'),
    ('community_moderators'),
    ('community_resources'),
    ('resource_bookmarks'),
    ('resource_reports')
)
select
  'table_rls' as check_group,
  e.table_name as object_name,
  case
    when c.oid is null then 'NOT FOUND'
    when c.relrowsecurity then 'PASS'
    else 'WARN'
  end as status,
  case
    when c.oid is null then 'Table is missing'
    when c.relrowsecurity then 'RLS enabled'
    else 'RLS is DISABLED — fix immediately'
  end as detail
from expected_tables e
left join pg_namespace n on n.nspname = 'public'
left join pg_class c on c.relnamespace = n.oid and c.relname = e.table_name and c.relkind = 'r'
order by e.table_name;

-- 2. Expected Indexes (Migrations 001 + 004)
with expected_indexes(index_name) as (
  values
    ('idx_profiles_updated_at'),
    ('idx_learner_progress_updated_at'),
    ('idx_review_cards_user_id'),
    ('idx_review_cards_user_updated'),
    ('idx_review_logs_user_reviewed'),
    ('idx_review_logs_user_item_reviewed'),
    ('idx_community_resources_status_created'),
    ('idx_community_resources_discovery'),
    ('idx_community_resources_popular'),
    ('idx_community_resources_featured'),
    ('idx_community_resources_uploader'),
    ('idx_community_resources_storage_path'),
    ('idx_community_resources_tags_gin'),
    ('idx_community_resources_search_gin'),
    ('idx_resource_bookmarks_user'),
    ('idx_resource_bookmarks_resource'),
    ('idx_resource_reports_status_created'),
    ('idx_resource_reports_resource'),
    ('idx_resource_reports_reporter')
)
select
  'index' as check_group,
  e.index_name as object_name,
  case when i.indexname is not null then 'PASS' else 'NOT FOUND' end as status,
  case
    when e.index_name = 'idx_community_resources_search_gin' and i.indexname is not null
      then 'Present (note: current client ILIKE search does not invoke this GIN index)'
    when i.indexname is not null then 'Present'
    else 'Missing index'
  end as detail
from expected_indexes e
left join pg_indexes i on i.schemaname = 'public' and i.indexname = e.index_name
order by e.index_name;

-- 3. Expected Functions & search_path Pinning (Migrations 002 + 005)
with expected_functions(function_name, expected_definer) as (
  values
    ('set_updated_at',                   false),
    ('handle_new_user',                  true),
    ('record_review_attempt',            false),
    ('reset_learner_progress',           false),
    ('is_community_moderator',           true),
    ('enforce_resource_moderation_guard',false),
    ('sync_resource_bookmark_count',     true),
    ('moderate_community_resource',      true),
    ('resolve_resource_report',          true),
    ('increment_resource_download',      true)
)
select
  'function' as check_group,
  e.function_name as object_name,
  case
    when p.oid is null then 'NOT FOUND'
    when p.proconfig is not null and exists (
      select 1 from unnest(p.proconfig) cfg where cfg ilike 'search_path=%'
    ) then 'PASS'
    else 'WARN'
  end as status,
  case
    when p.oid is null then 'Function is missing'
    else concat(
      case when p.prosecdef then 'SECURITY DEFINER' else 'SECURITY INVOKER' end,
      ' | expected_definer=', e.expected_definer,
      ' | config=', coalesce(array_to_string(p.proconfig, '; '), 'NONE')
    )
  end as detail
from expected_functions e
left join pg_namespace n on n.nspname = 'public'
left join pg_proc p on p.pronamespace = n.oid and p.proname = e.function_name
order by e.function_name;

-- 4. Expected Triggers (Migrations 002 + 005)
with expected_triggers(trigger_name, schema_name, table_name) as (
  values
    ('trg_profiles_updated_at',                  'public', 'profiles'),
    ('trg_learner_progress_updated_at',          'public', 'learner_progress'),
    ('trg_review_cards_updated_at',              'public', 'review_cards'),
    ('on_auth_user_created',                     'auth',   'users'),
    ('trg_community_resources_updated_at',       'public', 'community_resources'),
    ('trg_resource_reports_updated_at',          'public', 'resource_reports'),
    ('trg_community_resources_moderation_guard', 'public', 'community_resources'),
    ('trg_resource_bookmarks_count',             'public', 'resource_bookmarks')
)
select
  'trigger' as check_group,
  e.table_name || '.' || e.trigger_name as object_name,
  case when t.oid is not null then 'PASS' else 'NOT FOUND' end as status,
  case when t.oid is not null then 'Trigger active' else 'Trigger missing' end as detail
from expected_triggers e
left join pg_namespace n on n.nspname = e.schema_name
left join pg_class c on c.relnamespace = n.oid and c.relname = e.table_name
left join pg_trigger t on t.tgrelid = c.oid and t.tgname = e.trigger_name and not t.tgisinternal
order by e.schema_name, e.table_name, e.trigger_name;

-- 5. Expected RLS Policies (Migrations 003 + 006)
with expected_policies(schemaname, tablename, policyname) as (
  values
    ('public',  'profiles',             'profiles_select_own'),
    ('public',  'profiles',             'profiles_insert_own'),
    ('public',  'profiles',             'profiles_update_own'),
    ('public',  'profiles',             'profiles_delete_own'),
    ('public',  'learner_progress',     'learner_progress_select_own'),
    ('public',  'learner_progress',     'learner_progress_insert_own'),
    ('public',  'learner_progress',     'learner_progress_update_own'),
    ('public',  'learner_progress',     'learner_progress_delete_own'),
    ('public',  'review_cards',         'review_cards_select_own'),
    ('public',  'review_cards',         'review_cards_insert_own'),
    ('public',  'review_cards',         'review_cards_update_own'),
    ('public',  'review_cards',         'review_cards_delete_own'),
    ('public',  'review_logs',          'review_logs_select_own'),
    ('public',  'review_logs',          'review_logs_insert_own'),
    ('public',  'review_logs',          'review_logs_delete_own'),
    ('public',  'community_moderators', 'moderators_select_self_or_team'),
    ('public',  'community_resources',  'community_resources_select_approved_public'),
    ('public',  'community_resources',  'community_resources_select_own'),
    ('public',  'community_resources',  'community_resources_select_moderator'),
    ('public',  'community_resources',  'community_resources_insert_own_pending'),
    ('public',  'community_resources',  'community_resources_update_own_or_moderator'),
    ('public',  'community_resources',  'community_resources_delete_own_or_moderator'),
    ('public',  'resource_bookmarks',   'resource_bookmarks_select_own'),
    ('public',  'resource_bookmarks',   'resource_bookmarks_insert_own_approved'),
    ('public',  'resource_bookmarks',   'resource_bookmarks_delete_own'),
    ('public',  'resource_reports',     'resource_reports_select_own_or_moderator'),
    ('public',  'resource_reports',     'resource_reports_insert_authenticated'),
    ('public',  'resource_reports',     'resource_reports_update_moderator_only'),
    ('storage', 'objects',              'community_storage_insert_own_folder'),
    ('storage', 'objects',              'community_storage_select_approved_owner_or_mod'),
    ('storage', 'objects',              'community_storage_delete_own_or_mod')
)
select
  'policy' as check_group,
  e.schemaname || '.' || e.tablename || '.' || e.policyname as object_name,
  case when pol.policyname is not null then 'PASS' else 'NOT FOUND' end as status,
  case when pol.policyname is not null then pol.cmd || ' for ' || array_to_string(pol.roles, ',') else 'Policy missing' end as detail
from expected_policies e
left join pg_policies pol
  on pol.schemaname = e.schemaname
 and pol.tablename = e.tablename
 and pol.policyname = e.policyname
order by e.schemaname, e.tablename, e.policyname;

-- 6. Least-Privilege Check for `anon` (should ONLY have SELECT on community_resources)
select
  'anon_grant_check' as check_group,
  table_name || ' (' || privilege_type || ')' as object_name,
  case
    when table_name = 'community_resources' and privilege_type = 'SELECT' then 'PASS'
    else 'WARN'
  end as status,
  case
    when table_name = 'community_resources' and privilege_type = 'SELECT'
      then 'Expected public read (filtered by RLS to status = approved)'
    else 'Unexpected grant to anon — review immediately'
  end as detail
from information_schema.role_table_grants
where table_schema = 'public'
  and grantee = 'anon'
  and table_name in (
    'profiles', 'learner_progress', 'review_cards', 'review_logs',
    'community_moderators', 'community_resources', 'resource_bookmarks', 'resource_reports'
  )
order by table_name, privilege_type;

-- 7. Private Storage Bucket Configuration (community-resources)
with target_bucket as (
  select 'community-resources'::text as id
)
select
  'storage_bucket' as check_group,
  tb.id as object_name,
  case
    when b.id is null then 'NOT FOUND'
    when b.public = false and b.file_size_limit = 15728640 then 'PASS'
    else 'WARN'
  end as status,
  case
    when b.id is null then 'Bucket missing — verify migration 006'
    else concat(
      'public=', b.public,
      ' | file_size_limit=', coalesce(b.file_size_limit::text, 'NULL'),
      ' | mime_types=', coalesce(array_to_string(b.allowed_mime_types, ', '), 'UNRESTRICTED'),
      ' | note: verify extension allowlist in pg_policies (confirmed active on hosted DB via split_part; application/octet-stream cannot enforce magic bytes in SQL)'
    )
  end as detail
from target_bucket tb
left join storage.buckets b on b.id = tb.id;

-- 8. Exact Moderator Count (run separately after migration 004 creates the table):
--    select count(*) as moderator_count from public.community_moderators;
