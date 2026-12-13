-- ============================================================================
-- KOTO — Phase 5: Community Resource Library Schema (Raw PostgreSQL SQL, ZERO ORMs)
-- Migration 004: Moderators, Community Resources, Bookmarks & Reports
--
-- Prerequisite:
--   Run 001_initial_schema.sql, 002_functions_and_triggers.sql, and
--   003_rls_policies.sql first.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. public.community_moderators
--    Explicit role table for KOTO admins / editors who review pending uploads
--    and resolve copyright / quality reports.
-- ----------------------------------------------------------------------------
create table if not exists public.community_moderators (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'moderator'
    check (role in ('moderator', 'admin')),
  granted_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

-- ----------------------------------------------------------------------------
-- 2. public.community_resources
--    Stores learner-submitted Japanese learning materials and links.
--    ALL new submissions start as status = 'pending' and NEVER publish
--    automatically until an authorized moderator approves them.
-- ----------------------------------------------------------------------------
create table if not exists public.community_resources (
  id uuid primary key default gen_random_uuid(),
  uploader_id uuid not null references auth.users(id) on delete cascade,
  uploader_name text not null
    check (char_length(trim(uploader_name)) between 1 and 80),
  title text not null
    check (char_length(trim(title)) between 3 and 140),
  description text not null
    check (char_length(trim(description)) between 10 and 2000),
  category text not null
    check (
      category in (
        'kana_guides',
        'kanji_worksheets',
        'grammar_notes',
        'vocabulary_lists',
        'jlpt_n5',
        'jlpt_n4',
        'jlpt_n3',
        'youtube_lessons',
        'listening_resources',
        'study_templates'
      )
    ),
  level text not null
    check (level in ('Foundation', 'N5', 'N4', 'N3', 'N2', 'N1', 'General')),
  resource_type text not null
    check (
      resource_type in (
        'pdf',
        'study_notes',
        'worksheet',
        'vocab_csv',
        'flashcard_deck',
        'youtube_link',
        'website_link',
        'other'
      )
    ),
  language text not null default 'English / Japanese'
    check (char_length(trim(language)) between 2 and 60),
  tags text[] not null default '{}'
    check (cardinality(tags) <= 8),
  external_url text
    check (
      external_url is null
      or (
        char_length(external_url) <= 1000
        and external_url ~* '^https://'
      )
    ),
  storage_path text
    check (
      storage_path is null
      or (
        char_length(storage_path) between 5 and 500
        and position('..' in storage_path) = 0
      )
    ),
  file_name text
    check (file_name is null or char_length(file_name) <= 220),
  mime_type text
    check (mime_type is null or char_length(mime_type) <= 120),
  file_size_bytes bigint
    check (
      file_size_bytes is null
      or (file_size_bytes > 0 and file_size_bytes <= 15728640)
    ),
  source_attribution text
    check (source_attribution is null or char_length(source_attribution) <= 300),
  license_declaration text not null
    check (char_length(trim(license_declaration)) between 5 and 240),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'removed')),
  rejection_reason text
    check (rejection_reason is null or char_length(rejection_reason) <= 600),
  editor_featured boolean not null default false,
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  bookmarks_count integer not null default 0 check (bookmarks_count >= 0),
  downloads_count integer not null default 0 check (downloads_count >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint community_resources_payload_check check (
    (resource_type in ('youtube_link', 'website_link') and external_url is not null)
    or (resource_type not in ('youtube_link', 'website_link') and (storage_path is not null or external_url is not null))
  )
);

create index if not exists idx_community_resources_status_created
  on public.community_resources (status, created_at desc);

create index if not exists idx_community_resources_discovery
  on public.community_resources (status, category, level, resource_type);

create index if not exists idx_community_resources_popular
  on public.community_resources (status, bookmarks_count desc, downloads_count desc);

create index if not exists idx_community_resources_featured
  on public.community_resources (status, editor_featured, created_at desc)
  where editor_featured = true;

create index if not exists idx_community_resources_uploader
  on public.community_resources (uploader_id, created_at desc);

create index if not exists idx_community_resources_storage_path
  on public.community_resources (storage_path)
  where storage_path is not null;

create index if not exists idx_community_resources_tags_gin
  on public.community_resources using gin (tags);

create index if not exists idx_community_resources_search_gin
  on public.community_resources using gin (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, ''))
  );

-- ----------------------------------------------------------------------------
-- 3. public.resource_bookmarks
--    Per-user saved resources with unique constraint preventing duplicates.
-- ----------------------------------------------------------------------------
create table if not exists public.resource_bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  resource_id uuid not null references public.community_resources(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  constraint resource_bookmarks_user_resource_unique unique (user_id, resource_id)
);

create index if not exists idx_resource_bookmarks_user
  on public.resource_bookmarks (user_id, created_at desc);

create index if not exists idx_resource_bookmarks_resource
  on public.resource_bookmarks (resource_id);

-- ----------------------------------------------------------------------------
-- 4. public.resource_reports
--    User reporting & copyright takedown workflow for community resources.
-- ----------------------------------------------------------------------------
create table if not exists public.resource_reports (
  id uuid primary key default gen_random_uuid(),
  resource_id uuid not null references public.community_resources(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null
    check (
      reason in (
        'copyright',
        'inappropriate',
        'broken_link',
        'inaccurate_japanese',
        'spam',
        'other'
      )
    ),
  details text not null
    check (char_length(trim(details)) between 10 and 1500),
  status text not null default 'open'
    check (status in ('open', 'reviewed', 'dismissed', 'actioned')),
  reviewed_by uuid references auth.users(id) on delete set null,
  resolution_note text
    check (resolution_note is null or char_length(resolution_note) <= 600),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_resource_reports_status_created
  on public.resource_reports (status, created_at desc);

create index if not exists idx_resource_reports_resource
  on public.resource_reports (resource_id, created_at desc);

create index if not exists idx_resource_reports_reporter
  on public.resource_reports (reporter_id, created_at desc);
