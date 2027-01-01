import type { AuthChangeEvent, EmailOtpType, Session } from '@supabase/supabase-js';
import type { CharacterId, JlptTrack } from '../types/adventure';
import type {
  AuthCallbackNotice,
  AuthModalMode,
  UserProfileRecord,
} from '../types/auth';
import {
  getConfiguredAppUrl,
  isSupabaseConfigured,
  supabase,
} from '../lib/supabaseClient';
import {
  buildAuthRedirectUrl,
  buildCleanReturnUrl,
  isDuplicateSignupResponse,
  isExpiredAuthError,
  mapCallbackErrorNotice,
  parseAuthCallbackUrl,
  type AuthFlowType,
  type UrlLike,
} from '../utils/authRedirect';

export interface AuthActionResult<T = void> {
  ok: boolean;
  data?: T;
  error?: string;
  needsEmailConfirmation?: boolean;
  alreadyRegistered?: boolean;
  emailNotConfirmed?: boolean;
  duplicateInFlight?: boolean;
}

export interface AuthCallbackOutcome {
  handled: boolean;
  cleanUrl?: string;
  openModalMode?: AuthModalMode;
  notice?: AuthCallbackNotice;
  session?: Session | null;
}

export interface AuthClientLike {
  auth: {
    getSession: () => Promise<{
      data: { session: Session | null };
      error: { message: string } | null;
    }>;
    exchangeCodeForSession: (code: string) => Promise<{
      data: { session: Session | null };
      error: { message: string; code?: string } | null;
    }>;
    verifyOtp: (params: { token_hash: string; type: EmailOtpType }) => Promise<{
      data: { session: Session | null };
      error: { message: string; code?: string } | null;
    }>;
    updateUser: (attributes: { password: string }) => Promise<{
      data: { user: unknown };
      error: { message: string; code?: string } | null;
    }>;
    resend: (params: {
      type: 'signup';
      email: string;
      options?: { emailRedirectTo?: string };
    }) => Promise<{
      error: { message: string; code?: string } | null;
    }>;
    signInWithOAuth?: (params: {
      provider: 'google';
      options?: {
        redirectTo?: string;
        queryParams?: Record<string, string>;
      };
    }) => Promise<{
      data: { provider: string; url: string | null };
      error: { message: string; code?: string } | null;
    }>;
  };
}

/**
 * Tracks active auth requests by `action:email` so double-clicks or impatient
 * retries cannot fire duplicate signup, resend, or recovery emails.
 */
const inFlightAuthRequests = new Set<string>();

function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function getAuthRedirectUrl(flow: AuthFlowType): string | undefined {
  return buildAuthRedirectUrl(flow, {
    configuredAppUrl: getConfiguredAppUrl(),
    windowOrigin:
      typeof window !== 'undefined' ? window.location.origin : undefined,
  });
}

export function mapAuthError(rawMessage?: string): string {
  const msg = (rawMessage ?? '').toLowerCase();
  if (msg.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please check your details and try again.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Please confirm your email address from the verification link we sent you before signing in.';
  }
  if (
    msg.includes('user already registered') ||
    msg.includes('already been registered') ||
    msg.includes('already exists')
  ) {
    return 'An account with this email already exists. Try logging in or resetting your password.';
  }
  if (
    msg.includes('new password should be different') ||
    msg.includes('same password')
  ) {
    return 'Please choose a new password that is different from your previous password.';
  }
  if (msg.includes('password') && msg.includes('at least')) {
    return 'Please choose a password with at least 6 characters.';
  }
  if (
    msg.includes('auth session missing') ||
    msg.includes('session_not_found') ||
    msg.includes('expired')
  ) {
    return 'Your recovery link has expired or is no longer active. Please request a fresh password reset email.';
  }
  if (
    msg.includes('rate limit') ||
    msg.includes('too many requests') ||
    msg.includes('security purposes') ||
    msg.includes('for security purposes')
  ) {
    return 'Too many requests right now. Please wait a minute before trying again.';
  }
  if (
    msg.includes('provider is not enabled') ||
    msg.includes('unsupported provider')
  ) {
    return 'Google sign-in is not enabled in Supabase yet. Use email and password, or enable the Google provider in Supabase Dashboard → Authentication → Providers.';
  }
  if (
    msg.includes('redirect_uri_mismatch') ||
    msg.includes('redirect url') ||
    msg.includes('invalid redirect')
  ) {
    return 'Google sign-in redirect URL is not allowed yet. Verify your Supabase URL Configuration and Google OAuth callback URL.';
  }
  if (msg.includes('access_denied') || msg.includes('user denied')) {
    return 'Google sign-in was canceled before completing. Your progress stays safely saved on this device.';
  }
  if (msg.includes('failed to fetch') || msg.includes('network')) {
    return 'Unable to reach Supabase right now. Your progress stays safely saved on this device.';
  }
  return rawMessage || 'Something went wrong while communicating with Supabase.';
}

