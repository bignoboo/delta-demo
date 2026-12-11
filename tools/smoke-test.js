'use strict';

/* 引擎冒烟测试：随机跑大量对局，检查格子、血量、结算与成就。 */

const fs = require('fs');
const path = require('path');
const Engine = require(path.join(__dirname, '..', 'js', 'engine.js'));
const DATA = Engine.DATA;
const RULES = Engine.RULES;
const ROOT = path.join(__dirname, '..');

let failures = 0;
function assert(condition, message) {
  if (!condition) {
    failures += 1;
    console.error('  ✗', message);
  }
}

function sameArray(actual, expected) {
  return actual.length === expected.length && actual.every((value, index) => value === expected[index]);
}

function withRandom(value, callback) {
  const original = Math.random;
  Math.random = typeof value === 'function' ? value : () => value;
  try {
    return callback();
  } finally {
    Math.random = original;
  }
}

function withRandomQueue(queue, callback) {
  const original = Math.random;
  let index = 0;
  Math.random = () => {
    const value = queue[Math.min(index, queue.length - 1)];
    index += 1;
    return value === undefined ? 0 : value;
  };
  try {
    return callback();
  } finally {
    Math.random = original;
  }
}

function verifyGrid(grid, label) {
  const occupied = [];
  for (const item of grid.items) {
    assert(item.x >= 0 && item.y >= 0, `${label} 越界 ${item.name}`);
    assert(item.x + item.w <= grid.w, `${label} 横向越界 ${item.name}`);
    assert(item.y + item.h <= grid.h, `${label} 纵向越界 ${item.name}`);
    for (const other of occupied) {
      const overlap =
        item.x < other.x + other.w &&
        item.x + item.w > other.x &&
        item.y < other.y + other.h &&
        item.y + item.h > other.y;
      assert(!overlap, `${label} 重叠 ${item.name}/${other.name}`);
    }
    occupied.push(item);
  }
}

function takeLoot(run, container, dry) {
  for (const item of container.items.slice()) {
    const target = Math.random() < 0.6 ? run.bag : run.safe;
    if (!dry) {
      const placed = Engine.addItemToGrid(target, item.name);
      if (placed.ok) {
        const index = container.items.indexOf(item);
        if (index >= 0) container.items.splice(index, 1);
      }
    }
  }
}

/* ---------- 数据完整性 ---------- */
console.log('数据完整性');
assert(DATA.ITEMS.length === 214, `物资数量 ${DATA.ITEMS.length}`);
assert(DATA.CATEGORIES.length === 11, `类别数量 ${DATA.CATEGORIES.length}`);
assert(DATA.LOCATIONS.length === 27, `点位数量 ${DATA.LOCATIONS.length}`);

const expectedCategoryCounts = {
  电子物品: 30,
  医疗道具: 10,
  工具材料: 12,
  家具物品: 14,
  工艺藏品: 34,
  资料情报: 11,
  能源材料: 12,
  房卡: 29,
  限定藏品: 32,
  鱼类: 26,
  绝版藏品: 4,
};
const categoryCounts = Object.fromEntries(DATA.CATEGORIES.map((category) => [category, 0]));
for (const item of DATA.ITEMS) {
  categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
  assert(DATA.CATEGORIES.includes(item.category), `${item.name} 类别无效: ${item.category}`);
  assert(Boolean(item.image), `${item.name} 缺少 image`);
  assert(
    Boolean(item.image) && fs.existsSync(path.resolve(ROOT, item.image)),
    `${item.name} 图片不存在: ${item.image}`
  );
}
for (const category of DATA.CATEGORIES) {
  assert(
    categoryCounts[category] === expectedCategoryCounts[category],
    `${category} 数量 ${categoryCounts[category]}`
  );
}

const qualityCounts = DATA.ITEMS.reduce((counts, item) => {
  counts[item.quality] = (counts[item.quality] || 0) + 1;
  return counts;
}, {});
assert(qualityCounts.purple === 48, `purple 数量 ${qualityCounts.purple}`);
assert(qualityCounts.gold === 66, `gold 数量 ${qualityCounts.gold}`);
assert(qualityCounts.red === 95, `red 数量 ${qualityCounts.red}`);
assert(DATA.REGION_LIMITED_ITEMS.length === 2, `地区限定藏品 数量 ${DATA.REGION_LIMITED_ITEMS.length}`);
assert(DATA.FISH_ITEMS.length === 26, `鱼类 数量 ${DATA.FISH_ITEMS.length}`);
assert(DATA.OUT_OF_PRINT_ITEMS.length === 4, `绝版藏品 数量 ${DATA.OUT_OF_PRINT_ITEMS.length}`);
assert(qualityCounts.blue === 5, `blue 数量 ${qualityCounts.blue}`);
assert(DATA.CARD_ITEMS.length === 29, `房卡数量 ${DATA.CARD_ITEMS.length}`);
assert(DATA.CARD_ITEMS.filter((item) => item.map === 'dam').length === 13, '大坝房卡数量');
assert(DATA.CARD_ITEMS.filter((item) => item.map === 'longbow').length === 16, '长弓房卡数量');
assert(DATA.LIMITED_ITEMS.length === 32, `限定藏品数量 ${DATA.LIMITED_ITEMS.length}`);
assert(DATA.LIMITED_ITEMS.every((item) => item.quality === 'red'), '限定藏品必须为红色');
assert(DATA.LIMITED_ITEMS.filter((item) => item.subCat === '活动藏品').length === 5, '活动藏品数量');
assert(DATA.LIMITED_ITEMS.filter((item) => item.subCat === '限定手办').length === 10, '限定手办数量');
assert(DATA.LIMITED_ITEMS.filter((item) => item.subCat === '联动藏品').length === 13, '联动藏品数量');
assert(DATA.LIMITED_ITEMS.filter((item) => item.subCat === '节日藏品').length === 4, '节日藏品数量');
assert(DATA.CARD_ITEMS.every((item) => item.w === 1 && item.h === 1), '房卡必须 1x1');
assert(DATA.ITEM_BY_NAME['纯金打火机'].w === 1 && DATA.ITEM_BY_NAME['纯金打火机'].h === 1, '纯金打火机 1x1');
assert(DATA.ITEM_BY_NAME['定位接收器'].w === 1 && DATA.ITEM_BY_NAME['定位接收器'].h === 1, '定位接收器 1x1');
assert(DATA.ITEM_BY_NAME['爽身粉'].w === 1 && DATA.ITEM_BY_NAME['爽身粉'].h === 1, '爽身粉 1x1');
assert(RULES.keyRoom.containerRatChance === 0.1, '钥匙房容器 10% 老六');
assert(RULES.coreArea.actionEventChance === 0.1, '核心区行动 10% 事件');
assert(RULES.coreArea.actionEventSplit.counter === 0.5, '核心区事件反伏击/老六各半');
assert(RULES.miniGame.classes.knife.iconSize < RULES.miniGame.classes.standard.iconSize, '跑刀图标小于常规');
assert(RULES.miniGame.classes.standard.iconSize < RULES.miniGame.classes.assault.iconSize, '常规图标小于猛攻');
assert(RULES.miniGame.enemySpeedMultiplier === 3, '敌方移速为原来的 3 倍');
assert(RULES.miniGame.assaultEnemySpeedMultiplier === 2.5, '猛攻装移速为原来的 2.5 倍');
assert(RULES.miniGame.enemyBulletSpeedMultiplier === 2, '敌方弹速为原来的 2 倍');
const ratRollRun = Engine.createRun('standard');
ratRollRun.position = '行政西楼';
const ratEncounter = withRandom(0, () => Engine.rollRatEncounter(ratRollRun, 1));
assert(ratEncounter && ratEncounter.enemyLoadout === 'knife', '老六可随机到跑刀装');
const coreEventRun = Engine.createRun('standard');
coreEventRun.position = '行政西楼';
assert(withRandom(0, () => Engine.rollCoreActionEvent(coreEventRun)) === 'counter', '核心区行动事件可触发');
assert(withRandom(0.5, () => Engine.rollCoreActionEvent(coreEventRun)) === null, '核心区行动事件未命中为空');
assert(RULES.loot.labCoatCardChance === 0.15, '实验服房卡概率已提高');
assert(RULES.loot.containerCount[0] === 2 && RULES.loot.containerCount[1] === 4, '普通容器 2-4 件');
assert(RULES.loot.enemy.knife.count[0] === 1 && RULES.loot.enemy.knife.count[1] === 2, '跑刀战利品 1-2 件');
assert(RULES.loot.enemy.normal.count[0] === 1 && RULES.loot.enemy.normal.count[1] === 2, '常规战利品 1-2 件');
assert(RULES.loot.enemy.assault.count[0] === 2 && RULES.loot.enemy.assault.count[1] === 3, '猛攻战利品 2-3 件');
assert(RULES.loot.enemy.knife.weights.purple === 0.6 && RULES.loot.enemy.knife.weights.gold === 0.3, '跑刀品质权重');
assert(RULES.loot.enemy.normal.weights.red === 0.1 && RULES.loot.enemy.assault.weights.red === 0.3, '常规/猛攻红色权重');
assert(RULES.loot.enemy.knife.banBigRed && !RULES.loot.enemy.assault.banBigRed, '跑刀/常规排除大件红，猛攻保留');
const knifeLoot = withRandom(0, () => Engine.rollEnemyItems('knife'));
assert(knifeLoot.length === 1 && knifeLoot[0].quality === 'purple', '跑刀战利品首抽为紫');
const assaultLoot = withRandom(0, () => Engine.rollEnemyItems('assault'));
assert(assaultLoot.length === 2 && assaultLoot.every((item) => item.quality === 'purple'), '猛攻战利品为 2 件');
const boxLoot = withRandom(0, () => Engine.rollContainerItems(Engine.makeContainerInstance('weapon_box')));
assert(boxLoot.length === 2, '普通容器最少 2 件');
const boxLootMax = withRandom(0.999, () => Engine.rollContainerItems(Engine.makeContainerInstance('weapon_box')));
assert(boxLootMax.length === 4, '普通容器最多 4 件');
const expectedLabCoats = {
  水泥厂: 1,
  军营: 1,
  大变电站: 2,
  游客中心: 1,
  行政东楼: 2,
  行政西楼: 2,
};
for (const [name, count] of Object.entries(expectedLabCoats)) {
  const location = DATA.LOCATION_BY_ID[name];
  assert(
    location.containers.filter((entry) => entry.id === 'lab_coat').length === count,
    `${name} 实验服数量 ${count}`
  );
}
const labCoatRoll = withRandom(0, () => Engine.rollContainerItems(Engine.makeContainerInstance('lab_coat')));
assert(labCoatRoll.some((item) => item.category === '房卡'), '实验服可以搜索出房卡');

