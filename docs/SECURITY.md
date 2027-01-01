# Security Model & Unapplied Remediation Proposals

This document separates **verified security controls**, **honest known limitations**, and **unapplied SQL remediation proposals** consolidated from prior audits.

> **Critical notice:** None of the SQL blocks in Sections 3–6 below have been executed. They are preserved as reviewable proposals requiring explicit owner approval, a database backup, and staging verification before running on production.

---

## 1. Verified Security Controls & Secret Hygiene

- **Frontend secrets audit:** Zero private secrets (`service_role`, PostgreSQL connection strings, database passwords, `GOCSPX-`, `GOOGLE_CLIENT_SECRET`, `SMTP_PASSWORD`) appear in source code, `.env.example`, or `VITE_*` variables.
- **Auth & cache isolation:** PKCE auth flow (`src/lib/supabaseClient.ts`), URL parameter scrubbing (`src/utils/authRedirect.ts`), safe origin checks rejecting non-local plain `http://`, 5-way `ProfileFetchStatus` error reporting, and strict per-user cache keys (`koto_adventure_progress_user_v1:<uid>`).
- **URL validation (`src/utils/communityValidation.ts`):** External community links require `https://` and block `javascript:`, `data:`, `file:`, `localhost`, loopback, and RFC1918 private IP ranges; `youtube_link` is restricted to `youtube.com` / `youtu.be`.
- **Hosted private Storage (`community-resources`):** Verified via `pg_policies`: `public = false`, 15 MB limit, MIME allowlist, authenticated-only `INSERT`, first-folder ownership via `auth.uid()`, `..` traversal rejection, and case-insensitive 7-extension allowlist (`pdf, csv, txt, md, json, zip, apkg`).
- **Community error & deletion safety:** Fails closed on moderator check errors, classifies `42P01`/`PGRST205`/`401`/`PGRST301`/`42501`/`403`, verifies deleted DB rows via `.select('id')` before removing Storage objects, and checks orphan cleanup results after failed metadata inserts.

---

## 2. Known Limitations & Local-vs-Hosted Drift

| # | Area | Status | Honest Impact |
| :---: | :--- | :--- | :--- |
| 1 | **Baseline table ACLs (`profiles`, `learner_progress`, `review_cards`, `review_logs`)** | **Verified read-only on hosted DB · Remediation proposed (§3)** | Hosted ACLs show `authenticated` holds `MAINTAIN`, `REFERENCES`, `TRIGGER`, `TRUNCATE` (granted by `postgres`). RLS does **not** block `TRUNCATE` or `MAINTAIN` (`LOCK TABLE` / `VACUUM`). |
| 2 | **`public.is_community_moderator(p_uid uuid)`** | **Fixed locally in `005` · Hosted body pending confirmation** | Local `005` restricts checks to `auth.uid() = p_uid`; if hosted still accepts arbitrary UUIDs, callers can probe moderator status. Revoking `anon` execute requires splitting the Storage `SELECT` policy (§5.1). |
| 3 | **Storage `INSERT` policy drift & dotfile edge case** | **Hosted allowlist verified · Local `006` intentionally untouched** | Hosted uses `lower(split_part(regexp_replace(name, '/+$', ''), '.', -1))`, which permits `<uid>/.pdf` (client `getFileExtension()` rejects it). SQL RLS cannot inspect file magic bytes. |
| 4 | **`enforce_resource_moderation_guard()` on `UPDATE`** | **Proposal only (§5.2)** | Checks `storage_path` prefix on `INSERT` but not on `UPDATE`; certain metadata edits don't reset `status = 'pending'`. Low–medium (no edit UI exposed; direct API only). |
| 5 | **`increment_resource_download(p_resource_id uuid)`** | **Proposal only (§5.3)** | No rate limit or deduplication; affects `Popular` sort only, no data exposure. |
| 6 | **`resource_reports` `INSERT` `WITH CHECK`** | **Proposal only (§5.2)** | Omits `reviewed_by is null and resolution_note is null` (overwritten by moderator on resolution). |
| 7 | **`idx_community_resources_search_gin` unused** | **Proposal only (§6)** | Client currently uses sanitized `ILIKE` queries (`50`-row page). Fine at small catalog scale. |
| 8 | **Curated external resource pins** | **By design until §6 approved** | `resource_bookmarks.resource_id` is a `uuid` FK; curated string IDs are session-only pins in React state. |
| 9 | **`record_review_attempt` idempotency & `reset_learner_progress` logs** | **Proposal only (§4)** | Retries after HTTP timeout can duplicate `review_logs` rows; `reset_learner_progress` leaves old `review_logs` untouched. |
| 10 | **Live RLS test matrix** | **Pending manual verification** | All rows in `supabase/verification/02_live_rls_test_matrix.md` remain untested on the live project. |

---

## 3. Proposal A — Baseline PostgreSQL Privilege Remediation (Phase 8A)

