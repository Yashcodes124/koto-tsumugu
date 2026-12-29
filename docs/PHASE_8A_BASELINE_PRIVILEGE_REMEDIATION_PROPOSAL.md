# KOTO — Phase 8A: Baseline PostgreSQL Privilege Investigation & Remediation Proposal (Revised)

> **Status: PROPOSED — NOT APPLIED (Revision 2 · Updated with Hosted Diagnostic Output)**  
> **Do not execute automatically.** Zero SQL has been executed, no connection to hosted Supabase was made, existing migrations `001`–`003` are untouched, no new migration file was created, Community Library migrations `004`–`006` and Migration `007` have not been started, no application source was modified, and production security is **not** claimed to be fixed.

---

## 1. Root-Cause Investigation (Confirmed Facts vs. Hypotheses)

### 1.1 Confirmed Facts (Directly Verified from Hosted Output & Local Files)
1. **Hosted existing-table ACLs (`profiles`, `learner_progress`, `review_cards`, `review_logs`):**
   - `authenticated` holds: `SELECT`, `INSERT`, `UPDATE` (absent on `review_logs`), `DELETE`, **`MAINTAIN`**, `REFERENCES`, `TRIGGER`, and `TRUNCATE`.
   - `service_role` holds entries including `MAINTAIN`, `REFERENCES`, `TRIGGER`, and `TRUNCATE`.
   - `postgres` holds table owner privileges.
   - All reported ACL entries list `postgres` as grantor.
2. **Hosted default table privileges (`pg_default_acl` in schema `public`):**
   - Default table privilege entries exist for **both** creating roles: **`postgres`** and **`supabase_admin`**.
   - For **`anon`**: defaults include `DELETE`, `INSERT`, `MAINTAIN`, `REFERENCES`, `SELECT`, `TRIGGER`, `TRUNCATE`, and `UPDATE`.
   - For **`authenticated`**: defaults include `SELECT`, `INSERT`, `UPDATE`, `DELETE`, **`MAINTAIN`**, `REFERENCES`, `TRIGGER`, and `TRUNCATE`.
   - For **`service_role`**: privileged default entries exist (intentionally not targeted for change).
3. **Local migration `supabase/migrations/003_rls_policies.sql:17–25`:**
   - Executes `revoke all on public.<table> from anon, public;` — it **omits `authenticated`**.
   - Immediately follows with additive `grant select, insert, update, delete ... to authenticated;` (and `select, insert, delete` on `review_logs`).
   - Because PostgreSQL `GRANT` is strictly additive, any privilege `authenticated` already held before Migration `003` ran remained active.
   - Local migrations `001`–`003` contain **no** `revoke update on public.review_logs from authenticated;` statement.

### 1.2 Hypotheses / Still Unconfirmed (Require Hosted History or Confirmation)
- **Why those default privileges exist:** The combination of `anon`, `authenticated`, and `service_role` receiving full table privileges (including `MAINTAIN` on PostgreSQL 17+) from `postgres` and `supabase_admin` in schema `public` is consistent with Supabase managed PostgreSQL 17+ defaults, though the exact provisioning history of this specific project was not independently audited.
- **Why `authenticated` lacks `UPDATE` on `review_logs`:** Because `003_rls_policies.sql` never revokes `UPDATE` from `authenticated`, this difference cannot be explained by local migration files alone. It may reflect a prior manual `REVOKE` on the hosted project or a difference during initial setup.
- **Full `anon` / `PUBLIC` / `service_role` ACL lines on the 4 existing tables:** The summary confirmed `service_role` has `MAINTAIN`, `REFERENCES`, `TRIGGER`, and `TRUNCATE` and noted excessive `anon` entries in `DEFAULT_TABLE_ACL`. Capture the complete verbatim `pg_class.relacl` and `information_schema.role_table_grants` rows before running any remediation (Step 0 in Section 5).

