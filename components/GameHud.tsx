'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Flame,
  Gamepad2,
  Maximize2,
  Minimize2,
  Monitor,
  Shield,
  Smartphone,
  Sparkles,
  Sword,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { Language, translations } from '@/lib/i18n';
import {
  ControlPreference,
  FloatingDamageEvent,
  GameBannerEvent,
  GraphicsQuality,
  PlayerHudSnapshot,
} from '@/lib/game/types';
import VirtualJoystick from './VirtualJoystick';

interface GameHudProps {
  hud: PlayerHudSnapshot;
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
  onJoystickMove: (x: number, y: number) => void;
  onAttack: () => void;
  onDash: () => void;
  onWhirlwind: () => void;
  onSpiritBurst: () => void;
}

export default function GameHud({
  hud,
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
    <div className="fixed inset-0 pointer-events-none z-20 flex flex-col justify-between p-3 sm:p-4 overflow-hidden">
      {/* Floating 3D-Projected Damage Numbers */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {damageNumbers.map((dmg) => {
          let colorClass = 'text-slate-100 text-base sm:text-lg font-bold';
          if (dmg.isCrit) {
            colorClass =
              'text-amber-300 text-2xl sm:text-3xl font-display font-bold drop-shadow-[0_2px_10px_rgba(245,158,11,0.75)]';
          } else if (dmg.kind === 'spirit') {
            colorClass =
              'text-sky-300 text-lg sm:text-xl font-bold drop-shadow-[0_2px_8px_rgba(56,189,248,0.65)]';
          } else if (dmg.kind === 'incoming') {
            colorClass =
              'text-rose-400 text-base sm:text-lg font-bold drop-shadow-[0_2px_8px_rgba(244,63,94,0.6)]';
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
      </div>

      {/* TOP ROW: Status Frame (Top-Left) | Target Bar (Top-Center) | System Controls (Top-Right) */}
      <div className="relative z-10 flex items-start justify-between gap-3">
        {/* Top-Left: Hero HP / MP / Level Panel */}
        <div className="pointer-events-auto bg-[#0b0f18]/85 border border-amber-500/25 rounded-lg px-3.5 py-2.5 w-64 sm:w-72 shadow-[0_10px_30px_rgba(0,0,0,0.65)]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 shrink-0 rounded-md bg-gradient-to-b from-amber-500/25 to-amber-900/35 border border-amber-400/50 flex flex-col items-center justify-center">
                <span className="text-[10px] leading-none text-amber-200/80 font-medium">
                  {t.levelShort}
                </span>
                <span className="text-sm leading-tight font-display font-bold text-amber-300 tabular-nums">
                  {hud.level}
                </span>
              </div>
              <div className="min-w-0">
                <div className="font-display text-sm font-semibold text-slate-100 truncate tracking-wide">
                  {t.heroName}
                </div>
                <div className="text-[11px] text-slate-400 truncate flex items-center gap-1.5">
                  <span>{t.heroClass}</span>
                  <span aria-hidden="true">·</span>
                  <span className={hud.inSafeZone ? 'text-amber-300/90' : 'text-rose-300/85'}>
                    {hud.inSafeZone ? t.safeZone : t.wilderness}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* HP Bar */}
          <div className="space-y-1.5">
            <div className="relative h-3.5 rounded-sm bg-slate-950/90 border border-white/10 overflow-hidden">
              <div
                style={{ width: `${hpPct}%` }}
                className="h-full bg-gradient-to-r from-rose-800 via-rose-600 to-red-500 transition-all duration-150"
              />
              <div className="absolute inset-0 flex items-center justify-between px-2 text-[10px] font-semibold text-white/95 tabular-nums">
                <span>{t.hp}</span>
                <span>
                  {hud.hp} / {hud.maxHp}
                </span>
              </div>
            </div>

            {/* MP Bar */}
            <div className="relative h-3 rounded-sm bg-slate-950/90 border border-white/10 overflow-hidden">
              <div
                style={{ width: `${mpPct}%` }}
                className="h-full bg-gradient-to-r from-sky-800 via-sky-600 to-cyan-500 transition-all duration-150"
              />
              <div className="absolute inset-0 flex items-center justify-between px-2 text-[10px] font-semibold text-white/95 tabular-nums">
                <span>{t.mp}</span>
                <span>
                  {hud.mp} / {hud.maxMp}
                </span>
              </div>
            </div>

            {/* XP Bar */}
            <div className="relative h-1.5 rounded-sm bg-slate-950/90 overflow-hidden">
              <div
                style={{ width: `${xpPct}%` }}
                className="h-full bg-gradient-to-r from-amber-600 to-amber-300 transition-all duration-200"
              />
            </div>
          </div>
        </div>

        {/* Top-Center: Active Target Bar + Event Banner */}
        <div className="hidden md:flex flex-col items-center gap-2 max-w-sm w-full pt-0.5">
          {hud.target && (
            <div className="w-full bg-[#0b0f18]/85 border border-slate-400/20 rounded-lg px-3.5 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.6)]">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-display font-semibold text-slate-100 tracking-wide truncate">
                  {t[hud.target.nameKey]}
                </span>
                <span className="text-slate-300 tabular-nums text-[11px]">
                  {hud.target.hp} / {hud.target.maxHp}
                </span>
              </div>
              <div className="h-2 rounded-sm bg-slate-950 overflow-hidden border border-white/10">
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
                className={`px-4 py-1.5 rounded-md border text-xs font-display font-semibold tracking-wide shadow-lg ${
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

        {/* Top-Right: Graphics Quality, Control Mode, Sound, Language (TR/EN), Fullscreen */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5">
          {/* Graphics Quality Toggle */}
          <button
            type="button"
            onClick={onToggleQuality}
            className="h-9 px-2.5 rounded-md bg-[#0b0f18]/85 hover:bg-[#131a29] border border-slate-500/30 text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title={t.qualityLabel}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline text-slate-400">{t.qualityLabel}:</span>
            <span className="text-amber-200">
              {quality === 'high' ? t.qualityHigh : t.qualityBalanced}
            </span>
          </button>

          {/* Controls Mode Toggle (Auto / PC / Touch) */}
          <button
            type="button"
            onClick={onCycleControls}
            className="h-9 px-2.5 rounded-md bg-[#0b0f18]/85 hover:bg-[#131a29] border border-slate-500/30 text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {controlPref === 'touch' ? (
              <Smartphone className="w-3.5 h-3.5 text-sky-400" />
            ) : controlPref === 'pc' ? (
              <Monitor className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Gamepad2 className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span>{controlLabel}</span>
          </button>

          {/* TR / EN Language Switcher */}
          <button
            type="button"
            onClick={onToggleLanguage}
            className="h-9 px-3 rounded-md bg-[#0b0f18]/85 hover:bg-[#131a29] border border-amber-500/35 text-xs font-semibold text-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {lang === 'en' ? 'TR / EN' : 'EN / TR'}
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={onToggleMute}
            className="h-9 w-9 rounded-md bg-[#0b0f18]/85 hover:bg-[#131a29] border border-slate-500/30 text-slate-200 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            aria-label={isMuted ? t.soundOff : t.soundOn}
            title={isMuted ? t.soundOff : t.soundOn}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-rose-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-amber-300" />
            )}
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={onToggleFullscreen}
            className="h-9 w-9 rounded-md bg-[#0b0f18]/85 hover:bg-[#131a29] border border-slate-500/30 text-slate-200 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            aria-label={isFullscreen ? t.fullscreenExit : t.fullscreenEnter}
            title={isFullscreen ? t.fullscreenExit : t.fullscreenEnter}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 text-amber-300" />
            ) : (
              <Maximize2 className="w-4 h-4 text-slate-200" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Compact Target/Banner Strip */}
      <div className="md:hidden flex flex-col items-center gap-1.5 my-1">
        {hud.target && (
          <div className="bg-[#0b0f18]/85 border border-slate-400/20 rounded-md px-3 py-1.5 w-60">
            <div className="flex justify-between text-[11px] mb-1">
              <span className="font-display text-slate-100 truncate">{t[hud.target.nameKey]}</span>
              <span className="text-slate-300 tabular-nums">
                {hud.target.hp}/{hud.target.maxHp}
              </span>
            </div>
            <div className="h-1.5 rounded-sm bg-slate-950 overflow-hidden">
              <div
                style={{ width: `${(hud.target.hp / hud.target.maxHp) * 100}%` }}
                className="h-full bg-rose-500"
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
              className="px-3 py-1 rounded bg-[#0b0f18]/90 border border-amber-400/45 text-[11px] font-display text-amber-200"
            >
              {t[banner.key]}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* BOTTOM AREA: PC Hotbar or Mobile Virtual Joystick + Action Buttons */}
      {isTouchActive ? (
        <div className="relative z-10 flex items-end justify-between w-full pb-1 px-1">
          {/* Left Virtual Joystick */}
          <div className="pb-1 pl-1">
            <VirtualJoystick onChange={onJoystickMove} />
          </div>

          {/* Right Touch Action Buttons */}
          <div className="pointer-events-auto relative flex items-end gap-3 pr-1 pb-1">
            <div className="flex flex-col items-end gap-2.5">
              <div className="flex items-center gap-2.5">
                {/* Skill 1: Whirlwind */}
                <TouchSkillButton
                  label={t.skillWhirlwind}
                  cooldown={hud.cooldowns.whirlwind}
                  maxCooldown={hud.cooldowns.whirlwindMax}
                  accent="amber"
                  onPress={onWhirlwind}
                  icon={<Flame className="w-5 h-5" />}
                />
                {/* Skill 2: Spirit Burst */}
                <TouchSkillButton
                  label={t.skillSpiritBurst}
                  cooldown={hud.cooldowns.spiritBurst}
                  maxCooldown={hud.cooldowns.spiritBurstMax}
                  accent="sky"
                  onPress={onSpiritBurst}
                  icon={<Shield className="w-5 h-5" />}
                />
              </div>
              <div className="flex items-center gap-3">
                {/* Dash */}
                <TouchSkillButton
                  label={t.skillDash}
                  cooldown={hud.cooldowns.dash}
                  maxCooldown={hud.cooldowns.dashMax}
                  accent="slate"
                  onPress={onDash}
                  icon={<Wind className="w-5 h-5" />}
                />
                {/* Primary Attack Combo Button */}
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onAttack();
                  }}
                  style={{ touchAction: 'none' }}
                  className="w-20 h-20 rounded-full bg-gradient-to-b from-rose-700/85 to-rose-950/90 active:scale-95 border-2 border-amber-400/70 text-amber-100 flex flex-col items-center justify-center shadow-[0_0_24px_rgba(225,29,72,0.45)] transition-transform cursor-pointer"
                  aria-label={t.skillAttack}
                >
                  <Sword className="w-7 h-7 mb-0.5 text-amber-200" />
                  <span className="text-[10px] font-semibold tracking-wide">
                    {hud.comboStep > 0 ? `${t.comboLabel} ${hud.comboStep}` : t.skillAttack}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* PC Bottom-Center Sleek Skill Bar + Collapsible Hint */
        <div className="relative z-10 flex flex-col items-center gap-2">
          {showHints && (
            <div className="pointer-events-auto bg-[#0b0f18]/85 border border-slate-500/25 rounded-md px-3.5 py-1.5 text-[11px] text-slate-300 flex items-center gap-3">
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

          <div className="pointer-events-auto bg-[#0b0f18]/88 border border-amber-500/25 rounded-xl px-3 py-2 flex items-center gap-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.7)]">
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
      className={`relative overflow-hidden min-w-[82px] px-3 py-1.5 rounded-lg bg-[#111726] border ${borderMap} flex flex-col items-center gap-0.5 transition-colors cursor-pointer`}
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
      className={`relative overflow-hidden w-14 h-14 rounded-full bg-gradient-to-b ${styleMap} active:scale-95 border flex flex-col items-center justify-center shadow-lg transition-transform cursor-pointer`}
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
          <span className="text-xs font-bold tabular-nums">{cooldown.toFixed(1)}</span>
        ) : (
          <>
            {icon}
            <span className="text-[9px] font-medium mt-0.5 leading-none max-w-[48px] truncate">
              {label}
            </span>
          </>
        )}
      </div>
    </button>
  );
}
