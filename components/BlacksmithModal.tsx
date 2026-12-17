'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Coins,
  Flame,
  Gem,
  Hammer,
  ScrollText,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  computeItemStats,
  EquipmentSlot,
  InventoryItem,
  RARITY_CONFIG,
  UPGRADE_BOOSTER_CATALOG,
  UPGRADE_TABLE,
  UpgradeBoosterId,
} from '@/lib/game/gameData';
import { Language, TranslationStrings, translations } from '@/lib/i18n';
import { SlotIcon } from './InventoryModal';

export interface UpgradeCandidate {
  source: 'equipped' | 'bag';
  slot?: EquipmentSlot;
  bagIndex?: number;
  item: InventoryItem;
}

export interface UpgradeResultFeedback {
  id: number;
  status: 'success' | 'fail_safe' | 'fail_down';
}

interface BlacksmithModalProps {
  lang: Language;
  gold: number;
  upgradeStones: number;
  boosters: Record<UpgradeBoosterId, number>;
  selectedBooster: UpgradeBoosterId | null;
  equipped: Record<EquipmentSlot, InventoryItem | null>;
  bag: Array<InventoryItem | null>;
  feedback: UpgradeResultFeedback | null;
  onSelectBooster: (id: UpgradeBoosterId | null) => void;
  onAttemptUpgrade: (candidate: UpgradeCandidate) => void;
  onClose: () => void;
}