for (const loc of DATA.LOCATIONS) {
  for (const target of loc.adj) {
    assert(Boolean(DATA.LOCATION_BY_ID[target]), `${loc.name} 相邻点缺失 ${target}`);
  }
  for (const container of loc.containers) {
    assert(Boolean(DATA.CONTAINERS[container.id]), `${loc.name} 容器缺失 ${container.id}`);
  }
}

for (const container of Object.values(DATA.CONTAINERS)) {
  if (!container.poolId) continue;
  const pool = DATA.POOLS[container.poolId];
  assert(Boolean(pool), `${container.id} 缺少 POOL ${container.poolId}`);
  if (!pool) continue;
  for (const entry of pool.entries) {
    const item = DATA.ITEM_BY_NAME[entry.name];
    assert(Boolean(item), `${pool.id} 物资缺失 ${entry.name}`);
    if (item) {
      assert(
        container.categories.includes(item.category),
        `${pool.id} 的 ${entry.name}(${item.category}) 不属于容器类别 ${container.categories.join('、')}`
      );
    }
  }
}

const expectedHighContainers = ['air_storage', 'big_safe', 'medical_pile', 'small_safe'];
const highContainers = Object.values(DATA.CONTAINERS)
  .filter((container) => container.tier === 'high')
  .map((container) => container.id)
  .sort();
assert(
  sameArray(highContainers, expectedHighContainers.slice().sort()),
  `高爆容器 ${highContainers.join(', ')}`
);

/* ---------- 随机对局 ---------- */
console.log('随机对局');
const profile = Engine.defaultProfile();
const achievementsSeen = new Set();

for (let match = 0; match < 300; match += 1) {
  const loadout = Engine.pick(['knife', 'standard', 'assault']);
  const run = Engine.createRun(loadout);

  for (let step = 0; step < 80 && !run.over; step += 1) {
    const state = Engine.ensureLocation(run, run.position);
    state.visited = true;
    const roll = Math.random();
    const action = roll < 0.4 ? 'search' : roll < 0.65 ? 'move' : roll < 0.8 ? 'ambush' : roll < 0.9 ? 'task' : 'extract';

    if (!Engine.tick(run)) break;

    if (action === 'search') {
      const ai = Engine.checkAi(run, state, 'search');
      if (run.over) break;
      if (ai && ai.ambush) {
        const enemy = 'standard';
        const result = Engine.fightRoll(run, 'counter', Engine.matchupOf(run.loadoutId, enemy));
        if (run.over) break;
        if (result.outcome !== 'lose') {
          Engine.clearAi(run, state);
          Engine.recover(run);
        }
      }
      const rat = Engine.checkRat(run);
      if (run.over) break;
      if (rat) continue;

      for (const container of state.containers) {
        if (container.opened) continue;
        const opened = Engine.openContainer(run, state, container.key);
        if (!opened) continue;
        takeLoot(run, opened, false);
        verifyGrid(run.bag, '背包');
        verifyGrid(run.safe, '保险箱');
        break;
      }
      if (state.outdoor) {
        const target = Math.random() < 0.5 ? run.bag : run.safe;
        if (Engine.addItemToGrid(target, state.outdoor.name).ok) state.outdoor = null;
      }
    } else if (action === 'move') {
      const loc = DATA.LOCATION_BY_ID[run.position];
      const next = Engine.pick(loc.adj);
      run.position = next;
      if (!run.visited.includes(next)) run.visited.push(next);
      const encounter = Engine.rollEncounter(run, next);
      if (encounter.type === 'tail') {
        if (Math.random() < 0.8) {
          run.position = encounter.squad.locationId;
          const fight = Engine.fightRoll(run, 'sneak', Engine.matchupOf(run.loadoutId, encounter.squad.loadout));
          if (!run.over && fight.outcome !== 'lose') {
            Engine.killSquad(run, encounter.squad);
            Engine.recover(run);
          }
        } else {
          const fight = Engine.fightRoll(run, 'counter', Engine.matchupOf(run.loadoutId, encounter.squad.loadout));
          if (!run.over && fight.outcome !== 'lose') Engine.recover(run);
        }
      } else if (encounter.type === 'clash' || encounter.type === 'sneak') {
        const kind = encounter.type === 'clash' ? 'clash' : 'sneak';
        const fight = Engine.fightRoll(run, kind, Engine.matchupOf(run.loadoutId, encounter.squad.loadout));
        if (!run.over && fight.outcome !== 'lose') {
          Engine.killSquad(run, encounter.squad);
          const loot = Engine.makeEnemyContainer(encounter.squad.loadout);
          takeLoot(run, loot, false);
          verifyGrid(run.bag, '背包');
          verifyGrid(run.safe, '保险箱');
          Engine.recover(run);
        }
      }
    } else if (action === 'ambush') {
      const nearby = Engine.nearbySquads(run, run.position);
      if (!nearby.length) continue;
      if (Math.random() < Engine.ambushChance(0)) {
        const opponent = Engine.rollAmbushOpponent(run.loadoutId);
        const fight = Engine.fightRoll(run, 'ambush', opponent.type);
        if (!run.over && fight.outcome !== 'lose') {
          const target = nearby[0];
          Engine.killSquad(run, target);
          const loot = Engine.makeEnemyContainer(opponent.loadout);
          takeLoot(run, loot, true);
          Engine.recover(run);
        }
      }
    } else if (action === 'task') {
      const taskAction = Engine.taskActionFor(run, run.position);
      if (taskAction) Engine.applyTaskStep(run, run.position);
    } else if (action === 'extract') {
      const options = Engine.extractionList(run).filter((point) => point.allowed);
      if (options.length) {
        Engine.extractRun(run, Engine.pick(options));
      }
    }

    assert(run.health >= 0 && run.health <= run.healthMax, `血量异常 ${run.health}`);
    assert(run.armor >= 0, `护甲异常 ${run.armor}`);
    assert(run.minutes >= 0, `时间异常 ${run.minutes}`);
  }

  if (!run.over) {
    Engine.failRun(run, '测试超时', 'timeout');
  }

  const result = Engine.settleRun(profile, run);
  assert(result.bagCount >= 0, '背包件数异常');
  assert(Number.isFinite(result.totalValue), '总价值异常');
  for (const achievement of result.unlocked) achievementsSeen.add(achievement.id);
}

