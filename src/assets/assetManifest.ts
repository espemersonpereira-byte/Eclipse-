/**
 * @module Assets/AssetManifest
 * Static Vite ES module imports for all painted dark-fantasy images in ECLIPSE — O Reino das Sombras.
 * Ensures every region backdrop, protagonist HD portrait, splash keyart, and cutscene illustration
 * is properly fingerprinted and bundled in both development and production builds.
 */

import bgRegionCursedForest from './images/bg_region_cursed_forest_1795827672392.jpg';
import bgRegionDarkCastle from './images/bg_region_dark_castle_1795827673273.jpg';
import bgRegionCatacombs from './images/bg_region_catacombs_1795827673209.jpg';
import bgRegionDungeons from './images/bg_region_dungeons_1795827676632.jpg';
import bgRegionClockworkTower from './images/bg_region_clockwork_tower_1795827674632.jpg';
import bgRegionThroneHalls from './images/bg_region_throne_halls_1795827676575.jpg';

import splashCastleKeyart from './images/eclipse_splash_keyart_1795830591734.jpg';
import cinematicAbduction from './images/eclipse_cinematic_abduction_1795652446414.jpg';
import crowForestGates from './images/eclipse_crow_forest_gates_1795652447157.jpg';

import heroKaelenPortrait from './images/hero_kaelen_hd_portrait_1795830593898.jpg';
import heroSylvaraPortrait from './images/hero_sylvara_hd_portrait_1795830593784.jpg';
import heroVaelenPortrait from './images/hero_vaelen_hd_portrait_1795830595403.jpg';

export const GAME_IMAGE_ASSETS = {
  // Region Stage Backdrops (6 Regions / 50 Stages)
  bgRegionCursedForest,
  bgRegionDarkCastle,
  bgRegionCatacombs,
  bgRegionDungeons,
  bgRegionClockworkTower,
  bgRegionThroneHalls,

  // Splash, Menu & Cinematic Cutscene Key Art
  splashCastleKeyart,
  cinematicAbduction,
  crowForestGates,

  // Protagonist HD Portraits
  heroKaelenPortrait,
  heroSylvaraPortrait,
  heroVaelenPortrait,
} as const;
