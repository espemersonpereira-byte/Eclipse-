/**
 * @module Progression/ProgressionSystem
 * Manages character experience, levels, core attributes, and derived combat stats.
 */

export interface CharacterAttributes {
  vitality: number;    // Increases max HP
  strength: number;    // Increases melee physical damage
  arcane: number;      // Increases shadow/umbral ability power
  agility: number;     // Increases critical chance & dodge recovery
  endurance: number;   // Increases defense & stamina recovery
}

export interface ProgressionState {
  characterId: string;
  characterName: string;
  characterTitle: string;
  level: number;
  experience: number;
  experienceToNextLevel: number;
  maxHp: number;
  currentHp: number;
  maxUmbra: number;
  currentUmbra: number;
  attributes: CharacterAttributes;
  unspentAttributePoints: number;
}

export const INITIAL_PROGRESSION_STATE: ProgressionState = {
  characterId: 'kaelen_shadow_warden',
  characterName: 'Kaelen Vane',
  characterTitle: 'Guardião do Eclipse',
  level: 1,
  experience: 0,
  experienceToNextLevel: 120,
  maxHp: 120,
  currentHp: 120,
  maxUmbra: 60,
  currentUmbra: 60,
  attributes: {
    vitality: 12,
    strength: 14,
    arcane: 10,
    agility: 13,
    endurance: 11,
  },
  unspentAttributePoints: 0,
};

export class ProgressionSystem {
  public static calculateExperienceRequired(level: number): number {
    return Math.floor(120 * Math.pow(1.32, Math.max(0, level - 1)));
  }

  public static calculateDerivedMaxHp(level: number, attributes: CharacterAttributes): number {
    return 80 + level * 10 + attributes.vitality * 3;
  }

  public static calculateMeleeBaseDamage(level: number, attributes: CharacterAttributes, weaponPower: number): number {
    return Math.floor(weaponPower + attributes.strength * 1.45 + level * 2);
  }

  public static calculateDefenseMitigation(attributes: CharacterAttributes, armorDefense: number): number {
    return Math.floor(armorDefense + attributes.endurance * 0.65);
  }

  public static grantExperience(state: ProgressionState, amount: number): {
    updated: ProgressionState;
    leveledUp: boolean;
    levelsGained: number;
  } {
    const next: ProgressionState = {
      ...state,
      attributes: { ...state.attributes },
      experience: state.experience + amount,
    };

    let levelsGained = 0;
    while (next.experience >= next.experienceToNextLevel) {
      next.experience -= next.experienceToNextLevel;
      next.level += 1;
      levelsGained += 1;
      next.attributes.vitality += 1;
      next.attributes.strength += 1;
      next.attributes.agility += 1;
      next.attributes.endurance += 1;
      next.unspentAttributePoints += 2;
      next.experienceToNextLevel = this.calculateExperienceRequired(next.level);
      next.maxHp = this.calculateDerivedMaxHp(next.level, next.attributes);
      next.currentHp = next.maxHp;
      next.maxUmbra += 5;
      next.currentUmbra = next.maxUmbra;
    }

    return {
      updated: next,
      leveledUp: levelsGained > 0,
      levelsGained,
    };
  }
}
