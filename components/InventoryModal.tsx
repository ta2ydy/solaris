'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  CircleDot,
  Coins,
  Crown,
  Gem,
  Shield,
  Sparkles,
  Sword,
  X,
} from 'lucide-react';
import {
  computeItemStats,
  COSMETIC_AURA_CATALOG,
  CosmeticAuraId,
  EquipmentSlot,
  InventoryItem,
  RARITY_CONFIG,
} from '@/lib/game/gameData';
import { CombatBonuses } from '@/lib/game/types';
import { Language, TranslationStrings, translations } from '@/lib/i18n';

interface InventoryModalProps {
  lang: Language;
  gold: number;
  upgradeStones: number;
  equipped: Record<EquipmentSlot, InventoryItem | null>;
  bag: Array<InventoryItem | null>;
  totalStats: CombatBonuses;
  auraStyle: CosmeticAuraId;
  onSelectAura: (aura: CosmeticAuraId) => void;
  onEquip: (bagIndex: number) => void;
  onUnequip: (slot: EquipmentSlot) => void;
  onSellBagItem: (bagIndex: number) => void;
  onClose: () => void;
}

type SelectedRef =
  | { source: 'equipped'; slot: EquipmentSlot }
  | { source: 'bag'; index: number }
  | null;

export function SlotIcon({ slot, className }: { slot: EquipmentSlot; className?: string }) {
  if (slot === 'weapon') return <Sword className={className} />;
  if (slot === 'armor') return <Shield className={className} />;
  if (slot === 'helmet') return <Crown className={className} />;
  return <CircleDot className={className} />;
}

