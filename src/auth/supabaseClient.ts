/**
 * @module Auth/supabaseClient
 * Configures the official Supabase client using public environment variables.
 * Never invents fake credentials or exposes service_role keys in the browser.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  rawUrl &&
    rawAnonKey &&
    rawUrl.trim().startsWith('https://') &&
    rawAnonKey.trim().length > 20
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl!.trim(), rawAnonKey!.trim(), {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
