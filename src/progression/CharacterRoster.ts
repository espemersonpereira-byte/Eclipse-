/**
 * @module Progression/CharacterRoster
 * Defines the three original playable protagonists of ECLIPSE — O Reino das Sombras.
 * Each character alters the sprite animations, movement physics, primary attack style,
 * active Umbral spell, starting attributes, dialogues, and relationship to Lyra Astrea.
 */

import { CharacterAttributes } from './ProgressionSystem';

export type PlayableCharacterId =
  | 'kaelen_shadow_warden'
  | 'sylvara_blood_huntress'
  | 'vaelen_abyssal_sorcerer';

export interface PlayableCharacterDefinition {
  id: PlayableCharacterId;
  name: string;
  title: string;
  archetype: string;
  portraitSrc: string;
  primaryColorHex: string;
  accentColorHex: string;
  weaponId: string;
  weaponName: string;
  weaponCategoryLabel: string;
  signatureSkillId: string;
  signatureSkillName: string;
  signatureSkillUmbraCost: number;
  signatureSkillDescription: string;
  combatStyleSummary: string;
  connectionToLyra: string;
  biography: string;
  introDialogue: {
    beforeEclipse: string;
    abductionMoment: string;
    forestArrival: string;
    gateVow: string;
  };
  baseHp: number;
  baseUmbra: number;
  moveSpeed: number;
  jumpVelocity: number;
  attackRangePx: number;
  attackCooldownMs: number;
  isRangedPrimary: boolean;
  startingAttributes: CharacterAttributes;
  exclusivePathHint: string;
}

