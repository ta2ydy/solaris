export type Language = 'en' | 'tr';

export interface TranslationStrings {
  gameTitle: string;
  heroName: string;
  heroClass: string;
  levelShort: string;
  hp: string;
  mp: string;
  xp: string;
  safeZone: string;
  wilderness: string;
  qualityLabel: string;
  qualityBalanced: string;
  qualityHigh: string;
  controlsAuto: string;
  controlsPc: string;
  controlsTouch: string;
  fullscreenEnter: string;
  fullscreenExit: string;
  soundOn: string;
  soundOff: string;
  skillAttack: string;
  skillDash: string;
  skillWhirlwind: string;
  skillSpiritBurst: string;
  comboLabel: string;
  critLabel: string;
  levelUpBanner: string;
  stoneShatteredBanner: string;
  respawningBanner: string;
  controlsHintPc: string;
  controlsHintTouch: string;
  hideHints: string;
  showHints: string;
  npcBlacksmith: string;
  spiritStoneName: string;
  shadowWolfName: string;
  cursedOniName: string;
  notEnoughMp: string;
  stoneRespawnInfo: string;
  rotateDeviceNotice: string;

  // Day 2: Rarities & Slots
  rarity_common: string;
  rarity_uncommon: string;
  rarity_rare: string;
  rarity_epic: string;
  rarity_legendary: string;
  slot_weapon: string;
  slot_armor: string;
  slot_helmet: string;
  slot_ring: string;

  // Day 2: Stats & Currencies
  statAttack: string;
  statDefense: string;
  statMaxHp: string;
  statCrit: string;
  goldLabel: string;
  upgradeStoneLabel: string;
  upgradeLevelLabel: string;

  // Day 2: Inventory & Loot
  inventoryTitle: string;
  equipmentTitle: string;
  bagTitle: string;
  heroStatsTitle: string;
  equipBtn: string;
  unequipBtn: string;
  sellBtn: string;
  closeBtn: string;
  pickupBtn: string;
  pickupHintPc: string;
  bagFullMsg: string;
  emptySlotHint: string;
  selectItemHint: string;
  equippedTag: string;
  pickedUpGold: string;
  pickedUpStone: string;

  // Day 2: Blacksmith Upgrade
  blacksmithTitle: string;
  blacksmithSubtitle: string;
  blacksmithPromptPc: string;
  blacksmithBtn: string;
  selectUpgradeItem: string;
  successRateLabel: string;
  upgradeCostLabel: string;
  upgradeBtn: string;
  maxLevelReached: string;
  notEnoughGold: string;
  notEnoughStones: string;
  upgradeSuccessMsg: string;
  upgradeFailSafeMsg: string;
  upgradeFailDownMsg: string;
  downgradeWarning: string;
  safeUpgradeNote: string;

  // Day 2: Character Select Start Screen
  selectHeroTitle: string;
  selectHeroSubtitle: string;
  classBladewarden: string;
  classBladewardenDesc: string;
  classShadowblade: string;
  classShadowbladeDesc: string;
  classAshmage: string;
  classAshmageDesc: string;
  playableNow: string;
  comingSoon: string;
  enterWorldBtn: string;

  metinWaveBanner: string;
  shadowWarlordName: string;
  bossDefeatedBanner: string;
  bossDangerTag: string;
  boosterSectionTitle: string;
  booster_blessing_scroll: string;
  booster_blessing_scroll_desc: string;
  booster_blacksmith_manual: string;
  booster_blacksmith_manual_desc: string;
  boosterFutureSlotHint: string;
  boosterOwnedLabel: string;
  combatPowerLabel: string;
  pickedUpBooster: string;

  // Settings & Reset Progress
  settingsTitle: string;
  settingsSubtitle: string;
  resetProgressBtn: string;
  resetConfirmTitle: string;
  resetConfirmDesc: string;
  resetConfirmYes: string;
  resetConfirmCancel: string;
  progressResetSuccess: string;

