// ============================================================
//  电炮大乱斗 - 游戏引擎
//  1.配置 1.5音效 2.Player 3.Game 4.AI 5.UI
// ============================================================

// ============================================================
// 1. 全局配置
// ============================================================

// ---------- 2.1 全局配置 ----------
const CONFIG = {
    // 技能触发阈值表（血量 -> 技能信息）
    // 改为数组结构，每个技能包含 triggerHp 字段，避免重复键覆盖
    SKILLS: [
        { triggerHp: 100, id: 'geShanDaNiu', name: '隔山打牛', damage: 100, target: 'enemy', type: 'damage', desc: '造成100点伤害' },
        { triggerHp: 60,  id: 'fenShenDan', name: '分身蛋', damage: 0, target: 'self', type: 'buff_multiplier', desc: '伤害/治疗倍率+1' },
        { triggerHp: 25,  id: 'fenShenSuiGu', name: '粉身碎骨', damage: 25, target: 'enemy', type: 'damage', desc: '造成25点伤害' },
        { triggerHp: 18,  id: 'xiangLongShiBaZhang', name: '降龙十八掌', damage: 18, target: 'enemy', type: 'damage', desc: '造成18点伤害' },
        { triggerHp: 15,  id: 'youMingZhang', name: '幽冥掌', damage: 15, target: 'enemy', type: 'damage', desc: '造成15点伤害' },
        { triggerHp: 13,  id: 'foShanWuYingJiao', name: '佛山无影脚', damage: 13, target: 'enemy', type: 'damage', desc: '造成13点伤害' },
        { triggerHp: 12,  id: 'shiErShengXiao', name: '十二生肖', damage: 12, target: 'enemy', type: 'damage', desc: '造成12点伤害' },
        { triggerHp: 10,  id: 'shiQuanShiMei', name: '十全十美', damage: 10, target: 'enemy', type: 'damage', desc: '造成10点伤害' },
        { triggerHp: 9,   id: 'jiuYangZhenJing', name: '九阳真经', damage: 9, target: 'enemy', type: 'damage', desc: '造成9点伤害' },
        { triggerHp: 8,   id: 'baXianGuoHai', name: '八仙过海', damage: 8, target: 'enemy', type: 'damage', desc: '造成8点伤害' },
        { triggerHp: 8,   id: 'baGuaZhen', name: '八卦阵', damage: 0, target: 'self', type: 'buff_shield', desc: '获得1层护盾' },
        { triggerHp: 7,   id: 'qianKunDaNuoYi', name: '乾坤大挪移', damage: 0, target: 'any', type: 'swap_hp', desc: '交换两名玩家血量' },
        { triggerHp: 6,   id: 'liuLiuDaShun', name: '六六大顺', damage: 6, target: 'enemy', type: 'damage', desc: '造成6点伤害' },
        { triggerHp: 5,   id: 'wuGuFengDeng', name: '五谷丰登', damage: 5, target: 'enemy', type: 'drain', desc: '偷取5点血量' },
        { triggerHp: 3,   id: 'feiTianHuoLongDan', name: '飞天火龙弹', damage: 9999, target: 'enemy', type: 'instant_kill', desc: '必杀！直接处死' },
        { triggerHp: 2,   id: 'erLongXiZhu', name: '二龙戏珠', damage: 0, target: 'enemy', type: 'mutual_kill', desc: '同归于尽' },
        { triggerHp: 2,   id: 'fuHuoDan', name: '复活蛋', damage: 0, target: 'self', type: 'revive', desc: '恢复至上限并获得复活Buff' },
        { triggerHp: 1,   id: 'yiJianChuanXin', name: '一箭穿心', damage: 9999, target: 'enemy', type: 'instant_kill', desc: '必杀！直接处死' },
    ],

    // 普通攻击配置（绑定拳种）
    ATTACKS: {
        scissors: { id: 'kou', name: '扣', damage: 2, gesture: 'scissors' },
        rock: { id: 'dianPao', name: '电炮', damage: 10, gesture: 'rock' },
        paper: { id: 'pai', name: '拍', damage: 5, gesture: 'paper' },
    },

    // 手势映射
    GESTURES: {
        rock: { name: '石头', emoji: '✊', beats: 'scissors' },
        scissors: { name: '剪刀', emoji: '✌️', beats: 'paper' },
        paper: { name: '布', emoji: '✋', beats: 'rock' },
    },

    // 最大玩家数
    MAX_PLAYERS: 4,
    // 默认初始血量
    DEFAULT_HP: 20,
};

// ---------- 2.2 工具函数 ----------

/**
 * 生成随机整数 [min, max]
 */
function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 从数组中随机选择一个元素，空数组返回 null
 */
function randomPick(arr) {
    if (!arr || arr.length === 0) return null;
    return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * 根据血量获取触发的技能列表
 */
function getSkillsByTriggerHp(hp) {
    return CONFIG.SKILLS.filter(s => s.triggerHp === hp);
}

/**
 * 根据技能ID查找技能配置
 */
function getSkillConfigById(skillId) {
    return CONFIG.SKILLS.find(s => s.id === skillId);
}

/**
 * 获取所有唯一的触发血量值（去重排序）
 */
function getUniqueTriggerHpValues() {
    return [...new Set(CONFIG.SKILLS.map(s => s.triggerHp))].sort((a, b) => a - b);
}

/**
 * 防连点/动画锁
 */
let isAnimating = false;

function lockUI() {
    isAnimating = true;
    document.getElementById('controls').classList.add('disabled');
}

function unlockUI() {
    isAnimating = false;
    document.getElementById('controls').classList.remove('disabled');
}

/**
 * 延迟工具（用于动画时序）
 */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ============================================================
// 1.5 音效系统 (Web Audio API 程序化生成)
// ============================================================
const SFX = (function() {
    let ctx = null;
    function getCtx() {
        if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
        if (ctx.state === 'suspended') ctx.resume();
        return ctx;
    }
    /** 播放一个简单音调 */
    function tone(freq, type, duration, vol = 0.12, rampDown = true) {
        try {
            const c = getCtx();
            const osc = c.createOscillator();
            const gain = c.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, c.currentTime);
            gain.gain.setValueAtTime(vol, c.currentTime);
            if (rampDown) gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
            osc.connect(gain); gain.connect(c.destination);
            osc.start(c.currentTime);
            osc.stop(c.currentTime + duration);
        } catch(e) {}
    }
    /** 噪声爆发 */
    function noise(duration, vol = 0.06) {
        try {
            const c = getCtx();
            const buf = c.createBuffer(1, c.sampleRate * duration, c.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < data.length; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2);
            }
            const src = c.createBufferSource();
            src.buffer = buf;
            const gain = c.createGain();
            gain.gain.setValueAtTime(vol, c.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
            const filter = c.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(800, c.currentTime);
            filter.frequency.exponentialRampToValueAtTime(100, c.currentTime + duration);
            src.connect(filter); filter.connect(gain); gain.connect(c.destination);
            src.start(c.currentTime);
        } catch(e) {}
    }
    /** 扫频效果 */
    function sweep(startFreq, endFreq, type, duration, vol = 0.1) {
        try {
            const c = getCtx();
            const osc = c.createOscillator();
            const gain = c.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(startFreq, c.currentTime);
            osc.frequency.exponentialRampToValueAtTime(endFreq, c.currentTime + duration);
            gain.gain.setValueAtTime(vol, c.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
            osc.connect(gain); gain.connect(c.destination);
            osc.start(c.currentTime);
            osc.stop(c.currentTime + duration);
        } catch(e) {}
    }

    return {
        /** 出拳 - 短促敲击 */
        gesture() { tone(600, 'triangle', 0.12, 0.08); },
        /** 内部PK出拳 */
        pkGesture() { tone(800, 'triangle', 0.10, 0.07); },
        /** 弹道飞行 - 呼啸 */
        beam() { sweep(400, 80, 'sawtooth', 0.35, 0.04); noise(0.25, 0.03); },
        beamHeavy() { sweep(300, 50, 'sawtooth', 0.45, 0.06); noise(0.3, 0.05); },
        /** 命中爆炸 */
        hit() { noise(0.25, 0.1); tone(60, 'sine', 0.3, 0.15); },
        hitBig() { noise(0.4, 0.14); tone(45, 'sine', 0.5, 0.2); tone(80, 'triangle', 0.2, 0.08); },
        /** 必杀 */
        instantKill() { sweep(200, 30, 'sawtooth', 0.6, 0.1); noise(0.5, 0.12); tone(40, 'sine', 0.7, 0.2); },
        /** 死亡 */
        death() {
            sweep(150, 20, 'sawtooth', 1.0, 0.12);
            noise(0.7, 0.1);
            setTimeout(() => tone(30, 'sine', 0.8, 0.18), 200);
        },
        /** 治疗/回复 */
        heal() { sweep(300, 900, 'sine', 0.4, 0.08); tone(1000, 'triangle', 0.2, 0.05); },
        /** Buff 获取 */
        buff() { tone(500, 'sine', 0.1, 0.07); setTimeout(() => tone(800, 'sine', 0.1, 0.06), 80); setTimeout(() => tone(1100, 'triangle', 0.15, 0.05), 160); },
        /** 换血 */
        swap() { sweep(200, 600, 'triangle', 0.5, 0.06); sweep(600, 200, 'triangle', 0.5, 0.06); },
        /** 回合胜出 */
        roundWin() { tone(400, 'triangle', 0.15, 0.08); setTimeout(() => tone(600, 'triangle', 0.15, 0.07), 100); setTimeout(() => tone(800, 'triangle', 0.2, 0.06), 200); },
        /** 复活蛋触发 */
        revive() { sweep(200, 1000, 'sine', 0.8, 0.1); tone(800, 'triangle', 0.3, 0.06); noise(0.2, 0.03); },
        /** 下一局全员复活 */
        reviveAll() { sweep(150, 1200, 'sine', 1.0, 0.1); setTimeout(() => tone(600, 'triangle', 0.3, 0.06), 300); setTimeout(() => tone(900, 'triangle', 0.3, 0.05), 500); },
        /** 游戏结束 */
        gameOver() { sweep(500, 100, 'triangle', 1.2, 0.1); setTimeout(() => tone(200, 'sine', 0.6, 0.12), 400); },
        /** UI 点击 */
        click() { tone(1000, 'sine', 0.06, 0.04); },
    };
})();

/**
 * 添加日志条目
 */
function addLog(message, type = 'system') {
    const logContent = document.getElementById('log-content');
    const entry = document.createElement('div');
    entry.className = `log-entry log-${type}`;
    entry.textContent = message;
    logContent.appendChild(entry);
    logContent.scrollTop = logContent.scrollHeight;
}

/**
 * 获取玩家卡片DOM元素
 */
function getCardElement(playerId) {
    return document.querySelector(`.player-card[data-player-id="${playerId}"]`);
}

/**
 * 获取玩家在arena中的中心坐标（用于弹道动画）
 */
function getPlayerCenter(playerId) {
    const card = getCardElement(playerId);
    if (!card) return { x: 0, y: 0 };
    const rect = card.getBoundingClientRect();
    return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
    };
}

// ============================================================
// 2. Player 类
// ============================================================

/**
 * Player - 玩家对象
 * 管理单个玩家的所有状态：血量、buff、击杀数等
 */
