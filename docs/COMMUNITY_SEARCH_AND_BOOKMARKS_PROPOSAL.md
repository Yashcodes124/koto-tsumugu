# PROPOSAL ONLY — Community Library Server-Side FTS & Persistent Curated Bookmarks

> **STATUS: UNAPPLIED PROPOSAL.** Do **not** execute this SQL against Supabase without separate review and explicit approval. No existing migrations (`001`–`006`) are modified by this document.

---

## 1. Problem Statement

Two database limitations were confirmed in `supabase/migrations/004_community_library_schema.sql`:

1. **Search Scalability:** `idx_community_resources_search_gin` is an expression GIN index over `to_tsvector('english', coalesce(title,'') || ' ' || coalesce(description,''))`. Because it is not a stored `tsvector` column, PostgREST `.textSearch()` cannot hit it directly. Currently, `communityRepository.listApprovedResources()` uses sanitized `ILIKE` substring queries (`title.ilike.%...%,description.ilike.%...%`) with `range(offset, offset + limit)` pagination, which is safe and accurate at small scale but does not leverage GIN full-text ranking or tag search at larger catalog sizes.
2. **Curated External Resource Bookmarks:** `public.resource_bookmarks.resource_id` is a `uuid` foreign key referencing `public.community_resources(id)`. Bundled curated resources use string IDs (e.g., `curated-irodori-jpf`), so signed-in learners can currently only pin them **for the current browser session**.

---

## 2. Proposed SQL (For Future Review as a New Migration)

```sql
-- =====================================================================
-- 1. Server-side Full-Text Search & Tag Filter RPC (SECURITY INVOKER)
-- =====================================================================
create or replace function public.search_approved_community_resources(
  p_query text default null,
  p_category text default null,
  p_level text default null,
  p_resource_type text default null,
  p_featured_only boolean default false,
  p_sort text default 'recent',
  p_limit integer default 50,
  p_offset integer default 0
)
returns setof public.community_resources
language sql
stable
security invoker
set search_path = public
as $$
  select r.*
  from public.community_resources r
  where r.status = 'approved'
    and (p_category is null or p_category = 'all' or r.category = p_category)
    and (p_level is null or p_level = 'all' or r.level = p_level)
    and (p_resource_type is null or p_resource_type = 'all' or r.resource_type = p_resource_type)
    and (not coalesce(p_featured_only, false) or r.editor_featured = true)
    and (
      p_query is null
      or trim(p_query) = ''
      or to_tsvector('english', coalesce(r.title, '') || ' ' || coalesce(r.description, ''))
         @@ plainto_tsquery('english', trim(p_query))
      or exists (
        select 1 from unnest(coalesce(r.tags, '{}'::text[])) t
        where lower(t) = lower(trim(p_query))
      )
    )
  order by
    case when p_sort = 'popular' then r.bookmarks_count * 2 + r.downloads_count else 0 end desc,
    r.created_at desc
  limit least(greatest(coalesce(p_limit, 50), 1), 100)
  offset greatest(coalesce(p_offset, 0), 0);
$$;

grant execute on function public.search_approved_community_resources(
  text, text, text, text, boolean, text, integer, integer
) to anon, authenticated;

-- =====================================================================
-- 2. Optional Persistent Bookmarks for Curated External Resources
-- =====================================================================
create table if not exists public.saved_external_resources (
  user_id uuid not null references auth.users(id) on delete cascade,
  external_resource_id text not null check (char_length(trim(external_resource_id)) between 1 and 120),
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, external_resource_id)
);

alter table public.saved_external_resources enable row level security;

revoke all on public.saved_external_resources from anon;
grant select, insert, delete on public.saved_external_resources to authenticated;

create policy saved_external_resources_select_own
  on public.saved_external_resources for select to authenticated
  using (auth.uid() = user_id);

create policy saved_external_resources_insert_own
  on public.saved_external_resources for insert to authenticated
  with check (auth.uid() = user_id);

create policy saved_external_resources_delete_own
  on public.saved_external_resources for delete to authenticated
  using (auth.uid() = user_id);
```

---

## 3. Backward Compatibility & Security

- Does **not** alter `community_resources`, `resource_bookmarks`, `resource_reports`, or existing RPCs.
- `search_approved_community_resources` uses `SECURITY INVOKER`, enforcing existing RLS policies and explicitly filtering `status = 'approved'`.
- `saved_external_resources` isolates every row strictly by `auth.uid() = user_id` and blocks anonymous access.
- Existing `listApprovedResources` callers remain fully compatible; the RPC is opt-in.

---

## 4. Test & Verification Plan (Once Approved)

1. Confirm `EXPLAIN ANALYZE` hits `idx_community_resources_search_gin` for non-empty `p_query`.
2. Verify anonymous users cannot see `pending`, `rejected`, or `removed` rows via the RPC.
3. Verify `User A` cannot read or delete `User B`'s rows in `saved_external_resources`.
4. Verify tag matching returns expected results and pagination limits clamp to `1..100`.

---

## 5. Rollback Plan

```sql
drop function if exists public.search_approved_community_resources(
  text, text, text, text, boolean, text, integer, integer
);
drop table if exists public.saved_external_resources;
```
