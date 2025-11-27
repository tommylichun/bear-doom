import * as THREE from 'three';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import './style.css';
import { initLanguage, setLanguage, t, getLanguage, type Language } from './i18n';

// --- 物品系统 ---
const ItemType = {
    CONSUMABLE: 'consumable',
    SKILL: 'skill',
    PASSIVE: 'passive'
} as const;
type ItemType = typeof ItemType[keyof typeof ItemType];

interface Item {
    id: string;
    name: string;
    type: ItemType;
    icon: string;
    stackable: boolean;
    count?: number;
    cost: number;
    description: string;
    cooldown?: number;
}

// --- 熊状态 ---
interface BearState {
    health: number;
    maxHealth: number;
    speedMultiplier: number;
    isDistracted: boolean;
    distractionTarget: THREE.Vector3 | null;
    isEating: boolean;
}

// --- 传奇物品 ---
interface LegendaryItem {
    id: string;
    name: string;
    description: string;
    icon: string;
    requiredForUpgrade: string;
    spawnChance: number;
}

// --- 临时拾取物 ---
interface TemporaryPickup {
    id: string;
    position: THREE.Vector3;
    mesh: THREE.Mesh;
    item: Item;
}

// --- 存档系统 (多槽位) ---
interface SaveData {
    credits: number;
    playTime: number;
    lastPlayed: string;
    deathCount: number;
    
    inventory: Item[];
    hotbar: (Item | null)[];
    purchasedSkills: string[];
    usedSkillsThisRound: string[];
    legendaryItems: string[];
    bodyStats: {
        speed: number;
        strength: number;
        health: number;
        stamina: number;
        throwPower: number;
    };
}

const defaultStats: SaveData = { 
    credits: 0,
    playTime: 0,
    lastPlayed: '',
    deathCount: 0,
    inventory: [],
    hotbar: [null, null, null, null, null, null, null],
    purchasedSkills: [],
    usedSkillsThisRound: [],
    legendaryItems: [],
    bodyStats: {
        speed: 1,
        strength: 1,
        health: 1,
        stamina: 1,
        throwPower: 1
    }
};

let currentSlot = 0;
let playerStats: SaveData = { ...defaultStats };

// --- 熊状态 ---
const bearState: BearState = {
    health: 1000,
    maxHealth: 1000,
    speedMultiplier: 1.0,
    isDistracted: false,
    distractionTarget: null,
    isEating: false
};

// --- 世界拾取物 ---
const worldPickups: TemporaryPickup[] = [];
const legendarySpawns: Array<{ position: THREE.Vector3; item: LegendaryItem; mesh: THREE.Mesh }> = [];

// --- 传奇物品目录 ---
const LEGENDARY_ITEMS: Record<string, LegendaryItem> = {
    boltHeart: {
        id: 'boltHeart',
        name: '', // Will be translated dynamically
        description: '', // Will be translated dynamically
        icon: '⚡',
        requiredForUpgrade: 'speed-6',
        spawnChance: 0.15
    },
    tysonGlove: {
        id: 'tysonGlove',
        name: '', // Will be translated dynamically
        description: '', // Will be translated dynamically
        icon: '🥊',
        requiredForUpgrade: 'strength-6',
        spawnChance: 0.15
    },
    karelinMedal: {
        id: 'karelinMedal',
        name: '', // Will be translated dynamically
        description: '', // Will be translated dynamically
        icon: '🏅',
        requiredForUpgrade: 'health-6',
        spawnChance: 0.15
    },
    kipchogeShoes: {
        id: 'kipchogeShoes',
        name: '', // Will be translated dynamically
        description: '', // Will be translated dynamically
        icon: '👟',
        requiredForUpgrade: 'stamina-6',
        spawnChance: 0.15
    },
    pitcherMedal: {
        id: 'pitcherMedal',
        name: '', // Will be translated dynamically
        description: '', // Will be translated dynamically
        icon: '🏆',
        requiredForUpgrade: 'throwPower-6',
        spawnChance: 0.12
    }
};

// Helper functions to get translated item names
function getLegendaryItemName(id: string): string {
    const keyMap: Record<string, string> = {
        'boltHeart': 'legendaryBoltHeart',
        'tysonGlove': 'legendaryTysonGlove',
        'karelinMedal': 'legendaryKarelinMedal',
        'kipchogeShoes': 'legendaryKipchogeShoes',
        'pitcherMedal': 'legendaryPitcherMedal'
    };
    return t(keyMap[id] as any);
}

function getLegendaryItemDesc(id: string): string {
    const keyMap: Record<string, string> = {
        'boltHeart': 'legendaryBoltHeartDesc',
        'tysonGlove': 'legendaryTysonGloveDesc',
        'karelinMedal': 'legendaryKarelinMedalDesc',
        'kipchogeShoes': 'legendaryKipchogeShoesDesc',
        'pitcherMedal': 'legendaryPitcherMedalDesc'
    };
    return t(keyMap[id] as any);
}

function getItemDisplayName(itemId: string): string {
    // Check if it's a legendary item
    if (LEGENDARY_ITEMS[itemId]) {
        return getLegendaryItemName(itemId);
    }
    
    const keyMap: Record<string, string> = {
        'rock': 'itemRock',
        'potion': 'itemPotion',
        'bearspray': 'itemBearSpray',
        'flare': 'itemFlare',
        'bullettime': 'skillBulletTime',
        'dash': 'skillDash',
        'roar': 'skillRoar'
    };
    return t(keyMap[itemId] as any) || itemId;
}

// --- 商店目录 ---
const BODY_UPGRADES: Record<string, any> = {
    speed: { 
        nameKey: 'statSpeed',
        refKey: 'statSpeedRef',
        descKey: 'statSpeedDesc',
        realWorldValue: 12.4,
        baseCost: 100, 
        icon: '🏃', 
        color: '#00ff00'
    },
    strength: { 
        nameKey: 'statStrength',
        refKey: 'statStrengthRef',
        descKey: 'statStrengthDesc',
        realWorldValue: 1000,
        baseCost: 120, 
        icon: '💪', 
        color: '#ff6600'
    },
    health: { 
        nameKey: 'statHealth',
        refKey: 'statHealthRef',
        descKey: 'statHealthDesc',
        realWorldValue: 10,
        baseCost: 150, 
        icon: '❤️', 
        color: '#ff0000'
    },
    stamina: { 
        nameKey: 'statStamina',
        refKey: 'statStaminaRef',
        descKey: 'statStaminaDesc',
        realWorldValue: 100,
        baseCost: 100, 
        icon: '⚡', 
        color: '#ffff00'
    },
    throwPower: {
        nameKey: 'statThrowPower',
        refKey: 'statThrowPowerRef',
        descKey: 'statThrowPowerDesc',
        realWorldValue: 40,
        baseCost: 150,
        icon: '⚾',
        color: '#ff9900'
    }
};

const SHOP_SKILLS: Record<string, Item> = {
    bullettime: {
        id: 'bullettime',
        name: 'Bullet Time',
        type: ItemType.SKILL,
        icon: '⏱️',
        stackable: false,
        cost: 500,
        description: 'Slow time for 5s',
        cooldown: 60
    },
    dash: {
        id: 'dash',
        name: 'Bear Dash',
        type: ItemType.SKILL,
        icon: '💨',
        stackable: false,
        cost: 300,
        description: 'Instant forward dash'
    },
    roar: {
        id: 'roar',
        name: 'Terrifying Roar',
        type: ItemType.SKILL,
        icon: '📢',
        stackable: false,
        cost: 400,
        description: 'Stun bear for 3s'
    }
};

const SHOP_ITEMS: Record<string, Item> = {
    rock: {
        id: 'rock',
        name: '', // Will be translated dynamically
        type: ItemType.CONSUMABLE,
        icon: '🪨',
        stackable: true,
        cost: 10,
        description: '', // Will be translated dynamically
        count: 1
    },
    potion: {
        id: 'potion',
        name: 'Health Potion',
        type: ItemType.CONSUMABLE,
        icon: '🧪',
        stackable: true,
        cost: 50,
        description: 'Restore 1 HP'
    },
    bearspray: {
        id: 'bearspray',
        name: 'Bear Spray',
        type: ItemType.CONSUMABLE,
        icon: '💨',
        stackable: true,
        cost: 200,
        description: 'Blind bear 5s'
    },
    flare: {
        id: 'flare',
        name: 'Flare Gun',
        type: ItemType.CONSUMABLE,
        icon: '🔦',
        stackable: true,
        cost: 150,
        description: 'Distract bear'
    }
};

function getSlotKey(slotId: number) {
    return `bear_sim_slot_${slotId}`;
}

function getSlotInfo(slotId: number): SaveData | null {
    const saved = localStorage.getItem(getSlotKey(slotId));
    if (saved) {
        try { return JSON.parse(saved); } catch(e) { return null; }
    }
    return null;
}

