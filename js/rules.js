/* 零号大坝 · 规则与数值表
 * 只放“规则/概率/文案”，物资与点位数据在 data.js。
 * 想调平衡，改这里就够了。
 */
'use strict';

const DS_RULES = {
  version: 3,

  economy: {
    // 需求未指定初始资金；100w 是破产补偿线，作为起始值比较自洽。
    startAssets: 1000000,
    bankruptcyThreshold: 300000,
    bankruptcyGrant: 1000000,
  },

  time: {
    minutes: 25,
    actionsPerMinute: 2,
    // 测试反馈：撤离必定消耗 3 分钟，不足 3 分钟视为撤离失败。
    extractionMinutes: 3,
  },

  // 免费保险刷新：只刷大保险和电脑，只出现在这 6 个点位。
  // 行政西楼 / 行政东楼互斥：一个刷大保险，另一个必刷电脑。
  freeSpawn: {
    locations: ['水泥厂', '军营', '行政西楼', '行政东楼', '大变电站', '游客中心'],
    adminPair: ['行政西楼', '行政东楼'],
  },

  boss: {
    locations: ['行政西楼', '行政东楼'],
    spawnChance: 0.8,
    // 测试反馈原文：跑刀 30% / 常规 80% / 猛攻 100% 杀死赛伊德；
    // 原文猛攻同时写了「20%概率被杀死」，按 100% 击杀处理，受伤区间照给。
    knife: { killChance: 0.3, flesh: [50, 80], armor: [0, 0] },
    standard: { killChance: 0.8, flesh: [20, 50], armor: [20, 50] },
    assault: { killChance: 1, flesh: [20, 50], armor: [20, 30] },
    loot: 'assault',
  },

  safe: { w: 3, h: 3 },

  loadouts: {
    knife: {
      id: 'knife',
      name: '跑刀装',
      en: 'KNIFE RUN',
      cost: 100000,
      health: 100,
      armor: 50,
      meds: 120,
      repairs: 0,
      bag: [3, 4],
      desc: '一把刀、一只小包。死了不心疼，出来就是赚。',
    },
    standard: {
      id: 'standard',
      name: '常规装',
      en: 'STANDARD',
      cost: 500000,
      health: 100,
      armor: 100,
      meds: 350,
      repairs: 75,
      bag: [4, 5],
      desc: '有甲有修，能打能撤。大多数人的选择。',
    },
    assault: {
      id: 'assault',
      name: '猛攻装',
      en: 'ASSAULT',
      cost: 1000000,
      health: 100,
      armor: 150,
      meds: 800,
      repairs: 120,
      bag: [5, 6],
      desc: '满配进场，只为清图和带出大红。',
    },
  },

  // 落地点：near 列表里出现这些名字，就说明该点位是“落地附近”，默认未搜索。
  landing: {
    west: [
      { name: '行政西楼一号位', anchor: '行政西楼', forced: true },
      { name: '水泥厂一号位', anchor: '水泥厂' },
      { name: '管道', anchor: '管道' },
      { name: '西区工地(管道外)', anchor: '西区工地' },
      { name: '西常规撤离点', anchor: '西常规撤离点' },
      { name: '水泥厂二号位(西区河滩)', anchor: '西区河滩' },
    ],
    east: [
      { name: '行政东楼一号位', anchor: '行政东楼', forced: true },
      { name: '坝顶', anchor: '坝顶' },
      { name: '东常规撤离点', anchor: '东常规撤离点' },
      { name: '东边流放位', anchor: '东边流放位' },
      { name: '小变电一号位', anchor: '小变电站' },
      { name: '小变电二号位', anchor: '小变电站' },
    ],
  },

  // 局势 -> 5 支敌方小队的装备构成（玩家自己算第 6 队）。
  situations: {
    runt: {
      id: 'runt',
      name: '烂仔局',
      line: '落地就听见各种 C4 爆炸声，远处全是跑刀仔在互啃。',
      badge: 'C4 / 跑刀',
      teams: [
        { loadout: 'knife', count: 4 },
        { loadout: 'standard', weight: 0.5 },
        { loadout: 'assault', weight: 0.5 },
      ],
    },
    assault: {
      id: 'assault',
      name: '猛攻局',
      line: '还没站稳就听见密集枪声，这一局的队伍是奔着清图来的。',
      badge: '满配 / 清图',
      teams: [
        { loadout: 'assault', count: 3 },
        { loadout: 'knife', count: 1 },
        { loadout: 'standard', count: 1 },
      ],
    },
    normal: {
      id: 'normal',
      name: '常规局',
      line: '落地静悄悄，只有风声和偶尔的鸟叫。',
      badge: '安静 / 常规',
      teams: [
        { loadout: 'standard', count: 3 },
        { loadout: 'knife', count: 1 },
        { loadout: 'assault', weight: 0.5 },
        { loadout: 'standard', weight: 0.5 },
      ],
    },
  },

  search: {
    // 不在落地点 near 里的点位：80% 已搜索，20% 未搜索
    farUnsearchedChance: 0.2,
    // 已搜索点里还有 20% 残留物资
    residualChance: 0.2,
    // 已搜索点的容器被摸空的概率（其余为残留）
    searchedEmptyChance: 0.8,
    aiUnsearched: 1,
    aiSearched: 0.3,
  },

  ai: {
    // 该点有人机且未清理：每做一次选择 60% 挨枪；搜刮时按 30%
    shotChance: 0.6,
    searchShotChance: 0.3,
    damage: { flesh: [1, 20], armor: [1, 20] },
    counterChance: 0.3,
    // 人机反伏击时按局势挑装备，影响敌我强弱判定与战利品
    counterLoadout: { runt: 'knife', assault: 'assault', normal: 'standard' },
  },

  // 搜刮前后各 10% 老六；搜刮后由「完成搜刮」触发。
  rat: {
    chance: 0.1,
    postChance: 0.1,
    branches: [
      { weight: 30, type: 'death' },
      { weight: 30, type: 'kill', flesh: [10, 30] },
      { weight: 40, type: 'rescue' },
    ],
  },

  // 进入有敌方小队的点位时的遭遇分配
  encounter: {
    fight: 0.4,
    sneak: 0.3,
    quiet: 0.3,
    // 点位本身没人，但相邻点位有队伍时，35% 触发尾随
    tailChance: 0.35,
  },

  fightTables: {
    // 打架：胜 / 负（撤离失败）/ 点到为止
    clash: {
      equal: { win: 0.6, lose: 0.3, pause: 0.1 },
      strong: { win: 0.8, lose: 0.1, pause: 0.1 },
      weak: { win: 0.2, lose: 0.7, pause: 0.1 },
    },
    // 偷袭：没有点到为止
    sneak: {
      equal: { win: 0.7, lose: 0.3, pause: 0 },
      strong: { win: 0.9, lose: 0.1, pause: 0 },
      weak: { win: 0.3, lose: 0.7, pause: 0 },
    },
    // 反伏击
    counter: {
      equal: { win: 0.5, lose: 0.3, pause: 0.2 },
      strong: { win: 0.7, lose: 0.1, pause: 0.2 },
      weak: { win: 0.1, lose: 0.7, pause: 0.2 },
    },
    // 伏击蹲到人之后
    ambush: {
      equal: { win: 0.8, lose: 0.2, pause: 0 },
      runt: { win: 0.9, lose: 0.1, pause: 0 },
      assault: { win: 0.2, lose: 0.8, pause: 0 },
    },
  },

  fightDamage: {
    clash: {
      equal: { win: [[30, 50], [30, 50]], pause: [[10, 30], [10, 30]] },
      strong: { win: [[10, 30], [10, 30]], pause: [[10, 30], [10, 30]] },
      weak: { win: [[30, 50], [50, 70]], pause: [[10, 30], [10, 30]] },
    },
    sneak: {
      equal: { win: [[10, 30], [10, 30]] },
      strong: { win: [[10, 30], [10, 30]] },
      weak: { win: [[30, 50], [30, 50]] },
    },
    counter: {
      equal: { win: [[30, 50], [30, 50]], pause: [[10, 30], [10, 30]] },
      strong: { win: [[10, 30], [30, 50]], pause: [[10, 30], [10, 30]] },
      weak: { win: [[50, 70], [70, 100]], pause: [[10, 30], [10, 30]] },
    },
    ambush: {
      equal: { win: [[10, 30], [10, 30]] },
      runt: { win: [[10, 30], [10, 30]] },
      assault: { win: [[30, 50], [30, 50]] },
    },
  },

  ambush: {
    baseSuccess: 0.8,
    perWait: 0.2,
    maxSuccess: 1,
    opponent: [
      { type: 'equal', weight: 0.6 },
      { type: 'runt', weight: 0.2 },
      { type: 'assault', weight: 0.2 },
    ],
  },

  loot: {
    // 高爆 / 低爆容器的红色概率
    redChance: { high: 0.3, low: 0.1 },
    // 红色内部：非洲之心 / 3x3·3x4 大件 / 普通红
    redGroups: [
      { type: 'heart', weight: 0.1 },
      { type: 'big', weight: 0.3 },
      { type: 'normal', weight: 0.6 },
    ],
    // 敌方战利品
    enemy: {
      knife: { count: [1, 2], redChance: 0.1, banBig: true },
      normal: { count: [2, 3], redChance: 0.3, banBig: true },
      assault: { count: [2, 3], redChance: 0.3, banBig: false },
    },
    // 跑刀/常规战利品禁止产出的红色大件 + 非洲之心
    banBigRed: [
      '非洲之心',
      '坦克模型',
      '曼德尔超算',
      '便携军用雷达',
      '复苏呼吸机',
      'ECMO',
      '动力电池组',
      '碳纤维板',
      '高速磁盘阵列',
    ],
    bigRed: [
      '坦克模型',
      '曼德尔超算',
      '便携军用雷达',
      '复苏呼吸机',
      'ECMO',
      '动力电池组',
      '碳纤维板',
      '高速磁盘阵列',
    ],
    // 猛攻战利品只禁非洲之心
    assaultBan: ['非洲之心'],
  },

  task: {
    types: [
      { id: 'wall', name: '破壁', weight: 0.5 },
      { id: 'hard', name: '硬通货', weight: 0.5 },
    ],
    stepRisk: 0.1,
    stepRiskSplit: { counter: 0.5, rat: 0.5 },
    boxCount: 15,
  },

  // 选择撤离时，40% 概率在撤离点遭遇堵截（强制战斗，和反伏击类似）
  extractionCamp: {
    chance: 0.4,
  },

  extraction: [
    {
      id: 'west-normal',
      name: '西常规撤离点',
      location: '西常规撤离点',
      type: 'zone',
      bannedZone: 'west',
      condition: '本局落地分区不是西区',
    },
    {
      id: 'east-normal',
      name: '东常规撤离点',
      location: '东常规撤离点',
      type: 'zone',
      bannedZone: 'east',
      condition: '本局落地分区不是东区',
    },
    {
      id: 'task',
      name: '任务撤离点',
      location: '任务撤离点',
      type: 'task',
      condition: '已接取并完成本局标杆任务',
    },
    {
      id: 'gate',
      name: '拉闸撤离点',
      location: '拉闸撤离点',
      type: 'gate',
      condition: '行政西楼或大变电站 拉一个闸即可',
    },
    {
      id: 'drop',
      name: '丢包撤离点',
      location: '丢包撤离点',
      type: 'drop',
      condition: '本局落地分区不是西区，且丢弃背包内全部物资（保险箱保留）',
    },
    {
      id: 'dam-top',
      name: '坝顶撤离点',
      location: '坝顶撤离点',
      type: 'bagLimit',
      limit: 3,
      condition: '本局落地分区不是东区，且背包物资件数 ≤ 3',
    },
  ],

  achievements: [
    { id: 'rookie', name: '加油，菜鸟！', desc: '首次成功撤离一局' },
    { id: 'skilled', name: '熟能生巧', desc: '累计成功撤离十局' },
    { id: 'dam-home', name: '大坝我的家', desc: '累计在零号大坝撤离十局' },
    { id: 'know-when', name: '见好就收', desc: '首次撤离时带出总价值100w以上物资' },
    { id: 'big-red', name: '哇，大红！', desc: '首次成功带出价值100w以上的单个物资' },
    { id: 'full-barn', name: '盆满钵满', desc: '首次撤离时带出总价值300w以上物资' },
    { id: 'wrong-love', name: '爱错', desc: '首次带出非洲之心' },
    { id: 'rich', name: '颇有家资', desc: '玩家的总金额超过1000w' },
    { id: 'richer', name: '多财多亿', desc: '玩家总金额超过1亿' },
    { id: 'collector', name: '完美收藏家', desc: '收藏室集齐全部红色物资' },
    { id: 'human-defeat', name: '人类一败涂地', desc: '因受到AI人机伤害而血量≤0导致撤离失败' },
    { id: 'genius', name: '天才少年', desc: '单局成功战胜四只敌方小队' },
    { id: 'clear-map', name: '清图啦！', desc: '单局成功战胜五只敌方小队' },
    { id: 'extract-all', name: '我撤撤撤', desc: '在所有的撤离点都成功撤离一次' },
  ],
};

if (typeof module !== 'undefined' && module.exports) module.exports = DS_RULES;
