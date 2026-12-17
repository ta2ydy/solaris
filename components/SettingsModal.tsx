'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, RotateCcw, Settings, X } from 'lucide-react';
import { Language, translations } from '@/lib/i18n';

interface SettingsModalProps {
  lang: Language;
  level: number;
  gold: number;
  stonesDestroyed: number;
  enemiesDefeated: number;
  onResetProgress: () => void;
  onClose: () => void;
}

export default function SettingsModal({
  lang,
  level,
  gold,
  stonesDestroyed,
  enemiesDefeated,
  onResetProgress,
  onClose,
}: SettingsModalProps) {
  const t = translations[lang];
  const [confirming, setConfirming] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#05070c]/88 flex items-center justify-center p-3 sm:p-5 select-none"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-xl bg-[#0d121f] border border-amber-500/40 shadow-[0_24px_60px_rgba(0,0,0,0.85)] flex flex-col"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#090d16]">
          <div className="flex items-center gap-2 min-w-0">
            <Settings className="w-4 h-4 text-amber-300 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-base font-bold text-amber-200 tracking-wide truncate">
                {t.settingsTitle}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">{t.settingsSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-md bg-slate-900/90 hover:bg-slate-800 border border-white/10 text-slate-300 flex items-center justify-center shrink-0 cursor-pointer"
            aria-label={t.closeBtn}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Compact Saved Progress Summary */}
          <div className="rounded-lg bg-[#090d16] border border-white/10 p-3 grid grid-cols-2 gap-2.5 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px]">{t.levelShort}</span>
              <span className="font-display font-bold text-amber-300 tabular-nums">
                {t.levelShort} {level}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">{t.goldLabel}</span>
              <span className="font-semibold text-amber-200 tabular-nums">{gold}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">{t.spiritStoneName}</span>
              <span className="font-semibold text-sky-300 tabular-nums">{stonesDestroyed}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">{t.cursedOniName}</span>
              <span className="font-semibold text-rose-300 tabular-nums">{enemiesDefeated}</span>
            </div>
          </div>

          {/* Reset Progress with Confirmation */}
          {!confirming ? (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="w-full py-2.5 px-4 rounded-lg bg-rose-950/75 hover:bg-rose-900/80 border border-rose-500/45 text-rose-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {t.resetProgressBtn}
            </button>
          ) : (
            <div className="rounded-lg bg-rose-950/55 border border-rose-500/60 p-3.5 space-y-2.5">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-rose-200">
                    {t.resetConfirmTitle}
                  </div>
                  <p className="text-[11px] text-rose-200/80 mt-0.5 leading-relaxed">
                    {t.resetConfirmDesc}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-white/10 text-xs text-slate-200 cursor-pointer"
                >
                  {t.resetConfirmCancel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirming(false);
                    onClose();
                  }}
                  className="px-3.5 py-1.5 rounded-md bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                >
                  {t.resetConfirmYes}
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
