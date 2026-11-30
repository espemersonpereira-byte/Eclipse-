/**
 * @module Core/EventBus
 * Typed event emitter bridging Phaser 3.90.0 scenes and React UI layers.
 */

import { CampaignSaveData } from '../localSave/SaveTypes';
import { PlayableCharacterId } from '../progression/CharacterRoster';

export interface RadarEnemyMarker {
  id: string;
  name: string;
  x: number;
  y: number;
  isBoss: boolean;
}

export interface RadarPickupMarker {
  itemId: string;
  x: number;
  y: number;
  isWeapon: boolean;
}

export interface HudTelemetryPayload {
  characterId: PlayableCharacterId;
  characterName: string;
  currentHp: number;
  maxHp: number;
  currentUmbra: number;
  maxUmbra: number;
  level: number;
  experience: number;
  experienceToNextLevel: number;
  goldCinders: number;
  equippedWeaponName: string;
  signatureSkillName: string;
  signatureSkillCost: number;
  roomId: string;
  stageNumber?: number;
  roomName: string;
  regionName: string;
  roomWidth?: number;
  roomHeight?: number;
  sanctuaryX?: number;
  hasBoss?: boolean;
  nearSanctuary: boolean;
  sanctuaryName?: string;
  nearInteractableLabel?: string;
  activeBoss?: {
    id: string;
    name: string;
    title: string;
    currentHp: number;
    maxHp: number;
    phase: 1 | 2;
  };
  activeEnemies?: RadarEnemyMarker[];
  activePickups?: RadarPickupMarker[];
  gamepadConnected: boolean;
  playerX: number;
  playerY: number;
}

export interface CombatBannerPayload {
  text: string;
  tone: 'crimson' | 'gold' | 'violet' | 'emerald';
}

export interface VirtualControlState {
  left: boolean;
  right: boolean;
  jumpJustPressed: boolean;
  attackJustPressed: boolean;
  skillJustPressed: boolean;
  dodgeJustPressed: boolean;
  interactJustPressed: boolean;
}

export interface BossIntroPayload {
  id: string;
  name: string;
  title: string;
  stageNumber: number;
  tagline: string;
  accentHex: string;
}

export interface BossDefeatedPayload {
  id: string;
  name: string;
  title: string;
  stageNumber: number;
  xpReward: number;
  goldReward: number;
  rewardAnnouncement: string;
  accentHex: string;
}

export interface StageCompletedPayload {
  completedRoomId: string;
  stageNumber: number;
  stageName: string;
  regionName: string;
  targetRoomId: string;
  targetRegionId: string;
  targetStageNumber: number;
  targetStageName: string;
  targetSpawnX: number;
  targetSpawnY: number;
  enemiesSlainInStage: number;
  xpReward: number;
  goldReward: number;
  bonusItemId?: string;
  isCampaignFinale?: boolean;
}

type EventMap = {
  'hud:update': HudTelemetryPayload;
  'banner:notify': CombatBannerPayload;
  'boss:intro_start': BossIntroPayload;
  'boss:intro_end': void;
  'boss:defeated': BossDefeatedPayload;
  'sanctuary:rest': { savePointId: string; roomId: string; regionId: string; x: number; y: number };
  'room:transition': { targetRoomId: string; targetRegionId: string; spawnX: number; spawnY: number };
  'room:fast_travel': { targetRoomId: string; targetRegionId: string; spawnX: number; spawnY: number };
  'stage:completed': StageCompletedPayload;
  'stage:advance_confirmed': {
    targetRoomId: string;
    targetRegionId: string;
    spawnX: number;
    spawnY: number;
  };
  'chest:opened': { chestId: string; itemId: string; goldAmount: number; label: string };
  'item:pickup': { pickupFlagId?: string; itemId: string; quantity: number };
  'player:potion_drank': { itemId: string; healAmount: number; umbraAmount: number };
  'player:weapon_equipped': { weaponId: string };
  'player:enemy_slain': { enemyId: string; xpEarned: number; goldEarned: number; isBoss?: boolean };
  'player:died': void;
  'game:toggle_pause': void;
  'game:set_paused': boolean;
  'game:respawn': CampaignSaveData;
  'input:virtual': Partial<VirtualControlState>;
};

type Listener<K extends keyof EventMap> = (payload: EventMap[K]) => void;

class TypedEventBus {
  private listeners = new Map<keyof EventMap, Set<(payload: unknown) => void>>();

  public on<K extends keyof EventMap>(event: K, listener: Listener<K>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    const wrapped = listener as (payload: unknown) => void;
    set.add(wrapped);
    return () => {
      this.listeners.get(event)?.delete(wrapped);
    };
  }

  public off<K extends keyof EventMap>(event: K, listener: Listener<K>): void {
    const wrapped = listener as (payload: unknown) => void;
    this.listeners.get(event)?.delete(wrapped);
  }

  public emit<K extends keyof EventMap>(event: K, payload: EventMap[K]): void {
    this.listeners.get(event)?.forEach((listener) => {
      try {
        listener(payload);
      } catch (err) {
        console.error(`[EventBus] Erro no evento ${String(event)}:`, err);
      }
    });
  }
}

export const EventBus = new TypedEventBus();
