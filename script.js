// ============================================
// TOWER DEFENSE - Complete Game Implementation
// ============================================

const GAME_CONFIG = {
    LEVEL_COUNT: 20,
    BOSS_INTERVAL: 5,
    BASE_ENEMY_HP: 30,
    BASE_ENEMY_DMG: 2,
    BASE_ENEMY_COUNT: 6,
    WALL_HP: 100,
    BASE_PLAYER_DMG: 10,
    BASE_FIRE_RATE: 1,
    BASE_XP_REWARD: 10,
    BASE_COIN_REWARD: 20,
    BASE_XP_FOR_LEVEL: 100,
};

// ============================================
// SAVE SYSTEM
// ============================================

class SaveSystem {
    static save(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {
            console.error('Save error:', e);
        }
    }

    static load(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (e) {
            console.error('Load error:', e);
            return defaultValue;
        }
    }

    static remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (e) {
            console.error('Remove error:', e);
        }
    }

    static clear() {
        try {
            localStorage.clear();
        } catch (e) {
            console.error('Clear error:', e);
        }
    }
}

// ============================================
// PROFILE MANAGER
// ============================================

class ProfileManager {
    constructor() {
        this.name = SaveSystem.load('playerName', 'Gracz');
        this.level = SaveSystem.load('playerLevel', 1);
        this.coins = SaveSystem.load('playerCoins', 0);
        this.xp = SaveSystem.load('playerXP', 0);
        this.totalKills = SaveSystem.load('totalKills', 0);
        this.selectedAvatar = SaveSystem.load('selectedAvatar', 'img/Janet.png');
        this.unlockedAvatars = SaveSystem.load('unlockedAvatars', ['img/Janet.png', 'img/Janet2.png', 'img/Janet3.png', 'img/Janet4.png', 'img/Janet5.png', 'img/Janet6.png']);
    }

    addXP(amount) {
        this.xp += amount;
        let leveledUp = false;

        while (this.xp >= this.getXPForNextLevel()) {
            this.xp -= this.getXPForNextLevel();
            this.level++;
            leveledUp = true;
        }

        this.save();
        return leveledUp;
    }

    addCoins(amount) {
        this.coins += amount;
        this.save();
    }

    spendCoins(amount) {
        if (this.coins >= amount) {
            this.coins -= amount;
            this.save();
            return true;
        }
        return false;
    }

    addKill() {
        this.totalKills++;
        this.save();
    }

    getXPForNextLevel() {
        return GAME_CONFIG.BASE_XP_FOR_LEVEL * (this.level * this.level);
    }

    getXPProgress() {
        const totalNeeded = this.getXPForNextLevel();
        return (this.xp / totalNeeded) * 100;
    }

    setName(name) {
        this.name = name.substring(0, 18) || 'Gracz';
        this.save();
    }

    setAvatar(avatar) {
        if (this.unlockedAvatars.includes(avatar)) {
            this.selectedAvatar = avatar;
            this.save();
            return true;
        }
        return false;
    }

    unlockAvatar(avatar) {
        if (!this.unlockedAvatars.includes(avatar)) {
            this.unlockedAvatars.push(avatar);
            this.save();
        }
    }

    save() {
        SaveSystem.save('playerName', this.name);
        SaveSystem.save('playerLevel', this.level);
        SaveSystem.save('playerCoins', this.coins);
        SaveSystem.save('playerXP', this.xp);
        SaveSystem.save('totalKills', this.totalKills);
        SaveSystem.save('selectedAvatar', this.selectedAvatar);
        SaveSystem.save('unlockedAvatars', this.unlockedAvatars);
    }
}

// ============================================
// UPGRADE MANAGER
// ============================================

class UpgradeManager {
    constructor(player) {
        this.player = player;
        this.upgrades = [
            {
                id: 'wallHP',
                name: 'Wzmocnienie Muru',
                description: '+25 HP do muru',
                cost: 500,
                icon: '🛡️',
                level: SaveSystem.load('upgrade_wallHP', 0),
                apply: () => {
                    this.player.wallMaxHP += 25 * (this.upgrades[0].level);
                    this.player.wallHP = Math.min(this.player.wallHP + 25, this.player.wallMaxHP);
                }
            },
            {
                id: 'playerDMG',
                name: 'Wzmocnienie Uszkodzeń',
                description: '+1 obrażeń graczowi',
                cost: 600,
                icon: '⚔️',
                level: SaveSystem.load('upgrade_playerDMG', 0),
                apply: () => {
                    this.player.dmg += 1;
                }
            },
            {
                id: 'fireRate',
                name: 'Szybsze Strzały',
                description: '+0.2 strzałów/s',
                cost: 700,
                icon: '⚡',
                level: SaveSystem.load('upgrade_fireRate', 0),
                apply: () => {
                    this.player.fireRate += 0.2;
                }
            }
        ];
    }