function saveGame() {
    if (currentSlot === 0) return;
    
    playerStats.lastPlayed = new Date().toLocaleString();
    localStorage.setItem(getSlotKey(currentSlot), JSON.stringify(playerStats));
    updateCurrentSlotDisplay();
}

function deleteSlot(slotId: number) {
    localStorage.removeItem(getSlotKey(slotId));
    updateSlotUI(); // 更新弹窗里的列表
}

function loadGame(slotId: number) {
    currentSlot = slotId;
    const data = getSlotInfo(slotId);
    if (data) {
        playerStats = data;
    } else {
        // 新游戏初始化
        playerStats = { ...defaultStats };
        playerStats.lastPlayed = new Date().toLocaleString();
        
        // 给初始装备：5个石头
        playerStats.hotbar[0] = { ...SHOP_ITEMS.rock, count: 5 };
        
        saveGame();
    }
    updateCurrentSlotDisplay();
}

function updateCurrentSlotDisplay() {
    const el = document.getElementById('current-slot-display');
    const menuCredits = document.getElementById('menu-credits');
    if (el && menuCredits) {
        menuCredits.style.display = 'block';
        el.innerText = `SLOT ${currentSlot} | Credits: ${playerStats.credits}`;
    }
}

// --- Inventory 管理 ---
function addToInventory(itemId: string, quantity: number = 1) {
    // Check if it's a legendary item
    const legendaryItem = LEGENDARY_ITEMS[itemId];
    if (legendaryItem) {
        // Convert legendary item to Item format
        const item: Item = {
            id: legendaryItem.id,
            name: getLegendaryItemName(legendaryItem.id),
            type: ItemType.PASSIVE,
            icon: legendaryItem.icon,
            stackable: false,
            cost: 0,
            description: getLegendaryItemDesc(legendaryItem.id)
        };
        // Check if already in inventory
        const existing = playerStats.inventory.find(i => i.id === itemId);
        if (!existing) {
            playerStats.inventory.push(item);
        }
        return;
    }
    
    // Regular items and skills
    const itemTemplate = SHOP_ITEMS[itemId] || SHOP_SKILLS[itemId];
    if (!itemTemplate) return;

    if (itemTemplate.stackable) {
        const existing = playerStats.inventory.find(i => i.id === itemId);
        if (existing && existing.count !== undefined) {
            existing.count += quantity;
        } else {
            playerStats.inventory.push({ ...itemTemplate, count: quantity });
        }
    } else {
        playerStats.inventory.push({ ...itemTemplate });
    }
}

function removeFromInventory(itemId: string, quantity: number = 1) {
    const index = playerStats.inventory.findIndex(i => i.id === itemId);
    if (index === -1) return;

    const item = playerStats.inventory[index];
    if (item.stackable && item.count !== undefined) {
        item.count -= quantity;
        if (item.count <= 0) {
            playerStats.inventory.splice(index, 1);
        }
    } else {
        playerStats.inventory.splice(index, 1);
    }
}

function equipToHotbar(item: Item, slotIndex: number) {
    // 如果目标位置已有物品，交换到背包
    const existing = playerStats.hotbar[slotIndex];
    if (existing) {
        addToInventory(existing.id, existing.count || 1);
    }
    
    // 复制物品到快捷栏（保留全部数量）
    playerStats.hotbar[slotIndex] = { ...item };
    // 从背包移除全部数量
    removeFromInventory(item.id, item.count || 1);
}

function unequipFromHotbar(slotIndex: number) {
    const item = playerStats.hotbar[slotIndex];
    if (!item) return;
    
    addToInventory(item.id, item.count || 1);
    playerStats.hotbar[slotIndex] = null;
}

// --- 辅助函数 ---
function updateBearHealthBar() {
    const fill = document.querySelector('.bear-health-fill') as HTMLElement;
    if (fill) {
        const percent = Math.max(0, (bearState.health / bearState.maxHealth) * 100);
        fill.style.width = percent + '%';
    }
}

// 显示熊愤怒消息
function showBearAngryMessage(speedPercent: number) {
    // 创建或获取消息元素
    let msgEl = document.getElementById('bear-angry-message');
    if (!msgEl) {
        msgEl = document.createElement('div');
        msgEl.id = 'bear-angry-message';
        msgEl.style.cssText = `
            position: fixed;
            top: 30%;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(139, 0, 0, 0.9);
            color: #ff6666;
            padding: 20px 40px;
            border-radius: 10px;
            font-size: 18px;
            font-weight: bold;
            text-align: center;
            z-index: 1000;
            border: 3px solid #ff0000;
            text-shadow: 2px 2px 4px #000;
            animation: shake 0.5s ease-in-out;
        `;
        document.body.appendChild(msgEl);
        
        // 添加抖动动画
        const style = document.createElement('style');
        style.textContent = `
            @keyframes shake {
                0%, 100% { transform: translateX(-50%) rotate(0deg); }
                25% { transform: translateX(-50%) rotate(-2deg); }
                75% { transform: translateX(-50%) rotate(2deg); }
            }
        `;
        document.head.appendChild(style);
    }
    
    // 设置消息内容
    msgEl.textContent = t('bearAngryMessage').replace('{0}', speedPercent.toString());
    msgEl.style.display = 'block';
    
    // 3秒后隐藏
    setTimeout(() => {
        if (msgEl) msgEl.style.display = 'none';
    }, 3000);
}

function getLockDescription(requirement: string): string {
    if (requirement.includes('-')) {
        const [stat, level] = requirement.split('-');
        const statName = BODY_UPGRADES[stat]?.nameKey || stat;
        return `${t(statName as any)} Lvl ${level}`;
    }
    const item = LEGENDARY_ITEMS[requirement];
    if (item) {
        const nameKey = `legendary${requirement.split('-').map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join('')}` as any;
        return `${t('msgRequiredItem')}: ${t(nameKey)}`;
    }
    return requirement;
}

// --- 更新死亡计数器 ---
function updateDeathCounter() {
    const deathCounter = document.getElementById('death-counter');
    if (deathCounter) {
        deathCounter.innerText = `${t('roundLabel')}: ${playerStats.deathCount + 1}`;
    }
}

// --- 更新所有 UI 文本（多语言） ---
function updateAllUIText() {
    // Main Menu
    const gameTitle = document.getElementById('game-title');
    if (gameTitle) gameTitle.innerHTML = t('gameTitle').replace(' SIMULATOR', '<br>SIMULATOR');
    
    const btnNewGame = document.getElementById('btn-new-game');
    if (btnNewGame) btnNewGame.innerText = `1. ${t('newGame')}`;
    
    const btnLoadGame = document.getElementById('btn-load-game');
    if (btnLoadGame) btnLoadGame.innerText = `2. ${t('loadGame')}`;
    
    const btnControls = document.getElementById('btn-controls');
    if (btnControls) btnControls.innerText = `3. ${t('controls')}`;
    
    // HUD
    const titleCard = document.getElementById('title-card');
    if (titleCard) titleCard.innerText = t('runOrFight');
    
    const bearHealthLabel = document.getElementById('bear-health-label');
    if (bearHealthLabel) bearHealthLabel.textContent = t('bearLabel');
    
    const staminaLabel = document.getElementById('stamina-label');
    if (staminaLabel) staminaLabel.textContent = t('staminaLabel');
    
    // Controls modal
    const controlsTitle = document.getElementById('controls-title');
    if (controlsTitle) controlsTitle.textContent = t('controlsTitle');
    
    const controlsMove = document.getElementById('controls-move');
    if (controlsMove) controlsMove.textContent = t('controlsMove');
    
    const controlsLook = document.getElementById('controls-look');
    if (controlsLook) controlsLook.textContent = t('controlsLook');
    
    const controlsSprint = document.getElementById('controls-sprint');
    if (controlsSprint) controlsSprint.textContent = t('controlsSprint');
    
    const controlsSwitch = document.getElementById('controls-switch');
    if (controlsSwitch) controlsSwitch.textContent = t('controlsSwitch');
    
    const controlsUse = document.getElementById('controls-use');
    if (controlsUse) controlsUse.textContent = t('controlsUse');
    
    const controlsClose = document.getElementById('btn-close-controls');
    if (controlsClose) controlsClose.textContent = t('controlsClose');
    
    // Shop会在renderShop时更新
    const shopScreen = document.getElementById('shop-screen');
    if (shopScreen && shopScreen.style.display !== 'none') {
        renderShop();
    }
    
    // 更新死亡计数器
    updateDeathCounter();
    
    // Slot Modal Cancel 按钮
    const btnSlotCancel = document.getElementById('btn-slot-cancel');
    if (btnSlotCancel) btnSlotCancel.textContent = t('cancel');
}

