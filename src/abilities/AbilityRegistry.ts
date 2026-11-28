/**
 * @module Abilities/AbilityRegistry
 * Metroidvania traversal, combat, and character signature arcane abilities registry.
 */

export interface AbilityDefinition {
  id: string;
  name: string;
  umbracost: number;
  cooldownMs: number;
  description: string;
  unlockedByDefault: boolean;
}

export const ABILITY_REGISTRY: Record<string, AbilityDefinition> = {
  shadow_dash: {
    id: 'shadow_dash',
    name: 'Passo do Véu Sombrio',
    umbracost: 0,
    cooldownMs: 560,
    description: 'Esquiva rápida envolta em névoa umbral que concede quadros de invulnerabilidade contra ataques.',
    unlockedByDefault: true,
  },
  crimson_cleave: {
    id: 'crimson_cleave',
    name: 'Técnica de Arma Juramentada',
    umbracost: 0,
    cooldownMs: 280,
    description: 'Domínio da arma principal do protagonista no solo e em pleno ar.',
    unlockedByDefault: true,
  },
  crimson_eclipse_wave: {
    id: 'crimson_eclipse_wave',
    name: 'Onda Carmesim do Eclipse (Kaelen)',
    umbracost: 14,
    cooldownMs: 950,
    description: 'Dispara uma lâmina crescente de energia sanguínea que corta múltiplos inimigos à frente.',
    unlockedByDefault: true,
  },
  alchemical_dagger_volley: {
    id: 'alchemical_dagger_volley',
    name: 'Saraivada de Adagas Alquímicas (Sylvara)',
    umbracost: 11,
    cooldownMs: 750,
    description: 'Arremessa adagas de prata consagrada em alta velocidade à distância.',
    unlockedByDefault: false,
  },
  abyssal_soul_spear: {
    id: 'abyssal_soul_spear',
    name: 'Lança Abissal do Julgamento (Vaelen)',
    umbracost: 16,
    cooldownMs: 1050,
    description: 'Conjura uma lança perfurante de fogo violeta que atravessa inimigos e explode em energia arcana.',
    unlockedByDefault: false,
  },
  monarch_wings: {
    id: 'monarch_wings',
    name: 'Asas do Crepúsculo (Salto Duplo)',
    umbracost: 0,
    cooldownMs: 0,
    description: 'Relíquia ancestral que permite impulsionar-se no ar uma segunda vez para alcançar galerias secretas.',
    unlockedByDefault: false,
  },
};

export const INITIAL_UNLOCKED_ABILITIES: string[] = [
  'shadow_dash',
  'crimson_cleave',
  'crimson_eclipse_wave',
];