export function isAuthUnavailable(): boolean {
  return !isSupabaseConfigured || !supabase;
}

export async function getCurrentSession(): Promise<Session | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) return null;
  return data.session ?? null;
}

export function subscribeToAuthChanges(
  callback: (event: AuthChangeEvent, session: Session | null) => void
): () => void {
  if (!supabase) return () => {};
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(callback);
  return () => subscription.unsubscribe();
}

export async function signUpWithEmail(params: {
  email: string;
  password: string;
  displayName: string;
}): Promise<AuthActionResult<{ session: Session | null }>> {
  if (!supabase) {
    return {
      ok: false,
      error:
        'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to enable cloud accounts.',
    };
  }

  const email = normalizeEmail(params.email);
  const displayName = params.displayName.trim().slice(0, 60) || 'Traveler';

  if (!isValidEmail(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (params.password.length < 6) {
    return {
      ok: false,
      error: 'Please choose a password with at least 6 characters.',
    };
  }

  const lockKey = `signup:${email}`;
  if (inFlightAuthRequests.has(lockKey)) {
    return {
      ok: false,
      duplicateInFlight: true,
      error: 'Your signup request is already being processed. Please wait a moment.',
    };
  }

  inFlightAuthRequests.add(lockKey);
  try {
    const redirectTo = getAuthRedirectUrl('signup');

    const { data, error } = await supabase.auth.signUp({
      email,
      password: params.password,
      options: {
        emailRedirectTo: redirectTo,
        data: {
          display_name: displayName,
          avatar_url: 'mochi',
        },
      },
    });

    if (error) {
      const lower = error.message.toLowerCase();
      const alreadyRegistered =
        lower.includes('already registered') || lower.includes('already exists');
      return {
        ok: false,
        alreadyRegistered,
        error: mapAuthError(error.message),
      };
    }

    // Supabase returns a user with empty identities[] when email confirmation is
    // enabled and the email is already registered, preventing silent confusion.
    if (isDuplicateSignupResponse(data.user)) {
      return {
        ok: false,
        alreadyRegistered: true,
        error:
          'An account with this email already exists. Try logging in or resetting your password.',
      };
    }

    const needsEmailConfirmation = Boolean(data.user && !data.session);
    return {
      ok: true,
      data: { session: data.session ?? null },
      needsEmailConfirmation,
    };
  } finally {
    inFlightAuthRequests.delete(lockKey);
  }
}

export async function resendConfirmationEmail(
  emailInput: string,
  clientOverride?: AuthClientLike | null
): Promise<AuthActionResult> {
  const client = clientOverride ?? (supabase as AuthClientLike | null);
  if (!client) {
    return {
      ok: false,
      error:
        'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to resend verification emails.',
    };
  }

  const email = normalizeEmail(emailInput);
  if (!isValidEmail(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  const lockKey = `resend:${email}`;
  if (inFlightAuthRequests.has(lockKey)) {
    return {
      ok: false,
      duplicateInFlight: true,
      error: 'A confirmation email request is already in progress.',
    };
  }

  inFlightAuthRequests.add(lockKey);
  try {
    const redirectTo = getAuthRedirectUrl('signup');
    const { error } = await client.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: redirectTo,
      },
    });

    if (error) {
      return { ok: false, error: mapAuthError(error.message) };
    }
    return { ok: true };
  } finally {
    inFlightAuthRequests.delete(lockKey);
  }
}

export async function signInWithEmail(params: {
  email: string;
  password: string;
}): Promise<AuthActionResult<{ session: Session }>> {
  if (!supabase) {
    return {
      ok: false,
      error:
        'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to enable cloud accounts.',
    };
  }

  const email = normalizeEmail(params.email);
  if (!isValidEmail(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (!params.password) {
    return { ok: false, error: 'Please enter your password.' };
  }

  const lockKey = `login:${email}`;
  if (inFlightAuthRequests.has(lockKey)) {
    return {
      ok: false,
      duplicateInFlight: true,
      error: 'Signing you in now. Please wait a moment.',
    };
  }

  inFlightAuthRequests.add(lockKey);
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: params.password,
    });

    if (error || !data.session) {
      const lower = (error?.message ?? '').toLowerCase();
      return {
        ok: false,
        emailNotConfirmed: lower.includes('email not confirmed'),
        error: mapAuthError(error?.message),
      };
    }

    return { ok: true, data: { session: data.session } };
  } finally {
    inFlightAuthRequests.delete(lockKey);
  }
}