### 1.3 PostgreSQL Version & `MAINTAIN` Privilege Compatibility
- **`MAINTAIN` was introduced in PostgreSQL 17.** Its presence in both existing table ACLs and `DEFAULT_TABLE_ACL` indicates the hosted database supports `MAINTAIN` (PostgreSQL 17+). Confirm the exact server version with Step 0 (`select version(), current_setting('server_version_num');`) before executing any SQL.
- **Security impact of excessive privileges:**
  - **RLS does NOT protect against `TRUNCATE`.** `TRUNCATE` bypasses Row Level Security entirely and deletes all rows for every user if invoked under a role holding `TRUNCATE`.
  - **RLS does NOT protect against `MAINTAIN`.** `MAINTAIN` authorizes table-wide maintenance and locking operations (`VACUUM`, `ANALYZE`, `REINDEX`, `CLUSTER`, `LOCK TABLE`) without table ownership; granting it to `authenticated` introduces unnecessary denial-of-service / locking exposure (e.g., `LOCK TABLE` blocking writes across learners).
  - **`REFERENCES` and `TRIGGER`** are schema/DDL-level privileges never required by client learners; `REFERENCES` can also leak primary/unique key existence across rows outside RLS scope via FK checks.
- **Syntax compatibility:**
  - `REVOKE ALL PRIVILEGES ON TABLE ...` automatically removes **all** table privileges including `MAINTAIN` on PostgreSQL 17+.
  - Explicitly naming `MAINTAIN` in `REVOKE MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ...` is **valid syntax on PostgreSQL 17+** (`server_version_num >= 170000`) and would fail on PostgreSQL 16 or earlier.

---

## 2. Confirmed Current ACL State vs. Intended Least-Privilege State

### 2.1 Existing Baseline Tables (Schema `public`)

| Table | Role | Confirmed Current State (Hosted Summary) | Intended Least-Privilege State | Action |
| :--- | :--- | :--- | :--- | :--- |
| `profiles` | `anon` / `PUBLIC` | Verify via Step 0 (should be none per `003`) | **None** | Explicit idempotent `REVOKE ALL` |
| `profiles` | `authenticated` | `SELECT, INSERT, UPDATE, DELETE, MAINTAIN, REFERENCES, TRIGGER, TRUNCATE` | `SELECT, INSERT, UPDATE, DELETE` | Revoke `MAINTAIN, REFERENCES, TRIGGER, TRUNCATE` |
| `profiles` | `service_role` | Includes `MAINTAIN, REFERENCES, TRIGGER, TRUNCATE` (+ verify full set) | **Unchanged** (Supabase managed default) | **No change** |
| `learner_progress` | `anon` / `PUBLIC` | Verify via Step 0 (should be none per `003`) | **None** | Explicit idempotent `REVOKE ALL` |
| `learner_progress` | `authenticated` | `SELECT, INSERT, UPDATE, DELETE, MAINTAIN, REFERENCES, TRIGGER, TRUNCATE` | `SELECT, INSERT, UPDATE, DELETE` | Revoke `MAINTAIN, REFERENCES, TRIGGER, TRUNCATE` |
| `learner_progress` | `service_role` | Includes `MAINTAIN, REFERENCES, TRIGGER, TRUNCATE` (+ verify full set) | **Unchanged** | **No change** |
| `review_cards` | `anon` / `PUBLIC` | Verify via Step 0 (should be none per `003`) | **None** | Explicit idempotent `REVOKE ALL` |
| `review_cards` | `authenticated` | `SELECT, INSERT, UPDATE, DELETE, MAINTAIN, REFERENCES, TRIGGER, TRUNCATE` | `SELECT, INSERT, UPDATE, DELETE` | Revoke `MAINTAIN, REFERENCES, TRIGGER, TRUNCATE` |
| `review_cards` | `service_role` | Includes `MAINTAIN, REFERENCES, TRIGGER, TRUNCATE` (+ verify full set) | **Unchanged** | **No change** |
| `review_logs` | `anon` / `PUBLIC` | Verify via Step 0 (should be none per `003`) | **None** | Explicit idempotent `REVOKE ALL` |
| `review_logs` | `authenticated` | `SELECT, INSERT, DELETE, MAINTAIN, REFERENCES, TRIGGER, TRUNCATE` (**no `UPDATE`**) | `SELECT, INSERT, DELETE` (**no `UPDATE`**) | Revoke `MAINTAIN, REFERENCES, TRIGGER, TRUNCATE`; keep `UPDATE` absent |
| `review_logs` | `service_role` | Includes `MAINTAIN, REFERENCES, TRIGGER, TRUNCATE` (+ verify full set) | **Unchanged** | **No change** |

*Note on `DELETE` for `authenticated`:* Retained on all four tables to match Migration `003` RLS policies (`*_delete_own`) and `reset_learner_progress` (`SECURITY INVOKER`, which deletes own `review_cards`). RLS policies are **not** modified or weakened.