class Player {
    /**
     * @param {string} id - 唯一标识 (如 'p1', 'p2', 'ai-1')
     * @param {string} name - 显示名称
     * @param {number} maxHp - 生命值上限
     * @param {boolean} isHuman - 是否是人类玩家
     */
    constructor(id, name, maxHp = CONFIG.DEFAULT_HP, isHuman = false) {
        this.id = id;
        this.name = name;
        this.isHuman = isHuman;
        this.isAI = !isHuman;

        // ----- 基础属性 -----
        this.maxHp = maxHp;
        this.hp = maxHp;
        this.alive = true;

        // ----- 局内成长（永久累计，跨局继承） -----
        this.totalKills = 0; // 历史总击杀数（用于计算生命上限加成）
        this.maxHpBonus = 0; // 额外生命上限（从击杀获得）

        // ----- 当前对局状态（每局重置） -----
        this.currentKills = 0; // 本局击杀数
        this.gesture = null; // 本回合出的拳 (rock/scissors/paper)
        this.actionPoints = 0; // 本回合获得的行动点数
        this.usedActionPoints = 0; // 已消耗的行动点数

        // ----- Buff 状态（每局重置） -----
        this.multiplier = 0; // 分身蛋层数（伤害/治疗倍率）
        this.shield = 0; // 八卦阵层数
        this.reviveBuff = false; // 是否有复活蛋Buff（死亡时触发满血复活）
        this.hasRevivedThisGame = false; // 本局是否已经触发过复活（防止无限复活）

        // ----- 技能激活状态（每回合重置） -----
        this.activeSkills = []; // 当前已激活的技能ID列表

        // ----- 回合内临时标记 -----
        this.hasActedThisTurn = false; // 本回合是否已经行动过
        this.selectedAction = null; // 当前选中的动作
        this.selectedTarget = null; // 当前选中的目标
    }

    // ---------- 3.1 血量管理 ----------

    /**
     * 扣血（考虑护盾和倍率）
     * @param {number} rawDamage - 原始伤害值
     * @param {Player} attacker - 攻击者（用于计算分身蛋倍率）
     * @param {boolean} isInstantKill - 是否为必杀技（无视护盾？实际上八卦阵可挡，但此处先标记）
     * @returns {object} { actualDamage, shieldConsumed, killed }
     */
    takeDamage(rawDamage, attacker = null, isInstantKill = false) {
        if (!this.alive) return { actualDamage: 0, shieldConsumed: false, killed: false };

        let actualDamage = rawDamage;

        // --- 1. 计算攻击者的分身蛋倍率 ---
        if (attacker && attacker.multiplier > 0) {
            actualDamage = Math.floor(actualDamage * (1 + attacker.multiplier));
        }

        // --- 2. 八卦阵护盾判定 ---
        let shieldConsumed = false;
        if (this.shield > 0) {
            // 护盾抵消本次伤害（即使必杀技也能挡）
            this.shield -= 1;
            shieldConsumed = true;
            addLog(`🛡️ ${this.name} 消耗一层八卦阵，抵挡了伤害！`, 'system');

            // 如果伤害值很大（必杀技），表现为完全抵挡
            if (isInstantKill || actualDamage >= 9999) {
                actualDamage = 0;
            } else {
                // 普通伤害被护盾完全吸收
                actualDamage = 0;
            }
            // 如果护盾降到0，移除
            if (this.shield === 0) {
                // UI更新时会处理移除
            }
        }

        // --- 3. 复活蛋Buff判定 (如果伤害导致死亡) ---
        let killed = false;
        if (actualDamage > 0) {
            this.hp = Math.max(0, this.hp - actualDamage);
        }

        // 检查是否死亡
        if (this.hp <= 0 && this.alive) {
            // 如果有复活蛋Buff且本局还未触发过复活
            if (this.reviveBuff && !this.hasRevivedThisGame) {
                this.hp = this.maxHp;
                this.reviveBuff = false; // 消耗掉复活Buff
                this.hasRevivedThisGame = true;
                addLog(`💚 ${this.name} 触发复活蛋！血量恢复至 ${this.maxHp}`, 'heal');
                // 复活蛋触发后，本次伤害不致死
                killed = false;
                // 触发复活动画
                triggerReviveAnimation(this.id);
            } else {
                // 真正死亡
                this.alive = false;
                this.hp = 0;
                killed = true;
                addLog(`💀 ${this.name} 阵亡！`, 'kill');
                triggerDeathAnimation(this.id);
            }
        }

        // 更新UI血条
        updatePlayerUI(this.id);

        return { actualDamage, shieldConsumed, killed };
    }

    /**
     * 回血（受分身蛋倍率影响）
     */
    heal(amount, healer = null) {
        if (!this.alive) return 0;
        let actualHeal = amount;
        if (healer && healer.multiplier > 0) {
            actualHeal = Math.floor(actualHeal * (1 + healer.multiplier));
        }
        const oldHp = this.hp;
        this.hp = Math.min(this.maxHp, this.hp + actualHeal);
        const healed = this.hp - oldHp;
        if (healed > 0) {
            addLog(`💚 ${this.name} 恢复了 ${healed} 点血量`, 'heal');
            updatePlayerUI(this.id);
        }
        return healed;
    }

    // ---------- 3.2 状态查询 ----------

    get remainingAP() {
        return Math.max(0, this.actionPoints - this.usedActionPoints);
    }

    get isActiveTurn() {
        return this.alive && this.remainingAP > 0;
    }

    // ---------- 3.3 重置方法（每局开始调用） ----------

    resetForNewRound() {
        this.gesture = null;
        this.actionPoints = 0;
        this.usedActionPoints = 0;
        this.activeSkills = [];
        this.hasActedThisTurn = false;
        this.selectedAction = null;
        this.selectedTarget = null;
        // 注意：Buff (multiplier, shield, reviveBuff) 不在这里重置，它们持续整局
        // 但复活蛋的触发标记要保留
    }

    /**
     * 完全重置（新游戏开始时调用，清空所有状态包括Buff）
     */
    fullReset() {
        this.hp = this.maxHp;
        this.alive = true;
        this.gesture = null;
        this.actionPoints = 0;
        this.usedActionPoints = 0;
        this.activeSkills = [];
        this.hasActedThisTurn = false;
        this.multiplier = 0;
        this.shield = 0;
        this.reviveBuff = false;
        this.hasRevivedThisGame = false;
        this.currentKills = 0;
        this.selectedAction = null;
        this.selectedTarget = null;
    }

    /**
     * 更新生命上限（永久加成）
     */
    addMaxHpBonus(bonus) {
        this.maxHpBonus += bonus;
        this.maxHp += bonus;
        // 如果当前血量低于新上限，回满？
        // 规则：每局开始前回满，所以这里只是更新上限，实际回血在下一局开始时做
    }

    // ---------- 3.4 技能激活检测 ----------

    /**
     * 检查当前血量是否触发了任何技能
     * 返回所有匹配的技能ID列表
     */
    checkActiveSkills() {
        const triggered = [];
        const hp = this.hp;
        const matchedSkills = getSkillsByTriggerHp(hp);
        for (const skill of matchedSkills) {
            if (!this.activeSkills.includes(skill.id)) {
                triggered.push(skill.id);
            }
        }
        for (const skillId of triggered) {
            if (!this.activeSkills.includes(skillId)) {
                this.activeSkills.push(skillId);
                const skill = getSkillConfigById(skillId);
                if (skill) {
                    addLog(`✨ ${this.name} 激活技能：${skill.name}！`, 'skill');
                }
            }
        }
        return triggered;
    }

    /**
     * 消耗技能（释放后从激活列表移除）
     */
    consumeSkill(skillId) {
        const index = this.activeSkills.indexOf(skillId);
        if (index !== -1) {
            this.activeSkills.splice(index, 1);
            return true;
        }
        return false;
    }

    // ---------- 3.5 获取可用动作 ----------

    /**
     * 获取本回合可用的所有动作（普通攻击 + 已激活技能）
     */
    getAvailableActions() {
        const actions = [];

        // 1. 普通攻击（基于本回合赢得的拳种）
        if (this.gesture && CONFIG.ATTACKS[this.gesture]) {
            const attack = CONFIG.ATTACKS[this.gesture];
            actions.push({
                id: attack.id,
                name: attack.name,
                damage: attack.damage,
                type: 'attack',
                gesture: this.gesture,
                targetType: 'any', // 普攻可以对任意目标（包括自己）
                cost: 1,
                skillId: null,
            });
        }

        // 2. 已激活技能
        for (const skillId of this.activeSkills) {
            const skillConfig = getSkillConfigById(skillId);
            if (skillConfig) {
                let targetType = 'enemy';
                if (skillConfig.target === 'self') targetType = 'self';
                else if (skillConfig.target === 'any') targetType = 'any';
                // 复活蛋特殊：只能对自己使用，且血量必须正好为2
                if (skillConfig.id === 'fuHuoDan' && this.hp !== 2) {
                    continue;
                }
                // 分身蛋、八卦阵只能对自己
                if (skillConfig.id === 'fenShenDan' || skillConfig.id === 'baGuaZhen') {
                    targetType = 'self';
                }
                actions.push({
                    id: skillId,
                    name: skillConfig.name,
                    damage: skillConfig.damage || 0,
                    type: skillConfig.type,
                    targetType: targetType,
                    cost: 1,
                    skillId: skillId,
                    skillConfig: skillConfig,
                });
            }
        }

        return actions;
    }

    // ---------- 3.6 序列化（用于调试） ----------

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            hp: this.hp,
            maxHp: this.maxHp,
            alive: this.alive,
            kills: this.currentKills,
            totalKills: this.totalKills,
            maxHpBonus: this.maxHpBonus,
            multiplier: this.multiplier,
            shield: this.shield,
            reviveBuff: this.reviveBuff,
            ap: this.remainingAP,
            gesture: this.gesture,
            activeSkills: this.activeSkills,
        };
    }
}
// ============================================================
// 3. Game 类（核心游戏引擎）
// ============================================================

/**
 * Game - 游戏主控制器
 * 管理全局状态、回合流程、玩家交互、AI 决策
 */
class Game {
    constructor() {
        // ----- 游戏状态 -----
        this.players = []; // 所有玩家 (Player 实例)
        this.humanPlayer = null; // 人类玩家引用
        this.round = 0; // 当前局数
        this.phase = 'idle'; // idle | gesturing | resolving | acting | roundEnd | gameOver
        this.turnOrder = []; // 当前回合行动顺序（目前简化：只有赢家行动）
        this.currentActor = null; // 当前正在行动的玩家
        this.isProcessing = false; // 防止并发操作
        this.gameOver = false;

        // ----- 回调（由 UI 模块注册） -----
        this.onUpdateUI = null; // 刷新所有UI
        this.onPhaseChange = null; // 阶段变化回调
        this.onShowModal = null; // 显示结算模态框

        // ----- AI 管理器（将在第四部分注入） -----
        this.aiManager = null;
    }

    // ---------- 4.1 初始化 ----------

    /**
     * 初始化游戏，创建玩家
     * @param {Array} playerConfigs - [{ id, name, isHuman, maxHp }]
     */
    initGame(playerConfigs) {
        this.players = [];
        this.humanPlayer = null;
        this.round = 0;
        this.gameOver = false;

        for (const cfg of playerConfigs) {
            const player = new Player(cfg.id, cfg.name, cfg.maxHp || CONFIG.DEFAULT_HP, cfg.isHuman || false);
            this.players.push(player);
            if (player.isHuman) {
                this.humanPlayer = player;
            }
        }

        // 如果没有人类玩家，默认第一个为人类
        if (!this.humanPlayer && this.players.length > 0) {
            this.players[0].isHuman = true;
            this.players[0].isAI = false;
            this.humanPlayer = this.players[0];
        }

        // 重置所有玩家的局内状态（保留最大血量加成）
        for (const p of this.players) {
            p.fullReset();
            p.hp = p.maxHp;
            p.alive = true;
        }

        addLog(`🎮 游戏初始化完成，${this.players.length} 名玩家参战`, 'system');
        this.phase = 'idle';
        this.round = 0;

        // 更新UI
        if (this.onUpdateUI) this.onUpdateUI();
        // 开始第一局
        this.startNewRound();
    }

    // ---------- 4.2 回合流程 ----------

    /**
     * 开始新的一局
     */
    startNewRound() {
        if (this.gameOver) return;
        this.round++;
        this.phase = 'gesturing';

        // 重置所有玩家的回合状态（保留Buff）
        for (const p of this.players) {
            p.resetForNewRound();
            // 如果死亡，跳过
            if (!p.alive) continue;
            // 清除技能激活列表（新回合重新检测）
            p.activeSkills = [];
        }

        addLog(`\n===== 第 ${this.round} 回合 =====`, 'system');

        // 清除上轮出拳标记
        clearAllGestureMarks();

        // 更新UI
        if (this.onUpdateUI) this.onUpdateUI();
        if (this.onPhaseChange) this.onPhaseChange('gesturing');

        // 人类玩家需要出拳，AI自动出拳
        this.promptHumanGesture();
        this.makeAIGestures();
    }