function checkUpgradeLock(stat: string, nextLevel: number): string | null {
    if (stat === 'throwPower' && playerStats.bodyStats.strength < 3) {
        return 'strength-3';
    }
    if (nextLevel >= 6) {
        const requiredItem = stat + '-6';
        for (const [key, item] of Object.entries(LEGENDARY_ITEMS)) {
            if (item.requiredForUpgrade === requiredItem && !playerStats.legendaryItems.includes(key)) {
                return key;
            }
        }
    }
    return null;
}

// --- 传奇物品生成 ---
function spawnLegendaryItems() {
    legendarySpawns.forEach(s => scene.remove(s.mesh));
    legendarySpawns.length = 0;
    
    Object.values(LEGENDARY_ITEMS).forEach(item => {
        if (!playerStats.legendaryItems.includes(item.id)) {
            if (Math.random() < item.spawnChance) {
                const angle = Math.random() * Math.PI * 2;
                const distance = 10 + Math.random() * 30;
                const position = new THREE.Vector3(
                    Math.cos(angle) * distance,
                    1,
                    Math.sin(angle) * distance
                );
                
                const geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
                const material = new THREE.MeshBasicMaterial({ 
                    color: 0xffd700
                });
                const mesh = new THREE.Mesh(geometry, material);
                mesh.position.copy(position);
                scene.add(mesh);
                
                legendarySpawns.push({ position, item, mesh });
            }
        }
    });
}

function spawnTemporaryPickups() {
    worldPickups.forEach(p => scene.remove(p.mesh));
    worldPickups.length = 0;
    
    const tempItemIds = ['potion', 'bearspray'];
    const spawnCount = 2 + Math.floor(Math.random() * 3);
    
    for (let i = 0; i < spawnCount; i++) {
        const itemId = tempItemIds[Math.floor(Math.random() * tempItemIds.length)];
        const item = SHOP_ITEMS[itemId];
        if (!item) continue;
        
        const angle = Math.random() * Math.PI * 2;
        const distance = 5 + Math.random() * 20;
        const position = new THREE.Vector3(
            Math.cos(angle) * distance,
            0.5,
            Math.sin(angle) * distance
        );
        
        const geometry = new THREE.SphereGeometry(0.3, 16, 16);
        const material = new THREE.MeshBasicMaterial({ 
            color: 0x00ff00
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.copy(position);
        scene.add(mesh);
        
        worldPickups.push({ id: itemId, position, mesh, item });
    }
}

// --- 游戏状态 ---
const state = {
    isPlaying: false,
    isDead: false,
    isDeathSequence: false,  // 死亡动画序列进行中
    lastTime: performance.now(),
    survivalTime: 0,
    showTitle: false
};

// --- 投射物系统 ---
const projectiles: { mesh: THREE.Mesh, velocity: THREE.Vector3 }[] = [];

// --- Hotbar 系统 ---
let currentWeaponIndex = 0;

// --- 出拳系统 ---
let isPunching = false;
let punchCooldown = 0;

function selectWeapon(index: number) {
    if (index < 0 || index > 6) return; // Now 7 slots (0-6)
    currentWeaponIndex = index;
    
    // Update UI
    document.querySelectorAll('#hotbar .hotbar-slot').forEach((el, i) => {
        if (i === index) el.classList.add('selected');
        else el.classList.remove('selected');
    });
    
    // Update hand display
    updateHandDisplay();
}

function throwRock() {
    const currentItem = playerStats.hotbar[currentWeaponIndex];
    if (!currentItem || currentItem.id !== 'rock' || !currentItem.count || currentItem.count <= 0) {
        console.log(t('msgNoRocks'));
        return;
    }
    
    const rockGeometry = new THREE.IcosahedronGeometry(0.2, 0);
    const rockMaterial = new THREE.MeshBasicMaterial({ color: 0x888888 });
    const rock = new THREE.Mesh(rockGeometry, rockMaterial);
    
    rock.position.copy(camera.position);
    rock.position.add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(0.5));
    scene.add(rock);
    
    const velocity = camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(20);
    velocity.y += 3;
    
    projectiles.push({ mesh: rock, velocity });
    
    // 立即消耗石头
    currentItem.count--;
    if (currentItem.count <= 0) {
        playerStats.hotbar[currentWeaponIndex] = null;
    }
    updateGameHotbar();
}

function executePunch() {
    if (isPunching || punchCooldown > 0) return;
    
    isPunching = true;
    punchCooldown = 1.0;
    
    const direction = camera.getWorldDirection(new THREE.Vector3());
    const bearDir = new THREE.Vector3()
        .subVectors(bear.position, camera.position)
        .normalize();
    
    const angle = direction.angleTo(bearDir);
    
    if (angle < Math.PI / 6) {
        const strength = playerStats.bodyStats.strength;
        const superhumanThreshold = 10;
        
        if (strength >= superhumanThreshold) {
            const damage = (strength - superhumanThreshold + 1) * 5;
            bearState.health -= damage;
            console.log(`${t('msgPunchHit')}: ${bearState.health}`);
            
            const bearHealthContainer = document.getElementById('bear-health-container');
            if (bearHealthContainer) bearHealthContainer.style.display = 'block';
            updateBearHealthBar();
        } else {
            // 激怒熊（最多3倍速度）
            if (bearState.speedMultiplier < 3.0) {
                bearState.speedMultiplier += 0.1;
            }
            
            // 显示愤怒消息
            showBearAngryMessage(Math.round(bearState.speedMultiplier * 100 - 100));
        }
    }
    
    setTimeout(() => { isPunching = false; }, 500);
}

document.addEventListener('mousedown', () => {
    if (!state.isPlaying) return;

    // 检查熊是否在近战范围
    const distanceToBear = bear.position.distanceTo(camera.position);
    if (distanceToBear < 2.0) {
        const healthLevel = playerStats.bodyStats.health;
        if (healthLevel >= 8) {
            executePunch();
            return;
        }
    }
    
    // 正常使用物品
    const currentItem = playerStats.hotbar[currentWeaponIndex];
    if (currentItem?.id === 'rock') {
        throwRock();
    } else if (currentItem?.type === ItemType.SKILL) {
        console.log(`${t('msgUsingSkill')}: ${getItemDisplayName(currentItem.id)}`);
    }
});

// --- 初始化语言系统 ---
initLanguage();

// 设置初始语言按钮状态
const savedLang = getLanguage();
document.querySelectorAll('.lang-btn').forEach(btn => {
    if (btn.getAttribute('data-lang') === savedLang) {
        btn.classList.add('active');
    } else {
        btn.classList.remove('active');
    }
});

// 初始化 UI 文本
updateAllUIText();

// --- UI 逻辑与绑定 ---
const mainMenu = document.getElementById('main-menu');
const hud = document.getElementById('hud');
const controlsModal = document.getElementById('controls-modal');
const slotModal = document.getElementById('slot-modal');
const slotModalTitle = document.getElementById('slot-modal-title');
const titleCardElement = document.getElementById('title-card');
const timerElement = document.getElementById('timer');
const damageOverlay = document.getElementById('damage-overlay');
const shopScreen = document.getElementById('shop-screen');
const shopBalance = document.getElementById('shop-balance');

// 开始死亡序列 - 慢动作攻击动画
function startDeathSequence() {
    if (state.isDeathSequence || state.isDead) return;
    
    state.isDeathSequence = true;
    
    // 禁用玩家移动
    moveState.forward = false;
    moveState.backward = false;
    moveState.left = false;
    moveState.right = false;
    moveState.isRunning = false;
    
    // 熊面向玩家（使用和追逐相同的方式）
    const dirToPlayer = new THREE.Vector3().subVectors(camera.position, bear.position);
    dirToPlayer.y = 0;
    dirToPlayer.normalize();
    const lookTarget = bear.position.clone().add(dirToPlayer);
    lookTarget.y = bear.position.y;
    bear.lookAt(lookTarget);
    
    // 熊停止移动
    bearState.speedMultiplier = 0;
    
    // 播放攻击动画，0.2倍速慢动作
    // 先强制切换状态以确保动画播放
    currentBearAnimState = null;
    playBearAnimation('attack');
    
    // 设置慢动作
    if (currentBearAnimation) {
        currentBearAnimation.timeScale = 0.2;
        
        // 3.3秒后显示死亡
        setTimeout(() => {
            triggerDeath();
        }, 3300);
    } else {
        // 如果没有动画，直接死亡
        setTimeout(() => {
            triggerDeath();
        }, 3300);
    }
}

function triggerDeath() {
    if (state.isDead) return;
    state.isDead = true;
    state.isDeathSequence = false;
    state.isPlaying = false;
    controls.unlock(); 

    // Visuals
    if (damageOverlay) damageOverlay.style.opacity = '0.8';
    
    // Show "YOU ARE DEAD" message
    const deathMessage = document.getElementById('death-message');
    if (deathMessage) {
        deathMessage.textContent = t('youAreDead');
        deathMessage.style.display = 'block';
    }
    
    // Calculate Rewards
    const earned = Math.floor(state.survivalTime * 10);
    playerStats.credits += earned;
    playerStats.playTime += state.survivalTime;
    playerStats.deathCount++;
    saveGame();

    // Wait 1.5s then show shop
    setTimeout(() => {
        if (deathMessage) deathMessage.style.display = 'none';
        if (shopScreen) shopScreen.style.display = 'flex';
        if (hud) hud.style.display = 'none';
        renderShop();
    }, 1500);
}

function updateShopUI() {
    if (shopBalance) shopBalance.innerText = playerStats.credits.toString();
    const shopRound = document.getElementById('shop-round');
    if (shopRound) shopRound.innerText = (playerStats.deathCount + 1).toString();
}

// --- Shop 渲染函数 ---
function renderBodyShop() {
    const grid = document.getElementById('shop-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    grid.className = 'body-spec-view'; // Change layout class
    
    // Left: Character Visual
    const charVisual = document.createElement('div');
    charVisual.className = 'character-visual';
    charVisual.innerHTML = `
        <div class="body-icon">👤</div>
        <p class="body-label">YOUR STATS</p>
    `;
    
    // Right: Stat List
    const statList = document.createElement('div');
    statList.className = 'stat-list';
    
    Object.entries(BODY_UPGRADES).forEach(([key, upgrade]) => {
        const currentLevel = playerStats.bodyStats[key as keyof typeof playerStats.bodyStats];
        const nextLevel = currentLevel + 1;
        const cost = upgrade.baseCost * currentLevel;
        const maxLevel = 10;
        const fillPercent = (currentLevel / maxLevel) * 100;
        const realWorldPercent = (currentLevel / maxLevel).toFixed(2);
        
        const unlockReq = checkUpgradeLock(key, nextLevel);
        
        const statRow = document.createElement('div');
        statRow.className = 'stat-row';
        statRow.innerHTML = `
            <div class="stat-info">
                <div class="stat-header">
                    <span class="stat-icon">${upgrade.icon}</span>
                    <span class="stat-name">${t(upgrade.nameKey)}</span>
                    <span class="stat-level">${realWorldPercent}x ${t(upgrade.refKey)}</span>
                </div>
                <div class="stat-bar">
                    <div class="stat-fill" style="width: ${fillPercent}%; background: ${upgrade.color}"></div>
    </div>
                <p class="stat-desc">${t(upgrade.descKey)}</p>
                ${unlockReq ? `<p class="unlock-hint">🔒 ${getLockDescription(unlockReq)}</p>` : ''}
  </div>
            <button class="btn-upgrade" data-stat="${key}" ${unlockReq ? 'disabled' : ''}>
                <span class="upgrade-icon">+</span>
                <span class="upgrade-cost">${cost} C</span>
            </button>
        `;
        
        const btn = statRow.querySelector('.btn-upgrade') as HTMLButtonElement;
        if (!unlockReq) {
            btn.addEventListener('click', () => buyBodyUpgrade(key as keyof typeof playerStats.bodyStats));
        }
        
        statList.appendChild(statRow);
    });
    
    grid.appendChild(charVisual);
    grid.appendChild(statList);
}

function renderSkillShop() {
    const grid = document.getElementById('shop-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    Object.values(SHOP_SKILLS).forEach(skill => {
        const owned = playerStats.purchasedSkills.includes(skill.id);
        
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
            <div class="icon">${skill.icon}</div>
            <div class="name">${getItemDisplayName(skill.id)}</div>
            <div class="cost">${owned ? 'OWNED' : skill.cost + ' C'}</div>
        `;
        if (!owned) {
            card.addEventListener('click', () => buySkill(skill.id));
        } else {
            card.style.opacity = '0.5';
        }
        grid.appendChild(card);
    });
}

function renderItemShop() {
    const grid = document.getElementById('shop-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    Object.values(SHOP_ITEMS).forEach(item => {
        if (item.cost === 0) return; // Skip free items
        
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
            <div class="icon">${item.icon}</div>
            <div class="name">${getItemDisplayName(item.id)}</div>
            <div class="cost">${item.cost} C</div>
        `;
        card.addEventListener('click', () => buyItem(item.id));
        grid.appendChild(card);
    });
}

function renderInventory() {
    const grid = document.getElementById('inventory-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    playerStats.inventory.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = 'item-card';
        card.draggable = true;
        card.dataset.itemIndex = index.toString();
        card.innerHTML = `
            <div class="icon">${item.icon}</div>
            <div class="name">${getItemDisplayName(item.id)}</div>
            ${item.count ? `<div class="count">x${item.count}</div>` : ''}
        `;
        
        // Drag start
        card.addEventListener('dragstart', (e) => {
            e.dataTransfer!.setData('source', 'inventory');
            e.dataTransfer!.setData('index', index.toString());
            card.classList.add('dragging');
        });
        
        card.addEventListener('dragend', () => {
            card.classList.remove('dragging');
        });
        
        grid.appendChild(card);
    });
}

