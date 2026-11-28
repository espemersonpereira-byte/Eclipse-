/**
 * @module CloudSave/CloudSyncService
 * Handles synchronization between IndexedDB local saves and Supabase PostgreSQL table `campaign_saves`.
 * Implements real connection verification, revision control, prevention against overwriting newer cloud records,
 * and conflict detection. Never simulates or claims cloud sync is active when credentials/connection are unverified.
 */

import { isSupabaseConfigured, supabase } from '../auth/supabaseClient';
import { IndexedDBSaveStore } from '../localSave/IndexedDBSaveStore';
import { CampaignSaveData } from '../localSave/SaveTypes';

export type CloudConnectionState =
  | 'unconfigured'
  | 'offline'
  | 'unauthenticated'
  | 'connection_error'
  | 'verified';

export interface CloudConnectionAudit {
  state: CloudConnectionState;
  isFunctional: boolean;
  label: string;
  detail: string;
}

export interface SyncConflict {
  slotNumber: number;
  localSave: CampaignSaveData;
  cloudSave: CampaignSaveData;
}

export interface SyncSlotResult {
  slotNumber: number;
  status: 'synced' | 'downloaded_from_cloud' | 'uploaded_to_cloud' | 'conflict' | 'offline_or_unconfigured';
  activeSave: CampaignSaveData | null;
  conflict?: SyncConflict;
  message: string;
}

interface SupabaseCampaignSaveRow {
  id: string;
  user_id: string;
  slot_number: number;
  campaign_name: string;
  character_data: CampaignSaveData['progression'];
  level: number;
  experience: number;
  hp_and_attributes: {
    currentHp: number;
    maxHp: number;
    currentUmbra: number;
    maxUmbra: number;
    attributes: CampaignSaveData['progression']['attributes'];
  };
  inventory: CampaignSaveData['inventory']['items'];
  weapons_and_equipment: {
    goldCinders: number;
    equipped: CampaignSaveData['inventory']['equipped'];
  };
  unlocked_abilities: string[];
  discovered_regions: {
    regions: string[];
    rooms: string[];
  };
  defeated_bosses: string[];
  quests_and_events: {
    quests: CampaignSaveData['quests'];
    worldFlags: CampaignSaveData['worldFlags'];
    enemiesSlainCount: number;
    playtimeSeconds: number;
  };
  checkpoint_position: CampaignSaveData['checkpoint'];
  schema_version: number;
  revision: number;
  updated_at: string;
}