export default function BlacksmithModal({
  lang,
  gold,
  upgradeStones,
  boosters,
  selectedBooster,
  equipped,
  bag,
  feedback,
  onSelectBooster,
  onAttemptUpgrade,
  onClose,
}: BlacksmithModalProps) {
  const t = translations[lang];

  const candidates = useMemo<UpgradeCandidate[]>(() => {
    const list: UpgradeCandidate[] = [];
    (['weapon', 'armor', 'helmet', 'ring'] as EquipmentSlot[]).forEach((slot) => {
      const it = equipped[slot];
      if (it) list.push({ source: 'equipped', slot, item: it });
    });
    bag.forEach((it, idx) => {
      if (it) list.push({ source: 'bag', bagIndex: idx, item: it });
    });
    return list;
  }, [equipped, bag]);

  const [selectedUid, setSelectedUid] = useState<string | null>(
    candidates[0]?.item.uid ?? null,
  );

  const selectedCandidate =
    candidates.find((c) => c.item.uid === selectedUid) ?? candidates[0] ?? null;

  const selectedItem = selectedCandidate?.item ?? null;
  const nextRule =
    selectedItem && selectedItem.plusLevel < 9
      ? UPGRADE_TABLE[selectedItem.plusLevel]
      : null;

  const activeBooster =
    selectedBooster && boosters[selectedBooster] > 0
      ? UPGRADE_BOOSTER_CATALOG[selectedBooster]
      : null;
  const effectiveSuccessRate = nextRule
    ? Math.min(100, nextRule.successRate + (activeBooster?.successRateBonus ?? 0))
    : 0;
  const isProtected = Boolean(
    !nextRule?.downgradeOnFail || activeBooster?.preventDowngrade,
  );

  const currentStats = selectedItem ? computeItemStats(selectedItem) : null;
  const nextStats =
    selectedItem && nextRule
      ? computeItemStats({ ...selectedItem, plusLevel: selectedItem.plusLevel + 1 })
      : null;

  const canAffordGold = nextRule ? gold >= nextRule.goldCost : false;
  const canAffordStones = nextRule ? upgradeStones >= nextRule.stoneCost : false;

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-2 sm:p-6 bg-black/70 pointer-events-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.16 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90dvh] overflow-y-auto rounded-xl bg-[#0b0f18]/96 border border-amber-500/45 shadow-[0_24px_64px_rgba(0,0,0,0.88)] p-3 sm:p-5 text-slate-100"
      >
        {/* Header */}
        <div className="pb-3 border-b border-white/10">
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-amber-950/80 border border-amber-400/50 flex items-center justify-center shrink-0">
                <Hammer className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-base sm:text-lg font-bold text-amber-200 leading-tight truncate">
                  {t.blacksmithTitle}
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-400 line-clamp-2 sm:line-clamp-none">
                  {t.blacksmithSubtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden sm:flex items-center gap-3 text-xs tabular-nums">
                <span className="flex items-center gap-1 text-amber-300 font-semibold">
                  <Coins className="w-4 h-4 text-amber-400" />
                  {gold}
                </span>
                <span className="flex items-center gap-1 text-sky-300 font-semibold">
                  <Gem className="w-4 h-4 text-sky-400" />
                  {upgradeStones}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 cursor-pointer"
                aria-label={t.closeBtn}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex sm:hidden items-center gap-4 text-xs tabular-nums mt-2 pt-2 border-t border-white/5">
            <span className="flex items-center gap-1 text-amber-300 font-semibold">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              {gold} {t.goldLabel}
            </span>
            <span className="flex items-center gap-1 text-sky-300 font-semibold">
              <Gem className="w-3.5 h-3.5 text-sky-400" />
              {upgradeStones} {t.upgradeStoneLabel}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 mt-3 sm:mt-4">
          {/* Left: Selectable Gear List */}
          <div className="md:col-span-5 flex flex-col gap-2 max-h-44 sm:max-h-72 md:max-h-80 overflow-y-auto pr-1">
            <div className="text-xs font-semibold text-slate-300 mb-0.5">
              {t.selectUpgradeItem}
            </div>
            {candidates.map((cand) => {
              const meta = RARITY_CONFIG[cand.item.rarity];
              const isSelected = selectedCandidate?.item.uid === cand.item.uid;
              return (
                <button
                  key={cand.item.uid}
                  type="button"
                  onClick={() => setSelectedUid(cand.item.uid)}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-left transition-all cursor-pointer ${
                    meta.bgClass
                  } ${meta.borderClass} ${isSelected ? 'ring-2 ring-amber-400' : ''}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <SlotIcon slot={cand.item.slot} className={`w-4 h-4 shrink-0 ${meta.textClass}`} />
                    <div className="min-w-0">
                      <div className={`text-xs font-semibold truncate ${meta.textClass}`}>
                        {t[cand.item.nameKey as keyof TranslationStrings]}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {cand.source === 'equipped' ? t.equippedTag : t[`slot_${cand.item.slot}` as keyof TranslationStrings]}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-amber-300 tabular-nums shrink-0">
                    +{cand.item.plusLevel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Forge Anvil Upgrade Panel */}
          <div className="md:col-span-7 rounded-xl bg-slate-950/90 border border-white/10 p-4 flex flex-col justify-between">
            {selectedItem && currentStats ? (
              <>
                <div>
                  {/* Selected Item Title + Level Transition */}
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                    <div>
                      <div
                        className={`font-display text-base font-bold ${
                          RARITY_CONFIG[selectedItem.rarity].textClass
                        }`}
                      >
                        {t[selectedItem.nameKey as keyof TranslationStrings]}
                      </div>
                      <div className="text-xs text-slate-400">
                        {t[`rarity_${selectedItem.rarity}` as keyof TranslationStrings]} ·{' '}
                        {t[`slot_${selectedItem.slot}` as keyof TranslationStrings]}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 font-display text-base font-bold tabular-nums">
                      <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-200">
                        +{selectedItem.plusLevel}
                      </span>
                      {nextRule && (
                        <>
                          <ArrowRight className="w-4 h-4 text-amber-400" />
                          <span className="px-2 py-0.5 rounded bg-amber-950/80 border border-amber-400/60 text-amber-300">
                            +{nextRule.targetLevel}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Stat Comparison */}
                  <div className="grid grid-cols-2 gap-2.5 my-3 text-xs tabular-nums">
                    {(currentStats.attack > 0 || (nextStats?.attack ?? 0) > 0) && (
                      <StatDelta
                        label={t.statAttack}
                        curr={`+${currentStats.attack}`}
                        next={nextStats ? `+${nextStats.attack}` : undefined}
                      />
                    )}
                    {(currentStats.defense > 0 || (nextStats?.defense ?? 0) > 0) && (
                      <StatDelta
                        label={t.statDefense}
                        curr={`+${currentStats.defense}`}
                        next={nextStats ? `+${nextStats.defense}` : undefined}
                      />
                    )}
                    {(currentStats.maxHp > 0 || (nextStats?.maxHp ?? 0) > 0) && (
                      <StatDelta
                        label={t.statMaxHp}
                        curr={`+${currentStats.maxHp}`}
                        next={nextStats ? `+${nextStats.maxHp}` : undefined}
                      />
                    )}
                    {(currentStats.critChance > 0 || (nextStats?.critChance ?? 0) > 0) && (
                      <StatDelta
                        label={t.statCrit}
                        curr={`+${currentStats.critChance}%`}
                        next={nextStats ? `+${nextStats.critChance}%` : undefined}
                      />
                    )}
                  </div>

                  {/* Feedback Banner */}
                  {feedback && (
                    <motion.div
                      key={feedback.id}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`mb-3 px-3 py-2 rounded-md border text-xs font-semibold text-center ${
                        feedback.status === 'success'
                          ? 'bg-emerald-950/80 border-emerald-400/60 text-emerald-200'
                          : feedback.status === 'fail_safe'
                            ? 'bg-slate-900 border-amber-500/40 text-amber-200'
                            : 'bg-rose-950/80 border-rose-500/50 text-rose-200'
                      }`}
                    >
                      {feedback.status === 'success'
                        ? t.upgradeSuccessMsg
                        : feedback.status === 'fail_safe'
                          ? t.upgradeFailSafeMsg
                          : t.upgradeFailDownMsg}
                    </motion.div>
                  )}
                </div>

                {nextRule ? (
                  <div className="space-y-2.5 pt-2 border-t border-white/10">
                    {/* Optional Upgrade Helpers (Metin2 Scrolls & Future Shop/Ad Hook) */}
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-300 mb-1.5">
                        <span className="font-semibold flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                          {t.boosterSectionTitle}
                        </span>
                        <span className="text-[10px] text-slate-400">{t.boosterFutureSlotHint}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {(['blessing_scroll', 'blacksmith_manual'] as UpgradeBoosterId[]).map(
                          (bId) => {
                            const def = UPGRADE_BOOSTER_CATALOG[bId];
                            const owned = boosters[bId] ?? 0;
                            const isActive = activeBooster?.id === bId;
                            const isManual = bId === 'blacksmith_manual';
                            return (
                              <button
                                key={bId}
                                type="button"
                                disabled={owned <= 0}
                                onClick={() => onSelectBooster(isActive ? null : bId)}
                                className={`p-2 rounded-lg border text-left transition-all ${
                                  owned <= 0
                                    ? 'bg-slate-900/50 border-slate-800/80 opacity-55 cursor-not-allowed'
                                    : isActive
                                      ? isManual
                                        ? 'bg-purple-950/70 border-purple-400 ring-1 ring-purple-400 cursor-pointer'
                                        : 'bg-emerald-950/70 border-emerald-400 ring-1 ring-emerald-400 cursor-pointer'
                                      : 'bg-slate-900/80 border-slate-700 hover:border-slate-500 cursor-pointer'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span
                                    className={`text-[11px] font-semibold flex items-center gap-1 truncate ${
                                      isManual ? 'text-purple-200' : 'text-emerald-200'
                                    }`}
                                  >
                                    {isManual ? (
                                      <BookOpen className="w-3.5 h-3.5 shrink-0" />
                                    ) : (
                                      <ScrollText className="w-3.5 h-3.5 shrink-0" />
                                    )}
                                    <span className="truncate">
                                      {t[def.nameKey as keyof TranslationStrings]}
                                    </span>
                                  </span>
                                  <span className="text-[10px] font-bold text-slate-300 tabular-nums shrink-0">
                                    x{owned}
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-400 truncate mt-0.5">
                                  {t[def.descKey as keyof TranslationStrings]}
                                </div>
                              </button>
                            );
                          },
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-slate-400">{t.successRateLabel}</span>
                      <span
                        className={`font-bold tabular-nums ${
                          effectiveSuccessRate >= 75
                            ? 'text-emerald-300'
                            : effectiveSuccessRate >= 45
                              ? 'text-amber-300'
                              : 'text-rose-300'
                        }`}
                      >
                        {effectiveSuccessRate}%
                        {activeBooster && activeBooster.successRateBonus > 0 && (
                          <span className="ml-1 text-[10px] text-purple-300">
                            (+{activeBooster.successRateBonus}%)
                          </span>
                        )}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">{t.upgradeCostLabel}</span>
                      <div className="flex items-center gap-3 tabular-nums font-semibold">
                        <span
                          className={`flex items-center gap-1 ${
                            canAffordGold ? 'text-amber-300' : 'text-rose-400'
                          }`}
                        >
                          <Coins className="w-3.5 h-3.5" />
                          {nextRule.goldCost}
                        </span>
                        <span
                          className={`flex items-center gap-1 ${
                            canAffordStones ? 'text-sky-300' : 'text-rose-400'
                          }`}
                        >
                          <Gem className="w-3.5 h-3.5" />
                          {nextRule.stoneCost}
                        </span>
                      </div>
                    </div>

                    <p
                      className={`text-[11px] ${
                        isProtected && activeBooster ? 'text-emerald-300' : 'text-slate-400'
                      }`}
                    >
                      {isProtected ? t.safeUpgradeNote : t.downgradeWarning}
                    </p>

                    <button
                      type="button"
                      disabled={!canAffordGold || !canAffordStones}
                      onClick={() => selectedCandidate && onAttemptUpgrade(selectedCandidate)}
                      className={`w-full py-2.5 px-4 rounded-lg font-display font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-all ${
                        canAffordGold && canAffordStones
                          ? 'bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 shadow-[0_0_20px_rgba(245,158,11,0.3)] cursor-pointer'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <Flame className="w-4 h-4" />
                      {t.upgradeBtn} (+{nextRule.targetLevel})
                    </button>
                  </div>
                ) : (
                  <div className="py-4 text-center text-xs font-display font-bold text-amber-300 border-t border-white/10">
                    {t.maxLevelReached}
                  </div>
                )}
              </>
            ) : (
              <div className="text-xs text-slate-400 text-center my-auto">
                {t.selectItemHint}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function StatDelta({
  label,
  curr,
  next,
}: {
  label: string;
  curr: string;
  next?: string;
}) {
  return (
    <div className="flex items-center justify-between bg-slate-900/70 border border-white/5 rounded px-2.5 py-1.5">
      <span className="text-slate-400">{label}</span>
      <span className="font-semibold text-slate-200">
        {curr}
        {next && <span className="text-emerald-300 ml-1">→ {next}</span>}
      </span>
    </div>
  );
}