function renderShopHotbar() {
    const container = document.getElementById('shop-hotbar');
    if (!container) return;
    
    container.innerHTML = '';
    playerStats.hotbar.forEach((item, index) => {
        const slot = document.createElement('div');
        slot.className = 'shop-hotbar-slot';
        slot.dataset.slotIndex = index.toString();
        slot.innerHTML = `
            <div class="key-hint">${index + 1}</div>
            ${item ? `
                <div class="icon">${item.icon}</div>
                ${item.count ? `<div class="count">x${item.count}</div>` : ''}
            ` : ''}
        `;
        
        // Allow drop
        slot.addEventListener('dragover', (e) => {
            e.preventDefault();
            slot.classList.add('drag-over');
        });
        
        slot.addEventListener('dragleave', () => {
            slot.classList.remove('drag-over');
        });
        
        slot.addEventListener('drop', (e) => {
            e.preventDefault();
            slot.classList.remove('drag-over');
            
            const source = e.dataTransfer!.getData('source');
            const sourceIndex = parseInt(e.dataTransfer!.getData('index'));
            
            if (source === 'inventory') {
                const item = playerStats.inventory[sourceIndex];
                equipToHotbar(item, index);
                saveGame();
                renderShop();
            } else if (source === 'hotbar') {
                // Swap hotbar slots
                const temp = playerStats.hotbar[index];
                playerStats.hotbar[index] = playerStats.hotbar[sourceIndex];
                playerStats.hotbar[sourceIndex] = temp;
                saveGame();
                renderShop();
            }
        });
        
        // Make hotbar items draggable (for unequip or swap)
        if (item) {
            slot.draggable = true;
            slot.addEventListener('dragstart', (e) => {
                e.dataTransfer!.setData('source', 'hotbar');
                e.dataTransfer!.setData('index', index.toString());
            });
            
            // Right-click to unequip
            slot.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                unequipFromHotbar(index);
                saveGame();
                renderShop();
            });
        }
        
        container.appendChild(slot);
    });
}

function renderShop() {
    // 更新商店 UI 文本
    const shopTitle = document.querySelector('.shop-header h1');
    if (shopTitle) shopTitle.textContent = t('shopTitle');
    
    const tabs = document.querySelectorAll('.shop-tab');
    if (tabs[0]) tabs[0].textContent = t('tabBody');
    if (tabs[1]) tabs[1].textContent = t('tabSkills');
    if (tabs[2]) tabs[2].textContent = t('tabItems');
    
    const shopLabel = document.querySelector('.shop-items-panel h3');
    if (shopLabel) shopLabel.textContent = t('shopLabel');
    
    const invLabel = document.querySelector('.inventory-panel h3');
    if (invLabel) invLabel.textContent = t('inventoryLabel');
    
    const hotbarLabel = document.querySelector('.hotbar-label');
    if (hotbarLabel) hotbarLabel.textContent = t('equippedLabel') + ':';
    
    const btnRetry = document.getElementById('btn-retry');
    if (btnRetry) btnRetry.textContent = t('nextRound');
    
    const btnMenu = document.getElementById('btn-menu');
    if (btnMenu) btnMenu.textContent = t('mainMenu');
    
    const activeTab = document.querySelector('.shop-tab.active')?.getAttribute('data-tab') || 'body';
    
    if (activeTab === 'body') renderBodyShop();
    else if (activeTab === 'skills') renderSkillShop();
    else renderItemShop();
    
    renderInventory();
    renderShopHotbar();
    updateShopUI();
}

// --- 购买逻辑 ---
function buyBodyUpgrade(stat: keyof typeof playerStats.bodyStats) {
    const upgrade = BODY_UPGRADES[stat];
    const cost = upgrade.baseCost * playerStats.bodyStats[stat];
    
    if (playerStats.credits >= cost) {
        playerStats.credits -= cost;
        playerStats.bodyStats[stat]++;
        saveGame();
        renderShop();
    } else {
        alert(t('msgNotEnoughCredits'));
    }
}

