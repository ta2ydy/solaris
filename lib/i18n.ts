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
}

export const translations: Record<Language, TranslationStrings> = {
  en: {
    gameTitle: 'Ashen Spirit',
    heroName: 'Kurokawa Jin',
    heroClass: 'Blade Disciple',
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
    controlsHintPc: 'WASD Move · LMB 3-Hit Combo · Space Dash · 1 Whirlwind · 2 Spirit Burst · Wheel Zoom',
    controlsHintTouch: 'Left Pad Move · Right Buttons Attack, Dash & Skills · Pinch/Zoom via Quality',
    hideHints: 'Hide Controls',
    showHints: 'Controls',
    npcBlacksmith: 'Master Forge',
    spiritStoneName: 'Corrupted Spirit Stone',
    shadowWolfName: 'Shadow Hound',
    cursedOniName: 'Cursed Sentinel',
    notEnoughMp: 'Not enough MP',
    stoneRespawnInfo: 'A new Spirit Stone emerges in the north.',
    rotateDeviceNotice: 'Best experienced in 16:9 landscape orientation',
  },
  tr: {
    gameTitle: 'Kül Ruhu',
    heroName: 'Kurokawa Jin',
    heroClass: 'Kılıç Müridi',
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
    controlsHintPc: 'WASD Hareket · Sol Tık 3’lü Kombo · Boşluk Atılma · 1 Çember · 2 Ruh Patlaması · Tekerlek Yakınlaş',
    controlsHintTouch: 'Sol Çubuk Hareket · Sağ Tuşlar Saldırı, Atılma ve Yetenekler',
    hideHints: 'Kontrolleri Gizle',
    showHints: 'Kontroller',
    npcBlacksmith: 'Demirci Ocağı',
    spiritStoneName: 'Lanetli Ruh Taşı',
    cursedOniName: 'Lanetli Nöbetçi',
    shadowWolfName: 'Gölge Kurdu',
    notEnoughMp: 'Yetersiz Mana',
    stoneRespawnInfo: 'Kuzeyde yeni bir Ruh Taşı belirdi.',
    rotateDeviceNotice: 'En iyi deneyim için yatay (16:9) ekran önerilir',
  },
};