    /**
     * 提示人类玩家出拳（启用出拳按钮）
     */
    promptHumanGesture() {
        // 显示出拳按钮，禁用行动面板
        document.getElementById('gesture-buttons').style.display = 'flex';
        document.getElementById('action-panel').classList.remove('active');
        const btns = document.querySelectorAll('.gesture-btn');
        btns.forEach(btn => btn.disabled = false);

        // 如果人类玩家已死亡，则跳过出拳（自动出拳？但死人不能出拳，由AI处理）
        if (!this.humanPlayer || !this.humanPlayer.alive) {
            // 如果人类死了，自动生成一个随机拳（但不起作用，只是避免卡住）
            // 实际上死人不应参与出拳，但为了流程，我们直接让所有活人出拳
            this.autoCompleteGestures();
        }
    }

    /**
     * AI 自动出拳（所有AI玩家立即出拳）
     */
    makeAIGestures() {
        for (const p of this.players) {
            if (p.isAI && p.alive) {
                // AI 随机出拳（不立即显示，等人类出拳后一起揭示）
                const gestures = ['rock', 'scissors', 'paper'];
                p.gesture = randomPick(gestures);
            }
        }
    }

    /**
     * 人类玩家完成出拳后调用
     */
    humanGestureSelected(gesture) {
        if (this.phase !== 'gesturing' && !this._internalPKMode) return;
        if (!this.humanPlayer || !this.humanPlayer.alive) return;
        if (this.humanPlayer.gesture) return; // 已出过

        this.humanPlayer.gesture = gesture;
        addLog(`🧑 ${this.humanPlayer.name} 出了 ${CONFIG.GESTURES[gesture].emoji}`, 'system');
        SFX.gesture();

        // 人类出拳后，揭示所有AI手势
        revealAllGestures();

        // 禁用出拳按钮
        document.querySelectorAll('.gesture-btn').forEach(btn => btn.disabled = true);

        // 内部PK模式：直接路由到内部PK判定
        if (this._internalPKMode) {
            SFX.pkGesture();
            this._internalPKMode = false;
            const winners = this._internalPKWinners || [];
            const losers = this._internalPKLosers || [];
            const depth = this._internalPKDepth || 0;
            // 立即清理残留引用，防止影响后续流程
            this._internalPKWinners = null;
            this._internalPKLosers = null;
            this._internalPKDepth = 0;
            // 揭示内部PK中所有赢家的手势
            for (const w of winners) {
                if (w && w.gesture) showGestureOnCard(w.id, w.gesture);
            }
            // 检查所有内部PK赢家是否都已出拳
            const allSet = winners.every(p => p && p.gesture !== null);
            if (allSet) {
                setTimeout(() => this.resolveInternalPKRound(winners, losers, depth), 500);
            } else {
                // 还有AI未出拳，等待（理论上不会到这里，因为AI在resolveInternalPK已出拳）
                addLog('⚠️ 等待内部PK其他玩家出拳...', 'system');
            }
            return;
        }

        // 检查是否所有活着的玩家都已出拳
        this.checkAllGesturesIn();
    }

    /**
     * 检查是否所有存活玩家都已出拳，若是则进入判定
     */
    checkAllGesturesIn() {
        const alive = this.players.filter(p => p.alive);
        const allSet = alive.every(p => p.gesture !== null);
        if (allSet) {
            // 延迟一点让玩家看到出拳结果
            setTimeout(() => this.resolveRound(), 1200);
        }
    }

    /**
     * 当人类玩家死亡或超时，自动完成出拳
     */
    autoCompleteGestures() {
        // 对所有未出拳的存活玩家随机出拳（不立即显示）
        for (const p of this.players) {
            if (p.alive && p.gesture === null) {
                const gestures = ['rock', 'scissors', 'paper'];
                p.gesture = randomPick(gestures);
            }
        }
        // 揭示所有手势
        revealAllGestures();
        // 然后进入判定
        setTimeout(() => this.resolveRound(), 800);
    }

    // ---------- 4.3 赢家判定（核心多人逻辑） ----------

    /**
     * 判定本回合的最终赢家，并分配行动点数
     * 按照规则：三种手势出现则平局重来；否则赢家组内部PK直到唯一胜者
     */
    resolveRound() {
        if (this.phase === 'resolving') return;
        this.phase = 'resolving';
        if (this.onPhaseChange) this.onPhaseChange('resolving');
        let depth = 0; // 内部PK递归深度

        const alive = this.players.filter(p => p.alive);
        if (alive.length < 2) {
            // 只有一人存活，游戏结束
            this.endGame();
            return;
        }

        // 统计本回合手势
        const gestureCount = { rock: 0, scissors: 0, paper: 0 };
        for (const p of alive) {
            gestureCount[p.gesture] = (gestureCount[p.gesture] || 0) + 1;
        }
        const presentGestures = Object.keys(gestureCount).filter(g => gestureCount[g] > 0);

        if (presentGestures.length === 3) {
            // 三种手势全有 → 平局，所有人重新出拳
            addLog('🔄 三种手势全出现，平局！重新出拳', 'system');
            // 重置所有玩家的出拳，重新开始
            for (const p of this.players) {
                p.gesture = null;
            }
            this.phase = 'gesturing';
            if (this.onPhaseChange) this.onPhaseChange('gesturing');
            // 重新提示出拳
            this.promptHumanGesture();
            this.makeAIGestures();
            return;
        }

        if (presentGestures.length === 1) {
            // 所有人出同一种拳 → 平局，重开
            addLog('🔄 所有人出相同手势，平局！重新出拳', 'system');
            for (const p of this.players) {
                p.gesture = null;
            }
            this.phase = 'gesturing';
            if (this.onPhaseChange) this.onPhaseChange('gesturing');
            this.promptHumanGesture();
            this.makeAIGestures();
            return;
        }

        // 只有两种手势：找出赢家组（克制方）
        // 确定哪种手势克制另一种
        let winnerGesture = null;
        let loserGesture = null;
        // 石头 > 剪刀, 剪刀 > 布, 布 > 石头
        if (presentGestures.includes('rock') && presentGestures.includes('scissors')) {
            winnerGesture = 'rock';
            loserGesture = 'scissors';
        } else if (presentGestures.includes('scissors') && presentGestures.includes('paper')) {
            winnerGesture = 'scissors';
            loserGesture = 'paper';
        } else if (presentGestures.includes('paper') && presentGestures.includes('rock')) {
            winnerGesture = 'paper';
            loserGesture = 'rock';
        } else {
            // 理论上不会到这里
            addLog('⚠️ 无法判定手势克制关系，平局重来', 'system');
            for (const p of this.players) p.gesture = null;
            this.phase = 'gesturing';
            if (this.onPhaseChange) this.onPhaseChange('gesturing');
            this.promptHumanGesture();
            this.makeAIGestures();
            return;
        }

        // 赢家组
        const winners = alive.filter(p => p.gesture === winnerGesture);
        const losers = alive.filter(p => p.gesture === loserGesture);
        // 记录本轮存活总人数（内部PK最终胜者应获得 总人数-1 个行动点）
        const totalAliveCount = alive.length;

        if (winners.length === 1) {
            // 只有一个赢家，直接获得行动点数 = 击败的人数（losers.length）
            const winner = winners[0];
            const ap = losers.length;
            winner.actionPoints = ap;
            const winnerEmoji = CONFIG.GESTURES[winnerGesture].emoji;
            const loserEmoji = CONFIG.GESTURES[loserGesture].emoji;
            const loserNames = losers.map(p => p.name).join('、');

            // 标记卡片胜负
            markCardResult(winner.id, true);
            for (const l of losers) markCardResult(l.id, false);

            // 回合总结日志
            addLog(`━━━━━━━━━━━━━━━━━━`, 'system');
            addLog(`📊 本回合出拳：${alive.map(p => `${p.name} ${CONFIG.GESTURES[p.gesture].emoji}`).join('  ')}`, 'system');
            addLog(`🏆 ${winner.name} ${winnerEmoji} 击败 ${loserEmoji} ${loserNames}，获得 ${ap} 个行动点！`, 'system');
            SFX.roundWin();

            this._internalPKTotalAlive = 0;
            // 延迟后清除出拳标记
            setTimeout(() => clearAllGestureMarks(), 2000);
            this.enterActionPhase(winner);
        } else {
            // 多个赢家 → 内部PK（递归调用，但仅限赢家组）
            addLog(`⚔️ 赢家组有 ${winners.length} 人，进入内部PK`, 'system');
            addLog(`📊 赢家组：${winners.map(p => p.name).join('、')}，重新出拳对决`, 'system');
            // 清除当前出拳标记，准备内部PK
            clearAllGestureMarks();
            // 将输家暂时排除，让赢家组重新出拳
            const winnerIds = winners.map(p => p.id);
            // 重置赢家组的gesture，让他们重新出拳（但保留他们的数据）
            for (const p of winners) {
                p.gesture = null;
            }
            // 内部PK：只让赢家组出拳，输家组不出拳（等待结果）
            // 我们递归调用 resolveRound，但只针对赢家组
            // 为了不干扰全局状态，我们临时存储一份数据
            const originalAlive = this.players.filter(p => p.alive);
            // 暂时将输家标记为非存活（仅用于本次判定）
            for (const p of losers) {
                p._tempAlive = p.alive;
                p.alive = false;
            }
            // 递归调用，传递初始存活人数用于行动点计算
            this._internalPKTotalAlive = totalAliveCount;
            this.resolveInternalPK(winners, losers, depth + 1);
        }
    }

    /**
     * 内部PK处理（递归）
     */
    resolveInternalPK(winners, losers, depth = 0) {
        // 防止无限递归（最大内部PK深度为10）
        if (depth > 10) {
            addLog('⚠️ 内部PK超过最大递归深度，随机选择赢家', 'system');
            const randomWinner = randomPick(winners.filter(p => p.alive));
            for (const p of losers) {
                p.alive = p._tempAlive !== undefined ? p._tempAlive : true;
                delete p._tempAlive;
            }
            const ap = 1; // 最后一轮击败1人
            randomWinner.actionPoints = ap;
            this._internalPKTotalAlive = 0;
            addLog(`🏆 ${randomWinner.name} 随机胜出！获得 ${ap} 个行动点`, 'system');
            this.enterActionPhase(randomWinner);
            return;
        }
        // 赢家组重新出拳（AI自动，人类手动）
        const humanWinner = winners.find(p => p.isHuman);
        if (humanWinner) {
            // 提示人类出拳（仅限赢家组），同时为AI赢家自动出拳
            this.promptHumanGestureForInternalPK(winners, losers, depth);
            // 为内部PK中的AI赢家自动出拳（不立即显示，等人类出拳后一起揭示）
            for (const p of winners) {
                if (p.isAI && p.alive) {
                    const gestures = ['rock', 'scissors', 'paper'];
                    p.gesture = randomPick(gestures);
                }
            }
        } else {
            // 全部AI，直接自动出拳
            for (const p of winners) {
                if (p.alive) {
                    const gestures = ['rock', 'scissors', 'paper'];
                    p.gesture = randomPick(gestures);
                }
            }
            // 揭示手势并递归判定
            revealAllGestures();
            setTimeout(() => this.resolveInternalPKRound(winners, losers, depth), 500);
        }
    }

    promptHumanGestureForInternalPK(winners, losers, depth = 0) {
        // 确保UI没有被锁（修复灰色按钮bug）
        unlockUI();
        document.getElementById('controls').classList.remove('disabled');
        // 启用出拳按钮
        document.getElementById('gesture-buttons').style.display = 'flex';
        document.getElementById('action-panel').classList.remove('active');
        const btns = document.querySelectorAll('.gesture-btn');
        btns.forEach(btn => { btn.disabled = false; });
        // 存储当前赢家组、输家组和递归深度
        this._internalPKWinners = winners;
        this._internalPKLosers = losers;
        this._internalPKDepth = depth;
        this._internalPKMode = true;
    }