    canAfford(upgradeId) {
        const upgrade = this.upgrades.find(u => u.id === upgradeId);
        if (!upgrade) return false;
        return this.player.profile.coins >= upgrade.cost;
    }

    purchase(upgradeId) {
        const upgrade = this.upgrades.find(u => u.id === upgradeId);
        if (!upgrade) return false;

        if (!this.canAfford(upgradeId)) return false;

        this.player.profile.spendCoins(upgrade.cost);
        upgrade.level++;
        upgrade.cost = Math.floor(upgrade.cost * 1.15);
        upgrade.apply();

        SaveSystem.save(`upgrade_${upgradeId}`, upgrade.level);
        return true;
    }

    applyAll() {
        this.upgrades.forEach(u => {
            for (let i = 0; i < u.level; i++) {
                u.apply();
            }
        });
    }
}

// ============================================
// SHOP MANAGER
// ============================================

class ShopManager {
    constructor(player) {
        this.player = player;
        this.items = {
            characters: [
                {
                    id: 'character_speed',
                    name: 'Postać Szybka',
                    description: '+7% szybkości strzału',
                    cost: 800,
                    icon: '🏃',
                    purchased: SaveSystem.load('shop_character_speed', false),
                    apply: () => {
                        this.player.fireRate *= 1.07;
                    }
                }
            ],
            avatars: [
                {
                    id: 'avatar_janet7',
                    name: 'Awatar Janet 7',
                    description: 'Unikalny awatar',
                    cost: 300,
                    icon: '🖼️',
                    image: 'img/Janet7.png',
                    purchased: SaveSystem.load('shop_avatar_janet7', false),
                    apply: () => {
                        this.player.profile.unlockAvatar('img/Janet7.png');
                    }
                }
            ]
        };
    }

    canAfford(itemId) {
        const item = this.findItem(itemId);
        if (!item || item.purchased) return false;
        return this.player.profile.coins >= item.cost;
    }

    purchase(itemId) {
        const item = this.findItem(itemId);
        if (!item) return false;
        if (item.purchased) return false;
        if (!this.canAfford(itemId)) return false;

        this.player.profile.spendCoins(item.cost);
        item.purchased = true;
        item.apply();

        SaveSystem.save(`shop_${itemId}`, true);
        return true;
    }

    findItem(itemId) {
        for (const category in this.items) {
            const item = this.items[category].find(i => i.id === itemId);
            if (item) return item;
        }
        return null;
    }

    getAllItems() {
        const all = [];
        for (const category in this.items) {
            all.push(...this.items[category]);
        }
        return all;
    }
}

// ============================================
// LEVEL MANAGER
// ============================================

class LevelManager {
    constructor() {
        this.completedLevels = SaveSystem.load('completedLevels', {});
        this.totalWaves = this.getTotalWavesForLevel(1);
    }

    getTotalWavesForLevel(level) {
        return 1;
    }

    getEnemyCountForLevel(level) {
        return GAME_CONFIG.BASE_ENEMY_COUNT + (level - 1) * 3;
    }

    getEnemyScaledStat(baseStat, level, percentIncrease) {
        return Math.floor(baseStat * Math.pow(1 + percentIncrease / 100, level - 1));
    }

    getEnemyHPForLevel(level) {
        return this.getEnemyScaledStat(GAME_CONFIG.BASE_ENEMY_HP, level, 12);
    }

    getEnemyDamageForLevel(level) {
        return this.getEnemyScaledStat(GAME_CONFIG.BASE_ENEMY_DMG, level, 15);
    }

    getXPRewardForLevel(level) {
        return this.getEnemyScaledStat(GAME_CONFIG.BASE_XP_REWARD, level, 8);
    }

    getCoinRewardForLevel(level) {
        return this.getEnemyScaledStat(GAME_CONFIG.BASE_COIN_REWARD, level, 9);
    }

    isBossLevel(level) {
        return level % GAME_CONFIG.BOSS_INTERVAL === 0;
    }

    isLevelUnlocked(level) {
        if (level === 1) return true;
        return this.completedLevels[level - 1] === true;
    }