export async function signInWithGoogle(
  clientOverride?: AuthClientLike | null,
  options?: { redirectTo?: string }
): Promise<AuthActionResult<{ url: string | null }>> {
  const client =
    clientOverride !== undefined
      ? clientOverride
      : (supabase as AuthClientLike | null);

  if (!client || typeof client.auth.signInWithOAuth !== 'function') {
    return {
      ok: false,
      error:
        'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to enable Google sign-in.',
    };
  }

  const lockKey = 'oauth:google';
  if (inFlightAuthRequests.has(lockKey)) {
    return {
      ok: false,
      duplicateInFlight: true,
      error: 'Google sign-in is already opening. Please wait a moment.',
    };
  }

  const redirectTo =
    options?.redirectTo !== undefined
      ? options.redirectTo
      : getAuthRedirectUrl('oauth');

  if (!redirectTo) {
    return {
      ok: false,
      error:
        'Unable to determine a safe sign-in return URL. Set VITE_APP_URL to your HTTPS application origin.',
    };
  }

  inFlightAuthRequests.add(lockKey);
  try {
    const { data, error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        queryParams: {
          prompt: 'select_account',
        },
      },
    });

    if (error) {
      return {
        ok: false,
        error: mapAuthError(error.message),
      };
    }

    if (!data?.url) {
      return {
        ok: false,
        error:
          'Google sign-in could not start. Confirm Google OAuth is enabled in your Supabase project.',
      };
    }

    return { ok: true, data: { url: data.url } };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return { ok: false, error: mapAuthError(message) };
  } finally {
    inFlightAuthRequests.delete(lockKey);
  }
}

export async function signOutAccount(): Promise<AuthActionResult> {
  if (!supabase) return { ok: true };
  const { error } = await supabase.auth.signOut();
  if (error) {
    return { ok: false, error: mapAuthError(error.message) };
  }
  return { ok: true };
}

export async function sendPasswordResetEmail(
  emailInput: string
): Promise<AuthActionResult> {
  if (!supabase) {
    return {
      ok: false,
      error:
        'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to reset passwords.',
    };
  }

  const email = normalizeEmail(emailInput);
  if (!isValidEmail(email)) {
    return {
      ok: false,
      error: 'Please enter the email address for your account.',
    };
  }

  const lockKey = `reset:${email}`;
  if (inFlightAuthRequests.has(lockKey)) {
    return {
      ok: false,
      duplicateInFlight: true,
      error: 'Sending your password reset link now. Please wait a moment.',
    };
  }

  inFlightAuthRequests.add(lockKey);
  try {
    const redirectTo = getAuthRedirectUrl('recovery');

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    });

    if (error) {
      return { ok: false, error: mapAuthError(error.message) };
    }

    return { ok: true };
  } finally {
    inFlightAuthRequests.delete(lockKey);
  }
}

