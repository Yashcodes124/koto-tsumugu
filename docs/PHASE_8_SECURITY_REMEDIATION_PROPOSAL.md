# KOTO — Phase 8 Security & Reliability Remediation Proposal

> **Status: MIXED — PROPOSAL SQL NOT APPLIED**  
> **Hosted DB:** Migrations `004`–`006` and the Storage `INSERT` 7-extension allowlist (`lower(split_part(regexp_replace(name, '/+$', ''), '.', -1))`) have been applied and confirmed via `pg_policies`. **Do not re-run `004`–`006` or replace the verified hosted Storage policy unnecessarily.**  
> **Local repo:** Applied migration `006` remains untouched; local `005` contains the self-only `is_community_moderator(p_uid)` fix (hosted body still awaiting read-only confirmation). The two client reliability fixes in §3 are **implemented locally and integrated into `AuthHydrationController` / `App.tsx`** with passing unit & integration tests (`125 / 125`).  
> **Still unapplied / proposal-only:** All SQL blocks in §2 below, Migration `007` (`docs/MIGRATION_07_PROPOSAL.md`), `docs/COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md`, and `docs/PHASE_8A_BASELINE_PRIVILEGE_REMEDIATION_PROPOSAL.md`. Every database change below requires explicit approval, a database backup, and verification on a staging or test Supabase project before production execution.

---

## 1. Classification Summary of Audited Findings

| # | Finding | Location | Status | Severity / Impact |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `is_community_moderator(p_uid uuid)` previously accepted arbitrary `p_uid` and remains executable by `anon` to support Storage `SELECT` | `supabase/migrations/005_community_library_functions.sql:29–48` | **Fixed locally in `005`** (self-only check); **hosted body pending confirmation**; `anon` revoke tracked as optional defense-in-depth (§2.1) | Low–Medium (role enumeration if hosted body still checks arbitrary `p_uid`) |
| 2 | `increment_resource_download(p_resource_id uuid)` has no rate limiting or deduplication; modal external links bypass counter | `supabase/migrations/005_community_library_functions.sql:282–299`, `src/components/library/ResourceDetailModal.tsx:335–343` | **Proposal only** (§2.3) | Low (unauthenticated counter inflation affects `Popular` sort; no data exposure) |
| 3 | Storage `INSERT` policy extension allowlist drift between hosted DB and local `006` (plus minor `uid/.pdf` dotfile edge case) | Hosted `pg_policies` vs `supabase/migrations/006_community_library_rls_and_storage.sql:188–219` | **Hosted allowlist verified**; local `006` intentionally untouched; **reproducibility-only proposal** (§2.2) | Low (drift / reproducibility; SQL RLS cannot inspect magic bytes) |
| 4 | `idx_community_resources_search_gin` expression GIN index is unused by client `ILIKE` queries; UI filters loaded 50-row page client-side | `supabase/migrations/004_community_library_schema.sql:143–146`, `src/services/communityRepository.ts:316–325`, `src/components/views/CommunityLibraryView.tsx:271–285` | **Proposal only** (§2.4 / `COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md`) | Low at small scale (extra write overhead; `sanitizeCommunitySearchTerm()` strips `%_,()*\` and caps length at 100) |
| 5 | `loadCloudSnapshot()` previously returned `null` when `learner_progress.progress_data` was missing even if orphan `review_cards` or `review_logs` existed | `src/services/progressRepository.ts:251–267` | **FIXED locally** + unit tests | Low–Medium (edge-case partial-state recovery gap; preserves `null` when all three are empty) |
| 6 | `fetchOrEnsureUserProfile()` previously swallowed `SELECT` and self-heal `UPSERT` errors silently (and `App.tsx` previously still injected the legacy wrapper) | `src/services/authService.ts`, `src/services/authHydration.ts`, `src/App.tsx` | **FIXED & integrated locally** via `fetchOrEnsureUserProfileResult()` + `ProfileFetchStatus` + `AuthHydrationController` + integration tests | Low (surfaces fallback errors honestly via `syncStatus: 'error'` and `syncError` without blocking local learning or breaking compatibility) |
| 7 | `enforce_resource_moderation_guard()` checks `storage_path` starts with `uploader_id || '/'` on `INSERT` (lines 86–89) but not on `UPDATE` (lines 94–124); edits to `mime_type`, `file_name`, `file_size_bytes`, `license_declaration`, `tags`, `category`, `level`, `resource_type`, or `source_attribution` do not reset `status = 'pending'` | `supabase/migrations/005_community_library_functions.sql:58–134` | **Proposal only** (§2.5) | Low–Medium (defense-in-depth; direct API edit only, exploitable only if moderator approves without checking path; KOTO UI has no edit form) |
| 8 | `resource_reports` `INSERT` `WITH CHECK` omits `reviewed_by is null and resolution_note is null`; no report rate limit; `reportResource()` returns raw `error.message` | `supabase/migrations/006_community_library_rls_and_storage.sql:148–165`, `src/services/communityRepository.ts:674–696` | **Proposal only** (§2.5) | Low (moderator overwrites resolution fields on close; minor hygiene/consistency issue) |

---

## 2. Proposed Database Remediation SQL (Future Migration, After Approval)

> **Important Prerequisite:** Migrations `004`–`006` are already applied on hosted Supabase. Confirm `01_postflight_read_only.sql` (including the hosted `is_community_moderator` definition) and execute `02_live_rls_test_matrix.md` before considering any future migration (e.g., `008_community_security_hardening.sql`).

### 2.1 Restrict `public.is_community_moderator(p_uid uuid)` & Split Anonymous Storage `SELECT` Policy

**Problem:** Any anonymous or authenticated caller can invoke `POST /rest/v1/rpc/is_community_moderator` with arbitrary UUIDs to probe who is a moderator/admin. In addition, revoking `anon` execute privilege without splitting `community_storage_select_approved_owner_or_mod` (`006:222–241`) could trigger `42501` if PostgreSQL's planner evaluates `is_community_moderator(auth.uid())` before short-circuiting `auth.uid() is not null`.

**Proposed SQL:**
```sql
-- 1. Enforce self-only check inside public.is_community_moderator(uuid)
--    Every existing trigger, RPC, and RLS policy passes auth.uid().
create or replace function public.is_community_moderator(p_uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    auth.uid() is not null
    and p_uid is not distinct from auth.uid()
    and exists (
      select 1
      from public.community_moderators m
      where m.user_id = p_uid
        and m.role in ('moderator', 'admin')
    ),
    false
  );
$$;

-- 2. Split storage SELECT policy so anon never references is_community_moderator
drop policy if exists "community_storage_select_approved_owner_or_mod" on storage.objects;

create policy "community_storage_select_approved_anon"
  on storage.objects
  for select
  to anon
  using (
    bucket_id = 'community-resources'
    and exists (
      select 1
      from public.community_resources r
      where r.storage_path = name
        and r.status = 'approved'
    )
  );

create policy "community_storage_select_approved_owner_or_mod_auth"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'community-resources'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_community_moderator(auth.uid())
      or exists (
        select 1
        from public.community_resources r
        where r.storage_path = name
          and r.status = 'approved'
      )
    )
  );

