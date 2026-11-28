/**
 * @module UI/InStageMapOverlay
 * Clean 6-Region / 50-Stage Interactive World Atlas Modal for ECLIPSE — O Reino das Sombras.
 * - Minimap radar box has been completely removed for an unobstructed Castlevania-style viewport
 * - Opens cleanly on demand via the HUD "Fases" button or [M] key
 * - Lets players inspect all 5 Acts / 6 Regions, view stage monsters & Major Bosses (every 10 stages),
 *   and fast-travel to any unlocked stage.
 */

import React, { useEffect, useState } from 'react';
import {
  Compass,
  Crown,
  Lock,
  MapPin,
  Navigation,
  Skull,
  Sparkles,
  Sword,
  X,
} from 'lucide-react';
import { EventBus, HudTelemetryPayload } from '../core/EventBus';
import { MAJOR_BOSS_PROFILES, MajorBossId } from '../enemies/FacelessKnightMiniBoss';
import { CampaignSaveData } from '../localSave/SaveTypes';
import {
  PLAYABLE_STAGES_LIST,
  RoomDefinition,
  WORLD_REGIONS_ATLAS,
  WORLD_ROOMS,
} from '../world/WorldRegistry';

interface InStageMapOverlayProps {
  telemetry: HudTelemetryPayload;
  activeSave: CampaignSaveData;
  isFullMapOpen: boolean;
  onToggleFullMap: (open: boolean) => void;
}

const ACT_TABS = [
  { act: 1, label: 'Ato I (01–10)', subtitle: 'Floresta Amaldiçoada', bossStage: 10 },
  { act: 2, label: 'Ato II (11–20)', subtitle: 'Castelo Sombrio', bossStage: 20 },
  { act: 3, label: 'Ato III (21–30)', subtitle: 'Catacumbas Subterrâneas', bossStage: 30 },
  { act: 4, label: 'Ato IV (31–40)', subtitle: 'Masmorras & Jardins', bossStage: 40 },
  { act: 5, label: 'Ato V (41–50)', subtitle: 'Relógio & Trono', bossStage: 50 },
];

function getRequiredBossForStage(stageNumber: number): MajorBossId | undefined {
  if (stageNumber <= 10) return undefined;
  if (stageNumber <= 20) return 'boss_stage_10_fenrir_umbra';
  if (stageNumber <= 30) return 'miniboss_vargos_faceless_knight';
  if (stageNumber <= 40) return 'boss_stage_30_malakor';
  return 'boss_stage_40_seraphina';
}

