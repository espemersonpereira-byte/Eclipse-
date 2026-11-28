/**
 * @module LocalSave/SaveTypes
 * Canonical Campaign Save Schema for ECLIPSE — O Reino das Sombras.
 * Preserves existing saves while adding multi-character selection, narrative journal entries,
 * per-enemy kill breakdown, and discovered gallery art.
 */

import { getCharacterDefinition, PlayableCharacterId } from '../progression/CharacterRoster';
import { INITIAL_PROGRESSION_STATE, ProgressionState } from '../progression/ProgressionSystem';
import { INITIAL_INVENTORY_STATE, InventoryState } from '../inventory/InventorySystem';
import {
  DEFAULT_SPAWN_POSITION,
  DEFAULT_STARTING_ROOM_ID,
  DEFAULT_STARTING_SAVE_POINT_ID,
} from '../world/WorldRegistry';

export const CURRENT_SAVE_SCHEMA_VERSION = 2;

export interface QuestRecord {
  questId: string;
  title: string;
  status: 'active' | 'completed';
  updatedAt: string;
}

export interface SaveCheckpoint {
  regionId: string;
  roomId: string;
  savePointId: string;
  positionX: number;
  positionY: number;
}

export interface CampaignSaveData {
  id: string;
  userId: string | null;
  slotNumber: number; // 1, 2, or 3
  campaignName: string;
  playtimeSeconds: number;
  progression: ProgressionState;
  inventory: InventoryState;
  unlockedAbilities: string[];
  discoveredRegions: string[];
  discoveredRooms: string[];
  defeatedBosses: string[];
  enemiesSlainCount: number;
  enemiesSlainById?: Record<string, number>;
  journalEntries?: string[];
  quests: QuestRecord[];
  worldFlags: Record<string, boolean>;
  checkpoint: SaveCheckpoint;
  schemaVersion: number;
  revision: number;
  updatedAt: string;
  lastSyncedAt: string | null;
  syncStatus: 'local_only' | 'synced' | 'pending_upload' | 'conflict';
}

export function createNewCampaignSave(
  slotNumber: number,
  userId: string | null = null,
  campaignName?: string,
  characterId: PlayableCharacterId = 'kaelen_shadow_warden'
): CampaignSaveData {
  const now = new Date().toISOString();
  const ownerPrefix = userId ?? 'local';
  const charDef = getCharacterDefinition(characterId);

  const startingArmorId =
    characterId === 'sylvara_blood_huntress'
      ? 'armor_raven_stalker_coat'
      : characterId === 'vaelen_abyssal_sorcerer'
      ? 'armor_astral_vestments'
      : 'armor_obsidian_mantle';

  return {
    id: `${ownerPrefix}_slot_${slotNumber}`,
    userId,
    slotNumber,
    campaignName: campaignName || `Crônica ${slotNumber} — ${charDef.name}`,
    playtimeSeconds: 0,
    progression: {
      ...INITIAL_PROGRESSION_STATE,
      characterId: charDef.id,
      characterName: charDef.name,
      characterTitle: charDef.title,
      maxHp: charDef.baseHp,
      currentHp: charDef.baseHp,
      maxUmbra: charDef.baseUmbra,
      currentUmbra: charDef.baseUmbra,
      attributes: { ...charDef.startingAttributes },
    },
    inventory: {
      ...INITIAL_INVENTORY_STATE,
      equipped: {
        primaryWeaponId: charDef.weaponId,
        armorId: startingArmorId,
        accessoryId: 'ring_hollow_moon',
      },
      items: [
        { itemId: charDef.weaponId, quantity: 1, acquiredAt: now },
        { itemId: startingArmorId, quantity: 1, acquiredAt: now },
        { itemId: 'ring_hollow_moon', quantity: 1, acquiredAt: now },
        { itemId: 'elixir_sanguine_draught', quantity: 3, acquiredAt: now },
        { itemId: 'elixir_umbral_nectar', quantity: 3, acquiredAt: now },
      ],
    },
    unlockedAbilities: ['shadow_dash', 'crimson_cleave', charDef.signatureSkillId],
    discoveredRegions: ['crow_forest_region'],
    discoveredRooms: [DEFAULT_STARTING_ROOM_ID],
    defeatedBosses: [],
    enemiesSlainCount: 0,
    enemiesSlainById: {},
    journalEntries: [
      'journal_01_eclipse_ritual',
      `journal_char_${charDef.id}`,
    ],
    quests: [
      {
        questId: 'quest_01_rescue_lyra',
        title: 'Atravessar a Floresta dos Corvos e Resgatar Lyra Astrea',
        status: 'active',
        updatedAt: now,
      },
      {
        questId: 'quest_02_breach_gates',
        title: 'Alcançar os Portões Monumentais de Valtherion',
        status: 'active',
        updatedAt: now,
      },
    ],
    worldFlags: {
      intro_monologue_seen: true,
      first_sanctuary_kindled: false,
    },
    checkpoint: {
      regionId: 'crow_forest_region',
      roomId: DEFAULT_STARTING_ROOM_ID,
      savePointId: DEFAULT_STARTING_SAVE_POINT_ID,
      positionX: DEFAULT_SPAWN_POSITION.x,
      positionY: DEFAULT_SPAWN_POSITION.y,
    },
    schemaVersion: CURRENT_SAVE_SCHEMA_VERSION,
    revision: 1,
    updatedAt: now,
    lastSyncedAt: null,
    syncStatus: 'local_only',
  };
}
