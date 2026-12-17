'use client';

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArpgEngine } from '@/lib/game/engine';
import { Language } from '@/lib/i18n';
import {
  ControlPreference,
  FloatingDamageEvent,
  GameBannerEvent,
  GraphicsQuality,
  PlayerHudSnapshot,
} from '@/lib/game/types';
import GameHud from './GameHud';

const INITIAL_HUD: PlayerHudSnapshot = {
  hp: 240,
  maxHp: 240,
  mp: 120,
  maxMp: 120,
  xp: 0,
  maxXp: 150,
  level: 1,
  comboStep: 0,
  inSafeZone: true,
  stonesDestroyed: 0,
  enemiesDefeated: 0,
  cooldowns: {
    dash: 0,
    dashMax: 1.4,
    whirlwind: 0,
    whirlwindMax: 3.6,
    spiritBurst: 0,
    spiritBurstMax: 5.5,
  },
  target: null,
};

const emptySubscribe = () => () => {};
const getTouchSnapshot = () =>
  typeof window !== 'undefined' &&
  ('ontouchstart' in window || navigator.maxTouchPoints > 0);
const getTouchServerSnapshot = () => false;

const subscribeFullscreen = (cb: () => void) => {
  document.addEventListener('fullscreenchange', cb);
  return () => document.removeEventListener('fullscreenchange', cb);
};
const getFullscreenSnapshot = () =>
  typeof document !== 'undefined' && Boolean(document.fullscreenElement);
const getFullscreenServerSnapshot = () => false;

export default function ArpgViewport() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ArpgEngine | null>(null);

  const detectedTouch = useSyncExternalStore(
    emptySubscribe,
    getTouchSnapshot,
    getTouchServerSnapshot,
  );
  const isFullscreen = useSyncExternalStore(
    subscribeFullscreen,
    getFullscreenSnapshot,
    getFullscreenServerSnapshot,
  );

  const [hud, setHud] = useState<PlayerHudSnapshot>(INITIAL_HUD);
  const [damageNumbers, setDamageNumbers] = useState<FloatingDamageEvent[]>([]);
  const [banner, setBanner] = useState<GameBannerEvent | null>(null);
  const [lang, setLang] = useState<Language>('en');
  const [qualityOverride, setQualityOverride] = useState<GraphicsQuality | null>(null);
  const [controlPref, setControlPref] = useState<ControlPreference>('auto');
  const [isMuted, setIsMuted] = useState(false);
  const [showHints, setShowHints] = useState(true);

  const quality: GraphicsQuality =
    qualityOverride ?? (detectedTouch ? 'balanced' : 'high');

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const initialQuality: GraphicsQuality =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0)
        ? 'balanced'
        : 'high';

    const engine = new ArpgEngine(
      container,
      {
        onHudUpdate: (snapshot) => {
          setHud(snapshot);
        },
        onDamageNumber: (evt) => {
          setDamageNumbers((prev) => [...prev.slice(-14), evt]);
          window.setTimeout(() => {
            setDamageNumbers((prev) => prev.filter((item) => item.id !== evt.id));
          }, 920);
        },
        onBanner: (newBanner) => {
          setBanner(newBanner);
          window.setTimeout(() => {
            setBanner((curr) => (curr?.id === newBanner.id ? null : curr));
          }, 2600);
        },
      },
      initialQuality,
    );

    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleToggleQuality = useCallback(() => {
    setQualityOverride((prev) => {
      const current = prev ?? (getTouchSnapshot() ? 'balanced' : 'high');
      const next: GraphicsQuality = current === 'high' ? 'balanced' : 'high';
      engineRef.current?.setGraphicsQuality(next);
      return next;
    });
  }, []);

  const handleToggleLanguage = useCallback(() => {
    setLang((prev) => (prev === 'en' ? 'tr' : 'en'));
  }, []);

  const handleCycleControls = useCallback(() => {
    setControlPref((prev) => {
      if (prev === 'auto') return 'touch';
      if (prev === 'touch') return 'pc';
      return 'auto';
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      engineRef.current?.setMuted(next);
      return next;
    });
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen().catch(() => {});
    } else {
      void document.exitFullscreen().catch(() => {});
    }
  }, []);

  const isTouchActive =
    controlPref === 'touch' || (controlPref === 'auto' && detectedTouch);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#07090f]">
      {/* Dedicated WebGL Mount Container isolated from React HUD */}
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full"
        style={{ touchAction: 'none' }}
      />

      {/* Semantic HUD Overlay */}
      <GameHud
        hud={hud}
        damageNumbers={damageNumbers}
        banner={banner}
        lang={lang}
        quality={quality}
        controlPref={controlPref}
        isTouchActive={isTouchActive}
        isFullscreen={isFullscreen}
        isMuted={isMuted}
        showHints={showHints}
        onToggleLanguage={handleToggleLanguage}
        onToggleQuality={handleToggleQuality}
        onCycleControls={handleCycleControls}
        onToggleFullscreen={handleToggleFullscreen}
        onToggleMute={handleToggleMute}
        onToggleHints={() => setShowHints((s) => !s)}
        onJoystickMove={(x, y) => engineRef.current?.setJoystickInput(x, y)}
        onAttack={() => engineRef.current?.triggerAttack()}
        onDash={() => engineRef.current?.triggerDash()}
        onWhirlwind={() => engineRef.current?.triggerWhirlwind()}
        onSpiritBurst={() => engineRef.current?.triggerSpiritBurst()}
      />
    </main>
  );
}