    // 内部PK回合判定
    resolveInternalPKRound(winners, losers, depth = 0) {
        // 检查是否所有赢家都出拳了
        const allSet = winners.every(p => p.gesture !== null);
        if (!allSet) {
            // 等待出拳（由人类触发）
            return;
        }

        // 重新判定赢家（仅限赢家组）
        const aliveWinners = winners.filter(p => p.alive);
        if (aliveWinners.length < 2) {
            // 只有一个赢家，他就是最终赢家
            const finalWinner = aliveWinners[0];
            if (!finalWinner) {
                // 没有存活赢家（极端情况），恢复输家并重开
                for (const p of losers) {
                    p.alive = p._tempAlive !== undefined ? p._tempAlive : true;
                    delete p._tempAlive;
                }
                this.endGame();
                return;
            }
            // 恢复输家的存活状态
            for (const p of losers) {
                p.alive = p._tempAlive !== undefined ? p._tempAlive : true;
                delete p._tempAlive;
            }
            // 行动点数 = 最后一轮内部对决中击败的人数（按最后轮次算）
            const ap = 1;
            finalWinner.actionPoints = ap;
            this._internalPKTotalAlive = 0;
            addLog(`🏆 ${finalWinner.name} 在内部PK中胜出！获得 ${ap} 个行动点`, 'system');
            SFX.roundWin();
            this.enterActionPhase(finalWinner);
            return;
        }

        // 如果赢家组仍然多于1人，递归继续内部PK
        // 统计手势
        const gestureCount = {};
        for (const p of aliveWinners) {
            gestureCount[p.gesture] = (gestureCount[p.gesture] || 0) + 1;
        }
        const present = Object.keys(gestureCount);
        if (present.length === 3 || present.length === 1) {
            // 平局，重来
            addLog('🔄 内部PK平局，重新出拳', 'system');
            for (const p of aliveWinners) p.gesture = null;
            // 递归重新出拳
            this.resolveInternalPK(winners, losers, depth + 1);
            return;
        }
        // 只有两种手势，找赢家
        let winnerGesture = null;
        if (present.includes('rock') && present.includes('scissors')) winnerGesture = 'rock';
        else if (present.includes('scissors') && present.includes('paper')) winnerGesture = 'scissors';
        else if (present.includes('paper') && present.includes('rock')) winnerGesture = 'paper';

        const newWinners = aliveWinners.filter(p => p.gesture === winnerGesture);
        const newLosers = aliveWinners.filter(p => p.gesture !== winnerGesture);

        // 新赢家组
        if (newWinners.length === 1) {
            const finalWinner = newWinners[0];
            // 恢复原始输家的存活状态
            for (const p of losers) {
                p.alive = p._tempAlive !== undefined ? p._tempAlive : true;
                delete p._tempAlive;
            }
            // 行动点数 = 最后一轮内部对决中击败的人数
            const ap = newLosers.length;
            finalWinner.actionPoints = ap;
            this._internalPKTotalAlive = 0;
            addLog(`🏆 ${finalWinner.name} 在内部PK中胜出！击败 ${ap} 人，获得 ${ap} 个行动点`, 'system');
            SFX.roundWin();
            this.enterActionPhase(finalWinner);
        } else {
            // 继续递归（但需要保留输家）
            // 将当前输家加入losers池
            const allLosers = [...losers, ...newLosers];
            // 重置新赢家的gesture
            for (const p of newWinners) p.gesture = null;
            this.resolveInternalPK(newWinners, allLosers, depth + 1);
        }
    }

    // ---------- 4.4 行动阶段 ----------

    /**
     * 进入行动阶段
     */
    enterActionPhase(winner) {
        // 只剩一个存活玩家时，直接结束游戏（不允许自残）
        const alive = this.players.filter(p => p.alive);
        if (alive.length <= 1) {
            addLog(`🏁 仅剩 ${winner.name} 存活，游戏结束`, 'system');
            this.endGame();
            return;
        }

        this.phase = 'acting';
        this.currentActor = winner;
        if (this.onPhaseChange) this.onPhaseChange('acting');

        // 显示行动面板，隐藏出拳按钮
        document.getElementById('gesture-buttons').style.display = 'none';
        document.getElementById('action-panel').classList.add('active');

        // 为赢家激活技能检测（血量已定，可能触发技能）
        winner.checkActiveSkills();

        // 更新UI
        if (this.onUpdateUI) this.onUpdateUI();

        // 如果是AI，调用AI决策
        if (winner.isAI) {
            this.executeAIAction(winner);
        } else {
            // 人类玩家：等待操作
            this.renderActionsForHuman(winner);
        }
    }

    /**
     * 渲染人类玩家的可用动作（在action-list中）
     */
    renderActionsForHuman(player) {
        const actionList = document.getElementById('action-list');
        // 清空，但保留标题
        actionList.innerHTML = `<div class="section-title">⚔️ 选择动作 (剩余 AP: ${player.remainingAP})</div>`;

        const actions = player.getAvailableActions();
        for (const action of actions) {
            const btn = document.createElement('button');
            btn.className = 'action-btn';
            if (action.skillId) {
                btn.classList.add('active-skill');
                btn.innerHTML = `<span>✨ ${action.name}</span><span class="cost">⚡1</span>`;
            } else {
                btn.innerHTML = `<span>⚔️ ${action.name}</span><span class="cost">⚡1</span>`;
            }
            btn.dataset.actionId = action.id;
            btn.addEventListener('click', () => {
                this.selectAction(player, action);
            });
            actionList.appendChild(btn);
        }

        // 如果没有可用动作，显示提示
        if (actions.length === 0) {
            const msg = document.createElement('div');
            msg.className = 'log-entry log-system';
            msg.textContent = '⚠️ 没有可用的动作，请结束回合';
            actionList.appendChild(msg);
        }

        // 渲染目标列表（初始为空）
        this.renderTargets(player, null);
    }

    /**
     * 渲染目标列表（根据选中的动作）
     */
    renderTargets(player, selectedAction) {
        const targetGrid = document.getElementById('target-grid');
        targetGrid.innerHTML = '';

        if (!selectedAction) {
            // 提示选择动作
            const msg = document.createElement('div');
            msg.textContent = '👆 请先选择左侧动作';
            msg.style.color = 'var(--text-secondary)';
            msg.style.padding = '8px';
            targetGrid.appendChild(msg);
            return;
        }

        // 确定可选目标
        let targets = [];
        const targetType = selectedAction.targetType;
        const alivePlayers = this.players.filter(p => p.alive);

        if (targetType === 'self') {
            targets = [player];
        } else if (targetType === 'enemy') {
            targets = alivePlayers.filter(p => p.id !== player.id);
        } else if (targetType === 'any') {
            targets = alivePlayers;
        }

        // 只剩自己存活时，不允许攻击自己
        const enemiesAlive = alivePlayers.filter(p => p.id !== player.id);
        if (enemiesAlive.length === 0 && targetType !== 'self' && selectedAction.type !== 'buff_multiplier' && selectedAction.type !== 'buff_shield' && selectedAction.type !== 'revive') {
            const msg = document.createElement('div');
            msg.textContent = '🏁 没有敌人存活，本局结束';
            msg.style.color = 'var(--gold-bright)';
            msg.style.padding = '8px';
            msg.style.fontWeight = '700';
            targetGrid.appendChild(msg);
            return;
        }

        if (targets.length === 0) {
            const msg = document.createElement('div');
            msg.textContent = '⚠️ 没有可选目标';
            msg.style.color = 'var(--text-secondary)';
            targetGrid.appendChild(msg);
            return;
        }

        for (const target of targets) {
            const btn = document.createElement('button');
            btn.className = 'target-btn';
            if (target.id === player.id) {
                btn.classList.add('target-self');
                btn.textContent = `🧑 ${target.name} (${target.hp}HP)`;
            } else {
                btn.classList.add('target-enemy');
                btn.textContent = `👾 ${target.name} (${target.hp}HP)`;
            }
            btn.dataset.targetId = target.id;
            btn.addEventListener('click', () => {
                this.executeAction(player, selectedAction, target);
            });
            targetGrid.appendChild(btn);
        }
    }

    /**
     * 人类玩家选择动作
     */
    selectAction(player, action) {
        if (this.phase !== 'acting') return;
        if (player.id !== this.currentActor.id) return;
        if (player.remainingAP <= 0) {
            addLog('⚠️ 没有剩余行动点', 'system');
            return;
        }

        // 更新目标列表
        this.renderTargets(player, action);
        // 高亮选中的动作
        document.querySelectorAll('.action-btn').forEach(btn => btn.style.borderColor = '');
        const btns = document.querySelectorAll('.action-btn');
        for (const btn of btns) {
            if (btn.dataset.actionId === action.id) {
                btn.style.borderColor = 'var(--gold)';
            }
        }
        // 存储当前选中的动作
        player.selectedAction = action;
    }

    /**
     * 执行动作
     */
    async executeAction(player, action, target) {
        if (this.isProcessing) return;
        if (this.phase !== 'acting') return;
        if (player.remainingAP <= 0) {
            addLog('⚠️ 没有剩余行动点', 'system');
            return;
        }
        if (!target.alive) {
            addLog('⚠️ 目标已死亡', 'system');
            return;
        }

        this.isProcessing = true;
        lockUI();

        // 消耗1行动点
        player.usedActionPoints += 1;

        // 记录日志
        let logMsg = `🎯 ${player.name} 使用 ${action.name}`;
        if (action.skillId) {
            logMsg += ` (技能)`;
        }
        logMsg += ` 对 ${target.name}`;
        addLog(logMsg, 'skill');

        // 执行动作效果
        await this.applyAction(player, action, target);

        // 动作执行完毕后，检查技能触发
        // 对所有存活玩家检查血量是否触及技能
        for (const p of this.players) {
            if (p.alive) {
                p.checkActiveSkills();
            }
        }

        // 更新UI
        if (this.onUpdateUI) this.onUpdateUI();

        // 检查游戏是否结束（有人死亡）
        const alive = this.players.filter(p => p.alive);
        if (alive.length <= 1) {
            this.endGame();
            this.isProcessing = false;
            unlockUI();
            return;
        }

        // 如果玩家还有剩余行动点，保持行动阶段
        if (player.remainingAP > 0) {
            // 刷新动作列表（技能可能新增）
            if (player.isHuman) {
                this.renderActionsForHuman(player);
            }
            // 重置选中的动作
            player.selectedAction = null;
            this.renderTargets(player, null);

            // ⚡ AI继续行动（防止AI有多个行动点时卡住）
            if (player.isAI) {
                this.isProcessing = false;
                unlockUI();
                setTimeout(() => this.executeAIAction(player), 1500);
                return;
            }
        } else {
            // 行动点用完，结束行动阶段
            addLog(`⏰ ${player.name} 行动点用完`, 'system');
            this.endActionPhase();
        }

        this.isProcessing = false;
        unlockUI();
    }