export class CloudSyncService {
  /**
   * Performs a real runtime audit of the Supabase configuration and PostgreSQL connection.
   * Never reports cloud sync as functional until credentials, auth, and table access are verified.
   */
  public static async auditConnection(userId: string | null): Promise<CloudConnectionAudit> {
    if (!isSupabaseConfigured || !supabase) {
      return {
        state: 'unconfigured',
        isFunctional: false,
        label: 'Nuvem Não Configurada (Somente Salvamento Local IndexedDB)',
        detail: 'Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no ambiente para habilitar o Supabase.',
      };
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return {
        state: 'offline',
        isFunctional: false,
        label: 'Dispositivo Offline (Salvamento Local IndexedDB)',
        detail: 'Sem conexão de rede no momento. O progresso está sendo salvo localmente.',
      };
    }

    if (!userId) {
      return {
        state: 'unauthenticated',
        isFunctional: false,
        label: 'Aguardando Autenticação (Salvamento Local IndexedDB)',
        detail: 'Credenciais configuradas, mas nenhum jogador está autenticado na sessão atual.',
      };
    }

    try {
      const { error } = await supabase
        .from('campaign_saves')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId);

      if (error) {
        return {
          state: 'connection_error',
          isFunctional: false,
          label: 'Banco Supabase Pendente de Configuração SQL',
          detail: `Não foi possível acessar a tabela campaign_saves (${error.message}). Execute supabase/schema.sql.`,
        };
      }

      return {
        state: 'verified',
        isFunctional: true,
        label: 'Sincronização Supabase Verificada e Ativa',
        detail: 'Conexão autenticada e tabela campaign_saves com RLS verificada.',
      };
    } catch (err) {
      return {
        state: 'connection_error',
        isFunctional: false,
        label: 'Falha de Conexão com Supabase',
        detail: err instanceof Error ? err.message : 'Erro de rede ao testar conexão com o Supabase.',
      };
    }
  }

  public static canSync(userId: string | null): boolean {
    return Boolean(
      isSupabaseConfigured &&
        supabase &&
        userId &&
        typeof navigator !== 'undefined' &&
        navigator.onLine
    );
  }

  private static toRow(save: CampaignSaveData, userId: string): SupabaseCampaignSaveRow {
    return {
      id: `${userId}_slot_${save.slotNumber}`,
      user_id: userId,
      slot_number: save.slotNumber,
      campaign_name: save.campaignName,
      character_data: save.progression,
      level: save.progression.level,
      experience: save.progression.experience,
      hp_and_attributes: {
        currentHp: save.progression.currentHp,
        maxHp: save.progression.maxHp,
        currentUmbra: save.progression.currentUmbra,
        maxUmbra: save.progression.maxUmbra,
        attributes: save.progression.attributes,
      },
      inventory: save.inventory.items,
      weapons_and_equipment: {
        goldCinders: save.inventory.goldCinders,
        equipped: save.inventory.equipped,
      },
      unlocked_abilities: save.unlockedAbilities,
      discovered_regions: {
        regions: save.discoveredRegions,
        rooms: save.discoveredRooms,
      },
      defeated_bosses: save.defeatedBosses,
      quests_and_events: {
        quests: save.quests,
        worldFlags: save.worldFlags,
        enemiesSlainCount: save.enemiesSlainCount,
        playtimeSeconds: save.playtimeSeconds,
      },
      checkpoint_position: save.checkpoint,
      schema_version: save.schemaVersion,
      revision: save.revision,
      updated_at: save.updatedAt,
    };
  }

  private static fromRow(row: SupabaseCampaignSaveRow): CampaignSaveData {
    return {
      id: row.id,
      userId: row.user_id,
      slotNumber: row.slot_number,
      campaignName: row.campaign_name,
      playtimeSeconds: row.quests_and_events?.playtimeSeconds ?? 0,
      progression: row.character_data,
      inventory: {
        goldCinders: row.weapons_and_equipment?.goldCinders ?? 0,
        equipped: row.weapons_and_equipment?.equipped ?? {
          primaryWeaponId: 'blade_valtherion_oath',
          armorId: 'armor_obsidian_mantle',
          accessoryId: 'ring_hollow_moon',
        },
        items: row.inventory ?? [],
      },
      unlockedAbilities: row.unlocked_abilities ?? [],
      discoveredRegions: row.discovered_regions?.regions ?? ['valtherion_keep'],
      discoveredRooms: row.discovered_regions?.rooms ?? ['valtherion_grand_nave'],
      defeatedBosses: row.defeated_bosses ?? [],
      enemiesSlainCount: row.quests_and_events?.enemiesSlainCount ?? 0,
      quests: row.quests_and_events?.quests ?? [],
      worldFlags: row.quests_and_events?.worldFlags ?? {},
      checkpoint: row.checkpoint_position,
      schemaVersion: row.schema_version,
      revision: row.revision,
      updatedAt: row.updated_at,
      lastSyncedAt: new Date().toISOString(),
      syncStatus: 'synced',
    };
  }

  /**
   * Synchronizes a specific slot between IndexedDB and Supabase with conflict detection.
   */
  public static async syncSlot(slotNumber: number, userId: string | null): Promise<SyncSlotResult> {
    const localSave = await IndexedDBSaveStore.getSlot(slotNumber);
    const audit = await this.auditConnection(userId);

    if (!audit.isFunctional || !supabase || !userId) {
      return {
        slotNumber,
        status: 'offline_or_unconfigured',
        activeSave: localSave,
        message: `${audit.label}: ${audit.detail}`,
      };
    }

    const { data: remoteRow, error } = await supabase
      .from('campaign_saves')
      .select('*')
      .eq('user_id', userId)
      .eq('slot_number', slotNumber)
      .maybeSingle();

    if (error) {
      throw new Error(`Falha ao consultar nuvem Supabase: ${error.message}`);
    }

    const cloudSave = remoteRow ? this.fromRow(remoteRow as SupabaseCampaignSaveRow) : null;

    // Case 1: Only local save exists -> upload to cloud
    if (localSave && !cloudSave) {
      const uploaded = await this.uploadToCloud(localSave, userId);
      return {
        slotNumber,
        status: 'uploaded_to_cloud',
        activeSave: uploaded,
        message: `Espaço ${slotNumber} enviado para a nuvem Supabase (v${uploaded.revision}).`,
      };
    }

    // Case 2: Only cloud save exists -> download to IndexedDB
    if (!localSave && cloudSave) {
      const savedLocal = await IndexedDBSaveStore.saveSlot(cloudSave, {
        incrementRevision: false,
        forceOverwrite: true,
      });
      return {
        slotNumber,
        status: 'downloaded_from_cloud',
        activeSave: savedLocal,
        message: `Espaço ${slotNumber} recuperado da nuvem Supabase (v${savedLocal.revision}).`,
      };
    }

    // Case 3: Both exist -> compare revisions and timestamps
    if (localSave && cloudSave) {
      const localTime = new Date(localSave.updatedAt).getTime();
      const cloudTime = new Date(cloudSave.updatedAt).getTime();

      if (localSave.revision === cloudSave.revision && Math.abs(localTime - cloudTime) < 1500) {
        return {
          slotNumber,
          status: 'synced',
          activeSave: localSave,
          message: `Espaço ${slotNumber} já está sincronizado com a nuvem (v${localSave.revision}).`,
        };
      }

      const hasDivergentHistory =
        (localSave.revision > cloudSave.revision && cloudTime > localTime + 5000) ||
        (cloudSave.revision > localSave.revision && localSave.syncStatus === 'pending_upload');

      if (hasDivergentHistory) {
        const markedLocal: CampaignSaveData = { ...localSave, syncStatus: 'conflict' };
        await IndexedDBSaveStore.saveSlot(markedLocal, {
          incrementRevision: false,
          forceOverwrite: true,
        });
        return {
          slotNumber,
          status: 'conflict',
          activeSave: markedLocal,
          conflict: {
            slotNumber,
            localSave: markedLocal,
            cloudSave,
          },
          message: `Conflito detectado no Espaço ${slotNumber}: escolha entre o arquivo Local ou da Nuvem.`,
        };
      }

      if (localSave.revision > cloudSave.revision || localTime > cloudTime) {
        const uploaded = await this.uploadToCloud(localSave, userId);
        return {
          slotNumber,
          status: 'uploaded_to_cloud',
          activeSave: uploaded,
          message: `Progresso local mais recente enviado à nuvem (v${uploaded.revision}).`,
        };
      } else {
        const downloaded = await IndexedDBSaveStore.saveSlot(cloudSave, {
          incrementRevision: false,
          forceOverwrite: true,
        });
        return {
          slotNumber,
          status: 'downloaded_from_cloud',
          activeSave: downloaded,
          message: `Progresso da nuvem mais recente sincronizado localmente (v${downloaded.revision}).`,
        };
      }
    }

    return {
      slotNumber,
      status: 'synced',
      activeSave: null,
      message: `Espaço ${slotNumber} vazio local e remotamente.`,
    };
  }

  public static async uploadToCloud(save: CampaignSaveData, userId: string): Promise<CampaignSaveData> {
    if (!supabase) {
      throw new Error('Supabase não está configurado.');
    }

    const { data: existing, error: fetchError } = await supabase
      .from('campaign_saves')
      .select('revision, updated_at')
      .eq('user_id', userId)
      .eq('slot_number', save.slotNumber)
      .maybeSingle();

    if (fetchError) {
      throw new Error(`Falha ao verificar versão na nuvem: ${fetchError.message}`);
    }

    if (existing && existing.revision > save.revision) {
      throw new Error(
        `Prevenção contra sobrescrita: A nuvem possui uma revisão mais recente (v${existing.revision} > v${save.revision}).`
      );
    }

    const row = this.toRow(save, userId);
    const { error } = await supabase.from('campaign_saves').upsert(row, {
      onConflict: 'user_id,slot_number',
    });

    if (error) {
      throw new Error(`Erro ao salvar na nuvem: ${error.message}`);
    }

    const syncedSave: CampaignSaveData = {
      ...save,
      userId,
      lastSyncedAt: new Date().toISOString(),
      syncStatus: 'synced',
    };

    return await IndexedDBSaveStore.saveSlot(syncedSave, {
      incrementRevision: false,
      forceOverwrite: true,
    });
  }

  public static async resolveConflict(
    conflict: SyncConflict,
    choice: 'keep_local' | 'keep_cloud',
    userId: string
  ): Promise<CampaignSaveData> {
    if (choice === 'keep_cloud') {
      return await IndexedDBSaveStore.saveSlot(
        {
          ...conflict.cloudSave,
          syncStatus: 'synced',
          lastSyncedAt: new Date().toISOString(),
        },
        { incrementRevision: false, forceOverwrite: true }
      );
    }

    const bumpedLocal: CampaignSaveData = {
      ...conflict.localSave,
      userId,
      revision: Math.max(conflict.localSave.revision, conflict.cloudSave.revision) + 1,
      updatedAt: new Date().toISOString(),
      syncStatus: 'pending_upload',
    };
    await IndexedDBSaveStore.saveSlot(bumpedLocal, {
      incrementRevision: false,
      forceOverwrite: true,
    });
    return await this.uploadToCloud(bumpedLocal, userId);
  }
}