*Why `service_role` is NOT changed:* `service_role` is a trusted server-only role carrying `BYPASSRLS` (never placed in frontend code or `VITE_*`). Restricting it identically to `authenticated` is not justified by client threat modeling and can break administrative tooling, backups, or staging cleanup scripts.

### 2.2 Default Table Privileges (`pg_default_acl` · Schema `public`)

| Creating Role | Grantee | Confirmed Current Defaults | Proposed Future Defaults | Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `postgres` | `anon` | `DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE` | **None** | Future `public` tables must not auto-expose data to anonymous callers; public-read tables grant `SELECT` explicitly in their own migration |
| `postgres` | `authenticated` | `SELECT, INSERT, UPDATE, DELETE, MAINTAIN, REFERENCES, TRIGGER, TRUNCATE` | `SELECT, INSERT, UPDATE, DELETE` | Preserves standard CRUD defaults so normal future tables don't break, while blocking auto-granted `MAINTAIN, REFERENCES, TRIGGER, TRUNCATE`. Restricted/append-only/admin tables must still run explicit `REVOKE ALL ... FROM anon, authenticated;` in their own migrations |
| `postgres` | `service_role` | Privileged defaults exist | **Unchanged** | No evidence-based justification to alter backend admin role defaults |
| `supabase_admin` | `anon` | `DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE` | **None** *(conditional — see Section 3.3)* | Same least-privilege goal for tables created by `supabase_admin` |
| `supabase_admin` | `authenticated` | `SELECT, INSERT, UPDATE, DELETE, MAINTAIN, REFERENCES, TRIGGER, TRUNCATE` | `SELECT, INSERT, UPDATE, DELETE` *(conditional — see Section 3.3)* | Same least-privilege goal, without stripping baseline CRUD |
| `supabase_admin` | `service_role` | Privileged defaults exist | **Unchanged** | No evidence-based justification to alter backend admin role defaults |

---

## 3. Exact Proposed SQL (NOT EXECUTED)

### 3.1 Transaction A — Existing Baseline Tables Remediation
- **Scope:** Applies **only** to `public.profiles`, `public.learner_progress`, `public.review_cards`, and `public.review_logs`.
- **Idempotency:** Safe to re-run; produces the exact same ACL every time.
- **Effect on `service_role`:** None (not named in `REVOKE` or `GRANT`).
- **Effect on RLS & RPCs:** None (`002` RPC grants and `003` RLS policies remain untouched).
- **Effect on `MAINTAIN`:** `REVOKE ALL PRIVILEGES` removes `MAINTAIN`, `TRUNCATE`, `TRIGGER`, and `REFERENCES` cleanly on PostgreSQL 17+.

```sql
-- Transaction A: Existing baseline tables (profiles, learner_progress, review_cards, review_logs)
-- Status: PROPOSED — NOT APPLIED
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

### 3.2 Transaction B — Future Table Defaults for Creating Role `postgres`
- **Which defaults this changes:** **Only** tables **created in the future** by role **`postgres`** inside schema **`public`**. It has **zero** effect on existing tables, tables created in other schemas (`auth`, `storage`, etc.), or tables created by `supabase_admin`.
- **Why not `REVOKE ALL ... FROM authenticated` blindly:** Revoking only `MAINTAIN, REFERENCES, TRIGGER, TRUNCATE` (rather than stripping CRUD too) ensures future standard user tables do not unexpectedly lose required `SELECT, INSERT, UPDATE, DELETE`, while eliminating the dangerous non-DML defaults. (Restricted, admin, and append-only tables must still explicitly revoke unwanted DML in their own migration files.)
- **PostgreSQL 17+ requirement:** Naming `maintain` requires `server_version_num >= 170000` (verified in Step 0).
- **Effect on `service_role`:** None.

```sql
-- Transaction B: Default table privileges for tables created by `postgres` in schema `public`
-- Status: PROPOSED — NOT APPLIED (Requires PostgreSQL 17+ for `maintain`)
begin;

-- Remove all automatic future-table grants for anon
alter default privileges for role postgres in schema public
  revoke all on tables from anon;

-- Remove excessive non-DML defaults for authenticated while keeping baseline CRUD
alter default privileges for role postgres in schema public
  revoke maintain, references, trigger, truncate on tables from authenticated;

