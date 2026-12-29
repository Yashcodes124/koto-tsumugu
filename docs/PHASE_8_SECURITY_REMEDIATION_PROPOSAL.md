# KOTO — Phase 8 Security & Reliability Remediation Proposal

> **Status: PROPOSED — NOT APPLIED**  
> **Do not execute automatically.** Existing migrations `001`–`006` remain completely untouched. Migration `007` (`docs/MIGRATION_007_PROPOSAL.md`) and `docs/COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md` remain unapplied.  
> Every database change below requires explicit approval, a database backup, and verification on a staging or test Supabase project before production execution.

---

## 1. Classification Summary of Audited Findings

| # | Finding | Location | Classification | Severity / Impact |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `is_community_moderator(p_uid uuid)` granted to `anon, authenticated` and accepts arbitrary `p_uid` | `supabase/migrations/005_community_library_functions.sql:29–45` | **Confirmed security issue** | Low–Medium (role enumeration across arbitrary UUIDs) |
| 2 | `increment_resource_download(p_resource_id uuid)` has no rate limiting or deduplication | `supabase/migrations/005_community_library_functions.sql:279–296` | **Reliability issue** | Low (unauthenticated counter inflation affects `Popular` sort; no data exposure) |
| 3 | Storage `INSERT` policy does not enforce allowed file extensions server-side when `application/octet-stream` is allowed | `supabase/migrations/006_community_library_rls_and_storage.sql:188–219` | **Confirmed security issue** | Medium (defense-in-depth; mitigated partially by private bucket + human approval + signed URLs) |
| 4 | `idx_community_resources_search_gin` expression GIN index is unused by client `ILIKE` queries | `supabase/migrations/004_community_library_schema.sql:143–146`, `src/services/communityRepository.ts:322` | **Performance issue** | Low at small scale (extra write overhead; tracked in `COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md`) |
| 5 | `loadCloudSnapshot()` returns `null` when `learner_progress.progress_data` is null even if orphan `review_cards` or `review_logs` exist | `src/services/progressRepository.ts:251–253` | **Reliability issue** | Low (edge-case partial-state recovery gap; normal writes create `learner_progress` first) |
| 6 | `fetchOrEnsureUserProfile()` silently returns `fallbackProfile` on profile-read errors and ignores upsert errors | `src/services/authService.ts:702–710`, `724–738` | **Reliability issue** | Low (users can see default name/avatar without an error notice; no privilege bypass) |

---

## 2. Proposed Database Remediation SQL (Future Migration, After Approval)

> **Important Prerequisite:** Apply existing migrations `004`–`006` first and confirm `01_postflight_read_only.sql` passes before considering this proposal.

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

### 2.2 Enforce Allowed File Extensions Server-Side on Storage `INSERT`

**Problem:** `storage.buckets.allowed_mime_types` includes `application/octet-stream` (needed for `.apkg` Anki decks), so a direct API caller can bypass client checks and upload disallowed extensions (e.g., `.html`, `.svg`, `.js`, `.exe`) into their private folder.

**Proposed SQL:**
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

---

## 3. Proposed Client-Side Reliability Improvements (Not Yet Applied)

1. **`SupabaseProgressRepository.loadCloudSnapshot()` (`src/services/progressRepository.ts:251–253`):**
   - If `!progressRes.data?.progress_data`, check whether `cardsRes.data.length > 0` or `paginatedLogs.entries.length > 0`.
   - If orphan records exist, synthesize a clean base `createInitialProgress(this.displayName)` and merge the orphan `review_cards` and `review_logs` into it (instead of returning `null` and treating the account as empty), and add a unit test in `progressRepository.test.ts`.
   - If all three (`progress_data`, `review_cards`, `review_logs`) are empty, continue returning `null` (preserving the guest-to-account migration prompt for genuinely new accounts).

2. **`fetchOrEnsureUserProfile()` (`src/services/authService.ts:702–738`):**
   - Return or attach a non-fatal `warning` / `error` status (e.g., via a companion `fetchOrEnsureUserProfileResult()`) when profile `SELECT` or self-heal `UPSERT` fails, so the UI can notify the learner honestly instead of silently showing default `'mochi'` / `'Foundation'` values.
   - Preserve existing fallback return object so offline sign-in sessions still mount cleanly.

---

## 4. Approval Gate & Testing Checklist
Before applying any SQL block above:
1. Obtain explicit owner approval specifying which numbered sections (`2.1`, `2.2`, `2.3 Option A/B`) are approved.
2. Complete baseline rollout of `004`–`006` and verify `01_postflight_read_only.sql` + `02_live_rls_test_matrix.md`.
3. Create a staging snapshot or confirm database backup.
4. Apply only approved remediation SQL in a single reviewed migration file (e.g., `008_community_security_hardening.sql` — never overwriting `004`–`006`).
5. Re-run `01_postflight_read_only.sql` and add verification rows to `02_live_rls_test_matrix.md`.