  // Demo Polish: Patch Notes & Feedback
  patchNotesTitle: string;
  patchNotesVersion: string;
  patchNote1: string;
  patchNote2: string;
  patchNote3: string;
  patchNote4: string;
  feedbackBtn: string;
  feedbackTitle: string;
  feedbackSubtitle: string;
  feedbackRatingLabel: string;
  feedbackCategoryLabel: string;
  feedbackCatCombat: string;
  feedbackCatVisuals: string;
  feedbackCatMobile: string;
  feedbackCatProgression: string;
  feedbackNoteLabel: string;
  feedbackNotePlaceholder: string;
  feedbackSubmitBtn: string;
  feedbackThanksTitle: string;
  feedbackThanksDesc: string;

  // Day 2: Item Names (Metin2-inspired gear)
  item_ashwood_blade: string;
  item_iron_sword: string;
  item_jade_odachi: string;
  item_dragon_slayer: string;
  item_ronin_garb: string;
  item_lamellar_cuirass: string;
  item_obsidian_plate: string;
  item_iron_jingasa: string;
  item_horned_kabuto: string;
  item_oni_warhelm: string;
  item_copper_signet: string;
  item_spirit_jade_ring: string;
  item_sovereign_band: string;
}

export const translations: Record<Language, TranslationStrings> = {
  en: {
    gameTitle: 'Ashen Metin',
    heroName: 'Kurokawa Jin',
    heroClass: 'Body Warrior',
    levelShort: 'Lv.',
    hp: 'HP',
    mp: 'SP',
    xp: 'EXP',
    safeZone: 'Village Square · Safe Zone',
    wilderness: 'Metin Hunting Grounds',
    qualityLabel: 'Graphics',
    qualityBalanced: 'Balanced',
    qualityHigh: 'High',
    controlsAuto: 'Auto',
    controlsPc: 'PC',
    controlsTouch: 'Touch',
    fullscreenEnter: 'Fullscreen',
    fullscreenExit: 'Exit Fullscreen',
    soundOn: 'Sound On',
    soundOff: 'Muted',
    skillAttack: 'Strike',
    skillDash: 'Dash',
    skillWhirlwind: 'Sword Spin',
    skillSpiritBurst: 'Aura Burst',
    comboLabel: 'Combo',
    critLabel: 'CRIT',
    levelUpBanner: 'Level Up!',
    stoneShatteredBanner: 'Metin Stone Shattered!',
    respawningBanner: 'Returning to Village Square...',
    controlsHintPc: 'WASD Move · LMB Combo · Space Dash · 1-2 Skills · E Loot/Blacksmith · I Bag',
    controlsHintTouch: 'Left Pad Move · Right Buttons Attack & Skills · Tap Bag or Nearby Prompts',
    hideHints: 'Hide Controls',
    showHints: 'Controls',
    npcBlacksmith: 'Village Blacksmith',
    spiritStoneName: 'Metin of Ash',
    shadowWolfName: 'Cursed Alpha Wolf',
    cursedOniName: 'Black Orc Sentinel',
    notEnoughMp: 'Not enough SP',
    stoneRespawnInfo: 'A new Metin Stone has fallen in the north!',
    rotateDeviceNotice: 'Please rotate your device to landscape mode',

    rarity_common: 'Common',
    rarity_uncommon: 'Uncommon',
    rarity_rare: 'Rare',
    rarity_epic: 'Epic',
    rarity_legendary: 'Legendary',
    slot_weapon: 'Weapon',
    slot_armor: 'Armor',
    slot_helmet: 'Helmet',
    slot_ring: 'Ring',

    statAttack: 'Attack',
    statDefense: 'Defense',
    statMaxHp: 'Max HP',
    statCrit: 'Crit Chance',
    goldLabel: 'Yang',
    upgradeStoneLabel: 'Upgrade Stones',
    upgradeLevelLabel: 'Upgrade',

    inventoryTitle: 'Inventory & Gear',
    equipmentTitle: 'Equipped Gear',
    bagTitle: 'Inventory (4x5)',
    heroStatsTitle: 'PvP Combat Stats',
    equipBtn: 'Equip',
    unequipBtn: 'Unequip',
    sellBtn: 'Sell',
    closeBtn: 'Close',
    pickupBtn: 'Pick Up',
    pickupHintPc: 'Press E or Click to Collect',
    bagFullMsg: 'Inventory is full',
    emptySlotHint: 'Empty',
    selectItemHint: 'Select an item to inspect its stats, equip, or sell for Yang.',
    equippedTag: 'Equipped',
    pickedUpGold: 'Yang',
    pickedUpStone: 'Upgrade Stone',

    blacksmithTitle: 'Village Blacksmith (Demirci)',
    blacksmithSubtitle: 'Forge +0 to +9. Unlock +7 Blue, +8 Violet & +9 Golden blade aura.',
    blacksmithPromptPc: 'Press E · Talk to Blacksmith',
    blacksmithBtn: 'Blacksmith',
    selectUpgradeItem: 'Select Gear to Upgrade',
    successRateLabel: 'Success Rate',
    upgradeCostLabel: 'Forge Cost',
    upgradeBtn: 'Upgrade Item',
    maxLevelReached: 'Maximum +9 Mastery Reached',
    notEnoughGold: 'Not enough Yang',
    notEnoughStones: 'Not enough Upgrade Stones',
    upgradeSuccessMsg: 'Upgrade Succeeded!',
    upgradeFailSafeMsg: 'Upgrade Failed — Gear Kept Safe',
    upgradeFailDownMsg: 'Upgrade Failed — Dropped by 1 Level',
    downgradeWarning: 'Failure at +4 or higher drops 1 level unless protected.',
    safeUpgradeNote: 'Safe tier: level is preserved if upgrading fails.',

    selectHeroTitle: 'Ashen Metin: PvP Arena',
    selectHeroSubtitle: 'Step into the Village Square, break Metin Stones, and forge +9 gear',
    classBladewarden: 'Body Warrior',
    classBladewardenDesc: 'High-tempo swordmaster wielding Sword Spin, Aura Burst, and +9 aura mastery.',
    classShadowblade: 'Blade Ninja',
    classShadowbladeDesc: 'Swift twin-dagger duelist built for ambush crits and mobility.',
    classAshmage: 'Black Magic Sura',
    classAshmageDesc: 'Wielder of dark spirit flame and cursed PvP protection seals.',
    playableNow: 'Playable Now',
    comingSoon: 'Coming Soon',
    enterWorldBtn: 'Enter Village',

    metinWaveBanner: 'Metin Defenders Summoned!',
    shadowWarlordName: 'Shadow Warlord',
    bossDefeatedBanner: 'Shadow Warlord Defeated!',
    bossDangerTag: 'BOSS',
    boosterSectionTitle: 'Upgrade Helpers (Optional)',
    booster_blessing_scroll: 'Blessing Scroll',
    booster_blessing_scroll_desc: 'Prevents downgrade on failure',
    booster_blacksmith_manual: 'Blacksmith Manual',
    booster_blacksmith_manual_desc: '+15% Success Rate & No Downgrade',
    boosterFutureSlotHint: 'Earned from Metin Stones · Ad/Shop hook ready',
    boosterOwnedLabel: 'Owned',
    combatPowerLabel: 'PvP Power',
    pickedUpBooster: 'Helper',

    settingsTitle: 'Game Settings',
    settingsSubtitle: 'Auto-save is active in browser storage',
    resetProgressBtn: 'Reset Progress',
    resetConfirmTitle: 'Reset all saved progress?',
    resetConfirmDesc: 'This clears your level, Yang, Stones, gear, and +0 to +9 upgrades.',
    resetConfirmYes: 'Yes, Reset',
    resetConfirmCancel: 'Cancel',
    progressResetSuccess: 'Progress reset to fresh start.',

    patchNotesTitle: 'Patch Notes',
    patchNotesVersion: 'v0.3 Demo',
    patchNote1: 'Dual Metin Stones now summon wave defenders and burst into Yang, Stones, and rare gear.',
    patchNote2: 'Added the Shadow Warlord Mini-Boss in the far north with telegraphed AoE slams and guaranteed Epic+ drops.',
    patchNote3: 'Full auto-save & progress reset, +0 to +9 Blacksmith forging with glowing blade auras, and synthesized SFX.',
    patchNote4: 'Landscape mobile controls with portrait rotation lock and eye-friendly dark Eastern lighting.',
    feedbackBtn: 'Feedback',
    feedbackTitle: 'Send Demo Feedback',
    feedbackSubtitle: 'Help tune combat feel, mobile layout, and +9 progression.',
    feedbackRatingLabel: 'Rating',
    feedbackCategoryLabel: 'Category',
    feedbackCatCombat: 'Combat & Skills',
    feedbackCatVisuals: 'Visuals & Lighting',
    feedbackCatMobile: 'Mobile Controls',
    feedbackCatProgression: 'Loot & Blacksmith',
    feedbackNoteLabel: 'Short Note',
    feedbackNotePlaceholder: 'Share what felt great or what needs tuning...',
    feedbackSubmitBtn: 'Submit Feedback',
    feedbackThanksTitle: 'Thank you for your feedback!',
    feedbackThanksDesc: 'Your rating and notes have been recorded for the next update.',

    item_ashwood_blade: 'Full Moon Sword',
    item_iron_sword: 'Red Iron Blade',
    item_jade_odachi: 'Battle Sword',
    item_dragon_slayer: 'Triton Sunblade',
    item_ronin_garb: 'Monk Plate Armor',
    item_lamellar_cuirass: 'Dragon God Armor',
    item_obsidian_plate: 'Black Steel Plate',
    item_iron_jingasa: 'Iron Helmet',
    item_horned_kabuto: 'Ghost Mask Sallet',
    item_oni_warhelm: 'Fear Mask Helm',
    item_copper_signet: 'Silver Signet',
    item_spirit_jade_ring: 'Ebony Band',
    item_sovereign_band: "Heaven's Tear Band",
  },
  tr: {
    gameTitle: 'Kül Metini',
    heroName: 'Kurokawa Jin',
    heroClass: 'Bedensel Savaşçı',
    levelShort: 'Sv.',
    hp: 'HP',
    mp: 'SP',
    xp: 'EXP',
    safeZone: 'Köy Meydanı · Güvenli Bölge',
    wilderness: 'Metin Av Alanı',
    qualityLabel: 'Grafik',
    qualityBalanced: 'Dengeli',
    qualityHigh: 'Yüksek',
    controlsAuto: 'Oto',
    controlsPc: 'PC',
    controlsTouch: 'Dokunmatik',
    fullscreenEnter: 'Tam Ekran',
    fullscreenExit: 'Tam Ekrandan Çık',
    soundOn: 'Ses Açık',
    soundOff: 'Sessiz',
    skillAttack: 'Saldırı',
    skillDash: 'Atılma',
    skillWhirlwind: 'Kılıç Çevirme',
    skillSpiritBurst: 'Ruh Patlaması',
    comboLabel: 'Kombo',
    critLabel: 'KRİTİK',
    levelUpBanner: 'Seviye Atladın!',
    stoneShatteredBanner: 'Metin Taşı Parçalandı!',
    respawningBanner: 'Köy Meydanına Dönülüyor...',
    controlsHintPc: 'WASD Hareket · Sol Tık Kombo · Boşluk Atılma · 1-2 Yetenek · E Topla/Demirci · I Envanter',
    controlsHintTouch: 'Sol Çubuk Hareket · Sağ Tuşlar Saldırı · Envanter ve Yakın Etkileşim Tuşları',
    hideHints: 'Kontrolleri Gizle',
    showHints: 'Kontroller',
    npcBlacksmith: 'Köy Demircisi',
    spiritStoneName: 'Kül Metini',
    cursedOniName: 'Siyah Ork Muhafız',
    shadowWolfName: 'Lanetli Alfa Kurt',
    notEnoughMp: 'Yetersiz SP',
    stoneRespawnInfo: 'Kuzeyde yeni bir Metin Taşı düştü!',
    rotateDeviceNotice: 'En iyi deneyim için lütfen telefonunuzu yan çevirin',

    rarity_common: 'Sıradan',
    rarity_uncommon: 'Gelişmiş',
    rarity_rare: 'Nadir',
    rarity_epic: 'Destansı',
    rarity_legendary: 'Efsanevi',
    slot_weapon: 'Silah',
    slot_armor: 'Zırh',
    slot_helmet: 'Kask',
    slot_ring: 'Yüzük',

    statAttack: 'Saldırı',
    statDefense: 'Savunma',
    statMaxHp: 'Maks. HP',
    statCrit: 'Kritik Vuruş',
    goldLabel: 'Yang',
    upgradeStoneLabel: 'Yükseltme Taşı',
    upgradeLevelLabel: 'Artı',

    inventoryTitle: 'Envanter ve Ekipman',
    equipmentTitle: 'Kuşanılan Ekipman',
    bagTitle: 'Envanter (4x5)',
    heroStatsTitle: 'PvP Savaş Gücü',
    equipBtn: 'Kuşan',
    unequipBtn: 'Çıkar',
    sellBtn: 'Sat',
    closeBtn: 'Kapat',
    pickupBtn: 'Topla',
    pickupHintPc: 'Toplamak için E veya Tıkla',
    bagFullMsg: 'Envanter dolu',
    emptySlotHint: 'Boş',
    selectItemHint: 'İstatistikleri görmek, kuşanmak veya Yang karşılığı satmak için bir eşya seç.',
    equippedTag: 'Kuşanıldı',
    pickedUpGold: 'Yang',
    pickedUpStone: 'Yükseltme Taşı',

    blacksmithTitle: 'Köy Demircisi (+Basma)',
    blacksmithSubtitle: 'Eşyalarını +0’dan +9’a bas. +7 Mavi, +8 Mor ve +9 Altın parlamayı aç.',
    blacksmithPromptPc: 'E Bas · Demirci ile Konuş',
    blacksmithBtn: 'Demirci',
    selectUpgradeItem: 'Basılacak Eşyayı Seç',
    successRateLabel: 'Geçme Şansı',
    upgradeCostLabel: 'Demirci Bedeli',
    upgradeBtn: 'Artı Bas',
    maxLevelReached: 'Maksimum +9 Seviyesine Ulaşıldı',
    notEnoughGold: 'Yetersiz Yang',
    notEnoughStones: 'Yetersiz Yükseltme Taşı',
    upgradeSuccessMsg: '+Basma Başarılı!',
    upgradeFailSafeMsg: 'Başarısız — Eşya Korundu',
    upgradeFailDownMsg: 'Yandı — Seviye 1 Düştü',
    downgradeWarning: 'Koruma yoksa +4 ve üzeri başarısızlıklarda seviye 1 düşer.',
    safeUpgradeNote: 'Güvenli kademe: başarısız olursa seviye düşmez.',

    selectHeroTitle: 'Kül Metini: PvP Meydanı',
    selectHeroSubtitle: 'Köy Meydanına adım at, Metin Taşlarını kır ve +9 ekipmanını döv',
    classBladewarden: 'Bedensel Savaşçı',
    classBladewardenDesc: 'Kılıç Çevirme, Ruh Patlaması ve +9 aura gücüyle hızlı yakın dövüş üstadı.',
    classShadowblade: 'Bıçakçı Ninja',
    classShadowbladeDesc: 'Kritik vuruşlar ve yüksek çeviklik üzerine kurulu çift hançer suikastçısı.',
    classAshmage: 'Kara Büyü Sura',
    classAshmageDesc: 'Karanlık ruh ateşi ve lanetli PvP koruma mühürlerini yöneten büyücü.',
    playableNow: 'Oynanabilir',
    comingSoon: 'Çok Yakında',
    enterWorldBtn: 'Köye Gir',

    metinWaveBanner: 'Metin Savunucuları Belirdi!',
    shadowWarlordName: 'Gölge Savaş Lordu',
    bossDefeatedBanner: 'Gölge Savaş Lordu Yenildi!',
    bossDangerTag: 'BOSS',
    boosterSectionTitle: 'Basma Yardımcıları (İsteğe Bağlı)',
    booster_blessing_scroll: 'Kutsama Kağıdı',
    booster_blessing_scroll_desc: 'Başarısız olursa seviye düşmesini önler',
    booster_blacksmith_manual: 'Demirci El Kitabı',
    booster_blacksmith_manual_desc: '+%15 Şans ve Seviye Koruması',
    boosterFutureSlotHint: 'Metin Taşlarından düşer · Reklam/Mağaza yuvası hazır',
    boosterOwnedLabel: 'Adet',
    combatPowerLabel: 'PvP Gücü',
    pickedUpBooster: 'Yardımcı',

    settingsTitle: 'Oyun Ayarları',
    settingsSubtitle: 'İlerlemeniz tarayıcıya otomatik kaydedilir',
    resetProgressBtn: 'İlerlemeyi Sıfırla',
    resetConfirmTitle: 'Tüm kayıtlı ilerleme sıfırlansın mı?',
    resetConfirmDesc: 'Seviye, Yang, Taşlar, ekipmanlar ve +0 ile +9 arası artı basmalar sıfırlanır.',
    resetConfirmYes: 'Evet, Sıfırla',
    resetConfirmCancel: 'İptal',
    progressResetSuccess: 'İlerleme başlangıç durumuna sıfırlandı.',

    patchNotesTitle: 'Yama Notları',
    patchNotesVersion: 'v0.3 Demo',
    patchNote1: 'Çift Metin Taşı kırılırken savunma dalgaları çağırır ve Yang, Yükseltme Taşı ile nadir eşya düşürür.',
    patchNote2: 'Haritanın kuzey ucuna uyarı halkalı alan saldırısı yapan ve garantili yüksek nadirlikte ganimet bırakan Gölge Savaş Lordu eklendi.',
    patchNote3: 'Otomatik kayıt ve sıfırlama, +7/+8/+9 parlayan silah auralı Demirci sistemi ve sentezlenmiş ses efektleri.',
    patchNote4: 'Yatay mobil kontrol düzeni, dikey ekran uyarısı ve göz yormayan karanlık Doğu fantezi ışıklandırması.',
    feedbackBtn: 'Geri Bildirim',
    feedbackTitle: 'Demo Geri Bildirimi',
    feedbackSubtitle: 'Dövüş hissi, mobil kontroller ve +9 dengesi hakkında görüşünü paylaş.',
    feedbackRatingLabel: 'Puan',
    feedbackCategoryLabel: 'Kategori',
    feedbackCatCombat: 'Dövüş ve Yetenekler',
    feedbackCatVisuals: 'Görseller ve Işık',
    feedbackCatMobile: 'Mobil Kontroller',
    feedbackCatProgression: 'Ganimet ve Demirci',
    feedbackNoteLabel: 'Kısa Not',
    feedbackNotePlaceholder: 'Beğendiğin yönleri veya geliştirilecek noktaları yaz...',
    feedbackSubmitBtn: 'Gönder',
    feedbackThanksTitle: 'Geri bildiriminiz için teşekkürler!',
    feedbackThanksDesc: 'Puanınız ve notunuz sonraki güncelleme için kaydedildi.',

    item_ashwood_blade: 'Dolunay Kılıcı',
    item_iron_sword: 'Kırmızı Demir Pala',
    item_jade_odachi: 'Muharebe Kılıcı',
    item_dragon_slayer: 'Triton Kılıcı',
    item_ronin_garb: 'Keşiş Plaka Zırh',
    item_lamellar_cuirass: 'Ejderha Tanrısı Zırhı',
    item_obsidian_plate: 'Siyah Çelik Zırh',
    item_iron_jingasa: 'Demir Kask',
    item_horned_kabuto: 'Hayalet Maske Başlık',
    item_oni_warhelm: 'Korku Maskesi',
    item_copper_signet: 'Gümüş Yüzük',
    item_spirit_jade_ring: 'Abanoz Yüzük',
    item_sovereign_band: 'Cennetin Gözü Yüzüğü',
  },
};

