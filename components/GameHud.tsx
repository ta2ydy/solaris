'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Backpack,
  Coins,
  Flame,
  Gamepad2,
  Gem,
  Hammer,
  Hand,
  Maximize2,
  MessageSquare,
  Minimize2,
  Monitor,
  Settings,
  Shield,
  Skull,
  Smartphone,
  Sparkles,
  Sword,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { RARITY_CONFIG } from '@/lib/game/gameData';
import {
  ControlPreference,
  FloatingDamageEvent,
  GameBannerEvent,
  GraphicsQuality,
  LootNotification,
  PlayerHudSnapshot,
} from '@/lib/game/types';
import { Language, TranslationStrings, translations } from '@/lib/i18n';
import VirtualJoystick from './VirtualJoystick';

interface GameHudProps {
  hud: PlayerHudSnapshot;
  gold: number;
  upgradeStones: number;
  bagCount: number;
  lootNotifications: LootNotification[];
  damageNumbers: FloatingDamageEvent[];
  banner: GameBannerEvent | null;
  lang: Language;
  quality: GraphicsQuality;
  controlPref: ControlPreference;
  isTouchActive: boolean;
  isFullscreen: boolean;
  isMuted: boolean;
  showHints: boolean;
  onToggleLanguage: () => void;
  onToggleQuality: () => void;
  onCycleControls: () => void;
  onToggleFullscreen: () => void;
  onToggleMute: () => void;
  onToggleHints: () => void;
  onOpenInventory: () => void;
  onOpenBlacksmith: () => void;
  onOpenSettings: () => void;
  onOpenFeedback: () => void;
  onPickupLoot: () => void;
  onJoystickMove: (x: number, y: number) => void;
  onAttack: () => void;
  onDash: () => void;
  onWhirlwind: () => void;
  onSpiritBurst: () => void;
}

