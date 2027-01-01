import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { Session } from '@supabase/supabase-js';
import {
  buildAuthRedirectUrl,
  buildCleanReturnUrl,
  isDuplicateSignupResponse,
  normalizeSafeOrigin,
  parseAuthCallbackUrl,
  resolveAppBaseUrl,
} from './authRedirect';
import {
  processAuthCallback,
  signInWithGoogle,
  updateAccountPassword,
  type AuthClientLike,
} from '../services/authService';

const FAKE_SESSION = {
  access_token: 'test-access',
  refresh_token: 'test-refresh',
  expires_in: 3600,
  token_type: 'bearer',
  user: {
    id: 'user-123',
    email: 'yuki@example.com',
    app_metadata: {},
    user_metadata: { display_name: 'Yuki' },
    aud: 'authenticated',
    created_at: '2026-01-01T00:00:00.000Z',
  },
} as unknown as Session;

function createMockClient(
  overrides: Partial<AuthClientLike['auth']> = {}
): AuthClientLike {
  return {
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      exchangeCodeForSession: async () => ({
        data: { session: FAKE_SESSION },
        error: null,
      }),
      verifyOtp: async () => ({
        data: { session: FAKE_SESSION },
        error: null,
      }),
      updateUser: async () => ({ data: { user: FAKE_SESSION.user }, error: null }),
      resend: async () => ({ error: null }),
      ...overrides,
    },
  };
}

describe('Auth redirect URL resolution (no hardcoded localhost)', () => {
  it('uses explicit HTTPS VITE_APP_URL when configured', () => {
    const resolved = resolveAppBaseUrl({
      configuredAppUrl: 'https://koto.example.com/app/',
      windowOrigin: 'https://preview.example.run.app',
    });
    assert.equal(resolved, 'https://koto.example.com');
    assert.equal(
      buildAuthRedirectUrl('signup', {
        configuredAppUrl: 'https://koto.example.com',
      }),
      'https://koto.example.com/?auth_flow=signup'
    );
    assert.equal(
      buildAuthRedirectUrl('recovery', {
        configuredAppUrl: 'https://koto.example.com',
      }),
      'https://koto.example.com/?auth_flow=recovery'
    );
    assert.equal(
      buildAuthRedirectUrl('oauth', {
        configuredAppUrl: 'https://koto.example.com',
      }),
      'https://koto.example.com/?auth_flow=oauth'
    );
  });

  it('prevents stale localhost config from hijacking hosted HTTPS deployments', () => {
    const resolved = resolveAppBaseUrl({
      configuredAppUrl: 'http://localhost:3000',
      windowOrigin: 'https://ais-pre-example.asia-southeast1.run.app',
    });
    assert.equal(resolved, 'https://ais-pre-example.asia-southeast1.run.app');
  });

  it('supports http://localhost:3000 cleanly during local development', () => {
    const resolved = resolveAppBaseUrl({
      configuredAppUrl: '',
      windowOrigin: 'http://localhost:3000',
    });
    assert.equal(resolved, 'http://localhost:3000');
  });

  it('rejects unsafe schemes and non-local insecure HTTP origins', () => {
    assert.equal(normalizeSafeOrigin('javascript:alert(1)'), null);
    assert.equal(normalizeSafeOrigin('data:text/html,hi'), null);
    assert.equal(normalizeSafeOrigin('http://untrusted.example.com'), null);
    assert.equal(normalizeSafeOrigin('not-a-url'), null);
  });
});

