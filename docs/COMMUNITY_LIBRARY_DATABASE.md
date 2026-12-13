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
- **Private Storage Bucket (`community-resources`, `public = false`):**
  - Upload (`INSERT`) requires authenticated user uploading strictly inside `${auth.uid()}/...` with zero `..` traversal.
  - Read (`SELECT` / signed URL generation) succeeds **only** if:
    1. Caller owns the folder (`(storage.foldername(name))[1] = auth.uid()::text`), OR
    2. Caller is a verified moderator (`public.is_community_moderator(auth.uid())`), OR
    3. A linked row in `public.community_resources` exists with `storage_path = name AND status = 'approved'`.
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
