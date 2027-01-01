/**
 * Pure, unit-testable URL resolution, redirect construction, and auth callback
 * parsing helpers for Supabase Auth (PKCE, token_hash OTP, implicit hash,
 * password recovery, and expired/invalid link states).
 *
 * Security invariants:
 * - Never hardcodes localhost into non-local production builds.
 * - Rejects non-http(s) protocols (e.g. javascript:, data:) to prevent open redirects.
 * - Rejects plain http:// for non-localhost origins.
 * - Strips sensitive auth codes, tokens, and error parameters from the address bar
 *   after callback consumption.
 */

export type AuthFlowType = 'signup' | 'recovery' | 'oauth';

export type SupportedOtpType =
  | 'signup'
  | 'recovery'
  | 'email'
  | 'magiclink'
  | 'email_change';

export interface UrlLike {
  pathname: string;
  search: string;
  hash: string;
}

export interface ResolveAppBaseUrlInput {
  configuredAppUrl?: string | null;
  windowOrigin?: string | null;
}

export type ParsedAuthCallbackKind =
  | 'none'
  | 'error'
  | 'pkce_code'
  | 'token_hash'
  | 'implicit_tokens';

export interface ParsedAuthCallback {
  kind: ParsedAuthCallbackKind;
  flowHint: AuthFlowType | null;
  isCallbackPath: boolean;
  code: string | null;
  tokenHash: string | null;
  otpType: SupportedOtpType | null;
  hashType: string | null;
  error: string | null;
  errorCode: string | null;
  errorDescription: string | null;
  isExpiredLink: boolean;
  hasSensitiveParams: boolean;
}

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]']);

const AUTH_QUERY_KEYS = new Set([
  'code',
  'token_hash',
  'type',
  'auth_flow',
  'error',
  'error_code',
  'error_description',
]);

const AUTH_HASH_KEYS = new Set([
  'access_token',
  'refresh_token',
  'expires_in',
  'expires_at',
  'token_type',
  'type',
  'error',
  'error_code',
  'error_description',
]);

const VALID_OTP_TYPES = new Set<SupportedOtpType>([
  'signup',
  'recovery',
  'email',
  'magiclink',
  'email_change',
]);

export function isLocalHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return LOCAL_HOSTNAMES.has(lower) || lower.endsWith('.localhost');
}

/**
 * Validates and normalizes an origin URL (protocol + host + optional port).
 * Allows `https:` for any host and `http:` strictly for localhost / loopback.
 */
export function normalizeSafeOrigin(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const isHttps = parsed.protocol === 'https:';
    const isAllowedHttp =
      parsed.protocol === 'http:' && isLocalHostname(parsed.hostname);

    if (!isHttps && !isAllowedHttp) {
      return null;
    }

    return parsed.origin;
  } catch {
    return null;
  }
}

/**
 * Resolves the canonical base URL used for Supabase email confirmation and
 * password recovery redirects.
 *
 * Rules:
 * 1. If running in a browser on a non-local HTTPS origin, never let a stale
 *    `localhost` configured value hijack production/preview redirects.
 * 2. Otherwise prefer an explicitly configured safe `VITE_APP_URL` / `VITE_SITE_URL`.
 * 3. Fall back to the safe current browser `window.location.origin`.
 * 4. Return `undefined` if neither is valid (never invent hardcoded localhost).
 */
export function resolveAppBaseUrl(
  input: ResolveAppBaseUrlInput
): string | undefined {
  const safeConfigured = normalizeSafeOrigin(input.configuredAppUrl);
  const safeWindow = normalizeSafeOrigin(input.windowOrigin);

  if (safeConfigured && safeWindow) {
    const configuredHost = new URL(safeConfigured).hostname;
    const windowHost = new URL(safeWindow).hostname;

    // Guard against stale localhost config leaking into deployed preview/production builds
    if (isLocalHostname(configuredHost) && !isLocalHostname(windowHost)) {
      return safeWindow;
    }

    return safeConfigured;
  }

  return safeConfigured ?? safeWindow ?? undefined;
}

/**
 * Builds an explicit, SPA-safe redirect URL for Supabase Auth emails.
 * Uses the application root with `?auth_flow=signup|recovery` so it never 404s
 * on static/Cloud Run hosts lacking custom `/auth/callback` server rewrites.
 */