export const InStageMapOverlay: React.FC<InStageMapOverlayProps> = ({
  telemetry,
  activeSave,
  isFullMapOpen,
  onToggleFullMap,
}) => {
  const currentRoom = WORLD_ROOMS[telemetry.roomId] || WORLD_ROOMS.crow_forest_approach;
  const [selectedAct, setSelectedAct] = useState<number>(currentRoom.actNumber || 1);

  useEffect(() => {
    if (isFullMapOpen) {
      setSelectedAct(currentRoom.actNumber || 1);
    }
  }, [isFullMapOpen, currentRoom.actNumber]);

  if (!isFullMapOpen) return null;

  const stagesInSelectedAct = PLAYABLE_STAGES_LIST.filter(
    (st) => st.actNumber === selectedAct
  );

  const handleTravelToStage = (stage: RoomDefinition) => {
    const reqBossId = getRequiredBossForStage(stage.stageNumber);
    const isDiscovered = activeSave.discoveredRooms.includes(stage.id);
    const isLockedByBoss =
      reqBossId && !activeSave.defeatedBosses.includes(reqBossId) && !isDiscovered;

    if (isLockedByBoss && reqBossId) {
      const bossInfo = MAJOR_BOSS_PROFILES[reqBossId];
      EventBus.emit('banner:notify', {
        text: `Fase ${stage.stageNumber} Bloqueada: Derrote ${bossInfo.name} na Fase ${bossInfo.stageNumber} para liberar este Ato!`,
        tone: 'crimson',
      });
      return;
    }

    onToggleFullMap(false);
    EventBus.emit('room:fast_travel', {
      targetRoomId: stage.id,
      targetRegionId: stage.regionId,
      spawnX: 180,
      spawnY: 396,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-2.5 sm:p-4 backdrop-blur-xs">
      <div className="allow-touch-scroll flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-y-auto rounded-2xl border-2 border-[#c89d45] bg-[#0e0918] p-3.5 sm:p-5 text-[#f5f0e6] shadow-[0_0_55px_rgba(0,0,0,0.95)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#c89d45]/40 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-[#fbbf24] bg-[#7f1d1d] text-white">
              <Compass className="w-5 h-5 text-[#fde68a]" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#fbbf24]">
                6 Regiões Góticas · 50 Fases · 5 Chefes Exclusivos
              </span>
              <h2 className="font-display text-base sm:text-xl font-extrabold text-white">
                ATLAS DAS REGIÕES & FASES
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleFullMap(false)}
            className="flex items-center gap-1.5 rounded-xl border border-[#fbbf24] bg-[#7f1d1d] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#991b1b] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 text-[#fbbf24]" />
            <span>FECHAR</span>
          </button>
        </div>

        {/* 5 Act Tabs */}
        <div className="mt-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <h3 className="font-display text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#fbbf24]">
              SELECIONE O ATO E A FASE
            </h3>
            <span className="text-[10px] text-[#bfb5a4]">
              Vença os Chefes das Fases 10, 20, 30 e 40 para desbloquear novos atos
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-3">
            {ACT_TABS.map((tab) => {
              const isActiveTab = selectedAct === tab.act;
              return (
                <button
                  key={tab.act}
                  type="button"
                  onClick={() => setSelectedAct(tab.act)}
                  className={`flex flex-col items-start rounded-xl border p-2 text-left transition-all cursor-pointer ${
                    isActiveTab
                      ? 'border-[#fbbf24] bg-gradient-to-b from-[#7f1d1d] to-[#310d1b] text-white shadow-[0_0_15px_rgba(251,191,36,0.28)]'
                      : 'border-[#c89d45]/35 bg-[#161024] text-[#d4cbb8] hover:border-[#fbbf24]/70'
                  }`}
                >
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#fbbf24]">
                    {tab.label}
                  </span>
                  <span className="text-[11px] font-bold text-white truncate w-full">
                    {tab.subtitle}
                  </span>
                  <span className="mt-0.5 text-[9px] text-red-300 font-semibold">
                    Chefe na Fase {tab.bossStage}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 10 Stages Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {stagesInSelectedAct.map((stage) => {
              const isCurrentStage = stage.id === currentRoom.id;
              const isBossStage = Boolean(stage.majorBossId);
              const reqBossId = getRequiredBossForStage(stage.stageNumber);
              const isDiscovered = activeSave.discoveredRooms.includes(stage.id);
              const isLockedByBoss = Boolean(
                reqBossId &&
                  !activeSave.defeatedBosses.includes(reqBossId) &&
                  !isDiscovered
              );
              const isStageBossSlain = Boolean(
                stage.majorBossId &&
                  activeSave.defeatedBosses.includes(stage.majorBossId)
              );

              return (
                <div
                  key={stage.id}
                  className={`flex flex-col justify-between rounded-xl border p-2.5 transition-all ${
                    isCurrentStage
                      ? 'border-[#fbbf24] bg-gradient-to-b from-[#2b1528] to-[#160d24] shadow-[0_0_16px_rgba(251,191,36,0.3)]'
                      : isBossStage
                      ? 'border-red-500/80 bg-gradient-to-b from-[#2a0c16] to-[#150a1c]'
                      : isLockedByBoss
                      ? 'border-red-900/35 bg-[#120c1c]/75 opacity-80'
                      : 'border-[#c89d45]/40 bg-[#150f23]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-extrabold ${
                          isBossStage
                            ? 'bg-red-700 text-white'
                            : 'bg-[#7f1d1d] text-[#fde68a]'
                        }`}
                      >
                        FASE {stage.stageNumber < 10 ? `0${stage.stageNumber}` : stage.stageNumber}
                      </span>

                      {isCurrentStage ? (
                        <span className="rounded bg-emerald-950 border border-emerald-400 px-1.5 py-0.5 text-[9px] font-extrabold text-emerald-300">
                          ATUAL
                        </span>
                      ) : isBossStage ? (
                        <span className="flex items-center gap-1 rounded bg-red-950/90 border border-red-400 px-1.5 py-0.5 text-[9px] font-extrabold text-red-200">
                          <Crown className="w-2.5 h-2.5 text-[#fbbf24]" />
                          <span>{isStageBossSlain ? 'Vencido' : 'CHEFE'}</span>
                        </span>
                      ) : isLockedByBoss ? (
                        <span className="flex items-center gap-0.5 text-[9px] font-bold text-red-400">
                          <Lock className="w-2.5 h-2.5" />
                          <span>Bloqueada</span>
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold text-[#c084fc]">
                          {isDiscovered ? 'Explorada' : 'Liberada'}
                        </span>
                      )}
                    </div>

                    <h4 className="font-display mt-1.5 text-xs font-extrabold text-white leading-snug">
                      {stage.name.replace(/^Fase\s+\d+:\s*/i, '')}
                    </h4>
                    <p className="text-[10px] text-[#c084fc] font-medium line-clamp-1">
                      {stage.subtitle}
                    </p>

                    <div className="mt-2 space-y-1 border-t border-white/10 pt-1.5 text-[10px] text-[#d4cbb8]">
                      <div className="flex items-start gap-1">
                        <Sword className="w-3 h-3 text-[#fbbf24] shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{stage.enemiesLabel}</span>
                      </div>
                      {isBossStage && (
                        <div className="flex items-start gap-1">
                          <Skull className="w-3 h-3 text-[#ef4444] shrink-0 mt-0.5" />
                          <span className="text-red-300 font-bold line-clamp-2">
                            {stage.bossLabel}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleTravelToStage(stage)}
                    disabled={isCurrentStage}
                    className={`mt-2.5 flex w-full items-center justify-center gap-1 rounded-lg border py-1.5 text-[11px] font-extrabold transition-all cursor-pointer ${
                      isCurrentStage
                        ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300 cursor-default'
                        : isLockedByBoss
                        ? 'border-red-500/50 bg-[#2a0f18] text-red-200 hover:bg-[#3d1422]'
                        : 'border-[#fbbf24] bg-[#7f1d1d] text-white hover:bg-[#991b1b]'
                    }`}
                  >
                    {isCurrentStage ? (
                      <>
                        <MapPin className="w-3 h-3" />
                        <span>Nesta Fase</span>
                      </>
                    ) : isLockedByBoss ? (
                      <>
                        <Lock className="w-3 h-3" />
                        <span>Vença o Chefe Anterior</span>
                      </>
                    ) : (
                      <>
                        <Navigation className="w-3 h-3 text-[#fbbf24]" />
                        <span>Ir para Fase {stage.stageNumber}</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Summary of the 5 Acts & Their 5 Major Bosses */}
        <div className="mt-4 border-t border-[#c89d45]/30 pt-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#c084fc] mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>OS 5 ATOS E CHEFÕES EXCLUSIVOS</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            {WORLD_REGIONS_ATLAS.map((reg) => (
              <div
                key={reg.id}
                className="rounded-lg border border-[#c89d45]/40 bg-[#181128] p-2 text-[10px]"
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="text-[#fbbf24]">{reg.stageRangeLabel}</span>
                  <span className="text-emerald-400">Jogável</span>
                </div>
                <div className="font-display font-bold text-white truncate mt-0.5">
                  {reg.name}
                </div>
                <div className="text-[#ef4444] font-semibold mt-0.5">
                  {reg.bossName}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