    completLevel(level) {
        this.completedLevels[level] = true;
        SaveSystem.save('completedLevels', this.completedLevels);
    }

    getLevelStatus(level) {
        if (this.completedLevels[level]) return 'completed';
        if (!this.isLevelUnlocked(level)) return 'locked';
        return 'available';
    }
}

// ============================================
// ENEMY CLASS
// ============================================

class Enemy {
    constructor(x, y, level, isBoss = false) {
        this.x = x;
        this.y = y;
        this.level = level;
        this.isBoss = isBoss;
        this.width = 28;  // Increased from 20
        this.height = 28;  // Increased from 20
        this.speed = 1.5;
        this.direction = -1;

        const levelMgr = game.levelManager;
        this.maxHP = levelMgr.getEnemyHPForLevel(level) * (isBoss ? 5 : 1);
        this.hp = this.maxHP;
        this.dmg = levelMgr.getEnemyDamageForLevel(level) * (isBoss ? 3 : 1);
        this.dmgCooldown = 0;
        this.dmgCooldownMax = 1000;
        this.alive = true;
        this.color = isBoss ? '#ff0055' : '#00ff88';
        this.isAttackingWall = false;
    }

    update(deltaTime) {
        // Check for wall collision
        const wallX = game.player.wall.x + game.player.wall.width;
        if (this.x <= wallX) {
            this.x = wallX;  // Stop at wall
            this.direction = 0;  // Stop moving
            this.isAttackingWall = true;
        } else {
            this.x += this.speed * this.direction;
            this.isAttackingWall = false;
        }
        
        this.dmgCooldown -= deltaTime;
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        const hpPercent = this.hp / this.maxHP;
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(this.x, this.y - 8, this.width, 4);
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(this.x, this.y - 8, this.width * hpPercent, 4);

        if (this.isBoss) {
            ctx.strokeStyle = '#ff0055';
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x - 2, this.y - 2, this.width + 4, this.height + 4);
        }
    }

    takeDamage(amount) {
        this.hp -= amount;
        if (this.hp <= 0) {
            this.alive = false;
            return true;
        }
        return false;
    }

    canDealDamage() {
        return this.dmgCooldown <= 0;
    }

    dealDamage() {
        this.dmgCooldown = this.dmgCooldownMax;
        return this.dmg;
    }
}

// ============================================
// PROJECTILE CLASS
// ============================================

class Projectile {
    constructor(x, y, targetX, targetY, dmg) {
        this.x = x;
        this.y = y;
        this.targetX = targetX;
        this.targetY = targetY;
        this.dmg = dmg;
        this.speed = 5;
        this.radius = 5;
        this.alive = true;

        const dx = targetX - x;
        const dy = targetY - y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        this.vx = (dx / dist) * this.speed;
        this.vy = (dy / dist) * this.speed;
    }

