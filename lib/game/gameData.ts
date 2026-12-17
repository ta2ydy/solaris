export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
export type EquipmentSlot = 'weapon' | 'armor' | 'helmet' | 'ring';

export interface RarityMeta {
  colorHex: number;
  textClass: string;
  borderClass: string;
  bgClass: string;
  glowCss: string;
  statMult: number;
  sellMult: number;
}

export const RARITY_CONFIG: Record<ItemRarity, RarityMeta> = {
  common: {
    colorHex: 0xe2e8f0,
    textClass: 'text-slate-200',
    borderClass: 'border-slate-400/50',
    bgClass: 'bg-slate-800/60',
    glowCss: 'shadow-[0_0_10px_rgba(226,232,240,0.2)]',
    statMult: 1.0,
    sellMult: 1.0,
  },
  uncommon: {
    colorHex: 0x22c55e,
    textClass: 'text-emerald-300',
    borderClass: 'border-emerald-400/60',
    bgClass: 'bg-emerald-950/45',
    glowCss: 'shadow-[0_0_12px_rgba(34,197,94,0.28)]',
    statMult: 1.25,
    sellMult: 1.6,
  },
  rare: {
    colorHex: 0x38bdf8,
    textClass: 'text-sky-300',
    borderClass: 'border-sky-400/70',
    bgClass: 'bg-sky-950/50',
    glowCss: 'shadow-[0_0_14px_rgba(56,189,248,0.35)]',
    statMult: 1.55,
    sellMult: 2.5,
  },
  epic: {
    colorHex: 0xa855f7,
    textClass: 'text-purple-300',
    borderClass: 'border-purple-400/75',
    bgClass: 'bg-purple-950/50',
    glowCss: 'shadow-[0_0_16px_rgba(168,85,247,0.42)]',
    statMult: 1.95,
    sellMult: 4.0,
  },
  legendary: {
    colorHex: 0xf59e0b,
    textClass: 'text-amber-300',
    borderClass: 'border-amber-400/85',
    bgClass: 'bg-amber-950/55',
    glowCss: 'shadow-[0_0_18px_rgba(245,158,11,0.5)]',
    statMult: 2.5,
    sellMult: 6.5,
  },
};

export interface ItemDefinition {
  id: string;
  nameKey: string;
  slot: EquipmentSlot;
  baseAttack: number;
  baseDefense: number;
  baseMaxHp: number;
  baseCrit: number; // percentage points, e.g. 4 = +4%
  baseSellGold: number;
  minRarity: ItemRarity;
}

export const ITEM_CATALOG: ItemDefinition[] = [
  // Weapons
  {
    id: 'ashwood_blade',
    nameKey: 'item_ashwood_blade',
    slot: 'weapon',
    baseAttack: 8,
    baseDefense: 0,
    baseMaxHp: 0,
    baseCrit: 2,
    baseSellGold: 18,
    minRarity: 'common',
  },
  {
    id: 'iron_sword',
    nameKey: 'item_iron_sword',
    slot: 'weapon',
    baseAttack: 14,
    baseDefense: 0,
    baseMaxHp: 0,
    baseCrit: 4,
    baseSellGold: 32,
    minRarity: 'common',
  },
  {
    id: 'jade_odachi',
    nameKey: 'item_jade_odachi',
    slot: 'weapon',
    baseAttack: 21,
    baseDefense: 2,
    baseMaxHp: 15,
    baseCrit: 7,
    baseSellGold: 55,
    minRarity: 'uncommon',
  },
  {
    id: 'dragon_slayer',
    nameKey: 'item_dragon_slayer',
    slot: 'weapon',
    baseAttack: 30,
    baseDefense: 4,
    baseMaxHp: 30,
    baseCrit: 11,
    baseSellGold: 95,
    minRarity: 'rare',
  },

  // Armors
  {
    id: 'ronin_garb',
    nameKey: 'item_ronin_garb',
    slot: 'armor',
    baseAttack: 0,
    baseDefense: 6,
    baseMaxHp: 35,
    baseCrit: 0,
    baseSellGold: 22,
    minRarity: 'common',
  },
  {
    id: 'lamellar_cuirass',
    nameKey: 'item_lamellar_cuirass',
    slot: 'armor',
    baseAttack: 2,
    baseDefense: 12,
    baseMaxHp: 65,
    baseCrit: 0,
    baseSellGold: 45,
    minRarity: 'uncommon',
  },
  {
    id: 'obsidian_plate',
    nameKey: 'item_obsidian_plate',
    slot: 'armor',
    baseAttack: 5,
    baseDefense: 19,
    baseMaxHp: 110,
    baseCrit: 2,
    baseSellGold: 85,
    minRarity: 'rare',
  },

  // Helmets
  {
    id: 'iron_jingasa',
    nameKey: 'item_iron_jingasa',
    slot: 'helmet',
    baseAttack: 1,
    baseDefense: 4,
    baseMaxHp: 20,
    baseCrit: 1,
    baseSellGold: 20,
    minRarity: 'common',
  },
  {
    id: 'horned_kabuto',
    nameKey: 'item_horned_kabuto',
    slot: 'helmet',
    baseAttack: 4,
    baseDefense: 8,
    baseMaxHp: 45,
    baseCrit: 4,
    baseSellGold: 48,
    minRarity: 'uncommon',
  },
  {
    id: 'oni_warhelm',
    nameKey: 'item_oni_warhelm',
    slot: 'helmet',
    baseAttack: 8,
    baseDefense: 13,
    baseMaxHp: 75,
    baseCrit: 7,
    baseSellGold: 80,
    minRarity: 'rare',
  },

  // Rings
  {
    id: 'copper_signet',
    nameKey: 'item_copper_signet',
    slot: 'ring',
    baseAttack: 4,
    baseDefense: 1,
    baseMaxHp: 15,
    baseCrit: 3,
    baseSellGold: 24,
    minRarity: 'common',
  },
  {
    id: 'spirit_jade_ring',
    nameKey: 'item_spirit_jade_ring',
    slot: 'ring',
    baseAttack: 8,
    baseDefense: 3,
    baseMaxHp: 35,
    baseCrit: 6,
    baseSellGold: 52,
    minRarity: 'uncommon',
  },
  {
    id: 'sovereign_band',
    nameKey: 'item_sovereign_band',
    slot: 'ring',
    baseAttack: 14,
    baseDefense: 5,
    baseMaxHp: 60,
    baseCrit: 10,
    baseSellGold: 92,
    minRarity: 'rare',
  },
];

