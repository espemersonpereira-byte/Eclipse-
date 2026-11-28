/**
 * @module UI/OpeningScreen
 * Cinematic Dark-Fantasy Splash Screen & First-Time Guardian Registration for ECLIPSE — O Reino das Sombras.
 * Features:
 * - Full-bleed painted Gothic Castle of Valtherion under the Crimson Blood-Moon Eclipse
 * - Multi-layer living atmosphere: slow drifting mist, depth-layered flying bats, rising ash embers, solar corona glow
 * - Smooth choreographed entrance for the ECLIPSE emblem, title, and subtitle with instant tap/click/key skip
 * - Seamless first-time Guardian Registration flow with HD painted champion portraits
 * - 100dvh proportional mobile & desktop framing with zero unintended scroll or zoom
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  ChevronRight,
  KeyRound,
  Mail,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { GothicAudioEngine } from '../audio/GothicAudioEngine';
import { AuthService } from '../auth/AuthService';
import { isSupabaseConfigured } from '../auth/supabaseClient';
import { PLAYABLE_CHARACTER_LIST, PlayableCharacterId } from '../progression/CharacterRoster';

export interface RegisteredGuardianProfile {
  guardianName: string;
  email: string;
  favoriteHeroId: PlayableCharacterId;
  registeredAt: string;
}

export const GUARDIAN_STORAGE_KEY = 'eclipse_registered_guardian_v1';

export function getRegisteredGuardian(): RegisteredGuardianProfile | null {
  try {
    const raw = localStorage.getItem(GUARDIAN_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as RegisteredGuardianProfile;
  } catch {
    return null;
  }
}

export function saveRegisteredGuardian(profile: RegisteredGuardianProfile): void {
  try {
    localStorage.setItem(GUARDIAN_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export const SPLASH_CASTLE_KEYART_SRC =
  '/src/assets/images/eclipse_splash_keyart_1795830591734.jpg';

const FLYING_BATS = [
  { id: 1, top: '12%', duration: '12.5s', delay: '0s', scale: 0.95, opacity: 0.85 },
  { id: 2, top: '21%', duration: '15.5s', delay: '1.8s', scale: 0.62, opacity: 0.6 },
  { id: 3, top: '16%', duration: '10.2s', delay: '4.1s', scale: 1.15, opacity: 0.9 },
  { id: 4, top: '29%', duration: '14.2s', delay: '0.9s', scale: 0.72, opacity: 0.65 },
  { id: 5, top: '9%', duration: '16.8s', delay: '5.6s', scale: 0.55, opacity: 0.5 },
  { id: 6, top: '25%', duration: '11.4s', delay: '3.1s', scale: 0.88, opacity: 0.78 },
  { id: 7, top: '19%', duration: '13.6s', delay: '7.4s', scale: 0.78, opacity: 0.7 },
];

const FLOATING_EMBERS = [
  { id: 1, left: '12%', bottom: '8%', size: 3, dur: '7.5s', delay: '0s', dx: '18px', color: '#fbbf24' },
  { id: 2, left: '24%', bottom: '12%', size: 2.5, dur: '9.2s', delay: '1.6s', dx: '-14px', color: '#ef4444' },
  { id: 3, left: '38%', bottom: '6%', size: 3.5, dur: '8.1s', delay: '3.2s', dx: '22px', color: '#f59e0b' },
  { id: 4, left: '54%', bottom: '10%', size: 2.5, dur: '6.8s', delay: '0.9s', dx: '-16px', color: '#fbbf24' },
  { id: 5, left: '68%', bottom: '7%', size: 3, dur: '8.9s', delay: '2.4s', dx: '14px', color: '#dc2626' },
  { id: 6, left: '81%', bottom: '11%', size: 2.5, dur: '7.3s', delay: '4.1s', dx: '-20px', color: '#fde68a' },
  { id: 7, left: '90%', bottom: '9%', size: 3, dur: '9.6s', delay: '1.1s', dx: '-12px', color: '#ef4444' },
  { id: 8, left: '46%', bottom: '14%', size: 2, dur: '10.4s', delay: '5.2s', dx: '16px', color: '#fde68a' },
];

/**
 * Shared atmospheric animated vampire bats layer for Splash & Main Menu.
 */
