# Migration 007 Proposal — `reset_learner_progress` Review Logs & `record_review_attempt` Idempotency

> **STATUS: NOT APPLIED — Documentation Proposal Requiring Separate Approval**
>
> This document proposes a future database migration (`007_*.sql`) for review and explicit sign-off. **No SQL migration file has been created, modified, or applied** in Subphase 1 or Subphase 2. Existing migrations (`001`–`006`), RPC signatures, tables, and RLS policies remain unchanged.

---

## 1. Current RPC Signatures & Source References

From `supabase/migrations/002_functions_and_triggers.sql`:

### `public.record_review_attempt` (lines 93–142)

```sql
create or replace function public.record_review_attempt(
  p_item_id text,
  p_rating integer,
  p_review_data jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = public
```

- Grants: `revoke all ... from public; grant execute ... to authenticated;`
- Checks:
  - `v_user_id := auth.uid()` (raises `42501` if null).
  - `p_item_id` trimmed length between `1` and `120` (raises `22023`).
  - `p_rating` integer between `1` and `4` (raises `22023`).
  - `p_review_data` non-null JSON object (raises `22023`).
- Mutations:
  1. Upserts `public.review_cards (user_id, item_id, review_data)` on conflict `(user_id, item_id)`.
  2. Inserts a new row into `public.review_logs (user_id, item_id, rating)` and returns its generated `id` (`uuid`).

### `public.reset_learner_progress` (lines 147–180)

```sql
create or replace function public.reset_learner_progress(
  p_fresh_progress jsonb
)
returns void
language plpgsql
security invoker
set search_path = public
```

- Grants: `revoke all ... from public; grant execute ... to authenticated;`
- Checks:
  - `v_user_id := auth.uid()` (raises `42501` if null).
  - `p_fresh_progress` non-null JSON object (raises `22023`).
- Mutations:
  1. `delete from public.review_cards where user_id = v_user_id;`
  2. Upserts `public.learner_progress (user_id, progress_data)` on conflict `(user_id)`.
  3. **Does NOT delete from `public.review_logs`.**

---

## 2. Current `review_logs` Schema & RLS Policies

From `supabase/migrations/001_initial_schema.sql` (lines 102–121):

```sql
create table if not exists public.review_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null
    constraint chk_review_logs_item_id_len
      check (char_length(trim(item_id)) between 1 and 120),
  rating integer not null
    constraint chk_review_logs_rating_range
      check (rating between 1 and 4),
  reviewed_at timestamptz not null default timezone('utc', now())
);
```

Indexes:
- `idx_review_logs_user_reviewed` on `(user_id, reviewed_at desc)`
- `idx_review_logs_user_item_reviewed` on `(user_id, item_id, reviewed_at desc)`

From `supabase/migrations/003_rls_policies.sql` (lines 25, 130–153):
- Privileges: `select, insert, delete` granted to `authenticated`; `anon` and `public` revoked.
- No `UPDATE` privilege or policy (`review_logs` is append-only).
- RLS policies: `review_logs_select_own`, `review_logs_insert_own`, `review_logs_delete_own` all enforce `auth.uid() = user_id`.

---

## 3. Current Review-Log Cleanup Behavior on Reset

When a learner invokes `reset_learner_progress(p_fresh_progress)`:
- `public.review_cards` rows for `auth.uid()` are deleted.
- `public.learner_progress.progress_data` is overwritten with the sanitized initial JSONB snapshot.
- `public.review_logs` rows for `auth.uid()` are **retained untouched** indefinitely.

Because `review_cards` are removed while `review_logs` persist, post-reset review history still contains pre-reset attempts with timestamps earlier than the new start date.

---

## 4. Should `reset_learner_progress` Delete `review_logs`?

**Recommendation: Prefer explicit opt-in or soft-reset semantics rather than silent hard deletion.**

Evaluating both options:
- **Hard-deleting `review_logs` unconditionally** makes reset match "clean slate" expectations for any learner-facing review heatmap/history chart derived directly from `review_logs`.
- **Retaining `review_logs` (or archiving with a `reset_epoch` / `is_archived` marker)** protects auditability, analytics continuity, and accidental-reset recovery.
- **Recommended compromise for Migration 007**:
  - Add an optional parameter `p_clear_review_logs boolean default true` (or keep `p_clear_review_logs boolean default false` if product prefers retention; confirm choice before approving Migration 007).
  - If hard deletion is chosen, explicitly confirm in the UI reset dialog that historical review logs will be permanently deleted alongside XP, lessons, and FSRS cards.
  - Because `review_logs_delete_own` RLS policy already exists (`auth.uid() = user_id`), `security invoker` deletion works without elevated privileges.

---

## 5. Analytics, Audit & Retention Implications