export default function GameHud({
  hud,
  gold,
  upgradeStones,
  bagCount,
  lootNotifications,
  damageNumbers,
  banner,
  lang,
  quality,
  controlPref,
  isTouchActive,
  isFullscreen,
  isMuted,
  showHints,
  onToggleLanguage,
  onToggleQuality,
  onCycleControls,
  onToggleFullscreen,
  onToggleMute,
  onToggleHints,
  onOpenInventory,
  onOpenBlacksmith,
  onOpenSettings,
  onOpenFeedback,
  onPickupLoot,
  onJoystickMove,
  onAttack,
  onDash,
  onWhirlwind,
  onSpiritBurst,
}: GameHudProps) {
  const t = translations[lang];

  const hpPct = Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100));
  const mpPct = Math.max(0, Math.min(100, (hud.mp / hud.maxMp) * 100));
  const xpPct = Math.max(0, Math.min(100, (hud.xp / hud.maxXp) * 100));

  const controlLabel =
    controlPref === 'auto'
      ? t.controlsAuto
      : controlPref === 'pc'
        ? t.controlsPc
        : t.controlsTouch;

  return (
    <div className="fixed inset-0 pointer-events-none z-20 flex flex-col justify-between p-2 sm:p-3 md:p-4 overflow-hidden select-none">
      {/* Floating 3D-Projected Damage Numbers */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {damageNumbers.map((dmg) => {
          let colorClass = 'text-slate-100 text-sm sm:text-lg font-bold';
          if (dmg.isCrit) {
            colorClass =
              'text-amber-300 text-xl sm:text-3xl font-display font-bold drop-shadow-[0_2px_10px_rgba(245,158,11,0.75)]';
          } else if (dmg.kind === 'spirit') {
            colorClass =
              'text-sky-300 text-base sm:text-xl font-bold drop-shadow-[0_2px_8px_rgba(56,189,248,0.65)]';
          } else if (dmg.kind === 'incoming') {
            colorClass =
              'text-rose-400 text-sm sm:text-lg font-bold drop-shadow-[0_2px_8px_rgba(244,63,94,0.6)]';
          }

          return (
            <div
              key={dmg.id}
              style={{ left: `${dmg.x}%`, top: `${dmg.y}%` }}
              className={`absolute animate-damage-float tabular-nums tracking-tight whitespace-nowrap ${colorClass}`}
            >
              {dmg.kind === 'incoming' ? `-${dmg.amount}` : dmg.amount}
              {dmg.isCrit && (
                <span className="ml-1 text-xs font-sans font-semibold text-amber-200 tracking-wide">
                  {t.critLabel}
                </span>
              )}
            </div>
          );
        })}

        {/* Compact, Translucent Active-Combat Enemy Micro-Bars */}
        {hud.enemyOverheads.map((enemy) => (
          <div
            key={enemy.id}
            style={{
              left: `${enemy.screenX}%`,
              top: `${enemy.screenY}%`,
              transform: 'translate(-50%, -100%)',
            }}
            className={`absolute rounded pointer-events-none transition-opacity ${
              enemy.isTarget
                ? 'w-20 sm:w-24 bg-[#090d16]/68 border border-amber-400/35 px-1.5 py-0.5 shadow-sm'
                : 'w-14 sm:w-16 bg-[#090d16]/48 border border-white/10 px-1 py-0.5 opacity-80'
            }`}
          >
            <div
              className={`leading-tight truncate text-center ${
                enemy.isTarget
                  ? 'text-[9px] sm:text-[10px] font-medium text-slate-100 mb-0.5'
                  : 'hidden sm:block text-[8px] text-slate-300/85 mb-0.5'
              }`}
            >
              {t[enemy.nameKey]}
            </div>
            <div
              className={`rounded-full bg-slate-950/90 overflow-hidden ${
                enemy.isTarget ? 'h-[3px] sm:h-1' : 'h-[3px]'
              }`}
            >
              <div
                style={{
                  width: `${Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100))}%`,
                }}
                className="h-full bg-gradient-to-r from-rose-700 to-amber-400 transition-all duration-150"
              />
            </div>
          </div>
        ))}

        {/* Slim Overhead Boss HP Bar projected above Shadow Warlord */}
        {hud.bossOverhead && (
          <div
            style={{
              left: `${hud.bossOverhead.screenX}%`,
              top: `${hud.bossOverhead.screenY}%`,
              transform: 'translate(-50%, -100%)',
            }}
            className={`absolute rounded border transition-all ${
              hud.bossOverhead.engaged
                ? `w-32 sm:w-40 bg-[#090d16]/72 px-2 py-1 shadow-md ${
                    hud.bossOverhead.telegraphing
                      ? 'border-rose-400 shadow-[0_0_16px_rgba(244,63,94,0.55)]'
                      : 'border-rose-500/40'
                  }`
                : 'w-24 sm:w-28 bg-[#090d16]/50 px-1.5 py-0.5 border-rose-500/25 opacity-70'
            }`}
          >
            <div className="flex items-center justify-between gap-1 text-[9px] sm:text-[10px] mb-0.5">
              <span className="flex items-center gap-1 font-display font-semibold text-rose-200 truncate">
                <Skull className="w-2.5 h-2.5 text-rose-400 shrink-0" />
                <span className="truncate">{t[hud.bossOverhead.nameKey]}</span>
              </span>
              {hud.bossOverhead.engaged && (
                <span className="text-rose-200/85 tabular-nums text-[8px] sm:text-[9px] shrink-0">
                  {hud.bossOverhead.hp}/{hud.bossOverhead.maxHp}
                </span>
              )}
            </div>
            <div
              className={`rounded-full bg-slate-950/90 border border-white/10 overflow-hidden ${
                hud.bossOverhead.engaged ? 'h-1 sm:h-1.5' : 'h-[3px]'
              }`}
            >
              <div
                style={{
                  width: `${Math.max(0, Math.min(100, (hud.bossOverhead.hp / hud.bossOverhead.maxHp) * 100))}%`,
                }}
                className="h-full bg-gradient-to-r from-rose-700 via-rose-500 to-amber-500 transition-all duration-150"
              />
            </div>
          </div>
        )}

        {/* Non-Intrusive Compact Floating Label (Only for High-Value Weapons, Rare+ Drops & Boosters) */}
        {hud.nearbyLoot && hud.nearbyLoot.showWorldLabel && (
          <button
            type="button"
            onClick={onPickupLoot}
            style={{
              left: `${hud.nearbyLoot.screenX}%`,
              top: `${hud.nearbyLoot.screenY}%`,
              transform: 'translate(-50%, 8px)',
            }}
            className="pointer-events-auto absolute max-w-[126px] sm:max-w-[168px] px-1.5 sm:px-2 py-0.5 rounded bg-[#090d16]/72 border border-amber-400/35 shadow-md text-[10px] sm:text-[11px] flex items-center gap-1 cursor-pointer"
          >
            <Hand className="w-3 h-3 text-amber-300 shrink-0" />
            {hud.nearbyLoot.kind === 'booster' && hud.nearbyLoot.boosterId ? (
              <span
                className={`font-medium truncate ${
                  hud.nearbyLoot.boosterId === 'blacksmith_manual'
                    ? 'text-purple-300'
                    : 'text-emerald-300'
                }`}
              >
                {t[`booster_${hud.nearbyLoot.boosterId}` as keyof TranslationStrings]}
              </span>
            ) : hud.nearbyLoot.item ? (
              <span
                className={`font-medium truncate ${RARITY_CONFIG[hud.nearbyLoot.item.rarity].textClass}`}
              >
                {t[hud.nearbyLoot.item.nameKey as keyof TranslationStrings]}
                {hud.nearbyLoot.item.plusLevel > 0 ? ` +${hud.nearbyLoot.item.plusLevel}` : ''}
              </span>
            ) : null}
            {!isTouchActive && (
              <span className="text-[9px] text-slate-400 shrink-0">[E]</span>
            )}
          </button>
        )}
      </div>

      {/* TOP ROW: Status Frame (Top-Left) | Target Bar (Top-Center) | System Controls (Top-Right) */}
      <div className="relative z-10 flex items-start justify-between gap-1.5 sm:gap-3">
        {/* Top-Left: Hero HP / MP / Level + Gold & Stones */}
        <div
          className={`pointer-events-auto bg-[#0b0f18]/88 border border-amber-500/25 rounded-lg shadow-[0_10px_30px_rgba(0,0,0,0.65)] shrink-0 ${
            isTouchActive
              ? 'px-2 py-1.5 w-[150px] sm:px-2.5 sm:w-56 md:w-64'
              : 'px-2.5 py-2 w-[166px] sm:px-3.5 sm:py-2.5 sm:w-64 md:w-72'
          }`}
        >
          <div className={`flex items-center justify-between gap-1.5 sm:gap-2 ${isTouchActive ? 'mb-1 sm:mb-1.5' : 'mb-1.5 sm:mb-2'}`}>
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <div
                className={`shrink-0 rounded-md bg-gradient-to-b from-amber-500/25 to-amber-900/35 border border-amber-400/50 flex flex-col items-center justify-center ${
                  isTouchActive ? 'w-6 h-6 sm:w-8 sm:h-8' : 'w-7 h-7 sm:w-9 sm:h-9'
                }`}
              >
                <span className="text-[8px] sm:text-[9px] leading-none text-amber-200/80 font-medium">
                  {t.levelShort}
                </span>
                <span className="text-[11px] sm:text-sm leading-tight font-display font-bold text-amber-300 tabular-nums">
                  {hud.level}
                </span>
              </div>
              <div className="min-w-0">
                <div className="font-display text-[11px] sm:text-sm font-semibold text-slate-100 truncate tracking-wide">
                  {t.heroName}
                </div>
                <div className="text-[9px] sm:text-[11px] text-slate-400 truncate flex items-center gap-1">
                  <span className="hidden md:inline">{t.heroClass}</span>
                  <span className="hidden md:inline" aria-hidden="true">·</span>
                  <span className={hud.inSafeZone ? 'text-amber-300/90' : 'text-rose-300/85'}>
                    {hud.inSafeZone ? t.safeZone : t.wilderness}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className={isTouchActive ? 'space-y-1' : 'space-y-1 sm:space-y-1.5'}>
            {/* HP Bar */}
            <div className="relative h-3 sm:h-3.5 rounded-sm bg-slate-950/90 border border-white/10 overflow-hidden">
              <div
                style={{ width: `${hpPct}%` }}
                className="h-full bg-gradient-to-r from-rose-800 via-rose-600 to-red-500 transition-all duration-150"
              />
              <div className="absolute inset-0 flex items-center justify-between px-1.5 sm:px-2 text-[9px] sm:text-[10px] font-semibold text-white/95 tabular-nums">
                <span>{t.hp}</span>
                <span>
                  {hud.hp} / {hud.maxHp}
                </span>
              </div>
            </div>

            {/* MP Bar */}
            <div className="relative h-2.5 sm:h-3 rounded-sm bg-slate-950/90 border border-white/10 overflow-hidden">
              <div
                style={{ width: `${mpPct}%` }}
                className="h-full bg-gradient-to-r from-sky-800 via-sky-600 to-cyan-500 transition-all duration-150"
              />
              <div className="absolute inset-0 flex items-center justify-between px-1.5 sm:px-2 text-[9px] sm:text-[10px] font-semibold text-white/95 tabular-nums">
                <span>{t.mp}</span>
                <span>
                  {hud.mp} / {hud.maxMp}
                </span>
              </div>
            </div>

            {/* XP Bar */}
            <div className="relative h-1 sm:h-1.5 rounded-sm bg-slate-950/90 overflow-hidden">
              <div
                style={{ width: `${xpPct}%` }}
                className="h-full bg-gradient-to-r from-amber-600 to-amber-300 transition-all duration-200"
              />
            </div>

            {/* Gold & Upgrade Stones Strip */}
            <div className="flex items-center justify-between pt-0.5 text-[10px] sm:text-[11px] tabular-nums">
              <span className="flex items-center gap-1 text-amber-300 font-semibold">
                <Coins className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
                {gold}
                <span className="hidden sm:inline">{t.goldLabel}</span>
              </span>
              <span className="flex items-center gap-1 text-sky-300 font-semibold">
                <Gem className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-sky-400" />
                {upgradeStones}
                <span className="hidden sm:inline">{t.upgradeStoneLabel}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Top-Center: Slim Active Target Bar + Event Banner */}
        <div className="hidden sm:flex flex-col items-center gap-1.5 max-w-[168px] md:max-w-[215px] w-full pt-0.5">
          {hud.target && (
            <div className="w-full bg-[#090d16]/68 border border-white/15 rounded-md px-2.5 py-1 shadow-md">
              <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px] mb-0.5">
                <span className="font-display font-semibold text-slate-100 tracking-wide truncate">
                  {t[hud.target.nameKey]}
                </span>
                <span className="text-slate-300/90 tabular-nums text-[9px] sm:text-[10px] shrink-0">
                  {hud.target.hp}/{hud.target.maxHp}
                </span>
              </div>
              <div className="h-1 sm:h-1.5 rounded-full bg-slate-950/90 overflow-hidden border border-white/10">
                <div
                  style={{
                    width: `${Math.max(0, Math.min(100, (hud.target.hp / hud.target.maxHp) * 100))}%`,
                  }}
                  className={`h-full transition-all duration-150 ${
                    hud.target.isBoss
                      ? 'bg-gradient-to-r from-sky-600 to-cyan-400'
                      : 'bg-gradient-to-r from-rose-700 to-amber-500'
                  }`}
                />
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            {banner && (
              <motion.div
                key={banner.id}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className={`px-3 py-1 rounded-md border text-[11px] sm:text-xs font-display font-semibold tracking-wide shadow-lg text-center ${
                  banner.tone === 'gold'
                    ? 'bg-amber-950/90 border-amber-400/60 text-amber-200'
                    : banner.tone === 'cyan'
                      ? 'bg-sky-950/90 border-sky-400/60 text-sky-200'
                      : 'bg-rose-950/90 border-rose-400/60 text-rose-200'
                }`}
              >
                {t[banner.key]}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Top-Right: Bag, Graphics, Control Mode, TR/EN, Sound, Fullscreen */}
        <div className="flex flex-col items-end gap-1.5 min-w-0 shrink">
          <div className="pointer-events-auto flex flex-wrap sm:flex-nowrap items-center justify-end gap-1 sm:gap-1.5 max-w-[186px] sm:max-w-none">
            {/* Inventory / Bag Button */}
            <button
              type="button"
              onClick={onOpenInventory}
              className="h-7 sm:h-9 px-1.5 sm:px-2.5 rounded-md bg-[#0b0f18]/88 hover:bg-[#131a29] border border-amber-500/40 text-[10px] sm:text-xs font-semibold text-amber-200 flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Backpack className="w-3 h-3 sm:w-4 sm:h-4 text-amber-300" />
              <span className="tabular-nums">{bagCount}/20</span>
              {!isTouchActive && (
                <span className="hidden lg:inline text-[10px] text-slate-400">[I]</span>
              )}
            </button>

            {/* Graphics Quality Toggle */}
            <button
              type="button"
              onClick={onToggleQuality}
              className="h-7 sm:h-9 px-1.5 sm:px-2.5 rounded-md bg-[#0b0f18]/88 hover:bg-[#131a29] border border-slate-500/30 text-[10px] sm:text-xs font-medium text-slate-200 flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title={t.qualityLabel}
            >
              <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
              <span className="hidden lg:inline text-slate-400">{t.qualityLabel}:</span>
              <span className="text-amber-200">
                {quality === 'high' ? t.qualityHigh : t.qualityBalanced}
              </span>
            </button>

            {/* Controls Mode Toggle (Auto / PC / Touch) */}
            <button
              type="button"
              onClick={onCycleControls}
              className="h-7 sm:h-9 px-1.5 sm:px-2.5 rounded-md bg-[#0b0f18]/88 hover:bg-[#131a29] border border-slate-500/30 text-[10px] sm:text-xs font-medium text-slate-200 flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title={controlLabel}
            >
              {controlPref === 'touch' ? (
                <Smartphone className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-sky-400" />
              ) : controlPref === 'pc' ? (
                <Monitor className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
              ) : (
                <Gamepad2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400" />
              )}
              <span className="hidden md:inline">{controlLabel}</span>
            </button>

            {/* TR / EN Language Switcher */}
            <button
              type="button"
              onClick={onToggleLanguage}
              className="h-7 sm:h-9 px-1.5 sm:px-3 rounded-md bg-[#0b0f18]/88 hover:bg-[#131a29] border border-amber-500/35 text-[10px] sm:text-xs font-semibold text-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'en' ? 'TR / EN' : 'EN / TR'}
            </button>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={onToggleMute}
              className="h-7 w-7 sm:h-9 sm:w-9 rounded-md bg-[#0b0f18]/88 hover:bg-[#131a29] border border-slate-500/30 text-slate-200 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              aria-label={isMuted ? t.soundOff : t.soundOn}
              title={isMuted ? t.soundOff : t.soundOn}
            >
              {isMuted ? (
                <VolumeX className="w-3 h-3 sm:w-4 sm:h-4 text-rose-400" />
              ) : (
                <Volume2 className="w-3 h-3 sm:w-4 sm:h-4 text-amber-300" />
              )}
            </button>

            {/* Fullscreen Toggle */}
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="h-7 w-7 sm:h-9 sm:w-9 rounded-md bg-[#0b0f18]/88 hover:bg-[#131a29] border border-slate-500/30 text-slate-200 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              aria-label={isFullscreen ? t.fullscreenExit : t.fullscreenEnter}
              title={isFullscreen ? t.fullscreenExit : t.fullscreenEnter}
            >
              {isFullscreen ? (
                <Minimize2 className="w-3 h-3 sm:w-4 sm:h-4 text-amber-300" />
              ) : (
                <Maximize2 className="w-3 h-3 sm:w-4 sm:h-4 text-slate-200" />
              )}
            </button>

            {/* Feedback Button (top bar on touch and narrow screens so bottom area stays clear) */}
            <button
              type="button"
              onClick={onOpenFeedback}
              className={`h-7 w-7 sm:h-9 sm:w-9 rounded-md bg-[#0b0f18]/88 hover:bg-[#131a29] border border-slate-500/30 text-slate-200 items-center justify-center transition-colors shrink-0 cursor-pointer ${
                isTouchActive ? 'flex' : 'flex md:hidden'
              }`}
              aria-label={t.feedbackBtn}
              title={t.feedbackBtn}
            >
              <MessageSquare className="w-3 h-3 sm:w-4 sm:h-4 text-amber-300" />
            </button>

            {/* Settings / Reset Progress Button */}
            <button
              type="button"
              onClick={onOpenSettings}
              className="h-7 w-7 sm:h-9 sm:w-9 rounded-md bg-[#0b0f18]/88 hover:bg-[#131a29] border border-slate-500/30 text-slate-200 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              aria-label={t.settingsTitle}
              title={t.settingsTitle}
            >
              <Settings className="w-3 h-3 sm:w-4 sm:h-4 text-slate-200" />
            </button>
          </div>

          {/* Crisp Floating Loot Pickup Notifications */}
          <div className="flex flex-col items-end gap-1 max-w-[175px] sm:max-w-xs">
            <AnimatePresence>
              {lootNotifications.map((n) => (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ duration: 0.18 }}
                  className="px-2.5 py-1 rounded-md bg-[#0b0f18]/92 border border-white/15 shadow-lg text-[11px] sm:text-xs font-medium"
                >
                  {n.kind === 'gold' && (
                    <span className="text-amber-300 tabular-nums">
                      +{n.amount} {t.pickedUpGold}
                    </span>
                  )}
                  {n.kind === 'upgrade_stone' && (
                    <span className="text-sky-300 tabular-nums">
                      +{n.amount} {t.pickedUpStone}
                    </span>
                  )}
                  {n.kind === 'booster' && n.boosterId && (
                    <span
                      className={
                        n.boosterId === 'blacksmith_manual'
                          ? 'text-purple-300'
                          : 'text-emerald-300'
                      }
                    >
                      +1 {t[`booster_${n.boosterId}` as keyof TranslationStrings]} [{t.pickedUpBooster}]
                    </span>
                  )}
                  {n.kind === 'equipment' && n.item && (
                    <span className={RARITY_CONFIG[n.item.rarity].textClass}>
                      +1 {t[n.item.nameKey as keyof TranslationStrings]}
                      {n.item.plusLevel > 0 ? ` +${n.item.plusLevel}` : ''} [
                      {t[`rarity_${n.item.rarity}` as keyof TranslationStrings]}]
                    </span>
                  )}
                  {n.kind === 'bag_full' && (
                    <span className="text-rose-300">{t.bagFullMsg}</span>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Narrow-Viewport Compact Target/Banner Strip (< sm only) */}
      <div className="sm:hidden flex flex-col items-center gap-1 my-0.5">
        {hud.target && (
          <div className="bg-[#090d16]/68 border border-white/15 rounded px-2 py-0.5 w-40">
            <div className="flex justify-between gap-1 text-[9px] mb-0.5">
              <span className="font-display text-slate-100 truncate">{t[hud.target.nameKey]}</span>
              <span className="text-slate-300/90 tabular-nums shrink-0">
                {hud.target.hp}/{hud.target.maxHp}
              </span>
            </div>
            <div className="h-1 rounded-full bg-slate-950/90 overflow-hidden">
              <div
                style={{ width: `${Math.max(0, Math.min(100, (hud.target.hp / hud.target.maxHp) * 100))}%` }}
                className={`h-full ${hud.target.isBoss ? 'bg-cyan-400' : 'bg-rose-500'}`}
              />
            </div>
          </div>
        )}
        <AnimatePresence mode="wait">
          {banner && (
            <motion.div
              key={banner.id}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="px-2.5 py-1 rounded bg-[#0b0f18]/90 border border-amber-400/45 text-[10px] font-display text-amber-200"
            >
              {t[banner.key]}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* BOTTOM AREA: Contextual Prompts + PC Hotbar or Mobile Virtual Joystick + Action Buttons */}
      {isTouchActive ? (
        <div className="relative z-10 flex items-end justify-between w-full pb-2 px-1 sm:pb-1 sm:px-1 gap-2">
          {/* Left Virtual Joystick */}
          <div className="pb-0.5 pl-0.5 shrink-0">
            <VirtualJoystick onChange={onJoystickMove} />
          </div>

          {/* Right Touch Action Buttons + Contextual Pickup/Blacksmith */}
          <div className="pointer-events-auto relative flex flex-col items-end gap-1.5 sm:gap-2 pr-0.5 pb-0.5 shrink-0">
            {(hud.nearBlacksmith || hud.nearbyLoot) && (
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                {hud.nearbyLoot && (
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onPickupLoot();
                    }}
                    style={{ touchAction: 'none' }}
                    className="px-2.5 sm:px-3 py-1.5 rounded-full bg-sky-900/92 border border-sky-400/70 text-sky-100 text-[11px] sm:text-xs font-semibold flex items-center gap-1 shadow-lg active:scale-95 whitespace-nowrap cursor-pointer"
                  >
                    <Hand className="w-3.5 h-3.5" />
                    {t.pickupBtn}
                  </button>
                )}
                {hud.nearBlacksmith && (
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onOpenBlacksmith();
                    }}
                    style={{ touchAction: 'none' }}
                    className="px-2.5 sm:px-3 py-1.5 rounded-full bg-amber-800/92 border border-amber-400/75 text-amber-100 text-[11px] sm:text-xs font-semibold flex items-center gap-1 shadow-lg active:scale-95 whitespace-nowrap cursor-pointer"
                  >
                    <Hammer className="w-3.5 h-3.5" />
                    {t.blacksmithBtn}
                  </button>
                )}
              </div>
            )}

            <div className="flex items-center gap-2">
              {/* Skill 1: Whirlwind */}
              <TouchSkillButton
                label={t.skillWhirlwind}
                cooldown={hud.cooldowns.whirlwind}
                maxCooldown={hud.cooldowns.whirlwindMax}
                accent="amber"
                onPress={onWhirlwind}
                icon={<Flame className="w-4 h-4 sm:w-5 sm:h-5" />}
              />
              {/* Skill 2: Spirit Burst */}
              <TouchSkillButton
                label={t.skillSpiritBurst}
                cooldown={hud.cooldowns.spiritBurst}
                maxCooldown={hud.cooldowns.spiritBurstMax}
                accent="sky"
                onPress={onSpiritBurst}
                icon={<Shield className="w-4 h-4 sm:w-5 sm:h-5" />}
              />
            </div>
            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Dash */}
              <TouchSkillButton
                label={t.skillDash}
                cooldown={hud.cooldowns.dash}
                maxCooldown={hud.cooldowns.dashMax}
                accent="slate"
                onPress={onDash}
                icon={<Wind className="w-4 h-4 sm:w-5 sm:h-5" />}
              />
              {/* Primary Attack Combo Button */}
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onAttack();
                }}
                style={{ touchAction: 'none' }}
                className="w-16 h-16 sm:w-18 sm:h-18 lg:w-20 lg:h-20 rounded-full bg-gradient-to-b from-rose-700/85 to-rose-950/90 active:scale-95 border-2 border-amber-400/70 text-amber-100 flex flex-col items-center justify-center shadow-[0_0_24px_rgba(225,29,72,0.45)] transition-transform cursor-pointer"
                aria-label={t.skillAttack}
              >
                <Sword className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 mb-0.5 text-amber-200" />
                <span className="text-[9px] sm:text-[10px] font-semibold tracking-wide">
                  {hud.comboStep > 0 ? `${t.comboLabel} ${hud.comboStep}` : t.skillAttack}
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* PC Bottom-Center Sleek Skill Bar + Contextual Prompts + Collapsible Hint */
        <div className="relative z-10 flex flex-col items-center gap-2 max-w-full">
          {(hud.nearBlacksmith || hud.nearbyLoot) && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {hud.nearbyLoot && (
                <button
                  type="button"
                  onClick={onPickupLoot}
                  className="pointer-events-auto px-3 py-1 rounded-md bg-[#090d16]/78 hover:bg-[#131a29] border border-sky-400/45 text-slate-100 text-[11px] font-medium flex items-center gap-1.5 shadow-md transition-colors cursor-pointer"
                >
                  <Hand className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="text-slate-400">[E]</span>
                  {hud.nearbyLoot.kind === 'upgrade_stone' ? (
                    <span className="text-sky-300 font-semibold">
                      +{hud.nearbyLoot.amount ?? 1} {t.upgradeStoneLabel}
                    </span>
                  ) : hud.nearbyLoot.kind === 'booster' && hud.nearbyLoot.boosterId ? (
                    <span
                      className={`font-semibold ${
                        hud.nearbyLoot.boosterId === 'blacksmith_manual'
                          ? 'text-purple-300'
                          : 'text-emerald-300'
                      }`}
                    >
                      +1 {t[`booster_${hud.nearbyLoot.boosterId}` as keyof TranslationStrings]}
                    </span>
                  ) : hud.nearbyLoot.item ? (
                    <span
                      className={`font-semibold truncate max-w-[165px] ${
                        RARITY_CONFIG[hud.nearbyLoot.item.rarity].textClass
                      }`}
                    >
                      {t[hud.nearbyLoot.item.nameKey as keyof TranslationStrings]}
                      {hud.nearbyLoot.item.plusLevel > 0 ? ` +${hud.nearbyLoot.item.plusLevel}` : ''}
                    </span>
                  ) : (
                    <span>{t.pickupBtn}</span>
                  )}
                </button>
              )}
              {hud.nearBlacksmith && (
                <button
                  type="button"
                  onClick={onOpenBlacksmith}
                  className="pointer-events-auto px-3.5 sm:px-4 py-1.5 rounded-lg bg-amber-950/92 hover:bg-amber-900 border border-amber-400/65 text-amber-200 text-xs font-display font-semibold tracking-wide flex items-center gap-2 shadow-lg transition-colors cursor-pointer"
                >
                  <Hammer className="w-4 h-4 text-amber-300" />
                  {t.blacksmithPromptPc}
                </button>
              )}
            </div>
          )}

          {showHints && (
            <div className="pointer-events-auto max-w-full bg-[#0b0f18]/85 border border-slate-500/25 rounded-md px-2.5 sm:px-3.5 py-1.5 text-[10px] sm:text-[11px] text-slate-300 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
              <span>{t.controlsHintPc}</span>
              <button
                type="button"
                onClick={onToggleHints}
                className="text-amber-300 hover:text-amber-200 underline underline-offset-2 whitespace-nowrap cursor-pointer"
              >
                {t.hideHints}
              </button>
            </div>
          )}

          <div className="pointer-events-auto max-w-full bg-[#0b0f18]/88 border border-amber-500/25 rounded-xl px-2 sm:px-3 py-1.5 sm:py-2 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.7)]">
            <PcSkillSlot
              hotkey="LMB"
              label={hud.comboStep > 0 ? `${t.comboLabel} ${hud.comboStep}/3` : t.skillAttack}
              cooldown={0}
              maxCooldown={1}
              accent="rose"
              icon={<Sword className="w-4 h-4" />}
              onClick={onAttack}
            />
            <PcSkillSlot
              hotkey="Space"
              label={t.skillDash}
              cooldown={hud.cooldowns.dash}
              maxCooldown={hud.cooldowns.dashMax}
              accent="slate"
              icon={<Wind className="w-4 h-4" />}
              onClick={onDash}
            />
            <PcSkillSlot
              hotkey="1"
              label={t.skillWhirlwind}
              cooldown={hud.cooldowns.whirlwind}
              maxCooldown={hud.cooldowns.whirlwindMax}
              accent="amber"
              icon={<Flame className="w-4 h-4" />}
              onClick={onWhirlwind}
            />
            <PcSkillSlot
              hotkey="2"
              label={t.skillSpiritBurst}
              cooldown={hud.cooldowns.spiritBurst}
              maxCooldown={hud.cooldowns.spiritBurstMax}
              accent="sky"
              icon={<Shield className="w-4 h-4" />}
              onClick={onSpiritBurst}
            />

            {!showHints && (
              <button
                type="button"
                onClick={onToggleHints}
                className="ml-1 px-2.5 py-2 rounded-lg border border-slate-600/40 bg-slate-900/70 hover:bg-slate-800 text-[11px] text-slate-300 whitespace-nowrap cursor-pointer"
              >
                {t.showHints}
              </button>
            )}
          </div>

          {/* Discreet Corner Feedback Button on Desktop PC */}
          <button
            type="button"
            onClick={onOpenFeedback}
            className="hidden md:flex pointer-events-auto fixed bottom-3 left-3 h-8 px-2.5 rounded-md bg-[#0b0f18]/86 hover:bg-[#131a29] border border-slate-500/35 text-[11px] font-medium text-slate-200 items-center gap-1.5 shadow-lg transition-colors cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5 text-amber-300" />
            <span>{t.feedbackBtn}</span>
          </button>
        </div>
      )}
    </div>
  );
}