export async function updateAccountPassword(
  newPassword: string,
  confirmPassword: string,
  clientOverride?: AuthClientLike | null
): Promise<AuthActionResult> {
  const client = clientOverride ?? (supabase as AuthClientLike | null);
  if (!client) {
    return {
      ok: false,
      error:
        'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to update your password.',
    };
  }

  if (newPassword.length < 6) {
    return {
      ok: false,
      error: 'Please choose a password with at least 6 characters.',
    };
  }
  if (newPassword !== confirmPassword) {
    return {
      ok: false,
      error: 'Passwords do not match. Please enter the same password twice.',
    };
  }

  const lockKey = 'update_password:active';
  if (inFlightAuthRequests.has(lockKey)) {
    return {
      ok: false,
      duplicateInFlight: true,
      error: 'Updating your password now. Please wait a moment.',
    };
  }

  inFlightAuthRequests.add(lockKey);
  try {
    const { error } = await client.auth.updateUser({
      password: newPassword,
    });
    if (error) {
      return { ok: false, error: mapAuthError(error.message) };
    }
    return { ok: true };
  } finally {
    inFlightAuthRequests.delete(lockKey);
  }
}

/**
 * Processes incoming Supabase Auth callback URLs (PKCE `?code=...`,
 * `?token_hash=...&type=...`, implicit `#access_token=...`, and expired/error
 * links). Safely cooperates with `detectSessionInUrl: true` to avoid
 * double-consuming single-use PKCE codes.
 */
