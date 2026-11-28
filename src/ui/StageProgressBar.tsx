/**
 * @module UI/StageProgressBar
 * Replaces the outdated minimap with a discreet, Castlevania-inspired Linear Stage Progress Bar
 * plus a cinematic non-blocking Region/Stage Entrance Banner.
 * - Shows current Stage number, Region name, linear traversal progress (0% -> 100%),
 *   Sanctuary checkpoint tick, and Boss Crown indicator on boss stages.
 * - Occupies minimal vertical space so 90%+ of the viewport remains pure gameplay.
 */

import React, { useEffect, useState } from 'react';
import { Crown, Flame } from 'lucide-react';
import { HudTelemetryPayload } from '../core/EventBus';
import { WORLD_ROOMS } from '../world/WorldRegistry';

interface StageProgressBarProps {
  telemetry: HudTelemetryPayload;
  onOpenAtlas: () => void;
}

export const StageProgressBar: React.FC<StageProgressBarProps> = ({
  telemetry,
  onOpenAtlas,
}) => {
  const currentRoom = WORLD_ROOMS[telemetry.roomId] || WORLD_ROOMS.crow_forest_approach;
  const stageNum = telemetry.stageNumber ?? currentRoom.stageNumber ?? 1;
  const roomW = Math.max(800, telemetry.roomWidth || currentRoom.width || 3600);
  const progressPct = Math.max(
    0,
    Math.min(100, Math.round(((telemetry.playerX - 100) / Math.max(1, roomW - 220)) * 100))
  );

  const sanctuaryX =
    telemetry.sanctuaryX ?? currentRoom.savePoints?.[0]?.spawnX ?? Math.round(roomW * 0.48);
  const sanctuaryPct = Math.max(
    8,
    Math.min(92, Math.round(((sanctuaryX - 100) / Math.max(1, roomW - 220)) * 100))
  );

  const hasBoss = telemetry.hasBoss ?? Boolean(currentRoom.majorBossId);
  const [introBannerKey, setIntroBannerKey] = useState<string | null>(null);

  // Trigger brief cinematic Region/Stage banner whenever the player enters a new stage
  useEffect(() => {
    const key = `${telemetry.roomId}_${stageNum}`;
    setIntroBannerKey(key);
    const timer = window.setTimeout(() => {
      setIntroBannerKey((prev) => (prev === key ? null : prev));
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [telemetry.roomId, stageNum]);

  const paddedStage = stageNum < 10 ? `0${stageNum}` : `${stageNum}`;
  // Extract clean short title after "Fase XX: "
  const shortStageTitle = currentRoom.name.replace(/^Fase\s+\d+:\s*/i, '');

  return (
    <>
      {/* Discreet Horizontal Linear Stage Progress Bar */}
      <div className="pointer-events-none absolute top-1.5 inset-x-0 z-20 flex justify-center px-2.5 sm:px-4">
        <button
          type="button"
          onClick={onOpenAtlas}
          title="Abrir Atlas das Regiões & 50 Fases [M]"
          className="pointer-events-auto group flex w-full max-w-xl items-center gap-2.5 rounded-full border border-[#c89d45]/45 bg-[#090612]/78 px-3 py-1 backdrop-blur-xs shadow-[0_4px_18px_rgba(0,0,0,0.65)] hover:border-[#fbbf24]/80 transition-colors cursor-pointer"
        >
          {/* Stage Badge & Short Title */}
          <div className="flex items-center gap-1.5 shrink-0 max-w-[44%] sm:max-w-[48%]">
            <span className="rounded bg-[#7f1d1d]/90 border border-[#fbbf24]/50 px-1.5 py-0.2 text-[9px] sm:text-[10px] font-extrabold tracking-wider text-[#fde68a]">
              F{paddedStage}
            </span>
            <span className="font-display text-[10px] sm:text-[11px] font-bold text-[#f3ead8] truncate">
              {shortStageTitle}
            </span>
          </div>

          {/* Sleek Linear Progress Track */}
          <div className="relative flex-1 h-1.5 rounded-full bg-[#1a132b] border border-[#c89d45]/35 overflow-visible">
            {/* Filled Progress Trail */}
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#991b1b] via-[#dc2626] to-[#fbbf24] transition-all duration-150"
              style={{ width: `${progressPct}%` }}
            />

            {/* Sanctuary Altar Mid-Stage Tick */}
            <div
              style={{ left: `${sanctuaryPct}%` }}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
              title="Altar da Chama Umbral"
            >
              <Flame className="w-2.5 h-2.5 text-[#c084fc] drop-shadow-[0_0_4px_rgba(192,132,252,0.9)]" />
            </div>

            {/* Hero Glowing Position Pip */}
            <div
              style={{ left: `${progressPct}%` }}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-[#fbbf24] border border-white shadow-[0_0_8px_#fbbf24]"
            />
          </div>

          {/* Right End: Percentage or Boss Crown */}
          <div className="flex items-center gap-1 shrink-0">
            {hasBoss && (
              <Crown
                className="w-3.5 h-3.5 text-[#ef4444] drop-shadow-[0_0_6px_rgba(239,68,68,0.8)]"
                aria-label="Fase de Chefão"
              />
            )}
            <span className="font-mono-tabular text-[9px] sm:text-[10px] font-bold text-[#fde68a] w-7 text-right">
              {progressPct}%
            </span>
          </div>
        </button>
      </div>

      {/* Cinematic Non-Blocking Region & Stage Entry Banner */}
      {introBannerKey && (
        <div
          key={introBannerKey}
          className="animate-region-banner pointer-events-none absolute top-11 sm:top-14 inset-x-0 z-20 flex flex-col items-center justify-center px-4 text-center"
        >
          <div className="flex items-center gap-2.5">
            <span className="h-[1px] w-10 sm:w-16 bg-gradient-to-r from-transparent to-[#fbbf24]/80" />
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.26em] text-[#fbbf24] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
              {currentRoom.regionName}
            </span>
            <span className="h-[1px] w-10 sm:w-16 bg-gradient-to-l from-transparent to-[#fbbf24]/80" />
          </div>
          <h2 className="font-display mt-0.5 text-lg sm:text-2xl font-extrabold tracking-wide text-white drop-shadow-[0_3px_12px_rgba(0,0,0,0.95)]">
            {shortStageTitle}
          </h2>
          <p className="text-[11px] sm:text-xs font-medium text-[#d8cfc0] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
            {currentRoom.subtitle}
          </p>
        </div>
      )}
    </>
  );
};