    /**
     * 应用动作的具体效果
     */
    async applyAction(player, action, target) {
        const type = action.type || 'attack';
        let damage = action.damage || 0;
        const beforeHp = target.hp;
        const beforePlayerHp = player.hp;

        // 处理不同类型的技能
        switch (type) {
            case 'attack':
            case 'damage': {
                // 普通伤害
                const result = target.takeDamage(damage, player, false);
                // 弹道动画
                triggerBeamAnimation(player.id, target.id, 'gold');
                // 触发伤害飘字
                if (result.actualDamage > 0) {
                    triggerDamageNumber(target.id, result.actualDamage, false);
                    addLog(`💥 ${player.name} → ${target.name}：${action.name} 造成 ${result.actualDamage} 点伤害 (${target.name} HP: ${beforeHp}→${target.hp})`, 'damage');
                } else if (result.shieldConsumed) {
                    addLog(`🛡️ ${player.name} → ${target.name}：${action.name} 被护盾抵挡 (${target.name} HP: ${target.hp}/${target.maxHp})`, 'system');
                }
                if (result.killed) {
                    player.currentKills += 1;
                    player.totalKills += 1;
                    addLog(`☠️ ${player.name} 击杀了 ${target.name}！(击杀+1)`, 'kill');
                }
                break;
            }
            case 'instant_kill': {
                // 必杀技（无视血量，但八卦阵可挡）
                SFX.instantKill();
                triggerBeamAnimation(player.id, target.id, 'red');
                const result = target.takeDamage(9999, player, true);
                if (!result.shieldConsumed) {
                    // 如果护盾没挡住，直接死亡
                    if (target.alive) {
                        target.alive = false;
                        target.hp = 0;
                        player.currentKills += 1;
                        player.totalKills += 1;
                        addLog(`💀 ${player.name} → ${target.name}：${action.name} 必杀！直接处死 (击杀+1)`, 'kill');
                        triggerDeathAnimation(target.id);
                    }
                } else {
                    addLog(`🛡️ ${player.name} → ${target.name}：${action.name} 被八卦阵完美抵挡！`, 'system');
                }
                updatePlayerUI(target.id);
                updatePlayerUI(player.id);
                break;
            }
            case 'mutual_kill': {
                // 二龙戏珠：双方死亡（目标有护盾则只死自己）
                SFX.hitBig();
                if (target.shield > 0) {
                    target.shield -= 1;
                    player.alive = false;
                    player.hp = 0;
                    addLog(`💀 ${player.name} → ${target.name}：二龙戏珠！但${target.name}有护盾，${player.name}独自阵亡`, 'kill');
                    triggerDeathAnimation(player.id);
                    updatePlayerUI(player.id);
                    updatePlayerUI(target.id);
                } else {
                    player.alive = false;
                    player.hp = 0;
                    target.alive = false;
                    target.hp = 0;
                    addLog(`💥 ${player.name} ⇄ ${target.name}：二龙戏珠 — 同归于尽！`, 'kill');
                    triggerDeathAnimation(player.id);
                    triggerDeathAnimation(target.id);
                    updatePlayerUI(player.id);
                    updatePlayerUI(target.id);
                }
                break;
            }
            case 'drain': {
                // 五谷丰登：偷取
                triggerBeamAnimation(player.id, target.id, 'green');
                const drainAmount = Math.min(damage, target.hp);
                const result = target.takeDamage(drainAmount, player, false);
                if (result.actualDamage > 0) {
                    triggerDamageNumber(target.id, result.actualDamage, false);
                    addLog(`🧛 ${player.name} → ${target.name}：五谷丰登 吸取 ${result.actualDamage} 点 (${target.name} HP: ${beforeHp}→${target.hp})`, 'damage');
                    // 自身回复（受分身蛋影响）
                    const healed = player.heal(result.actualDamage, player);
                    addLog(`💚 ${player.name} 吸取回复 ${healed} 点 (HP: ${beforePlayerHp}→${player.hp})`, 'heal');
                }
                if (result.killed) {
                    player.currentKills += 1;
                    player.totalKills += 1;
                    addLog(`☠️ ${player.name} 击杀了 ${target.name}！(击杀+1)`, 'kill');
                }
                break;
            }
            case 'buff_multiplier': {
                player.multiplier += 1;
                addLog(`🥚 ${player.name}：分身蛋 层数 +1 → ${player.multiplier} (伤害/治疗倍率 x${1 + player.multiplier})`, 'heal');
                triggerBuffAnimation(player.id, 'multiplier');
                break;
            }
            case 'buff_shield': {
                player.shield += 1;
                addLog(`🛡️ ${player.name}：八卦阵 层数 +1 → ${player.shield} (可抵挡 ${player.shield} 次伤害)`, 'system');
                triggerBuffAnimation(player.id, 'shield');
                break;
            }
            case 'swap_hp': {
                const tempHp = player.hp;
                const targetHp = target.hp;
                player.hp = Math.min(targetHp, player.maxHp);
                target.hp = Math.min(tempHp, target.maxHp);
                addLog(`🔄 ${player.name} ⇄ ${target.name}：乾坤大挪移 交换血量！(${player.name} ${tempHp}↔${player.hp}, ${target.name} ${targetHp}↔${target.hp})`, 'system');
                triggerSwapAnimation(player.id, target.id);
                updatePlayerUI(player.id);
                updatePlayerUI(target.id);
                // 换血后双方血量变化，需重新检测技能触发
                player.checkActiveSkills();
                target.checkActiveSkills();
                break;
            }
            case 'revive': {
                if (player.hp === 2) {
                    player.hp = player.maxHp;
                    player.reviveBuff = true;
                    player.hasRevivedThisGame = false;
                    addLog(`💚 ${player.name}：复活蛋！HP ${2}→${player.maxHp} 并获得复活Buff (死亡时自动满血复活)`, 'heal');
                    // 使用复活蛋后，二龙戏珠也必须一并移除（回血后不再满足触发条件）
                    if (player.activeSkills.includes('erLongXiZhu')) {
                        player.consumeSkill('erLongXiZhu');
                        addLog(`💥 ${player.name} 的二龙戏珠随复活蛋一并消失`, 'skill');
                    }
                    triggerReviveAnimation(player.id);
                    updatePlayerUI(player.id);
                } else {
                    addLog(`⚠️ 复活蛋只能在血量恰好为2时使用 (当前HP: ${player.hp})`, 'system');
                }
                break;
            }
            default: {
                addLog(`⚠️ 未知动作类型: ${type}`, 'system');
            }
        }

        // 如果是技能，从激活列表中移除
        if (action.skillId) {
            player.consumeSkill(action.skillId);
        }

        // 更新UI
        if (this.onUpdateUI) this.onUpdateUI();
    }

    // ---------- 4.5 AI 决策 ----------

    /**
     * AI 执行行动（占位，实际逻辑在第四部分）
     */
    executeAIAction(player) {
        // 稍后由AI模块接管
        // 这里简单实现：AI 随机选择一个可用动作和目标
        if (this.aiManager) {
            this.aiManager.decideAndAct(player, this);
        } else {
            // 后备：随机行动
            this.aiFallbackAction(player);
        }
    }

    /**
     * AI 后备随机行动
     */
    aiFallbackAction(player) {
        if (player.remainingAP <= 0) {
            this.endActionPhase();
            return;
        }

        const actions = player.getAvailableActions();
        if (actions.length === 0) {
            addLog(`🤖 ${player.name} 没有可用动作，跳过`, 'system');
            this.endActionPhase();
            return;
        }

        // 随机选一个动作
        const action = randomPick(actions);
        // 选目标
        let targets = [];
        const alive = this.players.filter(p => p.alive && p.id !== player.id);
        if (action.targetType === 'self') {
            targets = [player];
        } else if (action.targetType === 'enemy') {
            targets = alive;
        } else {
            targets = [player, ...alive];
        }
        if (targets.length === 0) {
            this.endActionPhase();
            return;
        }
        const target = randomPick(targets);
        if (!target) {
            this.endActionPhase();
            return;
        }
        // 执行
        this.executeAction(player, action, target);
    }

    // ---------- 4.6 结束回合 ----------

    /**
     * 结束行动阶段，进入下一回合
     */
    endActionPhase() {
        if (this.phase === 'roundEnd') return;
        this.phase = 'roundEnd';
        if (this.onPhaseChange) this.onPhaseChange('roundEnd');

        addLog(`🏁 第 ${this.round} 回合结束`, 'system');

        // 检查游戏是否结束
        const alive = this.players.filter(p => p.alive);
        if (alive.length <= 1) {
            this.endGame();
            return;
        }

        // 开始下一回合
        setTimeout(() => {
            this.startNewRound();
        }, 1800);
    }

    // ---------- 4.7 游戏结束 ----------

    endGame() {
        if (this.gameOver) return;
        this.gameOver = true;
        this.phase = 'gameOver';
        if (this.onPhaseChange) this.onPhaseChange('gameOver');

        const alive = this.players.filter(p => p.alive);
        const winners = alive.length === 0 ? [] : alive;

        // 统计击杀信息
        let stats = [];
        for (const p of this.players) {
            stats.push({
                name: p.name,
                kills: p.currentKills,
                hp: p.hp,
                alive: p.alive,
                maxHp: p.maxHp,
            });
            // 更新永久生命上限：击杀数 * 5
            const bonus = p.currentKills * 5;
            if (bonus > 0) {
                p.addMaxHpBonus(bonus);
                addLog(`📈 ${p.name} 获得 ${bonus} 点生命上限加成！`, 'system');
            }
        }

        // 显示结算模态框
        SFX.gameOver();
        if (this.onShowModal) {
            this.onShowModal(winners, stats);
        }

        // 禁用操作
        document.getElementById('gesture-buttons').style.display = 'none';
        document.getElementById('action-panel').classList.remove('active');

        // 更新UI
        if (this.onUpdateUI) this.onUpdateUI();
    }

    // ---------- 4.8 下一局（重置游戏） ----------

    nextRound() {
        // 重置所有玩家（保留生命上限加成）
        const revivedPlayers = [];
        for (const p of this.players) {
            const wasDead = !p.alive;
            p.fullReset();
            p.hp = p.maxHp; // 回满
            p.alive = true;
            p.currentKills = 0;
            if (wasDead) revivedPlayers.push(p);
        }
        this.gameOver = false;
        this.round = 0;
        this.phase = 'idle';
        // 关闭模态框
        document.getElementById('modal-overlay').classList.remove('show');

        // 复活特效：所有卡片播放回归动画 + 粒子
        for (const p of this.players) {
            const card = getCardElement(p.id);
            if (card) {
                card.classList.remove('dead', 'burn-out');
                card.style.animation = 'reviveReturn 1.5s ease forwards';
                setTimeout(() => { card.style.animation = ''; }, 1500);
                const c = getPlayerCenter(p.id);
                if (c) {
                    spawnParticles(c.x, c.y, 25, 'green', 100);
                    spawnRing(c.x, c.y, 'green');
                    setTimeout(() => spawnParticles(c.x, c.y, 15, 'gold', 60), 600);
                }
            }
        }

        // 三层闪屏（金→绿→金）
        const flash1 = document.createElement('div');
        flash1.className = 'fx-flash flash-gold';
        flash1.style.animationDuration = '1.8s';
        document.body.appendChild(flash1);
        setTimeout(() => flash1.remove(), 1900);
        setTimeout(() => {
            const flash2 = document.createElement('div');
            flash2.className = 'fx-flash flash-green';
            flash2.style.animationDuration = '1.2s';
            document.body.appendChild(flash2);
            setTimeout(() => flash2.remove(), 1300);
        }, 500);
        setTimeout(() => {
            const flash3 = document.createElement('div');
            flash3.className = 'fx-flash flash-gold';
            flash3.style.animationDuration = '0.7s';
            document.body.appendChild(flash3);
            setTimeout(() => flash3.remove(), 800);
        }, 1200);

        addLog('━━━━━━━━━━━━━━━━━━', 'system');
        addLog('🔄 新一局开始！所有玩家已复活', 'system');
        SFX.reviveAll();
        for (const p of this.players) {
            const bonus = p.maxHpBonus > 0 ? ` (含击杀加成 +${p.maxHpBonus})` : '';
            addLog(`  ${p.isHuman ? '🧑' : '🤖'} ${p.name} HP: ${p.hp}/${p.maxHp}${bonus}`, 'system');
        }
        addLog('━━━━━━━━━━━━━━━━━━', 'system');

        // 启动新局（加长等待，让复活动画充分播放）
        setTimeout(() => this.startNewRound(), 1200);
    }
}
       // ============================================================
// 4. AI 管理器（智能决策系统）
// ============================================================

/**
 * AIManager - AI 决策引擎
 * 实现具有策略前瞻性的AI，包括自残控血、多步规划、优先收人头等
 */
