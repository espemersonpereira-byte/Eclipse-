/**
 * @module UI/StageCompleteModal
 * Dark-fantasy Stage Completion celebration modal for ECLIPSE — O Reino das Sombras.
 * Displayed after the hero's victory pose and portal opening animation, presenting
 * enemies defeated, XP & Gold Cinders rewards, first-clear relic/potion bonus,
 * level-up notice, and the primary action to advance to the next stage.
 */

import React from 'react';
import { ArrowRight, Coins, Home, ShieldCheck, Skull, Sparkles, Trophy } from 'lucide-react';
import { StageCompletedPayload } from '../core/EventBus';
import { InventorySystem } from '../inventory/InventorySystem';
import { getCharacterDefinition, PlayableCharacterId } from '../progression/CharacterRoster';

export interface StageCompleteSummary extends StageCompletedPayload {
  isFirstClear: boolean;
  leveledUp: boolean;
  newLevel: number;
  characterId: PlayableCharacterId;
}

interface StageCompleteModalProps {
  summary: StageCompleteSummary | null;
  onAdvanceNextStage: () => void;
  onReturnToMenu: () => void;
}

export const StageCompleteModal: React.FC<StageCompleteModalProps> = ({
  summary,
  onAdvanceNextStage,
  onReturnToMenu,
}) => {
  if (!summary) return null;

  const charDef = getCharacterDefinition(summary.characterId);
  const bonusItemDef = summary.bonusItemId
    ? InventorySystem.getItemDefinition(summary.bonusItemId)
    : undefined;
  const isFinale = Boolean(summary.isCampaignFinale || summary.stageNumber === 50);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/86 backdrop-blur-sm p-4 overflow-y-auto allow-touch-scroll">
      <div className="stage-modal-enter relative w-full max-w-lg overflow-hidden rounded-xl border border-[#c89d45]/75 bg-gradient-to-b from-[#1a112b] via-[#100b1a] to-[#07040d] shadow-[0_24px_80px_rgba(0,0,0,0.95)]">
        {/* Top Ornamental Accent Line */}
        <div className="h-1.5 w-full bg-gradient-to-r from-transparent via-[#fbbf24] to-transparent" />

        <div className="p-6 sm:p-7">
          {/* Header Crest & Title */}
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#fbbf24]/75 bg-[#31111d]/90 shadow-[0_0_28px_rgba(251,191,36,0.38)]">
              <Trophy className="h-7 w-7 text-[#fbbf24]" />
            </div>

            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#c89d45]">
              {isFinale
                ? 'EPÍLOGO SUPREMO · FASE 50 DE 50 CONCLUÍDA'
                : `${summary.regionName} · Fase ${summary.stageNumber}`}
            </p>
            <h2 className="font-display mt-1 text-2xl sm:text-3xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-[#fffbeb] via-[#fde68a] to-[#c89d45]">
              {isFinale ? 'O FIM DO ECLIPSE' : 'FASE CONCLUÍDA'}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#d4cbb8]">{summary.stageName}</p>
          </div>

          {isFinale && (
            <div className="mt-4 rounded-lg border border-[#fbbf24]/45 bg-[#150c22]/90 p-3.5 text-xs sm:text-sm leading-relaxed text-[#f2e8d5]">
              <p className="font-display font-bold text-[#fde68a] uppercase tracking-wider text-xs mb-1">
                A Alvorada Retorna a Valtherion
              </p>
              <p>
                Com a queda de <strong className="text-white">Vaelkor, o Soberano do Sol Negro</strong>, as correntes astrais da Catedral Suprema se despedaçam.{' '}
                <strong className="text-[#fde68a]">{charDef.name}</strong> resgata{' '}
                <strong className="text-white">Lyra Astrea</strong> do Altar do Eclipse enquanto o Sol Negro se dissipa e a primeira luz dourada da manhã banha as torres de Valtherion.
              </p>
            </div>
          )}

          {/* Hero & Level-Up Highlight */}
          <div className="mt-4 flex items-center gap-3.5 rounded-lg border border-white/10 bg-[#0b0713]/90 p-3">
            <img
              src={charDef.portraitSrc}
              alt={charDef.name}
              referrerPolicy="no-referrer"
              className="h-12 w-12 rounded border border-[#c89d45]/65 object-cover object-top shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="font-display text-sm font-bold text-white truncate">
                {charDef.name}
              </div>
              <div className="mt-0.5 text-xs text-[#cfc6b6]">
                {isFinale
                  ? `Libertador de Valtherion · Nível ${summary.newLevel} · Crônica Completa (50/50)`
                  : summary.leveledUp
                  ? `Ascensão Umbral! Alcançou o Nível ${summary.newLevel}.`
                  : `Nível ${summary.newLevel} · Crônica salva automaticamente.`}
              </div>
            </div>
            <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
          </div>

          {/* Stage Telemetry & Rewards Breakdown */}
          <div className="mt-4 space-y-2.5 border-y border-white/10 py-3.5 text-xs sm:text-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#a89f91]">
                <Skull className="h-4 w-4 text-[#ef4444]" />
                <span>Inimigos Derrotados na Fase</span>
              </span>
              <span className="font-mono-tabular font-semibold text-white">
                {summary.enemiesSlainInStage}
              </span>
            </div>

            {summary.isFirstClear ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#a89f91]">
                    <Sparkles className="h-4 w-4 text-[#c084fc]" />
                    <span>Bônus de Experiência (1ª Vitória)</span>
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#e9d5ff]">
                    +{summary.xpReward} XP
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#a89f91]">
                    <Coins className="h-4 w-4 text-[#fbbf24]" />
                    <span>Brasas de Ouro Conquistadas</span>
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#fde68a]">
                    +{summary.goldReward}
                  </span>
                </div>

                {bonusItemDef && (
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[#a89f91]">Relíquia / Suprimento Recebido</span>
                    <span className="font-semibold text-emerald-300">{bonusItemDef.name} x1</span>
                  </div>
                )}
              </>
            ) : (
              <p className="pt-1 text-xs text-[#9c9283]">
                Esta fase já foi concluída anteriormente. As recompensas únicas de primeira conclusão já constam na sua crônica salva.
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onAdvanceNextStage}
              className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-md border border-[#fbbf24] bg-gradient-to-r from-[#7f1d1d] via-[#991b1b] to-[#7f1d1d] px-5 py-3 font-display text-xs sm:text-sm font-bold tracking-wider text-white shadow-[0_0_24px_rgba(153,27,27,0.55)] hover:brightness-110 transition-all cursor-pointer uppercase"
            >
              <span>
                {isFinale
                  ? 'CONTINUAR EXPLORANDO O REINO (NOVO CICLO+)'
                  : `AVANÇAR PARA A FASE ${summary.targetStageNumber}`}
              </span>
              <ArrowRight className="h-4 w-4 text-[#fbbf24]" />
            </button>

            <p className="text-center text-[11px] text-[#9c9283]">
              {isFinale
                ? 'Todas as 50 fases, armas e relíquias permanecem desbloqueadas na sua crônica.'
                : `Próximo destino: ${summary.targetStageName}`}
            </p>

            <button
              type="button"
              onClick={onReturnToMenu}
              className="mt-1 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md border border-white/15 bg-[#120d1d] px-4 py-2.5 text-xs font-semibold text-[#cfc6b6] hover:border-[#c89d45]/70 hover:text-white transition-colors cursor-pointer"
            >
              <Home className="h-3.5 w-3.5 text-[#c89d45]" />
              <span>Voltar ao Menu Principal</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