-- Explicitly ensure baseline CRUD defaults remain present (idempotent)
alter default privileges for role postgres in schema public
  grant select, insert, update, delete on tables to authenticated;

commit;
```

### 3.3 Transaction C (Conditional) — Future Table Defaults for Creating Role `supabase_admin`
- **Which defaults this changes:** **Only** tables **created in the future** by role **`supabase_admin`** inside schema **`public`**. It does **not** affect `postgres`-created tables or existing tables.
- **Important Supabase Permission Caveat:** In PostgreSQL, `ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin` requires being `supabase_admin`, a member of `supabase_admin`, or a superuser. On managed Supabase projects, the Dashboard `postgres` role is typically **not** a superuser and may lack membership in `supabase_admin`.
  - Check Step 0 (`pg_has_role(current_user, 'supabase_admin', 'MEMBER')` and `rolsuper`) **first**.
  - **Only execute Transaction C if that check returns `true`.** If it returns `false`, **do not attempt/retry it blindly** — leave it documented as a platform-managed default (and rely on explicit `revoke all ... from anon, authenticated;` inside every future migration, or contact Supabase Support if strict org policy requires modifying `supabase_admin` defaults).
- **Effect on `service_role`:** None.

```sql
-- Transaction C (CONDITIONAL): Run ONLY if Step 0 confirms permission on `supabase_admin`
-- Status: PROPOSED — NOT APPLIED (Requires PostgreSQL 17+ AND role membership/superuser)
begin;

alter default privileges for role supabase_admin in schema public
  revoke all on tables from anon;

alter default privileges for role supabase_admin in schema public
  revoke maintain, references, trigger, truncate on tables from authenticated;

alter default privileges for role supabase_admin in schema public
  grant select, insert, update, delete on tables to authenticated;

commit;
```

*Note on `PUBLIC` in default ACLs:* Confirm in Step 0 whether `pg_default_acl` contains any `=arwdDxtm` (`PUBLIC`) default entry. None was reported in your summary, so `PUBLIC` is not modified above; add it only if Step 0 shows an actual `PUBLIC` default entry.

---

## 4. Transaction Boundaries & Recommended Execution Order

1. **Step 0 — Read-Only Snapshot & Capability Check (No Transaction):** Archive exact PostgreSQL version, `supabase_admin` role membership, full `relacl` on the 4 tables, and full `defaclacl` for `public`. Stop if version < 17 or output differs unexpectedly.
2. **Step 1 — Transaction A (Existing 4 Baseline Tables):** Separate `begin; ... commit;`. Run immediately after snapshot and approval. Verify with Section 5 queries.
3. **Step 2 — Transaction B (`postgres` Default Table Privileges):** Separate `begin; ... commit;` so any default-ACL error cannot roll back Transaction A. Verify with Section 5 queries.
4. **Step 3 — Transaction C (`supabase_admin` Default Table Privileges — Conditional):** Separate `begin; ... commit;`, **only** if Step 0 confirmed `supabase_admin` privilege. If denied/unpermitted, record accurately and move on without altering Transaction A or B.
5. **Step 4 — Post-Remediation Read-Only Verification:** Execute all queries in Section 5.
6. **Step 5 — Authenticated Functional Regression Checks:** Execute Section 7 using a dedicated non-production test account.

---

## 5. Read-Only Pre-Check & Post-Remediation Verification SQL

### 5.1 Step 0 Pre-Check (Run Before Any Change & Save Output)
```sql
-- 1. Confirm PostgreSQL version & MAINTAIN support (>= 170000)
select version(), current_setting('server_version_num')::int as server_version_num;

-- 2. Check current user's ability to alter defaults for postgres and supabase_admin
select
  current_user,
  r.rolsuper,
  pg_has_role(current_user, 'postgres', 'MEMBER') as can_manage_postgres,
  pg_has_role(current_user, 'supabase_admin', 'MEMBER') as can_manage_supabase_admin
from pg_roles r
where r.rolname = current_user;

-- 3. Snapshot exact raw ACLs on the 4 baseline tables (authoritative rollback reference)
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

-- 4. Snapshot exact default table ACLs in schema public (all creating roles)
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