class AIManager {
    constructor(game) {
        this.game = game;
        // 缓存策略评分结果，用于调试
        this.lastDecision = null;
    }

    /**
     * AI 决策主入口：为指定AI玩家生成并执行行动
     * @param {Player} player - AI玩家
     * @param {Game} game - 游戏实例
     */
    decideAndAct(player, game) {
        if (game.gameOver) return;
        if (!player.isAI || !player.alive) return;
        if (player.remainingAP <= 0) {
            game.endActionPhase();
            return;
        }
        // 只剩自己存活时直接结束
        const aliveCount = game.players.filter(p => p.alive).length;
        if (aliveCount <= 1) {
            game.endGame();
            return;
        }

        // 获取所有可用动作
        const actions = player.getAvailableActions();
        if (actions.length === 0) {
            // 没有可用的动作，直接结束行动
            addLog(`🤖 ${player.name} 没有可用动作，跳过`, 'system');
            game.endActionPhase();
            return;
        }

        // 评估每个动作的得分，选择最优动作
        const scoredActions = this.evaluateActions(player, actions, game);
        if (scoredActions.length === 0) {
            // 如果没有动作可评估（理论上不会），随机选一个
            const fallback = randomPick(actions);
            const target = this.selectTarget(player, fallback, game);
            if (target) {
                game.executeAction(player, fallback, target);
            } else {
                game.endActionPhase();
            }
            return;
        }

        // 按得分降序排列
        scoredActions.sort((a, b) => b.score - a.score);
        const bestAction = scoredActions[0].action;
        const bestTarget = scoredActions[0].target;

        // 记录决策（用于调试）
        this.lastDecision = {
            action: bestAction.name,
            target: bestTarget ? bestTarget.name : 'none',
            score: scoredActions[0].score,
            reasoning: scoredActions[0].reasoning || '',
        };
        addLog(`🧠 ${player.name} AI决策: ${bestAction.name} → ${bestTarget ? bestTarget.name : '无'} (得分: ${scoredActions[0].score})`, 'system');

        // 执行动作
        if (bestTarget) {
            game.executeAction(player, bestAction, bestTarget);
        } else {
            // 没有有效目标（极少发生）
            game.endActionPhase();
        }
    }

    /**
     * 评估所有动作的得分，返回 { action, target, score, reasoning } 数组
     */
    evaluateActions(player, actions, game) {
        const results = [];
        const aliveEnemies = game.players.filter(p => p.alive && p.id !== player.id);

        for (const action of actions) {
            // 获取此动作的候选目标
            let targets = [];
            const targetType = action.targetType;

            if (targetType === 'self') {
                targets = [player];
            } else if (targetType === 'enemy') {
                targets = aliveEnemies;
            } else if (targetType === 'any') {
                // 包含自己和敌人
                targets = [player, ...aliveEnemies];
            }

            if (targets.length === 0) continue;

            for (const target of targets) {
                // 跳过无效目标（如必杀技目标已死等）
                if (!target.alive) continue;

                const score = this.calculateActionScore(player, action, target, game);
                const reasoning = this.getReasoning(player, action, target, score);
                results.push({ action, target, score, reasoning });
            }
        }

        // 如果没有任何动作有有效目标（比如只有一个人存活且不能对自己用），则返回空
        return results;
    }

    /**
     * 计算动作得分（核心评分算法）
     * 得分越高，AI越倾向执行该动作
     */
    calculateActionScore(player, action, target, game) {
        let score = 0;

        // 获取伤害值（如果有）
        const damage = action.damage || 0;
        const isKill = damage >= target.hp && target.hp > 0; // 此动作可能击杀目标
        const isHeal = action.type === 'drain' || action.type === 'revive' || 
                       (action.type === 'buff_multiplier' && action.id === 'fenShenDan'); // 粗略判断

        // ---------- 1. 收人头（最高优先级） ----------
        if (isKill && target.id !== player.id) {
            score += 1000; // 只有杀敌人才有高分奖励
        }

        // ---------- 2. 必杀技优先（如果目标血量高且无护盾） ----------
        if (action.type === 'instant_kill') {
            if (target.shield === 0) {
                score += 800;
            } else {
                // 如果目标有护盾，必杀技反而效果差，降低分数
                score -= 200;
            }
        }

        // ---------- 3. 高伤害技能优先（对低血量目标） ----------
        if (damage > 0 && target.hp > 0) {
            if (action.type === 'instant_kill' || action.type === 'mutual_kill') {
                // 必杀技/同归于尽：不受溢出惩罚，直接给高分
                score += 500;
            } else {
                const overflow = Math.max(0, damage - target.hp);
                const effectiveDamage = Math.min(damage, target.hp);
                score += effectiveDamage * 2;
                score -= overflow * 0.5;
            }
        }

        // ---------- 4. 自残控血（核心策略） ----------
        // 如果动作是对自己造成伤害（普通攻击打自己）
        if (target.id === player.id && damage > 0 && action.type === 'attack') {
            const newHp = player.hp - damage;
            // 检查新血量是否会触发任何强力技能（降龙十八掌、飞天火龙弹等）
            const triggerSkills = this.getTriggerSkillsAtHp(newHp);
            if (triggerSkills.length > 0) {
                // 计算这些技能的价值
                let skillValue = 0;
                for (const skill of triggerSkills) {
                    if (skill.id === 'feiTianHuoLongDan' || skill.id === 'yiJianChuanXin') {
                        skillValue += 600; // 必杀技价值
                    } else if (skill.id === 'xiangLongShiBaZhang' || skill.id === 'youMingZhang') {
                        skillValue += 300;
                    } else if (skill.id === 'fuHuoDan') {
                        skillValue += 400; // 复活蛋价值
                    } else if (skill.id === 'erLongXiZhu') {
                        skillValue += 200;
                    } else {
                        skillValue += 100;
                    }
                }
                // 只考虑正向收益，自残扣分 -20 每点伤害，但技能收益可能超过
                const selfDamagePenalty = damage * 20;
                score += skillValue - selfDamagePenalty;
            } else {
                // 自残没有触发技能，是纯粹的负收益
                score -= damage * 15;
            }
        }

        // ---------- 5. 治疗/回复类动作 ----------
        if (action.type === 'revive' || action.type === 'drain') {
            // 如果自己血量低，治疗很有价值
            const hpRatio = player.hp / player.maxHp;
            if (hpRatio < 0.3) {
                score += 300;
            } else if (hpRatio < 0.6) {
                score += 150;
            } else {
                score += 50;
            }
        }

        // ---------- 6. 护盾类（八卦阵） ----------
        if (action.type === 'buff_shield') {
            // 如果自己护盾少且敌人有强力技能威胁，则加护盾
            const enemyHasKillSkill = this.enemyHasKillSkill(player, game);
            if (enemyHasKillSkill && player.shield === 0) {
                score += 250;
            } else if (player.shield < 2) {
                score += 100;
            } else {
                score += 30;
            }
        }

        // ---------- 7. 分身蛋（倍率） ----------
        if (action.type === 'buff_multiplier') {
            // 如果自己倍率较低，增加倍率有助于后续伤害
            if (player.multiplier < 3) {
                score += 120;
            } else {
                score += 40;
            }
        }

        // ---------- 8. 对低血量敌人优先攻击（配合收人头） ----------
        if (target.alive && target.id !== player.id) {
            // 目标血量越低，越优先攻击（除非已经有击杀分）
            const targetHpRatio = target.hp / target.maxHp;
            if (targetHpRatio < 0.2) {
                score += 80;
            } else if (targetHpRatio < 0.5) {
                score += 40;
            }
        }

        // ---------- 9. 乾坤大挪移（交换血量） ----------
        if (action.type === 'swap_hp') {
            // 如果自己血量低，敌人血量高，交换收益巨大
            const hpDiff = target.hp - player.hp;
            if (hpDiff > 0) {
                score += hpDiff * 2;
            } else {
                // 交换对自己不利，降低分数
                score += hpDiff * 1.5; // hpDiff为负
            }
        }

        // ---------- 10. 五谷丰登（偷取） ----------
        if (action.type === 'drain') {
            // 偷取不仅伤害敌人，还回复自己，双重收益
            const drainValue = damage * 2 + damage * 0.5; // 伤害+回复
            // 但如果敌人血量不足，收益降低
            const effectiveDrain = Math.min(damage, target.hp);
            score += effectiveDrain * 1.5;
        }

        // 随机小扰动（增加AI的不可预测性）
        score += randInt(-10, 10);

        return Math.round(score);
    }

    /**
     * 获取在指定血量时触发的技能列表
     */
    getTriggerSkillsAtHp(hp) {
        return getSkillsByTriggerHp(hp);
    }

