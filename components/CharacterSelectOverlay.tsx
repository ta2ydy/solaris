'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronDown,
  ChevronUp,
  Flame,
  Lock,
  MessageSquare,
  ScrollText,
  Shield,
  Sword,
  Zap,
} from 'lucide-react';
import { Language, translations } from '@/lib/i18n';

interface CharacterSelectOverlayProps {
  lang: Language;
  onToggleLanguage: () => void;
  onEnterWorld: () => void;
  onOpenFeedback: () => void;
}

export default function CharacterSelectOverlay({
  lang,
  onToggleLanguage,
  onEnterWorld,
  onOpenFeedback,
}: CharacterSelectOverlayProps) {
  const t = translations[lang];
  const [notesOpen, setNotesOpen] = useState(false);

  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-between gap-3 p-3 sm:p-6 bg-gradient-to-b from-[#070b14]/68 via-[#0a1220]/48 to-[#07090f]/75 overflow-y-auto">
      {/* Top Bar: Title, Feedback & TR / EN Switcher */}
      <div className="flex items-center justify-between max-w-5xl w-full mx-auto gap-2 shrink-0">
        <div className="font-display text-sm sm:text-base font-semibold text-amber-300/90 tracking-wider truncate">
          {t.gameTitle}
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenFeedback}
            className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-md bg-[#0b0f18]/90 hover:bg-[#131a29] border border-slate-500/40 text-[11px] sm:text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5 text-amber-300" />
            <span>{t.feedbackBtn}</span>
          </button>
          <button
            type="button"
            onClick={onToggleLanguage}
            className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-md bg-[#0b0f18]/90 hover:bg-[#131a29] border border-amber-500/40 text-[11px] sm:text-xs font-semibold text-amber-200 transition-colors whitespace-nowrap cursor-pointer"
          >
            {lang === 'en' ? 'TR / EN' : 'EN / TR'}
          </button>
        </div>
      </div>

      {/* Center Content: Hero Select Cards + Collapsible Patch Notes */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-5xl w-full mx-auto my-2 sm:my-auto py-2 sm:py-3 flex flex-col items-center"
      >
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-100 text-center tracking-wide mb-1">
          {t.selectHeroTitle}
        </h1>
        <p className="text-xs sm:text-sm text-slate-300/85 text-center mb-4 sm:mb-5">
          {t.selectHeroSubtitle}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 w-full">
          {/* Slot 1: Bladewarden (Playable Now) */}
          <div className="relative rounded-xl bg-[#0d121f]/95 border-2 border-amber-400/75 p-4 sm:p-5 flex flex-col justify-between shadow-[0_14px_40px_rgba(245,158,11,0.16)]">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-gradient-to-b from-amber-500/25 to-amber-900/40 border border-amber-400/60 flex items-center justify-center">
                  <Sword className="w-5 h-5 sm:w-6 sm:h-6 text-amber-300" />
                </div>
                <span className="text-[11px] font-semibold text-emerald-300 tracking-wide">
                  {t.playableNow}
                </span>
              </div>

              <h2 className="font-display text-lg sm:text-xl font-bold text-amber-200 mb-1">
                {t.classBladewarden}
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed mb-3.5">
                {t.classBladewardenDesc}
              </p>

              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 border-t border-white/10 pt-2.5 mb-4">
                <div className="flex items-center gap-1.5">
                  <Sword className="w-3.5 h-3.5 text-rose-400" />
                  <span>{t.skillWhirlwind}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-sky-400" />
                  <span>{t.skillSpiritBurst}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onEnterWorld}
              className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-display font-bold text-sm tracking-wide shadow-[0_0_24px_rgba(245,158,11,0.35)] transition-all cursor-pointer"
            >
              {t.enterWorldBtn}
            </button>
          </div>

          {/* Slot 2: Shadowblade (Locked - Coming Soon) */}
          <div className="relative rounded-xl bg-[#0a0d16]/85 border border-slate-700/60 p-4 sm:p-5 flex flex-col justify-between opacity-75">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-slate-400" />
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                  <Lock className="w-3 h-3" />
                  {t.comingSoon}
                </span>
              </div>
              <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-300 mb-1">
                {t.classShadowblade}
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                {t.classShadowbladeDesc}
              </p>
            </div>
            <div className="mt-4 py-2 px-3 rounded-lg bg-slate-900/80 border border-slate-800 text-center text-xs font-medium text-slate-500">
              {t.comingSoon}
            </div>
          </div>

          {/* Slot 3: Ashmage (Locked - Coming Soon) */}
          <div className="relative rounded-xl bg-[#0a0d16]/85 border border-slate-700/60 p-4 sm:p-5 flex flex-col justify-between opacity-75">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center">
                  <Flame className="w-5 h-5 text-slate-400" />
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                  <Lock className="w-3 h-3" />
                  {t.comingSoon}
                </span>
              </div>
              <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-300 mb-1">
                {t.classAshmage}
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                {t.classAshmageDesc}
              </p>
            </div>
            <div className="mt-4 py-2 px-3 rounded-lg bg-slate-900/80 border border-slate-800 text-center text-xs font-medium text-slate-500">
              {t.comingSoon}
            </div>
          </div>
        </div>

        {/* Collapsible Patch Notes Card */}
        <div className="w-full mt-3.5 rounded-xl bg-[#0b0f18]/92 border border-amber-500/30 overflow-hidden">
          <button
            type="button"
            onClick={() => setNotesOpen((v) => !v)}
            className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-[#111827]/75 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <ScrollText className="w-4 h-4 text-amber-300 shrink-0" />
              <span className="font-display text-xs sm:text-sm font-semibold text-amber-200 tracking-wide">
                {t.patchNotesTitle}
              </span>
              <span className="text-[11px] text-slate-400">· {t.patchNotesVersion}</span>
            </div>
            {notesOpen ? (
              <ChevronUp className="w-4 h-4 text-amber-300" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {notesOpen && (
            <ul className="px-4 pb-3 pt-1 space-y-1.5 border-t border-white/10 text-[11px] sm:text-xs text-slate-300 list-disc list-inside">
              <li>{t.patchNote1}</li>
              <li>{t.patchNote2}</li>
              <li>{t.patchNote3}</li>
              <li>{t.patchNote4}</li>
            </ul>
          )}
        </div>
      </motion.div>

      {/* Bottom Footer Hint */}
      <div className="text-center text-[11px] text-slate-400 max-w-2xl mx-auto pt-1">
        {t.controlsHintPc}
      </div>
    </div>
  );
}
