export type Language = 'en' | 'ja' | 'zh-TW';

export interface Translations {
    // Main Menu
    gameTitle: string;
    newGame: string;
    loadGame: string;
    controls: string;
    credits: string;
    
    // Controls Modal
    controlsTitle: string;
    controlsMove: string;
    controlsLook: string;
    controlsSprint: string;
    controlsThrow: string;
    controlsPunch: string;
    controlsSwitch: string;
    controlsUse: string;
    controlsClose: string;
    cancel: string;
    
    // Slot Modal
    selectSlot: string;
    emptySlot: string;
    playTime: string;
    lastPlayed: string;
    round: string;
    deleteSlot: string;
    slotHasData: string;
    slotEmpty: string;
    
    // HUD
    roundLabel: string;
    bearLabel: string;
    runOrFight: string;
    youAreDead: string;
    staminaLabel: string;
    bearAngryMessage: string;
    
    // Shop
    shopTitle: string;
    shopBalance: string;
    tabBody: string;
    tabSkills: string;
    tabItems: string;
    shopLabel: string;
    inventoryLabel: string;
    equippedLabel: string;
    nextRound: string;
    mainMenu: string;
    
    // Body Stats
    statSpeed: string;
    statStrength: string;
    statHealth: string;
    statStamina: string;
    statThrowPower: string;
    
    statSpeedDesc: string;
    statStrengthDesc: string;
    statHealthDesc: string;
    statStaminaDesc: string;
    statThrowPowerDesc: string;
    
    statSpeedRef: string;
    statStrengthRef: string;
    statHealthRef: string;
    statStaminaRef: string;
    statThrowPowerRef: string;
    
    // Items
    itemRock: string;
    itemRockDesc: string;
    itemGun: string;
    itemGunDesc: string;
    itemBearBell: string;
    itemBearBellDesc: string;
    itemPotion: string;
    itemPotionDesc: string;
    itemBearSpray: string;
    itemBearSprayDesc: string;
    itemFlare: string;
    itemFlareDesc: string;
    
    // Skills
    skillBulletTime: string;
    skillBulletTimeDesc: string;
    skillDash: string;
    skillDashDesc: string;
    skillRoar: string;
    skillRoarDesc: string;
    
    // Legendary Items
    legendaryBoltHeart: string;
    legendaryBoltHeartDesc: string;
    legendaryTysonGlove: string;
    legendaryTysonGloveDesc: string;
    legendaryKarelinMedal: string;
    legendaryKarelinMedalDesc: string;
    legendaryKipchogeShoes: string;
    legendaryKipchogeShoesDesc: string;
    legendaryPitcherMedal: string;
    legendaryPitcherMedalDesc: string;
    
    // Messages
    msgNotEnoughCredits: string;
    msgNoRocks: string;
    msgLegendaryFound: string;
    msgPickupFound: string;
    msgRequiredItem: string;
    msgRequiredStat: string;
    msgBearHit: string;
    msgPunchHit: string;
    msgDeleteConfirm: string;
    msgDeleteWarning: string;
    msgUsingSkill: string;
    msgBearHealth: string;
    msgBearAngry: string;
    msgBearDistracted: string;
    
    // Death Screen
    survivalTime: string;
    earnedCredits: string;
}

