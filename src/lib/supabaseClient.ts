import { createClient, type SupabaseClient } from '@supabase/supabase-js';

interface ViteEnvMap {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  VITE_SUPABASE_PUBLISHABLE_KEY?: string;
}

function readPublicSupabaseEnv(): { url: string; publicKey: string } {
  const env: ViteEnvMap =
    (import.meta as unknown as { env?: ViteEnvMap }).env ?? {};

  const url = (env.VITE_SUPABASE_URL ?? '').trim();
  const publicKey = (
    env.VITE_SUPABASE_PUBLISHABLE_KEY ??
    env.VITE_SUPABASE_ANON_KEY ??
    ''
  ).trim();

  return { url, publicKey };
}

const { url: SUPABASE_URL, publicKey: SUPABASE_PUBLIC_KEY } =
  readPublicSupabaseEnv();

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
    SUPABASE_PUBLIC_KEY &&
    /^https?:\/\//i.test(SUPABASE_URL)
);

/**
 * Reusable browser Supabase client configured solely with public publishable
 * credentials. Database connection strings, database passwords, service-role
 * keys, and secret API keys are never referenced or allowed in client code.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function getSupabaseConfigStatus(): {
  configured: boolean;
  missingVars: string[];
} {
  const missingVars: string[] = [];
  if (!SUPABASE_URL) missingVars.push('VITE_SUPABASE_URL');
  if (!SUPABASE_PUBLIC_KEY) missingVars.push('VITE_SUPABASE_PUBLISHABLE_KEY');
  return {
    configured: isSupabaseConfigured,
    missingVars,
  };
}
