<div align="center">

<img src="./public/images/koto_companion_mochi_1797011291594.webp" alt="Mochi, KOTO's Shiba companion" width="96" />

# KOTO — Japanese Adventure Learning

**Structured Japanese from your first Hiragana to JLPT N3 — paired with FSRS spaced repetition, interactive stroke tracing, Supabase cloud sync, and a moderated Community Library.**

![React](https://img.shields.io/badge/React-19.0-2563EB?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth_%26_PostgreSQL-3ECF8E?style=flat-square&logo=supabase&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-130_Passing_(13_files)-16A34A?style=flat-square)

[Quick Start](#quick-start) · [Documentation](./docs/README.md) · [Architecture](./docs/ARCHITECTURE.md) · [Database & Security](./docs/DATABASE.md) · [Status Matrix](#implementation--verification-status)

</div>

---

![KOTO desktop home dashboard](./docs/assets/home-desktop.png)

*Desktop Home dashboard rendered locally (`1440×900`): companion hero card, active quest banner, daily XP/streak tracker, regional track progression, and daily side quests.*

---

## Product Showcase

<table>
  <tr>
    <td width="50%">
      <img src="./docs/assets/journey-desktop.png" alt="KOTO Learning Journey world map" />
      <p align="center"><sub><b>Learning Journey</b> — 6 illustrated regions & 36 playable lessons (Foundation → N3)</sub></p>
    </td>
    <td width="50%">
      <img src="./docs/assets/kanji-desktop.png" alt="KOTO Kanji Learning Center" />
      <p align="center"><sub><b>Kanji Center</b> — 235 characters across 47 units (N5–N3), drills & level exams</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./docs/assets/practice-desktop.png" alt="KOTO Practice Studio Kana grid" />
      <p align="center"><sub><b>Practice Studio</b> — Kana charts, stroke tracing, vocabulary, grammar, reading & writing</sub></p>
    </td>
    <td width="50%">
      <img src="./docs/assets/community-library-desktop.png" alt="KOTO Community Library" />
      <p align="center"><sub><b>Community Library</b> — Moderated learner uploads & 10 curated external references</sub></p>
    </td>
  </tr>
</table>

<p align="center">
  <img src="./docs/assets/auth-modal-desktop.png" alt="KOTO Sign In modal with Google OAuth and email/password" width="54%" />
  &nbsp;&nbsp;&nbsp;
  <img src="./docs/assets/home-mobile.png" alt="KOTO mobile home view" width="22%" />
  <br />
  <sub><b>Left:</b> Cloud Sync modal with Google OAuth (PKCE) and email/password &nbsp;·&nbsp; <b>Right:</b> Mobile layout (<code>390×844</code>) with compact top bar & bottom navigation</sub>
</p>

---

## What Is Inside KOTO

All counts below are read directly from `src/data/` and `src/utils/` (see [Curriculum Reference](./docs/CURRICULUM.md)):

| Domain | Verified Content | Notes |
| :--- | :--- | :--- |
| **Adventure Path** | **36** playable lessons across **6** regions | Foundation (12), N5 (8), N4 (8), N3 (8) |
| **Kana Systems** | **104** Hiragana · **120** Katakana | Basic, dakuten/handakuten, yōon, foreign combos, 20 loanwords, drills & tracing |
| **Vocabulary** | **306** entries | Foundation (20), N5 (125), N4 (145), N3 (16) |
| **Grammar** | **81** patterns | Foundation (5), N5 (24), N4 (46), N3 (6) |
| **Kanji Center** | **235** characters across **47** units | N5 (105 / 21 units), N4 (100 / 20 units), N3 (30 / 6 units) |
| **Stroke Vectors** | **56 / 235** KanjiVG paths (`CC BY-SA 3.0`) | N5 (39), N4 (9), N3 (8); remaining **179** use honest *Guided Sequence* fallback |
| **Reading** | **37** passages (**111** questions) | Foundation (1), N5 (14), N4 (21), N3 (1) |
| **Listening** | **43** dialogues | Foundation (3), N5 (16), N4 (21), N3 (3) · Browser `ja-JP` Web Speech synthesis |
| **Speaking** | **21** roleplays · **12** pitch-accent words | Foundation (3), N5 (5), N4 (8), N3 (5) |
| **Writing** | **39** guided prompts | Foundation (1), N5 (12), N4 (24), N3 (2) · Substring form cues (not AI grading) |
| **Practice & Review** | **658** drills · **886** FSRS catalog items | Powered by `ts-fsrs` v6 (`Again / Hard / Good / Easy`) |
| **JLPT Mock Exams** | **3** timed assessments (N5, N4, N3) | 18 questions each (12 / 15 / 18 min) |
| **Community Library** | **10** categories · **10** curated references | Moderated private-bucket uploads (`.pdf .csv .txt .md .json .zip .apkg`, ≤ 15 MB) |

> **Scope honesty:** Official JLPT administrators (JEES & The Japan Foundation) do not publish exhaustive level-wise vocabulary, grammar, or Kanji lists. KOTO provides a structured core curriculum and practice suite — not an official or exhaustive JLPT inventory.

---

## System Architecture

```mermaid
flowchart LR
  subgraph Browser["Client SPA (React 19 · Vite 8 · Tailwind v4)"]
    UI["Views & Lazy-Loaded Studios\n(src/components/*)"]
    Core["Pure Engines & Bundled Data\n(ts-fsrs · progression · curriculum)"]
    Local["localStorage\nGuest & Per-User Isolated Caches"]
    SDK["@supabase/supabase-js\n(PKCE · Public Key Only)"]
    UI --> Core
    UI --> Local
    UI --> SDK
  end

  subgraph Supabase["Hosted Supabase Project"]
    Auth["Supabase Auth\nEmail/Password + Google OAuth*"]
    PG["PostgreSQL\nRaw SQL Migrations 001–006\nRLS + Triggers + RPCs"]
    Store["Private Storage Bucket\ncommunity-resources (15 MB)"]
  end

  SDK -->|"HTTPS + JWT"| Auth
  SDK -->|"PostgREST + RLS"| PG
  SDK -->|"Signed URLs"| Store
```

*\*Google OAuth client code is implemented locally; external Google Cloud Console & Supabase Dashboard setup is still pending.*

---

## Quick Start

### Prerequisites
- **[Bun](https://bun.sh/)** (`1.4.5` pinned in CI; lockfile is `bun.lock`)
- Optional: a **Supabase** project for cloud authentication, progress sync, and Community Library live uploads (KOTO runs fully offline as a Guest without Supabase configured).

### 1. Install & Run Locally

```bash
bun install --frozen-lockfile
cp .env.example .env
bun run dev
```

Open `http://localhost:3000`.

### 2. Configure Public Environment Variables

Only public browser credentials belong in `.env` (never secrets, `service_role` keys, database passwords, Google Client Secrets, or SMTP passwords):

| Variable | Required | Purpose |
| :--- | :---: | :--- |
| `VITE_SUPABASE_URL` | For cloud sync | Supabase project URL (`https://<REF>.supabase.co`) |
| `VITE_SUPABASE_ANON_KEY` | For cloud sync | Public anon key (or use `VITE_SUPABASE_PUBLISHABLE_KEY`) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Alternative | Newer Supabase publishable browser key format |
| `VITE_APP_URL` | Production only | Canonical HTTPS origin for auth redirects; leave blank in dev/preview to use `window.location.origin` |

### 3. Verify Locally

```bash
bun run typecheck   # TypeScript check (tsc --noEmit)
bun run test        # Automated suite (13 test files via tsx --test)
bun run build       # Production Vite bundle -> dist/
```

---

## Implementation & Verification Status

This matrix separates what exists in code from what has been executed on hosted infrastructure or verified live:

| Area | Local Code | Hosted / External | Live Manual Verification |
| :--- | :---: | :---: | :---: |
| **Core curriculum, Kana, Kanji, Practice, FSRS** | Complete | Bundled client-side | Verified locally in desktop & mobile Chromium |
| **Automated CI pipeline (`.github/workflows/ci.yml`)** | Configured | Runs on `push` / `pull_request` | `typecheck`, `130/130` tests, `vite build` pass locally |
| **Raw SQL migrations `001`–`003` (Core schema & RLS)** | Intact | Applied | Baseline ACL remediation **proposed, not applied** ([Security](./docs/SECURITY.md)) |
| **Raw SQL migrations `004`–`006` (Community Library)** | Intact (`005` self-only fix) | Applied + Storage 7-ext `INSERT` verified via `pg_policies` | Postflight SQL confirmation & **all** `02_live_rls_test_matrix.md` rows **pending** |
| **Email/Password Auth & PKCE Redirects** | Complete | Site URL / Redirect URLs setup required | Live email delivery & link expiry checks **pending** |
| **Google OAuth (`Continue with Google`)** | Complete | **Not yet configured** in Google Cloud / Supabase | Live sign-in, cancel & account switching **pending** |
| **5 Branded Email Templates (`supabase/templates/`)** | Complete locally | **Not yet pasted** in Supabase Dashboard | Live inbox rendering **pending** |
| **Custom SMTP (SPF/DKIM/DMARC)** | N/A (dashboard config) | **Not yet configured** | Pending before public launch |
| **Migration `007`, FTS RPC, Saved External Bookmarks** | Proposal only | **Not applied** | Requires explicit approval & staging test |
| **Production Hosting (Cloudflare Pages / Cloud Run)** | Static `dist/` build ready | **Not deployed yet** | Pending host selection & custom HTTPS domain |

---

## Documentation Index

Start at **[`docs/README.md`](./docs/README.md)** for the recommended reading order:

- **[Architecture](./docs/ARCHITECTURE.md)** — Module map, folder tree, lazy loading, auth/sync/migration Mermaid diagrams, persistence & testing.
- **[Authentication](./docs/AUTHENTICATION.md)** — Email/password, Google OAuth PKCE, redirects, 5-way profile-fetch handling, 5 email templates, Dashboard & SMTP setup.
- **[Database](./docs/DATABASE.md)** — Raw PostgreSQL `001`–`006` schema, ER diagram, triggers/RPCs, RLS matrix, Storage bucket rules, local-vs-hosted drift.
- **[Security & Proposals](./docs/SECURITY.md)** — Secret hygiene, verified hosted Storage state, known limitations, and unapplied SQL proposals (Phase 8A ACLs, Migration `007`, Phase 8 hardening, FTS/bookmarks).
- **[Community Library](./docs/COMMUNITY_LIBRARY.md)** — Uploads, 7-extension validation, moderation/reporting, session-pin vs DB-bookmark distinction, and 10 curated external references.
- **[Curriculum](./docs/CURRICULUM.md)** — Verified syllabus counts, Kanji units, KanjiVG attribution (`56/235`), reading/listening/speaking/writing specs & scope disclosures.
- **[Design System](./docs/DESIGN_SYSTEM.md)** — Daylight Adventure Tailwind v4 tokens, typography, tactile controls, motion, accessibility & WebP illustration gallery.
- **[Deployment](./docs/DEPLOYMENT.md)** — Cloudflare Pages vs Cloud Run, build/env specification, SPA fallback, pre-launch checklist & rollback.
