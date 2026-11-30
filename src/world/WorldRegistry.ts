/**
 * @module World/WorldRegistry
 * Complete 50-Stage Campaign Architecture of ECLIPSE — O Reino das Sombras:
 * - 50 Long Playable Stages (3600px to 4400px wide) across 8 distinct Outdoor, Underground, Mountain & Citadel Biomes
 * - Diverse Monster Rosters in every stage (Wolves, Bats, Skeletons, Mist Wraiths, Sentinels, Gargoyles, Warlocks)
 * - A Different Major Boss Every 10 Stages (Fases 10, 20, 30, 40, and 50)
 * - Full backward compatibility with existing save files (`crow_forest_approach`, `valtherion_outer_gates`, `valtherion_grand_nave`)
 */

import { MajorBossId } from '../enemies/FacelessKnightMiniBoss';

export interface SavePointDefinition {
  id: string;
  name: string;
  roomId: string;
  regionId: string;
  spawnX: number;
  spawnY: number;
}

export interface RoomDoorTransition {
  id: string;
  targetRoomId: string;
  targetSpawnX: number;
  targetSpawnY: number;
  x: number;
  y: number;
  lockedByKeyId?: string;
  requiresBossDefeatedId?: string;
  label: string;
}

export interface SecretChestDefinition {
  id: string;
  x: number;
  y: number;
  rewardItemId: string;
  rewardGold: number;
  label: string;
}

export interface StageLedgeSpec {
  startX: number;
  tiles: number;
  y: number;
}

export interface StageHazardSpec {
  type: 'spikes' | 'thorns' | 'lava';
  x: number;
  y: number;
  damage: number;
}

export interface MovingPlatformSpec {
  x: number;
  y: number;
  axis: 'x' | 'y';
  range: number;
  speed: number;
}

export type StageMonsterSpecies =
  | 'vampire_bat'
  | 'cursed_wolf'
  | 'shadow_sentinel'
  | 'crypt_skeleton'
  | 'mist_wraith'
  | 'obsidian_gargoyle'
  | 'crimson_warlock';

export type EnvironmentBiome =
  | 'crow_forest'
  | 'ashen_swamp'
  | 'outer_gates'
  | 'obsidian_catacombs'
  | 'abyssal_dungeons'
  | 'frozen_peaks'
  | 'blood_gardens'
  | 'clockwork_tower'
  | 'castle_nave'
  | 'throne_halls'
  | 'eclipse_spire';

export interface RoomDefinition {
  id: string;
  stageNumber: number;
  actNumber: number;
  name: string;
  subtitle: string;
  regionId: string;
  regionName: string;
  chapterNumber: number;
  biome: EnvironmentBiome;
  width: number;
  height: number;
  floorSurfaceY: number;
  ambientLightColor: number;
  hasRainAndLightning: boolean;
  hasGroundFog: boolean;
  platforms: StageLedgeSpec[];
  hazards: StageHazardSpec[];
  movingPlatforms: MovingPlatformSpec[];
  enemySpecies: StageMonsterSpecies[];
  enemiesLabel: string;
  bossLabel: string;
  majorBossId?: MajorBossId;
  savePoints: SavePointDefinition[];
  doors: RoomDoorTransition[];
  chests: SecretChestDefinition[];
}

export interface RegionOverviewDefinition {
  id: string;
  chapterNumber: number;
  name: string;
  subtitle: string;
  stageRangeLabel: string;
  biomeSummary: string;
  keyEnemies: string[];
  bossName: string;
  explorationObjective: string;
  entryRoomId: string;
  isPlayableInCurrentBuild: boolean;
}