    update(deltaTime) {
        this.x += this.vx;
        this.y += this.vy;

        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        if (Math.sqrt(dx * dx + dy * dy) < 10) {
            this.alive = false;
        }

        if (this.x < -50 || this.x > window.innerWidth + 50 ||
            this.y < -50 || this.y > window.innerHeight + 50) {
            this.alive = false;
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#00ccff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

// ============================================
// WALL CLASS
// ============================================

class Wall {
    constructor() {
        this.x = 40;
        this.width = 30;
        this.height = Math.floor(window.innerHeight * 0.65);
        this.y = window.innerHeight / 2 - this.height / 2;
        this.maxHP = GAME_CONFIG.WALL_HP;
        this.hp = this.maxHP;
    }

    takeDamage(amount) {
        this.hp = Math.max(0, this.hp - amount);
        return this.hp <= 0;
    }

    draw(ctx) {
        const hpPercent = this.hp / this.maxHP;
        ctx.fillStyle = hpPercent > 0.5 ? '#00ff88' : hpPercent > 0.25 ? '#ffaa00' : '#ff0055';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
    }
}

// ============================================
// PLAYER CLASS
// ============================================

class Player {
    constructor(profile) {
        this.profile = profile;
        this.level = 1;

        this.dmg = GAME_CONFIG.BASE_PLAYER_DMG;
        this.fireRate = GAME_CONFIG.BASE_FIRE_RATE;

        this.wall = new Wall();
        this.x = this.wall.x + this.wall.width + 15;
        this.y = this.wall.y + this.wall.height / 2;
        this.width = 30;
        this.height = 30;
        this.radius = 15;

        this.wallMaxHP = this.wall.maxHP;
        this.wallHP = this.wall.hp;

        this.projectiles = [];
        this.fireTimer = 0;
        this.canFire = true;

        this.mouseX = this.x;
        this.mouseY = this.y;

        this.levelStats = {
            coinsEarned: 0,
            xpEarned: 0,
            enemiesKilled: 0
        };
    }

    setLevel(level) {
        this.level = level;
        const scaledDmg = GAME_CONFIG.BASE_PLAYER_DMG * Math.pow(1.10, level - 1);
        const scaledFireRate = GAME_CONFIG.BASE_FIRE_RATE * Math.pow(1.01, level - 1);

        this.dmg = scaledDmg;
        this.fireRate = scaledFireRate;
    }

    resetLevelStats() {
        this.levelStats = {
            coinsEarned: 0,
            xpEarned: 0,
            enemiesKilled: 0
        };
    }

    update(deltaTime) {
        this.fireTimer += deltaTime;

        if (this.canFire && this.fireTimer >= 1000 / this.fireRate) {
            this.fire();
            this.fireTimer = 0;
        }

        this.projectiles = this.projectiles.filter(p => {
            p.update(deltaTime);
            return p.alive;
        });
    }

    draw(ctx) {
        ctx.fillStyle = '#00ccff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        const dx = this.mouseX - this.x;
        const dy = this.mouseY - this.y;
        const angle = Math.atan2(dy, dx);

        const len = 20;
        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + Math.cos(angle) * len, this.y + Math.sin(angle) * len);
        ctx.stroke();

        this.projectiles.forEach(p => p.draw(ctx));
        this.wall.draw(ctx);
    }

    setMousePosition(x, y) {
        this.mouseX = x;
        this.mouseY = y;
    }

    fire() {
        if (this.fireTimer >= 1000 / this.fireRate) {
            const projectile = new Projectile(this.x, this.y, this.mouseX, this.mouseY, this.dmg);
            this.projectiles.push(projectile);
            this.fireTimer = 0;
        }
    }

    checkCollisions(enemies) {
        for (const projectile of this.projectiles) {
            for (const enemy of enemies) {
                const dx = projectile.x - enemy.x;
                const dy = projectile.y - enemy.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < projectile.radius + enemy.width / 2) {
                    if (enemy.takeDamage(projectile.dmg)) {
                        this.levelStats.enemiesKilled++;
                        this.profile.addKill();

                        const xpReward = game.levelManager.getXPRewardForLevel(this.level) * (enemy.isBoss ? 4 : 1);
                        const coinReward = game.levelManager.getCoinRewardForLevel(this.level) * (enemy.isBoss ? 3 : 1);

                        this.profile.addXP(xpReward);
                        this.profile.addCoins(coinReward);
                        this.levelStats.xpEarned += xpReward;
                        this.levelStats.coinsEarned += coinReward;
                    }
                    projectile.alive = false;
                }
            }
        }
    }
}

// ============================================
// GAME CLASS
// ============================================

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        if (!this.canvas) {
            console.error('Canvas not found!');
            return;
        }

        this.ctx = this.canvas.getContext('2d');
        if (!this.ctx) {
            console.error('Canvas 2D context not available!');
            return;
        }

        // Set canvas size - use getBoundingClientRect to get CSS dimensions
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = Math.floor(rect.width);
        this.canvas.height = Math.floor(rect.height);

        if (this.canvas.width === 0 || this.canvas.height === 0) {
            // Fallback to window dimensions if canvas hasn't rendered yet
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        }

        console.log(`Canvas initialized: ${this.canvas.width}x${this.canvas.height}`);

        this.profile = new ProfileManager();
        this.levelManager = new LevelManager();

        this.player = new Player(this.profile);
        this.upgradeManager = new UpgradeManager(this.player);
        this.shopManager = new ShopManager(this.player);

        this.upgradeManager.applyAll();
        const purchasedItems = this.shopManager.getAllItems().filter(i => i.purchased);
        purchasedItems.forEach(item => item.apply());

        this.state = 'menu';
        this.currentLevel = 1;
        this.enemies = [];
        this.waveNumber = 1;
        this.waveStarted = false;
        this.levelTime = 0;
        this.gameTime = 0;
        this.paused = false;
        this.deltaTime = 0;
        this.lastFrameTime = Date.now();

        this.setupEventListeners();
        this.createAvatarImages();
        this.updateUIManager();
        
