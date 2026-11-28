/**
 * @module UI/MainMenu
 * Commercial Dark-Fantasy Main Menu for ECLIPSE — O Reino das Sombras.
 * Fully integrated into the same painted gothic artistic universe as the playable stages:
 * - Full-bleed dark-fantasy gothic scenery with drifting mist, flying bats, and rising embers
 * - Prominent living Protagonist Centerpiece with natural breathing motion & moonlight rim aura
 * - Refined obsidian & antique-gold command interface preserving all 9 core sections:
 *   Continuar Jogo, Nova Jornada, Personagens, Campanhas, Fases, Bestiário, Galeria, Opções, Créditos
 * - Responsive mobile-first (100dvh, zero clipping, >= 44px touch targets) & 1440px desktop composition
 */

import React, { useEffect, useMemo, useState } from 'react';
import { User } from '@supabase/supabase-js';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  FolderKanban,
  Gamepad2,
  Image as ImageIcon,
  Play,
  ScrollText,
  Settings,
  Skull,
  Sword,
  UserCheck,
  Users,
} from 'lucide-react';
import { CloudConnectionAudit, CloudSyncService } from '../cloudSave/CloudSyncService';
import { BestiarySystem } from '../enemies/BestiaryRegistry';
import { CampaignSaveData } from '../localSave/SaveTypes';
import {
  getCharacterDefinition,
  PlayableCharacterId,
} from '../progression/CharacterRoster';
import { WORLD_REGIONS_ATLAS } from '../world/WorldRegistry';
import {
  AnimatedVampireBatsOverlay,
  EclipseCrestMark,
  getRegisteredGuardian,
  GothicAtmosphereLayer,
  SPLASH_CASTLE_KEYART_SRC,
} from './OpeningScreen';

interface MainMenuProps {
  currentUser: User | null;
  mostRecentSave: CampaignSaveData | null;
  selectedCharacterId: PlayableCharacterId;
  onStartNewJourney: () => void;
  onQuickContinue: (save: CampaignSaveData) => void;
  onOpenCharacterSelect: () => void;
  onOpenCampaignSelect: () => void;
  onOpenAuthModal: () => void;
  onReturnToOpening: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  showTouchControls: boolean;
  onToggleTouchControls: () => void;
}

type MenuSection =
  | 'hub'
  | 'chapters'
  | 'gallery'
  | 'bestiary'
  | 'settings'
  | 'credits';

const REGION_FOREST_SRC = '/src/assets/images/bg_region_cursed_forest_1795827672392.jpg';
const REGION_CASTLE_SRC = '/src/assets/images/bg_region_dark_castle_1795827673273.jpg';
const REGION_CATACOMBS_SRC = '/src/assets/images/bg_region_catacombs_1795827673209.jpg';
const REGION_DUNGEONS_SRC = '/src/assets/images/bg_region_dungeons_1795827676632.jpg';
const REGION_CLOCKWORK_SRC = '/src/assets/images/bg_region_clockwork_tower_1795827674632.jpg';
const REGION_THRONE_SRC = '/src/assets/images/bg_region_throne_halls_1795827676575.jpg';