function PcSkillSlot({
  hotkey,
  label,
  cooldown,
  maxCooldown,
  accent,
  icon,
  onClick,
}: {
  hotkey: string;
  label: string;
  cooldown: number;
  maxCooldown: number;
  accent: 'rose' | 'slate' | 'amber' | 'sky';
  icon: React.ReactNode;
  onClick: () => void;
}) {
  const onCd = cooldown > 0.05;
  const pct = onCd ? Math.min(100, (cooldown / maxCooldown) * 100) : 0;

  const borderMap = {
    rose: 'border-rose-500/45 hover:border-rose-400 text-rose-200',
    slate: 'border-slate-500/45 hover:border-slate-300 text-slate-200',
    amber: 'border-amber-500/50 hover:border-amber-300 text-amber-200',
    sky: 'border-sky-500/50 hover:border-sky-300 text-sky-200',
  }[accent];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative overflow-hidden min-w-[66px] sm:min-w-[82px] px-2 sm:px-3 py-1.5 rounded-lg bg-[#111726] border ${borderMap} flex flex-col items-center gap-0.5 transition-colors cursor-pointer`}
    >
      {onCd && (
        <div
          style={{ height: `${pct}%` }}
          className="absolute bottom-0 inset-x-0 bg-black/70 pointer-events-none"
        />
      )}
      <div className="relative z-10 flex items-center gap-1.5">
        {icon}
        <span className="text-[10px] font-semibold px-1 rounded bg-black/45 text-slate-300">
          {hotkey}
        </span>
      </div>
      <span className="relative z-10 text-[11px] font-medium whitespace-nowrap tabular-nums">
        {onCd ? `${cooldown.toFixed(1)}s` : label}
      </span>
    </button>
  );
}