function buySkill(skillId: string) {
    if (playerStats.purchasedSkills.includes(skillId)) return;
    
    const skill = SHOP_SKILLS[skillId];
    if (playerStats.credits >= skill.cost) {
        playerStats.credits -= skill.cost;
        playerStats.purchasedSkills.push(skillId);
        addToInventory(skillId, 1);
        saveGame();
        renderShop();
    } else {
        alert(t('msgNotEnoughCredits'));
    }
}

function buyItem(itemId: string) {
    const item = SHOP_ITEMS[itemId];
    if (playerStats.credits >= item.cost) {
        playerStats.credits -= item.cost;
        const quantity = itemId === 'rock' ? 5 : 1; // 石头一次买5个
        addToInventory(itemId, quantity);
        saveGame();
        renderShop();
    } else {
        alert(t('msgNotEnoughCredits'));
    }
}

let slotMode: 'NEW' | 'LOAD' = 'NEW';

function updateSlotUI() {
    // 更新标题
    if (slotModalTitle) {
        if (slotMode === 'NEW') {
            slotModalTitle.innerText = `${t('newGame')} - ${t('selectSlot')}`;
        } else {
            slotModalTitle.innerText = t('loadGame');
        }
    }
    
    for (let i = 1; i <= 3; i++) {
        const slotEl = document.querySelector(`.save-slot[data-slot="${i}"]`) as HTMLElement;
        const infoEl = slotEl?.querySelector('.slot-info');
        if (slotEl && infoEl) {
            const data = getSlotInfo(i);
            const hasData = !!data;
            
            if (data) {
                const round = (data.deathCount || 0) + 1;
                infoEl.innerHTML = `${t('credits')}: ${data.credits}<br>${t('round')}: ${round}<br>${t('lastPlayed')}: ${data.lastPlayed}`;
            } else {
                infoEl.innerHTML = t('emptySlot');
            }
            
            // 根据模式禁用/启用槽位
            if (slotMode === 'NEW') {
                // NEW 模式：只能选择空槽位
                if (hasData) {
                    slotEl.style.opacity = '0.5';
                    slotEl.style.cursor = 'not-allowed';
                    slotEl.classList.add('disabled');
                } else {
                    slotEl.style.opacity = '1';
                    slotEl.style.cursor = 'pointer';
                    slotEl.classList.remove('disabled');
                }
            } else {
                // LOAD 模式：只能选择有数据的槽位
                if (hasData) {
                    slotEl.style.opacity = '1';
                    slotEl.style.cursor = 'pointer';
                    slotEl.classList.remove('disabled');
                } else {
                    slotEl.style.opacity = '0.5';
                    slotEl.style.cursor = 'not-allowed';
                    slotEl.classList.add('disabled');
                }
            }
        }
    }
}

function updateGameHotbar() {
    document.querySelectorAll('#hotbar .hotbar-slot').forEach((slot, index) => {
        const item = playerStats.hotbar[index];
        const iconEl = slot.querySelector('.item-icon') as HTMLElement;
        const countEl = slot.querySelector('.item-count') as HTMLElement;
        
        if (item) {
            iconEl.innerText = item.icon;
            if (item.stackable && item.count !== undefined && countEl) {
                countEl.innerText = `x${item.count}`;
            } else if (countEl) {
                countEl.innerText = '';
            }
        } else {
            iconEl.innerText = '';
            if (countEl) countEl.innerText = '';
        }
        
        if (index === currentWeaponIndex) {
            slot.classList.add('selected');
        } else {
            slot.classList.remove('selected');
        }
    });
    
    // 更新手部显示
    updateHandDisplay();
}

// --- 拾取提示系统 ---
function showPickupNotification(message: string, isLegendary: boolean = false) {
    const notification = document.getElementById('pickup-notification');
    if (!notification) return;
    
    notification.textContent = message;
    notification.style.display = 'block';
    notification.style.opacity = '1';
    
    if (isLegendary) {
        notification.style.borderColor = '#ffd700';
        notification.style.color = '#ffd700';
    } else {
        notification.style.borderColor = '#00ff00';
        notification.style.color = '#00ff00';
    }
    
    // 3秒后淡出
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => {
            notification.style.display = 'none';
        }, 500);
    }, 3000);
}

function startGame() {
    if (mainMenu) mainMenu.style.display = 'none';
    if (hud) hud.style.display = 'block';
    if (slotModal) slotModal.style.display = 'none';
    if (shopScreen) shopScreen.style.display = 'none';
    if (damageOverlay) damageOverlay.style.opacity = '0';
    
    updateDeathCounter();
    
    // Reset Game State
    state.isDead = false;
    state.isDeathSequence = false;
    state.survivalTime = 0;
    playerStats.usedSkillsThisRound = []; // Reset skills
    
    // Reset stamina
    staminaState.current = staminaState.max;
    staminaState.exhausted = false;
    updateStaminaBar();
    
    // Update Hotbar
    updateGameHotbar();
    
    // Reset Positions
    camera.position.set(0, 1.6, 0);
    camera.rotation.set(0, 0, 0);
    
    // 随机熊位置 (15-25米)
    const randomAngle = Math.random() * Math.PI * 2;
    const randomDistance = 15 + Math.random() * 10;
    bear.position.set(
        Math.cos(randomAngle) * randomDistance,
        0,
        Math.sin(randomAngle) * randomDistance
    );
    
    // 重置熊动画状态
    if (bearModelLoaded) {
        playBearAnimation('chase');
    }
    
    // 重置熊状态
    bearState.health = bearState.maxHealth;
    bearState.speedMultiplier = 1.0;
    bearState.isDistracted = false;
    bearState.distractionTarget = null;
    
    // 隐藏熊血条
    const bearHealthContainer = document.getElementById('bear-health-container');
    if (bearHealthContainer) bearHealthContainer.style.display = 'none';
    
    // 生成传奇物品和临时拾取物
    spawnLegendaryItems();
    spawnTemporaryPickups();
    
    controls.lock();
}

// --- 语言切换 ---
document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-lang') as Language;
        setLanguage(lang);
        
        // 更新按钮激活状态
        document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // 更新所有 UI
        updateAllUIText();
    });
});

// Main Menu Buttons
document.getElementById('btn-new-game')?.addEventListener('click', () => {
    slotMode = 'NEW';
    updateSlotUI();
    if (slotModal) slotModal.style.display = 'block';
});

document.getElementById('btn-load-game')?.addEventListener('click', () => {
    slotMode = 'LOAD';
    updateSlotUI();
    if (slotModal) slotModal.style.display = 'block';
});

document.getElementById('btn-close-slots')?.addEventListener('click', () => {
    if (slotModal) slotModal.style.display = 'none';
});

// Slot Click Handlers
document.querySelectorAll('.save-slot').forEach(el => {
    el.addEventListener('click', (e) => {
        const target = e.currentTarget as HTMLElement;
        
        // 检查是否被禁用
        if (target.classList.contains('disabled')) {
            const slotId = Number(target.dataset.slot);
            const hasData = !!getSlotInfo(slotId);
            if (slotMode === 'NEW' && hasData) {
                alert(t('slotHasData'));
            } else if (slotMode === 'LOAD' && !hasData) {
                alert(t('slotEmpty'));
            }
            return;
        }
        
        const slotId = Number(target.dataset.slot);
        
        if (slotMode === 'NEW') {
            const existing = getSlotInfo(slotId);
            if (existing) {
                // 这种情况不应该发生，因为已经禁用了
                return;
            }
            // 创建新游戏
            currentSlot = slotId;
            playerStats = { ...defaultStats };
            playerStats.lastPlayed = new Date().toLocaleString();
            
            // 给初始装备：5个石头
            playerStats.hotbar[0] = { ...SHOP_ITEMS.rock, count: 5 };
            
            saveGame();
            startGame();
        } else {
            // LOAD 模式
            const existing = getSlotInfo(slotId);
            if (!existing) {
                // 这种情况不应该发生，因为已经禁用了
                return;
            }
            loadGame(slotId);
            startGame();
        }
        
        if (slotModal) slotModal.style.display = 'none';
    });
});

// Delete Slot Handlers
document.querySelectorAll('.btn-delete-slot').forEach(el => {
    el.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent selecting the slot
        const target = e.currentTarget as HTMLElement;
        const slotId = Number(target.dataset.slot);
        
        if (confirm(`${t('msgDeleteConfirm')} ${slotId}? ${t('msgDeleteWarning')}`)) {
            deleteSlot(slotId);
            updateSlotUI(); // 刷新槽位显示
        }
    });
});

// Shop Tab Switching
document.querySelectorAll('.shop-tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
        document.querySelectorAll('.shop-tab').forEach(t => t.classList.remove('active'));
        (e.currentTarget as HTMLElement).classList.add('active');
        renderShop();
    });
});

