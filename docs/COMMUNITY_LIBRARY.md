# Community Library

The **KOTO Community Library** (`みんなの日本語図書館`) combines **10 verified curated external references** with a **moderated, learner-powered repository** backed by private Supabase Storage and Row Level Security.

![KOTO Community Library desktop screenshot](./assets/community-library-desktop.png)

*Local Chromium capture showing `0 live uploads · 10 curated references` — KOTO never displays fabricated uploads, ratings, or download counts.*

---

## 1. Categories (10)

`kana_guides` · `kanji_worksheets` · `grammar_notes` · `vocabulary_lists` · `jlpt_n5` · `jlpt_n4` · `jlpt_n3` · `youtube_lessons` · `listening_resources` · `study_templates`

---

## 2. Supported Upload Formats & Safety Limits

| Rule | Client Validation (`src/utils/communityValidation.ts`) | Hosted Supabase Storage (`pg_policies`) |
| :--- | :--- | :--- |
| **Allowed extensions** | `.pdf`, `.csv`, `.txt`, `.md`, `.json`, `.zip`, `.apkg` (case-insensitive) | `pdf`, `csv`, `txt`, `md`, `json`, `zip`, `apkg` via `lower(split_part(regexp_replace(name, '/+$', ''), '.', -1))` |
| **Blocked extensions** | `.html`, `.htm`, `.svg`, `.js`, `.mjs`, `.cjs`, `.ts`, `.exe`, `.dll`, `.bat`, `.cmd`, `.sh`, `.php`, `.ps1`, `.msi` | Rejected by allowlist |
| **Allowed MIME types** | `application/pdf`, `text/csv`, `text/plain`, `text/markdown`, `application/json`, `application/zip`, `application/x-zip-compressed`, `application/octet-stream`, `''` (empty for `.apkg`/`.md`) | Same 8 non-empty MIME types on bucket config |
| **Max file size** | **15 MB** (`15 * 1024 * 1024` bytes) | `file_size_limit = 15728640` |
| **Bucket privacy** | Signed URLs only | Private (`public = false`) |
| **Path safety** | First folder matches `auth.uid()` | First-folder ownership + blocks `..` substring |
| **External URLs** | Strict `https://` only; blocks `javascript:`, `data:`, `file:`, `localhost`, loopback, RFC1918 private IPs; `youtube_link` limited to `youtube.com` / `youtu.be` | `https://` check constraint |

*Minor known edge case:* hosted `split_part` allows dotfile-only names like `<uid>/.pdf` (client `getFileExtension()` rejects them). SQL RLS cannot inspect binary magic bytes — human moderation approval stays mandatory.

---

## 3. Moderation, Reporting & Access Matrix

KOTO does **not** claim automated moderation or automated copyright verification. Every new submission is forced into `status = 'pending'` by both client code and PostgreSQL triggers until a verified moderator acts in `ModerationQueuePanel`:

| Action | Guest | Authenticated Learner | Moderator |
| :--- | :---: | :---: | :---: |
| Browse & open approved resources | Yes | Yes | Yes |
| Upload files or links | Sign-in prompt | Yes (`pending`) | Yes (`pending`) |
| Bookmark live UUID uploads (DB-persisted) | Sign-in prompt | Yes | Yes |
| Pin curated external references (**session-only**) | Session state | Session state | Session state |
| View/delete own pending or rejected uploads | No | Yes | Yes |
| Report resource (`copyright`, `inaccurate_japanese`, `broken_link`, `inappropriate`, `spam`, `other`) | Sign-in prompt | Yes | Yes |
| Approve / reject (with reason) / remove / resolve reports | No | No | Yes |

- **Honest bookmark distinction:** `public.resource_bookmarks.resource_id` is a `uuid` FK referencing `community_resources(id)`, so curated external links (string IDs) can only be pinned in session React state. Persistent curated bookmarks require the unapplied proposal in [`SECURITY.md`](./SECURITY.md#6-community-library-fts-rpc--persistent-curated-bookmarks-proposal).
- **Current search:** Uses sanitized PostgREST `ILIKE` substring matching (`title`/`description`) with `50`-row range pagination.

---

## 4. Curated External Resource Catalog (10 Sources)

All URLs are optional supplementary links (`target="_blank" rel="noopener noreferrer"`, zero learner data passed). Last checked via live HTTP request on **`2026-12-27`**. Suggested JLPT tags are approximate editorial recommendations, not official provider equivalencies.

| Title | Provider | URL | Access | Account? | Approx. Level | Check (`2026-12-27`) |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| IRODORI: Japanese for Life in Japan | The Japan Foundation | `https://www.irodori.jpf.go.jp/en/` | Free | No | Foundation, N5, N4 | HTTP 200 |
| JF Japanese e-Learning Minato | The Japan Foundation | `https://minato-jf.jp/` | Free | Yes | Foundation, N5, N4 | HTTP 200 |
| Tofugu — Learn Japanese Guides | Tofugu | `https://www.tofugu.com/japanese/` | Free | No | Foundation, N5, N4 | HTTP 200 |
| NHK News Web Easy | NHK | `https://news.web.nhk/news/easy/` | Free | No | N4, N3 | HTTP 200 |
| NHK World — Easy Japanese | NHK World-Japan | `https://www3.nhk.or.jp/nhkworld/lesson/en/` | Free | No | Foundation, N5 | HTTP 200 |
| Satori Reader | Satori Reader | `https://www.satorireader.com/` | Freemium | Yes | N4, N3, N2 | HTTP 200 (limited free tier) |
| JapanesePod101 | Innovative Language | `https://www.japanesepod101.com/` | Freemium | Yes | Foundation, N5–N3 | HTTP 200 (starter free tier) |
| KanjiVG Open Stroke-Order Archive | KanjiVG (Ulrich Apel) | `https://kanjivg.tagaini.net/` | Open-license (`CC BY-SA 3.0`) | No | General, N5–N3 | HTTP 200 |
| Jisho.org Japanese Dictionary | Jisho.org | `https://jisho.org/` | Free | No | General, N5–N1 | HTTP 200 |
| Official JLPT Sample Questions | Japan Foundation & JEES | `https://www.jlpt.jp/e/samples/forlearners.html` | Free | No | N5–N1 | `maintenance_at_check` |

---

## 5. Production Readiness Gates (Pending)

Live community uploads are **not yet declared production-ready**. Migrations `004`–`006` and the hosted Storage 7-extension `INSERT` policy are applied; remaining gates:
1. Confirm `supabase/verification/01_postflight_read_only.sql` returns `PASS` (including hosted `is_community_moderator` body).
2. Review unapplied baseline ACL remediation in [`SECURITY.md`](./SECURITY.md).
3. Confirm at least one moderator UUID exists in `public.community_moderators`.
4. Complete and record every row in `supabase/verification/02_live_rls_test_matrix.md`.