-- 3. Revoke anon execute privilege cleanly
revoke all on function public.is_community_moderator(uuid) from public, anon;
grant execute on function public.is_community_moderator(uuid) to authenticated;
```

**Risks & Edge Cases:**
- Does not break any trigger or RPC in `005` because all of them pass `auth.uid()` (or `v_uid := auth.uid()`).
- If an external admin script ever calls `is_community_moderator(some_uid)` under `postgres` / `service_role` where `auth.uid()` is `NULL`, it would return `false`; admin scripts should query `public.community_moderators` directly instead.

**Verification Tests:**
1. As **Anonymous**, calling `/rest/v1/rpc/is_community_moderator` fails with `42501` (permission denied).
2. As **Anonymous**, creating a signed URL for an **approved** Storage object succeeds (`community_storage_select_approved_anon`), and fails for a **pending** object.
3. As **User A**, calling `is_community_moderator(User B's UUID)` returns `false` even if **User B** is a moderator.
4. As **Moderator**, calling `is_community_moderator(own UUID)` returns `true`, and Moderation Queue / Storage preview continue working.

**Rollback SQL:**
```sql
drop policy if exists "community_storage_select_approved_anon" on storage.objects;
drop policy if exists "community_storage_select_approved_owner_or_mod_auth" on storage.objects;

-- Restore original 006 policy and 005 function definition from version control
-- (grant execute on function public.is_community_moderator(uuid) to anon, authenticated;)
```

---

### 2.2 Reproducibility Proposal: Document Hosted Storage `INSERT` Extension Allowlist

**Status:** **Already enforced on hosted Supabase** (verified via `pg_policies` using `lower(split_part(regexp_replace(name, '/+$', ''), '.', -1))` for `pdf, csv, txt, md, json, zip, apkg`). **Do not replace the working hosted policy unnecessarily and do not rewrite applied migration `006`.**

This SQL is kept strictly as a **reproducibility proposal** for a future migration (e.g., `008`) if rebuilding from scratch, or if you later decide to tighten dotfile rejection (note: `uid/.pdf` passes `split_part` server-side though client `getFileExtension()` rejects it) and null-byte/length limits:

**Proposed SQL (reproducibility only — NOT executed):**
```sql
drop policy if exists "community_storage_insert_own_folder" on storage.objects;

create policy "community_storage_insert_own_folder"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'community-resources'
    and (storage.foldername(name))[1] = auth.uid()::text
    and position('..' in name) = 0
    and position(chr(0) in name) = 0
    and char_length(name) <= 500
    and lower(substring(name from '\.([^./]+)$')) in (
      'pdf', 'csv', 'txt', 'md', 'json', 'zip', 'apkg'
    )
  );
```

**Residual Limitation:** PostgreSQL RLS checks object path metadata only; it **cannot** inspect file magic bytes server-side. True binary content scanning requires an optional asynchronous quarantine/scanner service (out of scope for KOTO's zero-backend architecture). Keep human moderation approval mandatory before any public signed URL is accessible.

**Risks & Edge Cases:**
- Confirmed client `ALLOWED_RESOURCE_EXTENSIONS` in `src/utils/communityValidation.ts` matches `('pdf', 'csv', 'txt', 'md', 'json', 'zip', 'apkg')` verbatim.
- Uppercase extensions (e.g., `NOTES.PDF`) are allowed safely via `lower(...)`.

**Verification Tests:**
1. As **User A**, uploading `user-a/test.pdf` (`application/pdf`) and `user-a/deck.apkg` (`application/octet-stream`) succeeds.
2. As **User A**, uploading `user-a/xss.svg` or `user-a/page.html` disguised as `application/octet-stream` is rejected by Storage RLS.
3. As **User A**, uploading `user-a/noext` (no extension) or `user-a/../b/test.pdf` is rejected.

**Rollback SQL:**
```sql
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
```

---

### 2.3 Mitigate Unbounded `increment_resource_download` Calls (Two Options — Pick One)

**Option A (Minimal, Zero New Tables):** Restrict `increment_resource_download` to `authenticated` callers and add a per-resource cooldown only if you prefer not to track anonymous opens.  
- *Tradeoff:* Stops unauthenticated bots immediately, but anonymous opens won't increment `downloads_count`.

**Option B (Recommended if Accurate Counts Matter Later):** Create a lightweight `resource_download_events` table with `(user_id, resource_id, event_day)` unique key (or 15-minute bucket) so one authenticated user can increment a resource's counter at most once per day/bucket, and revoke `anon` execute:
```sql
create table if not exists public.resource_download_events (
  user_id uuid not null references auth.users(id) on delete cascade,
  resource_id uuid not null references public.community_resources(id) on delete cascade,
  bucket_date date not null default (timezone('utc', now()))::date,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, resource_id, bucket_date)
);

alter table public.resource_download_events enable row level security;
revoke all on public.resource_download_events from anon, authenticated;

create or replace function public.increment_resource_download(p_resource_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_inserted integer := 0;
begin
  if v_uid is null then
    return;
  end if;

  if not exists (
    select 1 from public.community_resources
    where id = p_resource_id and status = 'approved'
  ) then
    return;
  end if;

  insert into public.resource_download_events (user_id, resource_id)
  values (v_uid, p_resource_id)
  on conflict do nothing;

  get diagnostics v_inserted = row_count;
  if v_inserted > 0 then
    update public.community_resources
    set downloads_count = downloads_count + 1
    where id = p_resource_id;
  end if;
end;
$$;

revoke all on function public.increment_resource_download(uuid) from public, anon;
grant execute on function public.increment_resource_download(uuid) to authenticated;
```

**Risks & Edge Cases:**
- Table grows at most 1 row per `(user, resource, day)`.
- Requires updating `safeIncrementDownload` docs/UI copy to note download counts represent deduplicated signed-in opens.
- *Rollback:* Restore original `increment_resource_download` from `005` and optionally `drop table public.resource_download_events;` (only after explicit approval).

---

### 2.4 Search Index (`idx_community_resources_search_gin`)
Already addressed in [`docs/COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md`](./COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md). **No duplicate SQL proposed here.** If the catalog stays under ~1,000 rows, keeping `ILIKE` temporarily is acceptable; switch to an approved full-text search RPC when catalog volume warrants it.

### 2.5 Defense-in-Depth: `UPDATE` `storage_path` Prefix Check & `resource_reports` `INSERT` Hygiene

**Problem:**
1. In `005_community_library_functions.sql:58–134`, `enforce_resource_moderation_guard()` verifies `storage_path` starts with `uploader_id || '/'` on `INSERT` (lines 86–89), but on `UPDATE` (lines 94–124) resets `status = 'pending'` without re-checking the `uploader_id/` prefix. A direct API update could repoint a row to another user's pending Storage path (exploitable only if a moderator approved it without checking the path; KOTO's UI exposes no resource edit form). Metadata changes to `mime_type`, `file_name`, `file_size_bytes`, `license_declaration`, `tags`, `category`, `level`, `resource_type`, or `source_attribution` also do not reset `status = 'pending'`.
2. In `006_community_library_rls_and_storage.sql:148–165`, `resource_reports` `INSERT` `WITH CHECK` omits `reviewed_by is null and resolution_note is null` (overwritten by moderator on resolution).

**Proposed SQL (proposal only — NOT executed):**
```sql
-- 1. Inside public.enforce_resource_moderation_guard() UPDATE branch:
--    Re-validate storage_path prefix whenever storage_path is non-null.
if new.storage_path is not null
   and (
     new.storage_path not like (new.uploader_id::text || '/%')
     or position('..' in new.storage_path) > 0
   ) then
  raise exception 'storage_path must stay inside the uploader folder';
end if;

-- 2. Tighten resource_reports INSERT WITH CHECK (preserve existing clauses from 006):
--    Add:
--      and reviewed_by is null
--      and resolution_note is null
```

**Rollback:** Restore the `005` trigger function and `006` `resource_reports` `INSERT` policy from version control.

---

## 3. Client-Side Reliability Improvements (Implemented Locally)

1. **`SupabaseProgressRepository.loadCloudSnapshot()` (`src/services/progressRepository.ts:251–267`) — IMPLEMENTED locally:**
   - When `!progressRes.data?.progress_data`, checks whether `cardsRes.data.length > 0` or `paginatedLogs.entries.length > 0`.
   - If orphan records exist, synthesizes `{ ...createInitialProgress(), learnerName: this.displayName }` and merges orphan `review_cards`, `review_logs`, and `reviewHistoryTruncated`.
   - When all three (`progress_data`, `review_cards`, `review_logs`) are empty, continues returning `null` (preserving the guest-to-account migration prompt for genuinely new accounts).
   - Covered by unit tests in `src/services/progressRepository.test.ts` (**125 / 125** suite passing).

2. **`fetchOrEnsureUserProfile()` / `fetchOrEnsureUserProfileResult()` (`src/services/authService.ts`, `src/services/authHydration.ts`, `src/App.tsx`) — IMPLEMENTED & INTEGRATED locally:**
   - Added `ProfileFetchStatus` (`'retrieved' | 'self_healed' | 'not_configured' | 'select_error' | 'upsert_error'`), `ProfileFetchResult`, `ProfileClientLike`, and `fetchOrEnsureUserProfileResult()` distinguishing all five outcomes explicitly.
   - Wired `fetchOrEnsureUserProfileResult()` into `AuthHydrationController` (keeping legacy `fetchOrEnsureUserProfile` optional and backward-compatible) and injected it from `src/App.tsx`.
   - On fallback errors (`not_configured`, `select_error`, `upsert_error`), the controller preserves the signed-in session and isolated per-user cache so local learning is not blocked, surfaces the error via `syncStatus: 'error'` and `syncError`, avoids misleading `'synced'` status across hydration, pending guest migration, progress saves, review saves, migration resolution, and resets, and retries profile retrieval on manual sync (`handleManualSync`) or clears it on successful `handleUpdateDisplayName`.
   - Stale profile failures from an account switch are discarded by token protection, and sign-out clears stored fallback state.
   - Covered by standalone helper and `AuthHydrationController` integration tests in `src/services/authHydration.test.ts` (**125 / 125** suite passing).

---

## 4. Approval Gate & Testing Checklist
Before applying any SQL block above:
1. Obtain explicit owner approval specifying which numbered sections (`2.1`, `2.2` reproducibility, `2.3 Option A/B`, `2.5`) are approved.
2. Confirm `01_postflight_read_only.sql` (including the hosted `is_community_moderator` body) and execute `02_live_rls_test_matrix.md` across Anonymous, User A, User B, and Moderator sessions.
3. Create a staging snapshot or confirm database backup.
4. Apply only approved remediation SQL in a single reviewed migration file (e.g., `008_community_security_hardening.sql` — never overwriting `004`–`006`).
5. Re-run `01_postflight_read_only.sql` and update verification results in `02_live_rls_test_matrix.md`.