export const AnimatedVampireBatsOverlay: React.FC = () => (
  <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
    <style>{`
      @keyframes eclipseFlyAcross {
        0% {
          transform: translate3d(-12vw, 0px, 0) scale(var(--bat-scale, 1));
          opacity: 0;
        }
        10% {
          opacity: var(--bat-opacity, 0.85);
        }
        30% {
          transform: translate3d(26vw, -18px, 0) scale(var(--bat-scale, 1));
        }
        58% {
          transform: translate3d(60vw, 9px, 0) scale(var(--bat-scale, 1));
        }
        85% {
          opacity: var(--bat-opacity, 0.85);
        }
        100% {
          transform: translate3d(114vw, -12px, 0) scale(var(--bat-scale, 1));
          opacity: 0;
        }
      }
      @keyframes eclipseWingFlap {
        0%, 100% {
          transform: scaleY(1) scaleX(1);
        }
        50% {
          transform: scaleY(0.38) scaleX(1.12);
        }
      }
    `}</style>
    {FLYING_BATS.map((bat) => (
      <div
        key={bat.id}
        style={
          {
            top: bat.top,
            animation: `eclipseFlyAcross ${bat.duration} linear ${bat.delay} infinite`,
            '--bat-scale': bat.scale,
            '--bat-opacity': bat.opacity,
          } as React.CSSProperties
        }
        className="absolute left-0 will-change-transform"
      >
        <svg
          width="42"
          height="24"
          viewBox="0 0 48 28"
          fill="none"
          style={{ animation: 'eclipseWingFlap 0.34s ease-in-out infinite' }}
          className="drop-shadow-[0_2px_6px_rgba(185,28,28,0.45)]"
        >
          <path
            d="M24 14 C18 4, 8 2, 1 8 C5 12, 8 15, 11 20 C14 16, 18 16, 22 18 L24 14 Z"
            fill="#0d0818"
            stroke="#7f1d1d"
            strokeWidth="0.9"
          />
          <path
            d="M24 14 C30 4, 40 2, 47 8 C43 12, 40 15, 37 20 C34 16, 30 16, 26 18 L24 14 Z"
            fill="#0d0818"
            stroke="#7f1d1d"
            strokeWidth="0.9"
          />
          <ellipse cx="24" cy="15" rx="3.2" ry="4.6" fill="#07040d" />
          <polygon points="21.2,11 22.2,6.5 23.6,11" fill="#07040d" />
          <polygon points="24.4,11 25.8,6.5 26.8,11" fill="#07040d" />
          <circle cx="22.9" cy="13.5" r="0.9" fill="#ef4444" />
          <circle cx="25.1" cy="13.5" r="0.9" fill="#ef4444" />
        </svg>
      </div>
    ))}
  </div>
);

/**
 * Shared atmospheric drifting mist + rising embers overlay for complete cohesion between Splash & Main Menu.
 */
export const GothicAtmosphereLayer: React.FC = () => (
  <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
    {/* Subtle crimson eclipse halo pulse in upper sky */}
    <div className="eclipse-corona-pulse absolute -top-12 left-[28%] h-72 w-72 sm:h-96 sm:w-96 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(220,38,38,0.24)_0%,rgba(127,29,29,0.08)_46%,transparent_72%)] blur-2xl" />

    {/* Slow volumetric mist bank 1 */}
    <div
      className="eclipse-fog-slow absolute -inset-x-[15%] bottom-[-6%] h-[42%]"
      style={{
        background:
          'radial-gradient(ellipse 60% 48% at 25% 75%, rgba(148,163,184,0.14), transparent 72%), radial-gradient(ellipse 55% 44% at 75% 85%, rgba(124,58,237,0.11), transparent 70%)',
      }}
    />

    {/* Slow volumetric mist bank 2 (counter-drift for depth) */}
    <div
      className="eclipse-fog-reverse absolute -inset-x-[15%] bottom-[-4%] h-[36%]"
      style={{
        background:
          'radial-gradient(ellipse 52% 40% at 62% 72%, rgba(203,213,225,0.11), transparent 68%), radial-gradient(ellipse 46% 38% at 18% 82%, rgba(185,28,28,0.10), transparent 70%)',
      }}
    />

    {/* Subtle rising embers / moonlit ash motes */}
    {FLOATING_EMBERS.map((ember) => (
      <span
        key={ember.id}
        className="eclipse-ember absolute rounded-full"
        style={
          {
            left: ember.left,
            bottom: ember.bottom,
            width: `${ember.size}px`,
            height: `${ember.size}px`,
            backgroundColor: ember.color,
            boxShadow: `0 0 8px ${ember.color}`,
            '--ember-dur': ember.dur,
            '--ember-delay': ember.delay,
            '--ember-dx': ember.dx,
          } as React.CSSProperties
        }
      />
    ))}
  </div>
);

