/**
 * @module UI/CampaignSelect
 * Delivery Item 4: Estrutura de Seleção de Campanha (3 Espaços Independentes).
 * Preserves existing IndexedDB saves, supports starting new campaigns with any of the
 * 3 playable heroes (Kaelen Vane, Sylvara Noctis, or Vaelen Thorne), and displays
 * verified Supabase connection audit status.
 */

import React, { useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import {
  AlertTriangle,
  ArrowLeft,
  Cloud,
  CloudOff,
  Database,
  Play,
  PlusCircle,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { CloudConnectionAudit, CloudSyncService, SyncConflict } from '../cloudSave/CloudSyncService';
import { IndexedDBSaveStore } from '../localSave/IndexedDBSaveStore';
import { CampaignSaveData, createNewCampaignSave } from '../localSave/SaveTypes';
import {
  CHARACTER_LIST,
  getCharacterDefinition,
  PlayableCharacterId,
} from '../progression/CharacterRoster';
import { WORLD_ROOMS } from '../world/WorldRegistry';

interface CampaignSelectProps {
  slots: Record<number, CampaignSaveData | null>;
  currentUser: User | null;
  selectedCharacterId: PlayableCharacterId;
  onSelectCharacter: (characterId: PlayableCharacterId) => void;
  onRefreshSlots: () => Promise<void>;
  onSelectAndLaunchSlot: (save: CampaignSaveData, isNewCampaign?: boolean) => void;
  onBackToMenu: () => void;
}

export const CampaignSelect: React.FC<CampaignSelectProps> = ({
  slots,
  currentUser,
  selectedCharacterId,
  onSelectCharacter,
  onRefreshSlots,
  onSelectAndLaunchSlot,
  onBackToMenu,
}) => {
  const [syncingSlot, setSyncingSlot] = useState<number | null>(null);
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<number | null>(null);
  const [conflicts, setConflicts] = useState<Record<number, SyncConflict>>({});
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [cloudAudit, setCloudAudit] = useState<CloudConnectionAudit | null>(null);

  useEffect(() => {
    CloudSyncService.auditConnection(currentUser?.id ?? null).then(setCloudAudit);
  }, [currentUser]);

  const formatPlaytime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  };

  const handleStartNewSlot = async (slotNumber: number) => {
    const newSave = createNewCampaignSave(
      slotNumber,
      currentUser?.id ?? null,
      undefined,
      selectedCharacterId
    );
    const saved = await IndexedDBSaveStore.saveSlot(newSave, {
      incrementRevision: false,
      forceOverwrite: true,
    });

    if (currentUser && cloudAudit?.isFunctional) {
      try {
        const synced = await CloudSyncService.uploadToCloud(saved, currentUser.id);
        await onRefreshSlots();
        onSelectAndLaunchSlot(synced, true);
        return;
      } catch {
        // Proceed with local save if cloud upload fails
      }
    }

    await onRefreshSlots();
    onSelectAndLaunchSlot(saved, true);
  };

  const handleSyncSlot = async (slotNumber: number) => {
    setSyncingSlot(slotNumber);
    setFeedbackMessage(null);
    try {
      const result = await CloudSyncService.syncSlot(slotNumber, currentUser?.id ?? null);
      setFeedbackMessage(result.message);
      if (result.status === 'conflict' && result.conflict) {
        setConflicts((prev) => ({ ...prev, [slotNumber]: result.conflict! }));
      }
      const updatedAudit = await CloudSyncService.auditConnection(currentUser?.id ?? null);
      setCloudAudit(updatedAudit);
      await onRefreshSlots();
    } catch (err) {
      setFeedbackMessage(err instanceof Error ? err.message : 'Erro ao sincronizar espaço.');
    } finally {
      setSyncingSlot(null);
    }
  };

  const handleResolveConflict = async (
    slotNumber: number,
    choice: 'keep_local' | 'keep_cloud'
  ) => {
    const conflict = conflicts[slotNumber];
    if (!conflict || !currentUser) return;

    setSyncingSlot(slotNumber);
    try {
      await CloudSyncService.resolveConflict(conflict, choice, currentUser.id);
      setConflicts((prev) => {
        const next = { ...prev };
        delete next[slotNumber];
        return next;
      });
      setFeedbackMessage(
        `Conflito no Espaço ${slotNumber} resolvido (${
          choice === 'keep_local' ? 'Mantido Local' : 'Restaurado da Nuvem'
        }).`
      );
      await onRefreshSlots();
    } catch (err) {
      setFeedbackMessage(err instanceof Error ? err.message : 'Falha ao resolver conflito.');
    } finally {
      setSyncingSlot(null);
    }
  };

  const handleDeleteSlot = async (slotNumber: number) => {
    await IndexedDBSaveStore.deleteSlot(slotNumber);
    setConfirmDeleteSlot(null);
    setFeedbackMessage(`Espaço de campanha ${slotNumber} apagado localmente.`);
    await onRefreshSlots();
  };

  return (
    <div className="allow-touch-scroll flex h-full w-full flex-col overflow-y-auto bg-[#07050c] bg-[radial-gradient(ellipse_at_top,rgba(153,27,27,0.14)_0%,rgba(7,5,12,0.98)_65%)] px-4 sm:px-6 py-5 sm:py-6 text-[#e8e2d5]">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 border-b border-[#c89d45]/25 pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c89d45]">
            Gerenciamento de Crônicas
          </p>
          <h2 className="font-display mt-0.5 text-2xl sm:text-3xl font-bold text-[#f5f0e6]">
            Selecionar Espaço de Campanha
          </h2>
        </div>

        <button
          type="button"
          onClick={onBackToMenu}
          className="flex min-h-[42px] items-center gap-2 rounded-md border border-white/15 bg-[#120d1d] px-4 py-2 text-xs font-semibold text-[#d4cbb8] hover:border-[#c89d45] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#c89d45]" />
          <span>Voltar ao Menu Principal</span>
        </button>
      </div>

      {/* Protagonist Picker for Empty Campaign Slots */}
      <div className="mx-auto mt-4 flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 rounded-lg border border-[#c89d45]/30 bg-[#110c1c]/90 px-4 py-3 text-xs">
        <span className="text-[#cfc6b6]">
          Herói para Nova Campanha:
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {CHARACTER_LIST.map((char) => (
            <button
              key={char.id}
              type="button"
              onClick={() => onSelectCharacter(char.id)}
              className={`flex items-center gap-2 rounded border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                selectedCharacterId === char.id
                  ? 'border-[#c89d45] bg-[#991b1b] text-white'
                  : 'border-white/15 bg-[#171226] text-[#bfb5a4] hover:border-white/30'
              }`}
            >
              <img
                src={char.portraitSrc}
                alt={char.name}
                referrerPolicy="no-referrer"
                className="h-5 w-5 rounded-full object-cover object-top"
              />
              <span>{char.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Truthful Supabase Audit Banner */}
      {cloudAudit && (
        <div
          className={`mx-auto mt-3 flex w-full max-w-6xl items-center justify-between gap-3 rounded-md border px-4 py-2.5 text-xs ${
            cloudAudit.isFunctional
              ? 'border-emerald-500/40 bg-emerald-950/25 text-emerald-200'
              : 'border-amber-500/35 bg-[#161124] text-[#d4cbb8]'
          }`}
        >
          <div className="flex items-center gap-2">
            {cloudAudit.isFunctional ? (
              <Cloud className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <CloudOff className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <div>
              <span className="font-semibold text-white">{cloudAudit.label}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{cloudAudit.detail}</span>
            </div>
          </div>
        </div>
      )}

      {feedbackMessage && (
        <div className="mx-auto mt-3 w-full max-w-6xl rounded-md border border-[#c89d45]/40 bg-[#171226] px-4 py-2.5 text-xs text-[#f5f0e6]">
          {feedbackMessage}
        </div>
      )}

      <div className="mx-auto mt-6 grid w-full max-w-6xl grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((slotNumber) => {
          const save = slots[slotNumber];
          const conflict = conflicts[slotNumber];
          const roomName = save
            ? WORLD_ROOMS[save.checkpoint.roomId]?.name || 'Floresta dos Corvos'
            : null;
          const charDef = save
            ? getCharacterDefinition(save.progression.characterId)
            : getCharacterDefinition(selectedCharacterId);

          return (
            <div
              key={slotNumber}
              className="flex flex-col justify-between rounded-lg border border-white/10 bg-[#120e1c] p-5"
            >
              {save ? (
                <div>
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={charDef.portraitSrc}
                        alt={charDef.name}
                        referrerPolicy="no-referrer"
                        className="h-10 w-10 rounded border border-[#c89d45]/60 object-cover object-top"
                      />
                      <div>
                        <span className="text-xs text-[#c89d45]">Espaço 0{slotNumber}</span>
                        <h3 className="font-display text-base font-bold text-[#f5f0e6]">
                          {save.progression.characterName}
                        </h3>
                      </div>
                    </div>
                    <span className="font-mono-tabular text-xs text-[#a89f91]">
                      NV {save.progression.level} · v{save.revision}
                    </span>
                  </div>

                  {/* Unboxed Tabular Stats */}
                  <div className="mt-4 space-y-2 text-xs text-[#cfc6b6] font-mono-tabular">
                    <div className="flex justify-between">
                      <span className="text-[#9c9283]">Vitalidade (HP)</span>
                      <span>
                        {save.progression.currentHp} / {save.progression.maxHp}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#9c9283]">Energia Umbral</span>
                      <span>
                        {save.progression.currentUmbra} / {save.progression.maxUmbra}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#9c9283]">Experiência</span>
                      <span>
                        {save.progression.experience} / {save.progression.experienceToNextLevel}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#9c9283]">Brasas de Ouro</span>
                      <span className="text-[#fbbf24]">{save.inventory.goldCinders}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#9c9283]">Inimigos Derrotados</span>
                      <span>{save.enemiesSlainCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#9c9283]">Tempo de Crônica</span>
                      <span>{formatPlaytime(save.playtimeSeconds)}</span>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-white/10 pt-3 text-xs">
                    <p className="text-[#9c9283]">Ponto de Salvamento Atual</p>
                    <p className="font-medium text-[#e8e2d5] mt-0.5">{roomName}</p>
                    <p className="mt-1 text-[11px] text-[#8f8575] font-mono-tabular">
                      Atualizado: {new Date(save.updatedAt).toLocaleString('pt-BR')}
                    </p>
                    <div className="mt-2 flex items-center gap-2 text-[11px] text-[#a89f91]">
                      <Database className="w-3.5 h-3.5 text-[#c89d45]" />
                      <span>IndexedDB Local Ativo</span>
                      <span aria-hidden="true">·</span>
                      {cloudAudit?.isFunctional && save.syncStatus === 'synced' ? (
                        <>
                          <Cloud className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-300">Sincronizado na Nuvem</span>
                        </>
                      ) : save.syncStatus === 'conflict' ? (
                        <>
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                          <span className="text-amber-300">Conflito de Versão</span>
                        </>
                      ) : (
                        <>
                          <CloudOff className="w-3.5 h-3.5 text-[#8f8575]" />
                          <span>Somente Local (Nuvem Pendente)</span>
                        </>
                      )}
                    </div>
                  </div>

                  {conflict && (
                    <div className="mt-3 rounded border border-amber-500/40 bg-amber-950/30 p-3 text-xs text-amber-200">
                      <div className="flex items-center gap-1.5 font-semibold text-amber-300">
                        <AlertTriangle className="w-4 h-4" />
                        <span>Conflito de Sincronização Detectado</span>
                      </div>
                      <p className="mt-1 text-[11px]">
                        Local (v{conflict.localSave.revision}) vs Nuvem (v{conflict.cloudSave.revision})
                      </p>
                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleResolveConflict(slotNumber, 'keep_local')}
                          className="flex-1 rounded bg-[#991b1b] py-1.5 text-[11px] font-semibold text-white"
                        >
                          Usar Local
                        </button>
                        <button
                          type="button"
                          onClick={() => handleResolveConflict(slotNumber, 'keep_cloud')}
                          className="flex-1 rounded bg-[#3b0764] py-1.5 text-[11px] font-semibold text-white"
                        >
                          Usar Nuvem
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
                  <span className="text-xs text-[#8f8575]">Espaço 0{slotNumber}</span>
                  <h3 className="font-display mt-1 text-base font-semibold text-[#b8ae9c]">
                    Crônica Vazia
                  </h3>
                  <p className="mt-2 text-xs text-[#857b6b] max-w-xs">
                    Inicie uma nova jornada na Floresta dos Corvos com{' '}
                    <strong className="text-[#e8e2d5]">{charDef.name}</strong>.
                  </p>
                </div>
              )}

              {/* Slot Action Buttons */}
              <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
                {save ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onSelectAndLaunchSlot(save, false)}
                      className="w-full flex items-center justify-center gap-2 rounded-md border border-[#c89d45] bg-[#991b1b] py-2.5 text-xs font-semibold text-white hover:bg-[#b91c1c] transition-colors cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Jogar Crônica 0{slotNumber}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSyncSlot(slotNumber)}
                        disabled={syncingSlot === slotNumber || !cloudAudit?.isFunctional}
                        title={
                          cloudAudit?.isFunctional
                            ? 'Sincronizar com Supabase'
                            : cloudAudit?.detail || 'Configure o Supabase para sincronizar na nuvem'
                        }
                        className="flex-1 flex items-center justify-center gap-1.5 rounded-md border border-white/15 bg-[#171226] py-2 text-xs font-medium text-[#d4cbb8] hover:border-[#c89d45] hover:text-white disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${syncingSlot === slotNumber ? 'animate-spin' : ''}`}
                        />
                        <span>
                          {cloudAudit?.isFunctional ? 'Sincronizar Nuvem' : 'Nuvem Indisponível'}
                        </span>
                      </button>

                      {confirmDeleteSlot === slotNumber ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteSlot(slotNumber)}
                          className="rounded-md bg-red-700 px-3 py-2 text-xs font-semibold text-white hover:bg-red-600 transition-colors cursor-pointer"
                        >
                          Confirmar Exclusão
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteSlot(slotNumber)}
                          className="rounded-md border border-white/15 bg-[#171226] p-2 text-[#a89f91] hover:border-red-500 hover:text-red-400 transition-colors cursor-pointer"
                          aria-label={`Apagar espaço ${slotNumber}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => handleStartNewSlot(slotNumber)}
                      className="w-full flex items-center justify-center gap-2 rounded-md border border-[#c89d45]/60 bg-[#991b1b] py-2.5 text-xs font-semibold text-white hover:bg-[#b91c1c] transition-colors cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Iniciar Nova Campanha ({charDef.name.split(' ')[0]})</span>
                    </button>

                    {cloudAudit?.isFunctional && (
                      <button
                        type="button"
                        onClick={() => handleSyncSlot(slotNumber)}
                        disabled={syncingSlot === slotNumber}
                        className="w-full flex items-center justify-center gap-1.5 rounded-md border border-white/15 bg-[#171226] py-2 text-xs font-medium text-[#d4cbb8] hover:border-[#c89d45] transition-colors cursor-pointer"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${syncingSlot === slotNumber ? 'animate-spin' : ''}`}
                        />
                        <span>Recuperar da Nuvem Supabase</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