function TouchSkillButton({
  label,
  cooldown,
  maxCooldown,
  accent,
  icon,
  onPress,
}: {
  label: string;
  cooldown: number;
  maxCooldown: number;
  accent: 'slate' | 'amber' | 'sky';
  icon: React.ReactNode;
  onPress: () => void;
}) {
  const onCd = cooldown > 0.05;
  const pct = onCd ? Math.min(100, (cooldown / maxCooldown) * 100) : 0;

  const styleMap = {
    slate: 'from-slate-800/85 to-slate-950/90 border-slate-400/50 text-slate-100',
    amber: 'from-amber-800/85 to-amber-950/90 border-amber-400/60 text-amber-100',
    sky: 'from-sky-800/85 to-sky-950/90 border-sky-400/60 text-sky-100',
  }[accent];

  return (
    <button
      type="button"
      onPointerDown={(e) => {
        e.stopPropagation();
        onPress();
      }}
      style={{ touchAction: 'none' }}
      className={`relative overflow-hidden w-11 h-11 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-full bg-gradient-to-b ${styleMap} active:scale-95 border flex flex-col items-center justify-center shadow-lg transition-transform cursor-pointer`}
      aria-label={label}
    >
      {onCd && (
        <div
          style={{ height: `${pct}%` }}
          className="absolute bottom-0 inset-x-0 bg-black/75 pointer-events-none"
        />
      )}
      <div className="relative z-10 flex flex-col items-center">
        {onCd ? (
          <span className="text-[11px] sm:text-xs font-bold tabular-nums">{cooldown.toFixed(1)}</span>
        ) : (
          <>
            {icon}
            <span className="hidden sm:block text-[8px] lg:text-[9px] font-medium mt-0.5 leading-none max-w-[44px] truncate">
              {label}
            </span>
          </>
        )}
      </div>
    </button>
  );
}
