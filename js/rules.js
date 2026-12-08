/* 零号大坝 · 规则与数值表
 * 只放“规则/概率/文案”，物资与点位数据在 data.js。
 * 想调平衡，改这里就够了。
 */
'use strict';

const DS_RULES = {
  version: 4,

  economy: {
    // 需求未指定初始资金；100w 是破产补偿线，作为起始值比较自洽。
    startAssets: 1000000,
    bankruptcyThreshold: 300000,
    bankruptcyGrant: 1000000,
  },

  time: {
    minutes: 25,
    actionsPerMinute: 1,
    // 测试反馈：撤离必定消耗 3 分钟，不足 3 分钟视为撤离失败。
    extractionMinutes: 3,
  },

  // 12.1：核心区选择搜刮/完成搜刮/前进时额外判定反伏击或老六
  coreArea: {
    locations: ['行政西楼', '行政东楼'],
    actionEventChance: 0.1,
    actionEventSplit: { counter: 0.5, rat: 0.5 },
  },

  // 12.1：进入点位时，陷阱/暗号/打架/偷袭/尾随为同级事件，只出一个。
  // 实现口径：先按 50% 判定是否发生同级事件，再从当前可触发的事件里等概率抽一个。
  entryEvents: {
    chance: 0.5,
    trapDamage: 40,
    trapCounterChance: 0.8,
    codeBadRatChance: 0.3,
    codePremiumChance: 0.1,
  },

  // 探测事件独立于同级事件，可同时发生。
  detection: {
    entryChance: 0.3,
    counterChance: 0.6,
    postSearchChance: 0.3,
    moveCounterChance: 0.4,
    extractCampChance: 0.6,
  },

  // 12.1 房卡：耐久 20，每次开房扣 2，最多带 4 张。
  keyCard: {
    durability: 20,
    useCost: 2,
    maxEquip: 4,
    expandedMaxEquip: 9,
    expandCost: 500000,
    outdoorChance: 0.2,
  },

  keyRoom: {
    // 开启钥匙房后，房间内每个可开启容器额外判定老六
    containerRatChance: 0.1,
  },

  // 免费保险刷新：只刷大保险和电脑，只出现在这 6 个点位。
  // 行政西楼 / 行政东楼互斥：一个刷大保险，另一个必刷电脑。
  freeSpawn: {
    locations: ['水泥厂', '军营', '行政西楼', '行政东楼', '大变电站', '游客中心'],
    adminPair: ['行政西楼', '行政东楼'],
  },

  boss: {
    name: '赛伊德',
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

  // 12.2：战斗改为自动交火小游戏。数值只影响手感，胜负由实时血甲决定。
  miniGame: {
    timeLimit: 22,
    playerY: 0.8,
    enemyY: 0.18,
    // 12.3：己方改为手动拖动，只有敌方自动横向移动；这里整体加快敌方。
    enemySpeedMultiplier: 3,
    // 猛攻装单独下调，其余敌人仍为 3 倍。
    assaultEnemySpeedMultiplier: 2.5,
    // 12.3：己方弹速不变，敌方弹速在基础值上再乘 2。
    enemyBulletSpeedMultiplier: 2,
    classes: {
      knife: {
        speed: 70,
        fireInterval: 360,
        bulletSpeed: 330,
        bulletSize: 4,
        iconSize: 62,
        damage: 10,
      },
      standard: {
        speed: 105,
        fireInterval: 260,
        bulletSpeed: 410,
        bulletSize: 6,
        iconSize: 82,
        damage: 12,
      },
      assault: {
        speed: 140,
        fireInterval: 180,
        bulletSpeed: 500,
        bulletSize: 8,
        iconSize: 104,
        damage: 15,
      },
    },
  },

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
    // 每次抽取先判定品质。高爆：紫40% / 金40% / 红20%。
    // 低爆：紫60% / 金30% / 红10%。
    qualityWeights: {
      high: { purple: 0.4, gold: 0.4, red: 0.2 },
      low: { purple: 0.6, gold: 0.3, red: 0.1 },
    },
    // 先按品质，再按格数分档；非洲之心单独 0.1%。
    sizeWeights: { small: 0.6, medium: 0.3, large: 0.1 },
    heartChance: 0.001,
    taskQualityWeights: { purple: 0.6, gold: 0.3, red: 0.1 },
    airdropWeights: { purple: 0, gold: 0.9, red: 0.1 },
    airdropRedMaxCells: 5,
    airdropExtraChance: 0.1,
    // 实验服额外产出房卡的概率（每件物资独立判定），品质权重与钥匙房房卡一致。
    labCoatCardChance: 0.15,
    cardQualityWeights: { blue: 0.3, purple: 0.3, gold: 0.3, red: 0.1 },
    // 敌方战利品
    // 12.4：所有普通容器单次产出 2-4 件；敌人战利品单独按装备配置。
    containerCount: [2, 4],
    enemy: {
      knife: {
        count: [1, 2],
        weights: { purple: 0.6, gold: 0.3, red: 0.1 },
        banBigRed: true,
      },
      normal: {
        count: [1, 2],
        weights: { purple: 0.5, gold: 0.4, red: 0.1 },
        banBigRed: true,
      },
      assault: {
        count: [2, 3],
        weights: { purple: 0.3, gold: 0.4, red: 0.3 },
        banBigRed: false,
      },
    },
  },

  // 0.7：对局随机活动事件
  activityEvents: {
    types: ['raven', 'festival', 'figurine', 'airdrop', 'collab'],
    festivalTypes: ['christmas', 'snake', 'horse'],
    points: 2,
    festivalExtra: {
      christmas: { container: 'lab_coat', chance: 0.1, item: '阿萨拉极品平安果' },
      snake: { container: 'travel_bag', chance: 0.05, item: '乙巳玄武' },
      horse: [
        { container: 'travel_bag', chance: 0.05, item: '马上转运' },
        { container: 'travel_bag', chance: 0.05, item: '马上起飞' },
      ],
    },
    figurineChance: 0.05,
    collabChance: 0.1,
  },

  // 0.7：渡鸦路灯开赌
  raven: {
    levels: [
      { id: 1, quality: 'purple', maxCells: 5 },
      { id: 2, quality: 'purple', minCells: 6 },
      { id: 3, quality: 'gold', maxCells: 5 },
      { id: 4, quality: 'gold', minCells: 6 },
      { id: 5, quality: 'red', maxCells: 5 },
      { id: 6, quality: 'red', minCells: 6 },
      { id: 7, limited: true },
    ],
    outcomes: {
      1: { up: 0.9, gone: 0.1 },
      2: { up: 0.8, down: 0.2 },
      3: { up: 0.6, down: 0.3, gone: 0.1 },
      4: { up: 0.5, down: 0.4, gone: 0.1 },
      5: { up: 0.3, down: 0.5, gone: 0.2 },
      6: { up: 0.3, down: 0.4, gone: 0.3 },
    },
  },

  // 0.7：单局龟包
  turtleBag: {
    cost: 1000000,
    w: 5,
    h: 8,
  },

  // 0.7：交易行老虎机
  slot: {
    cost: 1000000,
    reels: 3,
    symbols: 5,
  },

  // 0.7：敌方固定掉落背包容量
  enemyBackpack: {
    knife: { w: 3, h: 4 },
    normal: { w: 4, h: 5 },
    standard: { w: 4, h: 5 },
    assault: { w: 5, h: 6 },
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

  // 12.1 钥匙房。containers 用 data.js 的容器 id；outdoor 为房内露天刷新点。
  keyRooms: [
    {
      id: 'east-manager',
      name: '东楼经理室',
      card: '东楼经理室',
      location: '行政东楼',
      containers: [
        { id: 'big_safe', count: 2 },
        { id: 'suitcase', count: 2 },
        { id: 'weapon_box', count: 1 },
        { id: 'drawer', count: 1 },
      ],
      outdoor: [{ kind: 'heart', chance: 0.001 }],
    },
    {
      id: 'east-equipment',
      name: '设备领用室',
      card: '设备领用室',
      location: '行政东楼',
      containers: [{ id: 'pc_case', count: 1 }],
      outdoor: [
        { kind: 'item', categories: ['电子物品', '工具材料', '能源材料'], qualityWeights: { purple: 0.6, gold: 0.3, red: 0.1 } },
        { kind: 'item', categories: ['电子物品', '工具材料', '能源材料'], qualityWeights: { purple: 0.6, gold: 0.3, red: 0.1 } },
      ],
    },
    {
      id: 'west-control',
      name: '西楼调控房',
      card: '西楼调控房',
      location: '行政西楼',
      containers: [
        { id: 'pc', count: 1 },
        { id: 'server', count: 1 },
      ],
      outdoor: [{ kind: 'item', categories: ['电子物品'], qualityWeights: { purple: 0.6, gold: 0.3, red: 0.1 } }],
    },
    {
      id: 'west-monitor',
      name: '西楼监视室',
      card: '西楼监视室',
      location: '行政西楼',
      containers: [{ id: 'pc', count: 3 }],
      outdoor: [{ kind: 'item', categories: ['电子物品'], qualityWeights: { purple: 0.6, gold: 0.3, red: 0.1 } }],
    },
    {
      id: 'west-medical',
      name: '西楼医务室',
      card: '西楼医务室',
      location: '行政西楼',
      containers: [{ id: 'medical_bag', count: 1 }],
      outdoor: [{ kind: 'item', categories: ['医疗道具'], qualityWeights: { purple: 0.6, gold: 0.3, red: 0.1 } }],
    },
    {
      id: 'substation-tech',
      name: '变电站技术室',
      card: '变电站技术室',
      location: '大变电站',
      containers: [
        { id: 'big_safe', count: 1 },
        { id: 'server', count: 2 },
        { id: 'lab_coat', count: 2 },
      ],
      outdoor: [
        { kind: 'item', categories: ['电子物品'], qualityWeights: { purple: 0.6, gold: 0.3, red: 0.1 } },
        { kind: 'card', chance: 0.3, qualityWeights: { blue: 0.3, purple: 0.3, gold: 0.3, red: 0.1 } },
      ],
    },
    {
      id: 'ticket-office',
      name: '售票办公室',
      card: '售票办公室',
      location: '游客中心',
      containers: [
        { id: 'small_safe', count: 1 },
        { id: 'premium_suitcase', count: 1 },
      ],
      outdoor: [{ kind: 'item', categories: ['工艺藏品'], qualityWeights: { purple: 0.6, gold: 0.3, red: 0.1 } }],
    },
    {
      id: 'barracks-storage',
      name: '军营保管室',
      card: '军营保管室',
      location: '军营',
      containers: [
        { id: 'server', count: 1 },
        { id: 'pc_case', count: 1 },
      ],
      outdoor: [],
    },
    {
      id: 'cement-dorm',
      name: '水泥厂宿舍201',
      card: '水泥厂宿舍201',
      location: '水泥厂',
      containers: [
        { id: 'lab_coat', count: 1 },
        { id: 'pc_case', count: 1 },
        { id: 'premium_suitcase', count: 1 },
      ],
      outdoor: [],
    },
    {
      id: 'vip-room',
      name: '中心贵宾室',
      card: '中心贵宾室',
      location: '游客中心',
      containers: [
        { id: 'suitcase', count: 1 },
        { id: 'premium_suitcase', count: 1 },
      ],
      outdoor: [{ kind: 'item', categories: ['工艺藏品'], qualityWeights: { purple: 0.6, gold: 0.3, red: 0.1 } }],
    },
    {
      id: 'cement-office',
      name: '水泥厂办公室',
      card: '水泥厂办公室',
      location: '水泥厂',
      containers: [
        { id: 'storage_locker', count: 1 },
        { id: 'pc_case', count: 1 },
        { id: 'lab_coat', count: 1 },
      ],
      outdoor: [{ kind: 'card', chance: 0.3, qualityWeights: { blue: 0.3, purple: 0.3, gold: 0.3, red: 0.1 } }],
    },
    {
      id: 'substation-dorm',
      name: '变电站宿舍',
      card: '变电站宿舍',
      location: '小变电站',
      containers: [{ id: 'storage_locker', count: 1 }],
      outdoor: [{ kind: 'card', chance: 0.3, qualityWeights: { blue: 0.3, purple: 0.3, gold: 0.3, red: 0.1 } }],
    },
    {
      id: 'underground-passage',
      name: '地下通道',
      card: '地下通道钥匙',
      location: '地道',
      containers: [],
      outdoor: [],
      passage: ['行政西楼', '行政东楼'],
    },
  ],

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
    { id: 'trap-boss', name: '你掉进陷阱了！', desc: '首次被 BOSS 赛伊德击杀' },
    { id: 'trap-three', name: '好吃，爱吃，多吃！', desc: '单局累计触发三次陷阱触发事件' },
    { id: 'detect-fail', name: '躲猫猫结束了！', desc: '对局中因触发探测事件而导致撤离失败' },
    { id: 'premium-rat', name: '感恩的心！', desc: '对局触发极品鼠鼠事件' },
    { id: 'bad-rat', name: '人心隔肚皮', desc: '对局触发坏鼠鼠事件' },
    { id: 'justice-camp', name: '正义执行！', desc: '触发正义堵撤事件并因堵撤离事件撤离失败' },
    { id: 'card-five', name: '包租公', desc: '撤离时带出大于等于五张房卡' },
    { id: 'unlucky-three', name: '倒霉蛋', desc: '连续三把撤离失败' },
    { id: 'all-red', name: '非红勿扰', desc: '撤离时带出的物资都是红色品质物资' },
    { id: 'knife-code-kill', name: '相煎何太急', desc: '跑刀装入局触发暗号事件并选择痛下杀手' },
    { id: 'raven-limited', name: '土块！', desc: '局内出现渡鸦路灯，并通过开赌获得限定藏品' },
    { id: 'raven-gone', name: '天下乌鸦一般黑', desc: '局内出现渡鸦路灯，并通过开赌导致物资消失' },
    { id: 'limited-out', name: '物以稀为贵', desc: '成功带出一件限定藏品' },
    { id: 'slot-play', name: '劳逸结合', desc: '在交易行游玩老虎机' },
    { id: 'slot-win', name: '噫，我中了！', desc: '游玩老虎机并获得限定藏品' },
    { id: 'spend-1e', name: '挥金如土', desc: '累计花费 1 亿哈夫币' },
    { id: 'slot-pad', name: '还在垫', desc: '中奖前累计游玩次数超过 20 次' },
    { id: 'cyber-cat', name: '赛博猫不会梦见电子鱼', desc: '撤离时带出大于等于五个鱼类物资' },
    { id: 'fish-seller', name: '卖鱼强', desc: '首次鱼币达到 30w' },
    { id: 'rod-collector', name: '鱼竿收藏家', desc: '购买并获得所有鱼竿' },
    { id: 'fishing-bum', name: '钓鱼佬', desc: '撤离时背包和个人保险箱只有鱼类物资' },
    { id: 'jeremy-wade', name: '我是杰瑞米瓦德', desc: '解锁所有鱼类图鉴' },
    { id: 'king-of-kings', name: '王中王', desc: '首次获得一个绝版藏品物资' },
    { id: 'valley-master', name: '溪谷圣手', desc: '收藏室解锁鱼月徽权杖首、阿尤尔咖啡机' },
  ],
};

if (typeof module !== 'undefined' && module.exports) module.exports = DS_RULES;