> **Status: PROPOSED — NOT APPLIED.**

### Confirmed Hosted Findings (Read-Only Diagnostic Output)
- **Existing 4 baseline tables** (`profiles`, `learner_progress`, `review_cards`, `review_logs`): `authenticated` holds `SELECT, INSERT, UPDATE` *(absent on `review_logs`)*, `DELETE, MAINTAIN, REFERENCES, TRIGGER, TRUNCATE`. `service_role` holds `MAINTAIN, REFERENCES, TRIGGER, TRUNCATE`. All reported ACL entries list `postgres` as grantor.
- **`pg_default_acl` in schema `public`:** Defaults exist for both creating roles **`postgres`** and **`supabase_admin`**. For `anon`, defaults include `DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE`. For `authenticated`, defaults include `SELECT, INSERT, UPDATE, DELETE, MAINTAIN, REFERENCES, TRIGGER, TRUNCATE`.
- **Root cause in local `003_rls_policies.sql`:** `revoke all ... from anon, public;` omits `authenticated`, and PostgreSQL `GRANT` is strictly additive. The presence of `MAINTAIN` indicates PostgreSQL 17+ (`server_version_num >= 170000` — confirm via Step 0 below).
- **Still unconfirmed until Step 0:** Exact `server_version_num`, full `anon`/`PUBLIC`/`service_role` `relacl` lines, whether `PUBLIC` appears in `pg_default_acl`, and why `review_logs` lacked `UPDATE`.

### Step 0 — Read-Only Snapshot & Capability Check
```sql
select version(), current_setting('server_version_num')::int as server_version_num;

select
  current_user,
  r.rolsuper,
  pg_has_role(current_user, 'postgres', 'MEMBER') as can_manage_postgres,
  pg_has_role(current_user, 'supabase_admin', 'MEMBER') as can_manage_supabase_admin
from pg_roles r
where r.rolname = current_user;

select
  c.relname as table_name,
  pg_get_userbyid(c.relowner) as owner,
  c.relrowsecurity as rls_enabled,
  c.relacl as raw_acl
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('profiles', 'learner_progress', 'review_cards', 'review_logs')
order by c.relname;

select
  r.rolname as creator_role,
  n.nspname as schema_name,
  d.defaclobjtype as object_type,
  d.defaclacl as default_acl
from pg_default_acl d
join pg_roles r on r.oid = d.defaclrole
left join pg_namespace n on n.oid = d.defaclnamespace
where n.nspname = 'public'
  and d.defaclobjtype = 'r'
order by r.rolname;
```

### Transaction A — Existing 4 Baseline Tables *(Do not modify `service_role`)*
```sql
begin;

revoke all privileges on table public.profiles         from public, anon, authenticated;
revoke all privileges on table public.learner_progress from public, anon, authenticated;
revoke all privileges on table public.review_cards     from public, anon, authenticated;
revoke all privileges on table public.review_logs      from public, anon, authenticated;

grant select, insert, update, delete on table public.profiles         to authenticated;
grant select, insert, update, delete on table public.learner_progress to authenticated;
grant select, insert, update, delete on table public.review_cards     to authenticated;
-- Preserves append-only review_logs: NO UPDATE grant; DELETE retained per Migration 003
grant select, insert, delete         on table public.review_logs      to authenticated;

commit;
```

### Transaction B — Future Defaults for `postgres` in `public` *(Requires PG 17+)*
```sql
begin;

alter default privileges for role postgres in schema public
  revoke all on tables from anon;

alter default privileges for role postgres in schema public
  revoke maintain, references, trigger, truncate on tables from authenticated;

alter default privileges for role postgres in schema public
  grant select, insert, update, delete on tables to authenticated;

commit;
```

### Transaction C (Conditional) — Future Defaults for `supabase_admin` in `public`
*Run **only** if Step 0 confirms `can_manage_supabase_admin = true` or `rolsuper = true`. If blocked by managed Supabase permissions, leave as a platform constraint and ensure every future migration starts with explicit `revoke all ... from anon, authenticated;`.*
```sql
begin;

alter default privileges for role supabase_admin in schema public
  revoke all on tables from anon;

alter default privileges for role supabase_admin in schema public
  revoke maintain, references, trigger, truncate on tables from authenticated;

alter default privileges for role supabase_admin in schema public
  grant select, insert, update, delete on tables to authenticated;

commit;
```

*Post-check assertion:* query `information_schema.role_table_grants` ensuring zero rows for `anon`/`PUBLIC`, zero `MAINTAIN/REFERENCES/TRIGGER/TRUNCATE` for `authenticated`, and zero `UPDATE` on `review_logs`. Rollback restores the archived Step 0 `relacl` / `defaclacl` snapshot.

---

## 4. Proposal B — Migration `007` (`record_review_attempt` Idempotency & Reset Semantics)

> **Status: PROPOSED — NOT APPLIED.**

