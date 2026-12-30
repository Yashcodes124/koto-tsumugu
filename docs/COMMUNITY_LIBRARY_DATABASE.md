# KOTO Community Library — Raw PostgreSQL SQL Database & Storage Guide

All Community Library tables, indexes, triggers, PostgreSQL RPC functions, Row Level Security (RLS) policies, and Supabase Storage rules are authored in **100% raw PostgreSQL SQL** (ZERO ORMs).

---

## 1. Migration Execution Order

Run these migrations in your Supabase Dashboard **SQL Editor** after migrations `001`, `002`, and `003`:

1. `supabase/migrations/004_community_library_schema.sql`
2. `supabase/migrations/005_community_library_functions.sql`
3. `supabase/migrations/006_community_library_rls_and_storage.sql`

---

## 2. Tables Overview

### `public.community_moderators`
- `user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
- `role TEXT CHECK (role IN ('moderator', 'admin'))`
- `granted_by UUID REFERENCES auth.users(id)`
- `created_at TIMESTAMPTZ`

### `public.community_resources`
- Core metadata: `id`, `uploader_id`, `uploader_name`, `title`, `description`, `category`, `level`, `resource_type`, `language`, `tags TEXT[]`.
- Payload & rights: `external_url` (`https://` check), `storage_path` (no `..` check), `file_name`, `mime_type`, `file_size_bytes` (`<= 15728640`), `source_attribution`, `license_declaration`.
- Moderation & metrics: `status` (`pending` | `approved` | `rejected` | `removed`), `rejection_reason`, `editor_featured`, `approved_by`, `approved_at`, `bookmarks_count`, `downloads_count`.
- Indexes: composite discovery indexes on `(status, created_at desc)`, `(status, category, level, resource_type)`, `(status, bookmarks_count desc, downloads_count desc)`, partial featured index, uploader index, `storage_path` index, GIN `tags` index, and GIN full-text `to_tsvector('english', title || ' ' || description)` index.

### `public.resource_bookmarks`
- `id UUID PRIMARY KEY`, `user_id UUID`, `resource_id UUID`, `created_at TIMESTAMPTZ`
- `UNIQUE (user_id, resource_id)` prevents duplicate saves.
- `AFTER INSERT OR DELETE` trigger (`sync_resource_bookmark_count`) maintains `community_resources.bookmarks_count` server-side.

### `public.resource_reports`
- `id UUID PRIMARY KEY`, `resource_id UUID`, `reporter_id UUID`, `reason` (`copyright`, `inappropriate`, `broken_link`, `inaccurate_japanese`, `spam`, `other`), `details`, `status` (`open`, `reviewed`, `dismissed`, `actioned`), `reviewed_by`, `resolution_note`.

---

## 3. Security & RLS Guarantees

- **Least-Privilege Grants:** `anon` has `SELECT` privilege **only** on `public.community_resources` (restricted by RLS to `status = 'approved'`). `anon` has zero table access to `resource_bookmarks`, `resource_reports`, or `community_moderators`.
- **Server-Side Moderation Guard (`enforce_resource_moderation_guard`):**
  - Forces `uploader_id = auth.uid()` and `status = 'pending'` on `INSERT`.
  - Prevents non-moderators from modifying `status`, `editor_featured`, `approved_by`, `approved_at`, `rejection_reason`, `bookmarks_count`, or `downloads_count`.
  - Automatically resets `status = 'pending'` if an uploader edits title/description/file/URL after approval.
- **Private Storage Bucket (`community-resources`, `public = false`, `file_size_limit = 15728640`):**
  - Upload (`INSERT`, hosted `community_storage_insert_own_folder` verified via `pg_policies`): requires `authenticated`, `bucket_id = 'community-resources'`, first-folder ownership via `auth.uid()`, `..` traversal substring rejection, matching bucket MIME types (`application/pdf`, `text/csv`, `text/plain`, `text/markdown`, `application/json`, `application/zip`, `application/x-zip-compressed`, `application/octet-stream`), and case-insensitive extension allowlist `lower(split_part(regexp_replace(name, '/+$', ''), '.', -1))` in `('pdf', 'csv', 'txt', 'md', 'json', 'zip', 'apkg')`. (Original local file `supabase/migrations/006_community_library_rls_and_storage.sql` is preserved unchanged without the extension check; see Section 5 below.)
  - Read (`SELECT` / signed URL generation) succeeds **only** if:
    1. Caller owns the folder (`(storage.foldername(name))[1] = auth.uid()::text`), OR
    2. Caller is a verified moderator (`public.is_community_moderator(auth.uid())`), OR
    3. A linked row in `public.community_resources` exists with `storage_path = name AND status = 'approved'`.
  - Delete (`DELETE`) succeeds **only** for folder owners or verified moderators.
  - Result: Pending or rejected uploaded files cannot be accessed publicly.

---

## 4. Granting Your First Moderator Account

After signing up with your admin email in KOTO, copy your user UUID from **Supabase Dashboard → Authentication → Users** and run in the SQL Editor:

```sql
insert into public.community_moderators (user_id, role)
values ('00000000-0000-0000-0000-000000000000', 'admin')
on conflict (user_id) do update set role = 'admin';
```