        // Initialize profile avatar display
        const avatarEl = document.getElementById('profileAvatar');
        if (avatarEl) {
            const avatarUrl = this.profile.selectedAvatar || 'img/Janet.png';
            avatarEl.style.backgroundImage = `linear-gradient(135deg, rgba(0, 255, 136, 0.1), rgba(0, 204, 255, 0.1)), url('${avatarUrl}')`;
        }
        
        // Delay game loop start to ensure CSS layout is calculated
        requestAnimationFrame(() => this.gameLoop());
    }

    createAvatarImages() {
        const avatars = [
            'img/Janet.png', 'img/Janet2.png', 'img/Janet3.png',
            'img/Janet4.png', 'img/Janet5.png', 'img/Janet6.png',
            'img/Janet7.png'
        ];
        window.avatarImages = {};
        
        // Preload avatar images with fallback
        avatars.forEach(avatar => {
            const img = new Image();
            img.onerror = () => {
                // Fallback: create placeholder if image fails to load
                console.warn(`Avatar image not found: ${avatar}, using fallback`);
            };
            img.src = avatar;
            window.avatarImages[avatar] = img;
        });
    }

    setupEventListeners() {
        // MOUSE EVENTS
        document.addEventListener('mousemove', (e) => {
            if (this.state === 'playing') {
                this.player.setMousePosition(e.clientX, e.clientY);
            }
        }, false);

        document.addEventListener('click', (e) => {
            if (this.state === 'playing' && !this.paused) {
                this.player.fire();
            }
        }, false);

        // TOUCH EVENTS
        document.addEventListener('touchmove', (e) => {
            if (this.state === 'playing') {
                e.preventDefault();
                const touch = e.touches[0];
                this.player.setMousePosition(touch.clientX, touch.clientY);
            }
        }, false);

        document.addEventListener('touchstart', (e) => {
            if (this.state === 'playing' && !this.paused) {
                e.preventDefault();
                const touch = e.touches[0];
                this.player.setMousePosition(touch.clientX, touch.clientY);
                this.player.fire();
            }
        }, false);

        // RESIZE
        window.addEventListener('resize', () => {
            const rect = this.canvas.getBoundingClientRect();
            this.canvas.width = Math.floor(rect.width) || window.innerWidth;
            this.canvas.height = Math.floor(rect.height) || window.innerHeight;
        }, false);

        // MENU BUTTONS
        document.getElementById('btnLevelSelect').addEventListener('click', () => this.showScreen('levelSelect'));
        document.getElementById('btnShop').addEventListener('click', () => this.showScreen('shopScreen'));
        document.getElementById('btnUpgrades').addEventListener('click', () => this.showScreen('upgradesScreen'));
        document.getElementById('btnProfile').addEventListener('click', () => this.updateProfileScreen());
        document.getElementById('btnUpdates').addEventListener('click', () => this.showScreen('updatesScreen'));

        // CLOSE BUTTONS
        document.getElementById('closeLevelSelect').addEventListener('click', () => this.showScreen('mainMenu'));
        document.getElementById('closeShop').addEventListener('click', () => this.showScreen('mainMenu'));
        document.getElementById('closeUpgrades').addEventListener('click', () => this.showScreen('mainMenu'));
        document.getElementById('closeProfile').addEventListener('click', () => this.showScreen('mainMenu'));
        document.getElementById('closeUpdates').addEventListener('click', () => this.showScreen('mainMenu'));

        // LEVEL SELECT
        this.updateLevelButtons();

        // SHOP
        this.updateShopDisplay();

        // UPGRADES
        this.updateUpgradesDisplay();

        // PROFILE
        document.getElementById('changeAvatarBtn').addEventListener('click', () => {
            this.showAvatarSelector();
        });

        document.getElementById('saveNameBtn').addEventListener('click', () => {
            const nameInput = document.getElementById('playerName');
            this.profile.setName(nameInput.value);
            this.updateUIManager();
        });

        // GAME OVER
        document.getElementById('gameoverMenu').addEventListener('click', () => this.showScreen('mainMenu'));
        document.getElementById('gameoverRestart').addEventListener('click', () => this.startLevel(this.currentLevel));
        document.getElementById('gameoverLevelSelect').addEventListener('click', () => this.showScreen('levelSelect'));

        // PAUSE
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
        document.getElementById('resumeBtn').addEventListener('click', () => this.togglePause());
        document.getElementById('pauseMenuBtn').addEventListener('click', () => this.showScreen('mainMenu'));

        // Close pause menu by clicking outside
        document.getElementById('pauseMenu').addEventListener('click', (e) => {
            if (e.target.id === 'pauseMenu') {
                this.togglePause();
            }
        });

        // LEVEL COMPLETE
        document.getElementById('nextLevelBtn').addEventListener('click', () => {
            document.getElementById('levelCompleteScreen').classList.remove('active');
            if (this.currentLevel < GAME_CONFIG.LEVEL_COUNT) {
                this.startLevel(this.currentLevel + 1);
            } else {
                this.showScreen('mainMenu');
            }
        });
        document.getElementById('completeMenuBtn').addEventListener('click', () => {
            document.getElementById('levelCompleteScreen').classList.remove('active');
            this.showScreen('mainMenu');
        });
        document.getElementById('closeLevelComplete').addEventListener('click', () => {
            document.getElementById('levelCompleteScreen').classList.remove('active');
            this.showScreen('levelSelect');
        });

        // Close level complete by clicking outside
        document.getElementById('levelCompleteScreen').addEventListener('click', (e) => {
            if (e.target.id === 'levelCompleteScreen') {
                document.getElementById('levelCompleteScreen').classList.remove('active');
                this.showScreen('mainMenu');
            }
        });

        // ESC key to close pause and level complete
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const pauseMenu = document.getElementById('pauseMenu');
                const levelComplete = document.getElementById('levelCompleteScreen');
                if (pauseMenu.classList.contains('active')) {
                    this.togglePause();
                } else if (levelComplete.classList.contains('active')) {
                    levelComplete.classList.remove('active');
                    this.showScreen('mainMenu');
                }
            }
        });
    }

    updateLevelButtons() {
        const grid = document.getElementById('levelGrid');
        grid.innerHTML = '';

        for (let i = 1; i <= GAME_CONFIG.LEVEL_COUNT; i++) {
            const btn = document.createElement('button');
            btn.className = 'level-btn';
            btn.textContent = i;

            const status = this.levelManager.getLevelStatus(i);
            const isBoss = this.levelManager.isBossLevel(i);

            if (isBoss) btn.classList.add('boss');
            if (status === 'completed') btn.classList.add('completed');
            if (status === 'locked') btn.disabled = true;

            btn.addEventListener('click', () => {
                if (status !== 'locked') {
                    this.startLevel(i);
                }
            });

            grid.appendChild(btn);
        }
    }

    updateShopDisplay() {
        const tabs = document.querySelectorAll('.shop-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                tabs.forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                this.renderShopCategory(e.target.dataset.category);
            });
        });

        this.renderShopCategory('characters');
    }

    renderShopCategory(category) {
        const container = document.getElementById('shopItems');
        container.innerHTML = '';

        const items = this.shopManager.items[category] || [];

        items.forEach(item => {
            const div = document.createElement('div');
            div.className = 'shop-item';
            if (item.purchased) div.classList.add('purchased');

            div.innerHTML = `
                <div class="shop-item-icon">${item.icon}</div>
                <div class="shop-item-name">${item.name}</div>
                <div class="shop-item-desc">${item.description}</div>
                <div class="shop-item-price">💰 ${item.cost}</div>
            `;

            const btn = document.createElement('button');
            btn.className = 'shop-item-btn';
            btn.textContent = item.purchased ? 'Posiadasz' : 'Kup';
            btn.disabled = item.purchased || this.profile.coins < item.cost;

            if (item.purchased) btn.classList.add('purchased');

            btn.addEventListener('click', () => {
                if (this.shopManager.purchase(item.id)) {
                    btn.textContent = 'Posiadasz';
                    btn.classList.add('purchased');
                    btn.disabled = true;
                    this.updateUIManager();
                }
            });

            div.appendChild(btn);
            container.appendChild(div);
        });
    }

    updateUpgradesDisplay() {
        const container = document.getElementById('upgradesList');
        container.innerHTML = '';

        this.upgradeManager.upgrades.forEach(upgrade => {
            const div = document.createElement('div');
            div.className = 'upgrade-item';

            div.innerHTML = `
                <div class="upgrade-header">
                    <span class="upgrade-name">${upgrade.icon} ${upgrade.name}</span>
                    <span class="upgrade-level">Lvl ${upgrade.level}</span>
                </div>
                <div class="upgrade-description">${upgrade.description}</div>
                <div class="upgrade-cost">💰 ${upgrade.cost}</div>
            `;

            const btn = document.createElement('button');
            btn.className = 'upgrade-btn';
            btn.textContent = 'Ulepsz';
            btn.disabled = this.profile.coins < upgrade.cost;

            btn.addEventListener('click', () => {
                if (this.upgradeManager.purchase(upgrade.id)) {
                    this.updateUpgradesDisplay();
                    this.updateUIManager();
                }
            });

            div.appendChild(btn);
            container.appendChild(div);
        });
    }

    updateProfileScreen() {
        this.showScreen('profileScreen');
        document.getElementById('playerName').value = this.profile.name;
        this.updateUIManager();
    }

    updateUIManager() {
        const levelStats = this.state === 'playing' ? this.player.levelStats : { coinsEarned: 0, xpEarned: 0, enemiesKilled: 0 };

        document.getElementById('displayLevel').textContent = this.profile.level;
        document.getElementById('displayCoins').textContent = this.profile.coins;
        document.getElementById('displayXpTo').textContent = this.profile.getXPForNextLevel() - this.profile.xp;

        const progress = this.profile.getXPProgress();
        document.getElementById('profileProgress').style.width = progress + '%';
        document.getElementById('profilePercent').textContent = Math.floor(progress) + '%';

        document.getElementById('displayKills').textContent = this.profile.totalKills;

        const avatarEl = document.getElementById('profileAvatar');
        if (avatarEl) {
            const avatarUrl = this.profile.selectedAvatar || 'img/Janet.png';
            avatarEl.style.backgroundImage = `linear-gradient(135deg, rgba(0, 255, 136, 0.1), rgba(0, 204, 255, 0.1)), url('${avatarUrl}')`;
        }

        if (document.getElementById('hudCoins')) {
            document.getElementById('hudCoins').textContent = this.profile.coins;
        }
    }

    showAvatarSelector() {
        const modal = document.getElementById('avatarSelector');
        modal.classList.add('active');

        const grid = document.getElementById('avatarGrid');
        grid.innerHTML = '';

        this.profile.unlockedAvatars.forEach(avatar => {
            const div = document.createElement('div');
            div.className = 'avatar-option';
            if (avatar === this.profile.selectedAvatar) {
                div.classList.add('selected');
            }
            div.style.backgroundImage = `linear-gradient(135deg, rgba(0, 255, 136, 0.1), rgba(0, 204, 255, 0.1)), url('${avatar}')`;

            div.addEventListener('click', () => {
                this.profile.setAvatar(avatar);
                grid.querySelectorAll('.avatar-option').forEach(el => el.classList.remove('selected'));
                div.classList.add('selected');
                this.updateUIManager();
            });

            grid.appendChild(div);
        });

        document.getElementById('closeAvatarSelector').addEventListener('click', () => {
            modal.classList.remove('active');
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    }

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('screen-active'));
        document.getElementById(screenId).classList.add('screen-active');
        this.state = 'menu';
    }

    startLevel(level) {
        this.currentLevel = level;
        this.state = 'playing';
        this.waveNumber = 1;
        this.waveStarted = false;
        this.levelTime = 0;
        this.paused = false;
        this.gameTime = 0;

        this.player.setLevel(level);
        this.player.wall.hp = this.player.wall.maxHP;
        this.player.wallHP = this.player.wall.hp;
        this.player.resetLevelStats();
        this.enemies = [];

        document.getElementById('hud').classList.add('active');
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('screen-active'));

        this.startWave();
    }

    startWave() {
        this.waveStarted = true;
        const enemyCount = this.levelManager.getEnemyCountForLevel(this.currentLevel);
        const isBossWave = this.levelManager.isBossLevel(this.currentLevel);

        this.enemies = [];
        const centerY = this.canvas.height / 2;
        for (let i = 0; i < enemyCount; i++) {
            // Spawn enemies centered vertically with small variation
            const yOffset = (i - Math.floor(enemyCount / 2)) * 30;
            const enemy = new Enemy(this.canvas.width + 50, centerY + yOffset, this.currentLevel, isBossWave);
            this.enemies.push(enemy);
        }
    }

    togglePause() {
        this.paused = !this.paused;
        const pauseMenu = document.getElementById('pauseMenu');
        if (this.paused) {
            pauseMenu.classList.add('active');
        } else {
            pauseMenu.classList.remove('active');
        }
    }

    endLevel(victory) {
        this.state = victory ? 'levelcomplete' : 'gameover';
        document.getElementById('hud').classList.remove('active');

        if (victory) {
            this.levelManager.completLevel(this.currentLevel);
            this.updateLevelButtons();

            document.getElementById('completeCoins').textContent = this.player.levelStats.coinsEarned;
            document.getElementById('completeXp').textContent = this.player.levelStats.xpEarned;
            document.getElementById('completeEnemies').textContent = this.player.levelStats.enemiesKilled;

            const modal = document.getElementById('levelCompleteScreen');
            modal.classList.add('active');

            if (this.currentLevel === GAME_CONFIG.LEVEL_COUNT) {
                document.getElementById('nextLevelBtn').textContent = 'Ukończone!';
            }
        } else {
            document.getElementById('gameoverLevel').textContent = this.currentLevel;
            document.getElementById('gameoverCoins').textContent = this.player.levelStats.coinsEarned;
            document.getElementById('gameoverXp').textContent = this.player.levelStats.xpEarned;
            document.getElementById('gameoverEnemies').textContent = this.player.levelStats.enemiesKilled;

            this.showScreen('gameOverScreen');
        }

        this.enemies = [];
        this.player.projectiles = [];
    }

    update(deltaTime) {
        if (this.state !== 'playing' || this.paused) return;

        this.gameTime += deltaTime;
        this.levelTime += deltaTime;

        this.player.update(deltaTime);

        this.enemies = this.enemies.filter(e => e.alive);

        for (let enemy of this.enemies) {
            enemy.update(deltaTime);

            if (enemy.x <= this.player.wall.x + this.player.wall.width) {
                if (enemy.canDealDamage()) {
                    const damage = enemy.dealDamage();
                    if (this.player.wall.takeDamage(damage)) {
                        this.endLevel(false);
                        return;
                    }
                    this.player.wallHP = this.player.wall.hp;
                }
            }
        }

        this.player.checkCollisions(this.enemies);

        if (this.waveStarted && this.enemies.length === 0) {
            this.endLevel(true);
        }

        document.getElementById('hudWallHP').textContent = this.player.wall.hp;
        document.getElementById('hudLevel').textContent = this.currentLevel;
        document.getElementById('hudWave').textContent = `1/1`;
    }

    draw() {
        if (!this.ctx) {
            console.error('Canvas context is not available!');
            return;
        }

        // Clear canvas
        this.ctx.fillStyle = '#0a0e1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw gradient overlay
        const gradient = this.ctx.createLinearGradient(0, 0, this.canvas.width, this.canvas.height);
        gradient.addColorStop(0, 'rgba(26, 31, 58, 0.3)');
        gradient.addColorStop(1, 'rgba(10, 14, 26, 0.1)');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw game elements only when playing
        if (this.state === 'playing') {
            this.player.draw(this.ctx);
            this.enemies.forEach(enemy => enemy.draw(this.ctx));
        }
    }

    gameLoop() {
        const currentTime = Date.now();
        this.deltaTime = currentTime - this.lastFrameTime;
        this.lastFrameTime = currentTime;

        this.update(this.deltaTime);
        this.draw();

        requestAnimationFrame(() => this.gameLoop());
    }
}