export default function InventoryModal({
  lang,
  gold,
  upgradeStones,
  equipped,
  bag,
  totalStats,
  auraStyle,
  onSelectAura,
  onEquip,
  onUnequip,
  onSellBagItem,
  onClose,
}: InventoryModalProps) {
  const t = translations[lang];
  const [selected, setSelected] = useState<SelectedRef>({ source: 'equipped', slot: 'weapon' });

  const selectedItem: InventoryItem | null =
    selected?.source === 'equipped'
      ? equipped[selected.slot]
      : selected?.source === 'bag'
        ? bag[selected.index] ?? null
        : null;

  const selectedStats = selectedItem ? computeItemStats(selectedItem) : null;
  const slotsOrder: EquipmentSlot[] = ['weapon', 'armor', 'helmet', 'ring'];

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-2 sm:p-6 bg-black/65 pointer-events-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.16 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90dvh] overflow-y-auto rounded-xl bg-[#0b0f18]/96 border border-amber-500/35 shadow-[0_20px_60px_rgba(0,0,0,0.85)] p-3 sm:p-5 text-slate-100"
      >
        {/* Header */}
        <div className="flex items-start sm:items-center justify-between gap-2 sm:gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center gap-x-4 gap-y-1 flex-wrap min-w-0">
            <h2 className="font-display text-base sm:text-xl font-bold text-amber-200 tracking-wide">
              {t.inventoryTitle}
            </h2>
            <div className="flex items-center gap-2.5 sm:gap-3 text-xs tabular-nums">
              <span className="flex items-center gap-1 text-amber-300 font-semibold">
                <Coins className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
                {gold} {t.goldLabel}
              </span>
              <span className="text-slate-600">·</span>
              <span className="flex items-center gap-1 text-sky-300 font-semibold">
                <Gem className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-400" />
                {upgradeStones} {t.upgradeStoneLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0 cursor-pointer"
            aria-label={t.closeBtn}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main 2-Column Body */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4">
          {/* Left: 4 Equipment Slots + Combat Attributes */}
          <div className="md:col-span-5 flex flex-col gap-3">
            <div>
              <div className="text-xs font-semibold text-slate-300 mb-2">
                {t.equipmentTitle}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {slotsOrder.map((slot) => {
                  const item = equipped[slot];
                  const isSel = selected?.source === 'equipped' && selected.slot === slot;
                  const meta = item ? RARITY_CONFIG[item.rarity] : null;
                  const slotLabel = t[`slot_${slot}` as keyof TranslationStrings];

                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelected({ source: 'equipped', slot })}
                      className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                        item && meta
                          ? `${meta.bgClass} ${meta.borderClass} ${meta.glowCss}`
                          : 'bg-slate-950/80 border-slate-800'
                      } ${isSel ? 'ring-2 ring-amber-400' : ''}`}
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                        <span>{slotLabel}</span>
                        {item && item.plusLevel > 0 && (
                          <span className="font-bold text-amber-300 tabular-nums">
                            +{item.plusLevel}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 min-w-0">
                        <SlotIcon
                          slot={slot}
                          className={`w-4 h-4 shrink-0 ${meta ? meta.textClass : 'text-slate-600'}`}
                        />
                        <span
                          className={`text-xs font-medium truncate ${
                            meta ? meta.textClass : 'text-slate-500'
                          }`}
                        >
                          {item
                            ? t[item.nameKey as keyof TranslationStrings]
                            : t.emptySlotHint}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Total Hero Stats + PvP Power & Weapon Aura Hook */}
            <div className="rounded-lg bg-slate-950/80 border border-white/10 p-3">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-amber-200/90">
                  {t.heroStatsTitle}
                </span>
                <span className="text-[11px] font-bold text-amber-300 tabular-nums">
                  {t.combatPowerLabel}:{' '}
                  {totalStats.attack * 3 +
                    totalStats.defense * 2 +
                    Math.round(totalStats.maxHp * 0.25) +
                    totalStats.critChance * 4}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-y-1.5 gap-x-3 text-xs tabular-nums">
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">{t.statAttack}</span>
                  <span className="font-semibold text-rose-300">+{totalStats.attack}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">{t.statDefense}</span>
                  <span className="font-semibold text-sky-300">+{totalStats.defense}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">{t.statMaxHp}</span>
                  <span className="font-semibold text-emerald-300">+{totalStats.maxHp}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">{t.statCrit}</span>
                  <span className="font-semibold text-amber-300">+{totalStats.critChance}%</span>
                </div>
              </div>

              <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-300" />+{totalStats.weaponPlusLevel}
                </span>
                <div className="flex items-center gap-1.5">
                  {(['tier_auto', 'crimson_aura', 'azure_aura', 'sovereign_gold'] as CosmeticAuraId[]).map(
                    (id) => {
                      const def = COSMETIC_AURA_CATALOG[id];
                      const active = auraStyle === id;
                      const hexStr = `#${def.emissiveHex.toString(16).padStart(6, '0')}`;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => onSelectAura(id)}
                          aria-label={id}
                          style={{
                            backgroundColor: id === 'tier_auto' ? '#334155' : hexStr,
                          }}
                          className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                            active
                              ? 'border-white scale-110 ring-1 ring-amber-300'
                              : 'border-white/30 opacity-75 hover:opacity-100'
                          }`}
                        />
                      );
                    },
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right: 4x5 Grid Bag (20 slots) */}
          <div className="md:col-span-7">
            <div className="text-xs font-semibold text-slate-300 mb-2">{t.bagTitle}</div>
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {bag.map((item, idx) => {
                const isSel = selected?.source === 'bag' && selected.index === idx;
                const meta = item ? RARITY_CONFIG[item.rarity] : null;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelected({ source: 'bag', index: idx })}
                    className={`relative aspect-square rounded-lg border flex flex-col items-center justify-center p-1 transition-all cursor-pointer ${
                      item && meta
                        ? `${meta.bgClass} ${meta.borderClass} ${meta.glowCss}`
                        : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700'
                    } ${isSel ? 'ring-2 ring-amber-400' : ''}`}
                    title={item ? t[item.nameKey as keyof TranslationStrings] : undefined}
                  >
                    {item && meta && (
                      <>
                        <SlotIcon slot={item.slot} className={`w-5 h-5 ${meta.textClass}`} />
                        {item.plusLevel > 0 && (
                          <span className="absolute top-1 right-1 text-[10px] font-bold text-amber-300 tabular-nums leading-none">
                            +{item.plusLevel}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Item Inspector & Actions */}
        <div className="mt-4 pt-3 border-t border-white/10">
          {selectedItem && selectedStats ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/85 border border-white/10 rounded-lg p-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`font-display text-sm font-bold ${
                      RARITY_CONFIG[selectedItem.rarity].textClass
                    }`}
                  >
                    {t[selectedItem.nameKey as keyof TranslationStrings]}
                    {selectedItem.plusLevel > 0 ? ` +${selectedItem.plusLevel}` : ''}
                  </span>
                  <span className="text-xs text-slate-400">
                    {t[`rarity_${selectedItem.rarity}` as keyof TranslationStrings]}
                    {' · '}
                    {t[`slot_${selectedItem.slot}` as keyof TranslationStrings]}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 tabular-nums">
                  {selectedStats.attack > 0 && (
                    <span>
                      {t.statAttack}: <strong className="text-rose-300">+{selectedStats.attack}</strong>
                    </span>
                  )}
                  {selectedStats.defense > 0 && (
                    <span>
                      {t.statDefense}: <strong className="text-sky-300">+{selectedStats.defense}</strong>
                    </span>
                  )}
                  {selectedStats.maxHp > 0 && (
                    <span>
                      {t.statMaxHp}: <strong className="text-emerald-300">+{selectedStats.maxHp}</strong>
                    </span>
                  )}
                  {selectedStats.critChance > 0 && (
                    <span>
                      {t.statCrit}: <strong className="text-amber-300">+{selectedStats.critChance}%</strong>
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {selected?.source === 'bag' && (
                  <>
                    <button
                      type="button"
                      onClick={() => onEquip(selected.index)}
                      className="px-3.5 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer"
                    >
                      {t.equipBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSellBagItem(selected.index);
                        setSelected(null);
                      }}
                      className="px-3 py-1.5 rounded-md bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 text-rose-200 text-xs font-medium transition-colors tabular-nums cursor-pointer"
                    >
                      {t.sellBtn} (+{selectedStats.sellGold})
                    </button>
                  </>
                )}
                {selected?.source === 'equipped' && (
                  <button
                    type="button"
                    onClick={() => onUnequip(selected.slot)}
                    className="px-3.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-medium transition-colors cursor-pointer"
                  >
                    {t.unequipBtn}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-400 py-2 text-center">{t.selectItemHint}</div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