export function buildAuthRedirectUrl(
  flow: AuthFlowType,
  input: ResolveAppBaseUrlInput
): string | undefined {
  const baseUrl = resolveAppBaseUrl(input);
  if (!baseUrl) return undefined;

  const url = new URL('/', baseUrl);
  url.searchParams.set('auth_flow', flow);
  return url.toString();
}

function parseHashParams(hash: string): URLSearchParams {
  const cleaned = hash.startsWith('#') ? hash.slice(1) : hash;
  // Ignore plain anchor fragments without key=value pairs
  if (!cleaned || !cleaned.includes('=')) {
    return new URLSearchParams();
  }
  return new URLSearchParams(cleaned);
}

function parseFlowHint(raw: string | null): AuthFlowType | null {
  if (raw === 'signup' || raw === 'recovery' || raw === 'oauth') {
    return raw;
  }
  return null;
}

function parseOtpType(raw: string | null): SupportedOtpType | null {
  if (raw && VALID_OTP_TYPES.has(raw as SupportedOtpType)) {
    return raw as SupportedOtpType;
  }
  return null;
}

export function isExpiredAuthError(
  errorCode?: string | null,
  errorDescription?: string | null
): boolean {
  const code = (errorCode ?? '').toLowerCase();
  const desc = (errorDescription ?? '').toLowerCase();
  return (
    code === 'otp_expired' ||
    code === 'flow_state_expired' ||
    code === 'bad_code_verifier' ||
    desc.includes('expired') ||
    desc.includes('invalid or has expired') ||
    desc.includes('already been used') ||
    desc.includes('one-time')
  );
}

/**
 * Parses URL pathname, query parameters, and hash fragments to classify
 * incoming Supabase Auth callbacks cleanly.
 */
export function parseAuthCallbackUrl(urlLike: UrlLike): ParsedAuthCallback {
  const searchParams = new URLSearchParams(urlLike.search);
  const hashParams = parseHashParams(urlLike.hash);

  const normalizedPath = (urlLike.pathname || '/').replace(/\/+$/, '') || '/';
  const isCallbackPath =
    normalizedPath === '/auth/callback' || normalizedPath === '/auth/confirm';

  const queryFlow = parseFlowHint(searchParams.get('auth_flow'));
  const queryOtpType = parseOtpType(searchParams.get('type'));
  const hashType = hashParams.get('type');

  const flowHint: AuthFlowType | null =
    queryFlow ??
    (queryOtpType === 'recovery' || hashType === 'recovery'
      ? 'recovery'
      : queryOtpType === 'signup' || hashType === 'signup'
        ? 'signup'
        : null);

  const error = searchParams.get('error') ?? hashParams.get('error');
  const errorCode =
    searchParams.get('error_code') ?? hashParams.get('error_code');
  const errorDescription =
    searchParams.get('error_description') ??
    hashParams.get('error_description');

  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const hashAccessToken = hashParams.get('access_token');

  const hasSensitiveParams =
    isCallbackPath ||
    Array.from(searchParams.keys()).some((k) => AUTH_QUERY_KEYS.has(k)) ||
    Array.from(hashParams.keys()).some((k) => AUTH_HASH_KEYS.has(k));

  if (error || errorCode || errorDescription) {
    return {
      kind: 'error',
      flowHint,
      isCallbackPath,
      code: null,
      tokenHash: null,
      otpType: queryOtpType,
      hashType,
      error,
      errorCode,
      errorDescription,
      isExpiredLink: isExpiredAuthError(errorCode, errorDescription),
      hasSensitiveParams,
    };
  }

  if (tokenHash && queryOtpType) {
    return {
      kind: 'token_hash',
      flowHint,
      isCallbackPath,
      code: null,
      tokenHash,
      otpType: queryOtpType,
      hashType,
      error: null,
      errorCode: null,
      errorDescription: null,
      isExpiredLink: false,
      hasSensitiveParams: true,
    };
  }

  if (code) {
    return {
      kind: 'pkce_code',
      flowHint,
      isCallbackPath,
      code,
      tokenHash: null,
      otpType: queryOtpType,
      hashType,
      error: null,
      errorCode: null,
      errorDescription: null,
      isExpiredLink: false,
      hasSensitiveParams: true,
    };
  }

  if (hashAccessToken) {
    return {
      kind: 'implicit_tokens',
      flowHint,
      isCallbackPath,
      code: null,
      tokenHash: null,
      otpType: queryOtpType,
      hashType,
      error: null,
      errorCode: null,
      errorDescription: null,
      isExpiredLink: false,
      hasSensitiveParams: true,
    };
  }

  return {
    kind: 'none',
    flowHint,
    isCallbackPath,
    code: null,
    tokenHash: null,
    otpType: queryOtpType,
    hashType,
    error: null,
    errorCode: null,
    errorDescription: null,
    isExpiredLink: false,
    hasSensitiveParams,
  };
}

