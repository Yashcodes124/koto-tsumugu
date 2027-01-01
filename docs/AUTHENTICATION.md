# Authentication & Email Branding

KOTO uses **Supabase Auth** with **PKCE (`flowType: 'pkce'`)**, supporting email/password accounts and Google OAuth. No custom password backend or Firebase Auth is used, and zero OAuth client secrets or SMTP credentials exist in frontend code.

<p align="center">
  <img src="./assets/auth-modal-desktop.png" alt="KOTO Sign In modal with Continue with Google and email/password fields" width="60%" />
  <br />
  <sub>Local Chromium capture of <code>AuthModal</code> — Google OAuth sits alongside email/password authentication while preserving guest progress until sync.</sub>
</p>

---

## 1. Status Overview

| Capability | Local Code | External Dashboard Config | Live End-to-End Test |
| :--- | :---: | :---: | :---: |
| Email/Password signup, login, reset, resend | Implemented locally | Email provider enabled | Pending live inbox test |
| PKCE callback parsing & URL scrubbing | Implemented locally | **Site URL** & **Redirect URLs** required | Pending live link test |
| Google OAuth (`signInWithGoogle`) | Implemented locally | **Not yet configured** in Google Cloud & Supabase | Pending live sign-in/cancel |
| 5-way `ProfileFetchStatus` error handling | Implemented locally | — | Unit/integration tested |
| 5 KOTO HTML email templates (`supabase/templates/`) | Implemented locally | **Not yet pasted** into Supabase Dashboard | Pending live inbox test |
| Custom SMTP (SPF/DKIM/DMARC) | N/A | **Not yet configured** | Pending before public launch |

---

## 2. Client Auth Configuration (`src/lib/supabaseClient.ts`)

```ts
createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, {
  auth: {
    flowType: 'pkce',
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
```

- Accepts `VITE_SUPABASE_URL` plus either `VITE_SUPABASE_PUBLISHABLE_KEY` or `VITE_SUPABASE_ANON_KEY`.
- If env vars are omitted or invalid, `supabase` evaluates to `null` and KOTO runs seamlessly in Guest mode (`localStorage`).

---

## 3. Redirect Resolution & Parameter Scrubbing (`src/utils/authRedirect.ts`)

1. **Optional canonical origin (`VITE_APP_URL` or `VITE_SITE_URL`):**
   - Set `VITE_APP_URL` in production (e.g., `https://koto.yourdomain.com`).
   - Leave unset in dev/preview so KOTO uses `window.location.origin`.
2. **Stale-localhost safety guard:**
   - If `VITE_APP_URL` points to `http://localhost:...` while running on a non-local `https://` origin, KOTO ignores the stale localhost value and falls back to the live `https://` origin.
   - Rejects unsafe schemes (`javascript:`, `data:`) and non-local plain `http://`.
3. **Callback routes:**
   - Email signup confirmation: `<origin>/?auth_flow=signup`
   - Password recovery: `<origin>/?auth_flow=recovery`
   - Google OAuth: `<origin>/?auth_flow=oauth`
   - Also tolerates `/auth/callback` and `/auth/confirm` paths.
4. **URL scrubbing:** After consuming callback params, `window.history.replaceState` removes `code`, `token_hash`, `type`, `auth_flow`, `access_token`, `refresh_token`, and `error*` from the address bar so reloads never re-submit single-use PKCE codes or leak tokens in browser history.

---

## 4. Supported Flows & Safeguards (`src/services/authService.ts`)

- **Email/password signup & login:**
  - In-flight request deduplication (`inFlightAuthRequests`) and modal submit locking prevent duplicate submissions.
  - Detects silent duplicate-account responses (`user.identities.length === 0`) and guides the user to **Log In Instead** or **Reset Password**.
  - Provides a **30-second cooldown** resend-confirmation button after signup and when an unconfirmed account tries to log in.
- **Google OAuth (`signInWithGoogle`):**
  - Calls `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo, queryParams: { prompt: 'select_account' } } })`.
  - Falls back from `display_name` to Google's `full_name` / `name` metadata.
  - Preserves guest-to-account migration and per-user cache isolation (`koto_adventure_progress_user_v1:<uid>`).
  - Surfaces clear notices for `access_denied` cancellations, unenabled providers, and redirect mismatches without claiming success.
- **OTP & password recovery:**
  - Supports `?token_hash=...&type=signup|recovery|email|magiclink|email_change` via `verifyOtp(...)`.
  - Both `?auth_flow=recovery` and `PASSWORD_RECOVERY` open the **Choose a New Password** modal (`updateAccountPassword`).
- **5-way profile-fetch status:** `fetchOrEnsureUserProfileResult()` returns `retrieved`, `self_healed`, `not_configured`, `select_error`, or `upsert_error`, integrated into `AuthHydrationController` and `src/App.tsx`. Fallback failures keep the valid session intact while surfacing `syncStatus: 'error'`.