    /**
     * 检查敌人是否拥有必杀技（基于血量判定）
     */
    enemyHasKillSkill(player, game) {
        const enemies = game.players.filter(p => p.alive && p.id !== player.id);
        for (const enemy of enemies) {
            // 检查敌人血量是否触发必杀技
            const skills = this.getTriggerSkillsAtHp(enemy.hp);
            for (const skill of skills) {
                if (skill.id === 'feiTianHuoLongDan' || skill.id === 'yiJianChuanXin') {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * 生成决策理由（用于日志）
     */
    getReasoning(player, action, target, score) {
        const parts = [];
        if (action.type === 'instant_kill') parts.push('必杀');
        if (action.damage > 0 && target.hp <= action.damage) parts.push('斩杀');
        if (target.id === player.id && action.damage > 0) {
            const newHp = player.hp - action.damage;
            const triggers = this.getTriggerSkillsAtHp(newHp);
            if (triggers.length > 0) {
                parts.push(`自残触发${triggers.map(s => s.name).join(',')}`);
            }
        }
        if (action.type === 'drain') parts.push('偷取');
        if (action.type === 'buff_shield') parts.push('护盾');
        if (action.type === 'buff_multiplier') parts.push('分身蛋');
        if (action.type === 'swap_hp') parts.push('换血');
        if (action.type === 'revive') parts.push('复活');
        return parts.join(' + ') || '常规';
    }

    /**
     * 简单选目标（作为后备，通常由 evaluateActions 内部处理）
     * @returns {Player|null}
     */
    selectTarget(player, action, game) {
        const alive = game.players.filter(p => p.alive);
        const enemies = alive.filter(p => p.id !== player.id);
        if (action.targetType === 'self') return player;
        if (action.targetType === 'enemy') {
            return enemies.length > 0 ? randomPick(enemies) : null;
        }
        // 'any' — 优先选敌人；只剩自己时返回null让调用方endActionPhase
        if (enemies.length > 0) return randomPick(enemies);
        if (action.type === 'buff_multiplier' || action.type === 'buff_shield' || action.type === 'revive') {
            return player;
        }
        return null; // 不返回自己作为攻击目标
    }
}
        // ============================================================
// 5. UI 渲染与交互控制
// ============================================================

// ---------- 6.1 全局 UI 更新函数 ----------

/**
 * 更新所有玩家的卡片 UI
 */
function updatePlayerUI(playerId) {
    const player = game.players.find(p => p.id === playerId);
    if (!player) return;

    const card = getCardElement(playerId);
    if (!card) return;

    // 1. 血量显示
    const hpText = card.querySelector('.hp-current');
    const hpMaxText = card.querySelector('.hp-max');
    const hpBar = card.querySelector('.hp-bar-inner');

    if (hpText) hpText.textContent = player.hp;
    if (hpMaxText) {
        const bonusHtml = player.maxHpBonus > 0
            ? ` <span class="hp-bonus" title="击杀加成">(+${player.maxHpBonus})</span>`
            : '';
        hpMaxText.innerHTML = `/ ${player.maxHp}${bonusHtml}`;
    }

    // 击杀计数
    const killEl = card.querySelector('.kill-count');
    if (killEl) {
        if (player.totalKills > 0) {
            killEl.textContent = `⚔️${player.totalKills}`;
            killEl.style.display = '';
        } else {
            killEl.style.display = 'none';
        }
    }

    if (hpBar) {
        const percent = Math.max(0, (player.hp / player.maxHp) * 100);
        hpBar.style.width = `${percent}%`;
        // 颜色变化
        hpBar.classList.remove('hp-danger', 'hp-warning');
        if (percent <= 20) hpBar.classList.add('hp-danger');
        else if (percent <= 50) hpBar.classList.add('hp-warning');
    }

    // 2. 死亡状态
    card.classList.toggle('dead', !player.alive);

    // 3. 行动中高亮
    card.classList.toggle('active-turn', player.isActiveTurn && game.phase === 'acting');

    // 4. Buff 图标
    const buffContainer = card.querySelector('.p-buffs');
    buffContainer.innerHTML = '';

    // 分身蛋
    if (player.multiplier > 0) {
        const div = document.createElement('div');
        div.className = 'buff-icon';
        div.innerHTML = `<span class="emoji">🥚</span><span class="count">x${player.multiplier}</span>`;
        buffContainer.appendChild(div);
    }
    // 八卦阵
    if (player.shield > 0) {
        const div = document.createElement('div');
        div.className = 'buff-icon';
        div.innerHTML = `<span class="emoji">🛡️</span><span class="count">x${player.shield}</span>`;
        buffContainer.appendChild(div);
    }
    // 复活蛋Buff
    if (player.reviveBuff) {
        const div = document.createElement('div');
        div.className = 'buff-icon revive';
        div.innerHTML = `<span class="emoji">💚</span><span>复活</span>`;
        buffContainer.appendChild(div);
    }

    // 5. 行动点显示
    const apDisplay = card.querySelector('.p-ap');
    if (apDisplay) {
        const remaining = player.remainingAP;
        const total = player.actionPoints;
        let html = '';
        if (total > 0) {
            for (let i = 0; i < total; i++) {
                const used = i < total - remaining;
                html += `<span class="ap-dot${used ? ' used' : ''}"></span>`;
            }
            html += ` ${remaining}/${total}`;
        } else {
            html = '⏳ 等待行动';
        }
        apDisplay.innerHTML = html;
    }

    // 6. 血量触发器标记（在血条上显示技能触发点）
    const hpBarOuter = card.querySelector('.hp-bar-outer');
    // 移除旧的标记
    hpBarOuter.querySelectorAll('.hp-trigger-marker').forEach(el => el.remove());
    // 添加新的标记（根据当前生命上限）
    const triggerValues = getUniqueTriggerHpValues().filter(v => v <= player.maxHp);
    for (const val of triggerValues) {
        const marker = document.createElement('div');
        marker.className = 'hp-trigger-marker';
        if (val === player.hp) marker.classList.add('active');
        const percent = (val / player.maxHp) * 100;
        marker.style.left = `${percent}%`;
        hpBarOuter.appendChild(marker);
    }
}

/**
 * 更新所有玩家的 UI
 */
function updateAllUI() {
    for (const p of game.players) {
        updatePlayerUI(p.id);
    }
    // 更新顶部栏
    document.getElementById('round-num').textContent = game.round || 0;
    const phaseEl = document.getElementById('game-phase');
    const phaseMap = {
        idle: '⏳ 准备中',
        gesturing: '✊ 出拳阶段',
        resolving: '⚖️ 判定中',
        acting: '⚔️ 行动阶段',
        roundEnd: '🏁 回合结束',
        gameOver: '🏆 游戏结束',
    };
    phaseEl.textContent = phaseMap[game.phase] || '⏳ 准备中';
    phaseEl.classList.toggle('active', game.phase === 'acting' || game.phase === 'gesturing');
}

// ---------- 6.2 动画触发器 ----------

/**
 * 触发伤害数字飘字
 */
/**
 * 粒子爆发效果
 */
function spawnParticles(x, y, count, color, spread = 60) {
    const container = document.getElementById('fx-container');
    const colors = {
        gold: ['#ffb84d','#ff9d2e','#ffe0a0','#fff','#ffcc80'],
        red: ['#ff4470','#ff8899','#ff2244','#fff','#ffaabb'],
        green: ['#2ecc80','#5eeca0','#1ea860','#fff','#80ffb0'],
        white: ['#fff','#e0e0ff','#c0d0ff','#f0f0ff','#fff'],
    };
    const palette = colors[color] || colors.gold;
    for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        p.className = 'fx-particle';
        const size = randInt(3, 10);
        p.style.width = size + 'px';
        p.style.height = size + 'px';
        p.style.background = randomPick(palette);
        p.style.boxShadow = `0 0 ${size*3}px ${p.style.background}`;
        p.style.left = x + 'px';
        p.style.top = y + 'px';
        const angle = Math.random() * Math.PI * 2;
        const dist = randInt(spread * 0.3, spread);
        p.style.setProperty('--px', Math.cos(angle) * dist + 'px');
        p.style.setProperty('--py', Math.sin(angle) * dist + 'px');
        p.style.animationDuration = (0.4 + Math.random() * 0.6) + 's';
        container.appendChild(p);
        setTimeout(() => p.remove(), 800);
    }
}

/**
 * 冲击波环效果
 */
function spawnRing(x, y, color) {
    const ring = document.createElement('div');
    ring.className = `fx-ring ring-${color}`;
    ring.style.left = (x - 30) + 'px';
    ring.style.top = (y - 30) + 'px';
    document.getElementById('fx-container').appendChild(ring);
    setTimeout(() => ring.remove(), 800);
}

function triggerDamageNumber(playerId, damage, isHeal = false) {
    const center = getPlayerCenter(playerId);
    if (!center) return;
    if (isHeal) { SFX.heal(); } else { SFX.hit(); }
    // 主数字
    const el = document.createElement('div');
    el.className = `fx-float-text${isHeal ? ' heal' : ''}`;
    el.textContent = isHeal ? `+${damage}` : `-${damage}`;
    el.style.left = `${center.x - 45}px`;
    el.style.top = `${center.y - 35}px`;
    document.getElementById('fx-container').appendChild(el);
    setTimeout(() => el.remove(), 1800);
    // 粒子爆发
    spawnParticles(center.x, center.y, isHeal ? 10 : 18, isHeal ? 'green' : 'red', 50);
    if (!isHeal) spawnRing(center.x, center.y, 'red');
    // 卡片震动
    const card = getCardElement(playerId);
    if (card && !isHeal) {
        card.classList.add('shake');
        setTimeout(() => card.classList.remove('shake'), 1000);
    }
}

/**
 * 触发死亡动画
 */
function triggerDeathAnimation(playerId) {
    const card = getCardElement(playerId);
    if (!card) return;
    const center = getPlayerCenter(playerId);
    SFX.death();
    // 粒子大爆发
    if (center) {
        spawnParticles(center.x, center.y, 45, 'red', 120);
        spawnRing(center.x, center.y, 'red');
        setTimeout(() => spawnRing(center.x, center.y, 'red'), 250);
        setTimeout(() => spawnParticles(center.x, center.y, 20, 'red', 80), 500);
    }
    card.classList.add('burn-out');
    // 多层闪屏（加长间隔）
    const flash1 = document.createElement('div');
    flash1.className = 'fx-flash flash-red';
    flash1.style.animationDuration = '1.5s';
    document.body.appendChild(flash1);
    setTimeout(() => flash1.remove(), 1600);
    setTimeout(() => {
        const flash2 = document.createElement('div');
        flash2.className = 'fx-flash flash-red';
        flash2.style.animationDuration = '0.8s';
        document.body.appendChild(flash2);
        setTimeout(() => flash2.remove(), 900);
    }, 400);
    setTimeout(() => {
        const flash3 = document.createElement('div');
        flash3.className = 'fx-flash flash-red';
        flash3.style.animationDuration = '0.4s';
        flash3.style.opacity = '0.5';
        document.body.appendChild(flash3);
        setTimeout(() => flash3.remove(), 500);
    }, 900);
    // 全屏震动（加长）
    document.getElementById('app').style.animation = 'shakeBody 1.8s';
    setTimeout(() => { document.getElementById('app').style.animation = ''; }, 1800);
}

/**
 * 触发复活动画
 */
function triggerReviveAnimation(playerId) {
    const card = getCardElement(playerId);
    if (!card) return;
    const center = getPlayerCenter(playerId);
    SFX.revive();
    card.style.animation = 'buffGain 1s';
    setTimeout(() => card.style.animation = '', 1000);
    if (center) {
        spawnParticles(center.x, center.y, 25, 'green', 80);
        spawnRing(center.x, center.y, 'green');
    }
    const flash = document.createElement('div');
    flash.className = 'fx-flash flash-green';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 1000);
}

/**
 * 触发 Buff 获取动画
 */
function triggerBuffAnimation(playerId, type) {
    const card = getCardElement(playerId);
    if (!card) return;
    SFX.buff();
    card.style.animation = 'buffGain 1s';
    setTimeout(() => card.style.animation = '', 1000);
    const center = getPlayerCenter(playerId);
    if (!center) return;
    const el = document.createElement('div');
    el.className = 'fx-float-text skill-name';
    el.textContent = type === 'multiplier' ? '🥚' : '🛡️';
    el.style.fontSize = '50px';
    el.style.left = `${center.x - 35}px`;
    el.style.top = `${center.y - 70}px`;
    document.getElementById('fx-container').appendChild(el);
    setTimeout(() => el.remove(), 2000);
    const color = type === 'multiplier' ? 'gold' : 'white';
    spawnParticles(center.x, center.y, 12, color, 50);
    spawnRing(center.x, center.y, 'gold');
}

/**
 * 触发换血动画（乾坤大挪移）
 */
function triggerSwapAnimation(playerId1, playerId2) {
    const card1 = getCardElement(playerId1);
    const card2 = getCardElement(playerId2);
    if (!card1 || !card2) return;
    SFX.swap();
    const c1 = getPlayerCenter(playerId1);
    const c2 = getPlayerCenter(playerId2);
    card1.classList.add('swap-left');
    card2.classList.add('swap-right');
    setTimeout(() => {
        card1.classList.remove('swap-left');
        card2.classList.remove('swap-right');
    }, 800);
    // 双方粒子+环
    if (c1) { spawnParticles(c1.x, c1.y, 15, 'gold', 70); spawnRing(c1.x, c1.y, 'gold'); }
    if (c2) { spawnParticles(c2.x, c2.y, 15, 'gold', 70); spawnRing(c2.x, c2.y, 'gold'); }
    // 金色闪屏
    const flash = document.createElement('div');
    flash.className = 'fx-flash flash-gold';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 1000);
}

/**
 * 触发弹道动画（技能释放时）
 */
/**
 * 在卡片上显示出拳手势
 */
function showGestureOnCard(playerId, gestureKey) {
    const card = getCardElement(playerId);
    if (!card) return;
    const gestureDiv = card.querySelector('.p-gesture');
    if (!gestureDiv) return;
    const gesture = CONFIG.GESTURES[gestureKey];
    if (!gesture) return;
    gestureDiv.textContent = gesture.emoji;
    gestureDiv.className = 'p-gesture';
    gestureDiv.style.display = '';
    void gestureDiv.offsetWidth;
    gestureDiv.style.animation = 'none';
    void gestureDiv.offsetWidth;
    gestureDiv.style.animation = 'gestureReveal 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
    // 出拳粒子
    const center = getPlayerCenter(playerId);
    if (center) spawnParticles(center.x, center.y, 8, 'gold', 40);
}

/**
 * 标记卡片胜负
 */
function markCardResult(playerId, isWinner) {
    const card = getCardElement(playerId);
    if (!card) return;
    const gestureDiv = card.querySelector('.p-gesture');
    if (!gestureDiv) return;
    gestureDiv.classList.add(isWinner ? 'winner-mark' : 'loser-mark');
    // 胜者金色粒子
    const center = getPlayerCenter(playerId);
    if (center && isWinner) {
        spawnParticles(center.x, center.y, 15, 'gold', 60);
        spawnRing(center.x, center.y, 'gold');
    }
}

/**
 * 揭示所有已出拳玩家的手势（人类选择后才调用）
 */
function revealAllGestures() {
    if (!game) return;
    for (const p of game.players) {
        if (p.alive && p.gesture) {
            showGestureOnCard(p.id, p.gesture);
        }
    }
}

/**
 * 清除所有卡片上的出拳显示
 */
function clearAllGestureMarks() {
    document.querySelectorAll('.p-gesture').forEach(el => {
        el.style.display = 'none';
        el.className = 'p-gesture';
        el.textContent = '';
    });
}

function triggerBeamAnimation(fromId, toId, color = 'gold') {
    if (!fromId || !toId) return;
    if (color === 'red') SFX.beamHeavy(); else SFX.beam();
    const from = getPlayerCenter(fromId);
    const to = getPlayerCenter(toId);
    if (!from || !to) return;
    if (!from.x || !to.x) return;

    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);

