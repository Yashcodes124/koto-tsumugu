# Database & Storage Reference (Raw PostgreSQL SQL)

KOTO uses **Supabase PostgreSQL** with **100% raw PostgreSQL SQL migrations** under `supabase/migrations/` — zero ORMs (no Prisma, Drizzle, Sequelize, or TypeORM).

---

## 1. Migrations & Execution Status

| # | Migration File | Purpose | Hosted DB Status | Local-vs-Hosted Notes |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `001_initial_schema.sql` | `pgcrypto`, `profiles`, `learner_progress`, `review_cards`, `review_logs`, constraints & indexes | Applied | Intact |
| 2 | `002_functions_and_triggers.sql` | `set_updated_at()`, `handle_new_user()` (`on_auth_user_created`), `record_review_attempt`, `reset_learner_progress` | Applied | Intact |
| 3 | `003_rls_policies.sql` | Table grants, RLS enablement, `auth.uid()` ownership policies | Applied | **Baseline ACL finding:** hosted ACLs include extra `MAINTAIN/REFERENCES/TRIGGER/TRUNCATE` grants (see [`SECURITY.md`](./SECURITY.md)) |
| 4 | `004_community_library_schema.sql` | `community_moderators`, `community_resources`, `resource_bookmarks`, `resource_reports` & indexes | Applied | Intact |
| 5 | `005_community_library_functions.sql` | `is_community_moderator()`, `enforce_resource_moderation_guard()`, `sync_resource_bookmark_count()`, moderation/report/download RPCs | Applied | Local `005` enforces self-only `is_community_moderator(p_uid)`; **hosted body pending read-only confirmation** |
| 6 | `006_community_library_rls_and_storage.sql` | Community RLS policies & private `community-resources` Storage bucket (`15 MB`) | Applied | Hosted `INSERT` policy includes 7-extension allowlist verified via `pg_policies`; local `006` intentionally untouched as applied history |

> **Do not re-run `004`–`006` or rewrite applied history.** Add future schema changes strictly as new numbered migrations after explicit approval and staging verification.

---

## 2. Entity-Relationship Overview

```mermaid
erDiagram
  "auth.users" ||--|| profiles : "id (1:1 cascade)"
  "auth.users" ||--|| learner_progress : "user_id (1:1 cascade)"
  "auth.users" ||--o{ review_cards : "user_id"
  "auth.users" ||--o{ review_logs : "user_id (append-only)"
  "auth.users" ||--o| community_moderators : "user_id"
  "auth.users" ||--o{ community_resources : "uploader_id"
  "auth.users" ||--o{ resource_bookmarks : "user_id"
  community_resources ||--o{ resource_bookmarks : "resource_id"
  community_resources ||--o{ resource_reports : "resource_id"
  "auth.users" ||--o{ resource_reports : "reporter_id"
```

---

## 3. Core Tables (`001`–`003`)

| Table | Primary Key | Key Columns & Constraints | Indexes |
| :--- | :--- | :--- | :--- |
| `public.profiles` | `id uuid` → `auth.users` | `display_name` (1–60 trimmed), `avatar_url` (companion key or `https://`, ≤ 500 chars), `preferred_level` (`Foundation`/`N5`/`N4`/`N3`), timestamps | PK |
| `public.learner_progress` | `user_id uuid` → `auth.users` | `progress_data jsonb` (`jsonb_typeof = 'object'`), `updated_at` | PK |
| `public.review_cards` | `id uuid` | `user_id`, `item_id` (1–120 trimmed), `review_data jsonb`, `UNIQUE (user_id, item_id)` | `idx_review_cards_user_id`, `idx_review_cards_user_updated` |
| `public.review_logs` | `id uuid` | `user_id`, `item_id` (1–120 trimmed), `rating` (`1..4`), `reviewed_at` (append-only) | `idx_review_logs_user_reviewed`, `idx_review_logs_user_item_reviewed` |

### Core Functions, Triggers & RPCs (`002`)
- `public.set_updated_at()` (`INVOKER`, `search_path = public`) — updates `updated_at` on `profiles`, `learner_progress`, `review_cards`.
- `public.handle_new_user()` (`SECURITY DEFINER`, `search_path = public`) — trigger `on_auth_user_created` creates a `profiles` row safely clamping `display_name` and validating `avatar_url`.
- `public.record_review_attempt(p_item_id, p_rating, p_review_data)` (`SECURITY INVOKER`) — atomically upserts `review_cards` and appends to `review_logs` using `auth.uid()` (never accepts client `user_id`). Returns log UUID.
- `public.reset_learner_progress(p_fresh_progress)` (`SECURITY INVOKER`) — atomically deletes `review_cards` for `auth.uid()` and upserts `learner_progress`. *(Does not delete `review_logs`; see Migration `007` proposal in [`SECURITY.md`](./SECURITY.md).)*

---

## 4. Community Library Tables (`004`–`006`)