const STAGE_TITLES_50: {
  title: string;
  subtitle: string;
  biome: EnvironmentBiome;
  actNumber: number;
  regionId: string;
  regionName: string;
  enemySpecies: StageMonsterSpecies[];
  enemiesLabel: string;
}[] = [
  // ==================== ATO I: FASES 1 A 10 (FLORESTA DOS CORVOS & PÂNTANO DAS CINZAS) ====================
  {
    title: 'Floresta dos Corvos — Estrada Antiga',
    subtitle: 'Trilha de Pedras Musgosas e Árvores Retorcidas',
    biome: 'crow_forest',
    actNumber: 1,
    regionId: 'crow_forest_region',
    regionName: 'Ato I · Floresta dos Corvos (Fases 1–10)',
    enemySpecies: ['cursed_wolf', 'vampire_bat', 'crypt_skeleton'],
    enemiesLabel: 'Lobos Amaldiçoados, Morcegos Vampíricos, Esqueletos',
  },
  {
    title: 'Bosque das Raízes Negras',
    subtitle: 'Clareira Submersa sob a Tempestade Rubra',
    biome: 'crow_forest',
    actNumber: 1,
    regionId: 'crow_forest_region',
    regionName: 'Ato I · Floresta dos Corvos (Fases 1–10)',
    enemySpecies: ['cursed_wolf', 'vampire_bat', 'mist_wraith'],
    enemiesLabel: 'Lobos Amaldiçoados, Morcegos, Espectros da Névoa',
  },
  {
    title: 'Aldeia Abandonada de Corvália',
    subtitle: 'Casas Incendiadas e Carrinhos Devastados',
    biome: 'crow_forest',
    actNumber: 1,
    regionId: 'crow_forest_region',
    regionName: 'Ato I · Floresta dos Corvos (Fases 1–10)',
    enemySpecies: ['crypt_skeleton', 'cursed_wolf', 'shadow_sentinel'],
    enemiesLabel: 'Esqueletos Guerreiros, Lobos, Sentinelas',
  },
  {
    title: 'Cemitério Antigo dos Fundadores',
    subtitle: 'Mausoléus Violados e Grades Enferrujadas',
    biome: 'crow_forest',
    actNumber: 1,
    regionId: 'crow_forest_region',
    regionName: 'Ato I · Floresta dos Corvos (Fases 1–10)',
    enemySpecies: ['crypt_skeleton', 'mist_wraith', 'vampire_bat'],
    enemiesLabel: 'Esqueletos das Criptas, Espectros Ceifadores, Morcegos',
  },
  {
    title: 'Capela Destruída de Santa Astrea',
    subtitle: 'Santuário Profanado na Orla da Mata',
    biome: 'crow_forest',
    actNumber: 1,
    regionId: 'crow_forest_region',
    regionName: 'Ato I · Floresta dos Corvos (Fases 1–10)',
    enemySpecies: ['crimson_warlock', 'crypt_skeleton', 'cursed_wolf'],
    enemiesLabel: 'Bruxos Carmesins, Esqueletos Guerreiros, Lobos',
  },
  {
    title: 'Pântano das Cinzas — Margem Lodoso',
    subtitle: 'Águas Venenosas e Troncos Petrificados',
    biome: 'ashen_swamp',
    actNumber: 1,
    regionId: 'ashen_swamp_region',
    regionName: 'Ato I · Pântano das Cinzas (Fases 1–10)',
    enemySpecies: ['mist_wraith', 'cursed_wolf', 'vampire_bat'],
    enemiesLabel: 'Espectros da Névoa, Lobos do Pântano, Morcegos',
  },
  {
    title: 'Charco dos Salgueiros Sangrentos',
    subtitle: 'Passarelas Suspensas sobre o Brejo Escuro',
    biome: 'ashen_swamp',
    actNumber: 1,
    regionId: 'ashen_swamp_region',
    regionName: 'Ato I · Pântano das Cinzas (Fases 1–10)',
    enemySpecies: ['mist_wraith', 'crypt_skeleton', 'crimson_warlock'],
    enemiesLabel: 'Espectros Ceifadores, Esqueletos, Bruxos',
  },
  {
    title: 'Ruínas Submersas do Aqueduto',
    subtitle: 'Arcos Antigos Engolidos pela Lama',
    biome: 'ashen_swamp',
    actNumber: 1,
    regionId: 'ashen_swamp_region',
    regionName: 'Ato I · Pântano das Cinzas (Fases 1–10)',
    enemySpecies: ['obsidian_gargoyle', 'crypt_skeleton', 'mist_wraith'],
    enemiesLabel: 'Gárgulas de Obsidiana, Esqueletos, Espectros',
  },
  {
    title: 'Vale dos Uivos Noturnos',
    subtitle: 'Desfiladeiro Nebuloso Antes do Covil Alfa',
    biome: 'ashen_swamp',
    actNumber: 1,
    regionId: 'ashen_swamp_region',
    regionName: 'Ato I · Pântano das Cinzas (Fases 1–10)',
    enemySpecies: ['cursed_wolf', 'crimson_warlock', 'vampire_bat'],
    enemiesLabel: 'Alcateia Sombria, Bruxos Carmesins, Morcegos',
  },
  {
    title: 'Covil da Lua Sangrenta (CHEFÃO ATO I)',
    subtitle: 'Domínio de Fenrir-Umbra, o Alfa da Floresta',
    biome: 'ashen_swamp',
    actNumber: 1,
    regionId: 'ashen_swamp_region',
    regionName: 'Ato I · Chefe da Fase 10',
    enemySpecies: ['cursed_wolf', 'mist_wraith', 'vampire_bat'],
    enemiesLabel: 'Guarda Lupina & CHEFÃO: Fenrir-Umbra',
  },

  // ==================== ATO II: FASES 11 A 20 (DESFILADEIRO & PORTÕES DE VALTHERION) ====================
  {
    title: 'Desfiladeiro dos Ventos Uivantes',
    subtitle: 'Encosta Rochosa sob Relâmpagos Constantes',
    biome: 'outer_gates',
    actNumber: 2,
    regionId: 'valtherion_gates_region',
    regionName: 'Ato II · Portões de Valtherion (Fases 11–20)',
    enemySpecies: ['obsidian_gargoyle', 'shadow_sentinel', 'vampire_bat'],
    enemiesLabel: 'Gárgulas de Obsidiana, Sentinelas, Morcegos',
  },
  {
    title: 'Ponte de Correntes do Abismo',
    subtitle: 'Travessia Suspensa sobre o Vazio Profundo',
    biome: 'outer_gates',
    actNumber: 2,
    regionId: 'valtherion_gates_region',
    regionName: 'Ato II · Portões de Valtherion (Fases 11–20)',
    enemySpecies: ['shadow_sentinel', 'mist_wraith', 'vampire_bat'],
    enemiesLabel: 'Sentinelas Umbrais, Espectros Ceifadores, Morcegos',
  },
  {
    title: 'Torres de Vigia Exteriores',
    subtitle: 'Bastiões de Pedra e Bandeiras Rasgadas',
    biome: 'outer_gates',
    actNumber: 2,
    regionId: 'valtherion_gates_region',
    regionName: 'Ato II · Portões de Valtherion (Fases 11–20)',
    enemySpecies: ['shadow_sentinel', 'crimson_warlock', 'obsidian_gargoyle'],
    enemiesLabel: 'Sentinelas, Bruxos Carmesins, Gárgulas',
  },
  {
    title: 'Viaduto das Estátuas Decapitadas',
    subtitle: 'Passarela Monumental dos Reis Caídos',
    biome: 'outer_gates',
    actNumber: 2,
    regionId: 'valtherion_gates_region',
    regionName: 'Ato II · Portões de Valtherion (Fases 11–20)',
    enemySpecies: ['obsidian_gargoyle', 'crypt_skeleton', 'shadow_sentinel'],
    enemiesLabel: 'Gárgulas, Esqueletos Guerreiros, Sentinelas',
  },
  {
    title: 'Muralha de Ferro de Valtherion',
    subtitle: 'Ameias Defensivas eFornalhas de Vigília',
    biome: 'outer_gates',
    actNumber: 2,
    regionId: 'valtherion_gates_region',
    regionName: 'Ato II · Portões de Valtherion (Fases 11–20)',
    enemySpecies: ['shadow_sentinel', 'crimson_warlock', 'cursed_wolf'],
    enemiesLabel: 'Sentinelas de Ferro, Bruxos, Lobos de Guerra',
  },
  {
    title: 'Pátio das Armas Quebradas',
    subtitle: 'Campo de Batalha da Noite do Eclipse',
    biome: 'outer_gates',
    actNumber: 2,
    regionId: 'valtherion_gates_region',
    regionName: 'Ato II · Portões de Valtherion (Fases 11–20)',
    enemySpecies: ['crypt_skeleton', 'shadow_sentinel', 'mist_wraith'],
    enemiesLabel: 'Esqueletos Guerreiros, Sentinelas, Espectros',
  },
  {
    title: 'Galeria das Correntes Gigantes',
    subtitle: 'Mecanismos de Levante da Ponte Real',
    biome: 'outer_gates',
    actNumber: 2,
    regionId: 'valtherion_gates_region',
    regionName: 'Ato II · Portões de Valtherion (Fases 11–20)',
    enemySpecies: ['obsidian_gargoyle', 'shadow_sentinel', 'vampire_bat'],
    enemiesLabel: 'Gárgulas Aladas, Sentinelas, Morcegos',
  },
  {
    title: 'Barbacã das Chamas Negras',
    subtitle: 'Fortificação Frontal do Castelo',
    biome: 'outer_gates',
    actNumber: 2,
    regionId: 'valtherion_gates_region',
    regionName: 'Ato II · Portões de Valtherion (Fases 11–20)',
    enemySpecies: ['crimson_warlock', 'shadow_sentinel', 'obsidian_gargoyle'],
    enemiesLabel: 'Bruxos do Eclipse, Sentinelas, Gárgulas',
  },
  {
    title: 'Escadaria Monumental dos Brasões',
    subtitle: 'Acesso Principal ao Portão Selado',
    biome: 'outer_gates',
    actNumber: 2,
    regionId: 'valtherion_gates_region',
    regionName: 'Ato II · Portões de Valtherion (Fases 11–20)',
    enemySpecies: ['shadow_sentinel', 'crimson_warlock', 'mist_wraith'],
    enemiesLabel: 'Guarda Real Possuída, Bruxos, Espectros',
  },
  {
    title: 'Portões Monumentais (CHEFÃO ATO II)',
    subtitle: 'Bastião do Comandante Vargos, o Cavaleiro Sem Rosto',
    biome: 'outer_gates',
    actNumber: 2,
    regionId: 'valtherion_gates_region',
    regionName: 'Ato II · Chefe da Fase 20',
    enemySpecies: ['shadow_sentinel', 'obsidian_gargoyle', 'vampire_bat'],
    enemiesLabel: 'Sentinelas de Elite & CHEFÃO: Comandante Vargos',
  },

  // ==================== ATO III: FASES 21 A 30 (CATACUMBAS SUBTERRÂNEAS & MINAS DE OBSIDIANA) ====================
  {
    title: 'Catacumbas Esquecidas — Entrada',
    subtitle: 'Galerias Subterrâneas sob o Pátio Real',
    biome: 'obsidian_catacombs',
    actNumber: 3,
    regionId: 'forgotten_catacombs',
    regionName: 'Ato III · Catacumbas Subterrâneas (Fases 21–30)',
    enemySpecies: ['crypt_skeleton', 'vampire_bat', 'mist_wraith'],
    enemiesLabel: 'Esqueletos Guerreiros, Morcegos, Espectros',
  },
  {
    title: 'Corredor dos Sarcófagos Profanados',
    subtitle: 'Túmulos Abertos da Antiga Linhagem',
    biome: 'obsidian_catacombs',
    actNumber: 3,
    regionId: 'forgotten_catacombs',
    regionName: 'Ato III · Catacumbas Subterrâneas (Fases 21–30)',
    enemySpecies: ['crypt_skeleton', 'crimson_warlock', 'mist_wraith'],
    enemiesLabel: 'Esqueletos, Bruxos Necromantes, Espectros',
  },
  {
    title: 'Ossuário das Mil Caveiras',
    subtitle: 'Paredes Revestidas de Ossadas Ancestrais',
    biome: 'obsidian_catacombs',
    actNumber: 3,
    regionId: 'forgotten_catacombs',
    regionName: 'Ato III · Catacumbas Subterrâneas (Fases 21–30)',
    enemySpecies: ['crypt_skeleton', 'obsidian_gargoyle', 'vampire_bat'],
    enemiesLabel: 'Legião de Esqueletos, Gárgulas, Morcegos',
  },
  {
    title: 'Cavernas de Cristal Umbral',
    subtitle: 'Grutas Profundas Iluminadas por Veios Violetas',
    biome: 'obsidian_catacombs',
    actNumber: 3,
    regionId: 'forgotten_catacombs',
    regionName: 'Ato III · Catacumbas Subterrâneas (Fases 21–30)',
    enemySpecies: ['obsidian_gargoyle', 'mist_wraith', 'crimson_warlock'],
    enemiesLabel: 'Gárgulas de Cristal, Espectros, Bruxos',
  },
  {
    title: 'Minas Abandonadas de Obsidiana',
    subtitle: 'Pontes de Pedra Negra sobre Fendas Vulcânicas',
    biome: 'obsidian_catacombs',
    actNumber: 3,
    regionId: 'forgotten_catacombs',
    regionName: 'Ato III · Catacumbas Subterrâneas (Fases 21–30)',
    enemySpecies: ['obsidian_gargoyle', 'crypt_skeleton', 'shadow_sentinel'],
    enemiesLabel: 'Gárgulas de Obsidiana, Esqueletos, Sentinelas',
  },
  {
    title: 'Rio Subterrâneo de Sangue e Cinzas',
    subtitle: 'Canais Profundos que Alimentam o Ritual',
    biome: 'obsidian_catacombs',
    actNumber: 3,
    regionId: 'forgotten_catacombs',
    regionName: 'Ato III · Catacumbas Subterrâneas (Fases 21–30)',
    enemySpecies: ['mist_wraith', 'crimson_warlock', 'vampire_bat'],
    enemiesLabel: 'Espectros Ceifadores, Bruxos, Morcegos',
  },
  {
    title: 'Prisão Subterrânea dos Inquisidores',
    subtitle: 'Jaulas de Ferro Suspensas na Escuridão',
    biome: 'obsidian_catacombs',
    actNumber: 3,
    regionId: 'forgotten_catacombs',
    regionName: 'Ato III · Catacumbas Subterrâneas (Fases 21–30)',
    enemySpecies: ['shadow_sentinel', 'crypt_skeleton', 'crimson_warlock'],
    enemiesLabel: 'Carcereiros Umbrais, Esqueletos, Bruxos',
  },
  {
    title: 'Câmara das Fornalhas Necromânticas',
    subtitle: 'Altares de Fogo Esmeralda sob a Terra',
    biome: 'obsidian_catacombs',
    actNumber: 3,
    regionId: 'forgotten_catacombs',
    regionName: 'Ato III · Catacumbas Subterrâneas (Fases 21–30)',
    enemySpecies: ['crimson_warlock', 'obsidian_gargoyle', 'crypt_skeleton'],
    enemiesLabel: 'Bruxos Necromantes, Gárgulas, Esqueletos',
  },
  {
    title: 'Abismo dos Reis Sepultados',
    subtitle: 'Antecâmara Monumental do Senhor das Cinzas',
    biome: 'obsidian_catacombs',
    actNumber: 3,
    regionId: 'forgotten_catacombs',
    regionName: 'Ato III · Catacumbas Subterrâneas (Fases 21–30)',
    enemySpecies: ['crypt_skeleton', 'mist_wraith', 'shadow_sentinel'],
    enemiesLabel: 'Guarda Real Esquelética, Espectros, Sentinelas',
  },
  {
    title: 'Trono do Ossuário (CHEFÃO ATO III)',
    subtitle: 'Santuário Subterrâneo de Malakor das Cinzas',
    biome: 'obsidian_catacombs',
    actNumber: 3,
    regionId: 'forgotten_catacombs',
    regionName: 'Ato III · Chefe da Fase 30',
    enemySpecies: ['crypt_skeleton', 'crimson_warlock', 'mist_wraith'],
    enemiesLabel: 'Corte do Ossuário & CHEFÃO: Malakor das Cinzas',
  },

  // ==================== ATO IV: FASES 31 A 40 (MASMORRAS ABISSAIS & JARDINS DE SANGUE) ====================
  {
    title: 'Masmorras Abissais — Pátio das Correntes',
    subtitle: 'Grades de Ferro, Jaulas Suspensas e Goteiras Sombrias',
    biome: 'abyssal_dungeons',
    actNumber: 4,
    regionId: 'frozen_peaks_region',
    regionName: 'Ato IV · Masmorras Abissais (Fases 31–40)',
    enemySpecies: ['cursed_wolf', 'obsidian_gargoyle', 'vampire_bat'],
    enemiesLabel: 'Lobos das Masmorras, Gárgulas, Morcegos',
  },
  {
    title: 'Galeria das Celas Esquecidas',
    subtitle: 'Corredores Úmidos de Pedra e Ferro Forjado',
    biome: 'abyssal_dungeons',
    actNumber: 4,
    regionId: 'frozen_peaks_region',
    regionName: 'Ato IV · Masmorras Abissais (Fases 31–40)',
    enemySpecies: ['mist_wraith', 'obsidian_gargoyle', 'crimson_warlock'],
    enemiesLabel: 'Espectros Prisioneiros, Gárgulas, Bruxos',
  },
  {
    title: 'Poço das Estacas de Ferro',
    subtitle: 'Passarelas Suspensas Sobre Armadilhas Antigas',
    biome: 'abyssal_dungeons',
    actNumber: 4,
    regionId: 'frozen_peaks_region',
    regionName: 'Ato IV · Masmorras Abissais (Fases 31–40)',
    enemySpecies: ['cursed_wolf', 'mist_wraith', 'shadow_sentinel'],
    enemiesLabel: 'Cães de Guarda, Espectros Ceifadores, Sentinelas',
  },
  {
    title: 'Câmara de Tortura dos Inquisidores',
    subtitle: 'Grilhões Gigantes e Vigias Blindados',
    biome: 'abyssal_dungeons',
    actNumber: 4,
    regionId: 'frozen_peaks_region',
    regionName: 'Ato IV · Masmorras Abissais (Fases 31–40)',
    enemySpecies: ['shadow_sentinel', 'obsidian_gargoyle', 'crypt_skeleton'],
    enemiesLabel: 'Carcereiros Umbrais, Gárgulas, Esqueletos',
  },
  {
    title: 'Subsolo da Torre de Vigia',
    subtitle: 'Escadaria de Ferro Rumo aos Jardins Rubros',
    biome: 'abyssal_dungeons',
    actNumber: 4,
    regionId: 'frozen_peaks_region',
    regionName: 'Ato IV · Masmorras Abissais (Fases 31–40)',
    enemySpecies: ['crimson_warlock', 'mist_wraith', 'obsidian_gargoyle'],
    enemiesLabel: 'Bruxos Inquisidores, Espectros, Gárgulas',
  },
  {
    title: 'Jardins Suspensos de Espinhos',
    subtitle: 'Terraços Verticais Tomados por Roseiras de Sangue',
    biome: 'blood_gardens',
    actNumber: 4,
    regionId: 'blood_gardens_region',
    regionName: 'Ato IV · Masmorras & Jardins de Sangue (Fases 31–40)',
    enemySpecies: ['crimson_warlock', 'cursed_wolf', 'vampire_bat'],
    enemiesLabel: 'Bruxos dos Espinhos, Lobos Rubros, Morcegos',
  },
  {
    title: 'Estufa Real das Flores Noturnas',
    subtitle: 'Abóbadas de Vidro Quebrado e Raízes Vivas',
    biome: 'blood_gardens',
    actNumber: 4,
    regionId: 'blood_gardens_region',
    regionName: 'Ato IV · Masmorras & Jardins de Sangue (Fases 31–40)',
    enemySpecies: ['mist_wraith', 'crimson_warlock', 'obsidian_gargoyle'],
    enemiesLabel: 'Espectros Ceifadores, Bruxos, Gárgulas',
  },
  {
    title: 'Labirinto das Sebes Carmesins',
    subtitle: 'Passarelas Elevadas Entre Raízes Gigantes',
    biome: 'blood_gardens',
    actNumber: 4,
    regionId: 'blood_gardens_region',
    regionName: 'Ato IV · Masmorras & Jardins de Sangue (Fases 31–40)',
    enemySpecies: ['cursed_wolf', 'shadow_sentinel', 'crimson_warlock'],
    enemiesLabel: 'Feras dos Jardins, Sentinelas, Bruxos',
  },
  {
    title: 'Fonte da Lua Sangrenta',
    subtitle: 'Pátio Interior Banhado pelo Orvalho Escarlate',
    biome: 'blood_gardens',
    actNumber: 4,
    regionId: 'blood_gardens_region',
    regionName: 'Ato IV · Masmorras & Jardins de Sangue (Fases 31–40)',
    enemySpecies: ['obsidian_gargoyle', 'crimson_warlock', 'mist_wraith'],
    enemiesLabel: 'Gárgulas Reais, Bruxos Carmesins, Espectros',
  },
  {
    title: 'Rosário do Véu Carmesim (CHEFÃO ATO IV)',
    subtitle: 'Altar Florido de Seraphina, a Imperatriz dos Espinhos',
    biome: 'blood_gardens',
    actNumber: 4,
    regionId: 'blood_gardens_region',
    regionName: 'Ato IV · Chefe da Fase 40',
    enemySpecies: ['crimson_warlock', 'mist_wraith', 'obsidian_gargoyle'],
    enemiesLabel: 'Sacerdotes Rubros & CHEFÃO: Seraphina do Véu Carmesim',
  },

  // ==================== ATO V: FASES 41 A 50 (TORRE DO RELÓGIO & SALÕES DO TRONO) ====================
  {
    title: 'Torre do Relógio — Engrenagens Inferiores',
    subtitle: 'Mecanismos Colossais de Bronze e Plataformas Móveis',
    biome: 'clockwork_tower',
    actNumber: 5,
    regionId: 'valtherion_keep',
    regionName: 'Ato V · Torre do Relógio (Fases 41–45)',
    enemySpecies: ['shadow_sentinel', 'crimson_warlock', 'obsidian_gargoyle'],
    enemiesLabel: 'Sentinelas do Relógio, Bruxos, Gárgulas',
  },
  {
    title: 'Eixo dos Pêndulos Dourados',
    subtitle: 'Rodas Dentadas Giratórias e Correntes Suspensas',
    biome: 'clockwork_tower',
    actNumber: 5,
    regionId: 'valtherion_keep',
    regionName: 'Ato V · Torre do Relógio (Fases 41–45)',
    enemySpecies: ['mist_wraith', 'shadow_sentinel', 'crypt_skeleton'],
    enemiesLabel: 'Espectros Mecânicos, Sentinelas, Esqueletos',
  },
  {
    title: 'Campanário do Tempo Partido',
    subtitle: 'Sinos Ancestrais e Passarelas em Movimento',
    biome: 'clockwork_tower',
    actNumber: 5,
    regionId: 'valtherion_keep',
    regionName: 'Ato V · Torre do Relógio (Fases 41–45)',
    enemySpecies: ['crimson_warlock', 'mist_wraith', 'obsidian_gargoyle'],
    enemiesLabel: 'Bruxos Astrais, Espectros, Gárgulas',
  },
  {
    title: 'Engrenagens do Eclipse',
    subtitle: 'Coração Mecânico que Move o Sol Negro',
    biome: 'clockwork_tower',
    actNumber: 5,
    regionId: 'valtherion_keep',
    regionName: 'Ato V · Torre do Relógio (Fases 41–45)',
    enemySpecies: ['crimson_warlock', 'obsidian_gargoyle', 'shadow_sentinel'],
    enemiesLabel: 'Bruxos do Coro, Gárgulas de Obsidiana, Sentinelas',
  },
  {
    title: 'Mirante do Grande Mostrador',
    subtitle: 'Topo da Torre do Relógio Antes do Salão Imperial',
    biome: 'clockwork_tower',
    actNumber: 5,
    regionId: 'valtherion_keep',
    regionName: 'Ato V · Torre do Relógio (Fases 41–45)',
    enemySpecies: ['shadow_sentinel', 'obsidian_gargoyle', 'crimson_warlock'],
    enemiesLabel: 'Guarda Imperial Umbral, Gárgulas, Bruxos',
  },
  {
    title: 'Salões do Trono — Nave de Obsidiana',
    subtitle: 'Vitrais Colossais, Mármore Negro e Estandartes Reais',
    biome: 'throne_halls',
    actNumber: 5,
    regionId: 'eclipse_spire_finale',
    regionName: 'Ato V · Salões do Trono (Fases 46–50)',
    enemySpecies: ['obsidian_gargoyle', 'shadow_sentinel', 'mist_wraith'],
    enemiesLabel: 'Gárgulas Reais, Sentinelas, Espectros',
  },
  {
    title: 'Escadaria Imperial de Sangue',
    subtitle: 'Degraus Monumentais Sob o Olhar do Sol Negro',
    biome: 'throne_halls',
    actNumber: 5,
    regionId: 'eclipse_spire_finale',
    regionName: 'Ato V · Salões do Trono (Fases 46–50)',
    enemySpecies: ['mist_wraith', 'obsidian_gargoyle', 'crimson_warlock'],
    enemiesLabel: 'Ceifadores Astrais, Gárgulas, Bruxos do Eclipse',
  },
  {
    title: 'Passarela da Coroa Solar',
    subtitle: 'Galeria Elevada Diretamente Sob o Eclipse',
    biome: 'throne_halls',
    actNumber: 5,
    regionId: 'eclipse_spire_finale',
    regionName: 'Ato V · Salões do Trono (Fases 46–50)',
    enemySpecies: ['shadow_sentinel', 'crimson_warlock', 'obsidian_gargoyle'],
    enemiesLabel: 'Sentinelas do Sol Negro, Bruxos, Gárgulas',
  },
  {
    title: 'Antecâmara da Convergência Eterna',
    subtitle: 'Último Bastião Antes do Trono de Vaelkor',
    biome: 'throne_halls',
    actNumber: 5,
    regionId: 'eclipse_spire_finale',
    regionName: 'Ato V · Salões do Trono (Fases 46–50)',
    enemySpecies: ['crimson_warlock', 'shadow_sentinel', 'mist_wraith'],
    enemiesLabel: 'Alto Círculo do Eclipse, Sentinelas, Espectros',
  },
  {
    title: 'Trono do Sol Negro (CHEFÃO FINAL — FASE 50)',
    subtitle: 'Confronto Final Contra Vaelkor, Soberano do Sol Negro',
    biome: 'throne_halls',
    actNumber: 5,
    regionId: 'eclipse_spire_finale',
    regionName: 'Ato V · Chefe Final da Fase 50',
    enemySpecies: ['obsidian_gargoyle', 'crimson_warlock', 'shadow_sentinel'],
    enemiesLabel: 'Guarda Soberana & CHEFÃO FINAL: Vaelkor',
  },
];