describe('Auth callback URL parsing and URL scrubbing', () => {
  it('parses PKCE confirmation and recovery query parameters', () => {
    const signup = parseAuthCallbackUrl({
      pathname: '/',
      search: '?auth_flow=signup&code=pkce-code-1',
      hash: '',
    });
    assert.equal(signup.kind, 'pkce_code');
    assert.equal(signup.flowHint, 'signup');
    assert.equal(signup.code, 'pkce-code-1');

    const recovery = parseAuthCallbackUrl({
      pathname: '/auth/callback',
      search: '?auth_flow=recovery&code=pkce-code-2',
      hash: '',
    });
    assert.equal(recovery.kind, 'pkce_code');
    assert.equal(recovery.flowHint, 'recovery');
    assert.equal(recovery.isCallbackPath, true);
  });

  it('parses OTP token_hash links and expired-link errors in query and hash', () => {
    const otp = parseAuthCallbackUrl({
      pathname: '/auth/confirm',
      search: '?token_hash=hash-xyz&type=recovery',
      hash: '',
    });
    assert.equal(otp.kind, 'token_hash');
    assert.equal(otp.otpType, 'recovery');
    assert.equal(otp.flowHint, 'recovery');

    const expiredQuery = parseAuthCallbackUrl({
      pathname: '/',
      search:
        '?auth_flow=signup&error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired',
      hash: '',
    });
    assert.equal(expiredQuery.kind, 'error');
    assert.equal(expiredQuery.isExpiredLink, true);

    const expiredHash = parseAuthCallbackUrl({
      pathname: '/',
      search: '?auth_flow=recovery',
      hash: '#error=access_denied&error_code=otp_expired',
    });
    assert.equal(expiredHash.kind, 'error');
    assert.equal(expiredHash.isExpiredLink, true);
    assert.equal(expiredHash.flowHint, 'recovery');

    const oauthCode = parseAuthCallbackUrl({
      pathname: '/',
      search: '?auth_flow=oauth&code=google-pkce-code',
      hash: '',
    });
    assert.equal(oauthCode.kind, 'pkce_code');
    assert.equal(oauthCode.flowHint, 'oauth');
    assert.equal(oauthCode.code, 'google-pkce-code');

    const oauthCanceled = parseAuthCallbackUrl({
      pathname: '/',
      search: '?auth_flow=oauth&error=access_denied&error_description=User+denied+access',
      hash: '',
    });
    assert.equal(oauthCanceled.kind, 'error');
    assert.equal(oauthCanceled.flowHint, 'oauth');
    assert.equal(oauthCanceled.error, 'access_denied');
  });

  it('scrubs sensitive auth tokens and normalizes /auth/callback to /', () => {
    assert.equal(
      buildCleanReturnUrl({
        pathname: '/auth/callback',
        search: '?auth_flow=recovery&code=secret&tab=kanji',
        hash: '#access_token=abc&type=recovery',
      }),
      '/?tab=kanji'
    );

    assert.equal(
      buildCleanReturnUrl({
        pathname: '/',
        search: '?error=access_denied&error_code=otp_expired',
        hash: '',
      }),
      '/'
    );
  });

  it('detects Supabase silent duplicate signup responses (empty identities)', () => {
    assert.equal(isDuplicateSignupResponse({ identities: [] }), true);
    assert.equal(
      isDuplicateSignupResponse({ identities: [{ id: 'id-1' }] }),
      false
    );
    assert.equal(isDuplicateSignupResponse(null), false);
  });
});

describe('processAuthCallback & updateAccountPassword flows', () => {
  it('avoids double-consuming PKCE code if detectSessionInUrl already hydrated session', async () => {
    let exchangeCalls = 0;
    const client = createMockClient({
      getSession: async () => ({ data: { session: FAKE_SESSION }, error: null }),
      exchangeCodeForSession: async () => {
        exchangeCalls += 1;
        return { data: { session: FAKE_SESSION }, error: null };
      },
    });

    const outcome = await processAuthCallback(
      { pathname: '/', search: '?auth_flow=signup&code=abc', hash: '' },
      client
    );

    assert.equal(exchangeCalls, 0);
    assert.equal(outcome.handled, true);
    assert.equal(outcome.cleanUrl, '/');
    assert.equal(outcome.notice?.tone, 'success');
    assert.equal(outcome.session?.user.id, 'user-123');
  });

  it('exchanges PKCE recovery code and triggers update_password modal', async () => {
    let exchangedCode: string | null = null;
    const client = createMockClient({
      getSession: async () => ({ data: { session: null }, error: null }),
      exchangeCodeForSession: async (code) => {
        exchangedCode = code;
        return { data: { session: FAKE_SESSION }, error: null };
      },
    });

    const outcome = await processAuthCallback(
      { pathname: '/', search: '?auth_flow=recovery&code=rec-999', hash: '' },
      client
    );

    assert.equal(exchangedCode, 'rec-999');
    assert.equal(outcome.openModalMode, 'update_password');
    assert.equal(outcome.notice?.tone, 'info');
    assert.equal(outcome.cleanUrl, '/');
  });

  it('surfaces clear expired-link guidance when otp_expired arrives in URL', async () => {
    const outcome = await processAuthCallback(
      {
        pathname: '/',
        search:
          '?auth_flow=recovery&error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired',
        hash: '',
      },
      createMockClient()
    );

    assert.equal(outcome.handled, true);
    assert.equal(outcome.cleanUrl, '/');
    assert.equal(outcome.notice?.tone, 'error');
    assert.match(outcome.notice?.title ?? '', /expired/i);
    assert.equal(outcome.notice?.action, 'open_reset');
  });

  it('validates password rules before updating password', async () => {
    const mock = createMockClient();

    const tooShort = await updateAccountPassword('12345', '12345', mock);
    assert.equal(tooShort.ok, false);

    const mismatch = await updateAccountPassword('secret123', 'secret456', mock);
    assert.equal(mismatch.ok, false);
    assert.match(mismatch.error ?? '', /do not match/i);

    const valid = await updateAccountPassword('koto-japan-2026', 'koto-japan-2026', mock);
    assert.equal(valid.ok, true);
  });
});

