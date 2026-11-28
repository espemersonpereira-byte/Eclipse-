/**
 * @module UI/GameHUD
 * Clean, Well-Separated 2D Dark-Fantasy In-Game HUD + Corner Backpack ("Mochilinha no Canto da Tela")
 * + Stage Map button ("Mapa [M]").
 * Designed so the top bar elements never overlap or collide on mobile portrait or landscape screens.
 */

import React, { useEffect, useState } from 'react';
import {
  Backpack,
  Check,
  DoorOpen,
  Flame,
  Map as MapIcon,
  Pause,
  Shield,
  Sword,
  X,
} from 'lucide-react';
import { CombatBannerPayload, EventBus, HudTelemetryPayload } from '../core/EventBus';
import { InventoryState, InventorySystem } from '../inventory/InventorySystem';
import { getCharacterDefinition } from '../progression/CharacterRoster';

interface GameHUDProps {
  telemetry: HudTelemetryPayload;
  inventory: InventoryState;
  banner: CombatBannerPayload | null;
  showTouchControls: boolean;
  onToggleTouchControls: () => void;
  onOpenPause: () => void;
  onOpenStageMap: () => void;
  onUseConsumableItem: (itemId: string) => void;
  onEquipInventoryItem: (itemId: string) => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  telemetry,
  inventory,
  banner,
  onOpenPause,
  onOpenStageMap,
  onUseConsumableItem,
  onEquipInventoryItem,
}) => {
  const [isBackpackOpen, setIsBackpackOpen] = useState(false);

  const charDef = getCharacterDefinition(telemetry.characterId);

  // Keyboard shortcuts: [B] for Mochila, [M] for Mapa das Fases
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'b' || e.key === 'B') {
        setIsBackpackOpen((prev) => !prev);
      } else if (e.key === 'm' || e.key === 'M') {
        onOpenStageMap();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onOpenStageMap]);

  const hpPercent = Math.max(
    0,
    Math.min(100, Math.round((telemetry.currentHp / Math.max(1, telemetry.maxHp)) * 100))
  );
  const umbraPercent = Math.max(
    0,
    Math.min(100, Math.round((telemetry.currentUmbra / Math.max(1, telemetry.maxUmbra)) * 100))
  );

  const consumableEntries = inventory.items
    .map((slot) => ({
      slot,
      def: InventorySystem.getItemDefinition(slot.itemId),
    }))
    .filter((x) => x.def && x.def.category === 'consumable');

  const weaponEntries = inventory.items
    .map((slot) => ({
      slot,
      def: InventorySystem.getItemDefinition(slot.itemId),
    }))
    .filter((x) => x.def && x.def.category === 'weapon');

  const gearEntries = inventory.items
    .map((slot) => ({
      slot,
      def: InventorySystem.getItemDefinition(slot.itemId),
    }))
    .filter((x) => x.def && (x.def.category === 'armor' || x.def.category === 'accessory'));

  const totalItemsCount = inventory.items.reduce((acc, item) => acc + item.quantity, 0);

  const triggerVirtualInteract = () => {
    EventBus.emit('input:virtual', { interactJustPressed: true });
  };

  return (
    <header className="relative z-30 w-full shrink-0 border-b border-[#c89d45]/55 bg-gradient-to-b from-[#0d0917] to-[#08050f] px-2.5 sm:px-4 pt-[max(0.35rem,env(safe-area-inset-top))] pb-1.5 shadow-[0_6px_22px_rgba(0,0,0,0.8)]">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 sm:gap-4">
        {/* Left Zone: Portrait + Character Name + Cleanly Stacked SANGUE & MAGIA Bars */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="h-9 w-9 sm:h-11 sm:w-11 shrink-0 overflow-hidden rounded-lg border-2 border-[#c89d45] bg-[#120e1c] shadow-[0_0_12px_rgba(220,38,38,0.35)]">
            <img
              src={charDef.portraitSrc}
              alt={charDef.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-top"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>

          <div className="flex flex-col justify-center min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-xs sm:text-sm font-bold text-[#f7f1e3] truncate max-w-[100px] sm:max-w-none">
                {telemetry.characterName || charDef.name}
              </span>
              <span className="rounded bg-[#1e1530] border border-[#c89d45]/45 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold text-[#fbbf24] whitespace-nowrap">
                NV {telemetry.level}
              </span>
            </div>

            {/* Cleanly Separated SANGUE & MAGIA Bars */}
            <div className="mt-1 flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3">
              {/* SANGUE (Health) Bar */}
              <div className="flex items-center gap-1.5" title="O Sangue só recupera tomando Poção de Sangue!">
                <span className="w-10 text-[9px] sm:text-[10px] font-extrabold text-[#ef4444] tracking-wider">
                  SANGUE
                </span>
                <div className="relative h-2 sm:h-2.5 w-20 sm:w-28 overflow-hidden rounded-sm border border-[#ef4444]/85 bg-[#1a0a10]">
                  <div
                    className="h-full bg-gradient-to-r from-[#7f1d1d] via-[#dc2626] to-[#f87171] transition-transform duration-150 origin-left"
                    style={{ transform: `scaleX(${hpPercent / 100})` }}
                  />
                </div>
                <span className="text-[9px] sm:text-[10px] font-mono-tabular font-bold text-white">
                  {telemetry.currentHp}/{telemetry.maxHp}
                </span>
              </div>

              {/* MAGIA (Umbra) Bar */}
              <div className="flex items-center gap-1.5" title="A Magia só recupera tomando Poção de Poder!">
                <span className="w-10 text-[9px] sm:text-[10px] font-extrabold text-[#c084fc] tracking-wider">
                  MAGIA
                </span>
                <div className="relative h-2 sm:h-2.5 w-20 sm:w-24 overflow-hidden rounded-sm border border-[#a855f7]/85 bg-[#140e24]">
                  <div
                    className="h-full bg-gradient-to-r from-[#581c87] via-[#9333ea] to-[#38bdf8] transition-transform duration-150 origin-left"
                    style={{ transform: `scaleX(${umbraPercent / 100})` }}
                  />
                </div>
                <span className="text-[9px] sm:text-[10px] font-mono-tabular font-bold text-[#e9d5ff]">
                  {telemetry.currentUmbra}/{telemetry.maxUmbra}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Center Contextual Prompt or Notification (Desktop) */}
        <div className="hidden lg:flex items-center justify-center">
          {telemetry.nearSanctuary ? (
            <button
              type="button"
              onClick={triggerVirtualInteract}
              className="flex items-center gap-1.5 rounded-lg border border-[#fbbf24] bg-[#24143b] px-3 py-1 text-xs font-bold text-[#f3e8ff] hover:bg-[#321c52] active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <Flame className="w-3.5 h-3.5 text-[#c084fc]" />
              <span>Salvar no {telemetry.sanctuaryName} [E]</span>
            </button>
          ) : telemetry.nearInteractableLabel ? (
            <button
              type="button"
              onClick={triggerVirtualInteract}
              className="flex items-center gap-1.5 rounded-lg border border-[#fbbf24] bg-[#1e1530] px-3 py-1 text-xs font-bold text-[#fbbf24] hover:bg-[#2a1d42] active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <DoorOpen className="w-3.5 h-3.5 text-[#fbbf24]" />
              <span>{telemetry.nearInteractableLabel} [E]</span>
            </button>
          ) : banner ? (
            <div className="rounded-lg border border-[#fbbf24]/55 bg-[#160f24] px-3 py-1 text-xs font-bold text-[#fde68a] shadow truncate max-w-md">
              {banner.text}
            </div>
          ) : null}
        </div>

        {/* Right Zone: Cleanly Separated Game Action Buttons (Fases, Mochila, PAUSA) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* 1. ATLAS DAS FASES BUTTON */}
          <button
            type="button"
            onClick={onOpenStageMap}
            className="flex items-center gap-1 rounded-lg border border-[#c084fc]/75 bg-[#1b1130] px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-extrabold text-[#f3e8ff] hover:border-[#fbbf24] hover:bg-[#2a194a] transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-md"
            title="Abrir Atlas das Regiões & 50 Fases [Tecla M]"
          >
            <MapIcon className="w-3.5 h-3.5 text-[#fbbf24]" />
            <span>Fases</span>
          </button>

          {/* 2. MOCHILA BUTTON */}
          <button
            type="button"
            onClick={() => setIsBackpackOpen((prev) => !prev)}
            className={`relative flex items-center gap-1 rounded-lg border px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-md ${
              isBackpackOpen
                ? 'border-[#fbbf24] bg-[#b45309] text-white shadow-[0_0_14px_rgba(251,191,36,0.5)]'
                : 'border-[#c89d45]/80 bg-[#24170b] text-[#fde68a] hover:bg-[#362210]'
            }`}
            title="Abrir Mochila do Caçador (Trocar de Arma e Tomar Poções) [Tecla B]"
          >
            <Backpack className="w-3.5 h-3.5 text-[#fbbf24]" />
            <span>Mochila</span>
            <span className="rounded bg-[#991b1b] px-1.5 py-0.5 text-[9px] font-bold text-white border border-[#fbbf24]/50">
              {totalItemsCount}
            </span>
          </button>

          {/* 3. MENU DE PAUSA BUTTON */}
          <button
            type="button"
            onClick={onOpenPause}
            className="flex items-center gap-1 rounded-lg border border-[#fbbf24] bg-[#991b1b] px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-extrabold text-white hover:bg-[#b91c1c] active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-md"
          >
            <Pause className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">PAUSA</span>
          </button>
        </div>
      </div>

      {/* Floating Overlays Below Header (Never changes header height or triggers canvas resize/zoom!) */}
      {(banner || telemetry.activeBoss) && (
        <div className="pointer-events-none absolute left-0 right-0 top-full z-30 flex flex-col items-center gap-1.5 px-2.5 pt-9 sm:pt-10">
          {/* Mobile Compact Banner Notification */}
          {banner && (
            <div className="lg:hidden w-full max-w-md rounded border border-[#fbbf24]/55 bg-[#120b20]/92 px-3 py-1 text-center text-[10px] font-bold text-[#fde68a] shadow-lg truncate">
              {banner.text}
            </div>
          )}

          {/* Exclusive Ornate Boss Health Bar with Delayed Damage Trail & 2-Phase Typography */}
          {telemetry.activeBoss && (() => {
            const bossPct = Math.max(
              0,
              Math.min(
                100,
                (telemetry.activeBoss.currentHp / Math.max(1, telemetry.activeBoss.maxHp)) * 100
              )
            );
            const isPhaseTwo = telemetry.activeBoss.phase === 2;
            return (
              <div className="flex w-full max-w-2xl flex-col gap-1 border-y border-[#c89d45]/85 bg-gradient-to-r from-[#09040d]/92 via-[#160813]/96 to-[#09040d]/92 px-3.5 py-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.85)]">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="font-display text-xs sm:text-sm font-extrabold uppercase tracking-[0.1em] text-[#faf2df] truncate">
                      {telemetry.activeBoss.name}
                    </span>
                    <span className="hidden sm:inline text-[10px] font-medium tracking-wider text-[#d4b679] truncate">
                      {telemetry.activeBoss.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`text-[9px] sm:text-[10px] font-extrabold uppercase tracking-[0.18em] ${
                        isPhaseTwo ? 'text-[#fde047]' : 'text-[#fda4af]'
                      }`}
                    >
                      {isPhaseTwo ? 'FASE II · FÚRIA' : 'FASE I'}
                    </span>
                    <span className="font-mono-tabular text-[10px] sm:text-[11px] font-bold text-[#f5f0e6] whitespace-nowrap">
                      {telemetry.activeBoss.currentHp}/{telemetry.activeBoss.maxHp}
                    </span>
                  </div>
                </div>
                <div className="relative h-2.5 sm:h-3 w-full overflow-hidden border border-[#c89d45]/70 bg-[#08030a]">
                  {/* Delayed trailing amber-crimson damage bar so heavy strikes visibly carve HP */}
                  <div
                    className="absolute inset-y-0 left-0 bg-[#f59e0b]/70 transition-[width] duration-500 ease-out"
                    style={{ width: `${bossPct}%` }}
                  />
                  {/* Immediate boss vitality fill */}
                  <div
                    className={`relative h-full transition-[width] duration-150 ease-out ${
                      isPhaseTwo
                        ? 'bg-gradient-to-r from-[#7f1d1d] via-[#ef4444] to-[#fde047]'
                        : 'bg-gradient-to-r from-[#5c1118] via-[#b91c1c] to-[#dc2626]'
                    }`}
                    style={{ width: `${bossPct}%` }}
                  />
                  {/* Subtle 50% Phase II threshold notch */}
                  <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-[#fde68a]/65" />
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ==================== MOCHILINHA NO CANTO DA TELA (FLOATING BACKPACK DRAWER) ==================== */}
      {isBackpackOpen && (
        <div className="allow-touch-scroll fixed right-2 top-15 sm:right-3 sm:top-16 z-40 w-76 sm:w-92 max-h-[78dvh] overflow-y-auto rounded-2xl border-2 border-[#fbbf24] bg-[#110c1c]/95 p-3.5 text-[#f5f0e6] shadow-[0_15px_45px_rgba(0,0,0,0.95)]">
          <div className="flex items-center justify-between border-b border-[#c89d45]/40 pb-2">
            <div className="flex items-center gap-2">
              <Backpack className="w-5 h-5 text-[#fbbf24]" />
              <div>
                <h3 className="font-display text-sm sm:text-base font-extrabold text-white">
                  Mochila do Caçador
                </h3>
                <p className="text-[10px] text-[#fbbf24]">
                  Troque de arma e use poções em tempo real
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsBackpackOpen(false)}
              className="rounded-lg border border-white/15 bg-[#1c152e] p-1 text-[#cfc6b6] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 1. Poções de Sangue e Poder */}
          <div className="mt-2.5">
            <div className="flex items-center justify-between text-xs font-bold text-[#ef4444] mb-1.5">
              <span>POÇÕES DE SANGUE & PODER</span>
              <span className="text-[10px] text-[#bfb5a4]">Só recupera bebendo!</span>
            </div>
            <div className="space-y-1.5">
              {consumableEntries.length === 0 ? (
                <p className="rounded-lg border border-white/10 bg-[#0b0813] p-2 text-[11px] text-[#a89f91]">
                  Nenhuma poção na mochila. Derrote monstros ou explore as plataformas da fase para achar poções!
                </p>
              ) : (
                consumableEntries.map(({ slot, def }) => {
                  if (!def) return null;
                  const isBlood = Boolean(def.healAmount && !def.umbraRestoreAmount);
                  return (
                    <div
                      key={slot.itemId}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#c89d45]/40 bg-[#171126] p-2"
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-white">{def.name}</span>
                          <span className="rounded bg-[#7f1d1d] px-1.5 py-0.5 text-[10px] font-bold text-[#fde68a]">
                            x{slot.quantity}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#cfc6b6] mt-0.5">
                          {def.healAmount ? `+${def.healAmount} Sangue ` : ''}
                          {def.umbraRestoreAmount ? `+${def.umbraRestoreAmount} Magia` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onUseConsumableItem(def.id)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold text-white transition-all cursor-pointer shrink-0 ${
                          isBlood
                            ? 'border-red-400 bg-[#991b1b] hover:bg-[#b91c1c]'
                            : 'border-purple-400 bg-[#5b21b6] hover:bg-[#6d28d9]'
                        }`}
                      >
                        Tomar
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* 2. Armas Diferentes (Trocar de Arma na Partida) */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs font-bold text-[#fbbf24] mb-1.5">
              <span>ARMAS NA MOCHILA ({weaponEntries.length})</span>
              <span className="text-[10px] text-[#bfb5a4]">Toque para trocar</span>
            </div>
            <div className="space-y-1.5">
              {weaponEntries.map(({ slot, def }) => {
                if (!def) return null;
                const isEquipped = inventory.equipped.primaryWeaponId === def.id;
                return (
                  <div
                    key={slot.itemId}
                    className={`flex items-center justify-between gap-2 rounded-xl border p-2 transition-all ${
                      isEquipped
                        ? 'border-[#fbbf24] bg-[#261a10]'
                        : 'border-white/15 bg-[#171126]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <Sword className="w-3.5 h-3.5 text-[#fbbf24]" />
                        <span className="text-xs font-bold text-white">{def.name}</span>
                      </div>
                      <p className="text-[10px] text-[#fde68a] mt-0.5">
                        Ataque +{def.attackBonus} · {def.description.slice(0, 56)}...
                      </p>
                    </div>

                    {isEquipped ? (
                      <span className="flex items-center gap-1 rounded-lg border border-emerald-500/50 bg-emerald-950/60 px-2 py-1 text-[10px] font-bold text-emerald-300 shrink-0">
                        <Check className="w-3 h-3" />
                        <span>Em Mãos</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onEquipInventoryItem(def.id)}
                        className="rounded-lg border border-[#fbbf24] bg-[#78350f] px-2.5 py-1 text-xs font-bold text-[#fde68a] hover:bg-[#92400e] transition-colors cursor-pointer shrink-0"
                      >
                        Equipar
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Armaduras & Relíquias */}
          {gearEntries.length > 0 && (
            <div className="mt-3">
              <div className="text-xs font-bold text-[#c084fc] mb-1">
                TRAJES & RELÍQUIAS
              </div>
              <div className="space-y-1">
                {gearEntries.map(({ slot, def }) => {
                  if (!def) return null;
                  const isEquipped =
                    inventory.equipped.armorId === def.id ||
                    inventory.equipped.accessoryId === def.id;
                  return (
                    <div
                      key={slot.itemId}
                      className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#150f24] px-2 py-1.5 text-xs"
                    >
                      <div className="flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-[#c084fc]" />
                        <span className="font-semibold text-white">{def.name}</span>
                      </div>
                      {isEquipped ? (
                        <span className="text-[10px] font-bold text-emerald-400">Equipado</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onEquipInventoryItem(def.id)}
                          className="rounded border border-[#c084fc]/60 bg-[#25173d] px-2 py-0.5 text-[10px] font-bold text-white cursor-pointer"
                        >
                          Equipar
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