const RELIC_CYCLE = [
  { id: 'daggers_carmilla_fang', label: 'Adagas Gêmeas de Carmilla' },
  { id: 'whip_silver_vesper', label: 'Chicote Véspera de Prata' },
  { id: 'scythe_blood_moon', label: 'Foice da Lua Sangrenta' },
  { id: 'catalyst_abyssal_grimoire', label: 'Tomo & Orbe do Véu Abissal' },
  { id: 'greatsword_crimson_vesper', label: 'Montante da Véspera Carmesim' },
  { id: 'amulet_lyra_starlight', label: 'Medalhão Astral de Lyra' },
  { id: 'armor_obsidian_vestment', label: 'Couraça de Obsidiana Real' },
  { id: 'ring_blood_covenant', label: 'Anel do Pacto Carmesim' },
];

/**
 * Generates genuinely distinct stage architectures across 6 structural templates
 * instead of repetitive uniform ledges, plus hazards and moving mechanical platforms!
 */
function buildStageArchitecture(
  stageNumber: number,
  biome: EnvironmentBiome,
  width: number,
  sanctuaryX: number,
  hasBoss: boolean
): {
  platforms: StageLedgeSpec[];
  hazards: StageHazardSpec[];
  movingPlatforms: MovingPlatformSpec[];
} {
  const platforms: StageLedgeSpec[] = [];
  const hazards: StageHazardSpec[] = [];
  const movingPlatforms: MovingPlatformSpec[] = [];

  const template = (stageNumber - 1) % 6;
  const maxContentX = hasBoss ? width - 740 : width - 460;

  if (template === 0) {
    // 1. Ascending Canopy / Stepped Ridges
    let x = 310;
    let step = 0;
    while (x < maxContentX) {
      const tier = step % 4;
      const y = tier === 0 ? 356 : tier === 1 ? 286 : tier === 2 ? 226 : 316;
      const tiles = tier === 2 ? 6 : 4 + (step % 3);
      platforms.push({ startX: x, tiles, y });
      x += tiles * 32 + 125;
      step++;
    }
  } else if (template === 1) {
    // 2. Twin-Tier Castle Balconies (Lower Combat Deck + High Secret Catwalk)
    for (let x = 340; x < maxContentX; x += 380) {
      platforms.push({ startX: x, tiles: 6, y: 344 });
      platforms.push({ startX: x + 96, tiles: 5, y: 232 });
    }
  } else if (template === 2) {
    // 3. Subterranean Crypt Vaults (Alternating Long Bridges & Short Stepping Stones)
    let x = 300;
    let idx = 0;
    while (x < maxContentX) {
      if (idx % 2 === 0) {
        platforms.push({ startX: x, tiles: 7, y: 318 });
        x += 340;
      } else {
        platforms.push({ startX: x, tiles: 3, y: 248 });
        platforms.push({ startX: x + 150, tiles: 3, y: 356 });
        x += 310;
      }
      idx++;
    }
  } else if (template === 3) {
    // 4. Dungeon Gauntlet (Staggered High Iron Walkways + Floor Hazard Clearances)
    for (let x = 320; x < maxContentX; x += 320) {
      const high = (Math.floor(x / 320) % 2) === 0;
      platforms.push({ startX: x, tiles: high ? 5 : 4, y: high ? 256 : 348 });
    }
  } else if (template === 4) {
    // 5. Clockwork Vertical Split (Static Anchor Platforms bridged by Moving Platforms)
    for (let x = 320; x < maxContentX; x += 480) {
      platforms.push({ startX: x, tiles: 5, y: 326 });
      platforms.push({ startX: x + 230, tiles: 4, y: 238 });
      if (x + 170 < maxContentX) {
        movingPlatforms.push({
          x: x + 160,
          y: 286,
          axis: (x / 480) % 2 === 0 ? 'x' : 'y',
          range: 64,
          speed: 1.55,
        });
      }
    }
  } else {
    // 6. Grand Imperial Staircase & Nave Terraces
    let x = 320;
    let idx = 0;
    while (x < maxContentX) {
      const wave = [362, 312, 260, 224, 276, 336][idx % 6];
      platforms.push({ startX: x, tiles: 5, y: wave });
      x += 280;
      idx++;
    }
  }

  // Always add Clockwork Moving Platforms inside the Clockwork Tower biome!
  if (biome === 'clockwork_tower' && movingPlatforms.length < 4) {
    for (let mx = 680; mx < maxContentX - 180; mx += 640) {
      movingPlatforms.push({
        x: mx,
        y: mx % 1280 === 680 ? 290 : 244,
        axis: mx % 1280 === 680 ? 'x' : 'y',
        range: 72,
        speed: 1.75,
      });
    }
  }

  // Place Functional Floor Hazards with strict safety clearance around spawn, Sanctuary & Boss Arena
  const hazardType: StageHazardSpec['type'] =
    biome === 'crow_forest' || biome === 'blood_gardens'
      ? 'thorns'
      : biome === 'obsidian_catacombs' || biome === 'ashen_swamp'
      ? 'lava'
      : 'spikes';

  const hazardSpacing = stageNumber <= 3 ? 720 : 540;
  for (let hx = 560; hx < maxContentX - 140; hx += hazardSpacing) {
    // Never place hazards near player spawn, Sanctuary, or doors
    if (Math.abs(hx - sanctuaryX) < 170) continue;
    hazards.push({
      type: hazardType,
      x: hx,
      y: hazardType === 'lava' ? 426 : 422,
      damage: 14 + Math.floor(stageNumber * 0.45),
    });
  }

  return { platforms, hazards, movingPlatforms };
}

