/**
 * @module Auth/AuthService
 * Real Supabase Authentication service: Email/Password Sign-Up, Sign-In,
 * Password Recovery, Google OAuth preparation, and Player Profile synchronization.
 */

import { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from './supabaseClient';

export interface PlayerProfile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  updatedAt: string;
}

export class AuthService {
  public static isConfigured(): boolean {
    return isSupabaseConfigured;
  }

  public static async getCurrentUser(): Promise<User | null> {
    if (!supabase) return null;
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;
    return data.user;
  }

  public static onAuthStateChange(callback: (user: User | null) => void): () => void {
    if (!supabase) {
      return () => {};
    }
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      callback(session?.user ?? null);
    });
    return () => {
      data.subscription.unsubscribe();
    };
  }

  public static async signUpWithEmail(
    email: string,
    password: string,
    displayName: string
  ): Promise<{ user: User | null; requiresEmailConfirmation: boolean }> {
    if (!supabase) {
      throw new Error(
        'Supabase não está configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no ambiente.'
      );
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          display_name: displayName.trim(),
        },
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    if (data.user) {
      await this.upsertPlayerProfile(data.user, displayName.trim());
    }

    return {
      user: data.user,
      requiresEmailConfirmation: !data.session,
    };
  }

  public static async signInWithEmail(email: string, password: string): Promise<User> {
    if (!supabase) {
      throw new Error(
        'Supabase não está configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no ambiente.'
      );
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      throw new Error(error?.message ?? 'Falha ao autenticar no Supabase.');
    }

    await this.upsertPlayerProfile(data.user);
    return data.user;
  }

  public static async sendPasswordReset(email: string): Promise<void> {
    if (!supabase) {
      throw new Error(
        'Supabase não está configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no ambiente.'
      );
    }

    const redirectTo = `${window.location.origin}/`;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo,
    });

    if (error) {
      throw new Error(error.message);
    }
  }

  public static async signInWithGoogle(): Promise<void> {
    if (!supabase) {
      throw new Error(
        'Supabase não está configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no ambiente.'
      );
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });

    if (error) {
      throw new Error(error.message);
    }
  }

  public static async signOut(): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new Error(error.message);
    }
  }

  public static async getPlayerProfile(user: User): Promise<PlayerProfile> {
    const fallbackName =
      (user.user_metadata?.display_name as string | undefined) ||
      user.email?.split('@')[0] ||
      'Caçador das Sombras';

    if (!supabase) {
      return {
        id: user.id,
        email: user.email ?? '',
        displayName: fallbackName,
        updatedAt: new Date().toISOString(),
      };
    }

    const { data } = await supabase
      .from('profiles')
      .select('id, email, display_name, avatar_url, updated_at')
      .eq('id', user.id)
      .maybeSingle();

    if (data) {
      return {
        id: data.id,
        email: data.email ?? user.email ?? '',
        displayName: data.display_name || fallbackName,
        avatarUrl: data.avatar_url ?? undefined,
        updatedAt: data.updated_at,
      };
    }

    return {
      id: user.id,
      email: user.email ?? '',
      displayName: fallbackName,
      updatedAt: new Date().toISOString(),
    };
  }

  private static async upsertPlayerProfile(user: User, displayNameOverride?: string): Promise<void> {
    if (!supabase) return;
    const displayName =
      displayNameOverride ||
      (user.user_metadata?.display_name as string | undefined) ||
      user.email?.split('@')[0] ||
      'Guardião';

    await supabase.from('profiles').upsert(
      {
        id: user.id,
        email: user.email,
        display_name: displayName,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
  }
}
