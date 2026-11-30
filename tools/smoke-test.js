'use strict';

/* 引擎冒烟测试：随机跑大量对局，检查格子、血量、结算与成就。 */

const path = require('path');
const Engine = require(path.join(__dirname, '..', 'js', 'engine.js'));
const DATA = Engine.DATA;
const RULES = Engine.RULES;

let failures = 0;
function assert(condition, message) {
  if (!condition) {
    failures += 1;
    console.error('  ✗', message);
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
assert(DATA.ITEMS.length === 53, `物资数量 ${DATA.ITEMS.length}`);
assert(DATA.LOCATIONS.length === 27, `点位数量 ${DATA.LOCATIONS.length}`);
for (const loc of DATA.LOCATIONS) {
  for (const target of loc.adj) {
    assert(Boolean(DATA.LOCATION_BY_ID[target]), `${loc.name} 相邻点缺失 ${target}`);
  }
  for (const container of loc.containers) {
    assert(Boolean(DATA.CONTAINERS[container.id]), `${loc.name} 容器缺失 ${container.id}`);
  }
}
for (const pool of Object.values(DATA.POOLS)) {
  for (const entry of pool.entries) {
    assert(Boolean(DATA.ITEM_BY_NAME[entry.name]), `${pool.id} 物资缺失 ${entry.name}`);
  }
}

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
profile.stash.bag = ['非洲之心', '非洲之心', '古董'];
profile.stash.safe = [];
const moved = Engine.moveToCollection(profile, ['非洲之心']);
assert(moved.moved.length === 1, '收藏应只放入一件');
const remaining = profile.stash.bag.filter((name) => name === '非洲之心').length;
assert(remaining === 1, `重复红物资应保留一件，实际 ${remaining}`);

profile.stash.bag = ['金条', '金条'];
profile.stash.safe = ['坦克模型'];
const sale = Engine.sellAll(profile);
assert(sale.count === 3, `卖出数量 ${sale.count}`);
assert(sale.total > 0, '卖出金额异常');
assert(profile.stash.bag.length === 0 && profile.stash.safe.length === 0, '卖出后仓库未清空');

/* ---------- 破产三态 ---------- */
console.log('破产补偿');
profile.cash = 0;
profile.stash.bag = ['金条'];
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
lucky.stash.bag = ['非洲之心', '坦克模型'];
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
fakeRun.bag.items = [Engine.makeItem('非洲之心'), Engine.makeItem('坦克模型')];
fakeRun.safe.items = [Engine.makeItem('金条')];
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

// 获胜伤害上限必须小于当前血+甲
const capRun = Engine.createRun('standard');
capRun.health = 10;
capRun.armor = 0;
const [capFlesh, capArmor] = Engine.rollCappedDamage(capRun, [[50, 50], [50, 50]]);
assert(capFlesh + capArmor < 10, `获胜伤害上限 ${capFlesh}+${capArmor}`);

// 保险箱 3x3 边界
const safeGrid = Engine.createGrid(3, 3);
assert(!Engine.addItemToGrid(safeGrid, '滑膛枪展品').ok, '1x4 不能放入保险箱');
assert(!Engine.addItemToGrid(safeGrid, '动力电池组').ok, '3x4 不能放入保险箱');
assert(Engine.addItemToGrid(safeGrid, '坦克模型').ok, '3x3 可以放入保险箱');

// 搜刮点里已开容器还有物资时，仍然可以再次搜刮
assert(
  Engine.hasLoot({ outdoor: null, containers: [{ opened: true, items: [{ name: '金条' }] }] }),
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
exRun.bag.items = [{ name: '金条' }, { name: '金条' }, { name: '金条' }, { name: '金条' }];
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

// 时间：25 分钟，每 2 次选择 -1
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
failRun.safe.items = [Engine.makeItem('坦克模型')];
Engine.settleRun(failProfile, failRun);
assert(failProfile.stash.bag.length === 0, '失败时背包物资丢失');
assert(failProfile.stash.safe.length === 1, '失败时保险箱物资带出');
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
const tank = Engine.makeItem('坦克模型');
assert(Engine.placeItemAuto(invRun.bag, tank), '3x3 放入背包');
assert(Engine.placeItemAuto(invRun.safe, Engine.makeItem('金条')), '金条放入保险箱');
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
const first = Engine.makeItem('金条');
const second = Engine.makeItem('纯金打火机');
first.x = 0; first.y = 0;
second.x = 1; second.y = 0;
swapRun.bag.items.push(first, second);
const sameGrid = Engine.moveWithinGrid(swapRun, 'bag', first.uid, 1, 0);
assert(sameGrid.ok && first.x === 1 && second.x === 0, '同容器互换位置');

// 待整理区 -> 背包
const stagingRun = Engine.createRun('standard');
stagingRun.bag.items = [];
stagingRun.staging = [Engine.makeItem('金条')];
const stagingMove = Engine.moveInventoryItem(stagingRun, 'staging', 'bag', stagingRun.staging[0].uid, 0, 0);
assert(stagingMove.ok && stagingRun.bag.items.length === 1 && stagingRun.staging.length === 0, '待整理区放入背包');

// 背包 -> 待整理区，再拖回来
const toStagingRun = Engine.createRun('standard');
toStagingRun.bag.items = [];
toStagingRun.staging = [];
const toStagingItem = Engine.makeItem('金条');
Engine.placeItemAuto(toStagingRun.bag, toStagingItem);
const toStaging = Engine.moveInventoryItem(toStagingRun, 'bag', 'staging', toStagingItem.uid);
assert(toStaging.ok && toStagingRun.bag.items.length === 0 && toStagingRun.staging.length === 1, '背包物资移入待整理区');
const backFromStaging = Engine.moveInventoryItem(toStagingRun, 'staging', 'bag', toStagingItem.uid);
assert(backFromStaging.ok && toStagingRun.bag.items.length === 1 && toStagingRun.staging.length === 0, '待整理区物资拖回背包');

// 旋转：2x1 挂耳咖啡应能放进 1x2 空隙
const rotateSafeRun = Engine.createRun('standard');
rotateSafeRun.bag.items = [];
rotateSafeRun.safe.items = [];
for (let y = 0; y < 3; y += 1) {
  for (let x = 0; x < 3; x += 1) {
    if (x === 0 && (y === 0 || y === 1)) continue;
    const blocker = Engine.makeItem('勋章');
    blocker.x = x;
    blocker.y = y;
    rotateSafeRun.safe.items.push(blocker);
  }
}
const coffee = Engine.makeItem('盒装挂耳咖啡');
assert(coffee.w === 2 && coffee.h === 1, '挂耳咖啡原始为 2x1');
Engine.placeItemAuto(rotateSafeRun.bag, coffee);
const rotatePlace = Engine.moveInventoryItem(rotateSafeRun, 'bag', 'safe', coffee.uid);
assert(rotatePlace.ok, `2x1 应能旋转放入 1x2 空隙: ${rotatePlace.message}`);
assert(coffee.w === 1 && coffee.h === 2, '放入后自动旋转为 1x2');

// 满保险箱：2x1 不能旋转成 1x2
const fullSafeRun = Engine.createRun('standard');
fullSafeRun.bag.items = [];
fullSafeRun.safe.items = [];
const fullCoffee = Engine.makeItem('盒装挂耳咖啡');
fullCoffee.x = 0;
fullCoffee.y = 0;
fullSafeRun.safe.items.push(fullCoffee);
for (let y = 0; y < 3; y += 1) {
  for (let x = 0; x < 3; x += 1) {
    if ((x === 0 || x === 1) && y === 0) continue;
    const blocker = Engine.makeItem('勋章');
    blocker.x = x;
    blocker.y = y;
    fullSafeRun.safe.items.push(blocker);
  }
}
const fullRotate = Engine.rotateItem(fullSafeRun, 'safe', fullCoffee.uid);
assert(!fullRotate.ok, '满保险箱里 2x1 不能旋转');
assert(fullCoffee.w === 2 && fullCoffee.h === 1, '旋转失败后尺寸回滚');

// 有空位时允许旋转
const spaceSafeRun = Engine.createRun('standard');
spaceSafeRun.bag.items = [];
spaceSafeRun.safe.items = [];
const spaceCoffee = Engine.makeItem('盒装挂耳咖啡');
spaceCoffee.x = 0;
spaceCoffee.y = 0;
spaceSafeRun.safe.items.push(spaceCoffee);
for (const [x, y] of [[2, 0], [1, 1], [2, 1], [1, 2], [2, 2]]) {
  const blocker = Engine.makeItem('勋章');
  blocker.x = x;
  blocker.y = y;
  spaceSafeRun.safe.items.push(blocker);
}
const spaceRotate = Engine.rotateItem(spaceSafeRun, 'safe', spaceCoffee.uid);
assert(spaceRotate.ok && spaceCoffee.w === 1 && spaceCoffee.h === 2, '有空间时 2x1 可旋转为 1x2');

// 待整理区物资也可以翻转
const stagingRotateRun = Engine.createRun('standard');
stagingRotateRun.staging = [Engine.makeItem('盒装挂耳咖啡')];
const stagingRotate = Engine.rotateItem(stagingRotateRun, 'staging', stagingRotateRun.staging[0].uid);
assert(stagingRotate.ok && stagingRotateRun.staging[0].w === 1 && stagingRotateRun.staging[0].h === 2, '待整理区可翻转');

// 旋转后的 3x4 大红仍按原始尺寸统计
const rotatedBig = Engine.makeItem('高速磁盘阵列');
rotatedBig.w = 4;
rotatedBig.h = 3;
assert(Engine.countBigRed([rotatedBig]) === 1, '旋转后的 3x4 大红仍计入');

// 撤离固定 3 分钟
const timeRun2 = Engine.createRun('standard');
timeRun2.minutes = 3;
assert(Engine.canSpendExtractionTime(timeRun2), '3 分钟可撤离');
Engine.spendExtractionTime(timeRun2);
assert(timeRun2.minutes === 0, '撤离后 0 分钟');
timeRun2.minutes = 2;
assert(!Engine.canSpendExtractionTime(timeRun2), '2 分钟不可撤离');

// BOSS 配置与击杀
assert(RULES.boss.knife.killChance === 0.3, '跑刀 BOSS 30%');
assert(RULES.boss.standard.killChance === 0.8, '常规 BOSS 80%');
assert(RULES.boss.assault.killChance === 1, '猛攻 BOSS 100%');
assert(RULES.extractionCamp.chance === 0.4, '堵撤离点 40%');
assert(Engine.createRun('standard').extractClear === null, '新对局撤离点未被清障');
const bossRun = Engine.createRun('standard');
bossRun.position = '行政西楼';
const bossState = Engine.ensureLocation(bossRun, '行政西楼');
bossState.boss = true;
const originalRandom = Math.random;
Math.random = () => 0.1;
const bossResult = Engine.resolveBoss(bossRun, '行政西楼');
Math.random = originalRandom;
assert(bossResult.killed && !bossRun.over, 'BOSS 击杀成功');
assert(bossState.boss === false, 'BOSS 已移除');
assert(bossState.containers.some((container) => container.name === '赛伊德物资'), 'BOSS 战利品已生成');

/* ---------- 真实成就展示 ---------- */
console.log('本次随机覆盖到的成就:', [...achievementsSeen].join(', ') || '无');

if (failures) {
  console.error(`\n失败 ${failures} 项`);
  process.exit(1);
}
console.log('\n全部通过');