function getStageRoomId(stageNumber: number): string {
  if (stageNumber === 1) return 'crow_forest_approach';
  const padded = stageNumber < 10 ? `0${stageNumber}` : `${stageNumber}`;
  return `stage_${padded}`;
}

function getBossForStageNumber(stageNumber: number): {
  majorBossId?: MajorBossId;
  bossLabel: string;
} {
  if (stageNumber === 10) {
    return {
      majorBossId: 'boss_stage_10_fenrir_umbra',
      bossLabel: 'CHEFÃO DA FASE 10: Fenrir-Umbra, o Alfa da Lua Sangrenta',
    };
  }
  if (stageNumber === 20) {
    return {
      majorBossId: 'miniboss_vargos_faceless_knight',
      bossLabel: 'CHEFÃO DA FASE 20: Comandante Vargos, o Cavaleiro Sem Rosto',
    };
  }
  if (stageNumber === 30) {
    return {
      majorBossId: 'boss_stage_30_malakor',
      bossLabel: 'CHEFÃO DA FASE 30: Malakor, o Arauto das Cinzas',
    };
  }
  if (stageNumber === 40) {
    return {
      majorBossId: 'boss_stage_40_seraphina',
      bossLabel: 'CHEFÃO DA FASE 40: Seraphina do Véu Carmesim',
    };
  }
  if (stageNumber === 50) {
    return {
      majorBossId: 'boss_stage_50_vaelkor',
      bossLabel: 'CHEFÃO FINAL (FASE 50): Vaelkor, o Soberano do Sol Negro',
    };
  }

  const nextBossStage = Math.ceil(stageNumber / 10) * 10;
  return {
    bossLabel: `Vanguarda da Fase ${stageNumber} (Chefão do Ato na Fase ${nextBossStage})`,
  };
}

