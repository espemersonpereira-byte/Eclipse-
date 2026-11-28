/**
 * @module UI/PauseModal
 * Authentic 2D Dark-Fantasy Game Pause Menu for ECLIPSE — O Reino das Sombras.
 * Clearly shows the player they are in a Game Pause Menu ("JOGO PAUSADO") with bold,
 * separated game command buttons:
 * - VOLTAR PARA O JOGO
 * - SALVAR JOGO
 * - MOCHILA & TROCAR ARMA
 * - MAPA & BESTIÁRIO
 * - VOLTAR PARA A TELA DE INÍCIO
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Backpack,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Home,
  Play,
  RotateCcw,
  Save,
  Shield,
  Skull,
  Sword,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BestiarySystem } from '../enemies/BestiaryRegistry';
import { InventorySystem } from '../inventory/InventorySystem';
import { CampaignSaveData } from '../localSave/SaveTypes';
import { getCharacterDefinition } from '../progression/CharacterRoster';
import { WORLD_REGIONS_ATLAS, WORLD_ROOMS } from '../world/WorldRegistry';

interface PauseModalProps {
  isOpen: boolean;
  isPlayerDead: boolean;
  activeSave: CampaignSaveData;
  onResume: () => void;
  onManualSave: () => void;
  onRespawnAtSanctuary: () => void;
  onExitToMainMenu: () => void;
  onUseConsumableItem: (itemId: string) => void;
  onEquipInventoryItem: (itemId: string) => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

type PauseSubScreen = 'main' | 'backpack' | 'map_bestiary';

export const PauseModal: React.FC<PauseModalProps> = ({
  isOpen,
  isPlayerDead,
  activeSave,
  onResume,
  onManualSave,
  onRespawnAtSanctuary,
  onExitToMainMenu,
  onUseConsumableItem,
  onEquipInventoryItem,
  isMuted,
  onToggleMute,
}) => {
  const [subScreen, setSubScreen] = useState<PauseSubScreen>('main');
  const [justSavedFeedback, setJustSavedFeedback] = useState(false);

  const charDef = getCharacterDefinition(activeSave.progression.characterId);

  const bestiaryEntries = useMemo(
    () =>
      BestiarySystem.resolveEntries(
        activeSave.enemiesSlainCount ?? 0,
        activeSave.defeatedBosses ?? [],
        activeSave.enemiesSlainById
      ),
    [activeSave.enemiesSlainCount, activeSave.defeatedBosses, activeSave.enemiesSlainById]
  );

  if (!isOpen && !isPlayerDead) return null;

  if (isPlayerDead) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
        <div className="w-full max-w-md rounded-2xl border-2 border-red-600 bg-[#120914] p-7 text-center shadow-[0_0_50px_rgba(220,38,38,0.65)]">
          <Skull className="mx-auto h-12 w-12 text-red-500 mb-2" />
          <p className="text-xs font-bold uppercase tracking-widest text-red-400">
            Você Tombou em Combate
          </p>
          <h2 className="font-display mt-1 text-3xl font-extrabold text-white">
            FIM DA LINHA
          </h2>
          <p className="mt-2 text-xs text-[#cfc6b6] leading-relaxed">
            Sua alma retorna ao último Altar da Chama Umbral para continuar o resgate de Lyra Astrea.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={onRespawnAtSanctuary}
              className="w-full flex items-center justify-center gap-2 rounded-xl border-2 border-[#fbbf24] bg-[#991b1b] py-3.5 font-display text-sm font-bold text-white hover:bg-[#b91c1c] transition-all cursor-pointer shadow-lg"
            >
              <RotateCcw className="w-4 h-4 text-[#fbbf24]" />
              <span>RENASCER NO ALTAR</span>
            </button>
            <button
              type="button"
              onClick={onExitToMainMenu}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-[#191326] py-3 font-display text-xs font-bold text-[#e8e2d5] hover:border-[#fbbf24] hover:text-white transition-all cursor-pointer"
            >
              <Home className="w-4 h-4 text-[#c89d45]" />
              <span>VOLTAR PARA A TELA DE INÍCIO</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { progression, inventory } = activeSave;
  const currentRoomDef = WORLD_ROOMS[activeSave.checkpoint.roomId];

  const handleSaveClick = () => {
    onManualSave();
    setJustSavedFeedback(true);
    window.setTimeout(() => setJustSavedFeedback(false), 2600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/84 backdrop-blur-sm p-4 overflow-y-auto allow-touch-scroll">
      {subScreen === 'main' ? (
        /* ==================== TRUE GAME PAUSE MENU ==================== */
        <div className="w-full max-w-md overflow-hidden rounded-xl border border-[#c89d45]/50 bg-gradient-to-b from-[#161024] via-[#100b1a] to-[#08050f] shadow-[0_24px_75px_rgba(0,0,0,0.95)]">
          <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#c89d45] to-transparent" />
          <div className="p-6 sm:p-7 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#c89d45]">
              Menu de Pausa
            </p>

            <h2 className="font-display mt-1.5 text-2xl sm:text-3xl font-bold tracking-[0.14em] text-[#f5f0e6]">
              JOGO PAUSADO
            </h2>

            {/* Active Hero Summary */}
            <div className="mt-4 flex items-center gap-3 rounded-lg border border-white/10 bg-[#0b0713]/90 p-3 text-left">
              <img
                src={charDef.portraitSrc}
                alt={charDef.name}
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded border border-[#c89d45]/70 object-cover object-top shrink-0"
              />
              <div className="min-w-0">
                <div className="font-display text-sm font-bold text-white truncate">
                  {charDef.name} · NV {progression.level}
                </div>
                <div className="text-[11px] text-[#c89d45] truncate">
                  {currentRoomDef?.name || 'Floresta dos Corvos'}
                </div>
                <div className="text-[11px] text-[#bfb5a4] font-mono-tabular">
                  Sangue {progression.currentHp}/{progression.maxHp} · Magia {progression.currentUmbra}/{progression.maxUmbra}
                </div>
              </div>
            </div>

            {justSavedFeedback && (
              <div className="mt-3 flex items-center justify-center gap-2 rounded-lg border border-emerald-500/45 bg-emerald-950/60 py-2 px-3 text-xs font-semibold text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Jogo salvo com sucesso!</span>
              </div>
            )}

            {/* Separated Commercial Game Pause Commands */}
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onResume}
                className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-md border border-[#c89d45] bg-gradient-to-r from-[#7f1d1d] via-[#991b1b] to-[#7f1d1d] py-3 font-display text-sm font-bold tracking-wider text-white shadow-[0_0_24px_rgba(153,27,27,0.5)] hover:brightness-110 transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 text-[#fbbf24] fill-current" />
                <span>VOLTAR PARA O JOGO</span>
              </button>

              <button
                type="button"
                onClick={handleSaveClick}
                className="flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-md border border-[#c89d45]/45 bg-[#181226] py-2.5 font-display text-xs sm:text-sm font-semibold tracking-wider text-[#f5e7c6] hover:border-[#c89d45] hover:bg-[#221936] transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4 text-[#c89d45]" />
                <span>SALVAR JOGO</span>
              </button>

              <button
                type="button"
                onClick={() => setSubScreen('backpack')}
                className="flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-md border border-white/15 bg-[#130e20] py-2.5 font-display text-xs sm:text-sm font-semibold tracking-wider text-[#e8e2d5] hover:border-[#c89d45]/75 hover:bg-[#1c142e] transition-colors cursor-pointer"
              >
                <Backpack className="w-4 h-4 text-[#c89d45]" />
                <span>MOCHILA, POÇÕES & ARMAS</span>
              </button>

              <button
                type="button"
                onClick={() => setSubScreen('map_bestiary')}
                className="flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-md border border-white/15 bg-[#130e20] py-2.5 font-display text-xs sm:text-sm font-semibold tracking-wider text-[#e8e2d5] hover:border-[#c89d45]/75 hover:bg-[#1c142e] transition-colors cursor-pointer"
              >
                <Compass className="w-4 h-4 text-[#c084fc]" />
                <span>MAPA DO REINO & BESTIÁRIO</span>
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                className="flex min-h-[42px] w-full items-center justify-center gap-2.5 rounded-md border border-white/15 bg-[#100b1a] py-2 text-xs font-semibold tracking-wider text-[#cfc6b6] hover:border-[#c89d45]/70 hover:text-white transition-colors cursor-pointer"
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4 text-red-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#c89d45]" />
                )}
                <span>
                  MÚSICA: {isMuted ? 'DESLIGADA' : 'LIGADA'}
                </span>
              </button>

              <button
                type="button"
                onClick={onExitToMainMenu}
                className="mt-1 flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-md border border-red-500/40 bg-[#1f0a12] py-2.5 font-display text-xs sm:text-sm font-semibold tracking-wider text-red-200 hover:border-red-400 hover:bg-[#2d0e1a] transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4 text-red-400" />
                <span>VOLTAR AO MENU PRINCIPAL</span>
              </button>
            </div>
          </div>
        </div>
      ) : subScreen === 'backpack' ? (
        /* ==================== MOCHILA & TROCA DE ARMAS SUB-SCREEN ==================== */
        <div className="w-full max-w-3xl rounded-2xl border-2 border-[#fbbf24] bg-[#110c1c] p-6 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c89d45]/35 pb-4">
            <div className="flex items-center gap-2.5">
              <Backpack className="w-6 h-6 text-[#fbbf24]" />
              <div>
                <h3 className="font-display text-2xl font-bold text-white">
                  Mochila do Jogador
                </h3>
                <p className="text-xs text-[#fbbf24]">
                  Use Poções de Sangue/Poder e troque de Arma durante a partida
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSubScreen('main')}
              className="flex items-center gap-2 rounded-xl border-2 border-[#fbbf24] bg-[#7f1d1d] px-4 py-2 text-xs font-bold text-white hover:bg-[#991b1b] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#fbbf24]" />
              <span>VOLTAR AO MENU DE PAUSA</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
            {inventory.items.map((slot) => {
              const def = InventorySystem.getItemDefinition(slot.itemId);
              if (!def) return null;

              const isEquipped =
                inventory.equipped.primaryWeaponId === def.id ||
                inventory.equipped.armorId === def.id ||
                inventory.equipped.accessoryId === def.id;

              return (
                <div
                  key={slot.itemId}
                  className={`flex flex-col justify-between rounded-xl border-2 p-3.5 text-xs ${
                    isEquipped
                      ? 'border-[#fbbf24] bg-[#241810]'
                      : 'border-white/15 bg-[#171126]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-white">
                        {def.name}
                      </span>
                      <span className="rounded bg-[#7f1d1d] px-2 py-0.5 text-[11px] font-bold text-[#fde68a]">
                        x{slot.quantity}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#cfc6b6] leading-snug">
                      {def.description}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-end">
                    {def.category === 'consumable' && (
                      <button
                        type="button"
                        onClick={() => onUseConsumableItem(def.id)}
                        className="rounded-lg border border-[#fbbf24] bg-[#991b1b] px-4 py-1.5 text-xs font-extrabold text-white hover:bg-[#b91c1c] cursor-pointer"
                      >
                        Tomar Poção
                      </button>
                    )}

                    {(def.category === 'weapon' ||
                      def.category === 'armor' ||
                      def.category === 'accessory') &&
                      (isEquipped ? (
                        <span className="flex items-center gap-1 rounded-lg border border-emerald-500/50 bg-emerald-950/60 px-3 py-1 text-xs font-bold text-emerald-300">
                          <Check className="w-3.5 h-3.5" />
                          <span>Equipado</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onEquipInventoryItem(def.id)}
                          className="flex items-center gap-1.5 rounded-lg border border-[#fbbf24] bg-[#78350f] px-4 py-1.5 text-xs font-bold text-[#fde68a] hover:bg-[#92400e] cursor-pointer"
                        >
                          {def.category === 'weapon' ? (
                            <Sword className="w-3.5 h-3.5" />
                          ) : (
                            <Shield className="w-3.5 h-3.5" />
                          )}
                          <span>Equipar Agora</span>
                        </button>
                      ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* ==================== MAPA & BESTIÁRIO SUB-SCREEN ==================== */
        <div className="w-full max-w-4xl rounded-2xl border-2 border-[#fbbf24] bg-[#110c1c] p-6 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c89d45]/35 pb-4">
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-6 h-6 text-[#ef4444]" />
              <div>
                <h3 className="font-display text-2xl font-bold text-white">
                  Mapa do Reino & Bestiário
                </h3>
                <p className="text-xs text-[#fbbf24]">
                  Regiões exploradas e monstros enfrentados na jornada
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSubScreen('main')}
              className="flex items-center gap-2 rounded-xl border-2 border-[#fbbf24] bg-[#7f1d1d] px-4 py-2 text-xs font-bold text-white hover:bg-[#991b1b] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#fbbf24]" />
              <span>VOLTAR AO MENU DE PAUSA</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-1">
            <div className="space-y-2.5">
              <h4 className="font-display text-sm font-bold text-[#fbbf24] uppercase">
                Regiões de Valtherion
              </h4>
              {WORLD_REGIONS_ATLAS.slice(0, 4).map((reg) => (
                <div
                  key={reg.id}
                  className="rounded-xl border border-[#c89d45]/40 bg-[#171126] p-3 text-xs"
                >
                  <div className="flex justify-between font-bold text-[#fbbf24]">
                    <span>{reg.name}</span>
                    <span className="text-[#ef4444]">{reg.bossName}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#cfc6b6]">{reg.biomeSummary}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2.5">
              <h4 className="font-display text-sm font-bold text-[#ef4444] uppercase">
                Monstros Registrados no Bestiário
              </h4>
              {bestiaryEntries.map((entry) => (
                <div
                  key={entry.definition.id}
                  className="rounded-xl border border-[#c89d45]/40 bg-[#171126] p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{entry.definition.name}</span>
                    <span className="rounded bg-[#7f1d1d] px-2 py-0.5 text-[10px] font-bold text-[#fde68a]">
                      {entry.slainCount} abates
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#cfc6b6]">
                    {entry.definition.summaryLore}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