### 5.2 Post-Remediation Verification SQL (Read-Only)
```sql
-- 1. Existing-table grants for anon, PUBLIC, authenticated, and service_role
select
  table_name,
  grantee,
  string_agg(privilege_type, ', ' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public'
  and grantee in ('anon', 'authenticated', 'service_role', 'PUBLIC')
  and table_name in ('profiles', 'learner_progress', 'review_cards', 'review_logs')
group by table_name, grantee
order by table_name, grantee;
-- Expected:
--   authenticated:
--     learner_progress : DELETE, INSERT, SELECT, UPDATE
--     profiles         : DELETE, INSERT, SELECT, UPDATE
--     review_cards     : DELETE, INSERT, SELECT, UPDATE
--     review_logs      : DELETE, INSERT, SELECT (NO UPDATE)
--   anon / PUBLIC      : 0 rows
--   service_role       : unchanged vs Step 0 snapshot

-- 2. Assertion query: zero excessive or unintended privileges on the 4 tables
select
  table_name,
  grantee,
  privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and grantee in ('anon', 'authenticated', 'PUBLIC')
  and table_name in ('profiles', 'learner_progress', 'review_cards', 'review_logs')
  and (
    grantee in ('anon', 'PUBLIC')
    or privilege_type in ('MAINTAIN', 'REFERENCES', 'TRIGGER', 'TRUNCATE')
    or (table_name = 'review_logs' and privilege_type = 'UPDATE')
  );
-- Expected: 0 rows

-- 3. Default table ACLs in schema public (expanded per grantee for easy review)
select
  creator.rolname as creator_role,
  coalesce(grantee.rolname, 'PUBLIC') as grantee,
  string_agg(a.privilege_type, ', ' order by a.privilege_type) as default_privileges
from pg_default_acl d
join pg_roles creator on creator.oid = d.defaclrole
join pg_namespace n on n.oid = d.defaclnamespace
cross join lateral aclexplode(d.defaclacl) a
left join pg_roles grantee on grantee.oid = a.grantee
where n.nspname = 'public'
  and d.defaclobjtype = 'r'
  and creator.rolname in ('postgres', 'supabase_admin')
group by creator.rolname, coalesce(grantee.rolname, 'PUBLIC')
order by creator.rolname, grantee;
-- Expected for postgres (and supabase_admin if Transaction C ran):
--   anon          : (no row)
--   authenticated : DELETE, INSERT, SELECT, UPDATE (no MAINTAIN, REFERENCES, TRIGGER, TRUNCATE)
--   service_role  : unchanged vs Step 0 snapshot

-- 4. Confirm RLS remains enabled and policy counts are unchanged
select
  c.relname as table_name,
  c.relrowsecurity as rls_enabled,
  count(p.policyname) as policy_count
from pg_class c
join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
left join pg_policies p on p.schemaname = 'public' and p.tablename = c.relname
where c.relname in ('profiles', 'learner_progress', 'review_cards', 'review_logs')
group by c.relname, c.relrowsecurity
order by c.relname;
-- Expected: rls_enabled=true on all 4; profiles=4, learner_progress=4, review_cards=4, review_logs=3

-- 5. Confirm RPC execute grants (002) remain intact
select
  p.proname,
  r.rolname as grantee,
  has_function_privilege(r.oid, p.oid, 'EXECUTE') as can_execute
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace and n.nspname = 'public'
cross join pg_roles r
where p.proname in ('record_review_attempt', 'reset_learner_progress')
  and r.rolname in ('anon', 'authenticated')
order by p.proname, r.rolname;
-- Expected: authenticated=true, anon=false
```

---

## 6. Rollback SQL (Use Only If Recovery Is Needed)

> **Warning:** Restoring these grants re-enables `MAINTAIN`, `REFERENCES`, `TRIGGER`, and `TRUNCATE` (and excessive `anon` defaults). Always compare against your **Step 0 archived snapshot** before rolling back.

```sql
-- Rollback for Transaction A (restores reported pre-remediation authenticated ACLs)
begin;

grant select, insert, update, delete, maintain, references, trigger, truncate
  on table public.profiles         to authenticated;
grant select, insert, update, delete, maintain, references, trigger, truncate
  on table public.learner_progress to authenticated;
grant select, insert, update, delete, maintain, references, trigger, truncate
  on table public.review_cards     to authenticated;
-- review_logs lacked UPDATE in pre-remediation output
grant select, insert, delete, maintain, references, trigger, truncate
  on table public.review_logs      to authenticated;

commit;

-- Rollback for Transaction B (postgres default table privileges)
begin;

alter default privileges for role postgres in schema public
  grant select, insert, update, delete, maintain, references, trigger, truncate
  on tables to anon, authenticated;

commit;

-- Rollback for Transaction C (ONLY if Transaction C was executed)
begin;

alter default privileges for role supabase_admin in schema public
  grant select, insert, update, delete, maintain, references, trigger, truncate
  on tables to anon, authenticated;

commit;
```