describe('Google OAuth request, duplicate guard, and callback handling', () => {
  it('constructs a Google PKCE OAuth request with safe redirectTo and select_account prompt', async () => {
    let capturedParams: {
      provider: string;
      options?: { redirectTo?: string; queryParams?: Record<string, string> };
    } | null = null;

    const client = createMockClient({
      signInWithOAuth: async (params) => {
        capturedParams = params;
        return {
          data: {
            provider: 'google',
            url: 'https://project.supabase.co/auth/v1/authorize?provider=google',
          },
          error: null,
        };
      },
    });

    const result = await signInWithGoogle(client, {
      redirectTo: 'https://koto.example.com/?auth_flow=oauth',
    });

    assert.equal(result.ok, true);
    assert.equal(
      result.data?.url,
      'https://project.supabase.co/auth/v1/authorize?provider=google'
    );
    assert.deepEqual(capturedParams, {
      provider: 'google',
      options: {
        redirectTo: 'https://koto.example.com/?auth_flow=oauth',
        queryParams: {
          prompt: 'select_account',
        },
      },
    });
  });

  it('fails honestly when Supabase is unconfigured, redirect URL is missing, provider is disabled, or URL is absent', async () => {
    const unconfigured = await signInWithGoogle(null, {
      redirectTo: 'https://koto.example.com/?auth_flow=oauth',
    });
    assert.equal(unconfigured.ok, false);
    assert.match(unconfigured.error ?? '', /not configured/i);

    const noRedirect = await signInWithGoogle(
      createMockClient({
        signInWithOAuth: async () => ({
          data: { provider: 'google', url: 'https://example.com' },
          error: null,
        }),
      }),
      { redirectTo: '' }
    );
    assert.equal(noRedirect.ok, false);
    assert.match(noRedirect.error ?? '', /safe sign-in return URL/i);

    const disabledProvider = await signInWithGoogle(
      createMockClient({
        signInWithOAuth: async () => ({
          data: { provider: 'google', url: null },
          error: { message: 'Unsupported provider: provider is not enabled' },
        }),
      }),
      { redirectTo: 'https://koto.example.com/?auth_flow=oauth' }
    );
    assert.equal(disabledProvider.ok, false);
    assert.match(disabledProvider.error ?? '', /not enabled in Supabase/i);

    const redirectMismatch = await signInWithGoogle(
      createMockClient({
        signInWithOAuth: async () => ({
          data: { provider: 'google', url: null },
          error: { message: 'redirect_uri_mismatch' },
        }),
      }),
      { redirectTo: 'https://koto.example.com/?auth_flow=oauth' }
    );
    assert.equal(redirectMismatch.ok, false);
    assert.match(redirectMismatch.error ?? '', /redirect URL is not allowed/i);

    const emptyUrl = await signInWithGoogle(
      createMockClient({
        signInWithOAuth: async () => ({
          data: { provider: 'google', url: null },
          error: null,
        }),
      }),
      { redirectTo: 'https://koto.example.com/?auth_flow=oauth' }
    );
    assert.equal(emptyUrl.ok, false);
    assert.match(emptyUrl.error ?? '', /could not start/i);
  });

  it('prevents duplicate concurrent Google OAuth requests and handles thrown network errors', async () => {
    let calls = 0;
    let resolveOAuth!: (value: {
      data: { provider: string; url: string | null };
      error: { message: string } | null;
    }) => void;

    const slowClient = createMockClient({
      signInWithOAuth: () => {
        calls += 1;
        return new Promise((resolve) => {
          resolveOAuth = resolve;
        });
      },
    });

    const first = signInWithGoogle(slowClient, {
      redirectTo: 'https://koto.example.com/?auth_flow=oauth',
    });
    const duplicate = await signInWithGoogle(slowClient, {
      redirectTo: 'https://koto.example.com/?auth_flow=oauth',
    });

    assert.equal(duplicate.ok, false);
    assert.equal(duplicate.duplicateInFlight, true);
    assert.equal(calls, 1);

    resolveOAuth({
      data: { provider: 'google', url: 'https://example.supabase.co/auth/v1/authorize' },
      error: null,
    });
    const firstResult = await first;
    assert.equal(firstResult.ok, true);

    const failingClient = createMockClient({
      signInWithOAuth: async () => {
        throw new Error('Failed to fetch');
      },
    });
    const failed = await signInWithGoogle(failingClient, {
      redirectTo: 'https://koto.example.com/?auth_flow=oauth',
    });
    assert.equal(failed.ok, false);
    assert.match(failed.error ?? '', /Unable to reach Supabase/i);
  });

  it('handles Google OAuth PKCE callbacks, cancellations, and email_change/magiclink OTP links accurately', async () => {
    let exchanges = 0;
    const client = createMockClient({
      getSession: async () => ({ data: { session: null }, error: null }),
      exchangeCodeForSession: async () => {
        exchanges += 1;
        return { data: { session: FAKE_SESSION }, error: null };
      },
    });

    const oauthSuccess = await processAuthCallback(
      { pathname: '/', search: '?auth_flow=oauth&code=g-code-1', hash: '' },
      client
    );
    assert.equal(exchanges, 1);
    assert.equal(oauthSuccess.cleanUrl, '/');
    assert.equal(oauthSuccess.session?.user.id, 'user-123');
    assert.equal(oauthSuccess.notice?.tone, 'success');
    assert.match(oauthSuccess.notice?.title ?? '', /Signed in with Google/i);

    const oauthEmptySession = await processAuthCallback(
      { pathname: '/', search: '?auth_flow=oauth&code=g-code-2', hash: '' },
      createMockClient({
        getSession: async () => ({ data: { session: null }, error: null }),
        exchangeCodeForSession: async () => ({ data: { session: null }, error: null }),
      })
    );
    assert.equal(oauthEmptySession.notice?.tone, 'error');
    assert.equal(oauthEmptySession.notice?.action, 'open_login');

    const oauthCanceled = await processAuthCallback(
      {
        pathname: '/',
        search: '?auth_flow=oauth&error=access_denied&error_description=User+denied+access',
        hash: '',
      },
      client
    );
    assert.equal(oauthCanceled.notice?.tone, 'error');
    assert.match(oauthCanceled.notice?.title ?? '', /canceled/i);
    assert.equal(oauthCanceled.cleanUrl, '/');

    const emailChange = await processAuthCallback(
      { pathname: '/', search: '?token_hash=eh-1&type=email_change', hash: '' },
      client
    );
    assert.equal(emailChange.notice?.tone, 'success');
    assert.match(emailChange.notice?.title ?? '', /Email address updated/i);

    const magicLink = await processAuthCallback(
      { pathname: '/', search: '?token_hash=ml-1&type=magiclink', hash: '' },
      client
    );
    assert.equal(magicLink.notice?.tone, 'success');
    assert.match(magicLink.notice?.title ?? '', /Signed in/i);
  });
});

