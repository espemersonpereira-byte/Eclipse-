/**
 * @module Inventory/InventorySystem
 * Modular architecture for weapons, gothic relics, armor equipment, and consumable items.
 * Supports real-time in-match weapon swapping and Blood (HP) / Power (Umbra) potions.
 */

export type ItemCategory = 'weapon' | 'armor' | 'accessory' | 'consumable' | 'key_item';
export type ItemRarity = 'comum' | 'raro' | 'ancestral' | 'eclipse';
export type WeaponAttackStyle = 'sword' | 'whip' | 'scythe' | 'daggers' | 'arcane';

export interface InventoryItemDefinition {
  id: string;
  name: string;
  category: ItemCategory;
  rarity: ItemRarity;
  description: string;
  weaponStyle?: WeaponAttackStyle;
  attackBonus?: number;
  defenseBonus?: number;
  healAmount?: number;
  umbraRestoreAmount?: number;
  stackable: boolean;
}

export interface InventoryEntry {
  itemId: string;
  quantity: number;
  acquiredAt: string;
}

export interface EquippedLoadout {
  primaryWeaponId: string;
  armorId: string;
  accessoryId: string | null;
}

export interface InventoryState {
  goldCinders: number; // Currency: Brasas de Ouro
  equipped: EquippedLoadout;
  items: InventoryEntry[];
}

export const ITEM_CATALOG: Record<string, InventoryItemDefinition> = {
  blade_valtherion_oath: {
    id: 'blade_valtherion_oath',
    name: 'Espada do Juramento Cinzento',
    category: 'weapon',
    rarity: 'raro',
    weaponStyle: 'sword',
    description: 'Espada longa forjada em aço temperado com cinzas do Primeiro Eclipse. Desfere cortes crescentes equilibrados.',
    attackBonus: 19,
    stackable: false,
  },
  whip_silver_vesper: {
    id: 'whip_silver_vesper',
    name: 'Chicote Véspera de Prata',
    category: 'weapon',
    rarity: 'raro',
    weaponStyle: 'whip',
    description: 'Corrente articulada de prata consagrada que açoita monstros a longa distância com ponta farpada.',
    attackBonus: 21,
    stackable: false,
  },
  catalyst_abyssal_grimoire: {
    id: 'catalyst_abyssal_grimoire',
    name: 'Tomo & Orbe do Véu Abissal',
    category: 'weapon',
    rarity: 'ancestral',
    weaponStyle: 'arcane',
    description: 'Catalisador arcano que dispara esferas de energia umbral a longa distância a cada ataque.',
    attackBonus: 22,
    stackable: false,
  },
  daggers_carmilla_fang: {
    id: 'daggers_carmilla_fang',
    name: 'Adagas Gêmeas de Carmilla',
    category: 'weapon',
    rarity: 'raro',
    weaponStyle: 'daggers',
    description: 'Par de lâminas vampíricas ultrarrápidas encontradas na Floresta dos Corvos. Corta de perto e arremessa uma lâmina de prata.',
    attackBonus: 23,
    stackable: false,
  },
  scythe_blood_moon: {
    id: 'scythe_blood_moon',
    name: 'Foice da Lua Sangrenta',
    category: 'weapon',
    rarity: 'ancestral',
    weaponStyle: 'scythe',
    description: 'Foice cerimonial de longo alcance encontrada nos Portões de Valtherion. Executa um arco ceifador carmesim devastador.',
    attackBonus: 27,
    stackable: false,
  },
  greatsword_crimson_vesper: {
    id: 'greatsword_crimson_vesper',
    name: 'Montante da Véspera Carmesim',
    category: 'weapon',
    rarity: 'eclipse',
    weaponStyle: 'sword',
    description: 'Espadão real dos inquisidores da Nave Sombria de Valtherion. Canaliza ondas sanguíneas de altíssimo dano.',
    attackBonus: 33,
    stackable: false,
  },
  armor_obsidian_mantle: {
    id: 'armor_obsidian_mantle',
    name: 'Manto de Placas de Obsidiana',
    category: 'armor',
    rarity: 'raro',
    description: 'Couraça articulada com fios de prata escurecida, usada pelos guardiões noturnos de Valtherion.',
    defenseBonus: 9,
    stackable: false,
  },
  armor_raven_stalker_coat: {
    id: 'armor_raven_stalker_coat',
    name: 'Sobretudo de Couro de Corvália',
    category: 'armor',
    rarity: 'raro',
    description: 'Traje reforçado com ombreiras de prata lunar para caçadores de criaturas.',
    defenseBonus: 8,
    stackable: false,
  },
  armor_astral_vestments: {
    id: 'armor_astral_vestments',
    name: 'Vestes Bordadas do Círculo Astral',
    category: 'armor',
    rarity: 'raro',
    description: 'Manto cerimonial tecido com runas douradas que protegem contra maldições.',
    defenseBonus: 7,
    stackable: false,
  },
  ring_hollow_moon: {
    id: 'ring_hollow_moon',
    name: 'Anel da Lua Vazia',
    category: 'accessory',
    rarity: 'ancestral',
    description: 'Relíquia gravada com runas lunares que reduz o desgaste ao realizar a Esquiva Sombria.',
    defenseBonus: 3,
    stackable: false,
  },
  amulet_lyra_starlight: {
    id: 'amulet_lyra_starlight',
    name: 'Medalhão Astral de Lyra',
    category: 'accessory',
    rarity: 'eclipse',
    description: 'Pingente deixado por Lyra Astrea na capela em ruínas da Floresta dos Corvos. Concede +5 Ataque e +4 Defesa.',
    attackBonus: 5,
    defenseBonus: 4,
    stackable: false,
  },
  elixir_sanguine_draught: {
    id: 'elixir_sanguine_draught',
    name: 'Poção de Sangue Lunar',
    category: 'consumable',
    rarity: 'comum',
    description: 'Frasco alquímico carmesim. Única forma de restaurar o Sangue (Vida): recupera imediatamente +55 de Sangue.',
    healAmount: 55,
    stackable: true,
  },
  elixir_umbral_nectar: {
    id: 'elixir_umbral_nectar',
    name: 'Poção de Poder Umbral',
    category: 'consumable',
    rarity: 'comum',
    description: 'Néctar arcano violeta. Única forma de restaurar o Poder (Magia): recupera imediatamente +45 de Magia.',
    umbraRestoreAmount: 45,
    stackable: true,
  },
  elixir_eclipse_sovereign: {
    id: 'elixir_eclipse_sovereign',
    name: 'Elixir Real do Eclipse',
    category: 'consumable',
    rarity: 'ancestral',
    description: 'Relíquia alquímica rara que restaura simultaneamente +90 de Sangue (Vida) e +60 de Poder (Magia).',
    healAmount: 90,
    umbraRestoreAmount: 60,
    stackable: true,
  },
  key_valtherion_gate_crest: {
    id: 'key_valtherion_gate_crest',
    name: 'Brasão do Cavaleiro Sem Rosto',
    category: 'key_item',
    rarity: 'ancestral',
    description: 'Selo tomado do Comandante Vargos nos Portões de Valtherion. Destranca a entrada monumental do Castelo.',
    stackable: false,
  },
  key_sanctum_iron_seal: {
    id: 'key_sanctum_iron_seal',
    name: 'Selo de Ferro do Claustro',
    category: 'key_item',
    rarity: 'ancestral',
    description: 'Insígnia pesada que destranca os portões internos da Ala Leste de Valtherion.',
    stackable: false,
  },
};