---

## 5. Manual Supabase & Google Cloud Configuration

### Step A — Site URL & Redirect Allowlist
1. Open **Supabase Dashboard → Authentication → URL Configuration**.
2. Set **Site URL** to your active hosted KOTO origin (do not leave `http://localhost:3000` for hosted testing).
3. Add every allowed environment under **Redirect URLs**:
   - Production: `https://koto.yourdomain.com/**`
   - Preview / staging: `https://<YOUR-PREVIEW-DOMAIN>/**`
   - Local dev (optional): `http://localhost:3000/**`
4. Click **Save**. Supabase silently falls back to **Site URL** if `redirectTo` does not match an allowlisted entry.

### Step B — Google OAuth (*Not Yet Configured Externally*)
1. In **Supabase Dashboard → Authentication → Providers → Google**, copy the **Callback URL (for OAuth)**:
   `https://<YOUR_PROJECT_REF>.supabase.co/auth/v1/callback`
2. In **Google Cloud Console → APIs & Services → OAuth consent screen**: configure app name (`KOTO`), support email, authorized domains, and test users (or publish when ready).
3. In **Google Cloud Console → Credentials → Create OAuth client ID (Web application)**:
   - **Authorized JavaScript origins:** add each actual app origin (e.g., `https://koto.yourdomain.com`, optional `http://localhost:3000`). Do **not** add an editor URL.
   - **Authorized redirect URIs:** paste the exact Supabase Callback URL from step 1.
4. Back in **Supabase Dashboard → Authentication → Providers → Google**, toggle **Enable Sign in with Google** ON, paste the **Client ID** and **Client Secret**, keep **Skip nonce check** OFF, and click **Save**.
   > **Security rule:** Never place the Google Client Secret in `.env`, git, or any `VITE_*` variable.

### Step C — Branded Email Templates (*Local Only — Not Yet Deployed*)
Paste the HTML files from `supabase/templates/` into **Supabase Dashboard → Authentication → Emails → Templates** (keep all `{{ ... }}` Go variables verbatim):

| Template | Repository File | Variables Used | Recommended Subject | Flow Status |
| :--- | :--- | :--- | :--- | :--- |
| **Confirm signup** | `supabase/templates/confirm_signup.html` | `{{ .ConfirmationURL }}`, `{{ .Email }}`, `{{ .SiteURL }}` | `Confirm your KOTO account — Begin your Japan journey` | Active |
| **Reset password** | `supabase/templates/reset_password.html` | `{{ .ConfirmationURL }}`, `{{ .Email }}`, `{{ .SiteURL }}` | `Reset your KOTO password` | Active |
| **Change email** | `supabase/templates/change_email.html` | `{{ .ConfirmationURL }}`, `{{ .Email }}`, `{{ .NewEmail }}`, `{{ .SiteURL }}` | `Confirm your new KOTO email address` | Optional |
| **Magic link** | `supabase/templates/magic_link.html` | `{{ .ConfirmationURL }}`, `{{ .Email }}`, `{{ .SiteURL }}` | `Your KOTO sign-in link` | Optional |
| **Reauthentication** | `supabase/templates/reauthenticate.html` | `{{ .Token }}`, `{{ .Email }}`, `{{ .SiteURL }}` | `Your KOTO verification code` | Optional |

### Step D — Custom SMTP (*Recommended Before Public Launch*)
Supabase's built-in sender is rate-limited and intended for development only.
1. Pick a transactional provider (e.g., Resend, Postmark, SendGrid, Brevo, Amazon SES).
2. Configure **SPF**, **DKIM**, and **DMARC** DNS records on your sending domain.
3. Enable **Custom SMTP** in **Supabase Dashboard → Project Settings → Authentication → SMTP Settings** with host, port (`587` STARTTLS or `465` SSL), username, password/API key, sender email, and sender name.
4. Keep SMTP credentials strictly inside Supabase Dashboard — never in git or `.env`.

---

## 6. Pending Live Verification Checklist

All items below require manual testing against the configured hosted project:

- [ ] Register a fresh test email; confirm branded **Confirm signup** email arrives with `<live-origin>/?auth_flow=signup&code=...`.
- [ ] Click link; verify welcome banner, `?code=...` scrubbed from URL, and session restored after reload.
- [ ] Re-open the same link; verify **expired link** banner displays cleanly.
- [ ] Trigger **Forgot password?**, open **Reset password** email, set a new password, and sign back in.
- [ ] Click **Continue with Google**, verify `prompt: select_account`, return to `/?auth_flow=oauth&code=...`, confirm scrubbing, guest migration prompt, and reload persistence.
- [ ] Cancel Google consent; verify **Google sign-in canceled** notice leaves local guest progress intact.
- [ ] Switch between Google and email/password accounts; confirm per-user caches never leak across UIDs.