assert(profile.stats.matches === 300, `对局数 ${profile.stats.matches}`);
assert(profile.cash >= 0, `现金异常 ${profile.cash}`);
assert(Number.isFinite(Engine.assetsOf(profile)), '资产异常');

/* ---------- 收藏去重 ---------- */
console.log('收藏与交易');
profile.stash.bag = ['非洲之心', '非洲之心', '功绩勋章'];
profile.stash.safe = [];
const moved = Engine.moveToCollection(profile, ['非洲之心']);
assert(moved.moved.length === 1, '收藏应只放入一件');
const remaining = profile.stash.bag.filter((name) => name === '非洲之心').length;
assert(remaining === 1, `重复红物资应保留一件，实际 ${remaining}`);

profile.stash.bag = ['万足金条', '万足金条'];
profile.stash.safe = ['主战坦克模型'];
const sale = Engine.sellAll(profile);
assert(sale.count === 3, `卖出数量 ${sale.count}`);
assert(sale.total > 0, '卖出金额异常');
assert(profile.stash.bag.length === 0 && profile.stash.safe.length === 0, '卖出后仓库未清空');

/* ---------- 破产三态 ---------- */
console.log('破产补偿');
profile.cash = 0;
profile.stash.bag = ['万足金条'];
let broke = Engine.bankruptcy(profile);
assert(broke.code === 'has-loot', `破产三态: 有物资 ${broke.code}`);

profile.stash.bag = [];
profile.collection = [];
profile.cash = 500000;
broke = Engine.bankruptcy(profile);
assert(broke.code === 'not-broke', `破产三态: 狗大户 ${broke.code}`);

profile.cash = 100000;
broke = Engine.bankruptcy(profile);
assert(broke.code === 'granted' && broke.ok, `破产三态: 补偿 ${broke.code}`);
assert(profile.cash === 1000000, `补偿后现金 ${profile.cash}`);

/* ---------- 成就 ---------- */
console.log('成就');
const lucky = Engine.defaultProfile();
lucky.cash = 20000000;
lucky.stash.bag = ['非洲之心', '主战坦克模型'];
lucky.stats.extractions = 10;
lucky.stats.damExtractions = 10;
lucky.stats.extractionPoints = ['west-normal', 'east-normal', 'task', 'gate', 'drop', 'dam-top'];
lucky.collection = DATA.RED_ITEMS.map((item) => item.name);
const fakeRun = {
  squadKills: 5,
  bag: Engine.createGrid(5, 6),
  safe: Engine.createGrid(3, 3),
  result: { success: true, extractionId: 'task', extractionName: '任务撤离点' },
};
fakeRun.bag.items = [Engine.makeItem('非洲之心'), Engine.makeItem('主战坦克模型')];
fakeRun.safe.items = [Engine.makeItem('万足金条')];
const fakeResult = Engine.settleRun(lucky, fakeRun);
for (const achievement of fakeResult.unlocked) achievementsSeen.add(achievement.id);
assert(lucky.achievements['collector'], '完美收藏家未解锁');
assert(lucky.achievements.genius, '天才少年未解锁');
assert(lucky.achievements['clear-map'], '清图啦未解锁');
assert(lucky.achievements['extract-all'], '我撤撤撤未解锁');
assert(lucky.achievements['wrong-love'], '爱错未解锁');

/* ---------- 规则边界 ---------- */
console.log('规则边界');

// 受击示例：100血5甲，肉伤20/甲伤10 -> 85血0甲
const hurtRun = Engine.createRun('standard');
hurtRun.health = 100;
hurtRun.armor = 5;
Engine.hurt(hurtRun, 20, 10, 'test');
assert(hurtRun.health === 85 && hurtRun.armor === 0, `伤害结算 ${hurtRun.health}/${hurtRun.armor}`);

// 战斗伤害不再按当前血甲缩放：50+50 应完整结算为 100
const damageRun = Engine.createRun('standard');
const [combatFlesh, combatArmor] = withRandom(0.999, () =>
  Engine.rollCombatDamage(damageRun, [[50, 50], [50, 50]])
);
assert(combatFlesh === 50 && combatArmor === 50, `战斗伤害 ${combatFlesh}+${combatArmor}`);
assert(combatFlesh + combatArmor === 100, `战斗伤害总和 ${combatFlesh + combatArmor}`);

// 首判获胜，但伤害 >= 10 血 0 甲时确定性反转为失败
const overturnedRun = Engine.createRun('standard');
overturnedRun.health = 10;
overturnedRun.armor = 0;
const overturnedFight = withRandomQueue([0, 0.99, 0.99], () =>
  Engine.fightRoll(overturnedRun, 'clash', 'equal')
);
assert(
  overturnedFight.outcome === 'lose' && overturnedFight.overturned === true,
  `获胜后伤害反转为失败 ${overturnedFight.outcome}/${overturnedFight.overturned}`
);
assert(overturnedRun.over === true, '伤害反转后对局应结束');
assert(
  overturnedFight.flesh + overturnedFight.armorDamage === 100,
  `反转伤害 ${overturnedFight.flesh}+${overturnedFight.armorDamage}`
);

// 保险箱 3x3 边界
const safeGrid = Engine.createGrid(3, 3);
assert(!Engine.addItemToGrid(safeGrid, '滑膛枪展品').ok, '1x4 不能放入保险箱');
assert(!Engine.addItemToGrid(safeGrid, '动力电池组').ok, '3x4 不能放入保险箱');
assert(Engine.addItemToGrid(safeGrid, '主战坦克模型').ok, '3x3 可以放入保险箱');

