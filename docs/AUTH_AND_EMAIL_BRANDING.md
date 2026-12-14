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
   - KOTO also gracefully handles `/auth/callback` and `/auth/confirm` paths and scrubs all auth query/hash parameters (`code`, `token_hash`, `type`, `auth_flow`, `access_token`, `refresh_token`, `error*`) via `window.history.replaceState` immediately after consumption so page reloads never re-run expired codes or retain tokens in browser history.

---

## 2. Supported Authentication & Callback States

- **PKCE Flow (`flowType: 'pkce'`):** Cooperates with Supabase's `detectSessionInUrl: true` so single-use `?code=...` exchanges are never double-consumed (including under React StrictMode).
- **OTP `token_hash` links:** Supports `?token_hash=...&type=signup|recovery|email|magiclink` via `supabase.auth.verifyOtp(...)`.
- **Password Recovery Completion:** Both `?auth_flow=recovery` callbacks and Supabase's `PASSWORD_RECOVERY` auth event open KOTO's **Choose a New Password** modal (`updateAccountPassword`), allowing learners to set and confirm a new password directly in the app.
- **Duplicate Signup & Unconfirmed Login Protection:**
  - In-flight request deduplication (`inFlightAuthRequests`) and modal submit locking prevent double-clicks from dispatching duplicate signup/reset emails.
  - Detects Supabase's silent existing-account response (`user.identities.length === 0`) and immediately guides learners to **Log In Instead** or **Reset Password**.
  - Provides a 30-second cooldown **Resend Confirmation Email** button both after signup and when an unconfirmed user attempts to log in.
- **Expired & Invalid Link UX:** Displays clear, dismissible KOTO banners for `otp_expired`, `flow_state_expired`, or interrupted links with one-click actions to request a fresh reset or sign-in link.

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

### Step B — Apply KOTO Branded Email Templates
KOTO includes two responsive, email-client-safe HTML templates using Supabase's exact Go variables (`{{ .ConfirmationURL }}`, `{{ .Email }}`, `{{ .SiteURL }}`):

| Supabase Template | Source File in Repo | Recommended Subject Line |
|---|---|---|
| **Confirm signup** | `supabase/templates/confirm_signup.html` | `Confirm your KOTO account — Begin your Japan journey` |
| **Reset password** | `supabase/templates/reset_password.html` | `Reset your KOTO password` |

To apply them:
1. Open **Supabase Dashboard → Authentication → Emails → Templates**.
2. Select **Confirm signup**:
   - Paste the recommended subject line.
   - Replace the **Message Body (HTML)** with the full contents of `supabase/templates/confirm_signup.html`.
   - Click **Save**.
3. Select **Reset password**:
   - Paste the recommended subject line.
   - Replace the **Message Body (HTML)** with the full contents of `supabase/templates/reset_password.html`.
   - Click **Save**.

> **Do not alter** `{{ .ConfirmationURL }}`, `{{ .Email }}`, or `{{ .SiteURL }}` — Supabase injects the signed, single-use verification and recovery URLs at send time.

### Step C — Custom SMTP Configuration (Recommended for Production)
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

Automated unit tests and local browser checks verify KOTO's redirect resolver, callback parsing, URL scrubbing, expired-link banners, duplicate signup guards, and password update UI. **Live email delivery and token redemption must be verified against your live configured domain after completing Step A and Step B above:**

1. Update **Site URL** and **Redirect URLs** in Supabase Dashboard to include your live KOTO URL.
2. Open the live KOTO URL and register a fresh test email address.
3. Confirm the KOTO-branded **Confirm signup** email arrives and its CTA link redirects to `<live-origin>/?auth_flow=signup&code=...` (NOT `http://localhost:3000`).
4. Click the link and confirm KOTO shows the green **"Email confirmed! Welcome to KOTO"** banner, scrubs `?code=...` from the address bar, and restores the authenticated session after a full page reload.
5. Re-open the same confirmation link a second time and verify KOTO shows a clear **Verification link expired** banner instead of failing silently.
6. Sign out, click **Forgot password?**, submit your email, and open the KOTO-branded **Reset password** email.
7. Confirm the recovery link opens KOTO's **Choose a New Password** modal, update the password, sign out, and sign back in with the new password.