const GALLERY_ARTWORKS = [
  {
    id: 'art_valtherion_eclipse',
    title: 'Castelo de Valtherion sob o Sol Negro',
    category: 'Arte Principal · Eclipse Carmesim',
    src: SPLASH_CASTLE_KEYART_SRC,
    caption:
      'As torres góticas de Valtherion sobre o abismo enevoado durante o ritual do Eclipse Perpétuo.',
  },
  {
    id: 'art_cursed_forest',
    title: 'A Floresta Amaldiçoada dos Corvos',
    category: 'Região I · Fases 1 a 10',
    src: REGION_FOREST_SRC,
    caption:
      'Árvores retorcidas e névoa espessa onde Fenrir Sanguinário espreita os viajantes.',
  },
  {
    id: 'art_dark_castle',
    title: 'Muralhas e Salões do Castelo Sombrio',
    category: 'Região II · Fases 11 a 20',
    src: REGION_CASTLE_SRC,
    caption:
      'Corredores de pedra esculpida, vitrais góticos e o domínio do Comandante Vargos.',
  },
  {
    id: 'art_catacombs',
    title: 'Catacumbas Subterrâneas do Ossuário',
    category: 'Região III · Fases 21 a 30',
    src: REGION_CATACOMBS_SRC,
    caption:
      'Criptas esquecidas banhadas por fogo espectral onde Malakor comanda os mortos-vivos.',
  },
  {
    id: 'art_dungeons',
    title: 'Masmorras Abissais e Cárceres de Ferro',
    category: 'Região IV · Fases 31 a 36',
    src: REGION_DUNGEONS_SRC,
    caption:
      'Gaiolas suspensas e corredores profundos tomados por sentinelas amaldiçoadas.',
  },
  {
    id: 'art_clockwork_tower',
    title: 'Torre do Relógio Ancestral',
    category: 'Região V · Fases 37 a 42',
    src: REGION_CLOCKWORK_SRC,
    caption:
      'Engrenagens monumentais de latão em movimento eterno sob o domínio da Lady Seraphina.',
  },
  {
    id: 'art_throne_halls',
    title: 'Salões do Trono do Eclipse',
    category: 'Região VI · Fases 43 a 50',
    src: REGION_THRONE_SRC,
    caption:
      'A catedral suprema onde Lorde Vaelkor aguarda para o confronto final pelo destino do reino.',
  },
];