// 搜刮点里已开容器还有物资时，仍然可以再次搜刮
assert(
  Engine.hasLoot({ outdoor: null, containers: [{ opened: true, items: [{ name: '万足金条' }] }] }),
  '已开容器残留物资应可继续拾取'
);
assert(!Engine.hasLoot({ outdoor: null, containers: [] }), '空点位不应可搜刮');

// 撤离条件
const exRun = Engine.createRun('standard');
const westPoint = Engine.extractionList(exRun).find((point) => point.id === 'west-normal');
assert(westPoint.allowed === (exRun.landingZone !== 'west'), '西常规撤离点分区限制');
exRun.gates = { west: true, east: false };
exRun.task.done = true;
exRun.bag.items = [];
const exList = Engine.extractionList(exRun);
assert(exList.find((point) => point.id === 'gate').allowed, '单闸后拉闸撤离点可用');
assert(exList.find((point) => point.id === 'task').allowed, '任务完成后任务撤离点可用');
assert(
  exList.find((point) => point.id === 'dam-top').allowed === (exRun.landingZone === 'west'),
  '坝顶撤离点按落地分区互斥'
);
assert(
  exList.find((point) => point.id === 'drop').allowed === (exRun.landingZone === 'east'),
  '丢包撤离点按落地分区互斥'
);
exRun.bag.items = [
  { name: '万足金条' },
  { name: '万足金条' },
  { name: '万足金条' },
  { name: '万足金条' },
];
if (exRun.landingZone === 'west') {
  assert(!Engine.extractionList(exRun).find((point) => point.id === 'dam-top').allowed, '背包超过3件坝顶不可用');
}

// 硬通货任务链
const hardRun = Engine.createRun('standard');
hardRun.task = { type: 'hard', name: '硬通货', accepted: false, step: 0, done: false };
hardRun.position = '标杆任务点';
Engine.ensureLocation(hardRun, '标杆任务点');
Engine.applyTaskStep(hardRun, '标杆任务点');
assert(hardRun.task.accepted, '硬通货接取');
hardRun.position = '工地(中部)';
Engine.ensureLocation(hardRun, '工地(中部)');
Engine.applyTaskStep(hardRun, '工地(中部)');
assert(hardRun.task.step === 1, '硬通货开井盖');
hardRun.position = '金库保险点';
const vaultState = Engine.ensureLocation(hardRun, '金库保险点');
Engine.applyTaskStep(hardRun, '金库保险点');
assert(hardRun.task.step === 2, '硬通货开金库闸');
const taskBox = vaultState.containers.find((container) => container.taskOnly);
assert(Boolean(taskBox), '硬通货任务箱已生成');
Engine.openContainer(hardRun, vaultState, taskBox.key);
assert(hardRun.task.done, '硬通货搜刮后完成');

// 时间：25 分钟，每次选择 -1
const timeRun = Engine.createRun('knife');
for (let i = 0; i < 50; i += 1) Engine.tick(timeRun);
assert(timeRun.over && timeRun.result.reason === '对局超时', `超时结算 ${timeRun.result && timeRun.result.reason}`);

// 撤离失败：保险箱带出、背包丢失；保险箱里的大红也要累计
const failProfile = Engine.defaultProfile();
const failRun = {
  squadKills: 0,
  bag: Engine.createGrid(4, 5),
  safe: Engine.createGrid(3, 3),
  result: { success: false, reason: '交火落败', source: 'combat' },
};
failRun.bag.items = [Engine.makeItem('非洲之心')];
failRun.safe.items = [Engine.makeItem('主战坦克模型')];
const failResult = Engine.settleRun(failProfile, failRun);
assert(failProfile.stash.bag.length === 0, '失败时背包物资丢失');
assert(failProfile.stash.safe.length === 1, '失败时保险箱物资带出');
assert(failResult.lostBagCount === 1, `失败丢失背包件数 ${failResult.lostBagCount}`);
assert(
  failResult.lostBagValue === DATA.ITEM_BY_NAME['非洲之心'].value,
  `失败丢失背包价值 ${failResult.lostBagValue}`
);
assert(
  sameArray(failResult.carriedSources, ['safe']),
  `失败带出来源 ${failResult.carriedSources.join(', ')}`
);
assert(failProfile.stats.redsBroughtOut === 1, '失败带出的大红也计数');
assert(failProfile.stats.extractions === 0, '失败不计入撤离数');

/* ---------- 新区位 / 理包 / BOSS / 免费刷新 ---------- */
console.log('新机制');

// 免费刷新只出现在 6 个点位，行政西/东楼互斥
for (let i = 0; i < 25; i += 1) {
  const run = Engine.createRun('standard');
  const west = run.safeSpawns['行政西楼'];
  const east = run.safeSpawns['行政东楼'];
  assert(
    ['big', 'pc'].includes(west) && ['big', 'pc'].includes(east) && west !== east,
    `行政楼免费刷新互斥 ${west}/${east}`
  );
  for (const loc of DATA.LOCATIONS) {
    if (!Engine.RULES.freeSpawn.locations.includes(loc.id)) {
      assert(run.safeSpawns[loc.id] === 'none', `${loc.name} 不应有免费刷新`);
    }
  }
}

// 背包 3x3 与保险箱内容整格互换
const invRun = Engine.createRun('standard');
invRun.bag.items = [];
invRun.safe.items = [];
const tank = Engine.makeItem('主战坦克模型');
assert(Engine.placeItemAuto(invRun.bag, tank), '3x3 放入背包');
assert(Engine.placeItemAuto(invRun.safe, Engine.makeItem('万足金条')), '万足金条放入保险箱');
assert(Engine.placeItemAuto(invRun.safe, Engine.makeItem('纯金打火机')), '打火机放入保险箱');
const swapResult = Engine.moveInventoryItem(invRun, 'bag', 'safe', tank.uid);
assert(swapResult.ok, `3x3 与保险箱整格互换: ${swapResult.message}`);
assert(invRun.safe.items.some((item) => item.uid === tank.uid), '3x3 已进保险箱');
assert(invRun.bag.items.length === 2, '保险箱内容已进背包');

// 1x4 不能进保险箱，失败要回滚
const rejectRun = Engine.createRun('standard');
rejectRun.bag.items = [];
rejectRun.safe.items = [];
const rifle = Engine.makeItem('滑膛枪展品');
Engine.placeItemAuto(rejectRun.bag, rifle);
const rejectResult = Engine.moveInventoryItem(rejectRun, 'bag', 'safe', rifle.uid);
assert(!rejectResult.ok, '1x4 拖动进保险箱应失败');
assert(rejectRun.bag.items.length === 1 && rejectRun.safe.items.length === 0, '失败后位置回滚');

// 同位互换
const swapRun = Engine.createRun('standard');
swapRun.bag.items = [];
const first = Engine.makeItem('万足金条');
const second = Engine.makeItem('纯金打火机');
first.x = 0; first.y = 0;
second.x = 1; second.y = 0;
swapRun.bag.items.push(first, second);
const sameGrid = Engine.moveWithinGrid(swapRun, 'bag', first.uid, 1, 0);
assert(sameGrid.ok && first.x === 1 && second.x === 0, '同容器互换位置');

// 待整理区 -> 背包
const stagingRun = Engine.createRun('standard');
stagingRun.bag.items = [];
stagingRun.staging = [Engine.makeItem('万足金条')];
const stagingMove = Engine.moveInventoryItem(stagingRun, 'staging', 'bag', stagingRun.staging[0].uid, 0, 0);
assert(stagingMove.ok && stagingRun.bag.items.length === 1 && stagingRun.staging.length === 0, '待整理区放入背包');