| Table | Purpose | Key Constraints / Triggers |
| :--- | :--- | :--- |
| `public.community_moderators` | Authorized reviewers (`moderator` / `admin`) | `user_id` PK → `auth.users`, `role` check, `granted_by` |
| `public.community_resources` | Submitted files & `https://` links | `status` (`pending`/`approved`/`rejected`/`removed`), `file_size_bytes <= 15728640`, no `..` in `storage_path`, `bookmarks_count`, `downloads_count`, `editor_featured`; composite + GIN `tags` + GIN FTS indexes |
| `public.resource_bookmarks` | DB-persisted bookmarks for UUID resources | `UNIQUE (user_id, resource_id)`; `AFTER INSERT/DELETE` trigger `sync_resource_bookmark_count` maintains `bookmarks_count` |
| `public.resource_reports` | Copyright/quality/broken-link reports | `reason` check (`copyright`, `inappropriate`, `broken_link`, `inaccurate_japanese`, `spam`, `other`), `status` (`open`/`reviewed`/`dismissed`/`actioned`) |

*Note:* Curated external references use string IDs (not UUIDs) and cannot be stored in `resource_bookmarks`. See [`COMMUNITY_LIBRARY.md`](./COMMUNITY_LIBRARY.md) and the unapplied proposal in [`SECURITY.md`](./SECURITY.md).

---

## 5. Intended Row Level Security (RLS) Policy Matrix

| Table | `anon` | `authenticated` SELECT | `authenticated` INSERT | `authenticated` UPDATE | `authenticated` DELETE |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `profiles` | Denied | `auth.uid() = id` | `auth.uid() = id` | `auth.uid() = id` | `auth.uid() = id` |
| `learner_progress` | Denied | `auth.uid() = user_id` | `auth.uid() = user_id` | `auth.uid() = user_id` | `auth.uid() = user_id` |
| `review_cards` | Denied | `auth.uid() = user_id` | `auth.uid() = user_id` | `auth.uid() = user_id` | `auth.uid() = user_id` |
| `review_logs` | Denied | `auth.uid() = user_id` | `auth.uid() = user_id` | Denied (append-only) | `auth.uid() = user_id` |
| `community_resources` | `SELECT` where `status = 'approved'` | Approved, own, or moderator | `uploader_id = auth.uid()`, forced `status = 'pending'` | Owner (resets `pending` on key fields) or moderator | Owner or moderator |
| `resource_bookmarks` | Denied | Own (`auth.uid() = user_id`) | Own | Denied | Own |
| `resource_reports` | Denied | Own or moderator | `reporter_id = auth.uid()`, `status = 'open'` | Moderator only | Moderator only |
| `community_moderators` | Denied | Self / moderator check | Admin/SQL Editor only | Admin/SQL Editor only | Admin/SQL Editor only |

---

## 6. Private Storage Bucket (`community-resources`)

Confirmed via hosted `pg_policies` inspection (do **not** replace unnecessarily):

- **Visibility:** Private (`public = false`), **15 MB** limit (`file_size_limit = 15728640`).
- **MIME allowlist:** `application/pdf`, `text/csv`, `text/plain`, `text/markdown`, `application/json`, `application/zip`, `application/x-zip-compressed`, `application/octet-stream`.
- **`INSERT` policy (`community_storage_insert_own_folder`):** `authenticated` only, `bucket_id = 'community-resources'`, first-folder ownership `(storage.foldername(name))[1] = auth.uid()::text`, blocks `..` traversal substring, and enforces case-insensitive 7-extension allowlist via `lower(split_part(regexp_replace(name, '/+$', ''), '.', -1))` in `('pdf', 'csv', 'txt', 'md', 'json', 'zip', 'apkg')`.
- **`SELECT` policy:** Folder owner, verified moderator (`is_community_moderator(auth.uid())`), or linked `community_resources` row with `status = 'approved'`. Pending/rejected files remain private.
- **`DELETE` policy:** Folder owner or verified moderator.

---

## 7. Granting the First Moderator

After signing up with your admin account, copy its UUID from **Supabase Dashboard → Authentication → Users** and run in the SQL Editor:

```sql
insert into public.community_moderators (user_id, role)
values ('00000000-0000-0000-0000-000000000000', 'admin')
on conflict (user_id) do update set role = 'admin';
```

---

## 8. Verification Tooling (`supabase/verification/`)

- **Preflight (read-only):** [`supabase/verification/00_preflight_read_only.sql`](../supabase/verification/00_preflight_read_only.sql)
- **Postflight (read-only):** [`supabase/verification/01_postflight_read_only.sql`](../supabase/verification/01_postflight_read_only.sql) — **pending live PASS confirmation** (including hosted `is_community_moderator` definition).
- **Manual Live RLS Matrix:** [`supabase/verification/02_live_rls_test_matrix.md`](../supabase/verification/02_live_rls_test_matrix.md) — **all rows pending execution** across Anonymous, User A, User B, and Moderator sessions.