/**
 * Strips auth callback parameters and normalizes `/auth/callback` or
 * `/auth/confirm` back to `/` so reloading never re-triggers stale links or
 * leaves tokens in browser history.
 */
export function buildCleanReturnUrl(urlLike: UrlLike): string {
  const searchParams = new URLSearchParams(urlLike.search);
  for (const key of AUTH_QUERY_KEYS) {
    searchParams.delete(key);
  }

  const hashParams = parseHashParams(urlLike.hash);
  const hashContainsAuth = Array.from(hashParams.keys()).some((k) =>
    AUTH_HASH_KEYS.has(k)
  );
  const nextHash = hashContainsAuth ? '' : urlLike.hash;

  const normalizedPath = (urlLike.pathname || '/').replace(/\/+$/, '') || '/';
  const nextPath =
    normalizedPath === '/auth/callback' || normalizedPath === '/auth/confirm'
      ? '/'
      : urlLike.pathname || '/';

  const remainingSearch = searchParams.toString();
  return `${nextPath}${remainingSearch ? `?${remainingSearch}` : ''}${nextHash}`;
}

/**
 * Maps Supabase callback error parameters into clear, learner-friendly copy
 * with actionable guidance.
 */
export function mapCallbackErrorNotice(parsed: ParsedAuthCallback): {
  title: string;
  message: string;
  action: 'open_reset' | 'open_login';
} {
  const isRecovery = parsed.flowHint === 'recovery';
  const isOAuth = parsed.flowHint === 'oauth';

  if (parsed.isExpiredLink) {
    if (isRecovery) {
      return {
        title: 'Password reset link expired',
        message:
          'This password reset link is no longer valid or has already been used. Request a fresh reset email to choose a new password.',
        action: 'open_reset',
      };
    }
    if (isOAuth) {
      return {
        title: 'Google sign-in session expired',
        message:
          'The Google sign-in attempt timed out or was interrupted. Please start Google sign-in again from the Log In dialog.',
        action: 'open_login',
      };
    }
    return {
      title: 'Verification link expired',
      message:
        'This email verification link has expired or was already used. Sign in if you already confirmed your account, or request a fresh confirmation email.',
      action: 'open_login',
    };
  }

  const rawDetail = parsed.errorDescription
    ? parsed.errorDescription.replace(/\+/g, ' ').trim()
    : null;
  const lowerDetail = (rawDetail ?? '').toLowerCase();
  const lowerError = (parsed.error ?? '').toLowerCase();

  if (isOAuth) {
    if (
      lowerError === 'access_denied' ||
      lowerDetail.includes('denied') ||
      lowerDetail.includes('cancel')
    ) {
      return {
        title: 'Google sign-in canceled',
        message:
          'Google sign-in was canceled before finishing. Your existing progress stays safe on this device—try again anytime or use email and password.',
        action: 'open_login',
      };
    }
    return {
      title: 'Google sign-in could not be completed',
      message:
        rawDetail ||
        'Google sign-in could not finish. Please confirm Google OAuth is enabled in Supabase Auth and try again, or sign in with email and password.',
      action: 'open_login',
    };
  }

  return {
    title: isRecovery
      ? 'Could not open password reset link'
      : 'Authentication link could not be completed',
    message:
      rawDetail ||
      'This authentication link was invalid or interrupted. Please try signing in or requesting a new email link.',
    action: isRecovery ? 'open_reset' : 'open_login',
  };
}

/**
 * Detects Supabase's silent existing-account response when email confirmation
 * is enabled: Supabase returns `{ user, session: null, error: null }` with an
 * empty `user.identities` array instead of an error.
 */
export function isDuplicateSignupResponse(
  user?: { identities?: unknown[] | null } | null
): boolean {
  return Boolean(
    user && Array.isArray(user.identities) && user.identities.length === 0
  );
}