- **Streak / Daily-Goal / Activity Charts**: Any future server-side heatmap querying `public.review_logs` without filtering by a reset timestamp would inflate historical activity after a reset unless logs are deleted or marked with a `reset_generation`/`archived_at` column.
- **Audit / Support Diagnostics**: Hard deletion removes evidence of prior study volume or accidental double-submission bugs. If long-term debugging matters, prefer adding `archived_at timestamptz null` and setting `archived_at = now()` on reset instead of `delete`.
- **Privacy & GDPR Alignment**: Users requesting complete progress erasure expect historical review rows to be cleared; deleting on explicit user reset satisfies that expectation while keeping account deletion covered by `on delete cascade`.

---

## 6. Server-Side Idempotency Problem in `record_review_attempt`

Currently, `public.record_review_attempt(p_item_id, p_rating, p_review_data)` has **no idempotency key**.
If a client experiences:
- a transient timeout after PostgreSQL commits but before the HTTP response arrives,
- a double-tap or offline retry queue replay, or
- two concurrent retries during reconnect,

then:
1. `review_cards` is harmlessly overwritten with the same/latest state (idempotent via `on conflict (user_id, item_id)`).
2. **`review_logs` receives duplicate rows** for the same logical review attempt, skewing total review counts, retention statistics, and append-only audit logs.

---

## 7. Proposed `client_request_id` Column & Unique Constraint

Add a nullable column to `public.review_logs` so all historical rows and legacy clients remain valid:

```sql
alter table public.review_logs
  add column if not exists client_request_id uuid;

create unique index if not exists uq_review_logs_user_client_request
  on public.review_logs (user_id, client_request_id)
  where client_request_id is not null;
```

Design notes:
- Scoping uniqueness to `(user_id, client_request_id)` prevents cross-user collisions or accidental probing of another user's UUID.
- Using a **partial unique index** (`where client_request_id is not null`) allows all existing rows (and any legacy callers omitting the parameter) to remain `null` with zero migration backfill cost.
- `uuid` keeps index size compact (16 bytes) and maps cleanly to `crypto.randomUUID()` on the client.

---

## 8. Proposed RPC Update & Duplicate Request Behavior

Update `record_review_attempt` with a trailing **optional** parameter defaulting to `null` (wait: check PostgreSQL overload rules in Section 10!):

```sql
create or replace function public.record_review_attempt(
  p_item_id text,
  p_rating integer,
  p_review_data jsonb,
  p_client_request_id uuid default null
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

  -- Check for prior commit with the same idempotency key BEFORE mutating review_cards
  if p_client_request_id is not null then
    select id into v_log_id
    from public.review_logs
    where user_id = v_user_id
      and client_request_id = p_client_request_id
    limit 1;

    if v_log_id is not null then
      return v_log_id;
    end if;
  end if;

  -- Attempt insert first if key is provided so concurrent races resolve cleanly
  if p_client_request_id is not null then
    insert into public.review_logs (user_id, item_id, rating, client_request_id)
    values (v_user_id, v_clean_item_id, p_rating, p_client_request_id)
    on conflict (user_id, client_request_id) where client_request_id is not null
    do nothing
    returning id into v_log_id;

    if v_log_id is null then
      -- Lost concurrent race: fetch original row UUID and DO NOT overwrite newer review_cards
      select id into v_log_id
      from public.review_logs
      where user_id = v_user_id
        and client_request_id = p_client_request_id
      limit 1;
      return v_log_id;
    end if;
  else
    insert into public.review_logs (user_id, item_id, rating)
    values (v_user_id, v_clean_item_id, p_rating)
    returning id into v_log_id;
  end if;

  insert into public.review_cards (user_id, item_id, review_data)
  values (v_user_id, v_clean_item_id, p_review_data)
  on conflict (user_id, item_id)
  do update set
    review_data = excluded.review_data,
    updated_at = timezone('utc', now());

  return v_log_id;
end;
$$;
```

Key correctness property:
- When a duplicate `p_client_request_id` arrives (sequentially OR concurrently), the RPC:
  1. Inserts **zero** duplicate `review_logs` rows.
  2. Does **not** overwrite a newer `review_cards` state with a stale retried payload.
  3. Returns the **original `review_logs.id` UUID** so callers observe identical success semantics.

*(Note: verify `review_logs` insert vs. `review_cards` upsert ordering in staging against any triggers or FK constraints; currently `review_logs` has no FK to `review_cards`, so inserting first inside the same transaction is safe and atomic.)*

---

## 9. Auth, Privilege & RLS Implications

- Keep `security invoker` and `set search_path = public` on both RPCs so PostgreSQL enforces RLS natively.
- Keep `user_id` derived strictly from `auth.uid()` — never accept `p_user_id` from client input.
- Existing RLS policies on `review_cards`, `learner_progress`, and `review_logs` already allow `authenticated` callers to `select`, `insert`, and `delete` only rows matching `auth.uid() = user_id`.
- Note on `revoke`/`grant`: PostgreSQL treats overloaded signatures separately. After replacing the 3-arg function with a 4-arg function (or keeping a 3-arg wrapper), explicitly apply:
  ```sql
  revoke all on function public.record_review_attempt(text, integer, jsonb, uuid) from public;
  grant execute on function public.record_review_attempt(text, integer, jsonb, uuid) to authenticated;
  ```
