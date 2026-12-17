'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { RotateCw, Smartphone } from 'lucide-react';
import { ArpgEngine } from '@/lib/game/engine';
import {
  clearPlayerSave,
  computeItemStats,
  CosmeticAuraId,
  createDefaultPlayerSave,
  EquipmentSlot,
  InventoryItem,
  loadPlayerSave,
  PlayerSaveData,
  resolveUpgradeAttempt,
  savePlayerState,
  UPGRADE_TABLE,
  UpgradeBoosterId,
} from '@/lib/game/gameData';
import {
  CombatBonuses,
  ControlPreference,
  FloatingDamageEvent,
  GameBannerEvent,
  GraphicsQuality,
  LootNotification,
  PlayerHudSnapshot,
} from '@/lib/game/types';
import { Language, translations } from '@/lib/i18n';
import BlacksmithModal, {
  UpgradeCandidate,
  UpgradeResultFeedback,
} from './BlacksmithModal';
import CharacterSelectOverlay from './CharacterSelectOverlay';
import FeedbackModal from './FeedbackModal';
import GameHud from './GameHud';
import InventoryModal from './InventoryModal';
import SettingsModal from './SettingsModal';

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
  nearBlacksmith: false,
  nearbyLoot: null,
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
  bossOverhead: null,
};

const emptySubscribe = () => () => {};
const getTouchSnapshot = () =>
  typeof window !== 'undefined' &&
  ('ontouchstart' in window || navigator.maxTouchPoints > 0);
const getTouchServerSnapshot = () => false;

const subscribeViewport = (cb: () => void) => {
  window.addEventListener('resize', cb);
  window.addEventListener('orientationchange', cb);
  return () => {
    window.removeEventListener('resize', cb);
    window.removeEventListener('orientationchange', cb);
  };
};
const getPortraitMobileSnapshot = () =>
  typeof window !== 'undefined' &&
  getTouchSnapshot() &&
  window.innerHeight > window.innerWidth;
const getPortraitMobileServerSnapshot = () => false;

const subscribeFullscreen = (cb: () => void) => {
  document.addEventListener('fullscreenchange', cb);
  return () => document.removeEventListener('fullscreenchange', cb);
};
const getFullscreenSnapshot = () =>
  typeof document !== 'undefined' && Boolean(document.fullscreenElement);
const getFullscreenServerSnapshot = () => false;

export default function ArpgViewport() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  if (!isClient) {
    return <main className="relative w-screen h-dvh overflow-hidden bg-[#07090f]" />;
  }

  return <ArpgViewportSession />;
}

