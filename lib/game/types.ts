import { CosmeticAuraId, InventoryItem, UpgradeBoosterId } from './gameData';

export type GraphicsQuality = 'balanced' | 'high';
export type ControlPreference = 'auto' | 'pc' | 'touch';

export interface SkillCooldownState {
  dash: number;
  dashMax: number;
  whirlwind: number;
  whirlwindMax: number;
  spiritBurst: number;
  spiritBurstMax: number;
}

export interface TargetHudState {
  id: string;
  nameKey: 'spiritStoneName' | 'shadowWolfName' | 'cursedOniName' | 'shadowWarlordName';
  hp: number;
  maxHp: number;
  isBoss: boolean;
}

export interface BossOverheadHud {
  nameKey: 'shadowWarlordName';
  hp: number;
  maxHp: number;
  screenX: number;
  screenY: number;
  telegraphing: boolean;
  engaged: boolean;
}

export interface EnemyOverheadHud {
  id: string;
  nameKey: 'shadowWolfName' | 'cursedOniName';
  hp: number;
  maxHp: number;
  screenX: number;
  screenY: number;
  isTarget: boolean;
  engaged: boolean;
}

export interface FloatingDamageEvent {
  id: number;
  x: number; // screen % 0..100
  y: number; // screen % 0..100
  amount: number;
  isCrit: boolean;
  kind: 'physical' | 'spirit' | 'incoming' | 'heal';
}

export interface NearbyLootInfo {
  id: string;
  kind: 'equipment' | 'upgrade_stone' | 'booster';
  item?: InventoryItem;
  boosterId?: UpgradeBoosterId;
  amount?: number;
  screenX: number;
  screenY: number;
  showWorldLabel: boolean;
}

export interface LootNotification {
  id: number;
  kind: 'gold' | 'upgrade_stone' | 'equipment' | 'booster' | 'bag_full';
  amount?: number;
  item?: InventoryItem;
  boosterId?: UpgradeBoosterId;
}

export interface CombatBonuses {
  attack: number;
  defense: number;
  maxHp: number;
  critChance: number; // percentage points
  weaponPlusLevel: number;
  auraStyle?: CosmeticAuraId;
}

export interface PlayerHudSnapshot {
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  xp: number;
  maxXp: number;
  level: number;
  comboStep: number;
  inSafeZone: boolean;
  nearBlacksmith: boolean;
  nearbyLoot: NearbyLootInfo | null;
  stonesDestroyed: number;
  enemiesDefeated: number;
  cooldowns: SkillCooldownState;
  target: TargetHudState | null;
  bossOverhead: BossOverheadHud | null;
  enemyOverheads: EnemyOverheadHud[];
}

export interface GameBannerEvent {
  id: number;
  key:
    | 'levelUpBanner'
    | 'stoneShatteredBanner'
    | 'bossDefeatedBanner'
    | 'respawningBanner'
    | 'notEnoughMp'
    | 'stoneRespawnInfo'
    | 'metinWaveBanner'
    | 'progressResetSuccess';
  tone: 'gold' | 'crimson' | 'cyan';
}