---

## 7. Frontend Regression Checks (Test Account Only — No Source Changes Needed)

Verified directly against `src/services/authService.ts` and `src/services/progressRepository.ts`: **zero frontend code changes are required**. After remediation, verify each flow with a dedicated non-production test account:

1. **Authentication:** Signup, email confirmation (or existing test login), session restore on reload, logout, and password recovery.
2. **Profile Reads / Updates:** Initial `profiles` `SELECT`, self-heal `UPSERT` (`INSERT`+`UPDATE`), and profile edit (`display_name`, `avatar_url`, `preferred_level`).
3. **Progress Persistence:** `learner_progress` hydration (`SELECT`), lesson completion snapshot save (`UPSERT`), reload persistence, and guest-to-account migration (on a fresh test account).
4. **Review-Card Operations:** `review_cards` hydration (`SELECT`), batch `UPSERT`, `record_review_attempt` RPC (`review_cards` upsert + `review_logs` insert), and `reset_learner_progress` RPC (`review_cards` delete + `learner_progress` upsert).
5. **Append-Only Review Logs:** Paginated `SELECT` on `review_logs`; confirm `record_review_attempt` appends new rows.
6. **Negative Security Checks (as `authenticated`):**
   - `UPDATE public.review_logs ...` fails with `42501` (permission denied).
   - `TRUNCATE public.review_logs;` fails with `42501`.
   - `LOCK TABLE public.profiles IN ACCESS EXCLUSIVE MODE;` / `VACUUM public.profiles;` fails with `42501` (`MAINTAIN` removed).
   - Creating a trigger on `public.profiles` fails with `42501`.
7. **Negative Security Check (as `anon`):** Any `SELECT` on the four baseline tables fails with `42501`.

---

## 8. Risks & Remaining Unknowns

- **Risk of Transaction A:** **Very Low.** Transactional, reversible, and removes only non-DML privileges unused by KOTO and PostgREST.
- **Risk of Transaction B:** **Low.** Preserves baseline CRUD defaults for `authenticated` while blocking automatic `anon` access and non-DML privileges on future `postgres`-created tables. *Watch-out:* Any future migration intentionally serving public read data to `anon` (such as `community_resources`) **must** explicitly run `grant select ... to anon;` (Migration `006` already does this).
- **Risk / Unknown for Transaction C (`supabase_admin`):** Managed Supabase projects frequently restrict `postgres` from altering `supabase_admin`'s default privileges. If blocked, treat that as a documented platform constraint — every future KOTO migration must continue starting with `revoke all on ... from anon, authenticated;`.
- **Remaining unknowns until Step 0 runs:**
  - Exact PostgreSQL `server_version_num` (inferred PG 17+ from `MAINTAIN`, not yet printed).
  - Exact existing-table ACL entries for `anon`, `PUBLIC`, and full `service_role` privileges (to verify `service_role` wasn't under- or over-described).
  - Whether `pg_default_acl` contains any `PUBLIC` grant or additional creator roles beyond `postgres` and `supabase_admin`.
  - Why `authenticated` lacked `UPDATE` on `review_logs` despite `003_rls_policies.sql` having no `REVOKE UPDATE` statement.
- **Explicit non-claim:** Updating this proposal does **not** fix production security. The hosted database still retains its current ACLs until approved SQL is executed and verified.

---

## 9. Explicit Approval Required Before Any Execution

1. Run **Section 5.1 (Step 0)** read-only queries and share/archive the verbatim output (no secrets).
2. Explicitly approve **Transaction A** (existing 4 baseline tables).
3. Explicitly approve **Transaction B** (`postgres` default table privileges in `public`).
4. Confirm whether Step 0 permits **Transaction C** (`supabase_admin` default table privileges) and approve it separately if permitted.
5. Confirm `service_role` remains untouched.
6. After execution, complete **Section 5.2** read-only checks and **Section 7** functional checks before requesting separate approval for Community Library migrations `004`–`006`.
