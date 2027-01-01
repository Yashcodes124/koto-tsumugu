# KOTO Documentation Hub

This directory is the canonical technical and product documentation for **KOTO — Japanese Adventure Learning**. Every metric, schema definition, status label, and screenshot reflects the verified repository state.

---

## Recommended Reading Order

| # | Guide | Who It Is For | What It Covers |
| :---: | :--- | :--- | :--- |
| 1 | **[Architecture](./ARCHITECTURE.md)** | Engineers | App shell, folder structure, lazy loading, pure logic engines, auth/sync/migration flows, test suite |
| 2 | **[Curriculum](./CURRICULUM.md)** | Educators & Contributors | Verified live counts (`src/data/`), 36-lesson path, KanjiVG (`56/235`), orthography & scope honesty |
| 3 | **[Design System](./DESIGN_SYSTEM.md)** | Designers & Frontend | Tailwind v4 `@theme` tokens (`src/index.css`), typography, tactile buttons, accessibility, WebP art gallery |
| 4 | **[Authentication](./AUTHENTICATION.md)** | Engineers & Operators | PKCE email/password, Google OAuth, redirect safety, 5 email templates, Supabase & Google setup, SMTP |
| 5 | **[Database](./DATABASE.md)** | Backend / DBA | Raw PostgreSQL `001`–`006` schema, ER diagram, triggers, RPCs, RLS policies, private Storage & verification scripts |
| 6 | **[Community Library](./COMMUNITY_LIBRARY.md)** | Product & Moderators | Categories, upload rules, moderation/reporting workflow, session-pin vs DB-bookmark, 10 curated sources |
| 7 | **[Security & Proposals](./SECURITY.md)** | Security Reviewers | Threat boundaries, verified hosted Storage state, known limits, **unapplied** SQL remediation proposals |
| 8 | **[Deployment](./DEPLOYMENT.md)** | Release / DevOps | Cloudflare Pages vs Cloud Run, env vars, SPA fallback, HTTPS, pre-launch checklist & rollback |

---

## Status Labels Used Across Docs

To avoid conflating local code, applied database changes, and unapplied proposals, every guide uses five consistent labels:

- **Implemented locally** — Present in repository source code (`src/`, `supabase/templates/`) and covered by automated checks where noted.
- **Applied on hosted DB** — Executed against the hosted Supabase project.
- **Verified read-only** — Confirmed directly against hosted catalog/policy output (e.g., `pg_policies`, `pg_default_acl`).
- **Unapplied proposal** — Documented SQL awaiting explicit review, backup, staging test, and owner approval. **Never execute automatically.**
- **Pending manual verification** — Requires live browser, inbox, OAuth console, or multi-account RLS testing before claiming production readiness.

---

## Consolidation Map (Legacy Phase Docs)

The previous 15 phase-fragmented Markdown files were removed and consolidated into this 8-guide set (plus real UI screenshots in `docs/assets/`):

| Previous File(s) | Now Located In |
| :--- | :--- |
| `ARCHITECTURE.md` | [`ARCHITECTURE.md`](./ARCHITECTURE.md) |
| `AUTH_AND_EMAIL_BRANDING.md` | [`AUTHENTICATION.md`](./AUTHENTICATION.md) |
| `COMMUNITY_LIBRARY.md`, `LEARNING_RESOURCES.md` | [`COMMUNITY_LIBRARY.md`](./COMMUNITY_LIBRARY.md) |
| `CURRICULUM.md`, `KANJI_CURRICULUM.md`, `LEARNING_RESOURCES.md` | [`CURRICULUM.md`](./CURRICULUM.md) |
| `DATABASE.md`, `COMMUNITY_LIBRARY_DATABASE.md`, `SUPABASE_SETUP.md` | [`DATABASE.md`](./DATABASE.md) |
| `DESIGN_SYSTEM.md` | [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) |
| `SUPABASE_SETUP.md` (deployment section) | [`DEPLOYMENT.md`](./DEPLOYMENT.md) |
| `PHASE_8A_BASELINE_PRIVILEGE_REMEDIATION_PROPOSAL.md`, `PHASE_8_SECURITY_REMEDIATION_PROPOSAL.md`, `MIGRATION_007_PROPOSAL.md`, `COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md` | [`SECURITY.md`](./SECURITY.md) |
| `PROGRESS_LOG.md` | Git history & root [`README.md`](../README.md) status matrix |

*Note: Existing code comments in `src/services/communityRepository.ts` and `supabase/verification/01_postflight_read_only.sql` still mention `COMMUNITY_SEARCH_AND_BOOKMARKS_PROPOSAL.md`; that unapplied proposal is now preserved verbatim in [`SECURITY.md`](./SECURITY.md#4-community-library-fts-rpc--persistent-curated-bookmarks-proposal).*