export async function processAuthCallback(
  urlLike: UrlLike,
  clientOverride?: AuthClientLike | null
): Promise<AuthCallbackOutcome> {
  const parsed = parseAuthCallbackUrl(urlLike);
  if (parsed.kind === 'none') {
    if (parsed.hasSensitiveParams) {
      return {
        handled: true,
        cleanUrl: buildCleanReturnUrl(urlLike),
      };
    }
    return { handled: false };
  }

  const cleanUrl = buildCleanReturnUrl(urlLike);

  if (parsed.kind === 'error') {
    const mapped = mapCallbackErrorNotice(parsed);
    return {
      handled: true,
      cleanUrl,
      notice: {
        tone: 'error',
        title: mapped.title,
        message: mapped.message,
        action: mapped.action,
        actionLabel:
          mapped.action === 'open_reset'
            ? 'Request New Reset Link'
            : 'Open Sign In',
      },
    };
  }

  const client = clientOverride ?? (supabase as AuthClientLike | null);
  if (!client) {
    return {
      handled: true,
      cleanUrl,
      notice: {
        tone: 'error',
        title: 'Cloud authentication is not configured',
        message:
          'This link could not be verified because VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are not configured for this environment.',
      },
    };
  }

  if (parsed.kind === 'token_hash' && parsed.tokenHash && parsed.otpType) {
    const { data, error } = await client.auth.verifyOtp({
      token_hash: parsed.tokenHash,
      type: parsed.otpType,
    });

    if (error) {
      const expired = isExpiredAuthError(error.code, error.message);
      const isRecovery = parsed.otpType === 'recovery';
      return {
        handled: true,
        cleanUrl,
        notice: {
          tone: 'error',
          title: expired
            ? isRecovery
              ? 'Password reset link expired'
              : 'Verification link expired'
            : 'Link verification failed',
          message: expired
            ? isRecovery
              ? 'This password reset link has expired or was already used. Request a fresh reset link to continue.'
              : 'This verification link has expired or was already used. Sign in or request a new confirmation email.'
            : mapAuthError(error.message),
          action: isRecovery ? 'open_reset' : 'open_login',
          actionLabel: isRecovery ? 'Request New Reset Link' : 'Open Sign In',
        },
      };
    }

    if (parsed.otpType === 'recovery') {
      return {
        handled: true,
        cleanUrl,
        session: data.session ?? null,
        openModalMode: 'update_password',
        notice: {
          tone: 'info',
          title: 'Choose a new password',
          message:
            'Your recovery link was verified. Set a new password below to secure your KOTO account.',
          action: 'open_update_password',
          actionLabel: 'Set New Password',
        },
      };
    }

    if (parsed.otpType === 'email_change') {
      return {
        handled: true,
        cleanUrl,
        session: data.session ?? null,
        notice: {
          tone: 'success',
          title: 'Email address updated',
          message:
            'Your new email address has been confirmed and linked to your KOTO account.',
        },
      };
    }

    if (parsed.otpType === 'magiclink') {
      return {
        handled: true,
        cleanUrl,
        session: data.session ?? null,
        notice: {
          tone: 'success',
          title: 'Signed in! Welcome to KOTO',
          message: data.session
            ? 'Your one-time sign-in link was verified. Your progress will now sync across devices.'
            : 'This sign-in link was verified. Sign in anytime to continue syncing your progress.',
          action: data.session ? undefined : 'open_login',
          actionLabel: data.session ? undefined : 'Log In',
        },
      };
    }

    return {
      handled: true,
      cleanUrl,
      session: data.session ?? null,
      notice: {
        tone: 'success',
        title: 'Email confirmed! Welcome to KOTO',
        message: data.session
          ? 'Your account is verified and signed in. Your Japanese adventure will now sync across devices.'
          : 'Your email address is verified. Sign in with your email and password to sync your progress.',
        action: data.session ? undefined : 'open_login',
        actionLabel: data.session ? undefined : 'Log In Now',
      },
    };
  }

  if (parsed.kind === 'pkce_code' && parsed.code) {
    // First wait for Supabase's built-in detectSessionInUrl initialization
    // so we never double-consume a single-use PKCE authorization code.
    const initial = await client.auth.getSession();
    let activeSession = initial.data.session ?? null;

    if (!activeSession) {
      const exchanged = await client.auth.exchangeCodeForSession(parsed.code);
      if (exchanged.error) {
        const expired = isExpiredAuthError(
          exchanged.error.code,
          exchanged.error.message
        );
        const isRecovery = parsed.flowHint === 'recovery';
        const isOAuth = parsed.flowHint === 'oauth';
        return {
          handled: true,
          cleanUrl,
          notice: {
            tone: 'error',
            title: isOAuth
              ? expired
                ? 'Google sign-in link expired'
                : 'Could not complete Google sign-in'
              : expired
                ? isRecovery
                  ? 'Password reset link expired'
                  : 'Verification link expired'
                : 'Could not complete sign-in link',
            message: isOAuth
              ? expired
                ? 'This Google sign-in callback expired or was already used. Please try Continue with Google again.'
                : mapAuthError(exchanged.error.message)
              : expired
                ? isRecovery
                  ? 'This password reset link expired or was opened in a different browser. Request a fresh reset link to continue.'
                  : 'This verification link expired or was already used. Try logging in or requesting a new confirmation email.'
                : mapAuthError(exchanged.error.message),
            action: isRecovery ? 'open_reset' : 'open_login',
            actionLabel: isRecovery ? 'Request New Reset Link' : 'Open Sign In',
          },
        };
      }
      activeSession = exchanged.data.session ?? null;
    }

    if (parsed.flowHint === 'recovery') {
      return {
        handled: true,
        cleanUrl,
        session: activeSession,
        openModalMode: 'update_password',
        notice: {
          tone: 'info',
          title: 'Choose a new password',
          message:
            'Your recovery link was verified. Set your new password to continue your KOTO journey.',
          action: 'open_update_password',
          actionLabel: 'Set New Password',
        },
      };
    }

    if (parsed.flowHint === 'oauth') {
      if (!activeSession) {
        return {
          handled: true,
          cleanUrl,
          notice: {
            tone: 'error',
            title: 'Google sign-in could not be restored',
            message:
              'Your Google sign-in session could not be restored. Please try Continue with Google again.',
            action: 'open_login',
            actionLabel: 'Open Sign In',
          },
        };
      }
      return {
        handled: true,
        cleanUrl,
        session: activeSession,
        notice: {
          tone: 'success',
          title: 'Signed in with Google! Welcome to KOTO',
          message:
            'Your Google account is connected. Your Japanese adventure will now sync across devices.',
        },
      };
    }

    return {
      handled: true,
      cleanUrl,
      session: activeSession,
      notice: {
        tone: 'success',
        title: 'Email confirmed! Welcome to KOTO',
        message: activeSession
          ? 'Your account is verified and signed in. Your progress will now sync to the cloud.'
          : 'Your email has been verified. Log in anytime to sync your Japanese journey.',
        action: activeSession ? undefined : 'open_login',
        actionLabel: activeSession ? undefined : 'Log In',
      },
    };
  }

  // Implicit hash token fallback (#access_token=...&type=recovery|signup)
  const { data } = await client.auth.getSession();
  const isRecovery =
    parsed.flowHint === 'recovery' || parsed.hashType === 'recovery';

  if (isRecovery) {
    return {
      handled: true,
      cleanUrl,
      session: data.session ?? null,
      openModalMode: 'update_password',
      notice: {
        tone: 'info',
        title: 'Choose a new password',
        message:
          'Your recovery link was verified. Enter a new password to complete your reset.',
        action: 'open_update_password',
        actionLabel: 'Set New Password',
      },
    };
  }

  if (data.session) {
    if (parsed.flowHint === 'oauth') {
      return {
        handled: true,
        cleanUrl,
        session: data.session,
        notice: {
          tone: 'success',
          title: 'Signed in with Google! Welcome to KOTO',
          message:
            'Your Google account is connected. Your Japanese adventure is now syncing to the cloud.',
        },
      };
    }
    return {
      handled: true,
      cleanUrl,
      session: data.session,
      notice: {
        tone: 'success',
        title: 'Email confirmed! Welcome to KOTO',
        message:
          'Your account is verified and signed in. Your Japanese adventure is now syncing to the cloud.',
      },
    };
  }

  return {
    handled: true,
    cleanUrl,
    notice: {
      tone: 'error',
      title: 'Verification link expired',
      message:
        'This authentication link could not be restored. Please sign in or request a fresh email link.',
      action: 'open_login',
      actionLabel: 'Open Sign In',
    },
  };
}