// ============================================
// GAME UPDATES DATA
// ============================================

const GAME_UPDATES = [
    {
        version: '1.5.0',
        date: '17.02.2026',
        changes: [
            'Dodano 20 poziomów gry',
            'Wdrożono system bossów co 5. poziom',
            'Skalowanie przeciwników na każdy poziom',
            'System ulepszek i sklepu',
            'Profil gracza z awatarami'
        ]
    },
    {
        version: '1.0.0',
        date: '10.02.2026',
        changes: [
            'Początkowa wersja gry',
            'Podstawowa mechanika Tower Defense',
            'Menu główne i ekran gry'
        ]
    }
];

function renderUpdatesScreen() {
    const container = document.getElementById('updatesList');
    container.innerHTML = '';

    GAME_UPDATES.forEach(update => {
        const div = document.createElement('div');
        div.className = 'update-item';

        const version = document.createElement('div');
        version.className = 'update-version';
        version.textContent = `Wersja ${update.version}`;

        const date = document.createElement('div');
        date.className = 'update-date';
        date.textContent = update.date;

        const list = document.createElement('ul');
        list.className = 'update-changes';
        update.changes.forEach(change => {
            const li = document.createElement('li');
            li.textContent = change;
            list.appendChild(li);
        });

        div.appendChild(version);
        div.appendChild(date);
        div.appendChild(list);
        container.appendChild(div);
    });
}

// ============================================
// INITIALIZE GAME
// ============================================

let game;

document.addEventListener('DOMContentLoaded', () => {
    game = new Game();
    renderUpdatesScreen();
});