- **Idempotency key:** Add nullable `client_request_id uuid` + partial unique index on `public.review_logs (user_id, client_request_id) where client_request_id is not null`.
- **RPC update:** Replace the 3-arg `record_review_attempt` atomically (dropping the 3-arg overload to avoid PostgREST `PGRST203` ambiguity) with a 4-arg version accepting `p_client_request_id uuid default null`. Insert into `review_logs` first with `on conflict ... do nothing`; on duplicate/concurrent race, return the original UUID **without** overwriting newer `review_cards`.
- **Reset semantics:** Decide whether `reset_learner_progress(p_fresh_progress jsonb, p_clear_review_logs boolean default false)` should archive or hard-delete `review_logs` (if hard-deleting, disclose permanently in the reset confirmation dialog).

```sql
alter table public.review_logs
  add column if not exists client_request_id uuid;

create unique index if not exists uq_review_logs_user_client_request
  on public.review_logs (user_id, client_request_id)
  where client_request_id is not null;
```
*(Full rollout requires testing legacy 3-arg compatibility, sequential & concurrent replay, stale retry protection, cross-user UUID isolation, anon denial, transaction rollback, and `notify pgrst, 'reload schema';` on staging first.)*

---

## 5. Proposal C — Community Library Hardening (Future `008_*.sql`)

> **Status: PROPOSED — NOT APPLIED.**

### 5.1 Split Anonymous Storage `SELECT` & Revoke `anon` Execute on `is_community_moderator`
```sql
drop policy if exists "community_storage_select_approved_owner_or_mod" on storage.objects;

create policy "community_storage_select_approved_anon"
  on storage.objects for select to anon
  using (
    bucket_id = 'community-resources'
    and exists (
      select 1 from public.community_resources r
      where r.storage_path = name and r.status = 'approved'
    )
  );

create policy "community_storage_select_approved_owner_or_mod_auth"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'community-resources'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_community_moderator(auth.uid())
      or exists (
        select 1 from public.community_resources r
        where r.storage_path = name and r.status = 'approved'
      )
    )
  );

revoke all on function public.is_community_moderator(uuid) from public, anon;
grant execute on function public.is_community_moderator(uuid) to authenticated;
```

### 5.2 Defense-in-Depth (`UPDATE` `storage_path` Prefix & `resource_reports` Hygiene)
- Inside `enforce_resource_moderation_guard()` `UPDATE` branch: reject non-null `new.storage_path` not matching `new.uploader_id::text || '/%'` or containing `'..'`.
- Tighten `resource_reports_insert_authenticated` `WITH CHECK` with `and reviewed_by is null and resolution_note is null`.

### 5.3 Deduplicated Download Counter (Optional)
Create `public.resource_download_events (user_id, resource_id, bucket_date)` with `PRIMARY KEY (user_id, resource_id, bucket_date)`, enable RLS with `revoke all ... from anon, authenticated;`, and increment `downloads_count` only when `insert ... on conflict do nothing` inserts a new row (revoking `anon` execute).

---

## 6. Community Library FTS RPC & Persistent Curated Bookmarks Proposal

> **Status: PROPOSED — NOT APPLIED.** Referenced in `src/services/communityRepository.ts` and `supabase/verification/01_postflight_read_only.sql` (formerly `COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md`).

```sql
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
language sql stable security invoker set search_path = public as $$
  select r.* from public.community_resources r
  where r.status = 'approved'
    and (p_category is null or p_category = 'all' or r.category = p_category)
    and (p_level is null or p_level = 'all' or r.level = p_level)
    and (p_resource_type is null or p_resource_type = 'all' or r.resource_type = p_resource_type)
    and (not coalesce(p_featured_only, false) or r.editor_featured = true)
    and (
      p_query is null or trim(p_query) = ''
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

create table if not exists public.saved_external_resources (
  user_id uuid not null references auth.users(id) on delete cascade,
  external_resource_id text not null check (char_length(trim(external_resource_id)) between 1 and 120),
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, external_resource_id)
);

alter table public.saved_external_resources enable row level security;
revoke all on public.saved_external_resources from anon;
grant select, insert, delete on public.saved_external_resources to authenticated;

create policy saved_external_resources_select_own on public.saved_external_resources
  for select to authenticated using (auth.uid() = user_id);
create policy saved_external_resources_insert_own on public.saved_external_resources
  for insert to authenticated with check (auth.uid() = user_id);
create policy saved_external_resources_delete_own on public.saved_external_resources
  for delete to authenticated using (auth.uid() = user_id);
```

---

## 7. Approval Gate

Before executing **any** SQL proposal in Sections 3–6:
1. Run `01_postflight_read_only.sql` and Step 0 snapshot (archive verbatim output).
2. Explicitly approve the specific section(s) to execute.
3. Confirm database backup / staging project test first.
4. Execute in separate transactions, verify post-checks, and record live results in `supabase/verification/02_live_rls_test_matrix.md`.
