# KOTO — Authentication Reliability, Redirect Handling & Email Branding Guide

This document describes how KOTO handles Supabase authentication flows, configurable redirect URLs, callback restoration, branded HTML email templates, and Custom SMTP setup.

> **Architecture & Security Guarantees**
> - **Raw SQL only — zero ORMs.** Existing PostgreSQL migrations (`001`–`006`) and RLS policies remain completely untouched.
> - **Frontend secrets rule:** Only public browser variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and optional `VITE_APP_URL`) are ever exposed to the browser. Never place service-role keys, database passwords, or SMTP credentials in frontend code or `VITE_*` variables.
> - **Email verification preserved:** Signup email confirmation remains fully enforced by Supabase Auth.

---

## 1. How Redirect Resolution Works (No Hardcoded Localhost)

KOTO resolves email confirmation and password recovery redirect URLs dynamically via `src/utils/authRedirect.ts`:

1. **Optional explicit domain (`VITE_APP_URL` or `VITE_SITE_URL`):**
   - Set `VITE_APP_URL` to your canonical production domain (for example, `https://koto.yourdomain.com`) when deploying to production.
   - Leave `VITE_APP_URL` blank during local development or hosted preview environments so KOTO automatically uses `window.location.origin`.
2. **Production safety guard:**
   - If `VITE_APP_URL` is accidentally left set to `http://localhost:3000` while the app is running on a non-local `https://` domain, KOTO automatically ignores the stale `localhost` value and uses the live `https://` browser origin instead.
   - Unsafe schemes (`javascript:`, `data:`) and non-local plain `http://` origins are rejected to prevent open redirects.
3. **SPA-safe callback destinations:**
   - Signup confirmation redirects to: `<resolved-origin>/?auth_flow=signup`
   - Password recovery redirects to: `<resolved-origin>/?auth_flow=recovery`
   - Google OAuth redirects to: `<resolved-origin>/?auth_flow=oauth`
   - KOTO also gracefully handles `/auth/callback` and `/auth/confirm` paths and scrubs all auth query/hash parameters (`code`, `token_hash`, `type`, `auth_flow`, `access_token`, `refresh_token`, `error*`) via `window.history.replaceState` immediately after consumption so page reloads never re-run expired codes or retain tokens in browser history.

---

## 2. Supported Authentication & Callback States

- **PKCE Flow (`flowType: 'pkce'`):** Cooperates with Supabase's `detectSessionInUrl: true` so single-use `?code=...` exchanges are never double-consumed (including under React StrictMode).
- **Google OAuth (`signInWithGoogle`):** Uses `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo, queryParams: { prompt: 'select_account' } } })` inside KOTO's existing `AuthModal` (Log In and Create Account tabs). Reuses the single `AuthHydrationController`, supports account switching via `prompt: 'select_account'`, falls back from `display_name` to Google's `full_name` / `name` metadata, preserves guest-to-account migration, prevents duplicate requests via both modal and service locks, and never assumes the provider is enabled just because the button renders.
- **OTP `token_hash` links:** Supports `?token_hash=...&type=signup|recovery|email|magiclink|email_change` via `supabase.auth.verifyOtp(...)` with distinct confirmation banners for email confirmation, email address updates, and magic-link sign-in.
- **Password Recovery Completion:** Both `?auth_flow=recovery` callbacks and Supabase's `PASSWORD_RECOVERY` auth event open KOTO's **Choose a New Password** modal (`updateAccountPassword`), allowing learners to set and confirm a new password directly in the app.
- **Duplicate Signup & Unconfirmed Login Protection:**
  - In-flight request deduplication (`inFlightAuthRequests`) and modal submit locking prevent double-clicks from dispatching duplicate signup/reset/OAuth requests.
  - Detects Supabase's silent existing-account response (`user.identities.length === 0`) and immediately guides learners to **Log In Instead** or **Reset Password**.
  - Provides a 30-second cooldown **Resend Confirmation Email** button both after signup and when an unconfirmed user attempts to log in.