// 背包 -> 待整理区，再拖回来
const toStagingRun = Engine.createRun('standard');
toStagingRun.bag.items = [];
toStagingRun.staging = [];
const toStagingItem = Engine.makeItem('万足金条');
Engine.placeItemAuto(toStagingRun.bag, toStagingItem);
const toStaging = Engine.moveInventoryItem(toStagingRun, 'bag', 'staging', toStagingItem.uid);
assert(toStaging.ok && toStagingRun.bag.items.length === 0 && toStagingRun.staging.length === 1, '背包物资移入待整理区');
const backFromStaging = Engine.moveInventoryItem(toStagingRun, 'staging', 'bag', toStagingItem.uid);
assert(backFromStaging.ok && toStagingRun.bag.items.length === 1 && toStagingRun.staging.length === 0, '待整理区物资拖回背包');

// 旋转：1x2 挂耳咖啡应能旋转放入 2x1 空隙
const rotateSafeRun = Engine.createRun('standard');
rotateSafeRun.bag.items = [];
rotateSafeRun.safe.items = [];
for (let y = 0; y < 3; y += 1) {
  for (let x = 0; x < 3; x += 1) {
    if (y === 0 && (x === 0 || x === 1)) continue;
    const blocker = Engine.makeItem('功绩勋章');
    blocker.x = x;
    blocker.y = y;
    rotateSafeRun.safe.items.push(blocker);
  }
}
const coffee = Engine.makeItem('盒装挂耳咖啡');
assert(coffee.w === 1 && coffee.h === 2, '挂耳咖啡原始为 1x2');
Engine.placeItemAuto(rotateSafeRun.bag, coffee);
const rotatePlace = Engine.moveInventoryItem(rotateSafeRun, 'bag', 'safe', coffee.uid);
assert(rotatePlace.ok, `1x2 应能旋转放入 2x1 空隙: ${rotatePlace.message}`);
assert(coffee.w === 2 && coffee.h === 1, '放入后自动旋转为 2x1');

// 满保险箱：1x2 不能旋转成 2x1
const fullSafeRun = Engine.createRun('standard');
fullSafeRun.bag.items = [];
fullSafeRun.safe.items = [];
const fullCoffee = Engine.makeItem('盒装挂耳咖啡');
fullCoffee.x = 0;
fullCoffee.y = 0;
fullSafeRun.safe.items.push(fullCoffee);
for (let y = 0; y < 3; y += 1) {
  for (let x = 0; x < 3; x += 1) {
    if (x === 0 && (y === 0 || y === 1)) continue;
    const blocker = Engine.makeItem('功绩勋章');
    blocker.x = x;
    blocker.y = y;
    fullSafeRun.safe.items.push(blocker);
  }
}
const fullRotate = Engine.rotateItem(fullSafeRun, 'safe', fullCoffee.uid);
assert(!fullRotate.ok, '满保险箱里 1x2 不能旋转');
assert(fullCoffee.w === 1 && fullCoffee.h === 2, '旋转失败后尺寸回滚');

// 有空位时允许旋转
const spaceSafeRun = Engine.createRun('standard');
spaceSafeRun.bag.items = [];
spaceSafeRun.safe.items = [];
const spaceCoffee = Engine.makeItem('盒装挂耳咖啡');
spaceCoffee.x = 0;
spaceCoffee.y = 0;
spaceSafeRun.safe.items.push(spaceCoffee);
for (const [x, y] of [[2, 0], [1, 1], [2, 1], [1, 2], [2, 2]]) {
  const blocker = Engine.makeItem('功绩勋章');
  blocker.x = x;
  blocker.y = y;
  spaceSafeRun.safe.items.push(blocker);
}
const spaceRotate = Engine.rotateItem(spaceSafeRun, 'safe', spaceCoffee.uid);
assert(spaceRotate.ok && spaceCoffee.w === 2 && spaceCoffee.h === 1, '有空间时 1x2 可旋转为 2x1');

// 待整理区物资也可以翻转
const stagingRotateRun = Engine.createRun('standard');
stagingRotateRun.staging = [Engine.makeItem('盒装挂耳咖啡')];
const stagingRotate = Engine.rotateItem(stagingRotateRun, 'staging', stagingRotateRun.staging[0].uid);
assert(stagingRotate.ok && stagingRotateRun.staging[0].w === 2 && stagingRotateRun.staging[0].h === 1, '待整理区可翻转');

// 旋转后的 3x4 大红仍按原始尺寸统计
const rotatedBig = Engine.makeItem('高速磁盘阵列');
rotatedBig.w = 4;
rotatedBig.h = 3;
assert(Engine.countBigRed([rotatedBig]) === 1, '旋转后的 3x4 大红仍计入');

// 房卡：存入、带入、开房、耐久
const keyProfile = Engine.defaultProfile();
keyProfile.stash.bag.push('西楼调控房');
const keyDeposit = Engine.depositKeyCard(keyProfile, '西楼调控房');
assert(keyDeposit.ok && keyProfile.keyPouch.length === 1, '房卡存入钥匙包');
const warehouseCardProfile = Engine.defaultProfile();
warehouseCardProfile.warehouse.push('东楼经理室', '车站售票室');
assert(Engine.availableKeyCards(warehouseCardProfile).length === 2, '仓库房卡可被发现');
assert(Engine.availableKeyCards(warehouseCardProfile, 'longbow').length === 1, '仓库房卡可按地图筛选');
const warehouseDeposit = Engine.depositKeyCard(warehouseCardProfile, '车站售票室');
assert(warehouseDeposit.ok && warehouseCardProfile.keyPouch.some((card) => card.name === '车站售票室'), '仓库房卡可存入钥匙包');
assert(!warehouseCardProfile.warehouse.includes('车站售票室'), '存入后从仓库移除');
const keyRun = Engine.createRun('standard', keyProfile.keyPouch);
keyRun.position = '行政西楼';
const keyState = Engine.ensureLocation(keyRun, '行政西楼');
keyState.keyRooms.find((room) => room.id === 'west-control').opened = false;
const keyOpen = Engine.openKeyRoom(keyProfile, keyRun, '行政西楼', 'west-control');
assert(keyOpen.ok && keyOpen.type === 'loot', '开卡进入钥匙房');
assert(keyProfile.keyPouch[0].durability === 18, '开房扣 2 点耐久');
assert(keyState.keyRooms.find((room) => room.id === 'west-control').opened, '钥匙房标记已开');
assert(keyState.containers.some((container) => container.name.includes('西楼调控房')), '钥匙房容器已生成');
assert(keyState.containers.some((container) => container.keyRoom), '钥匙房容器带 30% 老六标记');
const keyOpenAgain = Engine.openKeyRoom(keyProfile, keyRun, '行政西楼', 'west-control');
assert(!keyOpenAgain.ok, '钥匙房不能重复开');

// 耐久归零销毁
const destroyProfile = Engine.defaultProfile();
destroyProfile.stash.bag.push('西楼医务室');
Engine.depositKeyCard(destroyProfile, '西楼医务室');
const destroyRun = Engine.createRun('standard', destroyProfile.keyPouch);
for (let i = 0; i < 10; i += 1) Engine.consumeKeyCard(destroyRun, destroyProfile, '西楼医务室');
assert(destroyProfile.keyPouch.length === 0 && destroyRun.keys.length === 0, '房卡耐久归零销毁');

