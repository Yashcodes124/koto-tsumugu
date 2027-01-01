# Deployment Guide

> **Current status: NOT deployed to a public production domain.** KOTO builds cleanly into a static `dist/` directory locally and is verified in dev/preview environments only. No custom domain, DNS zone, or production host has been provisioned yet.

---

## 1. Hosting Options (Static Vite SPA)

KOTO requires **no Node.js server runtime** — it outputs static assets via `vite build`.

| Platform | Fit | SPA Fallback | Notes |
| :--- | :--- | :--- | :--- |
| **Cloudflare Pages** *(recommended)* | Best fit for static Vite SPAs: global CDN, automatic HTTPS, zero containers, preview deploys | Built-in when no `404.html` exists (routes unknown paths to `index.html`) | Lowest operational complexity |
| **Google Cloud Run** | Good fit if standardizing on GCP alongside existing preview environments | Requires a lightweight static container (e.g., Nginx or Caddy with `try_files $uri /index.html;`) and a `Dockerfile` | Higher maintenance than static hosting for a pure SPA |

---

## 2. Build & Environment Specification

| Setting | Value |
| :--- | :--- |
| Install command | `bun install --frozen-lockfile` |
| Typecheck command | `bun run typecheck` |
| Test command | `bun run test` (13 files, 130 tests) |
| Build command | `bun run build` |
| Output directory | `dist` |
| Bun version (CI pin) | `1.4.5` (`.github/workflows/ci.yml`) |

### Public Build-Time Environment Variables Only

```env
VITE_SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
VITE_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
# Or: VITE_SUPABASE_PUBLISHABLE_KEY="YOUR_SUPABASE_PUBLISHABLE_KEY"
VITE_APP_URL="https://koto.yourdomain.com"
```

- **HTTPS required:** `normalizeSafeOrigin()` in `src/utils/authRedirect.ts` rejects non-local plain `http://` origins.
- **Zero secrets in frontend:** Never add PostgreSQL connection strings, database passwords, `service_role` keys, Google Client Secrets, or SMTP passwords to build env vars or git.
- **SPA rewrites:** Default auth redirects target `/?auth_flow=signup|recovery|oauth` so root `/` works universally; configuring a fallback rewrite to `/index.html` also covers `/auth/callback` and `/auth/confirm`.

---

## 3. Pre-Launch Checklist

1. **Choose host & repo link** (Cloudflare Pages recommended or Cloud Run container).
2. **Configure public `VITE_*` variables** in host build settings (`VITE_APP_URL` set to the live HTTPS origin).
3. **Confirm green CI:** `bun run typecheck && bun run test && bun run build` exits `0`.
4. **Update Supabase Auth URLs:** Set **Site URL** and **Redirect URLs** (`https://<domain>/**`) in **Authentication → URL Configuration**.
5. **Update Google OAuth origins** *(if enabled)*: Add `https://<domain>` under **Authorized JavaScript origins** in Google Cloud Console.
6. **Deploy email templates & Custom SMTP:** Paste `supabase/templates/*.html` and verify SPF/DKIM/DMARC before public signups ([Authentication](./AUTHENTICATION.md)).
7. **Complete database & security gates:**
   - Run `supabase/verification/01_postflight_read_only.sql` and confirm `PASS` across all objects.
   - Confirm hosted `public.is_community_moderator(uuid)` body matches the self-only fix in local `005`.
   - Review and decide on unapplied remediation proposals in [`SECURITY.md`](./SECURITY.md) (especially Phase 8A baseline ACLs).
   - Seed at least one moderator UUID in `public.community_moderators`.
   - Execute and record every row in `supabase/verification/02_live_rls_test_matrix.md`.
8. **Run live smoke checks:** Guest learning + reload, email signup/confirm/reset, Google OAuth sign-in/cancel, progress sync across reload, Community Library upload/moderation/signed-URL test, and mobile viewport check.

---

## 4. Rollback Notes

- **Frontend rollback:** Roll back directly to the previous immutable deployment in Cloudflare Pages or Cloud Run revision traffic split.
- **Database changes:** Never overwrite or delete applied migrations `001`–`006`. Always pair any future migration with explicit rollback SQL tested on staging first (see [`SECURITY.md`](./SECURITY.md)).
- **Auth URL safety:** If temporarily switching domains, keep both old and new origins in Supabase **Redirect URLs** until in-flight confirmation/recovery links expire.