describe('KOTO branded Supabase email templates', () => {
  it('preserves required Supabase Go variables and contains zero hardcoded localhost links', () => {
    const linkTemplates = [
      'supabase/templates/confirm_signup.html',
      'supabase/templates/reset_password.html',
      'supabase/templates/change_email.html',
      'supabase/templates/magic_link.html',
    ];

    for (const relPath of linkTemplates) {
      const html = fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
      assert.match(html, /\{\{\s*\.ConfirmationURL\s*\}\}/, relPath);
      assert.match(html, /\{\{\s*\.Email\s*\}\}/, relPath);
      assert.match(html, /\{\{\s*\.SiteURL\s*\}\}/, relPath);
      assert.match(html, /KOTO/, relPath);
      assert.match(html, /言/, relPath);
      assert.doesNotMatch(html, /localhost:3000/i, relPath);
    }

    const changeEmailHtml = fs.readFileSync(
      path.resolve(process.cwd(), 'supabase/templates/change_email.html'),
      'utf8'
    );
    assert.match(changeEmailHtml, /\{\{\s*\.NewEmail\s*\}\}/);

    const reauthHtml = fs.readFileSync(
      path.resolve(process.cwd(), 'supabase/templates/reauthenticate.html'),
      'utf8'
    );
    assert.match(reauthHtml, /\{\{\s*\.Token\s*\}\}/);
    assert.match(reauthHtml, /\{\{\s*\.Email\s*\}\}/);
    assert.match(reauthHtml, /\{\{\s*\.SiteURL\s*\}\}/);
    assert.match(reauthHtml, /KOTO/);
    assert.match(reauthHtml, /言/);
    assert.doesNotMatch(reauthHtml, /\{\{\s*\.ConfirmationURL\s*\}\}/);
    assert.doesNotMatch(reauthHtml, /localhost:3000/i);
  });
});