// 通道房卡生成两条单向通道
const passageProfile = Engine.defaultProfile();
passageProfile.stash.bag.push('地下通道钥匙');
Engine.depositKeyCard(passageProfile, '地下通道钥匙');
const passageRun = Engine.createRun('standard', passageProfile.keyPouch);
passageRun.position = '地道';
const passageState = Engine.ensureLocation(passageRun, '地道');
passageState.keyRooms[0].opened = false;
const passageOpen = Engine.openKeyRoom(passageProfile, passageRun, '地道', 'underground-passage');
assert(passageOpen.ok && passageRun.passages.length === 2, '地下通道生成两条单向路');
assert(passageRun.passages.every((entry) => entry.from === '地道'), '通道只能从地道出发');

// 时间：每次选择扣 1 分钟
const oneActionRun = Engine.createRun('standard');
const beforeMinutes = oneActionRun.minutes;
Engine.tick(oneActionRun);
assert(oneActionRun.minutes === beforeMinutes - 1, '每次选择扣 1 分钟');

// 12.1 成就
function makeTestRun(overrides) {
  return {
    bag: Engine.createGrid(4, 5),
    safe: Engine.createGrid(3, 3),
    squadKills: 0,
    trapCount: 0,
    detectionFailed: false,
    premiumRat: false,
    badRat: false,
    justiceFailed: false,
    result: { success: false, reason: '测试失败', source: 'combat' },
    ...overrides,
  };
}
const bossProfile = Engine.defaultProfile();
Engine.settleRun(bossProfile, makeTestRun({ result: { success: false, reason: '被赛伊德击杀', source: 'boss' } }));
assert(Boolean(bossProfile.achievements['trap-boss']), '成就：被 BOSS 击杀');
const trapProfile = Engine.defaultProfile();
Engine.settleRun(trapProfile, makeTestRun({ trapCount: 3 }));
assert(Boolean(trapProfile.achievements['trap-three']), '成就：单局三次陷阱');
const detectProfile = Engine.defaultProfile();
Engine.settleRun(detectProfile, makeTestRun({ detectionFailed: true }));
assert(Boolean(detectProfile.achievements['detect-fail']), '成就：探测导致撤离失败');
const premiumProfile = Engine.defaultProfile();
Engine.settleRun(premiumProfile, makeTestRun({ premiumRat: true }));
assert(Boolean(premiumProfile.achievements['premium-rat']), '成就：极品鼠鼠');
const badProfile = Engine.defaultProfile();
Engine.settleRun(badProfile, makeTestRun({ badRat: true }));
assert(Boolean(badProfile.achievements['bad-rat']), '成就：坏鼠鼠');
const justiceProfile = Engine.defaultProfile();
Engine.settleRun(justiceProfile, makeTestRun({ justiceFailed: true }));
assert(Boolean(justiceProfile.achievements['justice-camp']), '成就：正义堵撤失败');
const cardProfile = Engine.defaultProfile();
const cardRun = makeTestRun({ result: { success: true, reason: '', source: 'extract', extractionId: 'east-normal' } });
for (let i = 0; i < 5; i += 1) cardRun.bag.items.push(Engine.makeItem(DATA.CARD_ITEMS[i].name));
Engine.settleRun(cardProfile, cardRun);
assert(Boolean(cardProfile.achievements['card-five']), '成就：带出五张房卡');
const unluckyProfile = Engine.defaultProfile();
unluckyProfile.stats.consecutiveFailures = 2;
Engine.settleRun(unluckyProfile, makeTestRun({}));
assert(Boolean(unluckyProfile.achievements['unlucky-three']), '成就：连续三把失败');
const redProfile = Engine.defaultProfile();
const redRun = makeTestRun({ result: { success: true, reason: '', source: 'extract', extractionId: 'east-normal' } });
redRun.bag.items.push(Engine.makeItem('非洲之心'));
Engine.settleRun(redProfile, redRun);
assert(Boolean(redProfile.achievements['all-red']), '成就：全部红色带出');
const knifeCodeProfile = Engine.defaultProfile();
Engine.settleRun(knifeCodeProfile, makeTestRun({
  knifeCodeKill: true,
  result: { success: true, reason: '', source: 'extract', extractionId: 'east-normal' },
}));
assert(Boolean(knifeCodeProfile.achievements['knife-code-kill']), '成就：跑刀痛杀鼠鼠');
const limitedProfile = Engine.defaultProfile();
const limitedRun = makeTestRun({ result: { success: true, reason: '', source: 'extract', extractionId: 'east-normal' } });
limitedRun.bag.items.push(Engine.makeItem('至纯源石'));
Engine.settleRun(limitedProfile, limitedRun);
assert(Boolean(limitedProfile.achievements['limited-out']), '成就：限定藏品带出');
const ravenProfile = Engine.defaultProfile();
Engine.settleRun(ravenProfile, makeTestRun({
  ravenLimited: true,
  result: { success: true, reason: '', source: 'extract', extractionId: 'east-normal' },
}));
assert(Boolean(ravenProfile.achievements['raven-limited']), '成就：渡鸦限定');

// 撤离固定 3 分钟
const timeRun2 = Engine.createRun('standard');
timeRun2.minutes = 3;
assert(Engine.canSpendExtractionTime(timeRun2), '3 分钟可撤离');
Engine.spendExtractionTime(timeRun2);
assert(timeRun2.minutes === 0, '撤离后 0 分钟');
timeRun2.minutes = 2;
assert(!Engine.canSpendExtractionTime(timeRun2), '2 分钟不可撤离');

// 掉落品质：高爆/低爆抽取都必须命中对应池，且品质为紫/金/红
const validQualities = ['purple', 'gold', 'red'];
function verifyLootPool(poolId, tier) {
  const pool = DATA.POOLS[poolId];
  assert(Boolean(pool), `${poolId} 不存在`);
  if (!pool) return;
  const poolNames = new Set(pool.entries.map((entry) => entry.name));
  for (let i = 0; i < 120; i += 1) {
    const item = Engine.rollItemFromEntries(pool.entries, tier);
    assert(Boolean(item), `${poolId}/${tier} 掉落为空`);
    if (!item) continue;
    assert(poolNames.has(item.name), `${poolId}/${tier} 掉出池外物资 ${item.name}`);
    assert(validQualities.includes(item.quality), `${poolId}/${tier} 品质异常 ${item.quality}`);
  }
}
verifyLootPool('pool_big_safe', 'high');
verifyLootPool('pool_tool_box', 'low');

// 工艺藏品红件池中，stub 先命中红色品质再通过 heartChance 命中非洲之心
const craftRedEntries = DATA.POOLS.pool_big_safe.entries.filter((entry) => entry.quality === 'red');
assert(craftRedEntries.length > 0, '工艺藏品红件池为空');
assert(
  craftRedEntries.every((entry) => DATA.ITEM_BY_NAME[entry.name].category === '工艺藏品'),
  '工艺藏品红件池混入其他类别'
);
const heartRoll = withRandom(0, () =>
  Engine.rollItemFromEntries(craftRedEntries, 'high')
);
assert(heartRoll && heartRoll.name === '非洲之心', `非洲之心 stub 命中 ${heartRoll && heartRoll.name}`);

