/**
 * @module UI/CinematicIntro
 * Full-screen animated dark-fantasy opening cutscene (~24 seconds) for Stage 1 of
 * ECLIPSE — O Reino das Sombras.
 * Choreographs 5 animated acts using lightweight local painted art, CSS compositor camera
 * movements (pan/zoom), drifting parallax mist, flying bats, crimson eclipse corona,
 * lightning flashes, embers, synchronized GothicAudioEngine SFX, legible subtitles,
 * interactive protagonist vow finale, and a discreet "Pular introdução" skip control.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, Pause, Play, Shield, Sparkles, Sword } from 'lucide-react';
import { GothicAudioEngine } from '../audio/GothicAudioEngine';
import { getCharacterDefinition, PlayableCharacterId } from '../progression/CharacterRoster';

interface CinematicIntroProps {
  characterId: PlayableCharacterId;
  onCompleteIntro: () => void;
}

interface CutsceneAct {
  id: string;
  durationMs: number;
  chapter: string;
  title: string;
  speaker: string;
  subtitle: string;
  image: string;
  cameraClass:
    | 'cinematic-cam-pan-right'
    | 'cinematic-cam-zoom-in'
    | 'cinematic-cam-pan-left'
    | 'cinematic-cam-zoom-out';
  showEclipseCorona?: boolean;
  hasLightning?: boolean;
  showHeroReveal?: boolean;
  isFinale?: boolean;
  sfx?: 'eclipse' | 'thunder' | 'sword' | 'sanctuary';
}

const CASTLE_REALM_IMG = '/src/assets/images/bg_region_dark_castle_1795827673273.jpg';
const ECLIPSE_SKY_IMG = '/src/assets/images/eclipse_splash_keyart_1795830591734.jpg';
const THRONE_THREAT_IMG = '/src/assets/images/bg_region_throne_halls_1795827676575.jpg';
const ABDUCTION_IMG = '/src/assets/images/eclipse_cinematic_abduction_1795652446414.jpg';
const FOREST_GATES_IMG = '/src/assets/images/eclipse_crow_forest_gates_1795652447157.jpg';

const EMBERS = [
  { left: '12%', bottom: '8%', dx: '20px', dur: '6.4s', delay: '0s', size: 3 },
  { left: '26%', bottom: '4%', dx: '-16px', dur: '7.8s', delay: '1.1s', size: 2.5 },
  { left: '41%', bottom: '6%', dx: '14px', dur: '5.9s', delay: '0.5s', size: 3 },
  { left: '58%', bottom: '10%', dx: '-22px', dur: '7.1s', delay: '1.8s', size: 2.5 },
  { left: '74%', bottom: '5%', dx: '18px', dur: '6.6s', delay: '0.7s', size: 3.5 },
  { left: '88%', bottom: '9%', dx: '-14px', dur: '8.1s', delay: '2.1s', size: 2.5 },
];

const BATS = [
  { top: '18%', dur: '9.5s', delay: '0.4s', scale: 0.9 },
  { top: '26%', dur: '11.2s', delay: '2.4s', scale: 0.72 },
  { top: '14%', dur: '8.4s', delay: '4.8s', scale: 1.05 },
];

export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  characterId,
  onCompleteIntro,
}) => {
  const charDef = useMemo(() => getCharacterDefinition(characterId), [characterId]);

  const acts: CutsceneAct[] = useMemo(
    () => [
      {
        id: 'act-1-valtherion',
        durationMs: 4800,
        chapter: 'Ato I · O Reino de Valtherion',
        title: 'Três Séculos de Silêncio',
        speaker: 'Crônicas do Santuário de Astrea',
        subtitle:
          'Durante trezentos anos, o Castelo de Valtherion permaneceu adormecido além das montanhas cobertas de névoa.',
        image: CASTLE_REALM_IMG,
        cameraClass: 'cinematic-cam-pan-right',
        sfx: 'sanctuary',
      },
      {
        id: 'act-2-eclipse',
        durationMs: 5200,
        chapter: 'Ato II · O Sol Negro',
        title: 'O Eclipse Toma o Céu',
        speaker: 'Crônicas do Eclipse',
        subtitle:
          'Até a noite em que a Lua de Sangue devorou o sol em um Eclipse Perpétuo, e os sinos da catedral dobraram sozinhos sob o céu carmesim.',
        image: ECLIPSE_SKY_IMG,
        cameraClass: 'cinematic-cam-zoom-in',
        showEclipseCorona: true,
        hasLightning: true,
        sfx: 'eclipse',
      },
      {
        id: 'act-3-threat',
        durationMs: 4800,
        chapter: 'Ato III · A Legião das Sombras',
        title: 'O Despertar da Ameaça',
        speaker: 'Crônicas de Valtherion',
        subtitle: `${charDef.introDialogue.beforeEclipse} Das catacumbas e torres, a legião imortal marchou sobre os vivos.`,
        image: THRONE_THREAT_IMG,
        cameraClass: 'cinematic-cam-pan-left',
        hasLightning: true,
        sfx: 'thunder',
      },
      {
        id: 'act-4-abduction',
        durationMs: 5400,
        chapter: 'Ato IV · O Ritual Proibido',
        title: 'O Sequestro de Lyra Astrea',
        speaker: 'Crônicas do Eclipse',
        subtitle: charDef.introDialogue.abductionMoment,
        image: ABDUCTION_IMG,
        cameraClass: 'cinematic-cam-zoom-in',
        hasLightning: true,
        sfx: 'thunder',
      },
      {
        id: 'act-5-vow',
        durationMs: 6500,
        chapter: 'Ato V · O Juramento do Guardião',
        title: `${charDef.name} — ${charDef.title}`,
        speaker: charDef.name,
        subtitle: `${charDef.introDialogue.forestArrival} ${charDef.introDialogue.gateVow}`,
        image: FOREST_GATES_IMG,
        cameraClass: 'cinematic-cam-zoom-out',
        showHeroReveal: true,
        isFinale: true,
        sfx: 'sword',
      },
    ],
    [charDef]
  );

  const [actIndex, setActIndex] = useState(0);
  const [actProgress, setActProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedVow, setSelectedVow] = useState<'salvation' | 'vengeance'>('salvation');
  const [lightningKey, setLightningKey] = useState(0);
  const elapsedRef = useRef(0);

  const currentAct = acts[actIndex];

  // Trigger synchronized gothic soundtrack & per-act cinematic audio cue
  useEffect(() => {
    GothicAudioEngine.startGothicTheme();
    if (currentAct.sfx === 'eclipse') {
      GothicAudioEngine.playEclipsePulse();
      window.setTimeout(() => GothicAudioEngine.playThunderClap(), 450);
    } else if (currentAct.sfx === 'thunder') {
      GothicAudioEngine.playThunderClap();
    } else if (currentAct.sfx === 'sword') {
      GothicAudioEngine.playSwordSlash();
      window.setTimeout(() => GothicAudioEngine.playSanctuarySave(), 280);
    } else if (currentAct.sfx === 'sanctuary') {
      GothicAudioEngine.playSanctuarySave();
    }

    if (currentAct.hasLightning) {
      setLightningKey((k) => k + 1);
    }
  }, [actIndex, currentAct.hasLightning, currentAct.sfx]);

  // Smooth auto-advancing timeline (~24s total through Act V, pausing cleanly on Finale so player confirms Vow or launches)
  useEffect(() => {
    elapsedRef.current = 0;
    setActProgress(0);

    if (isPaused || currentAct.isFinale) {
      if (currentAct.isFinale) {
        setActProgress(1);
      }
      return;
    }

    let lastTick = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(80, now - lastTick);
      lastTick = now;
      elapsedRef.current += dt;
      const pct = Math.min(1, elapsedRef.current / currentAct.durationMs);
      setActProgress(pct);

      if (pct >= 1) {
        setActIndex((prev) => Math.min(acts.length - 1, prev + 1));
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [actIndex, acts.length, currentAct.durationMs, currentAct.isFinale, isPaused]);

  const handleAdvanceScene = () => {
    if (actIndex < acts.length - 1) {
      setActIndex((prev) => prev + 1);
    } else {
      GothicAudioEngine.playSwordSlash();
      onCompleteIntro();
    }
  };

  const handleSkipIntro = () => {
    GothicAudioEngine.playSanctuarySave();
    onCompleteIntro();
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#050309] text-[#f5f0e6] select-none">
      {/* ==================== ANIMATED FULL-BLEED CINEMATIC STAGE ==================== */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          key={currentAct.id}
          src={currentAct.image}
          alt={currentAct.title}
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover will-change-transform ${currentAct.cameraClass}`}
        />

        {/* Deep Cinematic Contrast Vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#050309]/85 via-transparent to-[#050309]/95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_28%,rgba(5,3,9,0.78)_100%)]" />

        {/* Crimson Eclipse Expanding Corona (Act II) */}
        {currentAct.showEclipseCorona && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center -translate-y-12 sm:-translate-y-16">
            <div className="eclipse-corona-pulse relative h-44 w-44 sm:h-60 sm:w-60 rounded-full bg-[radial-gradient(circle,rgba(5,3,9,0.96)_38%,rgba(220,38,38,0.68)_54%,rgba(251,191,36,0.22)_68%,transparent_76%)] shadow-[0_0_90px_rgba(220,38,38,0.65)]" />
          </div>
        )}

        {/* Parallax Drifting Mist Layers */}
        <div
          aria-hidden="true"
          className="eclipse-fog-slow pointer-events-none absolute inset-x-[-10%] bottom-[16%] h-44 bg-[radial-gradient(ellipse_at_center,rgba(148,163,184,0.16)_0%,transparent_70%)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="eclipse-fog-reverse pointer-events-none absolute inset-x-[-10%] bottom-[6%] h-52 bg-[radial-gradient(ellipse_at_center,rgba(153,27,27,0.18)_0%,transparent_72%)] blur-2xl"
        />

        {/* Silhouetted Bats Gliding Across the Night Sky */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {BATS.map((bat, idx) => (
            <svg
              key={idx}
              viewBox="0 0 40 16"
              className="cinematic-bat-glide absolute left-0 w-8 sm:w-10 text-[#09070e] drop-shadow-[0_1px_2px_rgba(220,38,38,0.45)]"
              style={
                {
                  top: bat.top,
                  '--bat-dur': bat.dur,
                  '--bat-delay': bat.delay,
                } as React.CSSProperties
              }
            >
              <path
                fill="currentColor"
                d="M20 8 C16 2, 8 1, 1 6 C6 7, 9 10, 11 13 C14 10, 17 10, 20 12 C23 10, 26 10, 29 13 C31 10, 34 7, 39 6 C32 1, 24 2, 20 8 Z"
              />
            </svg>
          ))}
        </div>

        {/* Rising Atmospheric Crimson & Gold Embers */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {EMBERS.map((e, i) => (
            <span
              key={i}
              className="eclipse-ember absolute rounded-full bg-[#fbbf24] shadow-[0_0_8px_#ef4444]"
              style={
                {
                  left: e.left,
                  bottom: e.bottom,
                  width: `${e.size}px`,
                  height: `${e.size}px`,
                  '--ember-dx': e.dx,
                  '--ember-dur': e.dur,
                  '--ember-delay': e.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* Synchronized Atmospheric Lightning Flash */}
        {currentAct.hasLightning && (
          <div
            key={`lightning-${lightningKey}`}
            aria-hidden="true"
            className="cinematic-lightning-flash pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(248,250,252,0.75)_0%,rgba(220,38,38,0.28)_45%,transparent_80%)]"
          />
        )}
      </div>

      {/* ==================== TOP CINEMATIC BAR & DISCREET SKIP ==================== */}
      <header className="relative z-20 flex items-center justify-between px-4 sm:px-8 pt-3.5 sm:pt-5">
        <div className="min-w-0">
          <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#c89d45] truncate">
            {currentAct.chapter}
          </p>
          {/* Thin 5-Act Timeline Indicator */}
          <div className="mt-1.5 flex items-center gap-1.5">
            {acts.map((act, idx) => {
              const widthPct =
                idx < actIndex ? 100 : idx === actIndex ? Math.round(actProgress * 100) : 0;
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => setActIndex(idx)}
                  aria-label={`Ir para ${act.chapter}`}
                  className="h-1 w-8 sm:w-12 overflow-hidden bg-white/15 cursor-pointer"
                >
                  <div
                    className="h-full bg-gradient-to-r from-[#dc2626] to-[#f59e0b]"
                    style={{ width: `${widthPct}%` }}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!currentAct.isFinale && (
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Retomar cena' : 'Pausar cena'}
              className="flex h-9 w-9 items-center justify-center rounded border border-white/15 bg-[#09070e]/70 text-[#d4cbb8] hover:border-[#c89d45] hover:text-white transition-colors cursor-pointer backdrop-blur-sm"
            >
              {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
          )}

          <button
            type="button"
            onClick={handleSkipIntro}
            className="flex h-9 items-center gap-1.5 rounded border border-white/15 bg-[#09070e]/70 px-3 text-[11px] sm:text-xs font-medium text-[#cfc6b6] hover:border-[#c89d45]/80 hover:text-white transition-colors cursor-pointer backdrop-blur-sm"
          >
            <span>Pular introdução</span>
            <ChevronRight className="h-3.5 w-3.5 text-[#c89d45]" />
          </button>
        </div>
      </header>

      {/* ==================== CENTER PROTAGONIST REVEAL (ACT V) ==================== */}
      {currentAct.showHeroReveal && (
        <div className="pointer-events-none relative z-10 mx-auto mt-3 sm:mt-6 flex max-w-4xl flex-col items-center px-4">
          <div className="eclipse-title-reveal flex items-center gap-4 rounded-lg border border-[#c89d45]/45 bg-[#09070e]/82 px-4 py-3 shadow-[0_14px_45px_rgba(0,0,0,0.85)] backdrop-blur-md">
            <img
              src={charDef.portraitSrc}
              alt={charDef.name}
              referrerPolicy="no-referrer"
              className="eclipse-hero-breathe h-16 w-16 sm:h-20 sm:w-20 rounded border border-[#c89d45]/80 object-cover object-top shadow-[0_0_24px_rgba(200,157,69,0.35)]"
            />
            <div className="text-left">
              <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c89d45]">
                {charDef.title}
              </p>
              <h2 className="font-display text-lg sm:text-2xl font-bold text-white">
                {charDef.name}
              </h2>
              <p className="mt-0.5 text-[11px] sm:text-xs text-[#cfc6b6]">
                Vínculo: {charDef.connectionToLyra}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ==================== BOTTOM SUBTITLE & INTERACTIVE FINALE BAR ==================== */}
      <footer className="absolute inset-x-0 bottom-0 z-20 px-4 sm:px-8 pb-4 sm:pb-7 pt-10 bg-gradient-to-t from-[#040208] via-[#040208]/92 to-transparent">
        <div className="mx-auto w-full max-w-4xl">
          <div key={currentAct.id} className="eclipse-title-reveal">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-[#c89d45]">
                {currentAct.speaker}
              </span>
              <span className="font-mono-tabular text-[11px] text-[#9c9283]">
                0{actIndex + 1} / 0{acts.length}
              </span>
            </div>

            <h1 className="font-display mt-1 text-xl sm:text-3xl font-bold tracking-wide text-[#f5f0e6] drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
              {currentAct.title}
            </h1>

            <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#e8e2d5] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
              {currentAct.subtitle}
            </p>
          </div>

          {currentAct.isFinale ? (
            <div className="mt-4 space-y-3 border-t border-white/10 pt-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedVow('salvation')}
                  className={`flex items-start gap-2.5 rounded-md border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                    selectedVow === 'salvation'
                      ? 'border-[#c89d45] bg-[#1a1329]/90 text-white'
                      : 'border-white/15 bg-[#0c0814]/80 text-[#bfb5a4] hover:border-white/30'
                  }`}
                >
                  <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#c89d45]" />
                  <div>
                    <div className="font-semibold text-[#f5f0e6]">
                      Juramento de Resgate: &ldquo;Encontrarei Lyra antes que o ritual se complete.&rdquo;
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#a89f91]">
                      Floresta dos Corvos rumo aos Portões de Valtherion.
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedVow('vengeance')}
                  className={`flex items-start gap-2.5 rounded-md border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                    selectedVow === 'vengeance'
                      ? 'border-[#dc2626] bg-[#260e18]/90 text-white'
                      : 'border-white/15 bg-[#0c0814]/80 text-[#bfb5a4] hover:border-white/30'
                  }`}
                >
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#ef4444]" />
                  <div>
                    <div className="font-semibold text-[#f5f0e6]">
                      Juramento de Ruína: &ldquo;Reduzirei cada torre de Valtherion a cinzas.&rdquo;
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#a89f91]">
                      Desafia o Comandante Vargos para romper o Portão Principal.
                    </div>
                  </div>
                </button>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleAdvanceScene}
                  className="flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-md border border-[#c89d45] bg-gradient-to-r from-[#7f1d1d] via-[#991b1b] to-[#7f1d1d] px-6 py-3 font-display text-sm font-bold tracking-wider text-white shadow-[0_0_28px_rgba(153,27,27,0.55)] hover:brightness-110 transition-all cursor-pointer"
                >
                  <Sword className="h-4 w-4 text-[#fbbf24]" />
                  <span>ADENTRAR A FLORESTA DOS CORVOS</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex items-center justify-end">
              <button
                type="button"
                onClick={handleAdvanceScene}
                className="flex min-h-[40px] items-center gap-1.5 rounded border border-[#c89d45]/50 bg-[#120d1d]/85 px-4 py-2 text-xs font-semibold text-[#f5f0e6] hover:border-[#c89d45] hover:bg-[#1c142d] transition-colors cursor-pointer"
              >
                <span>Próxima Cena</span>
                <ChevronRight className="h-3.5 w-3.5 text-[#c89d45]" />
              </button>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
};
