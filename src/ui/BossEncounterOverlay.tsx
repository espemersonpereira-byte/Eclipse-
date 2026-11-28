/**
 * @module UI/BossEncounterOverlay
 * Cinematic dark-fantasy presentation overlays for Major Act Boss encounters:
 * 1. Pre-battle Entrance Card: Letterbox bars, gilded hairline divider, boss name, title & atmospheric tagline.
 * 2. Post-battle Victory Triumph Banner: Auto-fading non-blocking reward display after a boss falls.
 */

import React from 'react';
import { Crown, Coins, Sparkles } from 'lucide-react';
import { BossDefeatedPayload, BossIntroPayload } from '../core/EventBus';

interface BossEncounterOverlayProps {
  bossIntro: BossIntroPayload | null;
  bossDefeated: BossDefeatedPayload | null;
}

export const BossEncounterOverlay: React.FC<BossEncounterOverlayProps> = ({
  bossIntro,
  bossDefeated,
}) => {
  if (!bossIntro && !bossDefeated) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {/* ==================== 1. CINEMATIC BOSS ENTRANCE ==================== */}
      {bossIntro && (
        <>
          {/* Subtle top & bottom gothic letterbox framing */}
          <div className="absolute inset-x-0 top-0 h-11 sm:h-14 bg-gradient-to-b from-[#040208] via-[#07040d]/90 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-14 sm:h-20 bg-gradient-to-t from-[#040208] via-[#07040d]/92 to-transparent" />

          {/* Lower-third dramatic boss title card (never covers the boss silhouette at center) */}
          <div className="absolute inset-x-0 bottom-7 sm:bottom-10 flex justify-center px-4">
            <div className="w-full max-w-2xl border-y border-[#c89d45]/75 bg-gradient-to-r from-transparent via-[#0b0614]/92 to-transparent px-5 py-3.5 sm:px-8 sm:py-4 text-center shadow-[0_12px_40px_rgba(0,0,0,0.85)]">
              <div className="flex items-center justify-center gap-3 text-[10px] sm:text-xs font-bold uppercase tracking-[0.28em] text-[#e5c16c]">
                <span className="h-px w-8 sm:w-12 bg-gradient-to-r from-transparent to-[#c89d45]" />
                <span>Fase {String(bossIntro.stageNumber).padStart(2, '0')} · Chefe de Ato</span>
                <span className="h-px w-8 sm:w-12 bg-gradient-to-l from-transparent to-[#c89d45]" />
              </div>

              <h2
                className="mt-1 font-display text-2xl sm:text-4xl font-extrabold uppercase tracking-[0.12em] text-[#faf4e6] drop-shadow-[0_3px_14px_rgba(0,0,0,0.95)]"
                style={{
                  textShadow: `0 0 22px ${bossIntro.accentHex}66, 0 2px 10px rgba(0,0,0,0.95)`,
                }}
              >
                {bossIntro.name}
              </h2>

              <p className="mt-0.5 font-display text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[#f3d186]">
                {bossIntro.title}
              </p>

              <p className="mx-auto mt-1.5 max-w-lg text-[11px] sm:text-xs italic text-[#d7cfc0]/90">
                “{bossIntro.tagline}”
              </p>
            </div>
          </div>
        </>
      )}

      {/* ==================== 2. BOSS DEFEATED TRIUMPH BANNER ==================== */}
      {!bossIntro && bossDefeated && (
        <div className="absolute inset-x-0 top-[22%] sm:top-[20%] flex justify-center px-4">
          <div className="w-full max-w-xl border-y border-[#fbbf24]/80 bg-gradient-to-r from-transparent via-[#120a1c]/94 to-transparent px-5 py-4 sm:px-8 sm:py-5 text-center shadow-[0_14px_45px_rgba(0,0,0,0.9)]">
            <div className="flex items-center justify-center gap-2 text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.32em] text-[#fbbf24]">
              <Crown className="h-3.5 w-3.5 text-[#fbbf24]" />
              <span>Chefe Derrotado</span>
              <Crown className="h-3.5 w-3.5 text-[#fbbf24]" />
            </div>

            <h2 className="mt-1 font-display text-xl sm:text-3xl font-extrabold uppercase tracking-[0.14em] text-[#fff8e7] drop-shadow-[0_2px_16px_rgba(251,191,36,0.4)]">
              {bossDefeated.name}
            </h2>

            <div className="mx-auto my-2 h-px w-40 bg-gradient-to-r from-transparent via-[#fbbf24]/80 to-transparent" />

            <div className="flex items-center justify-center gap-5 font-mono-tabular text-xs sm:text-sm font-bold">
              <span className="flex items-center gap-1.5 text-[#c084fc]">
                <Sparkles className="h-3.5 w-3.5" />
                +{bossDefeated.xpReward} XP
              </span>
              <span className="flex items-center gap-1.5 text-[#fbbf24]">
                <Coins className="h-3.5 w-3.5" />
                +{bossDefeated.goldReward} Brasas
              </span>
            </div>

            <p className="mx-auto mt-2 max-w-md text-[11px] sm:text-xs font-medium text-[#e7decb]">
              {bossDefeated.rewardAnnouncement}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