- **Expired, Canceled & Invalid Link UX:** Displays clear, dismissible KOTO banners for `otp_expired`, `flow_state_expired`, Google OAuth cancellations (`access_denied`), unenabled providers, redirect mismatches, or interrupted links with one-click actions to retry or sign in.
- **Five-Way Profile-Fetch Error Classification:** `AuthHydrationController` integrates `fetchOrEnsureUserProfileResult()` (`retrieved`, `self_healed`, `not_configured`, `select_error`, `upsert_error`) and surfaces fallback errors via `syncStatus: 'error'` and `syncError` without falsely reporting `'synced'` or signing out a valid user.

---

## 3. Manual Supabase Dashboard Configuration (Required)

Because your Supabase project currently has **Site URL** set to `http://localhost:3000` while KOTO is running on a hosted URL, complete these dashboard steps before testing live confirmation and password reset emails:

### Step A — Configure Site URL & Redirect URL Allowlist
1. Open **Supabase Dashboard → Authentication → URL Configuration**.
2. Set **Site URL** to your active hosted KOTO URL (your AI Studio preview URL for testing, or your eventual production domain such as `https://koto.yourdomain.com`).
   - Do **not** leave **Site URL** as `http://localhost:3000` when testing or running outside localhost.
3. Under **Redirect URLs**, add every environment you plan to use (one per line):
   - Your active hosted/preview URL with wildcard, e.g.:
     `https://YOUR-HOSTED-DOMAIN.run.app/**`
   - Your eventual production domain with wildcard, e.g.:
     `https://koto.yourdomain.com/**`
   - Local development (only if you also run locally):
     `http://localhost:3000/**`
4. Click **Save**.

> **Important:** Supabase rejects any `emailRedirectTo` or `redirectTo` URL that does not match **Site URL** or an entry in **Redirect URLs**, and silently falls back to **Site URL**. Always ensure your live app origin is listed in **Redirect URLs**.

### Step B — Configure Google OAuth (Google Cloud Console + Supabase Dashboard)

> **Status: Not yet configured in external dashboards.** Do not commit or place Google Client Secret in `.env` or any `VITE_*` variable.

1. In **Supabase Dashboard → Authentication → Providers → Google**, locate and copy the exact **Callback URL (for OAuth)** displayed by Supabase. It has the format:
   `https://<YOUR_PROJECT_REF>.supabase.co/auth/v1/callback`
2. In **Google Cloud Console → APIs & Services → OAuth consent screen**:
   - Configure your app name (`KOTO`), support email, and developer contact email.
   - Add authorized domains matching your Supabase project and eventual production domain.
   - While testing, add test users (or publish the consent screen when ready for public learners).
3. In **Google Cloud Console → APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Web application**.
   - **Authorized JavaScript origins:** add each actual app origin (e.g., your production domain `https://koto.yourdomain.com`, your preview origin if testing there, and optionally `http://localhost:3000` for local dev). Do **not** enter the Google AI Studio editor URL as the app origin.
   - **Authorized redirect URIs:** add the exact **Supabase Callback URL** copied in step 1 (`https://<YOUR_PROJECT_REF>.supabase.co/auth/v1/callback`).
   - Copy the generated **OAuth Client ID** and **OAuth Client Secret** (never invent these values or store them in git/frontend code).
4. Back in **Supabase Dashboard → Authentication → Providers → Google**:
   - Toggle **Enable Sign in with Google** ON.
   - Paste your **Client ID** and **Client Secret**.
   - Keep **Skip nonce check** OFF unless a specific platform issue requires otherwise.
   - Click **Save**.

### Step C — Apply KOTO Branded Email Templates

> **Status: Templates prepared locally — NOT yet pasted/deployed to Supabase Dashboard.**

KOTO includes responsive, email-client-safe HTML templates using strictly supported Supabase Go variables:

| Supabase Template | Source File in Repo | Variables Used | Recommended Subject Line | Status / When Used |
|---|---|---|---|---|
| **Confirm signup** | `supabase/templates/confirm_signup.html` | `{{ .ConfirmationURL }}`, `{{ .Email }}`, `{{ .SiteURL }}` | `Confirm your KOTO account — Begin your Japan journey` | Active flow (email signup) |
| **Reset password** | `supabase/templates/reset_password.html` | `{{ .ConfirmationURL }}`, `{{ .Email }}`, `{{ .SiteURL }}` | `Reset your KOTO password` | Active flow (password recovery) |
| **Change email address** | `supabase/templates/change_email.html` | `{{ .ConfirmationURL }}`, `{{ .Email }}`, `{{ .NewEmail }}`, `{{ .SiteURL }}` | `Confirm your new KOTO email address` | Optional (when email change is enabled) |
| **Magic link** | `supabase/templates/magic_link.html` | `{{ .ConfirmationURL }}`, `{{ .Email }}`, `{{ .SiteURL }}` | `Your KOTO sign-in link` | Optional (only if Magic Link / Email OTP is enabled) |
| **Reauthentication** | `supabase/templates/reauthenticate.html` | `{{ .Token }}`, `{{ .Email }}`, `{{ .SiteURL }}` | `Your KOTO verification code` | Optional (only if reauthentication OTP is enabled) |