- Note on `anon`: zero execute privileges should be granted to `anon`.

---

## 10. Transaction & Concurrency Behavior

- Each RPC invocation runs in a single PostgreSQL transaction: if `review_cards` upsert fails (e.g., check constraint violation), the `review_logs` insert is rolled back automatically.
- Two concurrent requests with the **same** `(user_id, client_request_id)` serialize on the partial unique index `uq_review_logs_user_client_request`. The loser hits `do nothing` (with `v_log_id is null`), reads the winner's committed UUID, and returns it without overwriting `review_cards` or raising a `23505` error.
- For `reset_learner_progress`, deleting `review_cards` (and optionally `review_logs`) and upserting `learner_progress` happen in one transaction — either the entire reset commits or nothing changes.

---

## 11. Compatibility with Existing Clients

**Important PostgREST / PostgreSQL overload caveat:**
- Replacing `record_review_attempt(text, integer, jsonb)` directly with `record_review_attempt(text, integer, jsonb, uuid default null)` **does NOT drop** the old 3-arg function in PostgreSQL. Having both a 3-arg function and a 4-arg function with a default can cause **`PGRST203` / ambiguous function call** errors if callers pass only 3 named arguments.
- **Safe rollout sequence**:
  1. Option A (atomic cutover in same maintenance window): `drop function if exists public.record_review_attempt(text, integer, jsonb);` then create the 4-arg version with `p_client_request_id uuid default null`. PostgREST resolves 3-arg JSON payloads cleanly to the 4-arg version using the default `null`.
  2. Option B (zero-downtime blue/green): Create a new RPC name (e.g., `record_review_attempt_v2`), deploy updated client, verify traffic migrated, then deprecate the v1 RPC later.
- Same caution applies if adding `p_clear_review_logs boolean default false` to `reset_learner_progress(jsonb)`: drop the 1-arg signature atomically when creating the 2-arg signature with a default, so existing clients passing `{ p_fresh_progress }` continue to work cleanly.

---

## 12. Data Preservation Considerations

- Adding nullable `client_request_id uuid` performs a metadata-only DDL operation in PostgreSQL (no table rewrite, zero loss of historical `review_logs` rows).
- Existing `profiles`, `learner_progress`, `review_cards`, and `community_*` tables are untouched.
- If `reset_learner_progress` defaults to clearing `review_logs`, document this explicitly in user-facing confirmation copy before enabling in production.

---

## 13. Rollback Strategy

If Migration 007 causes issues in staging or production:
1. Restore original `public.record_review_attempt(text, integer, jsonb)` and `public.reset_learner_progress(jsonb)` signatures from `002_functions_and_triggers.sql` (re-applying `revoke all ... from public; grant execute ... to authenticated;`).
2. Drop the 4-arg `record_review_attempt` and 2-arg `reset_learner_progress` signatures to avoid overload ambiguity.
3. Drop index `uq_review_logs_user_client_request` if needed.
4. Leaving nullable column `review_logs.client_request_id` in place during rollback is safe and avoids destructive column drops on populated tables; drop only after confirmed unused.

---

## 14. Required Verification Tests Before Deployment

Run all checks against a **live staging Supabase project** (not mocks only):

1. **Legacy client compatibility**: Call `record_review_attempt` with only `(p_item_id, p_rating, p_review_data)` — succeeds, inserts one `review_logs` row with `client_request_id is null`, returns valid UUID.
2. **Idempotency (sequential replay)**: Call `record_review_attempt` twice with the same `p_client_request_id` — returns the exact same UUID both times, `count(*) = 1` in `review_logs`.
3. **Idempotency (concurrent race)**: Fire 2+ simultaneous requests with identical `p_client_request_id` — zero `23505` errors, single `review_logs` row, identical returned UUID.
4. **Stale retry protection**: Commit Attempt A (`k1`), commit newer Attempt B (`k2`), replay Attempt A (`k1`) — `review_cards.review_data` retains Attempt B's state, not Attempt A's.
5. **Cross-user isolation**: User A and User B submit the same `client_request_id` UUID — both succeed independently; User A cannot read User B's row or UUID.
6. **Unauthenticated / anon denial**: Calling either RPC without a valid JWT fails with `42501` / permission denied.
7. **Transaction rollback**: Force invalid `p_review_data` (e.g., JSON array) or constraint failure — verify zero orphan `review_logs` rows remain.
8. **Reset semantics**: Call `reset_learner_progress` with default and explicit `p_clear_review_logs` values — verify `review_cards` cleared, `learner_progress` reset, and `review_logs` handled exactly per approved policy.
9. **PostgREST schema cache**: Verify `notify pgrst, 'reload schema';` succeeds and zero `PGRST203` ambiguous overload errors appear in client requests.
