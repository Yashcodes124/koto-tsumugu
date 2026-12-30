# KOTO — Live Supabase RLS & Storage Test Matrix

Use this checklist **after** executing migrations `004`, `005`, and `006` (on top of `001`–`003`) and running `01_postflight_read_only.sql`.

**Roles Required for Full Execution:**
- **Anonymous (`anon`)** — Signed-out browser or unauthenticated REST call using the public anon/publishable key.
- **User A (`authenticated`)** — Standard test learner account (non-moderator).
- **User B (`authenticated`)** — Second independent standard test learner account (non-moderator).
- **Moderator (`authenticated`)** — Account whose UUID exists in `public.community_moderators`.

> **Important:** Every row below starts as `Not yet executed`. Do **not** mark a row `PASS` until you actually perform the action against your live Supabase project and record the observed result.

---

## A. Core Learner Progress & Isolation (Migrations `001`–`003`)

| ID | Actor | Action | Expected | Actual |
| :--- | :--- | :--- | :--- | :--- |
| A1 | Anonymous | `SELECT` from `profiles`, `learner_progress`, `review_cards`, `review_logs` | Denied (`42501` / permission denied; `anon` revoked) | Not yet executed |
| A2 | User A | Complete a lesson and sync progress in KOTO | Row saved in `learner_progress` scoped to User A `auth.uid()` | Not yet executed |
| A3 | User B | Query `learner_progress`, `review_cards`, `review_logs` for User A's `user_id` | Returns `0` rows (RLS filters strictly to `auth.uid()`) | Not yet executed |
| A4 | User A | Call `record_review_attempt` RPC for own item | Card updated and `review_logs` row created atomically | Not yet executed |
| A5 | User A | Reload page after signing out and signing back in as User A | Cloud progress restored; no bleed from User B | Not yet executed |
| A6 | User A | Switch browser session directly to User B | Isolated cache key (`koto_adventure_progress_user_v1:<uid>`); zero cross-account leak | Not yet executed |

---

## B. Community Resource Visibility & Moderation Guard (Migrations `004`–`006`)

| ID | Actor | Action | Expected | Actual |
| :--- | :--- | :--- | :--- | :--- |
| B1 | Anonymous | `SELECT` approved rows from `community_resources` | Succeeds; returns **only** `status = 'approved'` rows | Not yet executed |
| B2 | Anonymous | `SELECT` pending / rejected / removed rows from `community_resources` | Returns `0` rows | Not yet executed |
| B3 | Anonymous | `INSERT` / `UPDATE` / `DELETE` on `community_resources` | Denied | Not yet executed |
| B4 | User A | Submit a new resource (file or HTTPS link) via KOTO Upload Modal | Row created with `status = 'pending'`, `editor_featured = false`, `uploader_id = User A` | Not yet executed |
| B5 | User A | Attempt direct REST `INSERT` with `status = 'approved'` or `editor_featured = true` | Rejected by RLS (`WITH CHECK`) / forced to `pending` by trigger | Not yet executed |
| B6 | User A | View **My Uploads** tab | Sees own pending resource with `Pending Review` badge | Not yet executed |
| B7 | User B | Browse Community Library (Recent / Popular / Featured) | User A's pending resource does **not** appear | Not yet executed |
| B8 | User A | Attempt direct REST `UPDATE` to set `status = 'approved'` or alter `bookmarks_count`/`downloads_count` | Rejected by `enforce_resource_moderation_guard` trigger | Not yet executed |
| B9 | User B | Attempt to `UPDATE` or `DELETE` User A's resource | Returns `0` affected rows / denied by RLS; KOTO `deleteOwnResource` reports failure honestly | Not yet executed |
| B10 | Moderator | Open **Moderation** tab and preview User A's pending resource | Sees pending resource and can generate signed URL to inspect file | Not yet executed |
| B11 | Moderator | Approve User A's resource via `moderate_community_resource` RPC | `status = 'approved'`, `approved_by = Moderator`, visible publicly to Anonymous & User B | Not yet executed |
| B12 | User A | Attempt to call `moderate_community_resource` RPC directly | Rejected with authorization error (`not a moderator`) | Not yet executed |
| B13 | Moderator | Reject a pending resource with **empty** rejection reason | Rejected with validation error requiring written reason | Not yet executed |
| B14 | Moderator | Reject a pending resource with valid written reason | `status = 'rejected'`; reason visible to User A; hidden from Anonymous & User B | Not yet executed |
| B15 | User A | Edit title, description, URL, or file of an **already-approved** resource | Trigger resets `status = 'pending'` automatically for re-review | Not yet executed |

---

## C. Private Storage Bucket (`community-resources`)