To apply them:
1. Open **Supabase Dashboard → Authentication → Emails → Templates**.
2. For each template you enable, paste the recommended subject line, replace the **Message Body (HTML)** with the full contents of the matching file under `supabase/templates/`, and click **Save**.

> **Do not alter** `{{ .ConfirmationURL }}`, `{{ .Token }}`, `{{ .Email }}`, `{{ .NewEmail }}`, or `{{ .SiteURL }}` — Supabase injects them at send time.

### Step D — Custom SMTP Configuration (Recommended for Production)
Supabase's built-in email sender is intentionally rate-limited (low hourly quota, generic sender address, and higher spam-folder risk) and is meant for development only.

For reliable production delivery with a KOTO sender address (e.g., `KOTO <no-reply@yourdomain.com>`):
1. Choose a transactional email provider such as **Resend**, **Postmark**, **SendGrid**, **Brevo**, or **Amazon SES**.
2. Verify your sending domain with your DNS provider by adding the provider's required DNS records:
   - **SPF** (`TXT` record authorizing the SMTP provider)
   - **DKIM** (`TXT` or `CNAME` cryptographic signing keys)
   - **DMARC** (`TXT` policy record, e.g. `v=DMARC1; p=quarantine; ...`)
3. In **Supabase Dashboard → Project Settings → Authentication → SMTP Settings**:
   - Toggle **Enable Custom SMTP** ON.
   - Enter your **Sender email** (e.g., `no-reply@yourdomain.com`) and **Sender name** (`KOTO · Japan Adventure`).
   - Enter the provider's **Host**, **Port** (typically `587` STARTTLS or `465` SSL), **Username**, and **Password / API Key**.
   - Click **Save**.
4. **Security rule:** Store SMTP credentials **strictly inside Supabase Dashboard**. Never commit SMTP usernames/passwords to git, `.env`, or frontend code.

---

## 4. Live End-to-End Verification Checklist

Automated unit and integration tests verify KOTO's redirect resolver, Google OAuth request builder, duplicate guards, callback parsing, URL scrubbing, expired/canceled banners, password update validation, template variables, and 5-way profile-fetch handling. **Live email delivery, Google OAuth sign-in, and token redemption remain PENDING manual verification after completing Steps A–C above:**

1. Update **Site URL** and **Redirect URLs** in Supabase Dashboard to include your active app origin (not `http://localhost:3000` for hosted testing).
2. Open the live KOTO URL and register a fresh test email address.
3. Confirm the KOTO-branded **Confirm signup** email arrives and its CTA link redirects to `<live-origin>/?auth_flow=signup&code=...` (NOT `http://localhost:3000`).
4. Click the link and confirm KOTO shows **"Email confirmed! Welcome to KOTO"**, scrubs `?code=...` from the address bar, and restores the authenticated session after a full page reload.
5. Re-open the same confirmation link a second time and verify KOTO shows **Verification link expired** instead of failing silently.
6. Sign out, click **Forgot password?**, submit your email, and open the KOTO-branded **Reset password** email; update the password and sign in with the new password.
7. Click **Continue with Google**, verify account selection (`prompt: select_account`), confirm callback returns to `<live-origin>/?auth_flow=oauth&code=...`, verify **"Signed in with Google! Welcome to KOTO"** appears, verify `?code=...` is scrubbed, and verify guest migration & page reload restoration.
8. Start Google sign-in again and click **Cancel** on Google's consent screen; confirm KOTO shows **"Google sign-in canceled"** and leaves local progress intact.
9. Test switching between a Google account and an email/password account; confirm isolated per-user caches (`koto_adventure_progress_user_v1:<uid>`) never leak across accounts.
