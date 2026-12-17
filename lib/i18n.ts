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

  // Day 2: Item Names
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
    gameTitle: 'Ashen Spirit',
    heroName: 'Kurokawa Jin',
    heroClass: 'Bladewarden',
    levelShort: 'Lv.',
    hp: 'HP',
    mp: 'MP',
    xp: 'XP',
    safeZone: 'Lantern Square · Safe Zone',
    wilderness: 'Cursed Outskirts',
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
    skillWhirlwind: 'Whirlwind',
    skillSpiritBurst: 'Spirit Burst',
    comboLabel: 'Combo',
    critLabel: 'CRIT',
    levelUpBanner: 'Level Up',
    stoneShatteredBanner: 'Spirit Stone Shattered',
    respawningBanner: 'Returning to Lantern Square...',
    controlsHintPc: 'WASD Move · LMB Combo · Space Dash · 1-2 Skills · E Pickup/Blacksmith · I Bag',
    controlsHintTouch: 'Left Pad Move · Right Buttons Attack & Skills · Tap Bag or Nearby Prompts',
    hideHints: 'Hide Controls',
    showHints: 'Controls',
    npcBlacksmith: 'Master Forge',
    spiritStoneName: 'Corrupted Spirit Stone',
    shadowWolfName: 'Shadow Hound',
    cursedOniName: 'Cursed Sentinel',
    notEnoughMp: 'Not enough MP',
    stoneRespawnInfo: 'A new Spirit Stone emerges in the north.',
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
    goldLabel: 'Gold',
    upgradeStoneLabel: 'Upgrade Stones',
    upgradeLevelLabel: 'Upgrade',

    inventoryTitle: 'Inventory & Gear',
    equipmentTitle: 'Equipped Gear',
    bagTitle: 'Satchel (4x5)',
    heroStatsTitle: 'Combat Attributes',
    equipBtn: 'Equip',
    unequipBtn: 'Unequip',
    sellBtn: 'Sell',
    closeBtn: 'Close',
    pickupBtn: 'Pick Up',
    pickupHintPc: 'Press E or Click to Collect',
    bagFullMsg: 'Your satchel is full',
    emptySlotHint: 'Empty',
    selectItemHint: 'Select an item to inspect its stats, equip, or sell.',
    equippedTag: 'Equipped',
    pickedUpGold: 'Gold',
    pickedUpStone: 'Upgrade Stone',

    blacksmithTitle: 'Master Blacksmith Forge',
    blacksmithSubtitle: 'Temper steel with Spirit Upgrade Stones from +0 up to +9.',
    blacksmithPromptPc: 'Press E · Talk to Blacksmith',
    blacksmithBtn: 'Blacksmith',
    selectUpgradeItem: 'Select Gear to Upgrade',
    successRateLabel: 'Success Rate',
    upgradeCostLabel: 'Forge Cost',
    upgradeBtn: 'Forge Upgrade',
    maxLevelReached: 'Maximum +9 Mastery Reached',
    notEnoughGold: 'Not enough Gold',
    notEnoughStones: 'Not enough Upgrade Stones',
    upgradeSuccessMsg: 'Upgrade Succeeded!',
    upgradeFailSafeMsg: 'Upgrade Failed — Gear Kept Safe',
    upgradeFailDownMsg: 'Upgrade Failed — Dropped by 1 Level',
    downgradeWarning: 'Failure at +4 or higher reduces level by 1.',
    safeUpgradeNote: 'Safe tier: level is preserved if forging fails.',

    selectHeroTitle: 'Ashen Spirit: Eastern Blade',
    selectHeroSubtitle: 'Choose your warrior to enter Lantern Square',
    classBladewarden: 'Bladewarden',
    classBladewardenDesc: 'Armored swordmaster wielding 3-hit combos, Whirlwind slashes, and Spirit Burst.',
    classShadowblade: 'Shadowblade',
    classShadowbladeDesc: 'Twin-dagger assassin striking from mist and shadow.',
    classAshmage: 'Ashmage',
    classAshmageDesc: 'Channeler of forbidden spirit flame and lunar seals.',
    playableNow: 'Playable Now',
    comingSoon: 'Coming Soon',
    enterWorldBtn: 'Enter World',

    item_ashwood_blade: 'Ashwood Blade',
    item_iron_sword: 'Iron Sword',
    item_jade_odachi: 'Jade Odachi',
    item_dragon_slayer: 'Dragonforged Sunblade',
    item_ronin_garb: 'Ronin Garb',
    item_lamellar_cuirass: 'Lamellar Cuirass',
    item_obsidian_plate: 'Obsidian Imperial Plate',
    item_iron_jingasa: 'Iron Jingasa',
    item_horned_kabuto: 'Horned Kabuto',
    item_oni_warhelm: 'Oni Warhelm',
    item_copper_signet: 'Copper Signet',
    item_spirit_jade_ring: 'Spirit-Jade Ring',
    item_sovereign_band: 'Ashen Sovereign Band',
  },
  tr: {
    gameTitle: 'Kül Ruhu',
    heroName: 'Kurokawa Jin',
    heroClass: 'Kılıç Muhafızı',
    levelShort: 'Sv.',
    hp: 'Can',
    mp: 'Mana',
    xp: 'TP',
    safeZone: 'Fener Meydanı · Güvenli Bölge',
    wilderness: 'Lanetli Dış Mahalle',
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
    skillWhirlwind: 'Kılıç Çemberi',
    skillSpiritBurst: 'Ruh Patlaması',
    comboLabel: 'Kombo',
    critLabel: 'KRİTİK',
    levelUpBanner: 'Seviye Atladın',
    stoneShatteredBanner: 'Ruh Taşı Parçalandı',
    respawningBanner: 'Fener Meydanına Dönülüyor...',
    controlsHintPc: 'WASD Hareket · Sol Tık Kombo · Boşluk Atılma · 1-2 Yetenek · E Topla/Demirci · I Çanta',
    controlsHintTouch: 'Sol Çubuk Hareket · Sağ Tuşlar Saldırı · Çanta ve Yakın Etkileşim Tuşları',
    hideHints: 'Kontrolleri Gizle',
    showHints: 'Kontroller',
    npcBlacksmith: 'Demirci Ocağı',
    spiritStoneName: 'Lanetli Ruh Taşı',
    cursedOniName: 'Lanetli Nöbetçi',
    shadowWolfName: 'Gölge Kurdu',
    notEnoughMp: 'Yetersiz Mana',
    stoneRespawnInfo: 'Kuzeyde yeni bir Ruh Taşı belirdi.',
    rotateDeviceNotice: 'En iyi deneyim için lütfen telefonunuzu yan çevirin',

    rarity_common: 'Sıradan',
    rarity_uncommon: 'Gelişmiş',
    rarity_rare: 'Nadir',
    rarity_epic: 'Destansı',
    rarity_legendary: 'Efsanevi',
    slot_weapon: 'Silah',
    slot_armor: 'Zırh',
    slot_helmet: 'Miğfer',
    slot_ring: 'Yüzük',

    statAttack: 'Saldırı',
    statDefense: 'Savunma',
    statMaxHp: 'Maks. Can',
    statCrit: 'Kritik Şansı',
    goldLabel: 'Altın',
    upgradeStoneLabel: 'Geliştirme Taşı',
    upgradeLevelLabel: 'Seviye',

    inventoryTitle: 'Envanter ve Ekipman',
    equipmentTitle: 'Kuşanılan Ekipman',
    bagTitle: 'Çanta (4x5)',
    heroStatsTitle: 'Savaş Nitelikleri',
    equipBtn: 'Kuşan',
    unequipBtn: 'Çıkar',
    sellBtn: 'Sat',
    closeBtn: 'Kapat',
    pickupBtn: 'Topla',
    pickupHintPc: 'Toplamak için E veya Tıkla',
    bagFullMsg: 'Çantan dolu',
    emptySlotHint: 'Boş',
    selectItemHint: 'İstatistikleri görmek, kuşanmak veya satmak için bir eşya seç.',
    equippedTag: 'Kuşanıldı',
    pickedUpGold: 'Altın',
    pickedUpStone: 'Geliştirme Taşı',

    blacksmithTitle: 'Usta Demirci Ocağı',
    blacksmithSubtitle: 'Eşyalarını Geliştirme Taşı ile +0’dan +9’a kadar güçlendir.',
    blacksmithPromptPc: 'E Bas · Demirci ile Konuş',
    blacksmithBtn: 'Demirci',
    selectUpgradeItem: 'Geliştirilecek Eşyayı Seç',
    successRateLabel: 'Başarı Şansı',
    upgradeCostLabel: 'Ocak Bedeli',
    upgradeBtn: 'Geliştir',
    maxLevelReached: 'Maksimum +9 Seviyesine Ulaşıldı',
    notEnoughGold: 'Yetersiz Altın',
    notEnoughStones: 'Yetersiz Geliştirme Taşı',
    upgradeSuccessMsg: 'Geliştirme Başarılı!',
    upgradeFailSafeMsg: 'Başarısız — Eşya Korundu',
    upgradeFailDownMsg: 'Başarısız — Seviye 1 Düştü',
    downgradeWarning: '+4 ve üzeri başarısızlıklarda seviye 1 düşer.',
    safeUpgradeNote: 'Güvenli kademe: başarısız olursa seviye düşmez.',

    selectHeroTitle: 'Kül Ruhu: Doğu Kılıcı',
    selectHeroSubtitle: 'Fener Meydanına adım atmak için savaşçını seç',
    classBladewarden: 'Kılıç Muhafızı',
    classBladewardenDesc: '3’lü kılıç kombosu, Kılıç Çemberi ve Ruh Patlaması kullanan zırhlı üstat.',
    classShadowblade: 'Gölge Bıçağı',
    classShadowbladeDesc: 'Sis ve karanlık içinden saldıran çift hançerli suikastçı.',
    classAshmage: 'Kül Büyücüsü',
    classAshmageDesc: 'Yasak ruh alevleri ve ay mühürlerini yöneten büyücü.',
    playableNow: 'Oynanabilir',
    comingSoon: 'Çok Yakında',
    enterWorldBtn: 'Dünyaya Gir',

    item_ashwood_blade: 'Kül Ağacı Kılıç',
    item_iron_sword: 'Demir Kılıç',
    item_jade_odachi: 'Yeşim Odaçi',
    item_dragon_slayer: 'Ejder Dövme Güneş Kılıcı',
    item_ronin_garb: 'Ronin Zırhı',
    item_lamellar_cuirass: 'Pul Zırh Göğüslük',
    item_obsidian_plate: 'Obsidyen İmparatorluk Zırhı',
    item_iron_jingasa: 'Demir Cingasa',
    item_horned_kabuto: 'Boynuzlu Kabuto',
    item_oni_warhelm: 'Oni Savaş Miğferi',
    item_copper_signet: 'Bakır Mühür Yüzük',
    item_spirit_jade_ring: 'Ruh Yeşimi Yüzük',
    item_sovereign_band: 'Kül Hükümdarı Yüzüğü',
  },
};