export const translations: Record<Language, Translations> = {
    'en': {
        gameTitle: 'BEAR ENCOUNTER SIMULATOR',
        newGame: 'New Game',
        loadGame: 'Load Game',
        controls: 'Controls',
        credits: 'Credits',
        
        controlsTitle: 'CONTROLS',
        controlsMove: 'WASD - Move',
        controlsLook: 'Mouse - Look Around',
        controlsSprint: 'Shift - Sprint',
        controlsThrow: 'Left Click - Throw Rock / Punch',
        controlsPunch: 'Left Click (Near Bear, High HP) - Punch',
        controlsSwitch: '[1-7] - Select Item',
        controlsUse: '[L-CLICK] - Use Item',
        controlsClose: 'BACK',
        cancel: 'CANCEL',
        
        selectSlot: 'SELECT SAVE SLOT',
        emptySlot: 'Empty Slot',
        playTime: 'Play Time',
        lastPlayed: 'Last Played',
        round: 'Round',
        deleteSlot: 'Delete',
        slotHasData: 'Delete old data first',
        slotEmpty: 'This slot is empty',
        
        roundLabel: 'ROUND',
        bearLabel: 'BEAR',
        runOrFight: 'RUN OR FIGHT',
        youAreDead: 'YOU ARE DEAD',
        staminaLabel: 'STAMINA',
        bearAngryMessage: 'Your strength is so weak! How dare you hit me! I am angry! Bear speed +{0}%',
        
        shopTitle: 'BLACK MARKET',
        shopBalance: 'Credits',
        tabBody: 'Body Spec',
        tabSkills: 'Skills',
        tabItems: 'Items',
        shopLabel: 'SHOP',
        inventoryLabel: 'INVENTORY',
        equippedLabel: 'EQUIPPED',
        nextRound: 'NEXT ROUND',
        mainMenu: 'MAIN MENU',
        
        statSpeed: 'Speed',
        statStrength: 'Strength',
        statHealth: 'Health',
        statStamina: 'Stamina',
        statThrowPower: 'Throw Power',
        
        statSpeedDesc: 'Running speed',
        statStrengthDesc: 'Punch damage',
        statHealthDesc: 'Survivability',
        statStaminaDesc: 'Sprint duration',
        statThrowPowerDesc: 'Rock damage',
        
        statSpeedRef: 'Usain Bolt',
        statStrengthRef: 'Mike Tyson',
        statHealthRef: 'Karelin',
        statStaminaRef: 'Kipchoge',
        statThrowPowerRef: 'Thor Bjornsson',
        
        itemRock: 'Rock',
        itemRockDesc: 'Basic throwing weapon',
        itemGun: 'Tranquilizer Gun',
        itemGunDesc: 'Slow down the bear',
        itemBearBell: 'Bear Bell',
        itemBearBellDesc: 'Scare bears away',
        itemPotion: 'Health Potion',
        itemPotionDesc: 'Restore health',
        itemBearSpray: 'Bear Spray',
        itemBearSprayDesc: 'Temporary defense',
        itemFlare: 'Flare Gun',
        itemFlareDesc: 'Distract bear',
        
        skillBulletTime: 'Bullet Time',
        skillBulletTimeDesc: 'Slow down time',
        skillDash: 'Bear Dash',
        skillDashDesc: 'Instant forward dash',
        skillRoar: 'Terrifying Roar',
        skillRoarDesc: 'Stun bear for 3s',
        
        legendaryBoltHeart: 'The Bolt Heart',
        legendaryBoltHeartDesc: 'Unlock speed Lvl 6-10',
        legendaryTysonGlove: 'Tyson\'s Glove',
        legendaryTysonGloveDesc: 'Unlock strength Lvl 6-10',
        legendaryKarelinMedal: 'Karelin Medal',
        legendaryKarelinMedalDesc: 'Unlock health Lvl 6-10',
        legendaryKipchogeShoes: 'Kipchoge Shoes',
        legendaryKipchogeShoesDesc: 'Unlock stamina Lvl 6-10',
        legendaryPitcherMedal: 'Pitcher Medal',
        legendaryPitcherMedalDesc: 'Unlock throw power Lvl 6-10',
        
        msgNotEnoughCredits: 'Not enough credits!',
        msgNoRocks: 'No rocks left!',
        msgLegendaryFound: 'Found',
        msgPickupFound: 'Picked up',
        msgRequiredItem: 'Required',
        msgRequiredStat: 'Required',
        msgBearHit: 'Bear hit! Health',
        msgPunchHit: 'Punch landed! Bear health',
        msgDeleteConfirm: 'Delete Slot',
        msgDeleteWarning: 'This cannot be undone.',
        msgUsingSkill: 'Using skill',
        msgBearHealth: 'Bear health',
        msgBearAngry: 'Bear is angry! Speed',
        msgBearDistracted: 'Bear is distracted by rock!',
        
        survivalTime: 'Survival Time',
        earnedCredits: 'Earned Credits',
    },
    
    'ja': {
        gameTitle: 'クマ遭遇シミュレーター',
        newGame: '新規ゲーム',
        loadGame: 'ロード',
        controls: '操作方法',
        credits: 'クレジット',
        
        controlsTitle: '操作方法',
        controlsMove: 'WASD - 移動',
        controlsLook: 'マウス - 視点移動',
        controlsSprint: 'Shift - ダッシュ',
        controlsThrow: '左クリック - 石を投げる / パンチ',
        controlsPunch: '左クリック（クマの近く・HP高） - パンチ',
        controlsSwitch: '[1-7] - アイテム選択',
        controlsUse: '[左クリック] - アイテム使用',
        controlsClose: '戻る',
        cancel: 'キャンセル',
        
        selectSlot: 'セーブスロット選択',
        emptySlot: '空きスロット',
        playTime: 'プレイ時間',
        lastPlayed: '最終プレイ',
        round: 'ラウンド',
        deleteSlot: '削除',
        slotHasData: '先に古いデータを削除してください',
        slotEmpty: 'このスロットは空です',
        
        roundLabel: 'ラウンド',
        bearLabel: 'クマ',
        runOrFight: '逃げるか戦うか',
        youAreDead: 'あなたは死んだ',
        staminaLabel: 'スタミナ',
        bearAngryMessage: 'お前の力は弱すぎる！よくも殴ったな！怒ったぞ！クマの速度 +{0}%',
        
        shopTitle: '闇市場',
        shopBalance: 'クレジット',
        tabBody: '身体能力',
        tabSkills: 'スキル',
        tabItems: 'アイテム',
        shopLabel: 'ショップ',
        inventoryLabel: '所持品',
        equippedLabel: '装備中',
        nextRound: '次のラウンド',
        mainMenu: 'メインメニュー',
        
        statSpeed: 'スピード',
        statStrength: '筋力',
        statHealth: '体力',
        statStamina: 'スタミナ',
        statThrowPower: '投擲力',
        
        statSpeedDesc: '走行速度',
        statStrengthDesc: 'パンチダメージ',
        statHealthDesc: '生存力',
        statStaminaDesc: 'ダッシュ持続時間',
        statThrowPowerDesc: '石のダメージ',
        
        statSpeedRef: 'ウサイン・ボルト',
        statStrengthRef: 'マイク・タイソン',
        statHealthRef: 'カレリン',
        statStaminaRef: 'キプチョゲ',
        statThrowPowerRef: 'ソー・ビョルンソン',
        
        itemRock: '石',
        itemRockDesc: '基本的な投擲武器',
        itemGun: '麻酔銃',
        itemGunDesc: 'クマを減速させる',
        itemBearBell: 'クマよけ鈴',
        itemBearBellDesc: 'クマを遠ざける',
        itemPotion: '回復ポーション',
        itemPotionDesc: '体力を回復',
        itemBearSpray: '熊撃退スプレー',
        itemBearSprayDesc: '一時的な防御',
        itemFlare: '信号銃',
        itemFlareDesc: 'クマを気をそらす',
        
        skillBulletTime: 'バレットタイム',
        skillBulletTimeDesc: '時間を遅くする',
        skillDash: 'ベアダッシュ',
        skillDashDesc: '瞬間的に前進',
        skillRoar: '恐ろしい咆哮',
        skillRoarDesc: 'クマを3秒間スタン',
        
        legendaryBoltHeart: 'ボルトの心臓',
        legendaryBoltHeartDesc: '速度 Lvl 6-10 を解放',
        legendaryTysonGlove: 'タイソンのグローブ',
        legendaryTysonGloveDesc: '筋力 Lvl 6-10 を解放',
        legendaryKarelinMedal: 'カレリンメダル',
        legendaryKarelinMedalDesc: '体力 Lvl 6-10 を解放',
        legendaryKipchogeShoes: 'キプチョゲの靴',
        legendaryKipchogeShoesDesc: 'スタミナ Lvl 6-10 を解放',
        legendaryPitcherMedal: '投手メダル',
        legendaryPitcherMedalDesc: '投擲力 Lvl 6-10 を解放',
        
        msgNotEnoughCredits: 'クレジットが不足しています！',
        msgNoRocks: '石がありません！',
        msgLegendaryFound: '入手',
        msgPickupFound: '拾得',
        msgRequiredItem: '必要',
        msgRequiredStat: '必要',
        msgBearHit: 'クマにヒット！体力',
        msgPunchHit: 'パンチが当たった！クマ体力',
        msgDeleteConfirm: 'スロットを削除しますか？',
        msgDeleteWarning: 'この操作は取り消せません。',
        msgUsingSkill: 'スキル使用',
        msgBearHealth: 'クマ体力',
        msgBearAngry: 'クマが怒った！速度',
        msgBearDistracted: 'クマが石に気を取られた！',
        
        survivalTime: '生存時間',
        earnedCredits: '獲得クレジット',
    },
    
    'zh-TW': {
        gameTitle: '遭遇熊模擬器',
        newGame: '新遊戲',
        loadGame: '載入遊戲',
        controls: '操作說明',
        credits: '積分',
        
        controlsTitle: '操作說明',
        controlsMove: 'WASD - 移動',
        controlsLook: '滑鼠 - 視角',
        controlsSprint: 'Shift - 衝刺',
        controlsThrow: '左鍵 - 丟石頭 / 出拳',
        controlsPunch: '左鍵（靠近熊・高血量）- 出拳',
        controlsSwitch: '[1-7] - 選擇物品',
        controlsUse: '[左鍵] - 使用物品',
        controlsClose: '返回',
        cancel: '取消',
        
        selectSlot: '選擇存檔欄位',
        emptySlot: '空欄位',
        playTime: '遊玩時間',
        lastPlayed: '最後遊玩',
        round: '回合',
        deleteSlot: '刪除',
        slotHasData: '請先刪除舊資料',
        slotEmpty: '此欄位是空的',
        
        roundLabel: '回合',
        bearLabel: '熊',
        runOrFight: '逃跑或戰鬥',
        youAreDead: '你死了',
        staminaLabel: '體力',
        bearAngryMessage: '你的力量太弱了！竟敢打我！我生氣了！熊速度 +{0}%',
        
        shopTitle: '黑市',
        shopBalance: '積分',
        tabBody: '身體屬性',
        tabSkills: '技能',
        tabItems: '物品',
        shopLabel: '商店',
        inventoryLabel: '背包',
        equippedLabel: '已裝備',
        nextRound: '下一回合',
        mainMenu: '主選單',
        
        statSpeed: '速度',
        statStrength: '力量',
        statHealth: '血量',
        statStamina: '耐力',
        statThrowPower: '投力',
        
        statSpeedDesc: '奔跑速度',
        statStrengthDesc: '拳擊傷害',
        statHealthDesc: '生存能力',
        statStaminaDesc: '衝刺持續時間',
        statThrowPowerDesc: '石頭傷害',
        
        statSpeedRef: '博爾特',
        statStrengthRef: '泰森',
        statHealthRef: '卡列林',
        statStaminaRef: '基普喬格',
        statThrowPowerRef: '雷神索爾',
        
        itemRock: '石頭',
        itemRockDesc: '基本投擲武器',
        itemGun: '麻醉槍',
        itemGunDesc: '減緩熊的速度',
        itemBearBell: '熊鈴',
        itemBearBellDesc: '嚇走熊',
        itemPotion: '血瓶',
        itemPotionDesc: '恢復血量',
        itemBearSpray: '防熊噴霧',
        itemBearSprayDesc: '暫時防禦',
        itemFlare: '信號槍',
        itemFlareDesc: '分散熊的注意力',
        
        skillBulletTime: '子彈時間',
        skillBulletTimeDesc: '減緩時間',
        skillDash: '熊衝刺',
        skillDashDesc: '瞬間向前衝刺',
        skillRoar: '恐怖咆哮',
        skillRoarDesc: '使熊暈眩3秒',
        
        legendaryBoltHeart: '博爾特之心',
        legendaryBoltHeartDesc: '解鎖速度 Lvl 6-10',
        legendaryTysonGlove: '泰森拳套',
        legendaryTysonGloveDesc: '解鎖力量 Lvl 6-10',
        legendaryKarelinMedal: '卡列林勳章',
        legendaryKarelinMedalDesc: '解鎖血量 Lvl 6-10',
        legendaryKipchogeShoes: '基普喬格跑鞋',
        legendaryKipchogeShoesDesc: '解鎖耐力 Lvl 6-10',
        legendaryPitcherMedal: '投手勳章',
        legendaryPitcherMedalDesc: '解鎖投力 Lvl 6-10',
        
        msgNotEnoughCredits: '積分不足！',
        msgNoRocks: '沒有石頭了！',
        msgLegendaryFound: '獲得',
        msgPickupFound: '拾取',
        msgRequiredItem: '需要',
        msgRequiredStat: '需要',
        msgBearHit: '擊中熊！血量',
        msgPunchHit: '拳擊命中！熊血量',
        msgDeleteConfirm: '刪除存檔',
        msgDeleteWarning: '此操作無法復原。',
        msgUsingSkill: '使用技能',
        msgBearHealth: '熊血量',
        msgBearAngry: '熊憤怒！速度',
        msgBearDistracted: '熊被石頭吸引了！',
        
        survivalTime: '生存時間',
        earnedCredits: '獲得積分',
    }
};

let currentLanguage: Language = 'en';

export function setLanguage(lang: Language) {
    currentLanguage = lang;
    localStorage.setItem('game-language', lang);
}

export function getLanguage(): Language {
    const saved = localStorage.getItem('game-language') as Language;
    return saved || 'en';
}

export function t(key: keyof Translations): string {
    return translations[currentLanguage][key] || translations['en'][key];
}

export function initLanguage() {
    currentLanguage = getLanguage();
}

