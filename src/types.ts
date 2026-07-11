export interface StatDetail {
  base: number;
  bonus: number;
  override: number;
  total: number;
}

export interface CharacterClasses {
  className: string;
  level: number;
  subclass?: string;
}

export interface CharacterData {
  name: string;
  avatarUrl?: string;
  race: string;
  classes: CharacterClasses[];
  level: number;
  hp: {
    max: number;
    current: number;
    temp: number;
  };
  stats: {
    strength: StatDetail;
    dexterity: StatDetail;
    constitution: StatDetail;
    intelligence: StatDetail;
    wisdom: StatDetail;
    charisma: StatDetail;
  };
  inventory: Array<{
    name: string;
    description: string;
    quantity: number;
    equipped: boolean;
    type?: string;
    rarity?: string;
  }>;
  spells: Array<{
    name: string;
    level: number;
    school?: string;
    description: string;
    range?: string;
    castingTime?: string;
    components?: string[];
  }>;
  sourceType: "auto" | "pasted_json" | "ai_parsed";
  importedAt: string;
}