export const INITIAL_INVENTORY_STATE: InventoryState = {
  goldCinders: 50,
  equipped: {
    primaryWeaponId: 'blade_valtherion_oath',
    armorId: 'armor_obsidian_mantle',
    accessoryId: 'ring_hollow_moon',
  },
  items: [
    { itemId: 'blade_valtherion_oath', quantity: 1, acquiredAt: new Date(0).toISOString() },
    { itemId: 'armor_obsidian_mantle', quantity: 1, acquiredAt: new Date(0).toISOString() },
    { itemId: 'ring_hollow_moon', quantity: 1, acquiredAt: new Date(0).toISOString() },
    { itemId: 'elixir_sanguine_draught', quantity: 3, acquiredAt: new Date(0).toISOString() },
    { itemId: 'elixir_umbral_nectar', quantity: 3, acquiredAt: new Date(0).toISOString() },
  ],
};

export class InventorySystem {
  public static getEquippedWeaponPower(state: InventoryState): number {
    const weapon = ITEM_CATALOG[state.equipped.primaryWeaponId];
    const acc = state.equipped.accessoryId ? ITEM_CATALOG[state.equipped.accessoryId] : undefined;
    return (weapon?.attackBonus ?? 15) + (acc?.attackBonus ?? 0);
  }

  public static getEquippedWeaponStyle(state: InventoryState): WeaponAttackStyle {
    const weapon = ITEM_CATALOG[state.equipped.primaryWeaponId];
    return weapon?.weaponStyle ?? 'sword';
  }

  public static getEquippedDefense(state: InventoryState): number {
    const armor = ITEM_CATALOG[state.equipped.armorId]?.defenseBonus ?? 5;
    const acc = state.equipped.accessoryId
      ? ITEM_CATALOG[state.equipped.accessoryId]?.defenseBonus ?? 0
      : 0;
    return armor + acc;
  }

  public static hasItem(state: InventoryState, itemId: string): boolean {
    return state.items.some((entry) => entry.itemId === itemId && entry.quantity > 0);
  }

  public static getItemQuantity(state: InventoryState, itemId: string): number {
    return state.items.find((entry) => entry.itemId === itemId)?.quantity ?? 0;
  }

  public static addItem(state: InventoryState, itemId: string, quantity = 1): InventoryState {
    const def = ITEM_CATALOG[itemId];
    if (!def) return state;

    const items = state.items.map((entry) => ({ ...entry }));
    const existing = items.find((e) => e.itemId === itemId);

    if (existing && def.stackable) {
      existing.quantity += quantity;
    } else if (!existing) {
      items.push({
        itemId,
        quantity,
        acquiredAt: new Date().toISOString(),
      });
    }

    return {
      ...state,
      items,
    };
  }

  public static getItemDefinition(itemId: string): InventoryItemDefinition | undefined {
    return ITEM_CATALOG[itemId];
  }

  public static consumeItem(state: InventoryState, itemId: string): boolean {
    const existing = state.items.find((e) => e.itemId === itemId && e.quantity > 0);
    if (!existing) return false;
    existing.quantity -= 1;
    state.items = state.items.filter((e) => e.quantity > 0);
    return true;
  }
}