function ArpgViewportSession() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ArpgEngine | null>(null);
  const lootNotifyIdRef = useRef(1);
  const feedbackIdRef = useRef(1);

  const [initialSave] = useState<PlayerSaveData>(() => loadPlayerSave());
  const initialProgressRef = useRef({
    level: initialSave.level,
    xp: initialSave.xp,
    maxXp: initialSave.maxXp,
    stonesDestroyed: initialSave.stonesDestroyed,
    enemiesDefeated: initialSave.enemiesDefeated,
  });

  const detectedTouch = useSyncExternalStore(
    emptySubscribe,
    getTouchSnapshot,
    getTouchServerSnapshot,
  );
  const isPortraitMobile = useSyncExternalStore(
    subscribeViewport,
    getPortraitMobileSnapshot,
    getPortraitMobileServerSnapshot,
  );
  const isFullscreen = useSyncExternalStore(
    subscribeFullscreen,
    getFullscreenSnapshot,
    getFullscreenServerSnapshot,
  );

  const [worldEntered, setWorldEntered] = useState(false);
  const [hud, setHud] = useState<PlayerHudSnapshot>(() => ({
    ...INITIAL_HUD,
    level: initialSave.level,
    xp: initialSave.xp,
    maxXp: initialSave.maxXp,
    stonesDestroyed: initialSave.stonesDestroyed,
    enemiesDefeated: initialSave.enemiesDefeated,
  }));
  const [damageNumbers, setDamageNumbers] = useState<FloatingDamageEvent[]>([]);
  const [banner, setBanner] = useState<GameBannerEvent | null>(null);
  const [lootNotifications, setLootNotifications] = useState<LootNotification[]>([]);
  const [lang, setLang] = useState<Language>(initialSave.lang);
  const [qualityOverride, setQualityOverride] = useState<GraphicsQuality | null>(null);
  const [controlPref, setControlPref] = useState<ControlPreference>('auto');
  const [isMuted, setIsMuted] = useState(false);
  const [showHints, setShowHints] = useState(true);

  // Metin2 PvP Persistent RPG State: Yang, Upgrade Stones, Boosters, Equipped Gear, 4x5 Bag, Aura
  const [gold, setGold] = useState(initialSave.gold);
  const [upgradeStones, setUpgradeStones] = useState(initialSave.upgradeStones);
  const [boosters, setBoosters] = useState<Record<UpgradeBoosterId, number>>(
    initialSave.boosters,
  );
  const [selectedBooster, setSelectedBooster] = useState<UpgradeBoosterId | null>(null);
  const [equipped, setEquipped] = useState<Record<EquipmentSlot, InventoryItem | null>>(
    initialSave.equipped,
  );
  const [bag, setBag] = useState<Array<InventoryItem | null>>(initialSave.bag);
  const [auraStyle, setAuraStyle] = useState<CosmeticAuraId>(initialSave.auraStyle);

  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [blacksmithOpen, setBlacksmithOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [upgradeFeedback, setUpgradeFeedback] = useState<UpgradeResultFeedback | null>(null);

  const bagRef = useRef(bag);
  useEffect(() => {
    bagRef.current = bag;
  }, [bag]);

  // Persist RPG progression smoothly to localStorage
  useEffect(() => {
    savePlayerState({
      version: 1,
      level: hud.level,
      xp: hud.xp,
      maxXp: hud.maxXp,
      stonesDestroyed: hud.stonesDestroyed,
      enemiesDefeated: hud.enemiesDefeated,
      gold,
      upgradeStones,
      boosters,
      equipped,
      bag,
      auraStyle,
      lang,
    });
  }, [
    hud.level,
    hud.xp,
    hud.maxXp,
    hud.stonesDestroyed,
    hud.enemiesDefeated,
    gold,
    upgradeStones,
    boosters,
    equipped,
    bag,
    auraStyle,
    lang,
  ]);

  const quality: GraphicsQuality =
    qualityOverride ?? (detectedTouch ? 'balanced' : 'high');

  const totalStats = useMemo<CombatBonuses>(() => {
    let attack = 0;
    let defense = 0;
    let maxHp = 0;
    let critChance = 0;

    (['weapon', 'armor', 'helmet', 'ring'] as EquipmentSlot[]).forEach((slot) => {
      const item = equipped[slot];
      if (!item) return;
      const s = computeItemStats(item);
      attack += s.attack;
      defense += s.defense;
      maxHp += s.maxHp;
      critChance += s.critChance;
    });

    return {
      attack,
      defense,
      maxHp,
      critChance,
      weaponPlusLevel: equipped.weapon?.plusLevel ?? 0,
      auraStyle,
    };
  }, [equipped, auraStyle]);

  const pushLootNotification = useCallback((note: Omit<LootNotification, 'id'>) => {
    const id = lootNotifyIdRef.current++;
    setLootNotifications((prev) => [...prev.slice(-4), { ...note, id }]);
    window.setTimeout(() => {
      setLootNotifications((prev) => prev.filter((item) => item.id !== id));
    }, 2600);
  }, []);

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
        onLootPickup: (loot) => {
          if (loot.kind === 'gold') {
            const amt = loot.amount ?? 15;
            setGold((g) => g + amt);
            pushLootNotification({ kind: 'gold', amount: amt });
            return true;
          }
          if (loot.kind === 'upgrade_stone') {
            const amt = loot.amount ?? 1;
            setUpgradeStones((s) => s + amt);
            pushLootNotification({ kind: 'upgrade_stone', amount: amt });
            return true;
          }
          if (loot.kind === 'booster' && loot.boosterId) {
            const bId = loot.boosterId;
            setBoosters((prev) => ({ ...prev, [bId]: (prev[bId] ?? 0) + 1 }));
            pushLootNotification({ kind: 'booster', boosterId: bId });
            return true;
          }
          if (loot.kind === 'equipment' && loot.item) {
            const emptyIdx = bagRef.current.findIndex((slot) => slot === null);
            if (emptyIdx === -1) {
              pushLootNotification({ kind: 'bag_full' });
              return false;
            }
            const nextBag = [...bagRef.current];
            nextBag[emptyIdx] = loot.item;
            bagRef.current = nextBag;
            setBag(nextBag);
            pushLootNotification({ kind: 'equipment', item: loot.item });
            return true;
          }
          return false;
        },
        onInteractBlacksmith: () => {
          setInventoryOpen(false);
          setUpgradeFeedback(null);
          setBlacksmithOpen(true);
        },
        onToggleInventoryKey: () => {
          setBlacksmithOpen(false);
          setInventoryOpen((open) => !open);
        },
      },
      initialQuality,
      initialProgressRef.current,
    );

    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [pushLootNotification]);

  // Keep engine synced with Equipment Combat Bonuses & Weapon +4..+9 / Cosmetic Aura
  useEffect(() => {
    engineRef.current?.setCombatBonuses(totalStats);
  }, [totalStats]);

  // Pause movement/combat while any modal or Portrait Rotation lock is active
  useEffect(() => {
    engineRef.current?.setModalOpen(
      inventoryOpen || blacksmithOpen || settingsOpen || feedbackOpen || isPortraitMobile,
    );
  }, [inventoryOpen, blacksmithOpen, settingsOpen, feedbackOpen, isPortraitMobile]);

  // Escape key closes active modal or opens Settings/Pause menu
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Escape') return;
      if (feedbackOpen) {
        setFeedbackOpen(false);
        return;
      }
      if (settingsOpen) {
        setSettingsOpen(false);
        return;
      }
      if (inventoryOpen) {
        setInventoryOpen(false);
        return;
      }
      if (blacksmithOpen) {
        setBlacksmithOpen(false);
        return;
      }
      if (worldEntered) {
        setSettingsOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [worldEntered, inventoryOpen, blacksmithOpen, settingsOpen, feedbackOpen]);

  const handleEnterWorld = useCallback(() => {
    setWorldEntered(true);
    engineRef.current?.setWorldEntered(true);
  }, []);

  const handleResetProgress = useCallback(() => {
    clearPlayerSave();
    const fresh = createDefaultPlayerSave();
    setGold(fresh.gold);
    setUpgradeStones(fresh.upgradeStones);
    setBoosters(fresh.boosters);
    setSelectedBooster(null);
    setEquipped(fresh.equipped);
    setBag(fresh.bag);
    setAuraStyle(fresh.auraStyle);
    setInventoryOpen(false);
    setBlacksmithOpen(false);
    setSettingsOpen(false);
    engineRef.current?.resetProgress();

    const bannerId = feedbackIdRef.current++;
    setBanner({ id: bannerId, key: 'progressResetSuccess', tone: 'gold' });
    window.setTimeout(() => {
      setBanner((curr) => (curr?.id === bannerId ? null : curr));
    }, 2600);
  }, []);

  const handleEquipFromBag = useCallback(
    (bagIndex: number) => {
      const itemToEquip = bag[bagIndex];
      if (!itemToEquip) return;
      const targetSlot = itemToEquip.slot;
      const currentlyEquipped = equipped[targetSlot];

      setEquipped((prev) => ({
        ...prev,
        [targetSlot]: itemToEquip,
      }));
      setBag((prev) => {
        const next = [...prev];
        next[bagIndex] = currentlyEquipped;
        return next;
      });
    },
    [bag, equipped],
  );

  const handleUnequip = useCallback(
    (slot: EquipmentSlot) => {
      const item = equipped[slot];
      if (!item) return;
      const emptyIdx = bag.findIndex((b) => b === null);
      if (emptyIdx === -1) {
        pushLootNotification({ kind: 'bag_full' });
        return;
      }
      setBag((prev) => {
        const next = [...prev];
        next[emptyIdx] = item;
        return next;
      });
      setEquipped((prev) => ({
        ...prev,
        [slot]: null,
      }));
    },
    [bag, equipped, pushLootNotification],
  );

  const handleSellBagItem = useCallback(
    (bagIndex: number) => {
      const item = bag[bagIndex];
      if (!item) return;
      const stats = computeItemStats(item);
      setGold((g) => g + stats.sellGold);
      setBag((prev) => {
        const next = [...prev];
        next[bagIndex] = null;
        return next;
      });
    },
    [bag],
  );

  const handleAttemptUpgrade = useCallback(
    (candidate: UpgradeCandidate) => {
      const item = candidate.item;
      if (item.plusLevel >= 9) return;
      const rule = UPGRADE_TABLE[item.plusLevel];
      if (!rule) return;
      if (gold < rule.goldCost || upgradeStones < rule.stoneCost) return;

      const activeBoosterId =
        selectedBooster && (boosters[selectedBooster] ?? 0) > 0
          ? selectedBooster
          : null;

      const outcome = resolveUpgradeAttempt(item, activeBoosterId);
      if (!outcome) return;

      setGold((g) => g - rule.goldCost);
      setUpgradeStones((s) => s - rule.stoneCost);

      if (activeBoosterId) {
        const remaining = (boosters[activeBoosterId] ?? 1) - 1;
        setBoosters((prev) => ({
          ...prev,
          [activeBoosterId]: Math.max(0, remaining),
        }));
        if (remaining <= 0) {
          setSelectedBooster(null);
        }
      }

      const updatedItem: InventoryItem = {
        ...item,
        plusLevel: outcome.nextPlusLevel,
      };

      if (candidate.source === 'equipped' && candidate.slot) {
        setEquipped((prev) => ({
          ...prev,
          [candidate.slot!]: updatedItem,
        }));
      } else if (candidate.source === 'bag' && candidate.bagIndex !== undefined) {
        setBag((prev) => {
          const next = [...prev];
          next[candidate.bagIndex!] = updatedItem;
          return next;
        });
      }

      engineRef.current?.playForgeEffect(outcome.status === 'success');
      setUpgradeFeedback({
        id: feedbackIdRef.current++,
        status: outcome.status,
      });
    },
    [gold, upgradeStones, selectedBooster, boosters],
  );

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

  const bagCount = useMemo(
    () => bag.filter((item) => item !== null).length,
    [bag],
  );

  const t = translations[lang];

  return (
    <main className="relative w-screen h-dvh overflow-hidden bg-[#07090f]">
      {/* Dedicated WebGL Mount Container isolated from React HUD */}
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full"
        style={{ touchAction: 'none' }}
      />

      {!worldEntered && (
        <CharacterSelectOverlay
          lang={lang}
          onToggleLanguage={handleToggleLanguage}
          onEnterWorld={handleEnterWorld}
          onOpenFeedback={() => setFeedbackOpen(true)}
        />
      )}

      {worldEntered && (
        <GameHud
          hud={hud}
          gold={gold}
          upgradeStones={upgradeStones}
          bagCount={bagCount}
          lootNotifications={lootNotifications}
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
          onOpenInventory={() => {
            setBlacksmithOpen(false);
            setSettingsOpen(false);
            setInventoryOpen((o) => !o);
          }}
          onOpenBlacksmith={() => {
            setInventoryOpen(false);
            setSettingsOpen(false);
            setUpgradeFeedback(null);
            setBlacksmithOpen(true);
          }}
          onOpenSettings={() => {
            setInventoryOpen(false);
            setBlacksmithOpen(false);
            setFeedbackOpen(false);
            setSettingsOpen(true);
          }}
          onOpenFeedback={() => {
            setInventoryOpen(false);
            setBlacksmithOpen(false);
            setSettingsOpen(false);
            setFeedbackOpen(true);
          }}
          onPickupLoot={() => engineRef.current?.collectNearestLoot()}
          onJoystickMove={(x, y) => engineRef.current?.setJoystickInput(x, y)}
          onAttack={() => engineRef.current?.triggerAttack()}
          onDash={() => engineRef.current?.triggerDash()}
          onWhirlwind={() => engineRef.current?.triggerWhirlwind()}
          onSpiritBurst={() => engineRef.current?.triggerSpiritBurst()}
        />
      )}

      {worldEntered && inventoryOpen && (
        <InventoryModal
          lang={lang}
          gold={gold}
          upgradeStones={upgradeStones}
          equipped={equipped}
          bag={bag}
          totalStats={totalStats}
          auraStyle={auraStyle}
          onSelectAura={setAuraStyle}
          onEquip={handleEquipFromBag}
          onUnequip={handleUnequip}
          onSellBagItem={handleSellBagItem}
          onClose={() => setInventoryOpen(false)}
        />
      )}

      {worldEntered && blacksmithOpen && (
        <BlacksmithModal
          lang={lang}
          gold={gold}
          upgradeStones={upgradeStones}
          boosters={boosters}
          selectedBooster={selectedBooster}
          equipped={equipped}
          bag={bag}
          feedback={upgradeFeedback}
          onSelectBooster={setSelectedBooster}
          onAttemptUpgrade={handleAttemptUpgrade}
          onClose={() => setBlacksmithOpen(false)}
        />
      )}

      {worldEntered && settingsOpen && (
        <SettingsModal
          lang={lang}
          level={hud.level}
          gold={gold}
          stonesDestroyed={hud.stonesDestroyed}
          enemiesDefeated={hud.enemiesDefeated}
          onResetProgress={handleResetProgress}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {feedbackOpen && (
        <FeedbackModal lang={lang} onClose={() => setFeedbackOpen(false)} />
      )}

      {isPortraitMobile && (
        <div className="fixed inset-0 z-50 bg-[#07090f]/96 flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-xs w-full rounded-xl bg-[#0d121f] border border-amber-500/40 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.85)] flex flex-col items-center gap-4">
            <div className="relative w-16 h-16 rounded-xl bg-amber-500/10 border border-amber-400/40 flex items-center justify-center">
              <Smartphone className="w-8 h-8 text-amber-300 -rotate-90" />
              <RotateCw className="w-4 h-4 text-amber-200 absolute -top-1.5 -right-1.5" />
            </div>
            <div className="font-display text-sm font-semibold tracking-wider text-amber-300/90">
              {t.gameTitle}
            </div>
            <p className="text-sm font-medium text-slate-100 leading-relaxed">
              {t.rotateDeviceNotice}
            </p>
            <button
              type="button"
              onClick={handleToggleLanguage}
              className="mt-1 h-9 px-4 rounded-md bg-[#111726] hover:bg-[#192238] border border-amber-500/35 text-xs font-semibold text-amber-200 transition-colors cursor-pointer"
            >
              {lang === 'en' ? 'TR / EN' : 'EN / TR'}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