export const PLAYABLE_STAGES_LIST: RoomDefinition[] = [];
export const WORLD_ROOMS: Record<string, RoomDefinition> = {};

for (let i = 0; i < 50; i++) {
  const stageNumber = i + 1;
  const meta = STAGE_TITLES_50[i];
  const roomId = getStageRoomId(stageNumber);
  const width = stageNumber % 10 === 0 ? 4200 : 3600 + (stageNumber % 4) * 200;
  const height = 640;
  const sanctuaryX = Math.round(width * 0.48);
  const { majorBossId, bossLabel } = getBossForStageNumber(stageNumber);
  const { platforms, hazards, movingPlatforms } = buildStageArchitecture(
    stageNumber,
    meta.biome,
    width,
    sanctuaryX,
    Boolean(majorBossId)
  );

  const doors: RoomDoorTransition[] = [];
  if (stageNumber > 1) {
    const prevId = getStageRoomId(stageNumber - 1);
    const prevWidth = (stageNumber - 1) % 10 === 0 ? 4200 : 3600 + ((stageNumber - 1) % 4) * 200;
    doors.push({
      id: `door_stage_${stageNumber}_to_${stageNumber - 1}`,
      targetRoomId: prevId,
      targetSpawnX: prevWidth - 220,
      targetSpawnY: 396,
      x: 80,
      y: 368,
      label: `Voltar para Fase ${stageNumber - 1}`,
    });
  }

  if (stageNumber < 50) {
    const nextId = getStageRoomId(stageNumber + 1);
    doors.push({
      id: `door_stage_${stageNumber}_to_${stageNumber + 1}`,
      targetRoomId: nextId,
      targetSpawnX: 160,
      targetSpawnY: 396,
      x: width - 100,
      y: 368,
      requiresBossDefeatedId: majorBossId,
      label: majorBossId
        ? `Avançar para Fase ${stageNumber + 1} (Requer derrotar o Chefão da Fase ${stageNumber})`
        : `Avançar para Fase ${stageNumber + 1}: ${STAGE_TITLES_50[i + 1].title}`,
    });
  } else {
    doors.push({
      id: 'door_stage_50_campaign_finale',
      targetRoomId: 'crow_forest_approach',
      targetSpawnX: 160,
      targetSpawnY: 396,
      x: width - 100,
      y: 368,
      requiresBossDefeatedId: majorBossId,
      label: 'Altar do Sol Negro — Libertar Lyra Astrea e Concluir o Jogo (Requer derrotar Vaelkor)',
    });
  }

  const relic = RELIC_CYCLE[i % RELIC_CYCLE.length];
  const midPlatform = platforms[Math.floor(platforms.length / 2)] || {
    startX: 1600,
    tiles: 5,
    y: 280,
  };

  const isOutdoorWeather =
    meta.biome === 'crow_forest' ||
    meta.biome === 'ashen_swamp' ||
    meta.biome === 'outer_gates';

  const roomDef: RoomDefinition = {
    id: roomId,
    stageNumber,
    actNumber: meta.actNumber,
    name: `Fase ${stageNumber}: ${meta.title}`,
    subtitle: meta.subtitle,
    regionId: meta.regionId,
    regionName: meta.regionName,
    chapterNumber: meta.actNumber,
    biome: meta.biome,
    width,
    height,
    floorSurfaceY: 432,
    ambientLightColor: 0x110e1d,
    hasRainAndLightning: isOutdoorWeather,
    hasGroundFog: isOutdoorWeather || meta.biome === 'blood_gardens' || meta.biome === 'obsidian_catacombs',
    platforms,
    hazards,
    movingPlatforms,
    enemySpecies: meta.enemySpecies,
    enemiesLabel: meta.enemiesLabel,
    bossLabel,
    majorBossId,
    savePoints: [
      {
        id: `sanctuary_stage_${stageNumber}`,
        name: `Altar da Chama Umbral — Fase ${stageNumber}`,
        roomId,
        regionId: meta.regionId,
        spawnX: sanctuaryX,
        spawnY: 400,
      },
    ],
    doors,
    chests: [
      {
        id: `chest_stage_${stageNumber}_relic`,
        x: midPlatform.startX + 48,
        y: midPlatform.y - 24,
        rewardItemId: relic.id,
        rewardGold: 45 + stageNumber * 12,
        label: `Baú da Fase ${stageNumber}: ${relic.label}`,
      },
    ],
  };

  PLAYABLE_STAGES_LIST.push(roomDef);
  WORLD_ROOMS[roomId] = roomDef;
}

