/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * ECLIPSE — O Reino das Sombras
 * Fundação Comercial Multiplataforma (Phaser 3.90.0 + React 19 + TypeScript + IndexedDB + Supabase Cloud)
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { GothicAudioEngine } from './audio/GothicAudioEngine';
import { AuthService } from './auth/AuthService';
import { CloudSyncService } from './cloudSave/CloudSyncService';
import {
  BossDefeatedPayload,
  BossIntroPayload,
  CombatBannerPayload,
  EventBus,
  HudTelemetryPayload,
} from './core/EventBus';
import { GameEngine } from './core/GameEngine';
import { PlatformBridge } from './core/PlatformBridge';
import { InventorySystem } from './inventory/InventorySystem';
import { IndexedDBSaveStore } from './localSave/IndexedDBSaveStore';
import { CampaignSaveData, createNewCampaignSave } from './localSave/SaveTypes';
import { getCharacterDefinition, PlayableCharacterId } from './progression/CharacterRoster';
import { ProgressionSystem } from './progression/ProgressionSystem';
import { AuthModal } from './ui/AuthModal';
import { BossEncounterOverlay } from './ui/BossEncounterOverlay';
import { CampaignSelect } from './ui/CampaignSelect';
import { CharacterSelectModal } from './ui/CharacterSelectModal';
import { CinematicIntro } from './ui/CinematicIntro';
import { GameHUD } from './ui/GameHUD';
import { InStageMapOverlay } from './ui/InStageMapOverlay';
import { MainMenu } from './ui/MainMenu';
import { getRegisteredGuardian, OpeningScreen } from './ui/OpeningScreen';
import { PauseModal } from './ui/PauseModal';
import { OfflineIndicator } from './ui/PWAInstallButton';
import { StageCompleteModal, StageCompleteSummary } from './ui/StageCompleteModal';
import { StageProgressBar } from './ui/StageProgressBar';
import { TouchControls } from './ui/TouchControls';
import { DEFAULT_STARTING_ROOM_ID, WORLD_ROOMS } from './world/WorldRegistry';

type ScreenState =
  | 'OPENING'
  | 'MAIN_MENU'
  | 'CAMPAIGN_SELECT'
  | 'CINEMATIC_INTRO'
  | 'PLAYING';