// Shop Listeners (removed old btn-buy-speed, now handled in renderShop)

document.getElementById('btn-retry')?.addEventListener('click', () => {
    startGame();
});

document.getElementById('btn-menu')?.addEventListener('click', () => {
    if (shopScreen) shopScreen.style.display = 'none';
    if (mainMenu) mainMenu.style.display = 'flex';
});

document.getElementById('btn-controls')?.addEventListener('click', () => {
    if (controlsModal) controlsModal.style.display = 'block';
});

document.getElementById('btn-close-controls')?.addEventListener('click', () => {
    if (controlsModal) controlsModal.style.display = 'none';
});

// --- 场景设置 ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
// 添加黑色迷雾，模仿 Doom 的黑暗氛围
scene.fog = new THREE.Fog(0x000000, 0, 30);

const clock = new THREE.Clock(); 

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.y = 1.6; // 玩家视线高度

const renderer = new THREE.WebGLRenderer({ antialias: false }); // 关闭抗锯齿以获得复古感
renderer.setSize(window.innerWidth, window.innerHeight);
// 开启像素化渲染 (如果在低分辨率下渲染再拉伸)
renderer.domElement.style.imageRendering = 'pixelated'; 
document.getElementById('game-container')?.appendChild(renderer.domElement);

// --- 光照 ---
const ambientLight = new THREE.AmbientLight(0xffffff, 2); // 强环境光
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 3);
dirLight.position.set(10, 30, 10);
dirLight.castShadow = true;
scene.add(dirLight);

// 添加半球光，让3D模型更好看
const hemiLight = new THREE.HemisphereLight(0xffffff, 0x888888, 2);
hemiLight.position.set(0, 50, 0);
scene.add(hemiLight);

// 添加点光源跟随玩家
const playerLight = new THREE.PointLight(0xffffff, 1, 20);
playerLight.position.set(0, 2, 0);
scene.add(playerLight);

// --- 地面 ---
// 使用棋盘格材质模拟地面，方便判断移动
const floorGeometry = new THREE.PlaneGeometry(100, 100);
const floorMaterial = new THREE.MeshBasicMaterial({ 
    color: 0x222222, 
    side: THREE.DoubleSide 
});
const floor = new THREE.Mesh(floorGeometry, floorMaterial);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// 添加网格辅助查看距离
const gridHelper = new THREE.GridHelper(100, 50, 0x444444, 0x111111);
scene.add(gridHelper);

// --- 熊 (3D Model) ---
let bear: THREE.Group | THREE.Object3D = new THREE.Object3D(); // 临时占位符
let bearMixer: THREE.AnimationMixer | null = null;
let bearAnimations: Record<string, THREE.AnimationClip> = {};
let bearActions: Record<string, THREE.AnimationAction> = {}; // 缓存 actions
let currentBearAnimation: THREE.AnimationAction | null = null;
let bearModelLoaded = false;

// 熊的动画状态
type BearAnimState = 'idle' | 'chase' | 'attack' | 'hit' | 'death' | 'angry' | 'eat';
let currentBearAnimState: BearAnimState | null = null;

// 动画名称映射
const BEAR_ANIM_MAP: Record<BearAnimState, string> = {
    'idle': 'Stand_Idle_01',
    'chase': 'Sprint',
    'attack': 'Attack_StandAngry_01_Low',  // 使用 Low 版本
    'hit': 'Trans_Stand_to_StandHind',     // 被击中但无伤害时的愤怒反应
    'death': 'Death_Stand_R01',
    'angry': 'StandAngry_Breathing_01',
    'eat': 'Stand_Eating_01'
};

// 加载熊模型
const gltfLoader = new GLTFLoader();
gltfLoader.load(
    '/model/realistic_animated_bear_3d_model_free_download-v1.glb',
    (gltf) => {
        bear = gltf.scene;
        
        // 计算模型边界来确定合适的缩放
        const box = new THREE.Box3().setFromObject(gltf.scene);
        const size = box.getSize(new THREE.Vector3());
        console.log('模型原始大小:', size);
        
        // 根据模型大小自动缩放到约2米高
        const targetHeight = 2;
        const scaleFactor = targetHeight / size.y;
        bear.scale.set(scaleFactor, scaleFactor, scaleFactor);
        console.log('缩放因子:', scaleFactor);
        
        bear.position.set(0, 0, -10);
        
        // 保持原始纹理，只调整光照响应
        bear.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
                const mesh = child as THREE.Mesh;
                mesh.castShadow = true;
                mesh.receiveShadow = true;
                
                // 确保材质正确响应光照
                if (mesh.material) {
                    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
                    materials.forEach((mat: any) => {
                        if (mat.isMeshStandardMaterial) {
                            mat.needsUpdate = true;
                        }
                    });
                }
            }
        });
        
        console.log('熊模型已加载原始纹理');
        
        scene.add(bear);
        
        // 设置动画
        bearMixer = new THREE.AnimationMixer(bear);
        gltf.animations.forEach((clip) => {
            // 移除动画中的位置轨道（Root Motion），防止与代码移动冲突
            const tracksToKeep = clip.tracks.filter(track => {
                // 只保留旋转和缩放，移除位置轨道
                const isPositionTrack = track.name.endsWith('.position');
                if (isPositionTrack) {
                    console.log('移除根运动轨道:', track.name);
                }
                return !isPositionTrack;
            });
            clip.tracks = tracksToKeep;
            
            bearAnimations[clip.name] = clip;
            // 预创建并缓存所有 actions
            const action = bearMixer!.clipAction(clip);
            bearActions[clip.name] = action;
        });
        
        // 播放默认动画
        playBearAnimation('chase');
        bearModelLoaded = true;
        
        console.log('熊模型加载完成，动画数量:', gltf.animations.length);
    },
    (progress) => {
        console.log('加载熊模型中...', Math.round((progress.loaded / progress.total) * 100) + '%');
    },
    (error) => {
        console.error('加载熊模型失败:', error);
    }
);

// 播放熊动画 - chase/angry 循环，attack/death 只播放一次
function playBearAnimation(state: BearAnimState) {
    const animName = BEAR_ANIM_MAP[state];
    if (!bearMixer || !bearActions[animName]) {
        console.warn('动画不存在:', animName, '可用动画:', Object.keys(bearActions));
        return;
    }
    
    // 如果已经是同一个状态，完全不做任何操作
    if (currentBearAnimState === state) {
        return;
    }
    
    console.log('切换动画:', currentBearAnimState, '->', state);
    
    const newAction = bearActions[animName];
    
    // 决定是否循环：chase 和 angry 需要循环，attack 和 death 不循环
    const shouldLoop = (state === 'chase' || state === 'angry' || state === 'idle');
    
    // 配置新动画
    newAction.setLoop(shouldLoop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    newAction.clampWhenFinished = !shouldLoop;
    newAction.timeScale = 0.5;
    
    // 使用 crossFade 平滑过渡到新动画
    if (currentBearAnimation && currentBearAnimation !== newAction) {
        // 先重置新动画的权重
        newAction.reset();
        newAction.setEffectiveWeight(1);
        newAction.setEffectiveTimeScale(0.5);
        
        // 淡出当前动画，淡入新动画（不使用 warp）
        currentBearAnimation.fadeOut(0.3);
        newAction.fadeIn(0.3);
        newAction.play();
    } else {
        // 第一次播放
        newAction.reset();
        newAction.setEffectiveWeight(1);
        newAction.play();
    }
    
    currentBearAnimation = newAction;
    currentBearAnimState = state;
}


// --- 2D 手部显示系统 ---
const hudScene = new THREE.Scene();
const hudCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 10);