// Legacy room ID aliases so existing saved campaigns load seamlessly
WORLD_ROOMS.stage_01 = WORLD_ROOMS.crow_forest_approach;
WORLD_ROOMS.valtherion_outer_gates = WORLD_ROOMS.stage_20;
WORLD_ROOMS.valtherion_grand_nave = WORLD_ROOMS.stage_41;

export const WORLD_REGIONS_ATLAS: RegionOverviewDefinition[] = [
  {
    id: 'crow_forest_region',
    chapterNumber: 1,
    name: 'Ato I · Floresta Amaldiçoada & Pântano',
    subtitle: 'Fases 1 a 10 · Bosque das Raízes, Aldeia & Brejo Sombrio',
    stageRangeLabel: 'Fases 01 a 10',
    biomeSummary:
      'Árvores retorcidas sob a lua prateada, tempestades, cemitério antigo e espinheiros sangrentos.',
    keyEnemies: ['Lobo Amaldiçoado', 'Morcego Vampírico', 'Esqueleto Guerreiro', 'Espectro Ceifador'],
    bossName: 'Chefão da Fase 10: Fenrir-Umbra, o Alfa da Lua Sangrenta',
    explorationObjective:
      'Atravessar a Floresta Amaldiçoada e derrotar Fenrir-Umbra na Fase 10.',
    entryRoomId: 'crow_forest_approach',
    isPlayableInCurrentBuild: true,
  },
  {
    id: 'valtherion_gates_region',
    chapterNumber: 2,
    name: 'Ato II · Castelo Sombrio & Portões de Valtherion',
    subtitle: 'Fases 11 a 20 · Muralhas, Bastiões & Ponte Real',
    stageRangeLabel: 'Fases 11 a 20',
    biomeSummary:
      'Muralhas góticas sob tempestade, estandartes reais, torres de vigia e os portões monumentais.',
    keyEnemies: ['Sentinela Umbral', 'Gárgula de Obsidiana', 'Bruxo Carmesim'],
    bossName: 'Chefão da Fase 20: Comandante Vargos, o Cavaleiro Sem Rosto',
    explorationObjective:
      'Conquistar as muralhas do Castelo Sombrio e derrotar o Comandante Vargos na Fase 20.',
    entryRoomId: 'stage_11',
    isPlayableInCurrentBuild: true,
  },
  {
    id: 'forgotten_catacombs',
    chapterNumber: 3,
    name: 'Ato III · Catacumbas Subterrâneas',
    subtitle: 'Fases 21 a 30 · Ossuários, Grutas & Fossos Vulcânicos',
    stageRangeLabel: 'Fases 21 a 30',
    biomeSummary:
      'Criptas profundas iluminadas por fogo esmeralda, ossuários ancestrais e fissuras de lava.',
    keyEnemies: ['Esqueleto Guerreiro', 'Espectro Ceifador', 'Gárgula de Obsidiana', 'Bruxo Necromante'],
    bossName: 'Chefão da Fase 30: Malakor, o Arauto das Cinzas',
    explorationObjective:
      'Descer pelas Catacumbas Subterrâneas e vencer Malakor das Cinzas na Fase 30.',
    entryRoomId: 'stage_21',
    isPlayableInCurrentBuild: true,
  },
  {
    id: 'frozen_peaks_region',
    chapterNumber: 4,
    name: 'Ato IV · Masmorras Abissais & Jardins de Sangue',
    subtitle: 'Fases 31 a 40 · Celas de Ferro, Correntes & Roseiras Rubras',
    stageRangeLabel: 'Fases 31 a 40',
    biomeSummary:
      'Prisões subterrâneas com jaulas suspensas, armadilhas de ferro e jardins de espinhos carmesins.',
    keyEnemies: ['Carcereiro Umbral', 'Espectro Ceifador', 'Bruxo Carmesim', 'Gárgula de Obsidiana'],
    bossName: 'Chefão da Fase 40: Seraphina do Véu Carmesim',
    explorationObjective:
      'Escapar das Masmorras Abissais e derrotar a Imperatriz Seraphina na Fase 40.',
    entryRoomId: 'stage_31',
    isPlayableInCurrentBuild: true,
  },
  {
    id: 'eclipse_spire_finale',
    chapterNumber: 5,
    name: 'Ato V · Torre do Relógio & Salões do Trono',
    subtitle: 'Fases 41 a 50 · Engrenagens Móveis, Catedral & Sol Negro',
    stageRangeLabel: 'Fases 41 a 50',
    biomeSummary:
      'Engrenagens colossais de bronze, plataformas mecânicas móveis e o Trono Imperial sob o Sol Negro.',
    keyEnemies: ['Sentinela Real do Eclipse', 'Bruxo Carmesim', 'Gárgula de Obsidiana', 'Espectro Astral'],
    bossName: 'Chefão Final da Fase 50: Vaelkor, o Soberano do Sol Negro',
    explorationObjective:
      'Subir a Torre do Relógio, atravessar os Salões do Trono e vencer Vaelkor na Fase 50.',
    entryRoomId: 'stage_41',
    isPlayableInCurrentBuild: true,
  },
];

export const DEFAULT_STARTING_ROOM_ID = 'crow_forest_approach';
export const DEFAULT_STARTING_SAVE_POINT_ID = 'sanctuary_stage_1';
export const DEFAULT_SPAWN_POSITION = { x: 180, y: 396 };