export const CHARACTER_ROSTER: Record<PlayableCharacterId, PlayableCharacterDefinition> = {
  kaelen_shadow_warden: {
    id: 'kaelen_shadow_warden',
    name: 'Kaelen Vane',
    title: 'O Herdeiro da Lâmina',
    archetype: 'Guerreiro Juramentado · Combate Corpo a Corpo e Lâmina Sanguínea',
    portraitSrc: '/src/assets/images/hero_kaelen_hd_portrait_1795830593898.jpg',
    primaryColorHex: '#991b1b',
    accentColorHex: '#c89d45',
    weaponId: 'blade_valtherion_oath',
    weaponName: 'Lâmina do Juramento Cinzento',
    weaponCategoryLabel: 'Espada Longa Rúnica (Combo de 3 Golpes)',
    signatureSkillId: 'crimson_eclipse_wave',
    signatureSkillName: 'Onda Carmesim do Eclipse',
    signatureSkillUmbraCost: 14,
    signatureSkillDescription:
      'Canaliza o aço juramentado para disparar uma lâmina crescente de energia carmesim que atravessa inimigos à frente.',
    combatStyleSummary:
      'Equilíbrio entre força, defesa de placas de obsidiana e combos velozes de espada no chão e no ar.',
    connectionToLyra:
      'Esposo de Lyra Astrea, a Astrônoma Real. Kaelen falhou em impedir que o Arauto do Eclipse a arrastasse pela fenda no Observatório de Valtherion.',
    biography:
      'Antigo capitão da Ordem Cinzenta de Valtherion. Quando o ritual proibido rasgou o céu durante o eclipse, Kaelen viu Lyra ser levada para a Catedral do Eclipse porque o sangue dela carrega o Selo Astral fundador do reino.',
    introDialogue: {
      beforeEclipse:
        'Kaelen: "Lyra me avisou três noites antes do eclipse... Os sinos da catedral não estavam chamando os fiéis. Estavam acordando algo sob as criptas."',
      abductionMoment:
        'Lyra: "Kaelen, não deixe que usem o Astrolábio de Sangue! Se o Sol Negro se fechar sobre a Torre, Valtherion jamais verá a aurora!"',
      forestArrival:
        'Kaelen: "A Floresta dos Corvos já foi consumida pela névoa umbral. Mas a corrente de prata de Lyra ainda brilha além daqueles portões."',
      gateVow:
        'Kaelen: "Que cada sentinela e senhor das sombras ouça meu passo: eu atravessarei este reino amaldiçoado e trarei Lyra de volta."',
    },
    baseHp: 130,
    baseUmbra: 65,
    moveSpeed: 225,
    jumpVelocity: -450,
    attackRangePx: 56,
    attackCooldownMs: 310,
    isRangedPrimary: false,
    startingAttributes: {
      vitality: 14,
      strength: 15,
      arcane: 10,
      agility: 13,
      endurance: 13,
    },
    exclusivePathHint:
      'Sua força permite quebrar Selos de Ferro Reais nos Portões e no Átrio de Valtherion.',
  },

  sylvara_blood_huntress: {
    id: 'sylvara_blood_huntress',
    name: 'Sylvara Noctis',
    title: 'A Caçadora da Lua Sangrenta',
    archetype: 'Caçadora de Criaturas · Chicote de Corrente e Adagas Alquímicas',
    portraitSrc: '/src/assets/images/hero_sylvara_hd_portrait_1795830593784.jpg',
    primaryColorHex: '#b45309',
    accentColorHex: '#e2e8f0',
    weaponId: 'whip_silver_vesper',
    weaponName: 'Chicote Farpado "Véspera de Prata"',
    weaponCategoryLabel: 'Chicote de Corrente de Longo Alcance',
    signatureSkillId: 'alchemical_dagger_volley',
    signatureSkillName: 'Saraivada de Adagas Alquímicas',
    signatureSkillUmbraCost: 11,
    signatureSkillDescription:
      'Arremessa três adagas de prata consagrada em alta velocidade que perfuram criaturas sombrias à distância.',
    combatStyleSummary:
      'Altíssima agilidade, salto mais elevado, ataques de chicote com alcance estendido e armadilhas de prata.',
    connectionToLyra:
      'Irmã mais nova de Lyra Astrea. Enquanto Lyra estudava os astros na corte, Sylvara caçava as feras que surgiam nas fronteiras da Floresta dos Corvos.',
    biography:
      'Mestra rastreadora da Irmandade de Corvália. Quando aldeias inteiras desapareceram na noite do Eclipse, Sylvara seguiu o rastro das carruagens sombrias até descobrir que sua própria irmã Lyra havia sido capturada como peça central do ritual.',
    introDialogue: {
      beforeEclipse:
        'Sylvara: "As feras da floresta fugiram dias antes de o sol escurecer. Elas sabiam que o castelo estava prestes a devorar os vivos."',
      abductionMoment:
        'Lyra: "Sylvara! Fuja para as árvores! Eles não querem apenas o trono — eles precisam da nossa linhagem para manter o portal aberto!"',
      forestArrival:
        'Sylvara: "Corvos de olhos carmesins e lobos marcados por runas... Essas árvores eram meu território de caça. Agora serão o túmulo deles."',
      gateVow:
        'Sylvara: "Resista mais um pouco, irmã. Nenhuma muralha de pedra vai deter minha corrente de prata."',
    },
    baseHp: 112,
    baseUmbra: 75,
    moveSpeed: 256,
    jumpVelocity: -475,
    attackRangePx: 86,
    attackCooldownMs: 280,
    isRangedPrimary: false,
    startingAttributes: {
      vitality: 11,
      strength: 13,
      arcane: 12,
      agility: 18,
      endurance: 11,
    },
    exclusivePathHint:
      'Seu salto elevado e gancho de corrente alcançam os galhos altos da Floresta dos Corvos e parapeitos secretos.',
  },

  vaelen_abyssal_sorcerer: {
    id: 'vaelen_abyssal_sorcerer',
    name: 'Vaelen Thorne',
    title: 'O Feiticeiro do Véu Abissal',
    archetype: 'Arcanista Sombrio · Projéteis Umbrais e Invocação Abissal',
    portraitSrc: '/src/assets/images/hero_vaelen_hd_portrait_1795830595403.jpg',
    primaryColorHex: '#6d28d9',
    accentColorHex: '#38bdf8',
    weaponId: 'catalyst_abyssal_grimoire',
    weaponName: 'Cristal e Tomo do Véu Abissal',
    weaponCategoryLabel: 'Catalisador Arcano (Disparos de Energia)',
    signatureSkillId: 'abyssal_soul_spear',
    signatureSkillName: 'Lança Abissal do Julgamento',
    signatureSkillUmbraCost: 16,
    signatureSkillDescription:
      'Conjura uma lança colossal de fogo violeta e sombra que atravessa múltiplos inimigos e explode em chamas arcanas.',
    combatStyleSummary:
      'Combate à distância com orbes arcanos contínuos, amplo reservatório de Umbra com regeneração natural e magias devastadoras.',
    connectionToLyra:
      'Antigo mentor e parceiro de pesquisa de Lyra Astrea na Biblioteca Proibida. Vaelen decifrou o códice que inadvertidamente revelou a linhagem de Lyra aos sacerdotes do Eclipse.',
    biography:
      'Erudito exilado do Colégio Astral de Valtherion. Consumido pela culpa por não ter previsto a traição da Catedral do Eclipse, Vaelen dominou a própria magia das sombras para destruir o ritual por dentro e libertar Lyra.',
    introDialogue: {
      beforeEclipse:
        'Vaelen: "Lyra e eu traduzimos o último selo na Biblioteca Proibida... Nunca imaginamos que o Alto Prelado já aguardava aquela noite."',
      abductionMoment:
        'Lyra: "Vaelen! Queime os tomos do observatório! Não permita que completem a conjunção na Torre do Eclipse!"',
      forestArrival:
        'Vaelen: "O véu entre os mundos está tão fino que a própria Floresta dos Corvos respira magia proibida. Posso usar essa energia contra eles."',
      gateVow:
        'Vaelen: "Minha sede de conhecimento ajudou a abrir esta fenda, Lyra. Meu fogo abissal irá fechá-la e salvar sua vida."',
    },
    baseHp: 104,
    baseUmbra: 120,
    moveSpeed: 218,
    jumpVelocity: -455,
    attackRangePx: 260,
    attackCooldownMs: 320,
    isRangedPrimary: true,
    startingAttributes: {
      vitality: 10,
      strength: 9,
      arcane: 19,
      agility: 14,
      endurance: 10,
    },
    exclusivePathHint:
      'Seus feitiços dissipam barreiras rúnicas na Biblioteca Proibida e nos altares da Floresta dos Corvos.',
  },
};

export const PLAYABLE_CHARACTER_LIST: PlayableCharacterDefinition[] = [
  CHARACTER_ROSTER.kaelen_shadow_warden,
  CHARACTER_ROSTER.sylvara_blood_huntress,
  CHARACTER_ROSTER.vaelen_abyssal_sorcerer,
];

export type CharacterDefinition = PlayableCharacterDefinition;
export const CHARACTER_LIST = PLAYABLE_CHARACTER_LIST;

export function getCharacterDefinition(characterId?: string): PlayableCharacterDefinition {
  if (characterId && characterId in CHARACTER_ROSTER) {
    return CHARACTER_ROSTER[characterId as PlayableCharacterId];
  }
  return CHARACTER_ROSTER.kaelen_shadow_warden;
}