// 创建手部纹理（临时占位符，可以替换为真实图片）
function createHandTexture(itemIcon: string): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return new THREE.CanvasTexture(canvas);
    
    // 透明背景
    ctx.clearRect(0, 0, 256, 256);
    
    // 画手（简单的肉色形状）
    ctx.fillStyle = '#e8beac';
    // 手掌
    ctx.beginPath();
    ctx.ellipse(128, 180, 60, 50, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // 手指
    const fingerPositions = [
        { x: 70, y: 120, angle: -0.3 },
        { x: 95, y: 90, angle: -0.15 },
        { x: 128, y: 80, angle: 0 },
        { x: 161, y: 90, angle: 0.15 },
        { x: 186, y: 120, angle: 0.3 }
    ];
    
    fingerPositions.forEach(finger => {
        ctx.save();
        ctx.translate(finger.x, finger.y);
        ctx.rotate(finger.angle);
        ctx.beginPath();
        ctx.roundRect(-12, -40, 24, 60, 10);
        ctx.fill();
        ctx.restore();
    });
    
    // 画持有的物品
    if (itemIcon) {
        ctx.font = '64px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(itemIcon, 128, 100);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
}

// 手部精灵
let currentHandTexture = createHandTexture('🪨');
const handMaterial = new THREE.SpriteMaterial({ 
    map: currentHandTexture,
    transparent: true 
});
const handSprite = new THREE.Sprite(handMaterial);
handSprite.position.set(0.5, -0.5, -1);
handSprite.scale.set(0.8, 0.8, 1);
hudScene.add(handSprite);

// 更新手部显示
function updateHandDisplay() {
    const currentItem = playerStats.hotbar[currentWeaponIndex];
    let icon = '';
    
    if (currentItem) {
        icon = currentItem.icon;
    }
    
    // 更新纹理
    currentHandTexture = createHandTexture(icon);
    handMaterial.map = currentHandTexture;
    handMaterial.needsUpdate = true;
}

// --- 控制器 ---
const controls = new PointerLockControls(camera, document.body);

controls.addEventListener('lock', () => {
    state.isPlaying = true;
    state.survivalTime = 0; // 重置时间

    // Show Title Card
    if (titleCardElement) {
        titleCardElement.style.opacity = '1';
        setTimeout(() => {
            titleCardElement.style.opacity = '0';
        }, 2500);
    }
});

controls.addEventListener('unlock', () => {
    if (state.isDead) return; // Death handled in triggerDeath

    state.isPlaying = false;

    // 结算逻辑 (暂停时保存)
    if (state.survivalTime > 1.0) { 
        const earned = Math.floor(state.survivalTime * 10);
        playerStats.credits += earned;
        playerStats.playTime += state.survivalTime;
        saveGame();
        // alert 已被商店界面替代
    }

    // 回到主菜单
    if (mainMenu) mainMenu.style.display = 'flex';
    if (hud) hud.style.display = 'none';
});

// --- 移动逻辑 ---
const moveState = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    isRunning: false,
    velocity: new THREE.Vector3(),
    direction: new THREE.Vector3()
};

// 体力系统
const staminaState = {
    current: 100,
    max: 100,
    drainRate: 20,      // 每秒消耗
    regenRate: 15,      // 每秒恢复
    exhausted: false,   // 体力耗尽状态
    exhaustedThreshold: 30  // 恢复到多少才能再次冲刺
};

function updateStaminaBar() {
    const fill = document.getElementById('stamina-fill');
    if (fill) {
        const percent = (staminaState.current / staminaState.max) * 100;
        fill.style.width = percent + '%';
        
        if (staminaState.exhausted) {
            fill.classList.add('exhausted');
        } else {
            fill.classList.remove('exhausted');
        }
    }
}

const onKeyDown = (event: KeyboardEvent) => {
    // 死亡序列期间禁用所有输入
    if (state.isDeathSequence) return;
    
    switch (event.code) {
        case 'ArrowUp':
        case 'KeyW': moveState.forward = true; break;
        case 'ArrowLeft':
        case 'KeyA': moveState.left = true; break;
        case 'ArrowDown':
        case 'KeyS': moveState.backward = true; break;
        case 'ArrowRight':
        case 'KeyD': moveState.right = true; break;
        case 'ShiftLeft':
        case 'ShiftRight': moveState.isRunning = true; break;
        // Hotbar keys (1-7)
        case 'Digit1': selectWeapon(0); break;
        case 'Digit2': selectWeapon(1); break;
        case 'Digit3': selectWeapon(2); break;
        case 'Digit4': selectWeapon(3); break;
        case 'Digit5': selectWeapon(4); break;
        case 'Digit6': selectWeapon(5); break;
        case 'Digit7': selectWeapon(6); break;
    }
};

const onKeyUp = (event: KeyboardEvent) => {
    switch (event.code) {
        case 'ArrowUp':
        case 'KeyW': moveState.forward = false; break;
        case 'ArrowLeft':
        case 'KeyA': moveState.left = false; break;
        case 'ArrowDown':
        case 'KeyS': moveState.backward = false; break;
        case 'ArrowRight':
        case 'KeyD': moveState.right = false; break;
        case 'ShiftLeft':
        case 'ShiftRight': moveState.isRunning = false; break;
    }
};

document.addEventListener('keydown', onKeyDown);
document.addEventListener('keyup', onKeyUp);