| ID | Actor | Action | Expected | Actual |
| :--- | :--- | :--- | :--- | :--- |
| C1 | Anonymous | Request direct public URL to any file in `community-resources` | Denied (bucket is `public = false`) | Not yet executed |
| C2 | User A | Upload valid `.pdf` (`<= 15 MB`) inside `${User A}/...` | Succeeds | Not yet executed |
| C3 | User A | Attempt upload into `${User B}/...` or path containing `..` | Denied by `community_storage_insert_own_folder` policy | Not yet executed |
| C4 | User A | Attempt upload exceeding `15 MB` (`15728640` bytes) | Denied by Storage bucket `file_size_limit` | Not yet executed |
| C5 | User B | Attempt to create signed URL for User A's **pending** file | Denied by `community_storage_select_approved_owner_or_mod` | Not yet executed |
| C6 | Moderator | Create signed URL for User A's **pending** file | Succeeds (short expiry, `300s`) | Not yet executed |
| C7 | Anonymous / User B | Create signed URL for User A's **approved** file | Succeeds (short expiry, `300s`) | Not yet executed |
| C8 | User B | Attempt to delete User A's Storage object | Denied by `community_storage_delete_own_or_mod` | Not yet executed |
| C9 | Direct API | Upload `.html` / `.svg` / `.js` / no-extension / `sheet.pdf.html` disguised with `application/octet-stream` MIME | Denied by hosted `community_storage_insert_own_folder` extension allowlist (verify live rejection) | Not yet executed |
| C10 | User A | Upload valid uppercase `.PDF` or `.apkg` inside `${User A}/...`; also test edge case `${User A}/.pdf` | Uppercase `.PDF`/`.apkg` succeed; note `${User A}/.pdf` is blocked client-side and currently permitted by hosted `split_part` expression | Not yet executed |

---

## D. Bookmarks & Reports

| ID | Actor | Action | Expected | Actual |
| :--- | :--- | :--- | :--- | :--- |
| D1 | Anonymous | `SELECT` or `INSERT` on `resource_bookmarks` or `resource_reports` | Denied (`anon` revoked) | Not yet executed |
| D2 | User B | Bookmark User A's **approved** resource | Succeeds; `bookmarks_count` increments by `+1` via trigger; persists across page reload | Not yet executed |
| D3 | User B | Attempt to bookmark User A's **pending** resource directly via REST | Denied by `resource_bookmarks_insert_own_approved` | Not yet executed |
| D4 | User A | Query User B's rows in `resource_bookmarks` | Returns `0` rows | Not yet executed |
| D5 | User B | Submit report on User A's approved resource (`>= 10` chars) | Succeeds; appears in Moderator's Open Reports queue and User B's own view | Not yet executed |
| D6 | User A | Query `resource_reports` filed by User B | Returns `0` rows | Not yet executed |
| D7 | User B | Attempt direct `UPDATE` to resolve own report or call `resolve_resource_report` | Denied (moderator-only) | Not yet executed |
| D8 | Moderator | Resolve report via `resolve_resource_report` RPC with note | Status updated (`reviewed` / `dismissed` / `actioned`); `reviewed_by` recorded | Not yet executed |
| D9 | User B | Attempt direct `DELETE` on own `resource_reports` row or User A's `resource_bookmarks` row | Denied (`resource_reports` has no `DELETE` grant/policy; `resource_bookmarks` DELETE scoped to `auth.uid()`) | Not yet executed |

---

## E. Moderator Table & Function Surface Checks

| ID | Actor | Action | Expected | Actual |
| :--- | :--- | :--- | :--- | :--- |
| E1 | User A | Query `community_moderators` for other users' UUIDs | Returns `0` rows (self-only unless already a moderator) | Not yet executed |
| E2 | Moderator | Query `community_moderators` | Succeeds; confirms team visibility and unlocks Moderation tab | Not yet executed |
| E3 | Anonymous / User A | Call `is_community_moderator('<moderator-uuid>')` | Returns `false` if hosted `005` includes self-only check (`p_uid = auth.uid()`); confirm live | Not yet executed |
| E4 | Anonymous | Call `increment_resource_download('<approved-uuid>')` vs `('<pending-uuid>')` | Increments approved only (pending unchanged). Known non-blocking note: unauthenticated and un-rate-limited | Not yet executed |
| E5 | User A | Attempt direct REST `UPDATE` changing `storage_path` on own resource to `<USER_B_UUID>/file.pdf` | Resets `status = 'pending'`; **note:** `005` `UPDATE` trigger does not yet re-check `uploader_id/` prefix (proposal documented) | Not yet executed |
