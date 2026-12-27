# KOTO Community Resource Library

The **KOTO Community Library** (`みんなの日本語図書館`) is a moderated, learner-powered repository where Japanese learners discover, bookmark, and share educational materials alongside KOTO's structured Foundation–JLPT N3 curriculum.

---

## 1. Supported Categories (10)

| Category Key | Display Name | Focus |
| :--- | :--- | :--- |
| `kana_guides` | Kana Guides | Hiragana & Katakana charts, mnemonics, tracing sheets |
| `kanji_worksheets` | Kanji Worksheets | Radical guides, genkōyōshi sheets, compound banks |
| `grammar_notes` | Grammar Notes | Particle guides, verb conjugation tables, nuance summaries |
| `vocabulary_lists` | Vocabulary Lists | Downloadable CSV wordbanks, themed glossaries |
| `jlpt_n5` | JLPT N5 Materials | Beginner study plans, checklists, practice notes |
| `jlpt_n4` | JLPT N4 Materials | Lower-intermediate reading sets and grammar sheets |
| `jlpt_n3` | JLPT N3 Materials | Intermediate comprehension guides and Kanji sheets |
| `youtube_lessons` | YouTube Lessons | Curated educational YouTube Japanese videos |
| `listening_resources` | Listening Resources | Podcasts, slow-Japanese transcripts, audio practice |
| `study_templates` | Study Templates | Daily planners, Anki templates, immersion logs |

---

## 2. Supported Resource Formats & Safety Limits

- **File Uploads (Private Supabase Storage `community-resources` bucket):**
  - Formats: PDF guides, Study Notes (`.md`, `.txt`, `.pdf`), Printable Worksheets (`.pdf`, `.zip`), Vocabulary Lists (`.csv`, `.json`), Flashcard Decks (`.apkg`, `.zip`).
  - Maximum size: **15 MB** enforced both client-side (`src/utils/communityValidation.ts`) and server-side in Storage bucket config (`file_size_limit = 15728640`).
  - Blocked extensions: `.html`, `.htm`, `.svg`, `.js`, `.exe`, `.php`, `.sh`, `.bat`, `.msi`, `.ps1`.
- **External Links:**
  - Strictly requires `https://` URLs.
  - Blocks `javascript:`, `data:`, `file:`, `localhost`, loopback, and private RFC1918 IP ranges.
  - `youtube_link` submissions are restricted to `youtube.com` / `youtu.be`.

---

## 3. Moderation, Copyright & Visibility Model

**Important Transparency Statement:** KOTO does **not** claim automated moderation or automated copyright verification. Every submission undergoes explicit human review:

1. **Pending by Default:** Every new upload is forced into `status = 'pending'` (both by client code and by PostgreSQL `BEFORE INSERT` trigger + RLS policy). Pending uploads are **never** publicly visible and their files are stored in a **private** Storage bucket (`public = false`).
2. **Moderator Review (`ModerationQueuePanel`):** Authorized rows in `public.community_moderators` can inspect pending files via signed URLs and transition resources to:
   - `approved` (with optional `editor_featured = true` badge)
   - `rejected` (requires a clear written `rejection_reason` visible to the uploader)
   - `removed` (takedown with written reason)
3. **Copyright & Policy Reporting:** Authenticated learners can file reports (`copyright`, `inaccurate_japanese`, `broken_link`, `inappropriate`, `spam`, `other`) on any approved resource. Reports enter `public.resource_reports` for moderator action.
4. **Re-review on Edit:** If an uploader edits the title, description, URL, or file path of an approved resource, PostgreSQL automatically resets `status = 'pending'` so unreviewed changes cannot bypass moderation.

---

## 4. Guest vs. Authenticated Access

| Action | Guest Learner | Authenticated Learner | Moderator |
| :--- | :---: | :---: | :---: |
| Browse & search approved public resources | Yes | Yes | Yes |
| Open/download approved resources | Yes | Yes | Yes |
| Upload files or links | Sign-in prompt | Yes (`pending`) | Yes (`pending`) |
| Bookmark / Save resources (DB persisted) | Sign-in prompt | Yes | Yes |
| View own pending/rejected uploads & delete own | No | Yes | Yes |
| Report resource / copyright complaint | Sign-in prompt | Yes | Yes |
| Access Moderation Queue & approve/reject/remove | No | No | Yes |

---

## 5. Curated External References vs. Live Community Uploads

- **10 Verified Curated External References (`src/data/learningResources.ts`):** Bundled as optional supplementary links (`Free`, `Freemium`, `Open-license`) with explicit provider attribution, license summary, account requirement, `lastVerifiedAt`, and verification status (e.g., `maintenance_at_check` for the JLPT portal during the 2026-12-27 check). Suggested JLPT tags are approximate editorial recommendations, not official provider-issued equivalencies. Filtering in `CommunityLibraryView.tsx` reuses `filterLearningResources()` directly.
- **No Fabricated Metrics:** Curated references strictly carry `bookmarksCount: 0` and `downloadsCount: 0` and never display synthetic popularity numbers.
- **Session-Only Pins:** Because `public.resource_bookmarks.resource_id` is a `uuid` foreign key referencing `public.community_resources(id)`, curated external references (string IDs) **cannot** be persisted in `resource_bookmarks`. The UI clearly distinguishes **DB-persisted bookmarks** (live community uploads) from **session-only pins** (curated references held in React state; cleared on view unmount or reload). See [`docs/COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md`](./COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md) for the unapplied SQL proposal.
- **Current Search & Pagination:** `listApprovedResources` supports sanitized PostgREST `ILIKE` substring matching on `title`/`description` and `offset`/`limit` range pagination (`DEFAULT_COMMUNITY_PAGE_SIZE = 50`). It does **not** currently invoke the expression GIN index `idx_community_resources_search_gin`; full-text search RPC requires the separate proposal.

---

## 6. Production Readiness Notice

The Community Library frontend, validation logic, unit tests, and raw PostgreSQL SQL migrations (`004`–`006`) are implemented and verified locally. **Live production readiness requires:**
1. Executing `004_community_library_schema.sql`, `005_community_library_functions.sql`, and `006_community_library_rls_and_storage.sql` in your Supabase SQL Editor.
2. Adding at least one moderator UUID into `public.community_moderators`.
3. End-to-end verification in your live Supabase project of file upload, private pending storage isolation, moderator approval, signed public download, bookmarking, and reporting across two real accounts.