export interface UpgradeTierRule {
  targetLevel: number;
  successRate: number; // 0..100
  goldCost: number;
  stoneCost: number;
  downgradeOnFail: boolean;
}

export const UPGRADE_TABLE: UpgradeTierRule[] = [
  { targetLevel: 1, successRate: 100, goldCost: 35, stoneCost: 1, downgradeOnFail: false },
  { targetLevel: 2, successRate: 92, goldCost: 60, stoneCost: 1, downgradeOnFail: false },
  { targetLevel: 3, successRate: 85, goldCost: 95, stoneCost: 2, downgradeOnFail: false },
  { targetLevel: 4, successRate: 75, goldCost: 140, stoneCost: 2, downgradeOnFail: true },
  { targetLevel: 5, successRate: 65, goldCost: 210, stoneCost: 3, downgradeOnFail: true },
  { targetLevel: 6, successRate: 55, goldCost: 310, stoneCost: 3, downgradeOnFail: true },
  { targetLevel: 7, successRate: 45, goldCost: 450, stoneCost: 4, downgradeOnFail: true },
  { targetLevel: 8, successRate: 32, goldCost: 660, stoneCost: 5, downgradeOnFail: true },
  { targetLevel: 9, successRate: 20, goldCost: 950, stoneCost: 6, downgradeOnFail: true },
];

export interface InventoryItem {
  uid: string;
  defId: string;
  nameKey: string;
  slot: EquipmentSlot;
  rarity: ItemRarity;
  plusLevel: number; // 0..9
}

export interface ComputedItemStats {
  attack: number;
  defense: number;
  maxHp: number;
  critChance: number;
  sellGold: number;
}

let itemUidSeq = 100;

export function getItemDefinition(defId: string): ItemDefinition {
  return ITEM_CATALOG.find((d) => d.id === defId) ?? ITEM_CATALOG[0];
}

export function createItemInstance(
  defId: string,
  rarity: ItemRarity,
  plusLevel = 0,
): InventoryItem {
  const def = getItemDefinition(defId);
  itemUidSeq += 1;
  return {
    uid: `itm_${itemUidSeq}_${Date.now().toString(36)}`,
    defId: def.id,
    nameKey: def.nameKey,
    slot: def.slot,
    rarity,
    plusLevel: Math.max(0, Math.min(9, plusLevel)),
  };
}

export function computeItemStats(item: InventoryItem): ComputedItemStats {
  const def = getItemDefinition(item.defId);
  const rMeta = RARITY_CONFIG[item.rarity];
  // Metin2-inspired exponential +0..+9 scaling with notable spikes at +7/+8/+9
  const tierBonus =
    1 +
    item.plusLevel * 0.16 +
    (item.plusLevel >= 7 ? (item.plusLevel - 6) * 0.18 : 0);

  const mult = rMeta.statMult * tierBonus;

  return {
    attack: Math.round(def.baseAttack * mult),
    defense: Math.round(def.baseDefense * mult),
    maxHp: Math.round(def.baseMaxHp * mult),
    critChance: Math.round(def.baseCrit * (1 + item.plusLevel * 0.1) * (rMeta.statMult * 0.7 + 0.3)),
    sellGold: Math.round(def.baseSellGold * rMeta.sellMult * (1 + item.plusLevel * 0.35)),
  };
}

const RARITY_ORDER: ItemRarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

export function rollEquipmentDrop(source: 'wolf' | 'oni' | 'stone'): InventoryItem {
  const roll = Math.random();
  let rarity: ItemRarity = 'common';

  if (source === 'stone') {
    if (roll > 0.8) rarity = 'legendary';
    else if (roll > 0.42) rarity = 'epic';
    else rarity = 'rare';
  } else if (source === 'oni') {
    if (roll > 0.93) rarity = 'legendary';
    else if (roll > 0.74) rarity = 'epic';
    else if (roll > 0.4) rarity = 'rare';
    else rarity = 'uncommon';
  } else {
    if (roll > 0.92) rarity = 'epic';
    else if (roll > 0.68) rarity = 'rare';
    else if (roll > 0.32) rarity = 'uncommon';
    else rarity = 'common';
  }

  const rarityIdx = RARITY_ORDER.indexOf(rarity);
  const eligible = ITEM_CATALOG.filter(
    (d) => RARITY_ORDER.indexOf(d.minRarity) <= rarityIdx,
  );
  const picked = eligible[Math.floor(Math.random() * eligible.length)] ?? ITEM_CATALOG[1];
  const initialPlus = source === 'stone' && Math.random() > 0.5 ? 2 : Math.random() > 0.78 ? 1 : 0;

  return createItemInstance(picked.id, rarity, initialPlus);
}