const INITIAL_TELEMETRY: HudTelemetryPayload = {
  characterId: 'kaelen_shadow_warden',
  characterName: 'Kaelen Vane',
  equippedWeaponName: 'Espada do Juramento Cinzento',
  signatureSkillName: 'Onda Carmesim do Eclipse',
  signatureSkillCost: 14,
  currentHp: 130,
  maxHp: 130,
  currentUmbra: 65,
  maxUmbra: 65,
  level: 1,
  experience: 0,
  experienceToNextLevel: 120,
  goldCinders: 50,
  roomId: DEFAULT_STARTING_ROOM_ID,
  roomName: WORLD_ROOMS[DEFAULT_STARTING_ROOM_ID].name,
  regionName: WORLD_ROOMS[DEFAULT_STARTING_ROOM_ID].regionName,
  nearSanctuary: false,
  gamepadConnected: false,
  playerX: 160,
  playerY: 396,
};

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('OPENING');
  const [isFadingCurtain, setIsFadingCurtain] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [characterModalOpen, setCharacterModalOpen] = useState(false);
  const [isStageMapOpen, setIsStageMapOpen] = useState(false);
  const [selectedCharacterId, setSelectedCharacterId] = useState<PlayableCharacterId>(() => {
    const profile = getRegisteredGuardian();
    return profile?.favoriteHeroId || 'kaelen_shadow_warden';
  });

  const [slots, setSlots] = useState<Record<number, CampaignSaveData | null>>({
    1: null,
    2: null,
    3: null,
  });

  const [activeSave, setActiveSave] = useState<CampaignSaveData | null>(null);
  const [telemetry, setTelemetry] = useState<HudTelemetryPayload>(INITIAL_TELEMETRY);
  const [banner, setBanner] = useState<CombatBannerPayload | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isPlayerDead, setIsPlayerDead] = useState(false);
  const [completedStageSummary, setCompletedStageSummary] = useState<StageCompleteSummary | null>(
    null
  );
  const [activeBossIntro, setActiveBossIntro] = useState<BossIntroPayload | null>(null);
  const [bossDefeatedBanner, setBossDefeatedBanner] = useState<BossDefeatedPayload | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [showTouchControls, setShowTouchControls] = useState(
    () => PlatformBridge.detectCapabilities().isTouchDevice
  );

  const bannerTimeoutRef = useRef<number | null>(null);
  const bossDefeatedTimeoutRef = useRef<number | null>(null);
  const fadeTimeoutRef = useRef<number | null>(null);

  const transitionToScreen = useCallback(
    (nextScreen: ScreenState) => {
      if (nextScreen === screen) return;
      if (fadeTimeoutRef.current) {
        window.clearTimeout(fadeTimeoutRef.current);
      }
      setIsFadingCurtain(true);
      fadeTimeoutRef.current = window.setTimeout(() => {
        setScreen(nextScreen);
        fadeTimeoutRef.current = window.setTimeout(() => {
          setIsFadingCurtain(false);
        }, 280);
      }, 260);
    },
    [screen]
  );

  const showNotification = useCallback((payload: CombatBannerPayload) => {
    setBanner(payload);
    if (bannerTimeoutRef.current) {
      window.clearTimeout(bannerTimeoutRef.current);
    }
    bannerTimeoutRef.current = window.setTimeout(() => {
      setBanner(null);
    }, 3600);
  }, []);

  const refreshSlots = useCallback(async () => {
    const loaded = await IndexedDBSaveStore.listAllSlots();
    setSlots(loaded);
  }, []);

  // Load initial IndexedDB saves, Supabase session, and start continuous Vampiric Dark Music
  useEffect(() => {
    GothicAudioEngine.setMusicTheme('menu');
    refreshSlots();

    AuthService.getCurrentUser().then((user) => {
      setCurrentUser(user);
    });

    const unsubAuth = AuthService.onAuthStateChange((user) => {
      setCurrentUser(user);
    });

    const preventGestureZoom = (e: Event) => {
      e.preventDefault();
    };
    document.addEventListener('gesturestart', preventGestureZoom, { passive: false });
    document.addEventListener('gesturechange', preventGestureZoom, { passive: false });

    return () => {
      unsubAuth();
      document.removeEventListener('gesturestart', preventGestureZoom);
      document.removeEventListener('gesturechange', preventGestureZoom);
    };
  }, [refreshSlots]);

  // Automatically restore Menu musical identity whenever leaving gameplay
  useEffect(() => {
    if (screen !== 'PLAYING') {
      GothicAudioEngine.setMusicTheme('menu');
    }
  }, [screen]);

  const mostRecentSave = useMemo(() => {
    const valid = Object.values(slots).filter((s): s is CampaignSaveData => s !== null);
    if (valid.length === 0) return null;
    return valid.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )[0];
  }, [slots]);

  const persistActiveCampaign = useCallback(
    async (updatedSave: CampaignSaveData, notifyLabel?: string) => {
      try {
        const localSaved = await IndexedDBSaveStore.saveSlot(
          {
            ...updatedSave,
            userId: currentUser?.id ?? updatedSave.userId,
            syncStatus: currentUser ? 'pending_upload' : 'local_only',
          },
          { incrementRevision: true }
        );

        let finalSave = localSaved;

        if (currentUser && CloudSyncService.canSync(currentUser.id)) {
          try {
            finalSave = await CloudSyncService.uploadToCloud(localSaved, currentUser.id);
          } catch {
            // Keep pending_upload locally if network/table isn't ready
          }
        }

        GameEngine.setActiveSave(finalSave);
        setActiveSave(finalSave);
        await refreshSlots();

        if (notifyLabel) {
          showNotification({
            text: `${notifyLabel}`,
            tone: 'violet',
          });
        }
      } catch (err) {
        showNotification({
          text: err instanceof Error ? err.message : 'Erro ao salvar progresso.',
          tone: 'crimson',
        });
      }
    },
    [currentUser, refreshSlots, showNotification]
  );

  // Mount Phaser 3.90.0 engine when entering PLAYING state
  useEffect(() => {
    if (screen !== 'PLAYING' || !activeSave) {
      return;
    }

    GameEngine.mountGame('eclipse-phaser-container', activeSave);

    const unsubHud = EventBus.on('hud:update', (payload) => {
      setTelemetry(payload);
    });

    const unsubBanner = EventBus.on('banner:notify', (payload) => {
      showNotification(payload);
    });

    const unsubBossIntroStart = EventBus.on('boss:intro_start', (payload) => {
      setActiveBossIntro(payload);
    });

    const unsubBossIntroEnd = EventBus.on('boss:intro_end', () => {
      setActiveBossIntro(null);
    });

    const unsubBossDefeated = EventBus.on('boss:defeated', (payload) => {
      setActiveBossIntro(null);
      setBossDefeatedBanner(payload);
      if (bossDefeatedTimeoutRef.current) {
        window.clearTimeout(bossDefeatedTimeoutRef.current);
      }
      bossDefeatedTimeoutRef.current = window.setTimeout(() => {
        setBossDefeatedBanner(null);
      }, 4600);
    });

    const unsubSanctuary = EventBus.on('sanctuary:rest', ({ savePointId, roomId, x, y }) => {
      const current = GameEngine.getActiveSave();
      let nextInv = current.inventory;
      if (InventorySystem.getItemQuantity(nextInv, 'elixir_sanguine_draught') < 2) {
        nextInv = InventorySystem.addItem(nextInv, 'elixir_sanguine_draught', 1);
      }
      if (InventorySystem.getItemQuantity(nextInv, 'elixir_umbral_nectar') < 2) {
        nextInv = InventorySystem.addItem(nextInv, 'elixir_umbral_nectar', 1);
      }

      const updated: CampaignSaveData = {
        ...current,
        inventory: nextInv,
        worldFlags: {
          ...current.worldFlags,
          first_sanctuary_kindled: true,
          [`sanctuary_${savePointId}`]: true,
        },
        checkpoint: {
          ...current.checkpoint,
          roomId,
          savePointId,
          positionX: x,
          positionY: y,
        },
      };
      persistActiveCampaign(
        updated,
        'Jogo salvo no Altar da Chama Umbral! (Use Poções na Mochila para restaurar Sangue/Magia)'
      );
    });

    const unsubItemPickup = EventBus.on(
      'item:pickup',
      ({ pickupFlagId, itemId, quantity }) => {
        const current = GameEngine.getActiveSave();
        const nextInv = InventorySystem.addItem(current.inventory, itemId, quantity);
        const def = InventorySystem.getItemDefinition(itemId);
        const nextFlags = pickupFlagId
          ? { ...current.worldFlags, [pickupFlagId]: true }
          : current.worldFlags;

        const updated: CampaignSaveData = {
          ...current,
          inventory: nextInv,
          worldFlags: nextFlags,
        };

        GameEngine.setActiveSave(updated);
        setActiveSave(updated);

        showNotification({
          text: `Coletado para a Mochila: ${def?.name || itemId} (x${quantity})`,
          tone: def?.category === 'weapon' ? 'gold' : 'emerald',
        });
      }
    );

    const unsubRoomTransition = EventBus.on(
      'room:transition',
      ({ targetRoomId, targetRegionId, spawnX, spawnY }) => {
        const current = GameEngine.getActiveSave();
        const nextRoom = WORLD_ROOMS[targetRoomId];
        const nextVisitedRooms = current.discoveredRooms.includes(targetRoomId)
          ? current.discoveredRooms
          : [...current.discoveredRooms, targetRoomId];
        const nextVisitedRegions = current.discoveredRegions.includes(targetRegionId)
          ? current.discoveredRegions
          : [...current.discoveredRegions, targetRegionId];

        const updated: CampaignSaveData = {
          ...current,
          discoveredRooms: nextVisitedRooms,
          discoveredRegions: nextVisitedRegions,
          checkpoint: {
            ...current.checkpoint,
            regionId: targetRegionId,
            roomId: targetRoomId,
            positionX: spawnX,
            positionY: spawnY,
          },
        };

        GameEngine.setActiveSave(updated);
        setActiveSave(updated);

        if (nextRoom) {
          showNotification({
            text: `Adentrando: ${nextRoom.name}`,
            tone: 'gold',
          });
        }
      }
    );

    const unsubChestOpened = EventBus.on(
      'chest:opened',
      ({ chestId, itemId, goldAmount, label }) => {
        const current = GameEngine.getActiveSave();
        let nextInventory = InventorySystem.addItem(current.inventory, itemId, 1);
        nextInventory = {
          ...nextInventory,
          goldCinders: nextInventory.goldCinders + goldAmount,
          equipped: { ...nextInventory.equipped },
        };
        const itemDef = InventorySystem.getItemDefinition(itemId);
        if (itemDef?.category === 'accessory') {
          nextInventory.equipped.accessoryId = itemDef.id;
        }

        const updated: CampaignSaveData = {
          ...current,
          inventory: nextInventory,
          worldFlags: {
            ...current.worldFlags,
            [`chest_${chestId}`]: true,
          },
        };

        persistActiveCampaign(
          updated,
          `${label} aberto: ${itemDef?.name || itemId} (+${goldAmount} Ouro)`
        );
      }
    );

    const unsubSlain = EventBus.on(
      'player:enemy_slain',
      ({ enemyId, xpEarned, goldEarned, isBoss }) => {
        const current = GameEngine.getActiveSave();
        const { updated: nextProgression, leveledUp } = ProgressionSystem.grantExperience(
          current.progression,
          xpEarned
        );

        const prevById = current.enemiesSlainById || {};
        const nextById = {
          ...prevById,
          [enemyId]: (prevById[enemyId] ?? 0) + 1,
        };

        const updated: CampaignSaveData = {
          ...current,
          progression: nextProgression,
          inventory: {
            ...current.inventory,
            goldCinders: current.inventory.goldCinders + goldEarned,
          },
          enemiesSlainCount: current.enemiesSlainCount + 1,
          enemiesSlainById: nextById,
        };

        if (isBoss) {
          persistActiveCampaign(updated);
        } else {
          GameEngine.setActiveSave(updated);
          setActiveSave(updated);
        }

        if (leveledUp) {
          const charDef = getCharacterDefinition(current.progression.characterId);
          showNotification({
            text: `Ascensão Umbral! ${charDef.name} alcançou o Nível ${nextProgression.level} (+Vitalidade, +Força).`,
            tone: 'gold',
          });
        }
      }
    );

    const unsubStageCompleted = EventBus.on('stage:completed', (payload) => {
      const current = GameEngine.getActiveSave();
      const clearFlagKey = `stage_cleared_${payload.completedRoomId}`;
      const isFirstClear = !current.worldFlags?.[clearFlagKey];

      let nextProgression = current.progression;
      let leveledUp = false;
      let nextInventory = current.inventory;

      // Grant bonus rewards strictly ONCE per stage (idempotent via persistent worldFlags)
      if (isFirstClear) {
        const xpRes = ProgressionSystem.grantExperience(current.progression, payload.xpReward);
        nextProgression = xpRes.updated;
        leveledUp = xpRes.leveledUp;

        nextInventory = {
          ...current.inventory,
          goldCinders: current.inventory.goldCinders + payload.goldReward,
        };
        if (payload.bonusItemId) {
          nextInventory = InventorySystem.addItem(nextInventory, payload.bonusItemId, 1);
        }
      }

      const nextVisitedRooms = current.discoveredRooms.includes(payload.targetRoomId)
        ? current.discoveredRooms
        : [...current.discoveredRooms, payload.targetRoomId];
      const nextVisitedRegions = current.discoveredRegions.includes(payload.targetRegionId)
        ? current.discoveredRegions
        : [...current.discoveredRegions, payload.targetRegionId];

      const updated: CampaignSaveData = {
        ...current,
        progression: nextProgression,
        inventory: nextInventory,
        discoveredRooms: nextVisitedRooms,
        discoveredRegions: nextVisitedRegions,
        worldFlags: {
          ...current.worldFlags,
          [clearFlagKey]: true,
        },
        checkpoint: {
          ...current.checkpoint,
          regionId: payload.targetRegionId,
          roomId: payload.targetRoomId,
          positionX: payload.targetSpawnX,
          positionY: payload.targetSpawnY,
        },
      };

      persistActiveCampaign(updated);
      setCompletedStageSummary({
        ...payload,
        isFirstClear,
        leveledUp,
        newLevel: nextProgression.level,
        characterId: getCharacterDefinition(nextProgression.characterId).id,
      });
    });

    const unsubDied = EventBus.on('player:died', () => {
      setIsPlayerDead(true);
    });

    const unsubTogglePause = EventBus.on('game:toggle_pause', () => {
      setIsPaused((prev) => {
        const next = !prev;
        EventBus.emit('game:set_paused', next);
        return next;
      });
    });

    const playtimeTimer = window.setInterval(() => {
      const current = GameEngine.getActiveSave();
      current.playtimeSeconds += 1;
    }, 1000);

    return () => {
      window.clearInterval(playtimeTimer);
      if (bossDefeatedTimeoutRef.current) {
        window.clearTimeout(bossDefeatedTimeoutRef.current);
      }
      setActiveBossIntro(null);
      setBossDefeatedBanner(null);
      unsubHud();
      unsubBanner();
      unsubBossIntroStart();
      unsubBossIntroEnd();
      unsubBossDefeated();
      unsubSanctuary();
      unsubItemPickup();
      unsubRoomTransition();
      unsubChestOpened();
      unsubSlain();
      unsubStageCompleted();
      unsubDied();
      unsubTogglePause();
      GameEngine.destroyGame();
    };
  }, [screen]);

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    GothicAudioEngine.setMuted(next);
  };

  const handleLaunchCampaign = (save: CampaignSaveData, showIntro = false) => {
    setActiveSave(save);
    const charDef = getCharacterDefinition(save.progression.characterId);
    setSelectedCharacterId(charDef.id);
    setIsPaused(false);
    setIsStageMapOpen(false);
    setIsPlayerDead(false);
    setCompletedStageSummary(null);
    transitionToScreen(showIntro ? 'CINEMATIC_INTRO' : 'PLAYING');
  };

  const handleStartNewJourneyWithCharacter = async (charId: PlayableCharacterId) => {
    setSelectedCharacterId(charId);
    setCharacterModalOpen(false);

    const targetSlot = !slots[1] ? 1 : !slots[2] ? 2 : !slots[3] ? 3 : 1;
    const newSave = createNewCampaignSave(
      targetSlot,
      currentUser?.id ?? null,
      undefined,
      charId
    );
    let saved = newSave;
    try {
      saved = await IndexedDBSaveStore.saveSlot(newSave, {
        incrementRevision: false,
        forceOverwrite: true,
      });
      await refreshSlots();
    } catch {
      // Fallback to in-memory save if storage is restricted
    }
    handleLaunchCampaign(saved, true);
  };

  const handleUseConsumableItem = async (itemId: string) => {
    if (!activeSave) return;
    const current = GameEngine.getActiveSave();
    const def = InventorySystem.getItemDefinition(itemId);
    if (!def || def.category !== 'consumable') return;

    const nextInv: typeof current.inventory = {
      ...current.inventory,
      items: current.inventory.items.map((i) => ({ ...i })),
    };

    if (!InventorySystem.consumeItem(nextInv, itemId)) return;

    const healAmount = def.healAmount ?? 0;
    const umbraAmount = def.umbraRestoreAmount ?? 0;

    const healedHp = Math.min(
      current.progression.maxHp,
      current.progression.currentHp + healAmount
    );
    const restoredUmbra = Math.min(
      current.progression.maxUmbra,
      current.progression.currentUmbra + umbraAmount
    );

    const updated: CampaignSaveData = {
      ...current,
      inventory: nextInv,
      progression: {
        ...current.progression,
        currentHp: healedHp,
        currentUmbra: restoredUmbra,
      },
    };

    await persistActiveCampaign(
      updated,
      `${def.name} tomado! ${healAmount ? `+${healAmount} Sangue ` : ''}${
        umbraAmount ? `+${umbraAmount} Magia` : ''
      }`
    );

    EventBus.emit('player:potion_drank', {
      itemId,
      healAmount,
      umbraAmount,
    });
  };

  const handleEquipInventoryItem = async (itemId: string) => {
    if (!activeSave) return;
    const current = GameEngine.getActiveSave();
    const def = InventorySystem.getItemDefinition(itemId);
    if (!def) return;

    const nextInv = {
      ...current.inventory,
      equipped: { ...current.inventory.equipped },
    };
    if (def.category === 'weapon') {
      nextInv.equipped.primaryWeaponId = def.id;
    } else if (def.category === 'armor') {
      nextInv.equipped.armorId = def.id;
    } else if (def.category === 'accessory') {
      nextInv.equipped.accessoryId = def.id;
    }

    const updated: CampaignSaveData = {
      ...current,
      inventory: nextInv,
    };

    await persistActiveCampaign(updated, `${def.name} equipado em mãos!`);

    if (def.category === 'weapon') {
      EventBus.emit('player:weapon_equipped', { weaponId: def.id });
    }
  };

  const handlePauseToggle = (open: boolean) => {
    setIsPaused(open);
    EventBus.emit('game:set_paused', open);
  };

  const handleStageMapToggle = (open: boolean) => {
    setIsStageMapOpen(open);
    EventBus.emit('game:set_paused', open);
  };

  const handleManualSave = async () => {
    const current = GameEngine.getActiveSave();
    await persistActiveCampaign(current, 'Jogo salvo com sucesso!');
  };

  const handleRespawnAtSanctuary = async () => {
    const current = GameEngine.getActiveSave();
    const restored: CampaignSaveData = {
      ...current,
      progression: {
        ...current.progression,
        currentHp: current.progression.maxHp,
        currentUmbra: current.progression.maxUmbra,
      },
    };
    GameEngine.setActiveSave(restored);
    setActiveSave(restored);
    setIsPlayerDead(false);
    EventBus.emit('game:respawn', restored);
  };

  const handleAdvanceToNextStage = () => {
    if (!completedStageSummary) return;
    const { targetRoomId, targetRegionId, targetSpawnX, targetSpawnY } = completedStageSummary;
    setCompletedStageSummary(null);
    EventBus.emit('stage:advance_confirmed', {
      targetRoomId,
      targetRegionId,
      spawnX: targetSpawnX,
      spawnY: targetSpawnY,
    });
  };

  const handleExitToMainMenu = async () => {
    const current = GameEngine.getActiveSave();
    await persistActiveCampaign(current);
    setIsPaused(false);
    setIsStageMapOpen(false);
    setIsPlayerDead(false);
    setCompletedStageSummary(null);
    transitionToScreen('MAIN_MENU');
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#09070e] select-none">
      {screen === 'OPENING' && (
        <div className="h-full w-full">
          <OpeningScreen
            onEnterMainMenu={(chosenHeroId) => {
              if (chosenHeroId) {
                setSelectedCharacterId(chosenHeroId);
              }
              transitionToScreen('MAIN_MENU');
            }}
            onAuthUserChanged={(user) => {
              setCurrentUser(user);
              refreshSlots();
            }}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
          />
        </div>
      )}

      {screen === 'MAIN_MENU' && (
        <div className="h-full w-full">
          <MainMenu
            currentUser={currentUser}
            mostRecentSave={mostRecentSave}
            selectedCharacterId={selectedCharacterId}
            onStartNewJourney={() => handleStartNewJourneyWithCharacter(selectedCharacterId)}
            onQuickContinue={(save) => handleLaunchCampaign(save, false)}
            onOpenCharacterSelect={() => setCharacterModalOpen(true)}
            onOpenCampaignSelect={() => transitionToScreen('CAMPAIGN_SELECT')}
            onOpenAuthModal={() => setAuthModalOpen(true)}
            onReturnToOpening={() => transitionToScreen('OPENING')}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            showTouchControls={showTouchControls}
            onToggleTouchControls={() => setShowTouchControls((prev) => !prev)}
          />
        </div>
      )}

      {screen === 'CAMPAIGN_SELECT' && (
        <div className="h-full w-full">
          <CampaignSelect
            slots={slots}
            currentUser={currentUser}
            selectedCharacterId={selectedCharacterId}
            onSelectCharacter={setSelectedCharacterId}
            onRefreshSlots={refreshSlots}
            onSelectAndLaunchSlot={(save, isNew) => handleLaunchCampaign(save, Boolean(isNew))}
            onBackToMenu={() => transitionToScreen('MAIN_MENU')}
          />
        </div>
      )}

      {screen === 'CINEMATIC_INTRO' && activeSave && (
        <div className="h-full w-full">
          <CinematicIntro
            characterId={getCharacterDefinition(activeSave.progression.characterId).id}
            onCompleteIntro={() => transitionToScreen('PLAYING')}
          />
        </div>
      )}

      {screen === 'PLAYING' && activeSave && (
        <div className="relative flex h-full w-full flex-col bg-[#09070e] overflow-hidden">
          <GameHUD
            telemetry={telemetry}
            inventory={activeSave.inventory}
            banner={banner}
            showTouchControls={showTouchControls}
            onToggleTouchControls={() => setShowTouchControls((prev) => !prev)}
            onOpenPause={() => handlePauseToggle(true)}
            onOpenStageMap={() => handleStageMapToggle(!isStageMapOpen)}
            onUseConsumableItem={handleUseConsumableItem}
            onEquipInventoryItem={handleEquipInventoryItem}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
          />

          {/* Dedicated Playable Stage: Occupies 100% of remaining viewport height */}
          <div className="relative flex-1 w-full min-h-0 flex items-center justify-center bg-[#09070e] overflow-hidden">
            <div
              id="eclipse-phaser-container"
              className="h-full w-full flex items-center justify-center overflow-hidden"
            />

            {/* Discreet Linear Stage Progress Bar & Region Entry Banner (replaces minimap) */}
            <StageProgressBar
              telemetry={telemetry}
              onOpenAtlas={() => handleStageMapToggle(true)}
            />

            {/* On-Demand 6-Region / 50-Stage World Atlas Modal */}
            <InStageMapOverlay
              telemetry={telemetry}
              activeSave={activeSave}
              isFullMapOpen={isStageMapOpen}
              onToggleFullMap={handleStageMapToggle}
            />

            <TouchControls
              visible={showTouchControls}
              nearSanctuary={telemetry.nearSanctuary}
              nearDoorLabel={telemetry.nearInteractableLabel}
            />
          </div>

          <BossEncounterOverlay
            bossIntro={activeBossIntro}
            bossDefeated={bossDefeatedBanner}
          />

          <StageCompleteModal
            summary={completedStageSummary}
            onAdvanceNextStage={handleAdvanceToNextStage}
            onReturnToMenu={handleExitToMainMenu}
          />

          <PauseModal
            isOpen={isPaused}
            isPlayerDead={isPlayerDead}
            activeSave={activeSave}
            onResume={() => handlePauseToggle(false)}
            onManualSave={handleManualSave}
            onRespawnAtSanctuary={handleRespawnAtSanctuary}
            onExitToMainMenu={handleExitToMainMenu}
            onUseConsumableItem={handleUseConsumableItem}
            onEquipInventoryItem={handleEquipInventoryItem}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
          />
        </div>
      )}

      {/* Atmospheric Eclipse Fade Curtain Overlay */}
      <div
        className={`pointer-events-none fixed inset-0 z-50 bg-[#050309] transition-opacity duration-300 ease-in-out ${
          isFadingCurtain ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(153,27,27,0.18)_0%,rgba(5,3,9,0.98)_70%)]" />
      </div>

      <CharacterSelectModal
        isOpen={characterModalOpen}
        selectedCharacterId={selectedCharacterId}
        onSelectCharacter={setSelectedCharacterId}
        onStartNewJourneyWithCharacter={handleStartNewJourneyWithCharacter}
        onClose={() => setCharacterModalOpen(false)}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        currentUser={currentUser}
        onAuthSuccess={(user) => {
          setCurrentUser(user);
          refreshSlots();
        }}
      />

      <OfflineIndicator />
    </div>
  );
}