export type ProfileFetchStatus =
  | 'retrieved'
  | 'self_healed'
  | 'not_configured'
  | 'select_error'
  | 'upsert_error';

export interface ProfileFetchResult {
  profile: UserProfileRecord;
  fallbackUsed: boolean;
  status?: ProfileFetchStatus;
  error?: string;
}

interface ProfileRow {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  preferred_level: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ProfileClientLike {
  from: (table: 'profiles') => {
    select: (columns: string) => {
      eq: (column: string, value: string) => {
        maybeSingle: () => Promise<{
          data: ProfileRow | null;
          error: { message: string; code?: string } | null;
        }>;
      };
    };
    upsert: (
      values: {
        id: string;
        display_name: string;
        avatar_url: string;
        preferred_level: string;
      },
      options: { onConflict: string }
    ) => {
      select: (columns: string) => {
        maybeSingle: () => Promise<{
          data: ProfileRow | null;
          error: { message: string; code?: string } | null;
        }>;
      };
    };
  };
}

export async function fetchOrEnsureUserProfileResult(
  userId: string,
  fallbackEmail: string,
  metadataDisplayName?: string,
  clientOverride?: ProfileClientLike | null
): Promise<ProfileFetchResult> {
  const defaultName =
    metadataDisplayName?.trim().slice(0, 60) ||
    fallbackEmail.split('@')[0]?.slice(0, 60) ||
    'Traveler';

  const fallbackProfile: UserProfileRecord = {
    id: userId,
    displayName: defaultName,
    avatarUrl: 'mochi',
    preferredLevel: 'Foundation',
  };

  const client =
    clientOverride !== undefined
      ? clientOverride
      : (supabase as unknown as ProfileClientLike | null);

  if (!client) {
    return {
      profile: fallbackProfile,
      fallbackUsed: true,
      status: 'not_configured',
      error: 'Supabase is not configured.',
    };
  }

  const { data, error } = await client
    .from('profiles')
    .select('id, display_name, avatar_url, preferred_level, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    return {
      profile: fallbackProfile,
      fallbackUsed: true,
      status: 'select_error',
      error: `Could not load user profile: ${error.message}`,
    };
  }

