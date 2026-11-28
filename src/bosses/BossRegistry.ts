/**
 * @module Bosses/BossRegistry
 * Registry and state structures for major Castle bosses and mechanics.
 * Prepared for expansion across the domains of Valtherion.
 */

export interface BossDefinition {
  id: string;
  name: string;
  title: string;
  regionId: string;
  roomId: string;
  maxHp: number;
  phases: number;
  rewardAbilityId?: string;
  loreSummary: string;
}

export const BOSS_REGISTRY: Record<string, BossDefinition> = {
  lord_malakor_vanguard: {
    id: 'lord_malakor_vanguard',
    name: 'Malakor, o Arauto das Cinzas',
    title: 'Guardião do Átrio Real',
    regionId: 'valtherion_keep',
    roomId: 'valtherion_throne_vestibule',
    maxHp: 850,
    phases: 2,
    rewardAbilityId: 'umbral_spear',
    loreSummary: 'Antigo comandante da guarda juramentada que entregou sua alma ao Sol Negro para proteger os salões inferiores.',
  },
  lady_seraphina_eclipse: {
    id: 'lady_seraphina_eclipse',
    name: 'Seraphina do Véu Carmesim',
    title: 'Suma Sacerdotisa do Eclipse',
    regionId: 'cathedral_of_blood',
    roomId: 'cathedral_high_altar',
    maxHp: 1650,
    phases: 3,
    rewardAbilityId: 'monarch_wings',
    loreSummary: 'Regente do coro eterno cujas preces mantêm o firmamento de Valtherion aprisionado na penumbra.',
  },
};