/**
 * Custom ornate SVG Eclipse Crest insignia shared across Splash & Main Menu.
 */
export const EclipseCrestMark: React.FC<{ className?: string }> = ({
  className = 'w-14 h-14',
}) => (
  <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="eclipseMoonCore" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#120714" />
        <stop offset="72%" stopColor="#1e0a16" />
        <stop offset="94%" stopColor="#dc2626" />
        <stop offset="100%" stopColor="#fbbf24" />
      </radialGradient>
      <linearGradient id="eclipseGoldStroke" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#c89d45" />
        <stop offset="100%" stopColor="#78350f" />
      </linearGradient>
    </defs>
    {/* Outer Astrolabe Filigree Ring */}
    <circle cx="50" cy="50" r="44" stroke="url(#eclipseGoldStroke)" strokeWidth="1.2" opacity="0.7" />
    <circle cx="50" cy="50" r="37" stroke="url(#eclipseGoldStroke)" strokeWidth="0.9" strokeDasharray="3 5" opacity="0.65" />
    {/* Cardinal Gothic Points */}
    <polygon points="50,2 53,13 50,17 47,13" fill="url(#eclipseGoldStroke)" />
    <polygon points="50,98 53,87 50,83 47,87" fill="url(#eclipseGoldStroke)" />
    <polygon points="2,50 13,47 17,50 13,53" fill="url(#eclipseGoldStroke)" />
    <polygon points="98,50 87,47 83,50 87,53" fill="url(#eclipseGoldStroke)" />
    {/* Blood-Moon Solar Eclipse Disc */}
    <circle cx="50" cy="50" r="24" fill="url(#eclipseMoonCore)" stroke="#ef4444" strokeWidth="1.4" />
    {/* Inner Shadow Crescent */}
    <circle cx="47" cy="50" r="19" fill="#08050d" />
    {/* Subtle Gold Crescent Highlight */}
    <path
      d="M54 27 A23 23 0 0 1 54 73 A19 19 0 0 0 54 27 Z"
      fill="#fbbf24"
      opacity="0.78"
    />
  </svg>
);

interface OpeningScreenProps {
  onEnterMainMenu: (chosenHeroId?: PlayableCharacterId) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  forceShowRegistration?: boolean;
}

