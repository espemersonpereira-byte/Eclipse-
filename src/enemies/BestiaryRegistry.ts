/**
 * @module Enemies/BestiaryRegistry
 * Complete Bestiary catalog and BestiarySystem of ECLIPSE — O Reino das Sombras across the 50 Stages & 5 Acts.
 */

export interface BestiaryEntryDefinition {
  id: string;
  name: string;
  title: string;
  categoryLabel: string;
  habitat: string;
  regionName: string;
  threatTier: 'Comum' | 'Vanguarda' | 'Chefe de Ato' | 'Soberano do Eclipse';
  baseHp: number;
  baseDamage: number;
  xpReward: number;
  goldReward: number;
  summaryLore: string;
  loreSummary: string;
  combatTactics: string;
  isBoss?: boolean;
}

export interface ResolvedBestiaryEntry {
  definition: BestiaryEntryDefinition;
  slainCount: number;
  isDiscovered: boolean;
}

export const BESTIARY_CATALOG: BestiaryEntryDefinition[] = [
  {
    id: 'vampire_bat_cave',
    name: 'Morcego Vampírico',
    title: 'Predador Alado da Lua Sangrenta',
    categoryLabel: 'Criatura Noturna',
    habitat: 'Floresta dos Corvos, Pântano & Criptas',
    regionName: 'Floresta dos Corvos, Pântanos & Criptas',
    threatTier: 'Comum',
    baseHp: 42,
    baseDamage: 12,
    xpReward: 28,
    goldReward: 8,
    summaryLore:
      'Criaturas noturnas mutadas pela radiação rubra do Sol Negro. Aninham-se nas árvores secas e arcos góticos, mergulhando em bando contra viajantes.',
    loreSummary:
      'Criaturas noturnas mutadas pela radiação rubra do Sol Negro. Aninham-se nas árvores secas e arcos góticos, mergulhando em bando contra viajantes.',
    combatTactics:
      'Use o Salto Duplo com golpe aéreo ou o Chicote Véspera de Prata para abatê-los antes que concluam o rasante.',
  },
  {
    id: 'cursed_wolf_forest',
    name: 'Lobo Amaldiçoado da Névoa',
    title: 'Fera da Alcateia de Corvália',
    categoryLabel: 'Besta Corrompida',
    habitat: 'Floresta dos Corvos & Picos Gélidos',
    regionName: 'Floresta dos Corvos & Picos Gélidos',
    threatTier: 'Comum',
    baseHp: 64,
    baseDamage: 16,
    xpReward: 40,
    goldReward: 14,
    summaryLore:
      'Antigos lobos cinzentos das matas reais cujos corpos foram distorcidos pela névoa do Eclipse. Seus olhos brilham como brasas famintas.',
    loreSummary:
      'Antigos lobos cinzentos das matas reais cujos corpos foram distorcidos pela névoa do Eclipse. Seus olhos brilham como brasas famintas.',
    combatTactics:
      'Eles avançam em alta velocidade quando avistam a presa. Utilize a Esquiva Umbral para atravessar sua investida e contra-ataque pelas costas.',
  },
  {
    id: 'enemy_crypt_skeleton',
    name: 'Esqueleto Guerreiro das Criptas',
    title: 'Soldado Reanimado do Ossuário Real',
    categoryLabel: 'Morto-Vivo Necromântico',
    habitat: 'Aldeia de Corvália, Pântano & Catacumbas',
    regionName: 'Aldeia em Ruínas, Pântano & Catacumbas',
    threatTier: 'Comum',
    baseHp: 85,
    baseDamage: 18,
    xpReward: 52,
    goldReward: 18,
    summaryLore:
      'Restos mortais de antigos soldados de Valtherion erguidos por necromancia umbral. Empunham cimitarras enferrujadas e escudos de bronze.',
    loreSummary:
      'Restos mortais de antigos soldados de Valtherion erguidos por necromancia umbral. Empunham cimitarras enferrujadas e escudos de bronze.',
    combatTactics:
      'Quando se aproximam, executam um salto com estocada rápida. Ataque à distância ou golpeie logo após o pouso.',
  },
  {
    id: 'enemy_mist_wraith',
    name: 'Espectro Ceifador da Névoa',
    title: 'Aparição Etérea dos Pântanos e Criptas',
    categoryLabel: 'Entidade Espectral',
    habitat: 'Pântano das Cinzas, Catacumbas & Jardins',
    regionName: 'Pântano das Cinzas, Catacumbas & Jardins',
    threatTier: 'Vanguarda',
    baseHp: 95,
    baseDamage: 22,
    xpReward: 68,
    goldReward: 24,
    summaryLore:
      'Almas ceifadas durante a noite do Eclipse que flutuam sobre o solo empunhando foices espectrais banhadas em luz astral fria.',
    loreSummary:
      'Almas ceifadas durante a noite do Eclipse que flutuam sobre o solo empunhando foices espectrais banhadas em luz astral fria.',
    combatTactics:
      'Flutuam ignorando obstáculos do solo. Use ataques aéreos com Salto Duplo ou magias para dissipar sua forma ectoplásmica.',
  },
  {
    id: 'shadow_sentinel_guard',
    name: 'Sentinela Umbral',
    title: 'Guardião de Ferro Possuído',
    categoryLabel: 'Armadura Possuída',
    habitat: 'Portões de Valtherion & Cidadela Interna',
    regionName: 'Portões de Valtherion & Cidadela Interna',
    threatTier: 'Vanguarda',
    baseHp: 95,
    baseDamage: 18,
    xpReward: 50,
    goldReward: 18,
    summaryLore:
      'Armaduras cerimoniais da antiga Guarda Real de Valtherion animadas pelo éter do Eclipse. Patrulham incansavelmente pontes e galerias.',
    loreSummary:
      'Armaduras cerimoniais da antiga Guarda Real de Valtherion animadas pelo éter do Eclipse. Patrulham incansavelmente pontes e galerias.',
    combatTactics:
      'Observe o brilho dourado antes da estocada de alabarda. Esquive no momento da preparação para punir sua retaguarda.',
  },
  {
    id: 'enemy_obsidian_gargoyle',
    name: 'Gárgula de Obsidiana',
    title: 'Construto Alado das Torres e Picos',
    categoryLabel: 'Construto Alado',
    habitat: 'Desfiladeiro, Catacumbas, Picos & Pináculo',
    regionName: 'Catacumbas, Picos Gélidos & Pináculo',
    threatTier: 'Vanguarda',
    baseHp: 130,
    baseDamage: 26,
    xpReward: 85,
    goldReward: 30,
    summaryLore:
      'Esculturas de pedra vulcânica negra esculpidas nos pináculos de Valtherion que ganharam vida sob o Sol Negro.',
    loreSummary:
      'Esculturas de pedra vulcânica negra esculpidas nos pináculos de Valtherion que ganharam vida sob o Sol Negro.',
    combatTactics:
      'Alternam voo pesado com mergulhos velozes. A Montante Carmesim e a Foice da Lua Sangrenta quebram sua carapaça com facilidade.',
  },
  {
    id: 'enemy_crimson_warlock',
    name: 'Bruxo Carmesim do Eclipse',
    title: 'Acólito do Círculo do Sol Negro',
    categoryLabel: 'Cultista Arcano',
    habitat: 'Capelas, Jardins de Sangue & Catedral',
    regionName: 'Jardins de Sangue, Catedral & Torre do Eclipse',
    threatTier: 'Vanguarda',
    baseHp: 115,
    baseDamage: 25,
    xpReward: 80,
    goldReward: 28,
    summaryLore:
      'Sacerdotes mascarados que conduziram o ritual proibido do Eclipse. Canalizam explosões de fogo astral através de seus cajados.',
    loreSummary:
      'Sacerdotes mascarados que conduziram o ritual proibido do Eclipse. Canalizam explosões de fogo astral através de seus cajados.',
    combatTactics:
      'Aproxime-se rapidamente com a Esquiva Umbral para interromper suas conjurações antes que disparem orbes de energia.',
  },
  {
    id: 'boss_stage_10_fenrir_umbra',
    name: 'Fenrir-Umbra, o Alfa da Lua Sangrenta',
    title: 'Chefão da Fase 10 (Ato I · Floresta dos Corvos)',
    categoryLabel: 'Chefão da Fase 10',
    habitat: 'Fase 10 · Covil da Lua Sangrenta',
    regionName: 'Fase 10 · Santuário Profanado da Floresta',
    threatTier: 'Chefe de Ato',
    baseHp: 320,
    baseDamage: 28,
    xpReward: 420,
    goldReward: 180,
    summaryLore:
      'A fera colossal que governa a Floresta dos Corvos e a Aldeia de Corvália. Alimentou-se do sangue dos antigos guardiões da estrada real.',
    loreSummary:
      'A fera colossal que governa a Floresta dos Corvos e a Aldeia de Corvália. Alimentou-se do sangue dos antigos guardiões da estrada real.',
    combatTactics:
      'Salte com o Salto Duplo sobre suas ondas de choque rubras e utilize Poções de Poder para desferir magias contínuas.',
    isBoss: true,
  },
  {
    id: 'miniboss_vargos_faceless_knight',
    name: 'Comandante Vargos, o Cavaleiro Sem Rosto',
    title: 'Chefão da Fase 20 (Ato II · Portões de Valtherion)',
    categoryLabel: 'Chefão da Fase 20',
    habitat: 'Fase 20 · Portões Monumentais de Valtherion',
    regionName: 'Fase 20 · Bastião Principal dos Portões de Valtherion',
    threatTier: 'Chefe de Ato',
    baseHp: 460,
    baseDamage: 34,
    xpReward: 650,
    goldReward: 260,
    summaryLore:
      'Outrora o mais leal capitão das muralhas externas de Valtherion. Entregou seu rosto e sua alma ao Eclipse para selar a ponte monumental.',
    loreSummary:
      'Outrora o mais leal capitão das muralhas externas de Valtherion. Entregou seu rosto e sua alma ao Eclipse para selar a ponte monumental.',
    combatTactics:
      'Seu golpe de alabarda lança uma onda de choque terrestre. Salte sobre a onda ou atravesse Vargos com a Esquiva Umbral.',
    isBoss: true,
  },
  {
    id: 'boss_stage_30_malakor',
    name: 'Malakor, o Arauto das Cinzas e do Ossuário',
    title: 'Chefão da Fase 30 (Ato III · Catacumbas Subterrâneas)',
    categoryLabel: 'Chefão da Fase 30',
    habitat: 'Fase 30 · Trono Subterrâneo do Ossuário',
    regionName: 'Fase 30 · Trono Subterrâneo do Ossuário',
    threatTier: 'Chefe de Ato',
    baseHp: 620,
    baseDamage: 40,
    xpReward: 950,
    goldReward: 380,
    summaryLore:
      'Senhor supremo das Catacumbas Esquecidas e das Minas de Obsidiana, forjado a partir das cinzas e armaduras dos reis sepultados.',
    loreSummary:
      'Senhor supremo das Catacumbas Esquecidas e das Minas de Obsidiana, forjado a partir das cinzas e armaduras dos reis sepultados.',
    combatTactics:
      'Seus golpes liberam chamas esmeraldas necromânticas pelo piso. Mantenha o Salto Duplo ativo e ataque durante sua recuperação.',
    isBoss: true,
  },
  {
    id: 'boss_stage_40_seraphina',
    name: 'Seraphina do Véu Carmesim',
    title: 'Chefão da Fase 40 (Ato IV · Picos & Jardins de Sangue)',
    categoryLabel: 'Chefão da Fase 40',
    habitat: 'Fase 40 · Rosário do Véu Carmesim',
    regionName: 'Fase 40 · Rosário Suspenso da Lua Sangrenta',
    threatTier: 'Chefe de Ato',
    baseHp: 820,
    baseDamage: 48,
    xpReward: 1350,
    goldReward: 520,
    summaryLore:
      'Alta Sacerdotisa que cultivou os Jardins Suspensos de Espinhos Sangrentos nas encostas gélidas acima de Valtherion.',
    loreSummary:
      'Alta Sacerdotisa que cultivou os Jardins Suspensos de Espinhos Sangrentos nas encostas gélidas acima de Valtherion.',
    combatTactics:
      'Domina ataques de médio alcance com ondas carmesins rápidas. Equipe armas de alto dano como a Foice da Lua Sangrenta ou Montante Carmesim.',
    isBoss: true,
  },
  {
    id: 'boss_stage_50_vaelkor',
    name: 'Vaelkor, o Soberano do Sol Negro',
    title: 'Chefão Final da Fase 50 (Ato V · Pináculo do Eclipse)',
    categoryLabel: 'Chefão Final da Fase 50',
    habitat: 'Fase 50 · Altar Astral do Sol Negro',
    regionName: 'Fase 50 · Altar Astral do Sol Negro',
    threatTier: 'Soberano do Eclipse',
    baseHp: 1150,
    baseDamage: 58,
    xpReward: 2500,
    goldReward: 1000,
    summaryLore:
      'A entidade ancestral que abriu a fenda entre o mundo dos vivos e o Reino das Sombras e mantém Lyra Astrea aprisionada no Pináculo.',
    loreSummary:
      'A entidade ancestral que abriu a fenda entre o mundo dos vivos e o Reino das Sombras e mantém Lyra Astrea aprisionada no Pináculo.',
    combatTactics:
      'O desafio supremo de ECLIPSE. Use todas as suas poções na Mochila, alterne armas conforme a distância e domine o Salto Duplo e a Esquiva Umbral.',
    isBoss: true,
  },
];

export class BestiarySystem {
  public static resolveEntries(
    _totalSlain: number,
    defeatedBosses: string[] = [],
    slainById: Record<string, number> = {}
  ): ResolvedBestiaryEntry[] {
    return BESTIARY_CATALOG.map((definition) => {
      const directCount = slainById[definition.id] || 0;
      const bossSlain = definition.isBoss && defeatedBosses.includes(definition.id) ? 1 : 0;
      const slainCount = Math.max(directCount, bossSlain);
      return {
        definition,
        slainCount,
        isDiscovered: true,
      };
    });
  }
}
