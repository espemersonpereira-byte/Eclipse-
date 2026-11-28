/**
 * @module UI/AuthModal
 * Delivery Item 3: Tela de Login, Cadastro por E-mail/Senha, Recuperação de Senha,
 * Preparação para Login Google e Perfil do Jogador no Supabase.
 * Never fakes authentication when environment credentials are unconfigured.
 */

import React, { useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { AlertCircle, CheckCircle2, Cloud, KeyRound, LogOut, Mail, ShieldCheck, UserPlus, X } from 'lucide-react';
import { AuthService, PlayerProfile } from '../auth/AuthService';
import { isSupabaseConfigured } from '../auth/supabaseClient';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onAuthSuccess: (user: User | null) => void;
}

type AuthMode = 'login' | 'signup' | 'reset';

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [profile, setProfile] = useState<PlayerProfile | null>(null);

  useEffect(() => {
    if (currentUser) {
      AuthService.getPlayerProfile(currentUser).then(setProfile).catch(() => {});
    } else {
      setProfile(null);
    }
  }, [currentUser]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        const user = await AuthService.signInWithEmail(email, password);
        onAuthSuccess(user);
        setStatusMsg('Sessão iniciada com sucesso no Supabase.');
      } else if (mode === 'signup') {
        const { user, requiresEmailConfirmation } = await AuthService.signUpWithEmail(
          email,
          password,
          displayName || 'Guardião do Eclipse'
        );
        if (requiresEmailConfirmation) {
          setStatusMsg('Cadastro realizado! Verifique a caixa de entrada do seu e-mail para confirmar a conta.');
        } else {
          onAuthSuccess(user);
          setStatusMsg('Conta criada e autenticada com sucesso.');
        }
      } else if (mode === 'reset') {
        await AuthService.sendPasswordReset(email);
        setStatusMsg('Instruções de recuperação de senha enviadas para o seu e-mail.');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro inesperado na autenticação.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await AuthService.signInWithGoogle();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Falha ao iniciar OAuth com Google.');
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setLoading(true);
    try {
      await AuthService.signOut();
      onAuthSuccess(null);
      setStatusMsg('Sessão encerrada. Seus salvamentos locais no IndexedDB permanecem intactos.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao sair.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-lg border border-[#c89d45]/45 bg-[#120e1c] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <Cloud className="w-5 h-5 text-[#c89d45]" />
            <h2 className="font-display text-lg font-bold text-[#f5f0e6]">
              Conta do Jogador e Sincronização Supabase
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#a89f91] hover:bg-white/10 hover:text-white"
            aria-label="Fechar janela de autenticação"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Transparent Configuration Status Banner */}
        {!isSupabaseConfigured && (
          <div className="mt-4 rounded-md border border-amber-500/40 bg-amber-950/30 p-3.5 text-xs text-amber-200 leading-relaxed">
            <div className="flex items-center gap-2 font-semibold text-amber-300 mb-1">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Variáveis do Supabase Aguardando Configuração</span>
            </div>
            <p>
              Para ativar a autenticação e a sincronização na nuvem, configure{' '}
              <code className="font-mono-tabular text-white">VITE_SUPABASE_URL</code> e{' '}
              <code className="font-mono-tabular text-white">VITE_SUPABASE_ANON_KEY</code> no ambiente e execute o script{' '}
              <code className="font-mono-tabular text-white">supabase/schema.sql</code> no editor SQL do seu projeto Supabase. Enquanto isso, todo o progresso funciona 100% localmente via IndexedDB.
            </p>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-md border border-red-500/40 bg-red-950/40 p-3 text-xs text-red-200">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {statusMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-md border border-emerald-500/40 bg-emerald-950/40 p-3 text-xs text-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* Authenticated Player Profile View */}
        {currentUser ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-md border border-white/10 bg-[#0c0914] p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#c89d45] bg-[#1a132b] font-display text-base font-bold text-[#c89d45]">
                  {(profile?.displayName || currentUser.email || 'G')[0].toUpperCase()}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    {profile?.displayName || 'Guardião do Eclipse'}
                  </h3>
                  <p className="text-xs text-[#a89f91]">{currentUser.email}</p>
                </div>
              </div>
              <div className="mt-3 border-t border-white/10 pt-3 text-xs text-[#bfb5a4] flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                  Row Level Security (RLS) Ativo
                </span>
                <span className="font-mono-tabular text-[#8f8575]">
                  ID: {currentUser.id.slice(0, 8)}...
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleSignOut}
                disabled={loading}
                className="flex items-center gap-2 rounded-md border border-red-500/40 bg-red-950/30 px-4 py-2 text-xs font-semibold text-red-200 hover:bg-red-900/40 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Encerrar Sessão</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-md bg-[#991b1b] px-5 py-2 text-xs font-semibold text-white hover:bg-[#b91c1c] transition-colors cursor-pointer"
              >
                Concluir
              </button>
            </div>
          </div>
        ) : (
          /* Unauthenticated Login / Sign-Up / Reset Forms */
          <div className="mt-5">
            <div className="flex items-center gap-1 rounded-md bg-[#0c0914] p-1 border border-white/10 mb-4">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                  setStatusMsg(null);
                }}
                className={`flex-1 rounded py-1.5 text-xs font-medium transition-colors ${
                  mode === 'login' ? 'bg-[#991b1b] text-white' : 'text-[#a89f91] hover:text-white'
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMsg(null);
                  setStatusMsg(null);
                }}
                className={`flex-1 rounded py-1.5 text-xs font-medium transition-colors ${
                  mode === 'signup' ? 'bg-[#991b1b] text-white' : 'text-[#a89f91] hover:text-white'
                }`}
              >
                Cadastrar
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('reset');
                  setErrorMsg(null);
                  setStatusMsg(null);
                }}
                className={`flex-1 rounded py-1.5 text-xs font-medium transition-colors ${
                  mode === 'reset' ? 'bg-[#991b1b] text-white' : 'text-[#a89f91] hover:text-white'
                }`}
              >
                Recuperar Senha
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'signup' && (
                <div>
                  <label className="block text-xs font-medium text-[#cfc6b6] mb-1">
                    Nome do Guardião (Perfil)
                  </label>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Ex: Kaelen de Valtherion"
                    className="w-full rounded-md border border-white/15 bg-[#0c0914] px-3 py-2 text-sm text-white placeholder-[#6e6659] focus:border-[#c89d45] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#cfc6b6] mb-1">
                  E-mail
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8f8575] absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="guardiao@valtherion.com"
                    className="w-full rounded-md border border-white/15 bg-[#0c0914] pl-9 pr-3 py-2 text-sm text-white placeholder-[#6e6659] focus:border-[#c89d45] focus:outline-none"
                  />
                </div>
              </div>

              {mode !== 'reset' && (
                <div>
                  <label className="block text-xs font-medium text-[#cfc6b6] mb-1">
                    Senha
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#8f8575] absolute left-3 top-2.5" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Mínimo de 6 caracteres"
                      className="w-full rounded-md border border-white/15 bg-[#0c0914] pl-9 pr-3 py-2 text-sm text-white placeholder-[#6e6659] focus:border-[#c89d45] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !isSupabaseConfigured}
                className="w-full flex items-center justify-center gap-2 rounded-md border border-[#c89d45]/60 bg-[#991b1b] py-2.5 text-xs font-semibold text-white hover:bg-[#b91c1c] disabled:opacity-45 transition-colors cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>
                  {loading
                    ? 'Processando...'
                    : mode === 'login'
                    ? 'Entrar com E-mail e Senha'
                    : mode === 'signup'
                    ? 'Criar Conta no Supabase'
                    : 'Enviar Link de Recuperação'}
                </span>
              </button>
            </form>

            <div className="mt-4 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading || !isSupabaseConfigured}
                className="w-full flex items-center justify-center gap-2 rounded-md border border-white/20 bg-[#171226] py-2.5 text-xs font-medium text-[#e8e2d5] hover:border-[#c89d45] disabled:opacity-45 transition-colors cursor-pointer"
              >
                <span>Continuar com Google (Supabase OAuth)</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