export const OpeningScreen: React.FC<OpeningScreenProps> = ({
  onEnterMainMenu,
  forceShowRegistration = false,
}) => {
  const [step, setStep] = useState<'SPLASH' | 'REGISTER'>(
    forceShowRegistration ? 'REGISTER' : 'SPLASH'
  );
  const [isLeaving, setIsLeaving] = useState(false);
  const [guardianName, setGuardianName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [favoriteHeroId, setFavoriteHeroId] = useState<PlayableCharacterId>(
    'kaelen_shadow_warden'
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSplashAdvance = useCallback(() => {
    if (isLeaving) return;
    GothicAudioEngine.startGothicTheme();
    const existingProfile = getRegisteredGuardian();
    if (existingProfile && !forceShowRegistration) {
      setIsLeaving(true);
      onEnterMainMenu(existingProfile.favoriteHeroId);
    } else {
      setStep('REGISTER');
    }
  }, [forceShowRegistration, isLeaving, onEnterMainMenu]);

  // Allow instant keyboard skip / advance on Splash (Enter, Space, Escape)
  useEffect(() => {
    if (step !== 'SPLASH') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        handleSplashAdvance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [step, handleSplashAdvance]);

  const handleCompleteRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    GothicAudioEngine.startGothicTheme();
    setSubmitting(true);

    const cleanName = guardianName.trim() || 'Caçador do Eclipse';
    const cleanEmail = email.trim() || 'guardiao@valtherion.com';

    saveRegisteredGuardian({
      guardianName: cleanName,
      email: cleanEmail,
      favoriteHeroId,
      registeredAt: new Date().toISOString(),
    });

    if (isSupabaseConfigured && email.trim() && password.trim().length >= 6) {
      try {
        await AuthService.signUpWithEmail(cleanEmail, password, cleanName);
      } catch {
        // Proceed seamlessly with local guardian profile
      }
    }

    setSubmitting(false);
    onEnterMainMenu(favoriteHeroId);
  };

  return (
    <div
      onClick={step === 'SPLASH' ? handleSplashAdvance : undefined}
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#06040a] text-[#f5f0e6] ${
        step === 'SPLASH' ? 'cursor-pointer' : ''
      }`}
    >
      {/* Full-Bleed Painted Gothic Castle of Valtherion Backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <img
          src={SPLASH_CASTLE_KEYART_SRC}
          alt="Castelo Gótico de Valtherion sob o Eclipse Carmesim"
          referrerPolicy="no-referrer"
          className="eclipse-backdrop-drift h-full w-full object-cover object-center opacity-88"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        {/* Measured cinematic dark-fantasy scrim for depth & high text contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#06040b]/72 via-[#090612]/28 to-[#050308]/92" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_38%,rgba(5,3,10,0.78)_100%)]" />
      </div>

      {/* Atmospheric Living Layers (Drifting Mist, Embers, Flying Bats) */}
      <GothicAtmosphereLayer />
      <AnimatedVampireBatsOverlay />

      {step === 'SPLASH' ? (
        /* ==================== CINEMATIC SPLASH SCREEN ==================== */
        <>
          {/* Discreet Top Skip Control so player is never trapped in the opening */}
          <div className="relative z-20 flex w-full items-center justify-end px-4 pt-[max(0.85rem,env(safe-area-inset-top))] sm:px-8 sm:pt-6 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSplashAdvance();
              }}
              className="group flex items-center gap-1 text-xs font-medium tracking-wider text-[#d4cbb8]/80 hover:text-[#fde68a] transition-colors cursor-pointer py-1.5 px-2.5 whitespace-nowrap"
            >
              <span>Avançar</span>
              <ChevronRight className="w-4 h-4 text-[#c89d45] group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          {/* Monumental Centerpiece: Crest + ECLIPSE Logotype + Subtitle */}
          <main className="relative z-20 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 text-center">
            <div className="eclipse-title-reveal flex flex-col items-center">
              <EclipseCrestMark className="w-16 h-16 sm:w-22 sm:h-22 drop-shadow-[0_0_28px_rgba(220,38,38,0.65)]" />

              {/* Ornate Gilded Divider Line */}
              <div className="mt-3 sm:mt-4 flex items-center gap-3 w-44 sm:w-64">
                <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#c89d45]/80 to-[#fbbf24]" />
                <span className="h-1.5 w-1.5 rotate-45 bg-[#fbbf24]" />
                <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#c89d45]/80 to-[#fbbf24]" />
              </div>

              <h1
                className="font-display mt-2.5 sm:mt-3 text-5xl sm:text-7xl md:text-8xl font-bold tracking-[0.22em] text-transparent bg-clip-text bg-gradient-to-b from-[#fffbeb] via-[#f4dfb6] to-[#b8862d] drop-shadow-[0_10px_32px_rgba(0,0,0,0.95)] pl-[0.22em]"
                style={{ textWrap: 'balance' }}
              >
                ECLIPSE
              </h1>
            </div>

            <div className="eclipse-subtitle-reveal mt-1.5 sm:mt-2 flex flex-col items-center">
              <p className="font-display text-sm sm:text-xl md:text-2xl font-semibold tracking-[0.3em] text-[#e2c997] uppercase drop-shadow-[0_3px_14px_rgba(0,0,0,0.95)] pl-[0.3em]">
                O Reino das Sombras
              </p>

              {/* Subtle Tri-Champion Vignette Strip */}
              <div className="mt-6 sm:mt-8 flex items-center justify-center gap-3 sm:gap-5">
                {PLAYABLE_CHARACTER_LIST.map((hero, idx) => (
                  <div
                    key={hero.id}
                    className={`relative overflow-hidden rounded-lg border border-[#c89d45]/55 bg-[#090612] shadow-[0_12px_28px_rgba(0,0,0,0.85)] transition-transform duration-300 ${
                      idx === 1
                        ? 'h-20 w-16 sm:h-28 sm:w-22 -translate-y-1.5 border-[#fbbf24]/80'
                        : 'h-18 w-14 sm:h-24 sm:w-19 opacity-90'
                    }`}
                  >
                    <img
                      src={hero.portraitSrc}
                      alt={hero.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                      }}
                    />
                    <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#06040a] to-transparent" />
                  </div>
                ))}
              </div>
            </div>
          </main>

          {/* Bottom Interactive Call-to-Enter Prompt */}
          <footer className="eclipse-prompt-reveal relative z-20 flex w-full flex-col items-center pb-[max(1.75rem,env(safe-area-inset-bottom))] px-4 sm:pb-10 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSplashAdvance();
              }}
              className="eclipse-prompt-pulse group relative flex items-center justify-center gap-3 px-8 py-3.5 min-h-[48px] rounded-lg border border-[#c89d45]/75 bg-[#0e0918]/75 backdrop-blur-sm shadow-[0_0_32px_rgba(185,28,28,0.38)] hover:border-[#fbbf24] hover:bg-[#1a1026]/85 transition-all duration-200 cursor-pointer"
            >
              <span className="h-px w-5 bg-gradient-to-r from-transparent to-[#fbbf24]" />
              <span className="font-display text-xs sm:text-sm font-bold tracking-[0.22em] text-[#fdf6e7] uppercase whitespace-nowrap">
                Toque na tela para iniciar
              </span>
              <span className="h-px w-5 bg-gradient-to-l from-transparent to-[#fbbf24]" />
            </button>
          </footer>
        </>
      ) : (
        /* ==================== FIRST-TIME GUARDIAN REGISTRATION ==================== */
        <div
          onClick={(e) => e.stopPropagation()}
          className="allow-touch-scroll relative z-20 flex h-full w-full items-center justify-center overflow-y-auto px-4 py-6"
        >
          <div className="w-full max-w-lg rounded-xl border border-[#c89d45]/60 bg-[#0d0917]/92 backdrop-blur-md p-5 sm:p-7 shadow-[0_24px_64px_rgba(0,0,0,0.92)]">
            <div className="flex items-center gap-3 border-b border-[#c89d45]/25 pb-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#c89d45]/70 bg-gradient-to-b from-[#7f1d1d] to-[#450a0a] text-[#fde68a]">
                <UserPlus className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#c89d45]">
                  Primeiro acesso a Valtherion
                </p>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#f7f1e3]">
                  Registro do Caçador
                </h2>
              </div>
            </div>

            <form onSubmit={handleCompleteRegistration} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#e6d5b8] mb-1.5">
                  Nome ou apelido do jogador
                </label>
                <input
                  type="text"
                  required
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  placeholder="Ex: Alucard, Caçador Noturno..."
                  className="w-full rounded-lg border border-[#c89d45]/40 bg-[#07050c] px-3.5 py-2.5 text-base text-white placeholder-[#6f665a] focus:border-[#fbbf24] focus:outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#cfc6b6] mb-1.5">
                    E-mail
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#c89d45] absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="voce@email.com"
                      className="w-full rounded-lg border border-white/15 bg-[#07050c] pl-9 pr-3 py-2.5 text-base text-white placeholder-[#6f665a] focus:border-[#fbbf24] focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#cfc6b6] mb-1.5">
                    Senha
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#c89d45] absolute left-3 top-3" />
                    <input
                      type="password"
                      required
                      minLength={4}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Sua senha"
                      className="w-full rounded-lg border border-white/15 bg-[#07050c] pl-9 pr-3 py-2.5 text-base text-white placeholder-[#6f665a] focus:border-[#fbbf24] focus:outline-none transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* HD Starting Champion Selector */}
              <div>
                <label className="block text-xs font-semibold text-[#e6d5b8] mb-2">
                  Escolha seu campeão inicial
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {PLAYABLE_CHARACTER_LIST.map((hero) => {
                    const isSelected = hero.id === favoriteHeroId;
                    return (
                      <button
                        key={hero.id}
                        type="button"
                        onClick={() => setFavoriteHeroId(hero.id)}
                        className={`group relative flex flex-col items-center overflow-hidden rounded-lg border p-1.5 text-center transition-all duration-150 cursor-pointer ${
                          isSelected
                            ? 'border-[#fbbf24] bg-[#1e1229] shadow-[0_0_20px_rgba(200,157,69,0.28)]'
                            : 'border-white/15 bg-[#090611] opacity-75 hover:opacity-100 hover:border-[#c89d45]/50'
                        }`}
                      >
                        <div className="h-20 sm:h-24 w-full overflow-hidden rounded bg-[#050308]">
                          <img
                            src={hero.portraitSrc}
                            alt={hero.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-top"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </div>
                        <span className="font-display mt-1.5 text-xs font-bold text-white leading-tight">
                          {hero.name.split(' ')[0]}
                        </span>
                        <span className="text-[10px] text-[#c89d45] truncate max-w-full">
                          {hero.title.replace(/^(O|A)\s+/, '')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-lg border border-[#fbbf24]/85 bg-gradient-to-r from-[#7f1d1d] via-[#991b1b] to-[#7f1d1d] py-3 font-display text-xs sm:text-sm font-bold tracking-[0.14em] text-white shadow-[0_8px_28px_rgba(153,27,27,0.55)] hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer uppercase"
              >
                <ShieldCheck className="w-4 h-4 text-[#fbbf24]" />
                <span>{submitting ? 'Registrando...' : 'Entrar no Reino'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