// BOSS 配置与单局唯一生成
assert(RULES.boss.knife.killChance === 0.3, '跑刀 BOSS 30%');
assert(RULES.boss.standard.killChance === 0.8, '常规 BOSS 80%');
assert(RULES.boss.assault.killChance === 1, '猛攻 BOSS 100%');
assert(RULES.extractionCamp.chance === 0.4, '堵撤离点 40%');
assert(Engine.createRun('standard').extractClear === null, '新对局撤离点未被清障');
const bossRun = Engine.createRun('standard');
bossRun.position = '行政西楼';
const bossState = withRandom(0, () => Engine.ensureLocation(bossRun, '行政西楼'));
assert(bossState.boss === true, '行政西楼应生成 BOSS');
assert(bossRun.bossSpawned === true, 'BOSS 生成后应标记 bossSpawned');
const bossResult = withRandom(0.1, () => Engine.resolveBoss(bossRun, '行政西楼'));
assert(Boolean(bossResult) && bossResult.killed && !bossRun.over, 'BOSS 击杀成功');
assert(bossRun.bossKilled === true, 'BOSS 击杀后应标记 bossKilled');
assert(bossState.boss === false, 'BOSS 已移除');
assert(bossState.containers.some((container) => container.name === '赛伊德物资'), 'BOSS 战利品已生成');
const eastBossState = withRandom(0, () => Engine.ensureLocation(bossRun, '行政东楼'));
assert(eastBossState.boss === false, '同一局行政东楼不应再次生成 BOSS');
assert(bossRun.bossSpawned === true && bossRun.bossKilled === true, 'BOSS 单局标记异常');

/* ---------- 0.7 仓库 / 背包 / 活动 / 老虎机 ---------- */
console.log('0.7 功能');
const warehouseProfile = Engine.defaultProfile();
warehouseProfile.stash.bag = ['红鲤王'];
warehouseProfile.warehouse = ['非洲之心', '至纯源石'];
const deposited = Engine.depositStashToWarehouse(warehouseProfile);
assert(deposited.length === 1 && warehouseProfile.warehouse.length === 3, '仓库一键放入');
assert(Engine.warehouseToCollection(warehouseProfile, '至纯源石').ok, '仓库限定藏品可入收藏室');
assert(!Engine.warehouseToCollection(warehouseProfile, '至纯源石').ok, '收藏室重复藏品应拒绝');
assert(Engine.sellWarehouseItem(warehouseProfile, '红鲤王').ok, '仓库物资可卖出');

const bagRun = Engine.createRun('standard');
const enemyBag = Engine.makeEnemyBackpack('assault');
assert(enemyBag.width === 5 && enemyBag.height === 6, '猛攻敌方背包 5×6');
assert(enemyBag.items.length > 0, '敌方背包有战利品');
const enemyLoot = Engine.makeEnemyContainer('standard');
assert(!enemyLoot.opened && enemyLoot.items.length === 0, '敌方战利品容器需要开启');
const lootRun = Engine.createRun('standard');
const lootState = Engine.ensureLocation(lootRun, lootRun.position);
lootState.containers.push(enemyLoot);
Engine.openContainer(lootRun, lootState, enemyLoot.key);
assert(enemyLoot.items.length > 0, '敌方战利品容器开启后有物资');
assert(
  enemyLoot.items.filter((item) => item.quality === 'red' && item.w * item.h >= 6).length <= 1,
  '单个普通容器最多一个大红'
);
const capRun = Engine.createRun('standard');
const capState = Engine.ensureLocation(capRun, capRun.position);
const capBox = Engine.makeContainerInstance('big_safe');
capState.containers.push(capBox);
Engine.openContainer(capRun, capState, capBox.key);
assert(
  capBox.items.filter((item) => item.quality === 'red' && item.w * item.h >= 6).length <= 1,
  '普通容器大红数量受限'
);
assert(Engine.createRun('standard').activityEvent.type, '开局有随机活动事件');
let pointEventRun = null;
for (let i = 0; i < 30; i += 1) {
  const candidate = Engine.createRun('standard');
  if (candidate.activityEvent.points && candidate.activityEvent.points.length) {
    pointEventRun = candidate;
    break;
  }
}
assert(
  pointEventRun && pointEventRun.log.some((entry) => entry.text.includes('刷新点位')),
  '活动事件日志包含刷新点位'
);

const festivalRun = Engine.createRun('standard');
festivalRun.activityEvent = { type: 'festival', subtype: 'christmas', points: [], used: [] };
const festivalExtra = withRandom(0, () => Engine.eventExtraItems(festivalRun, { containerId: 'lab_coat' }));
assert(festivalExtra.some((item) => item.name === '阿萨拉极品平安果'), '平安夜实验服额外掉落');

const airdrop = Engine.makeAirdropContainer();
assert(airdrop.name === '空投物资' && !airdrop.opened, '空投容器已定义');
const wallRun = Engine.createRun('standard');
wallRun.task = { type: 'wall', name: '破壁', accepted: true, step: 2, done: false };
Engine.ensureLocation(wallRun, '金库保险点');
Engine.unlockTaskBox(wallRun, '金库保险点');
const wallState = Engine.ensureLocation(wallRun, '金库保险点');
const wallBox = wallState.containers.find((container) => container.taskOnly);
Engine.openContainer(wallRun, wallState, wallBox.key);
assert(wallBox.items.length === 15, `破壁小保险箱应固定 15 件，实际 ${wallBox.items.length}`);
assert(
  wallBox.items.filter((item) => item.quality === 'red' && item.w * item.h >= 6).length <= 3,
  '小保险箱最多三个大红'
);

const goldRun = Engine.createRun('standard');const goldState = Engine.ensureLocation(goldRun, goldRun.position);
goldState.containers.push(Engine.makeContainerInstance('gold_pile', { taskTable: true, taskOnly: true }));
const goldBox = goldState.containers[goldState.containers.length - 1];
Engine.openContainer(goldRun, goldState, goldBox.key);
assert(goldBox.items.length > 0, '金币堆可以搜刮出物资');
assert(goldBox.items.every((item) => item.w * item.h < 6), '金币堆不会刷 6 格以上物资');assert(Engine.ravenLevelOf(Engine.makeItem('非洲之心')) === 5, '渡鸦红小件等级');
assert(Engine.ravenLevelOf(Engine.makeItem('主战坦克模型')) === 6, '渡鸦红大件等级');

const slotProfile = Engine.defaultProfile();
slotProfile.cash = 2000000;
const slotResult = withRandom(0, () => Engine.spinSlot(slotProfile));
assert(slotResult.ok && slotResult.win, '老虎机三格同图中奖');
assert(slotResult.prize && slotProfile.warehouse.includes(slotResult.prize.name), '老虎机奖品进入仓库');
assert(slotProfile.stats.slotWins === 1 && slotProfile.stats.slotPlays === 0, '中奖后次数清零');

