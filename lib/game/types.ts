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
  nameKey: 'spiritStoneName' | 'shadowWolfName' | 'cursedOniName';
  hp: number;
  maxHp: number;
  isBoss: boolean;
}

export interface FloatingDamageEvent {
  id: number;
  x: number; // screen % 0..100
  y: number; // screen % 0..100
  amount: number;
  isCrit: boolean;
  kind: 'physical' | 'spirit' | 'incoming' | 'heal';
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
  stonesDestroyed: number;
  enemiesDefeated: number;
  cooldowns: SkillCooldownState;
  target: TargetHudState | null;
}

export interface GameBannerEvent {
  id: number;
  key: 'levelUpBanner' | 'stoneShatteredBanner' | 'respawningBanner' | 'notEnoughMp' | 'stoneRespawnInfo';
  tone: 'gold' | 'crimson' | 'cyan';
}
