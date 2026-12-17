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

export function rollEquipmentDrop(source: 'wolf' | 'oni' | 'stone' | 'boss'): InventoryItem {
  const roll = Math.random();
  let rarity: ItemRarity = 'common';

  if (source === 'boss') {
    if (roll > 0.55) rarity = 'legendary';
    else if (roll > 0.15) rarity = 'epic';
    else rarity = 'rare';
  } else if (source === 'stone') {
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
  const initialPlus =
    source === 'boss'
      ? Math.random() > 0.45
        ? 3
        : 2
      : source === 'stone' && Math.random() > 0.5
        ? 2
        : Math.random() > 0.78
          ? 1
          : 0;

  return createItemInstance(picked.id, rarity, initialPlus);
}

// ============================================================================
// Metin2-Inspired Fair Convenience Boosters, Cosmetic Auras & Persistence Hooks
// ============================================================================

export type UpgradeBoosterId = 'blessing_scroll' | 'blacksmith_manual';
export type CosmeticAuraId = 'tier_auto' | 'crimson_aura' | 'azure_aura' | 'sovereign_gold';

export interface FutureMonetizationHook {
  channel: 'gameplay_or_rewarded_ad' | 'gameplay_or_shop';
  hookSku: string;
}

export interface UpgradeBoosterDef {
  id: UpgradeBoosterId;
  nameKey: string;
  descKey: string;
  successRateBonus: number; // flat percentage points added
  preventDowngrade: boolean;
  dropWeight: number;
  monetizationHook: FutureMonetizationHook;
}

export const UPGRADE_BOOSTER_CATALOG: Record<UpgradeBoosterId, UpgradeBoosterDef> = {
  blessing_scroll: {
    id: 'blessing_scroll',
    nameKey: 'booster_blessing_scroll',
    descKey: 'booster_blessing_scroll_desc',
    successRateBonus: 0,
    preventDowngrade: true,
    dropWeight: 0.72,
    monetizationHook: {
      channel: 'gameplay_or_rewarded_ad',
      hookSku: 'metin_blessing_scroll_x1',
    },
  },
  blacksmith_manual: {
    id: 'blacksmith_manual',
    nameKey: 'booster_blacksmith_manual',
    descKey: 'booster_blacksmith_manual_desc',
    successRateBonus: 15,
    preventDowngrade: true,
    dropWeight: 0.28,
    monetizationHook: {
      channel: 'gameplay_or_shop',
      hookSku: 'metin_blacksmith_manual_x1',
    },
  },
};

export interface CosmeticAuraDef {
  id: CosmeticAuraId;
  colorHex: number;
  emissiveHex: number;
  monetizationHook: FutureMonetizationHook;
}

export const COSMETIC_AURA_CATALOG: Record<CosmeticAuraId, CosmeticAuraDef> = {
  tier_auto: {
    id: 'tier_auto',
    colorHex: 0x38bdf8,
    emissiveHex: 0x0ea5e9,
    monetizationHook: { channel: 'gameplay_or_shop', hookSku: 'aura_default_tier' },
  },
  crimson_aura: {
    id: 'crimson_aura',
    colorHex: 0xfb7185,
    emissiveHex: 0xe11d48,
    monetizationHook: { channel: 'gameplay_or_shop', hookSku: 'aura_crimson_warlord' },
  },
  azure_aura: {
    id: 'azure_aura',
    colorHex: 0x7dd3fc,
    emissiveHex: 0x0284c7,
    monetizationHook: { channel: 'gameplay_or_rewarded_ad', hookSku: 'aura_azure_dragon' },
  },
  sovereign_gold: {
    id: 'sovereign_gold',
    colorHex: 0xfef08a,
    emissiveHex: 0xf59e0b,
    monetizationHook: { channel: 'gameplay_or_shop', hookSku: 'aura_sovereign_gold' },
  },
};

export function rollMetinBoosterDrop(): UpgradeBoosterId {
  return Math.random() < UPGRADE_BOOSTER_CATALOG.blacksmith_manual.dropWeight
    ? 'blacksmith_manual'
    : 'blessing_scroll';
}

export function resolveUpgradeAttempt(
  item: InventoryItem,
  boosterId: UpgradeBoosterId | null,
): {
  nextPlusLevel: number;
  status: 'success' | 'fail_safe' | 'fail_down';
  effectiveSuccessRate: number;
} | null {
  if (item.plusLevel >= 9) return null;
  const rule = UPGRADE_TABLE[item.plusLevel];
  if (!rule) return null;

  const booster = boosterId ? UPGRADE_BOOSTER_CATALOG[boosterId] : null;
  const effectiveSuccessRate = Math.min(100, rule.successRate + (booster?.successRateBonus ?? 0));
  const roll = Math.random() * 100;
  const success = roll <= effectiveSuccessRate;

  if (success) {
    return {
      nextPlusLevel: item.plusLevel + 1,
      status: 'success',
      effectiveSuccessRate,
    };
  }

  const downgraded = rule.downgradeOnFail && !(booster?.preventDowngrade ?? false);
  return {
    nextPlusLevel: downgraded ? Math.max(0, item.plusLevel - 1) : item.plusLevel,
    status: downgraded ? 'fail_down' : 'fail_safe',
    effectiveSuccessRate,
  };
}

export interface PlayerSaveData {
  version: 1;
  level: number;
  xp: number;
  maxXp: number;
  stonesDestroyed: number;
  enemiesDefeated: number;
  gold: number;
  upgradeStones: number;
  boosters: Record<UpgradeBoosterId, number>;
  equipped: Record<EquipmentSlot, InventoryItem | null>;
  bag: Array<InventoryItem | null>;
  auraStyle: CosmeticAuraId;
  lang: 'en' | 'tr';
}

const SAVE_STORAGE_KEY = 'ashen_metin_pvp_save_v1';

export function createDefaultPlayerSave(): PlayerSaveData {
  const bag = Array<InventoryItem | null>(20).fill(null);
  bag[0] = createItemInstance('iron_sword', 'uncommon', 2);
  return {
    version: 1,
    level: 1,
    xp: 0,
    maxXp: 150,
    stonesDestroyed: 0,
    enemiesDefeated: 0,
    gold: 160,
    upgradeStones: 4,
    boosters: {
      blessing_scroll: 1,
      blacksmith_manual: 0,
    },
    equipped: {
      weapon: createItemInstance('ashwood_blade', 'common', 0),
      armor: createItemInstance('ronin_garb', 'common', 0),
      helmet: null,
      ring: null,
    },
    bag,
    auraStyle: 'tier_auto',
    lang: 'en',
  };
}

export function loadPlayerSave(): PlayerSaveData {
  const fallback = createDefaultPlayerSave();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PlayerSaveData>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    const validBag = Array.isArray(parsed.bag)
      ? Array.from({ length: 20 }, (_, i) => parsed.bag?.[i] ?? null)
      : fallback.bag;

    return {
      version: 1,
      level: typeof parsed.level === 'number' && parsed.level >= 1 ? Math.floor(parsed.level) : fallback.level,
      xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? Math.floor(parsed.xp) : fallback.xp,
      maxXp: typeof parsed.maxXp === 'number' && parsed.maxXp >= 50 ? Math.floor(parsed.maxXp) : fallback.maxXp,
      stonesDestroyed:
        typeof parsed.stonesDestroyed === 'number' && parsed.stonesDestroyed >= 0
          ? Math.floor(parsed.stonesDestroyed)
          : fallback.stonesDestroyed,
      enemiesDefeated:
        typeof parsed.enemiesDefeated === 'number' && parsed.enemiesDefeated >= 0
          ? Math.floor(parsed.enemiesDefeated)
          : fallback.enemiesDefeated,
      gold: typeof parsed.gold === 'number' && parsed.gold >= 0 ? parsed.gold : fallback.gold,
      upgradeStones:
        typeof parsed.upgradeStones === 'number' && parsed.upgradeStones >= 0
          ? parsed.upgradeStones
          : fallback.upgradeStones,
      boosters: {
        blessing_scroll:
          typeof parsed.boosters?.blessing_scroll === 'number'
            ? Math.max(0, parsed.boosters.blessing_scroll)
            : fallback.boosters.blessing_scroll,
        blacksmith_manual:
          typeof parsed.boosters?.blacksmith_manual === 'number'
            ? Math.max(0, parsed.boosters.blacksmith_manual)
            : fallback.boosters.blacksmith_manual,
      },
      equipped: {
        weapon: parsed.equipped?.weapon ?? fallback.equipped.weapon,
        armor: parsed.equipped?.armor ?? fallback.equipped.armor,
        helmet: parsed.equipped?.helmet ?? null,
        ring: parsed.equipped?.ring ?? null,
      },
      bag: validBag,
      auraStyle: parsed.auraStyle ?? 'tier_auto',
      lang: parsed.lang === 'tr' ? 'tr' : 'en',
    };
  } catch {
    return fallback;
  }
}

export function savePlayerState(data: PlayerSaveData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearPlayerSave(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
}