/* ---------- 长弓溪谷 / 鱼类 ---------- */
Engine.createRun('standard', [], 'longbow');
assert(Engine.RULES.mapName === '长弓溪谷', '长弓地图生效');
assert(Engine.DATA.LOCATIONS.length === 43, '长弓 43 个点位');
const longbowRun = Engine.createRun('standard', [], 'longbow');
assert(longbowRun.mapId === 'longbow' && longbowRun.minutes === 30, '长弓 30 分钟');
assert(longbowRun.squads.length === 9, '长弓 10 队（玩家+9 队）');
longbowRun.position = '标杆任务点';
assert(Engine.taskActionFor(longbowRun, '标杆任务点')?.id === 'accept', '铁穹行动可接取');
Engine.applyTaskStep(longbowRun, '标杆任务点');
assert(Engine.taskActionFor(longbowRun, '标杆任务点')?.id === 'hold', '铁穹行动可驻守');
Engine.applyTaskStep(longbowRun, '标杆任务点');
longbowRun.position = '储藏站';
assert(Engine.taskActionFor(longbowRun, '储藏站')?.id === 'place', '铁穹行动可放置炮弹');
Engine.applyTaskStep(longbowRun, '储藏站');
assert(longbowRun.task.done, '铁穹行动完成');
assert(Engine.ensureLocation(longbowRun, '储藏站内部').containers.length === 3, '储藏站内部奖励容器');
longbowRun.position = '超星车站';
assert(Engine.gateActionFor(longbowRun, '超星车站')?.id === 'train', '超星车站可拉闸');
Engine.pullGate(longbowRun, 'train');
assert(
  Engine.ensureLocation(longbowRun, '超星车站').containers.some((container) => container.containerId === 'big_safe'),
  '超星车站拉闸后出现免费大保险'
);
assert(Engine.extractionStatus(longbowRun, Engine.RULES.extraction.find((point) => point.id === 'lb-train')).allowed, '火车拉闸撤离点解锁');
const activityPointRun = Engine.createRun('standard', [], 'longbow');
for (const point of activityPointRun.activityEvent.points) {
  assert(Engine.DATA.LOCATION_BY_ID[point]?.kind === 'regular', '活动事件只刷常规点位');
}
assert(Engine.canFishAt(longbowRun, '加尔比旧址'), '长弓钓鱼点');
assert(Engine.fishingRods(Engine.defaultProfile()).length === 4, '四根鱼竿');
assert(Boolean(Engine.rollCatchFish(longbowRun, 'beginner')), '钓鱼可产出鱼');
const fishProfile = Engine.defaultProfile();
fishProfile.fishCoins = 50000000;
assert(Engine.buyRod(fishProfile, 'lure').ok && fishProfile.rods.includes('lure'), '购买路亚竿');
const fishRun = Engine.createRun('standard', [], 'longbow');
const beforeFishMinutes = fishRun.minutes;
assert(Engine.spendFishingTime(fishRun, 0.5), '钓鱼时间扣除成功');
assert(fishRun.minutes === beforeFishMinutes - 0.5, '钓鱼扣除 0.5 分钟');
fishRun.bag.items.push(Engine.makeItem('青鱼'));
assert(Engine.sellFishFromBag(fishProfile, fishRun, '青鱼').ok, '卖鱼获得鱼币');
assert(Engine.exchangeOutItem(fishProfile, '阿萨拉口风琴').ok, '鱼币兑换绝版藏品');
assert(fishProfile.warehouse.includes('阿萨拉口风琴'), '兑换物进入仓库');
const achievementProfile = Engine.defaultProfile();
achievementProfile.stats.maxFishCoins = 300000;
achievementProfile.rods = ['beginner', 'lure', 'float', 'carbon'];
achievementProfile.collection = DATA.FISH_ITEMS.map((item) => item.name);
achievementProfile.warehouse.push('黄金鸟窝');
const achievementUnlocks = Engine.checkAchievements(achievementProfile, {
  profile: achievementProfile,
  success: true,
  brought: DATA.FISH_ITEMS.slice(0, 5).map((item) => Engine.makeItem(item.name)),
  result: {},
  totalValue: 0,
  run: { squadKills: 0 },
});
for (const id of ['cyber-cat', 'fish-seller', 'rod-collector', 'fishing-bum', 'jeremy-wade', 'king-of-kings']) {
  assert(achievementUnlocks.some((achievement) => achievement.id === id), `新成就 ${id}`);
}
const regionRun = withRandom(0, () => {
  const run = Engine.createRun('standard', [], 'longbow');
  const state = Engine.ensureLocation(run, '钻石皇后酒店');
  return state;
});
assert(
  regionRun.outdoorExtras.some((item) => item.name === '鱼月徽权杖首')
    && regionRun.outdoorExtras.some((item) => item.name === '阿尤尔咖啡机'),
  '长弓露天额外刷新地区限定藏品'
);
assert(
  !DATA.POOLS.pool_tool_box.entries.some((entry) => entry.name === '鱼月徽权杖首'),
  '地区限定藏品不进入容器池'
);
const regionProfile = Engine.defaultProfile();
regionProfile.collection.push('鱼月徽权杖首', '阿尤尔咖啡机');
const regionUnlocks = Engine.checkAchievements(regionProfile, {
  profile: regionProfile,
  success: false,
  brought: [],
  result: {},
  totalValue: 0,
  run: { squadKills: 0 },
});
assert(regionUnlocks.some((achievement) => achievement.id === 'valley-master'), '成就：溪谷圣手');
const regionCollectProfile = Engine.defaultProfile();
regionCollectProfile.stash.bag.push('鱼月徽权杖首', '阿尤尔咖啡机');
const regionCollect = Engine.moveToCollection(regionCollectProfile, ['鱼月徽权杖首', '阿尤尔咖啡机']);
assert(regionCollect.moved.length === 2, '地区限定藏品可放入收藏室');
assert(regionCollect.unlocked.some((achievement) => achievement.id === 'valley-master'), '收集两件解锁溪谷圣手');
const lbKeyProfile = Engine.defaultProfile();
const lbKeyRun = withRandom(0, () => {
  const run = Engine.createRun('standard', [], 'longbow');
  Engine.ensureLocation(run, '雷达站');
  return run;
});
assert(lbKeyRun.locations['雷达站'].keyRooms.length === 6, '长弓雷达站钥匙房数量');
assert(Engine.keyPouchCards({ keyPouch: [{ name: '东楼经理室', durability: 20 }, { name: '雷达站会议室', durability: 20 }] }, 'longbow').every((card) => card.map === 'longbow'), '钥匙包按地图过滤');
lbKeyRun.keys = [Engine.makeKeyCard('雷达站会议室')];
const lbKeyOpen = withRandom(0, () => Engine.openKeyRoom(lbKeyProfile, lbKeyRun, '雷达站', 'lb-radar-meeting'));
assert(lbKeyOpen.ok, '打开长弓钥匙房');
assert(
  lbKeyRun.locations['雷达站'].containers.some((container) => container.containerId === 'keyroom_outdoor' && container.items.length === 4),
  '钥匙房露天物资按房间配置刷新'
);
const lbKeyRunNoOutdoor = withRandom(0.99, () => {
  const run = Engine.createRun('standard', [], 'longbow');
  Engine.ensureLocation(run, '雷达站');
  run.keys = [Engine.makeKeyCard('雷达站资料室')];
  Engine.openKeyRoom(Engine.defaultProfile(), run, '雷达站', 'lb-lab-archive');
  return run;
});
assert(
  !lbKeyRunNoOutdoor.locations['雷达站'].containers.some((container) => container.containerId === 'keyroom_outdoor'),
  '钥匙房露天物资有概率为空'
);
const discardRun = Engine.createRun('standard', [], 'dam');
discardRun.staging = ['名贵机械表', '纯金打火机', '爽身粉'].map((name) => Engine.makeItem(name));
const discardedPurple = Engine.discardStagingByQuality(discardRun, 'purple');
assert(discardedPurple.ok && discardedPurple.count === 1, '批量丢弃紫色物资');
assert(discardRun.staging.length === 2 && !discardRun.staging.some((item) => item.quality === 'purple'), '紫色物资从待整理区消失');
const discardedGold = Engine.discardStagingByQuality(discardRun, 'gold');
assert(discardedGold.ok && discardedGold.count === 1, '批量丢弃金色物资');
assert(discardRun.staging.length === 1 && discardRun.staging[0].quality === 'red', '保留红色物资');
Engine.createRun('standard', [], 'dam');
assert(Engine.DATA.LOCATIONS.length === 27 && Engine.RULES.mapName === '零号大坝', '切回大坝');

/* ---------- 真实成就展示 ---------- */
console.log('本次随机覆盖到的成就:', [...achievementsSeen].join(', ') || '无');

if (failures) {
  console.error(`\n失败 ${failures} 项`);
  process.exit(1);
}
console.log('\n全部通过');
