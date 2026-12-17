'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, MessageSquare, Star, X } from 'lucide-react';
import { Language, translations } from '@/lib/i18n';

export type FeedbackCategory = 'combat' | 'visuals' | 'mobile' | 'progression';

interface FeedbackModalProps {
  lang: Language;
  onClose: () => void;
}

const FEEDBACK_STORAGE_KEY = 'ashen_metin_feedback_v1';

export default function FeedbackModal({ lang, onClose }: FeedbackModalProps) {
  const t = translations[lang];

  const [rating, setRating] = useState<number>(5);
  const [category, setCategory] = useState<FeedbackCategory>('combat');
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const categories: { id: FeedbackCategory; label: string }[] = [
    { id: 'combat', label: t.feedbackCatCombat },
    { id: 'visuals', label: t.feedbackCatVisuals },
    { id: 'mobile', label: t.feedbackCatMobile },
    { id: 'progression', label: t.feedbackCatProgression },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entry = {
      rating,
      category,
      note: note.trim(),
      lang,
      timestamp: new Date().toISOString(),
    };

    try {
      const existingRaw = window.localStorage.getItem(FEEDBACK_STORAGE_KEY);
      const existing = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : [];
      const next = Array.isArray(existing) ? [...existing.slice(-19), entry] : [entry];
      window.localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(next));
      console.info('[Ashen Metin Feedback]', entry);
    } catch {
      // Ignore storage quota errors
    }

    setSubmitted(true);
  };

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
        className="w-full max-w-md rounded-xl bg-[#0d121f] border border-amber-500/40 shadow-[0_24px_60px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col max-h-[92dvh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#090d16]">
          <div className="flex items-center gap-2 min-w-0">
            <MessageSquare className="w-4 h-4 text-amber-300 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-base font-bold text-amber-200 tracking-wide truncate">
                {t.feedbackTitle}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">{t.feedbackSubtitle}</p>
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

        {submitted ? (
          <div className="p-6 flex flex-col items-center text-center gap-3">
            <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-400/50 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-emerald-300" />
            </div>
            <h3 className="font-display text-base font-bold text-emerald-200">
              {t.feedbackThanksTitle}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed max-w-xs">
              {t.feedbackThanksDesc}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-display font-bold text-xs tracking-wide cursor-pointer"
            >
              {t.closeBtn}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-4 space-y-4 overflow-y-auto">
            {/* Field 1: Star Rating */}
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                {t.feedbackRatingLabel}
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((value) => {
                  const active = value <= rating;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-500/20 border-amber-400/70 text-amber-300'
                          : 'bg-[#090d16] border-white/10 text-slate-500 hover:text-slate-300'
                      }`}
                      aria-label={`${value} / 5`}
                    >
                      <Star className={`w-4 h-4 ${active ? 'fill-amber-400' : ''}`} />
                    </button>
                  );
                })}
                <span className="ml-2 text-xs font-semibold text-amber-300 tabular-nums">
                  {rating}/5
                </span>
              </div>
            </div>

            {/* Field 2: Category */}
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                {t.feedbackCategoryLabel}
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {categories.map((cat) => {
                  const selected = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`px-2.5 py-2 rounded-lg border text-xs font-medium text-left transition-colors cursor-pointer ${
                        selected
                          ? 'bg-amber-500/18 border-amber-400/75 text-amber-200'
                          : 'bg-[#090d16] border-white/10 text-slate-300 hover:border-slate-500/50'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Field 3: Short Note */}
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                {t.feedbackNoteLabel}
              </label>
              <textarea
                rows={3}
                maxLength={280}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t.feedbackNotePlaceholder}
                className="w-full rounded-lg bg-[#090d16] border border-white/15 focus:border-amber-400/70 focus:outline-none px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 text-xs font-medium text-slate-300 cursor-pointer"
              >
                {t.closeBtn}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-display font-bold text-xs tracking-wide cursor-pointer"
              >
                {t.feedbackSubmitBtn}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}