// --- 游戏循环 ---
function animate() {
    requestAnimationFrame(animate);

    const time = performance.now();
    const delta = (time - state.lastTime) / 1000; // 秒
    state.lastTime = time;

    if (state.isPlaying) {
        // 计时器更新
        state.survivalTime += delta;
        if (timerElement) timerElement.innerText = state.survivalTime.toFixed(2) + 's';
        
        // 出拳冷却
        if (punchCooldown > 0) {
            punchCooldown -= delta;
        }

        // 1. 玩家移动
        moveState.velocity.x -= moveState.velocity.x * 10.0 * delta; // 摩擦力
        moveState.velocity.z -= moveState.velocity.z * 10.0 * delta;

        moveState.direction.z = Number(moveState.forward) - Number(moveState.backward);
        moveState.direction.x = Number(moveState.right) - Number(moveState.left);
        moveState.direction.normalize(); 

        // 真实速度计算
        const baseSpeed = 3.5; // m/s (普通人慢跑)
        const speedLevel = playerStats.bodyStats.speed;
        const maxSpeed = 12.4; // Usain Bolt
        const playerSpeed = baseSpeed + (speedLevel - 1) * ((maxSpeed - baseSpeed) / 9);
        
        const staminaLevel = playerStats.bodyStats.stamina;
        
        // 体力系统更新
        const isMoving = moveState.forward || moveState.backward || moveState.left || moveState.right;
        const canSprint = !staminaState.exhausted && staminaState.current > 0;
        const isSprinting = moveState.isRunning && isMoving && canSprint;
        
        if (isSprinting) {
            // 消耗体力
            staminaState.current -= staminaState.drainRate * delta;
            if (staminaState.current <= 0) {
                staminaState.current = 0;
                staminaState.exhausted = true;
            }
        } else {
            // 恢复体力
            staminaState.current += staminaState.regenRate * delta;
            if (staminaState.current >= staminaState.max) {
                staminaState.current = staminaState.max;
            }
            // 恢复到阈值后可以再次冲刺
            if (staminaState.exhausted && staminaState.current >= staminaState.exhaustedThreshold) {
                staminaState.exhausted = false;
            }
        }
        updateStaminaBar();
        
        const sprintMultiplier = isSprinting ? (1.3 + staminaLevel * 0.05) : 1.0;
        const finalSpeed = playerSpeed * sprintMultiplier;
        
        const moveForce = finalSpeed * 10;

        if (moveState.forward || moveState.backward) moveState.velocity.z -= moveState.direction.z * moveForce * delta;
        if (moveState.left || moveState.right) moveState.velocity.x -= moveState.direction.x * moveForce * delta;

        controls.moveRight(-moveState.velocity.x * delta);
        controls.moveForward(-moveState.velocity.z * delta);
        
        // 更新玩家光源位置
        playerLight.position.copy(camera.position);

        // 2. 熊的 AI
        const baseBearSpeed = 7.0 * 0.4; // m/s (临时减速到40%用于测试)
        const bearSpeed = baseBearSpeed * bearState.speedMultiplier;
        const playerPos = camera.position.clone();
        playerPos.y = 0;
        
        // 更新熊动画
        if (bearMixer) {
            bearMixer.update(delta);
        }
        
        // 死亡序列期间不移动和旋转
        if (!state.isDeathSequence) {
        if (bearState.isDistracted && bearState.distractionTarget) {
                // 走向石头 (只用 XZ 平面距离)
                const stonePos2D = new THREE.Vector2(bearState.distractionTarget.x, bearState.distractionTarget.z);
                const bearPos2D = new THREE.Vector2(bear.position.x, bear.position.z);
                const distToStone = stonePos2D.distanceTo(bearPos2D);
                
                if (distToStone > 0.5) {
            const dirToStone = new THREE.Vector3()
                        .subVectors(bearState.distractionTarget, bear.position);
                    dirToStone.y = 0;
                    dirToStone.normalize();
            bear.position.add(dirToStone.multiplyScalar(bearSpeed * delta));
            
                    // 熊朝向石头方向
                    const lookTarget = bear.position.clone().add(dirToStone);
                    lookTarget.y = bear.position.y;
                    bear.lookAt(lookTarget);
                } else if (!bearState.isEating) {
                    // 到达石头位置，开始吃东西
                    console.log('熊到达石头位置，开始吃东西');
                    bearState.isEating = true;
                    
                    // 播放吃动画
                    currentBearAnimState = null;
                    playBearAnimation('eat');
                    
                    // 设置吃动画1.5倍速
                    if (currentBearAnimation) {
                        currentBearAnimation.timeScale = 1.5;
                    }
                    
                    // 获取吃动画时长（考虑1.5倍速），完成后继续追玩家
                    const eatClip = bearAnimations['Stand_Eating_01'];
                    const eatDuration = eatClip ? (eatClip.duration / 1.5) * 1000 : 2000; // 毫秒
                    
                    setTimeout(() => {
                        bearState.isEating = false;
                bearState.isDistracted = false;
                bearState.distractionTarget = null;
                        console.log('熊吃完了，继续追玩家');
                    }, eatDuration);
            }
        } else {
            // 追逐玩家
                const directionToPlayer = new THREE.Vector3().subVectors(playerPos, bear.position);
                directionToPlayer.y = 0;
                directionToPlayer.normalize();
            bear.position.add(directionToPlayer.multiplyScalar(bearSpeed * delta));
                
                // 熊朝向玩家方向移动
                const lookTarget = bear.position.clone().add(directionToPlayer);
                lookTarget.y = bear.position.y;
                bear.lookAt(lookTarget);
            }
        }
        
        // 3D 模型保持在地面
        bear.position.y = 0;
        
        // 根据状态切换动画 (使用滞后阈值避免边界震荡) - XZ 平面距离
        const distanceToBearForAnim = Math.sqrt(
            Math.pow(bear.position.x - camera.position.x, 2) +
            Math.pow(bear.position.z - camera.position.z, 2)
        );
        
        // 使用滞后机制 - 进入攻击需要更近，退出攻击需要更远
        const attackEnterDistance = 2.5;
        const attackExitDistance = 3.5;
        
        // 确定目标动画状态
        let targetAnimState: BearAnimState = 'chase';
        
        if (state.isDead) {
            // 玩家死亡，熊保持攻击姿势
            targetAnimState = 'attack';
        } else if (bearState.isEating) {
            // 熊在吃东西，保持吃动画
            targetAnimState = 'eat';
        } else if (bearState.health <= 0) {
            targetAnimState = 'death';
        } else if (distanceToBearForAnim < attackEnterDistance) {
            targetAnimState = 'attack';
        } else if (distanceToBearForAnim > attackExitDistance || currentBearAnimState !== 'attack') {
            // 距离够远或者不在攻击状态
            if (bearState.isDistracted) {
                targetAnimState = 'chase';
            } else if (bearState.speedMultiplier > 1.5) {
                targetAnimState = 'angry';
            } else {
                targetAnimState = 'chase';
            }
        } else {
            // 保持当前攻击状态
            targetAnimState = 'attack';
        }
        
        // 当状态改变时，播放新动画（吃东西时不覆盖）
        if (targetAnimState !== currentBearAnimState && !bearState.isEating) {
            playBearAnimation(targetAnimState);
        } 

        // 3. 碰撞检测 (死亡判定) - 使用 XZ 平面距离
        const playerPosXZ = new THREE.Vector2(camera.position.x, camera.position.z);
        const bearPosXZ = new THREE.Vector2(bear.position.x, bear.position.z);
        const distanceToBearXZ = playerPosXZ.distanceTo(bearPosXZ);
        
        if (distanceToBearXZ < 2.5 && !state.isDead && !state.isDeathSequence && !bearState.isDistracted) {
            // 熊被石头吸引时忽略死亡判定
            const healthLevel = playerStats.bodyStats.health;
            if (healthLevel < 8) {
                // 开始死亡序列
                startDeathSequence();
            }
            // 如果 health >= 8，玩家可以出拳生存
        }
        
        // 死亡序列：摄像机朝向熊
        if (state.isDeathSequence) {
            // 摄像机看向熊
            const bearWorldPos = new THREE.Vector3();
            bear.getWorldPosition(bearWorldPos);
            bearWorldPos.y = camera.position.y; // 保持摄像机高度
            camera.lookAt(bearWorldPos);
        }
        
        // 5. 传奇物品拾取
        for (let i = legendarySpawns.length - 1; i >= 0; i--) {
            const spawn = legendarySpawns[i];
            if (camera.position.distanceTo(spawn.position) < 2) {
                // 添加到传奇物品列表（用于解锁升级）
                if (!playerStats.legendaryItems.includes(spawn.item.id)) {
                playerStats.legendaryItems.push(spawn.item.id);
                }
                // 添加到背包
                addToInventory(spawn.item.id, 1);
                scene.remove(spawn.mesh);
                legendarySpawns.splice(i, 1);
                showPickupNotification(`${t('msgLegendaryFound')}: ${getLegendaryItemName(spawn.item.id)}!`, true);
                // 更新背包显示
                if (shopScreen && shopScreen.style.display !== 'none') {
                    renderInventory();
                }
                saveGame();
            } else {
                // 旋转动画
                spawn.mesh.rotation.y += delta * 2;
            }
        }
        
        // 6. 临时拾取物
        for (let i = worldPickups.length - 1; i >= 0; i--) {
            const pickup = worldPickups[i];
            if (camera.position.distanceTo(pickup.position) < 2) {
                // 添加到背包
                addToInventory(pickup.id, 1);
                scene.remove(pickup.mesh);
                worldPickups.splice(i, 1);
                
                // 显示非阻塞提示
                showPickupNotification(`${t('msgPickupFound')}: ${getItemDisplayName(pickup.id)}`, false);
                
                // 更新 hotbar 显示（如果物品在 hotbar 中）
                updateGameHotbar();
            } else {
                // 上下浮动动画
                pickup.mesh.position.y = 0.5 + Math.sin(clock.getElapsedTime() * 2 + i) * 0.15;
            }
        }

        // 4. 投射物物理更新
        for (let i = projectiles.length - 1; i >= 0; i--) {
            const p = projectiles[i];
            
            // 重力
            p.velocity.y -= 20 * delta; 
            p.mesh.position.add(p.velocity.clone().multiplyScalar(delta));

            // 熊碰撞检测
            if (p.mesh.position.distanceTo(bear.position) < 1.5 && p.mesh.position.y > 0) {
                // 击中熊
                const throwPower = playerStats.bodyStats.throwPower;
                const superhumanThreshold = 8;
                
                if (throwPower >= superhumanThreshold) {
                    // 造成伤害
                    const damage = (throwPower - superhumanThreshold + 1) * 10;
                    bearState.health -= damage;
                    console.log(`${t('msgBearHealth')}: ${bearState.health}/${bearState.maxHealth}`);
                    
                    // 显示熊血条
                    const bearHealthContainer = document.getElementById('bear-health-container');
                    if (bearHealthContainer) bearHealthContainer.style.display = 'block';
                    updateBearHealthBar();
                } else {
                    // 激怒熊（最多3倍速度）
                    if (bearState.speedMultiplier < 3.0) {
                        bearState.speedMultiplier += 0.2;
                    }
                    
                    // 显示愤怒消息
                    showBearAngryMessage(Math.round(bearState.speedMultiplier * 100 - 100));
                }
                
                scene.remove(p.mesh);
                projectiles.splice(i, 1);
                continue;
            }

            // 地面碰撞
            if (p.mesh.position.y < 0) {
                // 检查是否吸引熊
                const distanceToBear = new THREE.Vector2(
                    p.mesh.position.x - bear.position.x,
                    p.mesh.position.z - bear.position.z
                ).length();
                
                if (distanceToBear < 10 && !bearState.isDistracted) {
                    // 熊被吸引
                    bearState.isDistracted = true;
                    bearState.distractionTarget = p.mesh.position.clone();
                    bearState.distractionTarget.y = 0; // 保持在地面
                    console.log(t('msgBearDistracted'));
                }
                
                scene.remove(p.mesh);
                projectiles.splice(i, 1);
            }
        }
    }

    // 更新熊血条位置（跟随熊头部）
    const bearHealthContainer = document.getElementById('bear-health-container');
    if (bearHealthContainer && bearHealthContainer.style.display !== 'none') {
        // 获取熊头部位置（熊位置 + 高度偏移）
        const bearHeadPos = new THREE.Vector3(
            bear.position.x,
            bear.position.y + 2.5, // 头部高度
            bear.position.z
        );
        
        // 将3D位置转换为屏幕坐标
        const screenPos = bearHeadPos.clone().project(camera);
        
        // 转换为像素坐标
        const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
        const y = (-screenPos.y * 0.5 + 0.5) * window.innerHeight;
        
        // 检查是否在屏幕内且在摄像机前方
        if (screenPos.z < 1) {
            bearHealthContainer.style.left = x + 'px';
            bearHealthContainer.style.top = y + 'px';
            bearHealthContainer.style.opacity = '1';
        } else {
            bearHealthContainer.style.opacity = '0';
        }
    }

    renderer.render(scene, camera);
    
    // 渲染 2D 手部 HUD（叠加在 3D 场景上）
    if (state.isPlaying) {
        renderer.autoClear = false;
        renderer.render(hudScene, hudCamera);
        renderer.autoClear = true;
    }
}

// --- 窗口调整 ---
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