    // 主光束
    const beam = document.createElement('div');
    beam.className = `fx-beam beam-${color}`;
    beam.style.left = `${from.x}px`;
    beam.style.top = `${from.y - 5}px`;
    beam.style.width = `${length}px`;
    beam.style.transform = `rotate(${angle}deg)`;
    beam.style.transformOrigin = 'left center';
    document.getElementById('fx-container').appendChild(beam);
    setTimeout(() => beam.remove(), 800);

    // 第二层细光束（稍延迟）
    setTimeout(() => {
        const beam2 = document.createElement('div');
        beam2.className = `fx-beam beam-${color}`;
        beam2.style.left = `${from.x}px`;
        beam2.style.top = `${from.y + 3}px`;
        beam2.style.width = `${length}px`;
        beam2.style.height = '3px';
        beam2.style.transform = `rotate(${angle}deg)`;
        beam2.style.transformOrigin = 'left center';
        beam2.style.animationDuration = '0.5s';
        document.getElementById('fx-container').appendChild(beam2);
        setTimeout(() => beam2.remove(), 600);
    }, 80);

    // 目标点：多层爆炸 + 冲击波 + 粒子
    setTimeout(() => {
        const ex = document.createElement('div');
        ex.className = `fx-explosion explode-${color}`;
        ex.style.left = `${to.x - 50}px`;
        ex.style.top = `${to.y - 50}px`;
        document.getElementById('fx-container').appendChild(ex);
        setTimeout(() => ex.remove(), 1000);
        spawnRing(to.x, to.y, color);
        const pcolor = color === 'red' ? 'red' : color === 'green' ? 'green' : 'gold';
        spawnParticles(to.x, to.y, 20, pcolor, 60);
    }, 300);

    // 起始点：小粒子
    spawnParticles(from.x, from.y, 5, color, 20);
}

// ---------- 6.3 玩家卡片渲染（构建 DOM） ----------

/**
 * 根据游戏数据渲染所有玩家卡片
 */
function renderPlayerCards() {
    const arena = document.getElementById('arena');
    arena.innerHTML = '';

    for (const player of game.players) {
        const card = document.createElement('div');
        card.className = 'player-card';
        card.dataset.playerId = player.id;

        // ----- 卡片内容 -----
        const hpPercent = Math.max(0, (player.hp / player.maxHp) * 100);
        const avatarEmoji = player.isHuman ? '😎' : (['🔴', '🔵', '🟢', '🟣'][game.players.filter(p => p.isAI).indexOf(player)] || '🤖');
        const maxHpBonusHtml = player.maxHpBonus > 0
            ? ` <span class="hp-bonus" title="击杀加成">(+${player.maxHpBonus})</span>`
            : '';
        const totalKillsHtml = player.totalKills > 0
            ? ` <span class="kill-count" title="历史总击杀">⚔️${player.totalKills}</span>`
            : '';
        card.innerHTML = `
            <div class="p-header">
                <div class="p-name">
                    ${player.isHuman ? '🧑' : '🤖'} ${player.name}
                    <span class="p-tag">${player.isHuman ? '玩家' : 'AI'}</span>
                    ${totalKillsHtml}
                </div>
                <div class="p-avatar">${avatarEmoji}</div>
            </div>
            <div class="hp-section">
                <div class="hp-text">
                    <span class="hp-current">${player.hp}</span>
                    <span class="hp-max">/ ${player.maxHp}${maxHpBonusHtml}</span>
                </div>
                <div class="hp-bar-outer">
                    <div class="hp-bar-inner" style="width: ${hpPercent}%"></div>
                </div>
            </div>
            <div class="p-gesture" style="display:none;"></div>
            <div class="p-buffs"></div>
            <div class="p-ap">⏳ 等待行动</div>
        `;

        arena.appendChild(card);
    }
    // 更新状态
    updateAllUI();
}

// ---------- 6.4 事件绑定 ----------

/**
 * 绑定出拳按钮事件
 */
function bindGestureButtons() {
    const btns = document.querySelectorAll('.gesture-btn');
    btns.forEach(btn => {
        btn.addEventListener('click', function() {
            const gesture = this.dataset.gesture;
            if (!gesture) return;
            // 正常出拳阶段 或 内部PK模式 才允许点击
            if (game.phase !== 'gesturing' && !game._internalPKMode) {
                addLog('⚠️ 现在不是出拳阶段', 'system');
                return;
            }
            if (!game.humanPlayer || !game.humanPlayer.alive) {
                addLog('⚠️ 你已阵亡，无法出拳', 'system');
                return;
            }
            if (game.humanPlayer.gesture) {
                addLog('⚠️ 你已经出过拳了', 'system');
                return;
            }
            // 调用游戏的人类出拳方法
            SFX.click();
            game.humanGestureSelected(gesture);
        });
    });
}

/**
 * 绑定模态框“下一局”按钮
 */
function bindModalButton() {
    document.getElementById('modal-next-btn').addEventListener('click', function() {
        if (game.gameOver) {
            game.nextRound();
        }
    });
}

/**
 * 绑定右下角重置按钮 — 重置整局游戏
 */
function bindResetButton() {
    document.getElementById('reset-btn').addEventListener('click', function() {
        if (game && game.gameOver) {
            // 游戏已结束，直接下一局
            game.nextRound();
            return;
        }
        // 游戏中：确认后重置
        if (confirm('确定要重新开始吗？当前进度将丢失。')) {
            // 隐藏模态框（如果显示）
            document.getElementById('modal-overlay').classList.remove('show');
            document.getElementById('setup-overlay').classList.add('show');
            game = null;
            aiManager = null;
            // 清空擂台
            document.getElementById('arena').innerHTML = '';
            document.getElementById('log-content').innerHTML = '<div class="log-entry log-system">⚡ 已重置，请重新设置</div>';
            document.getElementById('gesture-buttons').style.display = 'flex';
            document.getElementById('action-panel').classList.remove('active');
            document.getElementById('controls').classList.remove('disabled');
        }
    });
}

// ---------- 6.5 结算模态框显示 ----------

/**
 * 显示结算模态框
 */
function showGameOverModal(winners, stats) {
    const overlay = document.getElementById('modal-overlay');
    const title = document.getElementById('modal-title');
    const sub = document.getElementById('modal-sub');
    const statsContainer = document.getElementById('modal-stats');

    if (winners.length === 0) {
        title.textContent = '💥 同归于尽！';
        sub.textContent = '所有玩家都阵亡了！';
    } else {
        const winnerNames = winners.map(p => p.name).join('、');
        title.textContent = `🏆 ${winnerNames} 获胜！`;
        sub.textContent = `共 ${game.round} 回合，本局结束`;
    }

    statsContainer.innerHTML = '';
    for (const stat of stats) {
        const line = document.createElement('div');
        line.className = 'stat-line';
        const killBonus = stat.kills * 5;
        line.innerHTML = `
            <span class="label">${stat.alive ? '✅' : '💀'} ${stat.name}</span>
            <span class="value">
                击杀 ${stat.kills}
                ${killBonus > 0 ? `<span class="gold"> (+${killBonus} HP上限)</span>` : ''}
                &nbsp;|&nbsp; HP上限: ${stat.maxHp}
            </span>
        `;
        statsContainer.appendChild(line);
    }

    overlay.classList.add('show');
}

// ---------- 6.6 游戏启动与初始化 ----------

let game = null; // 全局游戏实例
let aiManager = null;

// ---------- 游戏配置（由开局设置面板决定） ----------
let gameSetup = {
    maxHp: 20,
    aiCount: 2,
};

// ---------- 开局设置面板交互 ----------
function initSetupPanel() {
    const hpOptions = document.querySelectorAll('#hp-options .setup-opt');
    const aiOptions = document.querySelectorAll('#ai-options .setup-opt');
    const preview = document.getElementById('setup-preview');
    const startBtn = document.getElementById('setup-start-btn');

    function updatePreview() {
        const total = 1 + gameSetup.aiCount;
        preview.innerHTML = `共 <strong>${total}</strong> 名玩家 · 初始 <strong>${gameSetup.maxHp}</strong> HP`;
    }

    hpOptions.forEach(btn => {
        btn.addEventListener('click', () => {
            hpOptions.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById('hp-custom').classList.remove('active');
            gameSetup.maxHp = parseInt(btn.dataset.hp);
            document.getElementById('hp-custom').value = gameSetup.maxHp;
            updatePreview();
        });
    });

    // 自定义血量输入
    const hpCustom = document.getElementById('hp-custom');
    hpCustom.addEventListener('input', () => {
        hpOptions.forEach(b => b.classList.remove('active'));
        hpCustom.classList.add('active');
        let val = parseInt(hpCustom.value);
        if (isNaN(val) || val < 5) val = 5;
        if (val > 200) val = 200;
        gameSetup.maxHp = val;
        updatePreview();
    });
    hpCustom.addEventListener('focus', () => {
        hpOptions.forEach(b => b.classList.remove('active'));
        hpCustom.classList.add('active');
    });

    aiOptions.forEach(btn => {
        btn.addEventListener('click', () => {
            aiOptions.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            gameSetup.aiCount = parseInt(btn.dataset.ai);
            updatePreview();
        });
    });

    startBtn.addEventListener('click', () => {
        document.getElementById('setup-overlay').classList.remove('show');
        beginGame();
    });

    updatePreview();
}

/**
 * 根据设置面板的选择开始游戏
 */
function beginGame() {
    // 1. 创建游戏实例
    game = new Game();

    // 2. 创建 AI 管理器
    aiManager = new AIManager(game);
    game.aiManager = aiManager;

    // 3. 设置回调
    game.onUpdateUI = updateAllUI;
    game.onPhaseChange = (phase) => {
        updateAllUI();
    };
    game.onShowModal = showGameOverModal;

    // 4. 初始化玩家配置（根据设置面板）
    const aiNames = ['电脑·红', '电脑·蓝', '电脑·绿', '电脑·紫'];
    const playerConfigs = [
        { id: 'p1', name: '你', isHuman: true, maxHp: gameSetup.maxHp },
    ];
    for (let i = 0; i < gameSetup.aiCount; i++) {
        playerConfigs.push({
            id: `ai-${i + 1}`,
            name: aiNames[i] || `电脑 ${i + 1}`,
            isHuman: false,
            maxHp: gameSetup.maxHp,
        });
    }

    // 5. 渲染卡片
    game.initGame(playerConfigs);
    renderPlayerCards();

    // 6. 绑定事件
    bindGestureButtons();
    bindModalButton();
    bindResetButton();

    // 7. 挂接 AI 管理器
    const originalExecuteAI = game.executeAIAction.bind(game);
    game.executeAIAction = function(player) {
        if (this.aiManager) {
            this.aiManager.decideAndAct(player, this);
        } else {
            originalExecuteAI(player);
        }
    };

    // 8. 开始第一局
    game.startNewRound();

    addLog('🎮 游戏已启动！祝你好运！', 'system');
}

// ---------- 页面加载时：显示设置面板 ----------
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        initSetupPanel();
        // 显示设置面板
        document.getElementById('setup-overlay').classList.add('show');
    });
} else {
    initSetupPanel();
    document.getElementById('setup-overlay').classList.add('show');
}