export const MainMenu: React.FC<MainMenuProps> = ({
  currentUser,
  mostRecentSave,
  selectedCharacterId,
  onStartNewJourney,
  onQuickContinue,
  onOpenCharacterSelect,
  onOpenCampaignSelect,
  onOpenAuthModal,
  isMuted,
  onToggleMute,
  showTouchControls,
  onToggleTouchControls,
}) => {
  const [activeSection, setActiveSection] = useState<MenuSection>('hub');
  const [_cloudAudit, setCloudAudit] = useState<CloudConnectionAudit | null>(null);
  const [selectedArtworkIndex, setSelectedArtworkIndex] = useState(0);

  const selectedHero = getCharacterDefinition(selectedCharacterId);
  const localGuardian = getRegisteredGuardian();

  // Subtle scenic atmosphere tint matched to active protagonist while keeping Valtherion castle backdrop
  const heroAuraGlow =
    selectedHero.id === 'vaelen_abyssal_sorcerer'
      ? 'rgba(99, 102, 241, 0.34)'
      : selectedHero.id === 'sylvara_blood_huntress'
      ? 'rgba(225, 29, 72, 0.32)'
      : 'rgba(200, 157, 69, 0.30)';

  useEffect(() => {
    CloudSyncService.auditConnection(currentUser?.id ?? null).then(setCloudAudit);
  }, [currentUser]);

  const bestiaryEntries = useMemo(
    () =>
      BestiarySystem.resolveEntries(
        mostRecentSave?.enemiesSlainCount ?? 0,
        mostRecentSave?.defeatedBosses ?? [],
        mostRecentSave?.enemiesSlainById
      ),
    [mostRecentSave]
  );

  const guardianDisplayName = currentUser
    ? currentUser.email?.split('@')[0]
    : localGuardian?.guardianName || 'Caçador';

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#06040b] text-[#f5f0e6]">
      {/* Full-Bleed Living Gothic Scenery Background (Matched 1:1 to Splash & Stages) */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <img
          src={SPLASH_CASTLE_KEYART_SRC}
          alt="Castelo Gótico de Valtherion"
          referrerPolicy="no-referrer"
          className="eclipse-backdrop-drift h-full w-full object-cover object-center opacity-72"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        {/* Layered depth scrims so foreground protagonist and gilded controls read effortlessly */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#06040b]/80 via-[#090613]/42 to-[#050308]/95" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#06040b]/75 via-transparent to-[#06040b]/82 hidden md:block" />
      </div>

      {/* Atmospheric Mist, Embers & Flying Bats */}
      <GothicAtmosphereLayer />
      <AnimatedVampireBatsOverlay />

      {/* Clean Minimal Top Bar: Guardian Account in Upper-Right */}
      <header className="relative z-20 flex w-full items-center justify-between px-4 pt-[max(0.65rem,env(safe-area-inset-top))] pb-1 sm:px-8 sm:pt-5 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          {activeSection !== 'hub' && (
            <button
              type="button"
              onClick={() => setActiveSection('hub')}
              className="flex items-center gap-1.5 rounded-lg border border-[#c89d45]/60 bg-[#120c1d]/85 px-3 py-1.5 min-h-[38px] text-xs font-semibold text-[#f5f0e6] hover:border-[#fbbf24] hover:bg-[#1d132e] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#fbbf24]" />
              <span>Voltar</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenAuthModal}
          className="flex items-center gap-2 rounded-lg border border-[#c89d45]/50 bg-[#100b1a]/80 backdrop-blur-sm px-3.5 py-1.5 min-h-[38px] text-xs font-semibold text-[#f5f0e6] hover:border-[#fbbf24] hover:bg-[#1b122b] transition-colors cursor-pointer shadow-lg"
          title="Conta do Caçador"
        >
          <UserCheck className="w-3.5 h-3.5 text-[#c89d45] shrink-0" />
          <span className="truncate max-w-[150px] sm:max-w-[220px]">
            {guardianDisplayName}
          </span>
        </button>
      </header>

      {/* Main Content Stage */}
      <main className="relative z-20 mx-auto flex w-full max-w-6xl flex-1 min-h-0 flex-col items-center justify-center px-3.5 sm:px-8 py-1 sm:py-3">
        {activeSection === 'hub' ? (
          /* ==================== MAIN MENU SCENIC HUB ==================== */
          <div className="flex h-full w-full flex-col justify-between md:grid md:grid-cols-12 md:items-center md:gap-8 lg:gap-12">
            {/* LEFT / CENTER STAGE: PROTAGONIST IN PROMINENCE */}
            <section className="flex flex-col items-center justify-center md:col-span-5 lg:col-span-5 min-h-0 flex-1 md:flex-none">
              {/* Mobile Compact Title Lockup */}
              <div className="flex flex-col items-center text-center md:hidden mb-2">
                <div className="flex items-center gap-2">
                  <EclipseCrestMark className="w-7 h-7" />
                  <h1 className="font-display text-2xl font-bold tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-b from-[#fffbeb] via-[#f2ddb1] to-[#b8862d]">
                    ECLIPSE
                  </h1>
                </div>
                <p className="font-display text-[10px] font-semibold tracking-[0.26em] text-[#d8b878] uppercase">
                  O Reino das Sombras
                </p>
              </div>

              {/* Living Protagonist Showcase Frame (Breathing idle motion + atmospheric rim light) */}
              <div className="relative flex w-full max-w-[230px] sm:max-w-[280px] md:max-w-[360px] flex-col items-center">
                {/* Ambient backlight halo behind the protagonist */}
                <div
                  className="pointer-events-none absolute -inset-4 rounded-full blur-3xl opacity-75"
                  style={{
                    background: `radial-gradient(circle, ${heroAuraGlow} 0%, transparent 70%)`,
                  }}
                />

                <div
                  onClick={onOpenCharacterSelect}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenCharacterSelect();
                    }
                  }}
                  aria-label={`Campeão ativo: ${selectedHero.name}. Clique para trocar de personagem`}
                  className="group relative w-full aspect-[3/3.5] sm:aspect-[3/3.7] md:aspect-[3/4] max-h-[34dvh] sm:max-h-[42dvh] md:max-h-[62dvh] overflow-hidden rounded-xl border border-[#c89d45]/65 bg-[#090611] shadow-[0_20px_56px_rgba(0,0,0,0.9)] cursor-pointer transition-colors hover:border-[#fbbf24]"
                >
                  {/* Animated Breathing Protagonist Artwork */}
                  <img
                    src={selectedHero.portraitSrc}
                    alt={selectedHero.name}
                    referrerPolicy="no-referrer"
                    className="eclipse-hero-breathe h-full w-full object-cover object-top will-change-transform"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                  />

                  {/* Gothic Vignette Scrim blending protagonist cleanly into dark menu floor */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07040d] via-[#07040d]/15 to-transparent" />
                  <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10 rounded-xl" />

                  {/* Subtle Corner Filigree Ticks */}
                  <span className="pointer-events-none absolute top-2 left-2 h-3 w-3 border-t border-l border-[#fbbf24]/70" />
                  <span className="pointer-events-none absolute top-2 right-2 h-3 w-3 border-t border-r border-[#fbbf24]/70" />

                  {/* Protagonist Identity Plate at Foot of Showcase */}
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 sm:p-4">
                    <div className="min-w-0 text-left">
                      <p className="text-[10px] sm:text-xs font-medium text-[#d8b878] truncate">
                        {selectedHero.title}
                      </p>
                      <h2 className="font-display text-sm sm:text-xl font-bold text-white leading-tight truncate">
                        {selectedHero.name}
                      </h2>
                      <p className="hidden sm:block text-[11px] text-[#cfc6b6]/85 truncate mt-0.5">
                        {selectedHero.weaponName}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-md border border-[#c89d45]/70 bg-[#140d22]/90 px-2.5 py-1 text-[11px] font-semibold text-[#fde68a] group-hover:border-[#fbbf24] group-hover:bg-[#23153a] transition-colors">
                      Trocar
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* RIGHT STAGE: MONUMENTAL TITLE (DESKTOP) + GILDED COMMAND NAVIGATION */}
            <section className="flex w-full flex-col justify-end md:justify-center md:col-span-7 lg:col-span-7 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:pb-0">
              {/* Desktop Monumental Title Lockup */}
              <div className="hidden md:flex flex-col items-start mb-7">
                <div className="flex items-center gap-3.5">
                  <EclipseCrestMark className="w-12 h-12 drop-shadow-[0_0_20px_rgba(220,38,38,0.5)]" />
                  <div>
                    <h1 className="font-display text-4xl lg:text-5xl font-bold tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-b from-[#fffbeb] via-[#f2ddb1] to-[#b8862d] leading-none">
                      ECLIPSE
                    </h1>
                    <p className="font-display mt-1 text-xs lg:text-sm font-semibold tracking-[0.28em] text-[#d8b878] uppercase">
                      O Reino das Sombras
                    </p>
                  </div>
                </div>
                <div className="mt-4 h-px w-full max-w-md bg-gradient-to-r from-[#c89d45]/75 via-[#c89d45]/25 to-transparent" />
              </div>

              {/* Primary Action Pair: CONTINUAR JOGO (Left) & NOVA JORNADA (Right) */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
                {/* 1. CONTINUAR JOGO */}
                <button
                  type="button"
                  onClick={() => {
                    if (mostRecentSave) {
                      onQuickContinue(mostRecentSave);
                    } else {
                      onOpenCampaignSelect();
                    }
                  }}
                  className="group relative flex min-h-[56px] sm:min-h-[68px] items-center gap-2.5 sm:gap-3.5 rounded-xl border border-[#c89d45]/65 bg-[#110c1d]/88 backdrop-blur-sm px-3.5 sm:px-5 py-2.5 text-left shadow-[0_10px_28px_rgba(0,0,0,0.75)] hover:border-[#fbbf24] hover:bg-[#1a122c]/95 active:scale-[0.985] transition-all duration-150 cursor-pointer"
                >
                  <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-lg border border-[#c89d45]/45 bg-[#1b132e] text-[#fbbf24] group-hover:border-[#fbbf24] transition-colors">
                    <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-xs sm:text-base font-bold tracking-wider text-white truncate">
                      Continuar Jogo
                    </div>
                    <div className="text-[10px] sm:text-xs text-[#c8b99c] truncate font-mono-tabular">
                      {mostRecentSave
                        ? `Slot 0${mostRecentSave.slotNumber} · Nível ${mostRecentSave.progression.level}`
                        : 'Abrir campanhas'}
                    </div>
                  </div>
                </button>

                {/* 2. NOVA JORNADA */}
                <button
                  type="button"
                  onClick={onStartNewJourney}
                  className="group relative flex min-h-[56px] sm:min-h-[68px] items-center gap-2.5 sm:gap-3.5 rounded-xl border border-[#fbbf24]/80 bg-gradient-to-r from-[#6b1419]/95 via-[#88191f]/95 to-[#5c1116]/95 backdrop-blur-sm px-3.5 sm:px-5 py-2.5 text-left shadow-[0_10px_30px_rgba(153,27,27,0.48)] hover:brightness-110 active:scale-[0.985] transition-all duration-150 cursor-pointer"
                >
                  <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-lg border border-[#fbbf24]/50 bg-[#450a0a]/80 text-[#fde68a]">
                    <Sword className="w-4 h-4 sm:w-5 sm:h-5 group-hover:rotate-12 transition-transform duration-150" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-xs sm:text-base font-bold tracking-wider text-white truncate">
                      Nova Jornada
                    </div>
                    <div className="text-[10px] sm:text-xs text-[#f5d89a] truncate">
                      Iniciar aventura
                    </div>
                  </div>
                </button>
              </div>

              {/* Secondary Core Commands: PERSONAGENS & CAMPANHAS */}
              <div className="mt-2.5 sm:mt-3 grid grid-cols-2 gap-2.5 sm:gap-3.5">
                <button
                  type="button"
                  onClick={onOpenCharacterSelect}
                  className="group flex min-h-[48px] sm:min-h-[54px] items-center gap-2.5 sm:gap-3 rounded-xl border border-white/15 bg-[#0e0a18]/85 backdrop-blur-sm px-3.5 sm:px-4 py-2 text-left hover:border-[#c89d45]/75 hover:bg-[#171128]/92 active:scale-[0.99] transition-all duration-150 cursor-pointer"
                >
                  <Users className="w-4 h-4 sm:w-5 sm:h-5 text-[#c89d45] shrink-0" />
                  <div className="min-w-0">
                    <div className="font-display text-xs sm:text-sm font-bold tracking-wide text-[#f5f0e6] truncate">
                      Personagens
                    </div>
                    <div className="text-[10px] sm:text-[11px] text-[#a99f91] truncate">
                      Kaelen · Sylvara · Vaelen
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onOpenCampaignSelect}
                  className="group flex min-h-[48px] sm:min-h-[54px] items-center gap-2.5 sm:gap-3 rounded-xl border border-white/15 bg-[#0e0a18]/85 backdrop-blur-sm px-3.5 sm:px-4 py-2 text-left hover:border-[#c89d45]/75 hover:bg-[#171128]/92 active:scale-[0.99] transition-all duration-150 cursor-pointer"
                >
                  <FolderKanban className="w-4 h-4 sm:w-5 sm:h-5 text-[#c89d45] shrink-0" />
                  <div className="min-w-0">
                    <div className="font-display text-xs sm:text-sm font-bold tracking-wide text-[#f5f0e6] truncate">
                      Campanhas
                    </div>
                    <div className="text-[10px] sm:text-[11px] text-[#a99f91] truncate">
                      Gerenciar 3 espaços
                    </div>
                  </div>
                </button>
              </div>

              {/* Hairline Gilded Divider */}
              <div className="my-2.5 sm:my-4 h-px w-full bg-gradient-to-r from-transparent via-[#c89d45]/35 to-transparent" />

              {/* 5 Ornate Archive & System Menu Items (Fases, Bestiário, Galeria, Opções, Créditos) */}
              <nav
                aria-label="Arquivos e opções do jogo"
                className="grid grid-cols-5 gap-1.5 sm:gap-2.5"
              >
                <button
                  type="button"
                  onClick={() => setActiveSection('chapters')}
                  className="group flex min-h-[54px] sm:min-h-[62px] flex-col items-center justify-center gap-1 rounded-xl border border-white/12 bg-[#0d0917]/82 backdrop-blur-sm px-1 py-2 hover:border-[#c89d45]/80 hover:bg-[#181129]/95 transition-all duration-150 cursor-pointer"
                >
                  <Compass className="w-4 h-4 sm:w-5 sm:h-5 text-[#c89d45] group-hover:text-[#fbbf24] transition-colors" />
                  <span className="font-display text-[10px] sm:text-xs font-semibold text-[#f5f0e6] whitespace-nowrap">
                    Fases
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('bestiary')}
                  className="group flex min-h-[54px] sm:min-h-[62px] flex-col items-center justify-center gap-1 rounded-xl border border-white/12 bg-[#0d0917]/82 backdrop-blur-sm px-1 py-2 hover:border-[#c89d45]/80 hover:bg-[#181129]/95 transition-all duration-150 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-[#c89d45] group-hover:text-[#ef4444] transition-colors" />
                  <span className="font-display text-[10px] sm:text-xs font-semibold text-[#f5f0e6] whitespace-nowrap">
                    Bestiário
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('gallery')}
                  className="group flex min-h-[54px] sm:min-h-[62px] flex-col items-center justify-center gap-1 rounded-xl border border-white/12 bg-[#0d0917]/82 backdrop-blur-sm px-1 py-2 hover:border-[#c89d45]/80 hover:bg-[#181129]/95 transition-all duration-150 cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5 text-[#c89d45] group-hover:text-[#fbbf24] transition-colors" />
                  <span className="font-display text-[10px] sm:text-xs font-semibold text-[#f5f0e6] whitespace-nowrap">
                    Galeria
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('settings')}
                  className="group flex min-h-[54px] sm:min-h-[62px] flex-col items-center justify-center gap-1 rounded-xl border border-white/12 bg-[#0d0917]/82 backdrop-blur-sm px-1 py-2 hover:border-[#c89d45]/80 hover:bg-[#181129]/95 transition-all duration-150 cursor-pointer"
                >
                  <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-[#c89d45] group-hover:text-[#fbbf24] transition-colors" />
                  <span className="font-display text-[10px] sm:text-xs font-semibold text-[#f5f0e6] whitespace-nowrap">
                    Opções
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSection('credits')}
                  className="group flex min-h-[54px] sm:min-h-[62px] flex-col items-center justify-center gap-1 rounded-xl border border-white/12 bg-[#0d0917]/82 backdrop-blur-sm px-1 py-2 hover:border-[#c89d45]/80 hover:bg-[#181129]/95 transition-all duration-150 cursor-pointer"
                >
                  <ScrollText className="w-4 h-4 sm:w-5 sm:h-5 text-[#c89d45] group-hover:text-[#fbbf24] transition-colors" />
                  <span className="font-display text-[10px] sm:text-xs font-semibold text-[#f5f0e6] whitespace-nowrap">
                    Créditos
                  </span>
                </button>
              </nav>
            </section>
          </div>
        ) : (
          /* ==================== DEDICATED ARCHIVE SUB-SCREEN ==================== */
          <div className="flex max-h-[82dvh] w-full max-w-4xl flex-col rounded-xl border border-[#c89d45]/55 bg-[#0c0816]/94 backdrop-blur-md p-4 sm:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.92)]">
            <div className="flex items-center justify-between gap-3 border-b border-[#c89d45]/25 pb-3.5 mb-4 shrink-0">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#c89d45]">
                  Arquivos de Valtherion
                </p>
                <h2 className="font-display text-lg sm:text-2xl font-bold text-[#f7f1e3] truncate">
                  {activeSection === 'chapters' && 'Regiões & Fases do Reino'}
                  {activeSection === 'bestiary' && 'Bestiário de Criaturas & Chefes'}
                  {activeSection === 'gallery' && 'Galeria de Arte Gótica'}
                  {activeSection === 'settings' && 'Opções & Comandos'}
                  {activeSection === 'credits' && 'Créditos de ECLIPSE'}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setActiveSection('hub')}
                className="flex items-center gap-1.5 rounded-lg border border-[#c89d45]/70 bg-[#7f1d1d]/90 px-3.5 py-2 min-h-[40px] text-xs font-semibold text-white hover:bg-[#991b1b] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#fbbf24]" />
                <span>Menu Principal</span>
              </button>
            </div>

            <div className="allow-touch-scroll flex-1 overflow-y-auto pr-1">
              {activeSection === 'chapters' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {WORLD_REGIONS_ATLAS.map((reg) => (
                    <div
                      key={reg.id}
                      className="rounded-lg border border-[#c89d45]/35 bg-[#120d1f]/90 p-4 text-xs"
                    >
                      <div className="flex items-center justify-between text-[11px] font-medium text-[#c89d45]">
                        <span>Região 0{reg.chapterNumber}</span>
                        <span className="text-[#ef4444] truncate ml-2">{reg.bossName}</span>
                      </div>
                      <h4 className="font-display mt-1 text-base font-bold text-white">
                        {reg.name}
                      </h4>
                      <p className="text-[11px] text-[#d8b878]/85 mt-0.5">{reg.subtitle}</p>
                      <p className="mt-2 text-xs text-[#cfc6b6] leading-relaxed">
                        {reg.biomeSummary}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {activeSection === 'bestiary' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {bestiaryEntries.map((entry) => (
                    <div
                      key={entry.definition.id}
                      className="rounded-lg border border-[#c89d45]/30 bg-[#120d1f]/90 p-4 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 font-display text-base font-bold text-white">
                          <Skull className="w-4 h-4 text-[#ef4444] shrink-0" />
                          <span>{entry.definition.name}</span>
                        </span>
                        <span className="text-[11px] font-mono-tabular font-semibold text-[#fbbf24] whitespace-nowrap">
                          {entry.slainCount} derrotados
                        </span>
                      </div>
                      <p className="text-[11px] text-[#c89d45] mt-1">
                        {entry.definition.categoryLabel} · {entry.definition.habitat}
                      </p>
                      <p className="mt-2 text-xs text-[#cfc6b6] leading-relaxed">
                        {entry.definition.summaryLore}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {activeSection === 'gallery' && (
                <div>
                  <div className="relative aspect-video max-h-[44dvh] w-full overflow-hidden rounded-lg border border-[#c89d45]/55 bg-[#07050c]">
                    <img
                      src={GALLERY_ARTWORKS[selectedArtworkIndex].src}
                      alt={GALLERY_ARTWORKS[selectedArtworkIndex].title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/65 to-transparent p-4">
                      <p className="text-[11px] text-[#c89d45] font-semibold">
                        {GALLERY_ARTWORKS[selectedArtworkIndex].category}
                      </p>
                      <h4 className="font-display text-base sm:text-lg font-bold text-white">
                        {GALLERY_ARTWORKS[selectedArtworkIndex].title}
                      </h4>
                      <p className="text-xs text-[#d4cbb8] mt-0.5">
                        {GALLERY_ARTWORKS[selectedArtworkIndex].caption}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {GALLERY_ARTWORKS.map((art, idx) => (
                      <button
                        key={art.id}
                        type="button"
                        onClick={() => setSelectedArtworkIndex(idx)}
                        className={`overflow-hidden rounded-md border transition-all cursor-pointer ${
                          idx === selectedArtworkIndex
                            ? 'border-[#fbbf24] ring-1 ring-[#fbbf24]/60'
                            : 'border-white/15 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={art.src}
                          alt={art.title}
                          referrerPolicy="no-referrer"
                          className="h-12 sm:h-14 w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeSection === 'settings' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="rounded-lg border border-[#c89d45]/30 bg-[#120d1f]/90 p-4 space-y-4">
                    <div className="font-display text-base font-bold text-[#f7f1e3]">
                      Áudio e Interface
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[#d4cbb8]">Música Gótica e Efeitos</span>
                      <button
                        type="button"
                        onClick={onToggleMute}
                        className="min-h-[40px] rounded-lg border border-[#c89d45]/75 bg-[#7f1d1d] px-4 py-1.5 font-semibold text-white hover:bg-[#991b1b] transition-colors cursor-pointer"
                      >
                        {isMuted ? 'Silenciado' : 'Ativado'}
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[#d4cbb8]">Controles de Toque (Celular)</span>
                      <button
                        type="button"
                        onClick={onToggleTouchControls}
                        className="min-h-[40px] rounded-lg border border-[#c89d45]/60 bg-[#1e1533] px-4 py-1.5 font-semibold text-white hover:bg-[#2a1d47] transition-colors cursor-pointer"
                      >
                        {showTouchControls ? 'Visíveis' : 'Ocultos'}
                      </button>
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#c89d45]/30 bg-[#120d1f]/90 p-4">
                    <div className="flex items-center gap-2 font-display text-base font-bold text-[#f7f1e3] mb-3">
                      <Gamepad2 className="w-4 h-4 text-[#c89d45]" />
                      <span>Comandos</span>
                    </div>
                    <ul className="space-y-2 text-xs text-[#d4cbb8]">
                      <li className="flex justify-between gap-2">
                        <span>Andar / Correr</span>
                        <span className="font-semibold text-[#fde68a]">A / D ou Setas</span>
                      </li>
                      <li className="flex justify-between gap-2">
                        <span>Pulo e Pulo Duplo</span>
                        <span className="font-semibold text-[#fde68a]">Espaço ou W (2x no ar)</span>
                      </li>
                      <li className="flex justify-between gap-2">
                        <span>Ataque Principal</span>
                        <span className="font-semibold text-[#fde68a]">J ou Z</span>
                      </li>
                      <li className="flex justify-between gap-2">
                        <span>Magia Umbral</span>
                        <span className="font-semibold text-[#c084fc]">U / I / X</span>
                      </li>
                      <li className="flex justify-between gap-2">
                        <span>Esquiva Sombria</span>
                        <span className="font-semibold text-[#fde68a]">K / C / Shift</span>
                      </li>
                      <li className="flex justify-between gap-2">
                        <span>Mochila / Atlas das Fases</span>
                        <span className="font-semibold text-[#fde68a]">Tecla B · Tecla M</span>
                      </li>
                    </ul>
                  </div>
                </div>
              )}

              {activeSection === 'credits' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs leading-relaxed text-[#d4cbb8]">
                  <div className="rounded-lg border border-[#c89d45]/30 bg-[#120d1f]/90 p-5">
                    <h4 className="font-display text-base font-bold text-[#fde68a] mb-2">
                      Universo Original
                    </h4>
                    <p>
                      Kaelen Vane, Sylvara Noctis, Vaelen Thorne, Lyra Astrea e as seis regiões sombrias do Castelo de Valtherion compõem o universo original de ECLIPSE — O Reino das Sombras.
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#c89d45]/30 bg-[#120d1f]/90 p-5">
                    <h4 className="font-display text-base font-bold text-[#fde68a] mb-2">
                      Direção Artística & Engenharia
                    </h4>
                    <p>
                      Aventura 2D de ação e plataforma em fantasia sombria com 50 fases, cinco chefes exclusivos em duas etapas de combate, inventário em tempo real e salvamento local contínuo.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Quiet Desktop Footer (Hidden on small portrait phones to keep 100dvh completely uncluttered) */}
      <footer className="relative z-20 hidden sm:flex items-center justify-between px-8 py-3 text-[11px] text-[#a99f91] shrink-0">
        <span>ECLIPSE — O Reino das Sombras</span>
        <span>6 Regiões · 50 Fases · 5 Chefes Supremos</span>
      </footer>
    </div>
  );
};