  if (data) {
    return {
      fallbackUsed: false,
      status: 'retrieved',
      profile: {
        id: data.id,
        displayName: data.display_name || defaultName,
        avatarUrl: sanitizeAvatarUrl(data.avatar_url),
        preferredLevel: validateLevel(data.preferred_level),
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      },
    };
  }

  // Fallback self-heal if profile trigger was not yet installed before signup
  const { data: inserted, error: insertError } = await client
    .from('profiles')
    .upsert(
      {
        id: userId,
        display_name: defaultName,
        avatar_url: 'mochi',
        preferred_level: 'Foundation',
      },
      { onConflict: 'id' }
    )
    .select('id, display_name, avatar_url, preferred_level, created_at, updated_at')
    .maybeSingle();

  if (insertError) {
    return {
      profile: fallbackProfile,
      fallbackUsed: true,
      status: 'upsert_error',
      error: `Could not create missing user profile: ${insertError.message}`,
    };
  }

  if (!inserted) {
    return {
      profile: fallbackProfile,
      fallbackUsed: true,
      status: 'upsert_error',
      error: 'User profile record was not returned after creation.',
    };
  }

  return {
    fallbackUsed: false,
    status: 'self_healed',
    profile: {
      id: inserted.id,
      displayName: inserted.display_name || defaultName,
      avatarUrl: sanitizeAvatarUrl(inserted.avatar_url),
      preferredLevel: validateLevel(inserted.preferred_level),
      createdAt: inserted.created_at,
      updatedAt: inserted.updated_at,
    },
  };
}

export async function fetchOrEnsureUserProfile(
  userId: string,
  fallbackEmail: string,
  metadataDisplayName?: string
): Promise<UserProfileRecord> {
  const result = await fetchOrEnsureUserProfileResult(
    userId,
    fallbackEmail,
    metadataDisplayName
  );
  return result.profile;
}

export async function updateUserProfile(
  userId: string,
  updates: {
    displayName?: string;
    avatarUrl?: string;
    preferredLevel?: JlptTrack;
  }
): Promise<AuthActionResult<UserProfileRecord>> {
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }

  const payload: Record<string, string> = {};
  if (typeof updates.displayName === 'string') {
    const clean = updates.displayName.trim().slice(0, 60);
    if (!clean) {
      return { ok: false, error: 'Display name cannot be empty.' };
    }
    payload.display_name = clean;
  }
  if (typeof updates.avatarUrl === 'string') {
    payload.avatar_url = sanitizeAvatarUrl(updates.avatarUrl);
  }
  if (updates.preferredLevel) {
    payload.preferred_level = validateLevel(updates.preferredLevel);
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', userId)
    .select('id, display_name, avatar_url, preferred_level, created_at, updated_at')
    .single();

  if (error || !data) {
    return { ok: false, error: mapAuthError(error?.message) };
  }

  return {
    ok: true,
    data: {
      id: data.id,
      displayName: data.display_name,
      avatarUrl: sanitizeAvatarUrl(data.avatar_url),
      preferredLevel: validateLevel(data.preferred_level),
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    },
  };
}

export function sanitizeAvatarUrl(val: unknown): string {
  if (typeof val !== 'string') return 'mochi';
  const trimmed = val.trim();
  if (
    trimmed === 'mochi' ||
    trimmed === 'hana' ||
    trimmed === 'ren' ||
    trimmed === 'sora'
  ) {
    return trimmed;
  }
  if (trimmed.length <= 500 && /^https:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return 'mochi';
}

export function resolveAvatarCharacter(avatarUrl?: string | null): CharacterId {
  if (
    avatarUrl === 'mochi' ||
    avatarUrl === 'hana' ||
    avatarUrl === 'ren' ||
    avatarUrl === 'sora'
  ) {
    return avatarUrl;
  }
  return 'mochi';
}

function validateLevel(val: unknown): JlptTrack {
  if (val === 'Foundation' || val === 'N5' || val === 'N4' || val === 'N3') {
    return val;
  }
  return 'Foundation';
}
