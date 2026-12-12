import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import type { CharacterId, JlptTrack } from '../types/adventure';
import type { UserProfileRecord } from '../types/auth';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

export interface AuthActionResult<T = void> {
  ok: boolean;
  data?: T;
  error?: string;
  needsEmailConfirmation?: boolean;
}

function mapAuthError(rawMessage?: string): string {
  const msg = (rawMessage ?? '').toLowerCase();
  if (msg.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please check your details and try again.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Please confirm your email address from the verification link we sent you before signing in.';
  }
  if (msg.includes('user already registered')) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (msg.includes('password') && msg.includes('at least')) {
    return 'Please choose a password with at least 6 characters.';
  }
  if (msg.includes('rate limit') || msg.includes('too many requests')) {
    return 'Too many attempts right now. Please wait a minute and try again.';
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
        'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable cloud accounts.',
    };
  }

  const email = params.email.trim();
  const displayName = params.displayName.trim().slice(0, 60) || 'Traveler';

  if (!email || !email.includes('@')) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (params.password.length < 6) {
    return {
      ok: false,
      error: 'Please choose a password with at least 6 characters.',
    };
  }

  const redirectTo =
    typeof window !== 'undefined' ? window.location.origin : undefined;

  const { data, error } = await supabase.auth.signUp({
    email,
    password: params.password,
    options: {
      emailRedirectTo: redirectTo,
      data: {
        display_name: displayName,
      },
    },
  });

  if (error) {
    return { ok: false, error: mapAuthError(error.message) };
  }

  const needsEmailConfirmation = Boolean(data.user && !data.session);
  return {
    ok: true,
    data: { session: data.session ?? null },
    needsEmailConfirmation,
  };
}

export async function signInWithEmail(params: {
  email: string;
  password: string;
}): Promise<AuthActionResult<{ session: Session }>> {
  if (!supabase) {
    return {
      ok: false,
      error:
        'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable cloud accounts.',
    };
  }

  const email = params.email.trim();
  if (!email || !email.includes('@')) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (!params.password) {
    return { ok: false, error: 'Please enter your password.' };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: params.password,
  });

  if (error || !data.session) {
    return { ok: false, error: mapAuthError(error?.message) };
  }

  return { ok: true, data: { session: data.session } };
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
        'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to reset passwords.',
    };
  }

  const email = emailInput.trim();
  if (!email || !email.includes('@')) {
    return { ok: false, error: 'Please enter the email address for your account.' };
  }

  const redirectTo =
    typeof window !== 'undefined' ? window.location.origin : undefined;

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo,
  });

  if (error) {
    return { ok: false, error: mapAuthError(error.message) };
  }

  return { ok: true };
}

export async function fetchOrEnsureUserProfile(
  userId: string,
  fallbackEmail: string,
  metadataDisplayName?: string
): Promise<UserProfileRecord> {
  const defaultName =
    metadataDisplayName?.trim().slice(0, 60) ||
    fallbackEmail.split('@')[0]?.slice(0, 60) ||
    'Traveler';

  const fallbackProfile: UserProfileRecord = {
    id: userId,
    displayName: defaultName,
    avatar: 'mochi',
    preferredLevel: 'Foundation',
  };

  if (!supabase) return fallbackProfile;

  const { data, error } = await supabase
    .from('profiles')
    .select('id, display_name, avatar, preferred_level, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    return fallbackProfile;
  }

  if (data) {
    return {
      id: data.id,
      displayName: data.display_name || defaultName,
      avatar: validateAvatar(data.avatar),
      preferredLevel: validateLevel(data.preferred_level),
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  // Fallback self-heal if profile trigger was not yet installed before signup
  const { data: inserted } = await supabase
    .from('profiles')
    .upsert(
      {
        id: userId,
        display_name: defaultName,
        avatar: 'mochi',
        preferred_level: 'Foundation',
      },
      { onConflict: 'id' }
    )
    .select('id, display_name, avatar, preferred_level, created_at, updated_at')
    .maybeSingle();

  if (!inserted) return fallbackProfile;

  return {
    id: inserted.id,
    displayName: inserted.display_name || defaultName,
    avatar: validateAvatar(inserted.avatar),
    preferredLevel: validateLevel(inserted.preferred_level),
    createdAt: inserted.created_at,
    updatedAt: inserted.updated_at,
  };
}

export async function updateUserProfile(
  userId: string,
  updates: {
    displayName?: string;
    avatar?: CharacterId;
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
  if (updates.avatar) {
    payload.avatar = validateAvatar(updates.avatar);
  }
  if (updates.preferredLevel) {
    payload.preferred_level = validateLevel(updates.preferredLevel);
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', userId)
    .select('id, display_name, avatar, preferred_level, created_at, updated_at')
    .single();

  if (error || !data) {
    return { ok: false, error: mapAuthError(error?.message) };
  }

  return {
    ok: true,
    data: {
      id: data.id,
      displayName: data.display_name,
      avatar: validateAvatar(data.avatar),
      preferredLevel: validateLevel(data.preferred_level),
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    },
  };
}

function validateAvatar(val: unknown): CharacterId {
  if (val === 'mochi' || val === 'hana' || val === 'ren' || val === 'sora') {
    return val;
  }
  return 'mochi';
}

function validateLevel(val: unknown): JlptTrack {
  if (val === 'Foundation' || val === 'N5' || val === 'N4' || val === 'N3') {
    return val;
  }
  return 'Foundation';
}