Reload KOTO while signed in as that account to unlock the **Moderation** tab inside Community Library.

---

## 5. Verification Tooling & Read-Only Audit Notes (Phase 7–8)

Migrations `001`–`004` and `006` remain **unchanged** on disk. Migration `005` (`supabase/migrations/005_community_library_functions.sql`) was updated locally so `public.is_community_moderator(p_uid uuid)` enforces self-only checks (`auth.uid() is not null and p_uid is not null and p_uid = auth.uid()`). Migration `007` and `docs/COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md` remain **unapplied**.

### Verification Scripts
- **Preflight (read-only):** [`supabase/verification/00_preflight_read_only.sql`](../supabase/verification/00_preflight_read_only.sql)
- **Postflight (read-only):** [`supabase/verification/01_postflight_read_only.sql`](../supabase/verification/01_postflight_read_only.sql)
- **Manual Live RLS Matrix:** [`supabase/verification/02_live_rls_test_matrix.md`](../supabase/verification/02_live_rls_test_matrix.md)

### Documented Review Observations
1. **Storage file extension validation (`006` vs. confirmed hosted `pg_policies` drift):**
   - **Hosted state (verified via `pg_policies`, do NOT replace unnecessarily):** The live `community_storage_insert_own_folder` policy enforces `authenticated`, `bucket_id = 'community-resources'`, first-folder ownership via `auth.uid()`, `..` traversal check, and the case-insensitive 7-extension allowlist (`pdf`, `csv`, `txt`, `md`, `json`, `zip`, `apkg`) via `lower(split_part(regexp_replace(name, '/+$', ''), '.', -1))`.
   - **Comparison with client validation:** Exact 7-extension match with `ALLOWED_RESOURCE_EXTENSIONS` (`src/utils/communityValidation.ts`), `accept` (`src/components/library/ResourceUploadModal.tsx`), and `acceptHint` (`src/data/communityResources.ts`). Blocks missing extensions, trailing dots, folder-extension tricks (`a.pdf/b`), double extensions (`sheet.pdf.html`), and disallowed extensions disguised as `application/octet-stream`.
   - **Minor edge case:** `split_part('uid/.pdf', '.', -1)` evaluates to `'pdf'` (allowed server-side), whereas client `getFileExtension('.pdf')` rejects dotfile-only names. Impact is very low because uploads still require allowed MIME types and human moderation approval.
   - **Local migration history preserved:** `supabase/migrations/006_community_library_rls_and_storage.sql` is intentionally **not** rewritten. For reproducible fresh-environment provisioning only (proposal — **not executed**), a future migration (e.g., `008_storage_extension_allowlist.sql`) can capture either the verified hosted policy or the stricter dotfile-rejecting regex `lower(coalesce(substring(name from '[^/]\.([^./]+)$'), '')) in ('pdf','csv','txt','md','json','zip','apkg')`. See [`docs/PHASE_8_SECURITY_REMEDIATION_PROPOSAL.md`](./PHASE_8_SECURITY_REMEDIATION_PROPOSAL.md) §2.2.
   - **Residual limitation:** PostgreSQL RLS checks filename metadata only, not binary file magic bytes. Keep private bucket + signed URLs + human moderation approval mandatory.
2. **Moderator check RPC visibility (`005` — Updated locally; live verification pending):** `public.is_community_moderator(p_uid uuid)` now requires `auth.uid() is not null and p_uid is not null and p_uid = auth.uid()` and checks `m.user_id = auth.uid()` inside `EXISTS`. Signature, `SECURITY DEFINER`, fixed `search_path = public`, and `EXECUTE` grants (`anon, authenticated`) are preserved for compatibility with Migration `006` policies.
3. **`enforce_resource_moderation_guard()` `UPDATE` `storage_path` prefix check (`005` — Proposal only):** On `INSERT`, `005` enforces `left(new.storage_path, char_length(new.uploader_id::text) + 1) = new.uploader_id::text || '/'`. On `UPDATE`, it resets `status = 'pending'` when `storage_path` changes but does not re-check the `uploader_id/` prefix. Add that check in a future approved migration to prevent a direct API caller from linking an edited resource row to another user's pending Storage path (exploitable only if a moderator approved it without checking the path).
4. **Download counter abuse (`005`):** `increment_resource_download(p_resource_id uuid)` checks `status = 'approved'` but is granted to `anon, authenticated` without rate limiting or deduplication (low-severity counter inflation affecting `Popular` sort).
5. **Unused full-text GIN index (`004`):** `idx_community_resources_search_gin` is not currently used by the client's PostgREST `ILIKE` filter (tracked in `docs/COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md`).
6. **`resource_reports` `INSERT` hygiene (`006`):** `resource_reports_insert_authenticated` enforces `reporter_id = auth.uid()` and `status = 'open'`, but does not enforce `reviewed_by is null and resolution_note is null`. Low-severity; moderators overwrite both via `resolve_resource_report` when resolving.
7. **Owner delete vs. Storage object (`006`):** Direct API callers deleting a Storage object without deleting its DB row could leave a dangling `storage_path`. Inside KOTO, `deleteOwnResource` verifies row deletion via `.select('id')` first and explicitly reports any follow-up Storage cleanup failure.
