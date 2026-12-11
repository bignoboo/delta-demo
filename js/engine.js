/* 零号大坝 · 对局引擎
 * 不碰 DOM，所有随机与结算都在这里，方便单测与调数值。
 */
'use strict';

const DATA = typeof DS_DATA !== 'undefined' ? DS_DATA : require('./data.js');
const RULES = typeof DS_RULES !== 'undefined' ? DS_RULES : require('./rules.js');

const ITEM_BY_NAME = DATA.ITEM_BY_NAME;
const RED_ITEMS = DATA.RED_ITEMS;
const GOLD_ITEMS = DATA.GOLD_ITEMS;
const BLUE_ITEMS = DATA.BLUE_ITEMS || DATA.ITEMS.filter((item) => item.quality === 'blue');
const CARD_ITEMS = DATA.CARD_ITEMS || DATA.ITEMS.filter((item) => item.category === '房卡');
const COLLECTIBLE_RED = RED_ITEMS.filter((item) =>
  item.category !== '房卡' && item.category !== '限定藏品' && item.category !== '绝版藏品' && item.category !== '鱼类'
  && item.subCat !== '地区限定藏品'
);
const LIMITED_ITEMS = DATA.LIMITED_ITEMS || [];
const FISH_ITEMS = DATA.FISH_ITEMS || DATA.ITEMS.filter((item) => item.category === '鱼类');
const OUT_OF_PRINT_ITEMS = DATA.OUT_OF_PRINT_ITEMS || DATA.ITEMS.filter((item) => item.category === '绝版藏品');
const REGION_LIMITED_ITEMS = DATA.REGION_LIMITED_ITEMS || DATA.ITEMS.filter((item) => item.subCat === '地区限定藏品');
const MAPS = typeof DS_MAPS !== 'undefined' ? DS_MAPS : (typeof require === 'function' ? (() => { try { return require('./maps.js'); } catch (error) { return {}; } })() : {});
const DAM_MAP_STATE = {
  locations: DATA.LOCATIONS,
  byId: DATA.LOCATION_BY_ID,
  landing: RULES.landing,
  landingGroups: RULES.landingGroups || null,
  extraction: RULES.extraction,
  boss: RULES.boss,
  task: RULES.task,
  freeSpawn: RULES.freeSpawn,
  coreArea: RULES.coreArea,
  keyRooms: RULES.keyRooms,
  minutes: RULES.time.minutes,
  fishing: RULES.fishing || null,
  mapName: '零号大坝',
  specialOutdoor: RULES.specialOutdoor || null,
};
let activeMapId = 'dam';

function activateMap(mapId) {
  const id = MAPS[mapId] ? mapId : 'dam';
  activeMapId = id;
  if (id === 'dam') {
    DATA.LOCATIONS = DAM_MAP_STATE.locations;
    DATA.LOCATION_BY_ID = DAM_MAP_STATE.byId;
    RULES.landing = DAM_MAP_STATE.landing;
    RULES.landingGroups = DAM_MAP_STATE.landingGroups;
    RULES.extraction = DAM_MAP_STATE.extraction;
    RULES.boss = DAM_MAP_STATE.boss;
    RULES.task = DAM_MAP_STATE.task;
    RULES.freeSpawn = DAM_MAP_STATE.freeSpawn;
    RULES.coreArea = DAM_MAP_STATE.coreArea;
    RULES.keyRooms = DAM_MAP_STATE.keyRooms;
    RULES.time.minutes = DAM_MAP_STATE.minutes;
    RULES.fishing = DAM_MAP_STATE.fishing;
    RULES.specialOutdoor = DAM_MAP_STATE.specialOutdoor;
    RULES.mapId = 'dam';
    RULES.mapName = DAM_MAP_STATE.mapName;
    return;
  }
  const map = MAPS[id];
  DATA.LOCATIONS = map.locations;
  DATA.LOCATION_BY_ID = Object.fromEntries(map.locations.map((location) => [location.id, location]));
  RULES.landing = map.landing;
  RULES.landingGroups = map.landingGroups;
  RULES.extraction = map.extractions;
  RULES.boss = map.boss;
  RULES.task = map.task;
  RULES.freeSpawn = map.freeSpawn;
  RULES.coreArea = map.coreArea;
  RULES.keyRooms = map.keyRooms;
  RULES.time.minutes = map.timeMinutes;
  RULES.fishing = map.fishing || null;
  RULES.specialOutdoor = map.specialOutdoor || null;
  RULES.mapId = id;
  RULES.mapName = map.name;
}

activateMap('dam');

const SAVE_KEY = 'delta-sim-save-v3';

let uidSeq = 0;
function uid(prefix) {
  uidSeq += 1;
  return `${prefix}_${uidSeq.toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

/* ------------------------------------------------------------------ */
/* 随机                                                                */
/* ------------------------------------------------------------------ */

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(list) {
  if (!list || !list.length) return null;
  return list[Math.floor(Math.random() * list.length)];
}

function shuffle(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function weightedPick(entries, weightKey = 'weight') {
  const total = entries.reduce((sum, entry) => sum + (entry[weightKey] || 0), 0);
  let roll = Math.random() * total;
  for (const entry of entries) {
    roll -= entry[weightKey] || 0;
    if (roll <= 0) return entry;
  }
  return entries[entries.length - 1];
}

function chance(probability) {
  return Math.random() < probability;
}

function rollRange(range) {
  return randomInt(range[0], range[1]);
}

/* ------------------------------------------------------------------ */
/* 格子                                                                */
/* ------------------------------------------------------------------ */

function createGrid(w, h) {
  return { w, h, items: [] };
}

function gridCells(grid) {
  return grid.w * grid.h;
}

function gridUsed(grid) {
  return grid.items.reduce((sum, item) => sum + item.w * item.h, 0);
}

function gridValue(grid) {
  return grid.items.reduce((sum, item) => sum + (ITEM_BY_NAME[item.name]?.value || 0), 0);
}

function overlaps(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function findSpot(grid, w, h) {
  if (w > grid.w || h > grid.h) return null;
  for (let y = 0; y <= grid.h - h; y += 1) {
    for (let x = 0; x <= grid.w - w; x += 1) {
      const candidate = { x, y, w, h };
      if (!grid.items.some((item) => overlaps(candidate, item))) return { x, y };
    }
  }
  return null;
}

function orientationCandidates(item) {
  const list = [{ w: item.w, h: item.h, rotated: false }];
  if (item.w !== item.h) list.push({ w: item.h, h: item.w, rotated: true });
  return list;
}

function canPlaceOriented(grid, item, orientation, x, y) {
  return canPlaceAt(grid, { ...item, w: orientation.w, h: orientation.h }, x, y, item.uid);
}

function applyOrientation(item, orientation, x, y) {
  item.w = orientation.w;
  item.h = orientation.h;
  item.x = x;
  item.y = y;
}

function placeOriented(grid, item, orientation, x, y) {
  if (!canPlaceOriented(grid, item, orientation, x, y)) return false;
  applyOrientation(item, orientation, x, y);
  grid.items.push(item);
  return true;
}

function makeItem(name) {
  const def = ITEM_BY_NAME[name];
  if (!def) throw new Error(`未知物资: ${name}`);
  return {
    uid: uid('it'),
    name: def.name,
    w: def.w,
    h: def.h,
    quality: def.quality,
    value: def.value,
    fishValue: def.fishValue || 0,
      category: def.category || def.subCat || '',
      image: def.image || '',
  };
}

function addItemToGrid(grid, name) {
  const item = makeItem(name);
  if (!placeItemAuto(grid, item)) return { ok: false, reason: '格子不足', item };
  return { ok: true, item };
}

function gridFullFor(grid, name) {
  const def = ITEM_BY_NAME[name];
  if (!def) return true;
  const orientations = def.w === def.h
    ? [[def.w, def.h]]
    : [[def.w, def.h], [def.h, def.w]];
  return !orientations.some(([w, h]) => findSpot(grid, w, h));
}

/* ------------------------------------------------------------------ */
/* 理包 / 拖动                                                         */
/* ------------------------------------------------------------------ */

function cloneGrid(grid) {
  return { w: grid.w, h: grid.h, items: grid.items.map((item) => ({ ...item })) };
}

function canPlaceAt(grid, item, x, y, ignoreUid) {
  if (x < 0 || y < 0 || x + item.w > grid.w || y + item.h > grid.h) return false;
  const candidate = { x, y, w: item.w, h: item.h };
  return !grid.items.some(
    (other) => other.uid !== (ignoreUid || item.uid) && overlaps(candidate, other)
  );
}

function removeItemFromGrid(grid, itemUid) {
  const index = grid.items.findIndex((item) => item.uid === itemUid);
  if (index < 0) return null;
  return grid.items.splice(index, 1)[0];
}

function placeItemAt(grid, item, x, y) {
  if (!canPlaceAt(grid, item, x, y, item.uid)) return false;
  item.x = x;
  item.y = y;
  grid.items.push(item);
  return true;
}

function placeItemAuto(grid, item) {
  for (const orientation of orientationCandidates(item)) {
    const spot = findSpot(grid, orientation.w, orientation.h);
    if (spot && placeOriented(grid, item, orientation, spot.x, spot.y)) return true;
  }
  return false;
}

function tryPlaceItem(grid, item, x, y) {
  if (Number.isFinite(x) && Number.isFinite(y)) {
    for (const orientation of orientationCandidates(item)) {
      const targetX = Math.max(0, Math.min(grid.w - orientation.w, Math.round(x)));
      const targetY = Math.max(0, Math.min(grid.h - orientation.h, Math.round(y)));
      if (placeOriented(grid, item, orientation, targetX, targetY)) return true;
    }
  }
  return placeItemAuto(grid, item);
}

function moveInventoryItem(run, source, target, itemUid, x, y) {
  if (!run) return { ok: false, message: '对局不存在' };
  if (source === target) {
    if (source === 'staging') return { ok: false, message: '已经在待整理区' };
    return moveWithinGrid(run, source, itemUid, x, y);
  }
  if (!['bag', 'safe', 'staging'].includes(source) || !['bag', 'safe', 'staging'].includes(target)) {
    return { ok: false, message: '不支持的移动目标' };
  }

  if (target === 'staging') {
    const sourceGrid = source === 'bag' ? run.bag : run.safe;
    const item = sourceGrid.items.find((entry) => entry.uid === itemUid);
    if (!item) return { ok: false, message: '找不到这件物资' };
    removeItemFromGrid(sourceGrid, itemUid);
    delete item.x;
    delete item.y;
    run.staging.push(item);
    return { ok: true, message: '已移入待整理区' };
  }

  if (source === 'staging') {
    const index = run.staging.findIndex((item) => item.uid === itemUid);
    if (index < 0) return { ok: false, message: '待整理区里没有这件物资' };
    const targetGrid = target === 'bag' ? run.bag : run.safe;
    const item = run.staging[index];
    if (!tryPlaceItem(targetGrid, item, x, y)) {
      return { ok: false, message: `${target === 'bag' ? '背包' : '保险箱'}放不下这件物资` };
    }
    run.staging.splice(index, 1);
    return { ok: true, message: '已放入' };
  }

  const sourceGrid = source === 'bag' ? run.bag : run.safe;
  const targetGrid = target === 'bag' ? run.bag : run.safe;
  const item = sourceGrid.items.find((entry) => entry.uid === itemUid);
  if (!item) return { ok: false, message: '找不到这件物资' };

  const sourceSnapshot = cloneGrid(sourceGrid);
  const targetSnapshot = cloneGrid(targetGrid);
  removeItemFromGrid(sourceGrid, itemUid);

  if (tryPlaceItem(targetGrid, item, x, y)) {
    return { ok: true, message: '已移动' };
  }

  // 直接放不下时，尝试整格互换：把目标容器现有物资挪到源容器，
  // 再把拖动的物资放进目标容器。对应「保险箱内容 ≤3x3 时和背包 3x3 互换」。
  const targetItems = targetGrid.items.slice();
  targetGrid.items = [];
  let fit = true;
  for (const targetItem of targetItems) {
    if (!placeItemAuto(sourceGrid, targetItem)) {
      fit = false;
      break;
    }
  }
  if (fit && placeItemAuto(targetGrid, item)) {
    return { ok: true, message: '已互换容器内容' };
  }

  sourceGrid.items = sourceSnapshot.items;
  targetGrid.items = targetSnapshot.items;
  return { ok: false, message: '空间形状/容量不足，无法这样拖动' };
}

function moveWithinGrid(run, gridName, itemUid, x, y) {
  const grid = gridName === 'bag' ? run.bag : run.safe;
  if (!grid) return { ok: false, message: '容器不存在' };
  const item = grid.items.find((entry) => entry.uid === itemUid);
  if (!item) return { ok: false, message: '找不到这件物资' };

  const oldX = item.x;
  const oldY = item.y;
  const oldW = item.w;
  const oldH = item.h;
  const restore = () => {
    item.x = oldX;
    item.y = oldY;
    item.w = oldW;
    item.h = oldH;
  };

  if (Number.isFinite(x) && Number.isFinite(y)) {
    const rawX = Math.round(x);
    const rawY = Math.round(y);
    for (const orientation of orientationCandidates(item)) {
      const targetX = Math.max(0, Math.min(grid.w - orientation.w, rawX));
      const targetY = Math.max(0, Math.min(grid.h - orientation.h, rawY));
      if (canPlaceOriented(grid, item, orientation, targetX, targetY)) {
        applyOrientation(item, orientation, targetX, targetY);
        return { ok: true, message: '已移动' };
      }
    }

    const occupant = grid.items.find(
      (other) =>
        other.uid !== item.uid &&
        rawX >= other.x &&
        rawX < other.x + other.w &&
        rawY >= other.y &&
        rawY < other.y + other.h
    );
    if (occupant) {
      const occupantX = occupant.x;
      const occupantY = occupant.y;
      grid.items = grid.items.filter((entry) => entry.uid !== item.uid && entry.uid !== occupant.uid);
      for (const itemOrientation of orientationCandidates(item)) {
        for (const occupantOrientation of orientationCandidates(occupant)) {
          const itemFits = canPlaceAt(
            grid,
            { ...item, w: itemOrientation.w, h: itemOrientation.h },
            occupantX,
            occupantY,
            item.uid
          );
          const occupantFits = canPlaceAt(
            grid,
            { ...occupant, w: occupantOrientation.w, h: occupantOrientation.h },
            oldX,
            oldY,
            occupant.uid
          );
          if (!itemFits || !occupantFits) continue;
          applyOrientation(item, itemOrientation, occupantX, occupantY);
          applyOrientation(occupant, occupantOrientation, oldX, oldY);
          grid.items.push(item, occupant);
          return { ok: true, message: '已互换位置' };
        }
      }
      grid.items.push(item, occupant);
    }
  }

  removeItemFromGrid(grid, itemUid);
  if (placeItemAuto(grid, item)) return { ok: true, message: '已移动' };
  restore();
  grid.items.push(item);
  return { ok: false, message: '空间不足，无法移动' };
}

function discardInventoryItem(run, source, itemUid) {
  if (!run) return { ok: false, message: '对局不存在' };
  if (source === 'staging') {
    const index = run.staging.findIndex((item) => item.uid === itemUid);
    if (index < 0) return { ok: false, message: '待整理区里没有这件物资' };
    const removed = run.staging.splice(index, 1)[0];
    return { ok: true, message: '物资已丢弃', item: removed };
  }
  const grid = source === 'bag' ? run.bag : run.safe;
  const removed = removeItemFromGrid(grid, itemUid);
  if (!removed) return { ok: false, message: '找不到这件物资' };
  return { ok: true, message: '物资已丢弃', item: removed };
}

function discardStagingByQuality(run, quality) {
  if (!run || !Array.isArray(run.staging)) return { ok: false, message: '对局不存在' };
  const removed = run.staging.filter((item) => item && item.quality === quality);
  if (!removed.length) return { ok: false, message: '待整理区没有这种品质的物资' };
  run.staging = run.staging.filter((item) => !item || item.quality !== quality);
  return {
    ok: true,
    count: removed.length,
    value: removed.reduce((sum, item) => sum + (Number(item.value) || 0), 0),
  };
}

function rotateItem(run, source, itemUid) {
  if (!run) return { ok: false, message: '对局不存在' };
  let item = null;
  if (source === 'staging') {
    item = run.staging.find((entry) => entry.uid === itemUid);
    if (!item) return { ok: false, message: '找不到这件物资' };
    if (item.w === item.h) return { ok: true, message: '正方形物资无需翻转', rotated: false };
    const width = item.w;
    item.w = item.h;
    item.h = width;
    return { ok: true, message: '已翻转', rotated: true };
  }

  const grid = source === 'bag' ? run.bag : run.safe;
  if (!grid) return { ok: false, message: '容器不存在' };
  item = grid.items.find((entry) => entry.uid === itemUid);
  if (!item) return { ok: false, message: '找不到这件物资' };
  if (item.w === item.h) return { ok: true, message: '正方形物资无需翻转', rotated: false };

  const oldX = item.x;
  const oldY = item.y;
  const oldW = item.w;
  const oldH = item.h;
  const rotatedWidth = oldH;
  const rotatedHeight = oldW;
  removeItemFromGrid(grid, itemUid);

  if (canPlaceAt(grid, { ...item, w: rotatedWidth, h: rotatedHeight }, oldX, oldY, item.uid)) {
    item.w = rotatedWidth;
    item.h = rotatedHeight;
    item.x = oldX;
    item.y = oldY;
    grid.items.push(item);
    return { ok: true, message: '已翻转', rotated: true };
  }

  const spot = findSpot(grid, rotatedWidth, rotatedHeight);
  if (spot) {
    item.w = rotatedWidth;
    item.h = rotatedHeight;
    item.x = spot.x;
    item.y = spot.y;
    grid.items.push(item);
    return { ok: true, message: '已翻转并调整位置', rotated: true };
  }

  item.w = oldW;
  item.h = oldH;
  item.x = oldX;
  item.y = oldY;
  grid.items.push(item);
  return { ok: false, message: '当前空间形状放不下翻转后的物资', rotated: false };
}

function stagingValue(run) {
  return run.staging.reduce((sum, item) => sum + (item.value || 0), 0);
}

function clearStaging(run) {
  const count = run.staging.length;
  run.staging = [];
  return count;
}

/* ------------------------------------------------------------------ */
/* 档案                                                                */
/* ------------------------------------------------------------------ */

function defaultProfile() {
  return {
    version: RULES.version,
    createdAt: Date.now(),
    cash: RULES.economy.startAssets,
    fishCoins: 0,
    rods: ['beginner'],
    stash: { bag: [], safe: [] },
    warehouse: [],
    keyPouch: [],
    collection: [],
    achievements: {},
    stats: {
      matches: 0,
      extractions: 0,
      damExtractions: 0,
      maxAssets: RULES.economy.startAssets,
      redsBroughtOut: 0,
      extractionPoints: [],
      bestExtractionValue: 0,
      consecutiveFailures: 0,
      spentTotal: 0,
      slotPlays: 0,
      slotWins: 0,
      maxFishCoins: 0,
    },
  };
}

function makeKeyCard(name, durability) {
  const def = ITEM_BY_NAME[name];
  if (!def || def.category !== '房卡') return null;
  const max = RULES.keyCard.durability;
  const raw = Number(durability);
  if (Number.isFinite(raw) && raw <= 0) return null;
  return {
    name,
    durability: Number.isFinite(raw) && raw > 0 ? Math.min(max, raw) : max,
  };
}

function normalizedKeyPouch(profile) {
  const seen = new Set();
  const source = Array.isArray(profile.keyPouch) ? profile.keyPouch : [];
  const result = [];
  for (const entry of source) {
    const name = typeof entry === 'string' ? entry : entry && entry.name;
    if (!name || seen.has(name)) continue;
    const card = makeKeyCard(name, typeof entry === 'object' ? entry.durability : undefined);
    if (!card) continue;
    seen.add(name);
    result.push(card);
  }
  return result;
}

function normalizedProfile(profile) {
  const fresh = defaultProfile();
  const knownAchievements = new Set(RULES.achievements.map((achievement) => achievement.id));
  const merged = {
    ...fresh,
    ...profile,
    stash: { bag: [], safe: [], ...(profile.stash || {}) },
    warehouse: Array.isArray(profile.warehouse) ? profile.warehouse.slice() : [],
    fishCoins: Number(profile.fishCoins) || 0,
    rods: Array.isArray(profile.rods) && profile.rods.length ? profile.rods.slice() : ['beginner'],
    keyPouch: normalizedKeyPouch(profile),
    collection: Array.isArray(profile.collection) ? profile.collection.slice() : [],
    achievements: Object.fromEntries(
      Object.entries(profile.achievements || {}).filter(([id]) => knownAchievements.has(id))
    ),
    stats: {
      ...fresh.stats,
      ...(profile.stats || {}),
      consecutiveFailures: Number(profile.stats?.consecutiveFailures) || 0,
      maxFishCoins: Math.max(
        Number(profile.stats?.maxFishCoins) || 0,
        Number(profile.fishCoins) || 0
      ),
    },
  };
  merged.stash.bag = merged.stash.bag.filter((name) => ITEM_BY_NAME[name]);
  merged.stash.safe = merged.stash.safe.filter((name) => ITEM_BY_NAME[name]);
  merged.warehouse = merged.warehouse.filter((name) => ITEM_BY_NAME[name]);
  merged.collection = merged.collection.filter((name) => ITEM_BY_NAME[name]);
  merged.stats.extractionPoints = Array.isArray(merged.stats.extractionPoints)
    ? merged.stats.extractionPoints
    : [];
  return merged;
}

function stashValue(profile) {
  const all = [...profile.stash.bag, ...profile.stash.safe];
  return all.reduce((sum, name) => sum + (ITEM_BY_NAME[name]?.value || 0), 0);
}

function collectionValue(profile) {
  return profile.collection.reduce((sum, name) => sum + (ITEM_BY_NAME[name]?.value || 0), 0);
}

function warehouseValue(profile) {
  return (profile.warehouse || []).reduce((sum, name) => sum + (ITEM_BY_NAME[name]?.value || 0), 0);
}

function warehouseCount(profile) {
  return (profile.warehouse || []).length;
}

function depositStashToWarehouse(profile) {
  const names = [...profile.stash.bag, ...profile.stash.safe];
  profile.warehouse.push(...names);
  profile.stash.bag = [];
  profile.stash.safe = [];
  return names;
}

function sellWarehouseItem(profile, name) {
  const index = (profile.warehouse || []).indexOf(name);
  if (index < 0) return { ok: false, message: '仓库里没有这件物资' };
  const def = ITEM_BY_NAME[name];
  if (!def) return { ok: false, message: '没有这件物资' };
  profile.warehouse.splice(index, 1);
  if (def.category === '鱼类') {
    const value = def.fishValue || def.value;
    profile.fishCoins = (Number(profile.fishCoins) || 0) + value;
    trackFishCoins(profile);
    return { ok: true, name, value, fish: true, unlocked: checkProfileAchievements(profile) };
  }
  profile.cash += def.value;
  profile.stats.spentTotal = Number(profile.stats.spentTotal) || 0;
  refreshMaxAssets(profile);
  return { ok: true, name, value: def.value };
}

function isCollectibleDef(def) {
  return Boolean(def) && (
    (def.quality === 'red' && def.category !== '房卡')
    || def.category === '鱼类'
  );
}

function warehouseToCollection(profile, name) {
  const index = (profile.warehouse || []).indexOf(name);
  if (index < 0) return { ok: false, message: '仓库里没有这件物资' };
  const def = ITEM_BY_NAME[name];
  if (!isCollectibleDef(def)) {
    return { ok: false, message: '只有红色藏品或鱼类可以放入收藏室' };
  }
  if (profile.collection.includes(name)) {
    return { ok: false, message: '收藏室已经有这件藏品了' };
  }
  profile.warehouse.splice(index, 1);
  profile.collection.push(name);
  refreshMaxAssets(profile);
  return { ok: true, name };
}

function assetsOf(profile) {
  // 需求里「交易行卖出后资产总金额同步更新」，所以资产 = 可动用的哈夫币；
  // 仓库里未卖出的物资单独按「待售价值」展示。
  return profile.cash;
}

function stashCount(profile) {
  return profile.stash.bag.length + profile.stash.safe.length;
}

function keyCardDef(name) {
  const def = ITEM_BY_NAME[name];
  return def && def.category === '房卡' ? def : null;
}

function keyPouchCards(profile, mapId) {
  return (profile.keyPouch || [])
    .map((card) => {
      const def = keyCardDef(card.name);
      return def ? { ...def, durability: card.durability } : null;
    })
    .filter((card) => card && (!mapId || (card.map || 'dam') === mapId));
}

function availableKeyCards(profile, mapId) {
  const owned = new Set((profile.keyPouch || []).map((card) => card.name));
  const names = [...profile.stash.bag, ...profile.stash.safe, ...(profile.warehouse || [])]
    .filter((name) => keyCardDef(name) && !owned.has(name));
  return [...new Set(names)]
    .map((name) => keyCardDef(name))
    .filter((card) => card && (!mapId || (card.map || 'dam') === mapId));
}

function depositKeyCard(profile, name) {
  const def = keyCardDef(name);
  if (!def) return { ok: false, message: '这不是房卡' };
  if (profile.keyPouch.some((card) => card.name === name)) {
    return { ok: false, message: '钥匙包里已经有这张房卡了' };
  }
  let index = profile.stash.bag.indexOf(name);
  let place = 'bag';
  if (index < 0) {
    index = profile.stash.safe.indexOf(name);
    place = 'safe';
  }
  if (index >= 0) {
    profile.stash[place].splice(index, 1);
  } else {
    const warehouseIndex = (profile.warehouse || []).indexOf(name);
    if (warehouseIndex < 0) return { ok: false, message: '仓库里没有这张房卡' };
    profile.warehouse.splice(warehouseIndex, 1);
  }
  const card = makeKeyCard(name);
  profile.keyPouch.push(card);
  return { ok: true, card, message: `${name} 已存入钥匙包` };
}

function keyRoomDefs(locId) {
  return RULES.keyRooms.filter((room) => room.location === locId && (room.map || 'dam') === activeMapId);
}

function keyRoomForCard(name, mapId) {
  return RULES.keyRooms.find((room) => room.card === name && (!mapId || (room.map || 'dam') === mapId)) || null;
}

function initKeyRooms(state, loc) {
  if (Array.isArray(state.keyRooms)) return state.keyRooms;
  state.keyRooms = keyRoomDefs(loc.id).map((room) => ({
    id: room.id,
    name: room.name,
    card: room.card,
    opened: state.mode === 'empty' || (state.mode === 'residual' && chance(0.8)),
    looted: false,
  }));
  return state.keyRooms;
}

function keyRoomActionFor(run, locId) {
  const state = run.locations[locId];
  if (!state) return null;
  const rooms = state.keyRooms || [];
  return rooms.length ? { label: '开卡', rooms } : null;
}

function consumeKeyCard(run, profile, name) {
  const runCard = (run.keys || []).find((card) => card.name === name);
  if (!runCard) return { ok: false, message: '本局没有携带这张房卡' };
  const next = Math.max(0, Number(runCard.durability) - RULES.keyCard.useCost);
  runCard.durability = next;
  const profileCard = (profile.keyPouch || []).find((card) => card.name === name);
  if (profileCard) profileCard.durability = next;
  let destroyed = false;
  if (next <= 0) {
    destroyed = true;
    run.keys = run.keys.filter((card) => card.name !== name);
    profile.keyPouch = profile.keyPouch.filter((card) => card.name !== name);
  }
  return { ok: true, durability: next, destroyed };
}

function pickQualityFromWeights(weights) {
  const entry = weightedPick(
    Object.entries(weights || {}).map(([quality, weight]) => ({ quality, weight }))
  );
  return entry ? entry.quality : null;
}

function pickItemForQuality(entries, quality) {
  const pool = entries.filter((item) => item.quality === quality);
  if (pool.length) return pick(pool);
  const fallback = ['purple', 'blue', 'gold', 'red'].find((candidate) =>
    entries.some((item) => item.quality === candidate)
  );
  return fallback ? pick(entries.filter((item) => item.quality === fallback)) : null;
}

function rollKeyRoomOutdoor(spec) {
  if (!spec) return null;
  if (spec.kind === 'heart') {
    return chance(spec.chance) ? makeItem('非洲之心') : null;
  }
  if (spec.kind === 'fixed') {
    if (spec.chance != null && !chance(spec.chance)) return null;
    return makeItem(spec.name);
  }
  if (spec.kind === 'choice') {
    const options = spec.options || [];
    if (!options.length) return null;
    const optionsWithWeight = options.map((option) => ({
      option,
      weight: option.weight != null ? option.weight : (option.chance != null ? option.chance : null),
    }));
    const explicitTotal = optionsWithWeight.reduce((sum, entry) => sum + (entry.weight || 0), 0);
    const missingCount = optionsWithWeight.filter((entry) => entry.weight == null).length;
    for (const entry of optionsWithWeight) {
      if (entry.weight == null) entry.weight = Math.max(0, 1 - explicitTotal) / Math.max(1, missingCount);
    }
    const picked = weightedPick(optionsWithWeight);
    return picked ? rollKeyRoomOutdoor({ ...picked.option, chance: null }) : null;
  }
  if (spec.chance != null && !chance(spec.chance)) return null;
  if (spec.kind === 'card') {
    const quality = pickQualityFromWeights(spec.qualityWeights);
    const entry = pickItemForQuality(CARD_ITEMS.filter((item) => (item.map || 'dam') === activeMapId), quality);
    return entry ? makeItem(entry.name) : null;
  }
  const entries = DATA.ITEMS.filter((item) => spec.categories.includes(item.category) && item.category !== '房卡' && item.subCat !== '地区限定藏品');
  if (!entries.length) return null;
  const quality = pickQualityFromWeights(spec.qualityWeights);
  const entry = pickItemForQuality(entries, quality);
  return entry ? makeItem(entry.name) : null;
}

function addKeyRoomLoot(run, state, room) {
  if (room.looted) return [];
  const created = [];
  for (const entry of room.def.containers || []) {
    const def = DATA.CONTAINERS[entry.id];
    if (!def) continue;
    const box = makeContainerInstance(entry.id, {
      count: entry.count || 1,
      name: `${room.name} · ${def.name}`,
      keyRoom: true,
    });
    state.containers.push(box);
    created.push(box);
  }
  if (room.def.outdoor && room.def.outdoor.length && chance(RULES.keyCard.outdoorChance)) {
    const outdoorItems = room.def.outdoor
      .map((spec) => rollKeyRoomOutdoor(spec))
      .filter(Boolean);
    if (outdoorItems.length) {
      const box = {
        key: uid('keyroom'),
        containerId: 'keyroom_outdoor',
        name: `${room.name} · 露天物资`,
        poolId: null,
        tier: 'keyroom',
        count: 1,
      taskOnly: false,
      opened: true,
      items: outdoorItems,
      empty: false,
    };
    state.containers.push(box);
    created.push(box);
    }
  }
  room.looted = true;
  return created;
}

function openKeyRoom(profile, run, locId, roomId) {
  const state = ensureLocation(run, locId);
  initKeyRooms(state, DATA.LOCATION_BY_ID[locId]);
  const room = state.keyRooms.find((entry) => entry.id === roomId);
  if (!room) return { ok: false, message: '没有这个钥匙房' };
  if (room.opened) return { ok: false, message: '这个钥匙房已经被打开了' };
  const runCard = (run.keys || []).find((card) => card.name === room.card);
  if (!runCard) return { ok: false, message: `需要携带「${room.card}」才能开这个房间` };
  if (runCard.durability <= 0) return { ok: false, message: '这张房卡耐久已耗尽' };
  const def = RULES.keyRooms.find((entry) => entry.id === roomId);
  const consumed = consumeKeyCard(run, profile, room.card);
  if (!consumed.ok) return consumed;
  room.opened = true;
  state.keyRooms.find((entry) => entry.id === roomId).opened = true;

  if (def.passage && def.passage.length) {
    run.passages = Array.isArray(run.passages) ? run.passages : [];
    for (const target of def.passage) {
      if (!run.passages.some((entry) => entry.from === locId && entry.to === target)) {
        run.passages.push({ from: locId, to: target });
      }
    }
    addLog(run, `${room.name}已开启：形成单向通道。`, 'good');
    return { ok: true, room, type: 'passage', durability: consumed.durability, destroyed: consumed.destroyed };
  }

  addKeyRoomLoot(run, state, { ...room, def });
  addLog(run, `${room.name}已开启。`, 'good');
  return { ok: true, room, type: 'loot', durability: consumed.durability, destroyed: consumed.destroyed };
}

function refreshMaxAssets(profile) {
  const assets = assetsOf(profile);
  if (assets > profile.stats.maxAssets) profile.stats.maxAssets = assets;
  return assets;
}

function normalizeRun(run) {
  if (!run || typeof run !== 'object') return null;
  if (!run.position || !DATA.LOCATION_BY_ID[run.position]) return null;
  // 27 点位版本之前的老对局直接丢弃（profile 仍保留），避免旧点位/相邻关系串味。
  if (run.mapSize !== DATA.LOCATIONS.length) return null;
  if (!run.bag || !Array.isArray(run.bag.items) || !run.safe || !Array.isArray(run.safe.items)) {
    return null;
  }
  if (!Array.isArray(run.squads) || !run.task) return null;
  run.mapId = run.mapId || activeMapId;
  run.bag.items = run.bag.items.filter((item) => item && ITEM_BY_NAME[item.name]);
  run.safe.items = run.safe.items.filter((item) => item && ITEM_BY_NAME[item.name]);
  run.visited = Array.isArray(run.visited) ? run.visited : [run.position];
  run.log = Array.isArray(run.log) ? run.log : [];
  run.staging = Array.isArray(run.staging) ? run.staging : [];
  run.staging = run.staging.filter((item) => item && ITEM_BY_NAME[item.name]);
  run.keys = Array.isArray(run.keys)
    ? run.keys.map((card) => makeKeyCard(card.name, card.durability)).filter(Boolean)
    : [];
  run.passages = Array.isArray(run.passages) ? run.passages : [];
  run.trapCount = Number(run.trapCount) || 0;
  run.detectedLocation = run.detectedLocation || null;
  run.detectionPending = Boolean(run.detectionPending);
  run.detectionFailed = Boolean(run.detectionFailed);
  run.codeRatPending = typeof run.codeRatPending === 'string' && DATA.LOCATION_BY_ID[run.codeRatPending]
    ? run.codeRatPending
    : null;
  run.badRat = Boolean(run.badRat);
  run.gates = {
    west: Boolean(run.gates?.west),
    east: Boolean(run.gates?.east),
    train: Boolean(run.gates?.train),
  };  run.premiumRat = Boolean(run.premiumRat);
  run.knifeCodeKill = Boolean(run.knifeCodeKill);
  run.justiceCamp = Boolean(run.justiceCamp);
  run.justiceNotice = Boolean(run.justiceNotice);
  run.justiceFailed = Boolean(run.justiceFailed);
  run.avoidLock = Boolean(run.avoidLock);
  run.avoidExtraction = run.avoidExtraction || null;
  run.activityEvent = run.activityEvent && typeof run.activityEvent === 'object'
    ? {
      ...run.activityEvent,
      points: Array.isArray(run.activityEvent.points) ? run.activityEvent.points : [],
      used: Array.isArray(run.activityEvent.used) ? run.activityEvent.used : [],
    }
    : null;
  run.ravenItem = run.ravenItem && ITEM_BY_NAME[run.ravenItem.name]
    ? makeItem(run.ravenItem.name)
    : null;
  run.ravenUsed = Array.isArray(run.ravenUsed) ? run.ravenUsed : [];
  run.airdropUsed = Array.isArray(run.airdropUsed) ? run.airdropUsed : [];
  run.ravenLimited = Boolean(run.ravenLimited);
  run.ravenGone = Boolean(run.ravenGone);
  run.locations = run.locations && typeof run.locations === 'object' ? run.locations : {};
  for (const state of Object.values(run.locations)) {
    if (!state || typeof state !== 'object') continue;
    if (state.outdoor && !state.outdoor.w) {
      const def = ITEM_BY_NAME[state.outdoor.name];
      state.outdoor = def ? makeItem(def.name) : null;
    }
    if (state.outdoor && !ITEM_BY_NAME[state.outdoor.name]) state.outdoor = null;
    state.outdoorExtras = Array.isArray(state.outdoorExtras)
      ? state.outdoorExtras.map((item) => ITEM_BY_NAME[item?.name] ? makeItem(item.name) : null).filter(Boolean)
      : [];
    if (Array.isArray(state.containers)) {
      for (const container of state.containers) {
        if (Array.isArray(container.items)) {
          container.items = container.items.filter((item) => item && ITEM_BY_NAME[item.name]);
        }
      }
    }
  }
    const hasLivingBoss = Object.values(run.locations).some((state) => state && state.boss);
    run.bossSpawned = Boolean(run.bossSpawned || hasLivingBoss);
    run.bossKilled = Boolean(run.bossKilled);
  run.safeSpawns = run.safeSpawns && typeof run.safeSpawns === 'object' ? run.safeSpawns : {};
  run.gates = run.gates && typeof run.gates === 'object' ? run.gates : { west: false, east: false };
  if (run.extractClear && !RULES.extraction.some((point) => point.id === run.extractClear)) {
    run.extractClear = null;
  }
  run.situation = RULES.situations[run.situation] ? run.situation : 'normal';
  run.landingZone = run.landingZone || 'west';
  run.landingSite = run.landingSite || '';
  run.loadoutId = RULES.loadouts[run.loadoutId] ? run.loadoutId : 'standard';
  run.task = {
    type: run.task.type || 'wall',
    name: run.task.name || '破壁',
    accepted: Boolean(run.task.accepted),
    step: Number(run.task.step) || 0,
    done: Boolean(run.task.done),
  };
  run.health = Number(run.health) || 0;
  run.healthMax = Number(run.healthMax) || 100;
  run.armor = Number(run.armor) || 0;
  run.armorMax = Number(run.armorMax) || 1;
  run.meds = Number(run.meds) || 0;
  run.repairs = Number(run.repairs) || 0;
  run.minutes = Number(run.minutes) || 0;
  run.timeWarningShown = Boolean(run.timeWarningShown);
  run.pendingMove = typeof run.pendingMove === 'string' ? run.pendingMove : null;
  run.actions = Number(run.actions) || 0;
  return run;
}

function importSavePayload(parsed) {
  if (!parsed || typeof parsed !== 'object' || !parsed.profile || typeof parsed.profile !== 'object') {
    return { ok: false, message: '不是有效的存档文件。' };
  }
  try {
    if (parsed.run) activateMap(parsed.run.mapId || 'dam');
    const profile = normalizedProfile(parsed.profile);
    let run = null;
    if (parsed.run) {
      run = normalizeRun(parsed.run);
      if (run && run.over) run = null;
    }
    return {
      ok: true,
      profile,
      run,
      versionMismatch: Number(parsed.version) !== Number(RULES.version),
      runInvalid: Boolean(parsed.run && !run),
      message: parsed.run && !run
        ? '存档主体已导入，但对局数据无法恢复，已只保留特勤处进度。'
        : '存档导入成功。',
    };
  } catch (error) {
    return { ok: false, message: '存档内容损坏，无法导入。' };
  }
}

function loadSave() {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.profile) return null;
    const imported = importSavePayload(parsed);
    if (!imported.ok) return null;
    return { profile: imported.profile, run: imported.run };
  } catch (error) {
    return null;
  }
}

function writeSave(profile, run) {
  try {
    if (typeof localStorage === 'undefined') return false;
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({ version: RULES.version, savedAt: Date.now(), profile, run: run || null })
    );
    return true;
  } catch (error) {
    return false;
  }
}

function clearSave() {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(SAVE_KEY);
  } catch (error) {
    /* file:// 下 localStorage 可能被禁用，忽略 */
  }
}

/* ------------------------------------------------------------------ */
/* 对局初始化                                                          */
/* ------------------------------------------------------------------ */

function buildSituationLoadouts(situationId) {
  const situation = RULES.situations[situationId];
  const fixed = [];
  const weighted = [];
  for (const team of situation.teams) {
    if (team.count) {
      for (let i = 0; i < team.count; i += 1) fixed.push(team.loadout);
    } else {
      weighted.push(team);
    }
  }
  if (weighted.length) fixed.push(weightedPick(weighted).loadout);
  return fixed;
}

function pickTeamSites(sites) {
  const forced = sites.find((site) => site.forced);
  const rest = shuffle(sites.filter((site) => !site.forced)).slice(0, 2);
  return [forced, ...rest];
}

function rollFreeSpawns() {
  const spawns = {};
  for (const loc of DATA.LOCATIONS) spawns[loc.id] = 'none';

  const [westAdmin, eastAdmin] = RULES.freeSpawn.adminPair;
  if (chance(0.5)) {
    spawns[westAdmin] = 'big';
    spawns[eastAdmin] = 'pc';
  } else {
    spawns[westAdmin] = 'pc';
    spawns[eastAdmin] = 'big';
  }

  for (const locId of RULES.freeSpawn.locations) {
    if (locId === westAdmin || locId === eastAdmin) continue;
    const insurance = DATA.LOCATION_BY_ID[locId]?.insurance;
    if (!insurance) continue;
    spawns[locId] = weightedPick([
      { type: 'none', weight: insurance.none || 0 },
      { type: 'pc', weight: insurance.pc || 0 },
      { type: 'big', weight: insurance.big || 0 },
    ]).type;
  }
  return spawns;
}

function activityEventDetail(event) {
  if (!event) return '';
  if (event.type === 'raven' || event.type === 'airdrop') {
    const names = (event.points || [])
      .map((id) => DATA.LOCATION_BY_ID[id]?.name)
      .filter(Boolean);
    return names.length ? `刷新点位：${names.join('、')}` : '本局未刷新点位';
  }
  if (event.type === 'festival') {
    return {
      christmas: '效果：实验服有概率额外搜出阿萨拉极品平安果',
      snake: '效果：旅行袋有概率额外搜出乙巳玄武',
      horse: '效果：旅行袋有概率额外搜出马上转运或马上起飞',
    }[event.subtype] || '特殊节日效果已生效';
  }
  if (event.type === 'figurine') return '效果：工具盒与快递箱有概率额外搜出限定手办';
  if (event.type === 'collab') return '效果：工具盒与快递箱有概率额外搜出联动藏品';
  return '';
}

function createActivityEvent(run) {
  const types = RULES.activityEvents.types;
  const type = pick(types);
  const event = {
    type,
    subtype: null,
    points: [],
    used: [],
    notice: true,
  };
  if (type === 'festival') event.subtype = pick(RULES.activityEvents.festivalTypes);
  if (type === 'raven' || type === 'airdrop') {
    const extractionLocations = new Set(RULES.extraction.map((point) => point.location || point.name));
    const landingLocations = new Set([
      ...(RULES.landing?.west || []).map((site) => site.name),
      ...(RULES.landing?.east || []).map((site) => site.name),
    ]);
    const candidates = DATA.LOCATIONS
      .filter((loc) => !loc.extraction
        && loc.kind !== 'landing'
        && loc.kind !== 'extraction'
        && !extractionLocations.has(loc.id)
        && !landingLocations.has(loc.id)
        && loc.id !== run.position)
      .map((loc) => loc.id);
    event.points = shuffle(candidates).slice(0, RULES.activityEvents.points);
  }
  return event;
}

function activityEventLabel(event) {
  if (!event) return '';
  if (event.type === 'raven') return '渡鸦路灯事件';
  if (event.type === 'airdrop') return '空投物资事件';
  if (event.type === 'figurine') return '手办事件';
  if (event.type === 'collab') return '联动事件';
  if (event.type === 'festival') {
    return {
      christmas: '平安夜节日事件',
      snake: '金蛇衔财事件',
      horse: '马到亨通事件',
    }[event.subtype] || '特殊节日事件';
  }
  return '随机活动事件';
}

function createRun(loadoutId, keyCards, mapId) {
  activateMap(mapId || 'dam');
  const loadout = RULES.loadouts[loadoutId];
  if (!loadout) throw new Error(`未知入局装备: ${loadoutId}`);
  const keys = Array.isArray(keyCards)
    ? keyCards
      .filter((card) => {
        const def = keyCardDef(card.name || card);
        return def && (def.map || 'dam') === activeMapId;
      })
      .map((card) => makeKeyCard(card.name || card, card.durability)).filter(Boolean).slice(0, RULES.keyCard.expandedMaxEquip || RULES.keyCard.maxEquip)
    : [];

  const situationId = weightedPick([
    { id: 'runt', weight: 1 / 3 },
    { id: 'assault', weight: 1 / 3 },
    { id: 'normal', weight: 1 / 3 },
  ]).id;
  const situation = RULES.situations[situationId];
  const loadouts = shuffle(buildSituationLoadouts(situationId));

  let side;
  let playerSite;
  let squads;
  let safeSpawns;
  let task;
  if (activeMapId === 'longbow') {
    const allSites = MAPS.longbow.sites;
    playerSite = pick(allSites);
    side = playerSite.landingSide;
    squads = [];
    let squadIndex = 0;
    for (const group of RULES.landingGroups) {
      let count = group.count;
      if (group.sites.includes(playerSite.name)) count -= 1;
      for (let i = 0; i < count; i += 1) {
        const site = pick(group.sites.map((name) => allSites.find((entry) => entry.name === name)).filter(Boolean));
        if (!site) continue;
        squads.push({
          id: `sq_${squadIndex + 1}`,
          loadout: loadouts[squadIndex % loadouts.length] || 'standard',
          site: site.name,
          locationId: site.anchor,
          alive: true,
        });
        squadIndex += 1;
      }
    }
    safeSpawns = Object.fromEntries(DATA.LOCATIONS.map((location) => [location.id, 'none']));
    task = { type: 'iron', name: '铁穹行动', accepted: false, step: 0, done: false };
  } else {
    side = chance(0.5) ? 'west' : 'east';
    const otherSide = side === 'west' ? 'east' : 'west';
    const playerSites = pickTeamSites(RULES.landing[side]);
    const otherSites = pickTeamSites(RULES.landing[otherSide]);
    playerSite = pick(playerSites);
    const enemySites = [
      ...playerSites.filter((site) => site !== playerSite),
      ...otherSites,
    ];
    squads = enemySites.map((site, index) => ({
      id: `sq_${index + 1}`,
      loadout: loadouts[index] || 'standard',
      site: site.name,
      locationId: site.anchor,
      alive: true,
    }));
    safeSpawns = rollFreeSpawns();
    const taskType = weightedPick(RULES.task.types.map((type) => ({
      ...type,
      weight: type.weight,
    })));
    task = {
      type: taskType.id,
      name: taskType.name,
      accepted: false,
      step: 0,
      done: false,
    };
  }

  const startLoc = DATA.LOCATION_BY_ID[playerSite.anchor];
  if (!startLoc) throw new Error(`落地点没有对应点位: ${playerSite.anchor}`);

  const run = {
    version: RULES.version,
    mapId: activeMapId,
    mapSize: DATA.LOCATIONS.length,
    loadoutId,
    startedAt: Date.now(),
    health: loadout.health,
    healthMax: loadout.health,
    armor: loadout.armor,
    armorMax: loadout.armor,
    meds: loadout.meds,
    repairs: loadout.repairs,
    bag: createGrid(loadout.bag[0], loadout.bag[1]),
    safe: createGrid(RULES.safe.w, RULES.safe.h),
    staging: [],
    keys,
    passages: [],
    trapCount: 0,
    detectedLocation: null,
    detectionPending: false,
    detectionFailed: false,
    codeRatPending: null,
    badRat: false,
    premiumRat: false,
    knifeCodeKill: false,
    justiceCamp: false,
    justiceNotice: false,
    justiceFailed: false,
    avoidLock: false,
    avoidExtraction: null,
    activityEvent: null,
    ravenItem: null,
    ravenUsed: [],
    airdropUsed: [],
    ravenLimited: false,
    ravenGone: false,
    minutes: RULES.time.minutes,
    timeWarningShown: false,
    pendingMove: null,
    actions: 0,
    position: startLoc.id,
    landingSite: playerSite.name,
    landingZone: side,
    situation: situationId,
    squads,
    safeSpawns,
    locations: {},
    visited: [startLoc.id],
    task,
    gates: { west: false, east: false, train: false },
    extractClear: null,
    bossSpawned: false,
    bossKilled: false,
    kills: 0,
    squadKills: 0,
    log: [],
    over: false,
    result: null,
  };

  addLog(run, `落地：${playerSite.name}（${side === 'west' ? '西区' : '东区'}）`, 'info');
  addLog(run, situation.line, 'warn');
  addLog(run, `本局标杆任务：${task.name}。`, 'info');
  run.activityEvent = createActivityEvent(run);
  addLog(run, `本局活动事件：${activityEventLabel(run.activityEvent)}（${activityEventDetail(run.activityEvent)}）。`, 'info');
  return run;
}

function addLog(run, text, tone) {
  run.log.unshift({ id: uid('log'), text, tone: tone || 'normal', at: Date.now() });
  if (run.log.length > 60) run.log.length = 60;
}

/* ------------------------------------------------------------------ */
/* 掉落品质、战斗、BOSS 与结算规则覆盖                                 */
/* ------------------------------------------------------------------ */

function ensureLocation(run, locId) {
  if (run.locations[locId]) {
    const existing = run.locations[locId];
    initKeyRooms(existing, DATA.LOCATION_BY_ID[locId]);
    return existing;
  }
  const loc = DATA.LOCATION_BY_ID[locId];
  if (!loc) throw new Error(`未知点位: ${locId}`);

  const mode = searchMode(run, loc);
  const state = {
    locId,
    mode,
    ai: chance(mode === 'unsearched' ? RULES.search.aiUnsearched : RULES.search.aiSearched),
    boss: Boolean(
      !run.bossSpawned &&
      !run.bossKilled &&
      RULES.boss.locations.includes(locId) &&
      chance(RULES.boss.spawnChance)
    ),
    containers: [],
    outdoor: null,
    outdoorExtras: [],
    visited: false,
  };
  if (state.boss) run.bossSpawned = true;

  const baseContainers = loc.containers.filter((entry) => !entry.taskOnly);
  if (mode === 'unsearched') {
    for (const entry of baseContainers) {
      state.containers.push(makeContainerInstance(entry.id, { count: entry.count }));
    }
  } else if (mode === 'residual' && baseContainers.length) {
    const entry = pick(baseContainers);
    state.containers.push(makeContainerInstance(entry.id, { count: 1 }));
  }

  const safeType = run.safeSpawns[locId];
  if (safeType === 'small') {
    // 兼容旧存档；新局只刷大保险 / 电脑。
    state.containers.push(makeContainerInstance('small_safe', { name: '免费小保险箱' }));
  } else if (safeType === 'big') {
    state.containers.push(makeContainerInstance('big_safe', { name: '免费大保险箱' }));
  } else if (safeType === 'pc') {
    state.containers.push(makeContainerInstance('pc', { name: '免费电脑' }));
  }

  if (mode !== 'empty' && loc.outdoor.chance > 0 && chance(loc.outdoor.chance)) {
    state.outdoor = rollOutdoor(loc, mode);
  }
  if (mode !== 'empty') {
    state.outdoorExtras = rollSpecialOutdoor(loc);
  }

  initKeyRooms(state, loc);
  run.locations[locId] = state;
  return state;
}

function sizeBucketOf(item) {
  const cells = item.w * item.h;
  if (cells < 6) return 'small';
  if (cells < 9) return 'medium';
  return 'large';
}

function rollItemFromEntries(entries, tier, options) {
  if (!entries || !entries.length) return null;
  const opts = options || {};
  // 容器池里的 entry 只有 name/quality，尺寸需要回到物资定义里取。
  const resolved = entries
    .map((entry) => ITEM_BY_NAME[entry.name] || entry)
    .filter((entry) => entry && entry.subCat !== '地区限定藏品');
  const heart = resolved.find((entry) => entry.name === '非洲之心');
  if (heart && chance(opts.heartChance == null ? RULES.loot.heartChance : opts.heartChance)) {
    return heart;
  }
  const candidates = resolved.filter((entry) => entry.name !== '非洲之心');
  if (!candidates.length) return null;
  const qualityWeights = opts.qualityWeights
    || RULES.loot.qualityWeights[tier]
    || RULES.loot.qualityWeights.low;
  const qualityRoll = weightedPick(
    Object.entries(qualityWeights).map(([quality, weight]) => ({ quality, weight }))
  );
  let quality = qualityRoll ? qualityRoll.quality : 'gold';
  const fallbackOrder = ['purple', 'gold', 'red'];
  if (!candidates.some((entry) => entry.quality === quality)) {
    quality = fallbackOrder.find((candidate) =>
      candidates.some((entry) => entry.quality === candidate)
    );
  }
  if (!quality) return pick(candidates);

  const qualityPool = candidates.filter((entry) => entry.quality === quality);
  let sizePool = qualityPool;
  if (opts.maxCells) {
    sizePool = qualityPool.filter((entry) => entry.w * entry.h <= opts.maxCells);
    if (!sizePool.length) sizePool = candidates.filter((entry) => entry.w * entry.h <= opts.maxCells);
    if (!sizePool.length) return null;
  } else {
    const sizeRoll = weightedPick(
      Object.entries(RULES.loot.sizeWeights).map(([bucket, weight]) => ({ bucket, weight }))
    );
    const bucket = sizeRoll ? sizeRoll.bucket : 'small';
    const bucketPool = qualityPool.filter((entry) => sizeBucketOf(entry) === bucket);
    if (bucketPool.length) sizePool = bucketPool;
  }
  const pool = sizePool.length ? sizePool : qualityPool;
  return pick(pool);
}

function rollSpecialOutdoor(loc) {
  const config = RULES.specialOutdoor;
  if (!config) return [];
  const items = [];
  for (const [name, rule] of Object.entries(config)) {
    if (!rule.points.includes(loc.id)) continue;
    if (chance(rule.chance)) items.push(makeItem(name));
  }
  return items;
}

function rollOutdoor(loc, mode) {
  const tier = mode === 'unsearched' ? 'high' : 'low';
  if (loc.outdoor.redOnly) {
    const entry = rollItemFromEntries(
      RED_ITEMS.filter((item) => item.category !== '限定藏品' && item.category !== '鱼类' && item.category !== '绝版藏品'),
      tier
    );
    return entry ? makeItem(entry.name) : null;
  }

  const poolIds = loc.containers
    .map((entry) => DATA.CONTAINERS[entry.id]?.poolId)
    .filter(Boolean);
  const seen = new Set();
  const entries = [];
  if (loc.outdoor.categories && loc.outdoor.categories.length) {
    for (const item of DATA.ITEMS) {
      if (item.category === '限定藏品' || item.category === '房卡' || item.category === '鱼类' || item.category === '绝版藏品') continue;
      if (item.subCat === '地区限定藏品') continue;
      if (!loc.outdoor.categories.includes(item.category)) continue;
      if (seen.has(item.name)) continue;
      seen.add(item.name);
      entries.push(item);
    }
  }
  for (const poolId of poolIds) {
    for (const entry of DATA.POOLS[poolId]?.entries || []) {
      if (seen.has(entry.name)) continue;
      seen.add(entry.name);
      entries.push(entry);
    }
  }
  if (!entries.length) return null;
  const entry = rollItemFromEntries(entries, tier);
  return entry ? makeItem(entry.name) : null;
}

function rollContainerItemsOnce(instance) {
  const pool = DATA.POOLS[instance.poolId];
  if (!pool) return [];
  const tier = instance.tier === 'high' ? 'high' : 'low';
  const [minCount, maxCount] = RULES.loot.containerCount || [2, 4];
  const count = randomInt(minCount, maxCount);
  const rollOptions = instance.containerId === 'gold_pile'
    ? { qualityWeights: RULES.loot.taskQualityWeights, maxCells: 5 }
    : instance.taskTable
      ? { qualityWeights: RULES.loot.taskQualityWeights }
      : null;
  const items = [];
  for (let i = 0; i < count; i += 1) {
    let entry = null;
    if (instance.containerId === 'lab_coat' && chance(RULES.loot.labCoatCardChance)) {
      const quality = pickQualityFromWeights(RULES.loot.cardQualityWeights);
      entry = pickItemForQuality(CARD_ITEMS.filter((item) => (item.map || 'dam') === activeMapId), quality);
    }
    if (!entry) entry = rollItemFromEntries(pool.entries, tier, rollOptions);
    if (entry) items.push(makeItem(entry.name));
  }
  return items;
}

function isBigRedItem(item) {
  return (item.w === 3 && item.h === 3)
    || (item.w === 3 && item.h === 4)
    || (item.w === 4 && item.h === 3);
}

function rollEnemyItems(loadoutId) {
  const config = RULES.loot.enemy[loadoutId] || RULES.loot.enemy.normal;
  const count = randomInt(config.count[0], config.count[1]);
  const redPool = RED_ITEMS.filter((item) => item.category !== '限定藏品'
    && item.category !== '鱼类' && item.category !== '绝版藏品'
    && item.subCat !== '地区限定藏品'
    && item.name !== '非洲之心'
    && (!config.banBigRed || !isBigRedItem(item)));
  const goldPool = DATA.ITEMS.filter((item) => item.quality === 'gold' && item.category !== '鱼类' && item.category !== '绝版藏品' && item.subCat !== '地区限定藏品');
  const purplePool = DATA.ITEMS.filter((item) => item.quality === 'purple' && item.category !== '鱼类' && item.category !== '绝版藏品' && item.subCat !== '地区限定藏品');
  const pools = { purple: purplePool, gold: goldPool, red: redPool };
  const fallbackPool = [...goldPool, ...purplePool, ...redPool];
  const items = [];
  for (let i = 0; i < count; i += 1) {
    const quality = pickQualityFromWeights(config.weights);
    const pool = pools[quality]?.length ? pools[quality] : fallbackPool;
    const entry = pool.length ? pick(pool) : null;
    if (entry) items.push(makeItem(entry.name));
  }
  return items;
}

function rollAirdropItems(run) {
  const craft = DATA.ITEMS.filter((item) => item.category === '工艺藏品' && item.subCat !== '地区限定藏品');
  const gold = craft.filter((item) => item.quality === 'gold');
  const red = craft.filter((item) => item.quality === 'red'
    && item.name !== '非洲之心'
    && item.w * item.h <= RULES.loot.airdropRedMaxCells);
  const items = [];
  const count = randomInt(2, 4);
  for (let i = 0; i < count; i += 1) {
    if (chance(RULES.loot.airdropWeights.red) && red.length) items.push(makeItem(pick(red).name));
    else if (gold.length) items.push(makeItem(pick(gold).name));
  }
  if (chance(RULES.loot.airdropExtraChance)) {
    const activity = LIMITED_ITEMS.filter((item) => item.subCat === '活动藏品');
    if (activity.length) items.push(makeItem(pick(activity).name));
  }
  return items;
}

function eventExtraItems(run, instance) {
  const event = run && run.activityEvent;
  if (!event) return [];
  const extras = [];
  if (event.type === 'festival') {
    if (event.subtype === 'christmas') {
      const cfg = RULES.activityEvents.festivalExtra.christmas;
      if (instance.containerId === cfg.container && chance(cfg.chance)) extras.push(makeItem(cfg.item));
    } else if (event.subtype === 'snake') {
      const cfg = RULES.activityEvents.festivalExtra.snake;
      if (instance.containerId === cfg.container && chance(cfg.chance)) extras.push(makeItem(cfg.item));
    } else if (event.subtype === 'horse') {
      for (const cfg of RULES.activityEvents.festivalExtra.horse) {
        if (instance.containerId === cfg.container && chance(cfg.chance)) extras.push(makeItem(cfg.item));
      }
    }
  } else if ((event.type === 'figurine' || event.type === 'collab')
    && ['tool_box', 'express_box'].includes(instance.containerId)) {
    const chanceValue = event.type === 'figurine'
      ? RULES.activityEvents.figurineChance
      : RULES.activityEvents.collabChance;
    if (chance(chanceValue)) {
      const sub = event.type === 'figurine' ? '限定手办' : '联动藏品';
      const pool = LIMITED_ITEMS.filter((item) => item.subCat === sub);
      if (pool.length) extras.push(makeItem(pick(pool).name));
    }
  }
  return extras;
}

function makeAirdropContainer() {
  return {
    key: uid('airdrop'),
    containerId: 'airdrop',
    name: '空投物资',
    poolId: null,
    tier: 'airdrop',
    count: 1,
    taskOnly: false,
    taskTable: false,
    keyRoom: false,
    opened: false,
    items: [],
    empty: false,
  };
}

function rollCombatDamage(run, ranges) {
  if (!ranges) return [0, 0];
  return [rollRange(ranges[0]), rollRange(ranges[1])];
}

const rollCappedDamage = rollCombatDamage;

function fightRoll(run, kind, matchup) {
  const table = RULES.fightTables[kind]?.[matchup];
  if (!table) throw new Error(`未知战斗表: ${kind}/${matchup}`);
  const roll = Math.random();
  let outcome;
  if (roll < table.win) outcome = 'win';
  else if (roll < table.win + table.lose) outcome = 'lose';
  else outcome = 'pause';

  if (outcome === 'lose') {
    addLog(run, '交火落败。', 'bad');
    failRun(run, '交火落败', 'combat');
    return { outcome, flesh: 0, armorDamage: 0, matchup };
  }

  const damageTable = RULES.fightDamage[kind]?.[matchup]?.[outcome];
  const [flesh, armorDamage] = rollCombatDamage(run, damageTable);
  if (outcome === 'win' && flesh + armorDamage >= run.health + run.armor) {
    outcome = 'lose';
    addLog(run, '首判获胜但结算伤害超过当前总状态，判定为失败。', 'bad');
    failRun(run, '交火落败', 'combat');
    return { outcome, flesh, armorDamage, matchup, overturned: true };
  }

  hurt(run, flesh, armorDamage, 'combat');
  if (outcome === 'win') {
    addLog(run, `交火胜利：肉伤 ${flesh} / 甲伤 ${armorDamage}。`, 'good');
  } else {
    addLog(run, `点到为止：肉伤 ${flesh} / 甲伤 ${armorDamage}。`, 'warn');
  }
  return { outcome, flesh, armorDamage, matchup };
}

function resolveBoss(run, locId) {
  const state = run.locations[locId];
  if (!state || !state.boss) return null;
  const config = RULES.boss[run.loadoutId] || RULES.boss.standard;
  const bossName = RULES.boss.name || '赛伊德';
  if (!chance(config.killChance)) {
    addLog(run, `${bossName}先开了枪。`, 'bad');
    state.boss = false;
    failRun(run, `被${bossName}击杀`, 'boss');
    return { killed: false };
  }
  const flesh = rollRange(config.flesh);
  const armor = rollRange(config.armor);
  hurt(run, flesh, armor, 'boss');
  run.bossKilled = true;
  run.bossSpawned = true;
  state.boss = false;
  const box = makeEnemyContainer(RULES.boss.loot, `${bossName}物资`);
  state.containers.push(box);
  addLog(run, `击杀${bossName}：肉伤 ${flesh} / 甲伤 ${armor}。`, 'good');
  return { killed: true, box, flesh, armor };
}

function settleRun(profile, run) {
  const result = run.result || { success: false, reason: '未知结局' };
  const success = Boolean(result.success);
  const bagItems = success ? run.bag.items.slice() : [];
  const safeItems = run.safe.items.slice();
  const brought = [...bagItems, ...safeItems];
  const lostBagCount = success ? 0 : run.bag.items.length;
  const lostBagValue = success
    ? 0
    : run.bag.items.reduce((sum, item) => sum + (item.value || 0), 0);

  if (!success) run.bag.items = [];

  profile.stash.bag.push(...bagItems.map((item) => item.name));
  profile.stash.safe.push(...safeItems.map((item) => item.name));

  profile.stats.matches += 1;
  if (success) {
    profile.stats.extractions += 1;
    profile.stats.damExtractions += 1;
    profile.stats.consecutiveFailures = 0;
    if (!profile.stats.extractionPoints.includes(result.extractionId)) {
      profile.stats.extractionPoints.push(result.extractionId);
    }
    profile.stats.bestExtractionValue = Math.max(
      profile.stats.bestExtractionValue,
      brought.reduce((sum, item) => sum + item.value, 0)
    );
  } else {
    profile.stats.consecutiveFailures = (Number(profile.stats.consecutiveFailures) || 0) + 1;
  }
  // 保险箱物资撤离失败也会带出，大红数量按“实际带出”累计。
  profile.stats.redsBroughtOut += countBigRed(brought);

  const totalValue = brought.reduce((sum, item) => sum + item.value, 0);
  const fishValue = brought.reduce((sum, item) => {
    const def = ITEM_BY_NAME[item.name];
    return sum + (def?.category === '鱼类' ? (def.fishValue || def.value || 0) : 0);
  }, 0);
  if (fishValue) {
    profile.fishCoins = (Number(profile.fishCoins) || 0) + fishValue;
    trackFishCoins(profile);
  }
  const bagValue = bagItems.reduce((sum, item) => sum + item.value, 0);
  const safeValue = safeItems.reduce((sum, item) => sum + item.value, 0);
  const unlocked = checkAchievements(profile, {
    run,
    result,
    brought,
    totalValue,
    success,
  });
  refreshMaxAssets(profile);

  return {
    success,
    reason: result.reason || '',
    extractionName: result.extractionName || '',
    deathSource: result.source || '',
    totalValue,
    fishValue,
    bagValue,
    safeValue,
    bagCount: bagItems.length,
    safeCount: safeItems.length,
    lostBagCount,
    lostBagValue,
    carriedSources: success ? ['bag', 'safe'] : ['safe'],
    brought: brought.map((item) => item.name),
    squadKills: run.squadKills,
    minutes: run.minutes,
    unlocked,
    assets: assetsOf(profile),
  };
}


/* ------------------------------------------------------------------ */
/* 点位状态                                                            */
/* ------------------------------------------------------------------ */

function makeContainerInstance(containerId, options) {
  const def = DATA.CONTAINERS[containerId];
  if (!def) throw new Error(`未知容器: ${containerId}`);
  const opts = options || {};
  return {
    key: uid('box'),
    containerId,
    name: opts.name || def.name,
    poolId: def.poolId,
    tier: def.tier,
    count: opts.count || 1,
    taskOnly: Boolean(opts.taskOnly),
    taskTable: Boolean(opts.taskTable),
    fixedResultCount: Number(opts.fixedResultCount) || 0,
    keyRoom: Boolean(opts.keyRoom),
    opened: false,
    items: [],
    empty: false,
  };
}

function searchMode(run, loc) {
  if (loc.near.includes(run.landingSite)) return 'unsearched';
  if (chance(RULES.search.farUnsearchedChance)) return 'unsearched';
  return chance(RULES.search.residualChance) ? 'residual' : 'empty';
}





function locationSearchLabel(state) {
  if (!state) return '';
  if (state.mode === 'unsearched') return '未搜索';
  if (state.mode === 'residual') return '已搜索 · 有残留';
  return '已搜索 · 已被摸空';
}

function hasLoot(state) {
  if (!state) return false;
  if (state.outdoor) return true;
  if (Array.isArray(state.outdoorExtras) && state.outdoorExtras.length) return true;
  return state.containers.some((container) => !container.opened || container.items.length > 0);
}

function isTaskBoxAvailable(run, locId) {
  const state = run.locations[locId];
  if (!state) return false;
  return state.containers.some((container) => container.taskOnly && !container.opened);
}

function unlockTaskBox(run, locId) {
  const state = ensureLocation(run, locId);
  if (state.containers.some((container) => container.taskOnly)) return;
  const goldPile = run.task.type === 'hard';
  const name = goldPile ? '金币堆 ×15' : '小保险箱 ×15';
  state.containers.push(
    makeContainerInstance(goldPile ? 'gold_pile' : 'small_safe', {
      name,
      count: RULES.task.boxCount,
      taskOnly: true,
      taskTable: true,
      fixedResultCount: goldPile ? 0 : RULES.task.boxCount,
    })
  );
  addLog(run, `${name} 已解锁。`, 'good');
}

/* ------------------------------------------------------------------ */
/* 物资抽取                                                            */
/* ------------------------------------------------------------------ */

function rollContainerItems(instance) {
  if (instance.tier === 'enemy') return rollEnemyItems(instance.loadoutId || instance.containerId.replace('enemy_loot_', ''));
  if (instance.fixedResultCount) {
    const items = [];
    const pool = DATA.POOLS[instance.poolId];
    if (!pool) return items;
    for (let i = 0; i < instance.fixedResultCount; i += 1) {
      const entry = rollItemFromEntries(pool.entries, instance.tier === 'high' ? 'high' : 'low', {
        qualityWeights: RULES.loot.taskQualityWeights,
      });
      if (entry) items.push(makeItem(entry.name));
    }
    return items;
  }
  if (instance.tier === 'task') {
    const items = [];
    for (let i = 0; i < instance.count; i += 1) items.push(...rollContainerItemsOnce(instance));
    return items;
  }
  const items = [];
  if (instance.count > 1) {
    for (let i = 0; i < instance.count; i += 1) items.push(...rollContainerItemsOnce(instance));
    return items;
  }
  return rollContainerItemsOnce(instance);
}

function makeEnemyContainer(loadoutId, name) {
  const nameMap = { knife: '敌方物资_跑刀装', normal: '敌方物资_常规装', assault: '敌方物资_猛攻装', standard: '敌方物资_常规装' };
  return {
    key: uid('enemy'),
    containerId: 'enemy_loot',
    name: name || nameMap[loadoutId] || '敌方物资',
    poolId: null,
    tier: 'enemy',
    count: 1,
    taskOnly: false,
    opened: false,
    items: [],
    empty: false,
    loadoutId,
  };
}

function makeEnemyBackpack(loadoutId, name) {
  const cap = RULES.enemyBackpack[loadoutId] || RULES.enemyBackpack.normal;
  const grid = createGrid(cap.w, cap.h);
  for (const item of rollEnemyItems(loadoutId)) {
    if (!tryPlaceItem(grid, item)) break;
  }
  return {
    key: uid('enemybag'),
    containerId: 'enemy_backpack',
    name: name || `敌方背包：${cap.w}×${cap.h}`,
    width: cap.w,
    height: cap.h,
    capacityLabel: `${cap.w}×${cap.h}`,
    enemyWidth: cap.w,
    enemyHeight: cap.h,
    ownWidth: null,
    ownHeight: null,
    showing: 'enemy',
    poolId: null,
    tier: 'enemy',
    count: 1,
    taskOnly: false,
    opened: true,
    enemyBackpack: true,
    items: grid.items,
    empty: false,
    loadoutId,
  };
}

function capBigRedItems(items, instance) {
  const isBigRed = (item) => item.quality === 'red' && item.w * item.h >= 6;
  const isTaskBox = instance.taskOnly
    && (instance.containerId === 'small_safe' || instance.containerId === 'gold_pile');
  const cap = isTaskBox ? 3 : 1;
  const tier = instance.tier === 'high' ? 'high' : 'low';
  const options = instance.taskTable
    ? { qualityWeights: RULES.loot.taskQualityWeights }
    : null;
  const pool = DATA.POOLS[instance.poolId];
  const eligible = pool
    ? pool.entries.filter((entry) => {
      const def = ITEM_BY_NAME[entry.name];
      return !(def && def.quality === 'red' && def.w * def.h >= 6);
    })
    : [];
  let bigCount = 0;
  return items.map((item) => {
    if (!isBigRed(item)) return item;
    bigCount += 1;
    if (bigCount <= cap) return item;
    if (!eligible.length) return null;
    const replacement = rollItemFromEntries(eligible, tier, options);
    return replacement ? makeItem(replacement.name) : null;
  }).filter(Boolean);
}

function openContainer(run, state, key) {
  const instance = state.containers.find((container) => container.key === key);
  if (!instance || instance.opened) return null;
  instance.opened = true;
  instance.items = instance.containerId === 'airdrop'
    ? rollAirdropItems(run)
    : rollContainerItems(instance);
  instance.items.push(...eventExtraItems(run, instance));
  instance.items = capBigRedItems(instance.items, instance);
  if (instance.taskOnly && !run.task.done) {
    run.task.done = true;
    addLog(run, `标杆任务「${run.task.name}」完成。`, 'good');
  }
  return instance;
}

/* ------------------------------------------------------------------ */
/* 伤害与时间                                                          */
/* ------------------------------------------------------------------ */

function tick(run) {
  run.actions += 1;
  if (run.actions % RULES.time.actionsPerMinute === 0) run.minutes -= 1;
  if (run.minutes <= 0) {
    run.minutes = 0;
    failRun(run, '对局超时', 'timeout');
    return false;
  }
  return true;
}

function spendFishingTime(run, minutes) {
  run.minutes = Math.max(0, run.minutes - (Number(minutes) || 0.5));
  if (run.minutes <= 0) {
    run.minutes = 0;
    failRun(run, '对局超时', 'timeout');
    return false;
  }
  return true;
}

function hurt(run, flesh, armorDamage, source) {
  const armorLoss = Math.max(0, armorDamage);
  const absorbed = Math.min(run.armor, armorLoss);
  run.armor = Math.max(0, run.armor - armorLoss);
  const healthLoss = Math.max(0, flesh - absorbed);
  run.health = Math.max(0, run.health - healthLoss);
  if (run.health <= 0) {
    run.health = 0;
    failRun(run, source === 'ai' ? '被人机枪打倒，血量归零' : '血量归零', source || 'damage');
  }
  return { healthLoss, armorLoss, absorbed };
}

function recover(run) {
  let healed = 0;
  if (run.health < run.healthMax && run.meds > 0) {
    healed = Math.min(run.meds, run.healthMax - run.health);
    run.health += healed;
    run.meds -= healed;
  }
  let repaired = 0;
  let maxLost = 0;
  if (run.armor < run.armorMax && run.repairs > 0) {
    repaired = Math.min(run.repairs, run.armorMax - run.armor);
    run.armor += repaired;
    run.repairs -= repaired;
    const before = run.armorMax;
    run.armorMax = Math.max(1, Math.floor(run.armorMax * (1 - 0.1)));
    run.armor = Math.min(run.armor, run.armorMax);
    maxLost = before - run.armorMax;
  }
  if (healed || repaired) {
    addLog(
      run,
      `整备：回血 ${healed}，修甲 ${repaired}${maxLost ? `（护甲上限 -${maxLost}）` : ''}。`,
      'dim'
    );
  }
  return { healed, repaired, maxLost };
}

function failRun(run, reason, source) {
  if (run.over) return;
  run.over = true;
  run.deathSource = source || 'unknown';
  run.result = {
    success: false,
    reason,
    source: source || 'unknown',
    extractionId: null,
    extractionName: null,
  };
}

function extractRun(run, point) {
  run.over = true;
  run.result = {
    success: true,
    reason: '',
    source: 'extract',
    extractionId: point.id,
    extractionName: point.name,
    droppedBag: point.type === 'drop',
  };
  if (point.type === 'drop') {
    run.bag.items = [];
    addLog(run, '背包已丢弃，只带保险箱撤离。', 'warn');
  }
}

/* ------------------------------------------------------------------ */
/* 战斗                                                                */
/* ------------------------------------------------------------------ */

function loadoutRank(loadoutId) {
  return { knife: 0, standard: 1, assault: 2 }[loadoutId] || 0;
}

function matchupOf(playerLoadout, enemyLoadout) {
  const player = loadoutRank(playerLoadout);
  const enemy = loadoutRank(enemyLoadout);
  if (player === enemy) return 'equal';
  return player > enemy ? 'strong' : 'weak';
}

function killSquad(run, squad) {
  if (!squad || !squad.alive) return;
  squad.alive = false;
  run.kills += 1;
  run.squadKills += 1;
  const name = RULES.loadouts[squad.loadout]?.name || squad.loadout;
  addLog(run, `击倒一支敌方小队（${name}）。`, 'good');
}

function clearAi(run, state) {
  state.ai = false;
}

function checkAi(run, state, mode) {
  if (!state.ai || run.over) return null;
  const shotChance = mode === 'search' ? RULES.ai.searchShotChance : RULES.ai.shotChance;
  if (!chance(shotChance)) return null;
  const flesh = rollRange(RULES.ai.damage.flesh);
  const armorDamage = rollRange(RULES.ai.damage.armor);
  const result = hurt(run, flesh, armorDamage, 'ai');
  addLog(run, `人机枪：肉伤 ${flesh} / 甲伤 ${armorDamage}。`, 'bad');
  if (run.over) return { hit: true, flesh, armorDamage, killed: true, ambush: false };
  const ambush = chance(RULES.ai.counterChance);
  return { hit: true, flesh, armorDamage, killed: false, ambush };
}

function checkRat(run, probability, options) {
  if (!chance(probability == null ? RULES.rat.chance : probability) || run.over) return null;
  const opts = options || {};
  const label = opts.label || '老六';
  const branch = weightedPick(RULES.rat.branches);
  if (opts.markBad) run.badRat = true;
  if (branch.type === 'death') {
    failRun(run, opts.reason || `搜刮时被${label}击杀`, opts.source || 'rat');
    addLog(run, opts.deathLog || `墙角蹲着的${label}先开了枪。`, 'bad');
    return { type: 'death' };
  }
  if (branch.type === 'kill') {
    const flesh = rollRange(branch.flesh);
    hurt(run, flesh, 0, opts.source || 'rat');
    addLog(run, opts.killLog || `反杀${label}，肉伤 ${flesh}。`, 'warn');
    return { type: 'kill', flesh };
  }
  run.health = 1;
  run.bag.items = [];
  addLog(run, opts.rescueLog || `被${label}打倒，队友把你拖了起来：血量 1，背包清空，保险箱保留。`, 'bad');
  return { type: 'rescue' };
}

function rollRatEncounter(run, probability, options) {
  if (!run || run.over) return null;
  if (!chance(probability == null ? RULES.rat.chance : probability)) return null;
  const opts = options || {};
  const enemyLoadout = opts.loadout || (chance(0.5) ? 'knife' : 'standard');
  return {
    type: 'rat',
    label: opts.label || '老六',
    enemyLoadout,
  };
}

function rollEntryEvent(run, locId) {
  const loc = DATA.LOCATION_BY_ID[locId];
  const candidates = [{ type: 'trap' }, { type: 'code' }];
  const squad = run.squads.find((entry) => entry.alive && entry.locationId === locId);
  if (squad) {
    candidates.push({ type: 'clash', squad });
    candidates.push({ type: 'sneak', squad });
  } else {
    const adjacent = run.squads.find(
      (entry) => entry.alive && loc.adj.includes(entry.locationId)
    );
    if (adjacent) candidates.push({ type: 'tail', squad: adjacent });
  }
  if (!chance(RULES.entryEvents.chance)) return { type: null };
  return pick(candidates);
}

function isCoreLocation(locId) {
  return RULES.coreArea.locations.includes(locId);
}

function rollCoreActionEvent(run) {
  if (!run || run.over || !isCoreLocation(run.position)) return null;
  if (!chance(RULES.coreArea.actionEventChance)) return null;
  return chance(RULES.coreArea.actionEventSplit.counter) ? 'counter' : 'rat';
}

function rollEncounter(run, locId) {
  const loc = DATA.LOCATION_BY_ID[locId];
  const squad = run.squads.find((entry) => entry.alive && entry.locationId === locId);
  if (squad) {
    const roll = Math.random();
    if (roll < RULES.encounter.fight) return { type: 'clash', squad };
    if (roll < RULES.encounter.fight + RULES.encounter.sneak) return { type: 'sneak', squad };
    return { type: null, squad };
  }
  const adjacentSquad = run.squads.find(
    (entry) => entry.alive && loc.adj.includes(entry.locationId)
  );
  if (adjacentSquad && chance(RULES.encounter.tailChance)) {
    return { type: 'tail', squad: adjacentSquad };
  }
  return { type: null };
}

function nearbySquads(run, locId) {
  const loc = DATA.LOCATION_BY_ID[locId];
  return run.squads.filter((squad) => squad.alive && loc.near.includes(squad.site));
}

function ambushFallbackTarget(run, locId) {
  const alive = run.squads.filter((squad) => squad.alive);
  if (alive.length) return pick(alive);
  const loc = DATA.LOCATION_BY_ID[locId];
  const guest = {
    id: `sq_ambush_${Date.now()}`,
    loadout: pick(['knife', 'standard', 'assault']),
    site: loc ? loc.name : locId,
    locationId: locId,
    alive: true,
  };
  run.squads.push(guest);
  return guest;
}

function ambushChance(waitRounds) {
  return Math.min(
    RULES.ambush.maxSuccess,
    RULES.ambush.baseSuccess + waitRounds * RULES.ambush.perWait
  );
}

function rollAmbushOpponent(playerLoadout) {
  const entry = weightedPick(RULES.ambush.opponent);
  if (entry.type === 'equal') {
    return { type: 'equal', loadout: playerLoadout, name: '旗鼓相当的小队' };
  }
  if (entry.type === 'runt') {
    return { type: 'runt', loadout: 'knife', name: '烂仔队' };
  }
  return { type: 'assault', loadout: 'assault', name: '全装猛攻哥' };
}

/* ------------------------------------------------------------------ */
/* 任务与撤离                                                          */
/* ------------------------------------------------------------------ */

function bossActionFor(run, locId) {
  const state = run.locations[locId];
  if (!state || !state.boss) return null;
  return { id: 'boss', label: `击杀 BOSS ${RULES.boss.name || '赛伊德'}` };
}

function taskActionFor(run, locId) {
  const task = run.task;
  if (!task) return null;
  if (run.mapId === 'longbow') {
    if (locId === RULES.task.board && !task.accepted) {
      return { id: 'accept', label: `接取标杆任务 · ${task.name}` };
    }
    if (!task.accepted || task.done) return null;
    if (task.step === 0 && locId === RULES.task.hold) {
      return { id: 'hold', label: '驻守（消耗 3 分钟）' };
    }
    if (task.step === 1 && locId === RULES.task.place) {
      return { id: 'place', label: '放置炮弹（消耗 3 分钟）' };
    }
    return null;
  }
  if (locId === '标杆任务点' && !task.accepted) {
    return { id: 'accept', label: `接取标杆任务 · ${task.name}` };
  }
  if (!task.accepted || task.done) return null;
  if (task.type === 'hard' && task.step === 0 && locId === '工地(中部)') {
    return { id: 'switch', label: '打开井盖开关' };
  }
  if (task.type === 'wall' && task.step === 0 && locId === '金库保险点') {
    return { id: 'vault', label: '打开金库门闸' };
  }
  if (task.type === 'hard' && task.step === 1 && locId === '金库保险点') {
    return { id: 'vault', label: '打开金库门闸' };
  }
  return null;
}

function acceptTask(run) {
  run.task.accepted = true;
  addLog(run, `接取标杆任务：${run.task.name}。`, 'good');
}

function applyTaskStep(run, locId) {
  const action = taskActionFor(run, locId);
  if (!action) return null;
  if (action.id === 'accept') {
    acceptTask(run);
    return { id: 'accept' };
  }
  if (run.mapId === 'longbow') {
    if (action.id === 'hold') {
      run.minutes = Math.max(0, run.minutes - 3);
      run.task.step = 1;
      addLog(run, '驻守完成，前往储藏站放置炮弹。', 'good');
      return { id: 'hold', step: run.task.step };
    }
    if (action.id === 'place') {
      run.minutes = Math.max(0, run.minutes - 3);
      run.task.step = 2;
      run.task.done = true;
      const rewardState = ensureLocation(run, RULES.task.reward);
      for (const entry of RULES.task.rewardContainers || []) {
        const def = DATA.CONTAINERS[entry.id];
        if (!def) continue;
        const count = Number(entry.count) || 1;
        rewardState.containers.push(makeContainerInstance(entry.id, {
          count,
          name: count > 1 ? `${def.name}×${count}` : def.name,
        }));
      }
      addLog(run, '铁穹行动完成，请到储藏站内部获取奖励。', 'good');
      return { id: 'place', step: run.task.step };
    }
  }
  run.task.step += 1;
  if (action.id === 'switch') {
    addLog(run, '井盖开关已打开。', 'good');
  } else {
    addLog(run, '金库门闸已打开。', 'good');
    unlockTaskBox(run, locId);
  }
  return { id: action.id, step: run.task.step };
}

function gateActionFor(run, locId) {
  if (run.mapId === 'longbow' && locId === '超星车站' && !run.gates.train) {
    return { id: 'train', label: '拉下超星车站闸门' };
  }
  if (locId === '行政西楼' && !run.gates.west) return { id: 'west', label: '拉下行政西楼闸门' };
  if (locId === '大变电站' && !run.gates.east) return { id: 'east', label: '拉下大变电站闸门' };
  return null;
}

function pullGate(run, gateId) {
  run.gates[gateId] = true;
  const labels = { west: '行政西楼', east: '大变电站', train: '超星车站' };
  if (gateId === 'train') {
    const station = ensureLocation(run, '超星车站');
    if (!station.containers.some((container) => container.containerId === 'big_safe' && !container.taskOnly)) {
      station.containers.push(makeContainerInstance('big_safe', { name: '免费大保险箱' }));
      addLog(run, '超星车站拉闸完成，站内出现免费大保险箱。', 'good');
    }
  }
  addLog(run, `${labels[gateId] || gateId}闸门已拉下。`, 'good');
}

function extractionStatus(run, point) {
  if (point.type === 'zone') {
    if (run.landingZone === point.bannedZone) {
      return { allowed: false, reason: '本局落地分区为本区，禁止使用' };
    }
    return { allowed: true, reason: '' };
  }
  if (point.type === 'task') {
    return run.task.done
      ? { allowed: true, reason: '' }
      : { allowed: false, reason: `${run.task.name || '标杆任务'}尚未完成` };
  }
  if (point.type === 'gate') {
    const gateKey = point.gateKey;
    const open = gateKey ? Boolean(run.gates[gateKey]) : (run.gates.west || run.gates.east);
    return open
      ? { allowed: true, reason: '' }
      : { allowed: false, reason: gateKey === 'train' ? '超星车站尚未拉闸' : '行政西楼或大变电站尚未拉闸' };
  }
  if (point.type === 'drop') {
    const bannedZone = point.bannedZone || 'west';
    if (run.landingZone === bannedZone) {
      return { allowed: false, reason: '本局落地分区为本区，禁止使用' };
    }
    return { allowed: true, reason: '撤离时丢弃全部背包物资' };
  }
  if (point.type === 'bagLimit') {
    if (run.landingZone === 'east') {
      return { allowed: false, reason: '本局落地分区为东区，禁止使用' };
    }
    return run.bag.items.length <= point.limit
      ? { allowed: true, reason: '' }
      : { allowed: false, reason: `背包内还有 ${run.bag.items.length} 件物资（上限 ${point.limit}）` };
  }
  return { allowed: false, reason: '未知撤离点' };
}

function canSpendExtractionTime(run) {
  return run.minutes >= RULES.time.extractionMinutes;
}

function spendExtractionTime(run) {
  run.minutes = Math.max(0, run.minutes - RULES.time.extractionMinutes);
  return run.minutes;
}

function extractionList(run) {
  return RULES.extraction.map((point) => ({
    ...point,
    ...extractionStatus(run, point),
  }));
}

/* ------------------------------------------------------------------ */
/* 结算                                                                */
/* ------------------------------------------------------------------ */

function countBigRed(items) {
  return items.filter((item) => {
    const def = ITEM_BY_NAME[item.name];
    const width = def ? def.w : item.w;
    const height = def ? def.h : item.h;
    return item.quality === 'red' && ((width === 3 && height === 3) || (width === 3 && height === 4));
  }).length;
}

const ACHIEVEMENT_CHECKS = {
  rookie: ({ profile }) => profile.stats.extractions >= 1,
  skilled: ({ profile }) => profile.stats.extractions >= 10,
  'dam-home': ({ profile }) => profile.stats.damExtractions >= 10,
  'know-when': ({ success, totalValue }) => success && totalValue >= 1000000,
  'big-red': ({ brought }) => brought.some((item) => item.value >= 1000000),
  'full-barn': ({ success, totalValue }) => success && totalValue >= 3000000,
  'wrong-love': ({ brought }) => brought.some((item) => item.name === '非洲之心'),
  rich: ({ profile }) => assetsOf(profile) > 10000000,
  richer: ({ profile }) => assetsOf(profile) > 100000000,
  collector: ({ profile }) =>
    COLLECTIBLE_RED.every((item) => profile.collection.includes(item.name)),
  'human-defeat': ({ success, result }) => !success && result.source === 'ai',
  genius: ({ run }) => run.squadKills >= 4,
  'clear-map': ({ run }) => run.squadKills >= 5,
  'extract-all': ({ profile }) =>
    RULES.extraction.every((point) => profile.stats.extractionPoints.includes(point.id)),
  'trap-boss': ({ success, result }) => !success && result.source === 'boss',
  'trap-three': ({ run }) => (run.trapCount || 0) >= 3,
  'detect-fail': ({ success, run }) => !success && Boolean(run.detectionFailed),
  'premium-rat': ({ run }) => Boolean(run.premiumRat),
  'bad-rat': ({ run }) => Boolean(run.badRat),
  'justice-camp': ({ success, run }) => !success && Boolean(run.justiceFailed),
  'card-five': ({ success, brought }) =>
    success && brought.filter((item) => ITEM_BY_NAME[item.name]?.category === '房卡').length >= 5,
  'unlucky-three': ({ profile }) => profile.stats.consecutiveFailures >= 3,
  'all-red': ({ success, brought }) =>
    success && brought.length > 0 && brought.every((item) => item.quality === 'red'),
  'knife-code-kill': ({ run }) => Boolean(run.knifeCodeKill),
  'raven-limited': ({ run }) => Boolean(run.ravenLimited),
  'raven-gone': ({ run }) => Boolean(run.ravenGone),
  'limited-out': ({ success, brought }) =>
    success && brought.some((item) => ITEM_BY_NAME[item.name]?.category === '限定藏品'),
  'slot-play': ({ slotPlayed }) => Boolean(slotPlayed),
  'slot-win': ({ slotWon }) => Boolean(slotWon),
  'spend-1e': ({ profile }) => (Number(profile.stats.spentTotal) || 0) >= 100000000,
  'slot-pad': ({ slotPad }) => Boolean(slotPad),
  'cyber-cat': ({ success, brought }) =>
    success && brought.filter((item) => ITEM_BY_NAME[item.name]?.category === '鱼类').length >= 5,
  'fish-seller': ({ profile }) =>
    Math.max(Number(profile.fishCoins) || 0, Number(profile.stats.maxFishCoins) || 0) >= 300000,
  'rod-collector': ({ profile }) =>
    ['beginner', 'lure', 'float', 'carbon'].every((id) => (profile.rods || []).includes(id)),
  'fishing-bum': ({ success, brought }) =>
    success && brought.length > 0 && brought.every((item) => ITEM_BY_NAME[item.name]?.category === '鱼类'),
  'jeremy-wade': ({ profile }) =>
    FISH_ITEMS.every((item) => profile.collection.includes(item.name)),
  'king-of-kings': ({ profile, brought }) => {
    const names = new Set(OUT_OF_PRINT_ITEMS.map((item) => item.name));
    if ((brought || []).some((item) => names.has(item.name))) return true;
    return [...profile.warehouse, ...profile.stash.bag, ...profile.stash.safe, ...profile.collection]
      .some((name) => names.has(name));
  },
  'valley-master': ({ profile }) =>
    ['鱼月徽权杖首', '阿尤尔咖啡机'].every((name) => profile.collection.includes(name)),
};

function checkAchievements(profile, context) {
  const unlocked = [];
  for (const achievement of RULES.achievements) {
    if (profile.achievements[achievement.id]) continue;
    const check = ACHIEVEMENT_CHECKS[achievement.id];
    if (!check) continue;
    let passed = false;
    try {
      passed = Boolean(check({ ...context, profile }));
    } catch (error) {
      passed = false;
    }
    if (passed) {
      profile.achievements[achievement.id] = Date.now();
      unlocked.push(achievement);
    }
  }
  return unlocked;
}

function checkProfileAchievements(profile) {
  return checkAchievements(profile, {
    profile,
    success: false,
    result: {},
    brought: [],
    totalValue: 0,
    run: { squadKills: 0 },
  });
}

/* ------------------------------------------------------------------ */
/* 收藏 / 交易                                                         */
/* ------------------------------------------------------------------ */

function collectibleRedItems(profile) {
  const names = [...profile.stash.bag, ...profile.stash.safe].filter((name) => {
    const item = ITEM_BY_NAME[name];
    return item && item.quality === 'red' && item.category !== '房卡'
      && item.category !== '限定藏品' && item.category !== '绝版藏品' && item.category !== '鱼类'
      && item.subCat !== '地区限定藏品'
      && !profile.collection.includes(name);
  });
  return [...new Set(names)];
}

function collectibleLimitedItems(profile) {
  const names = [...profile.stash.bag, ...profile.stash.safe].filter((name) => {
    const item = ITEM_BY_NAME[name];
    return item && item.category === '限定藏品' && !profile.collection.includes(name);
  });
  return [...new Set(names)];
}

function collectibleFishItems(profile) {
  const names = [...profile.stash.bag, ...profile.stash.safe].filter((name) => {
    const item = ITEM_BY_NAME[name];
    return item && item.category === '鱼类' && !profile.collection.includes(name);
  });
  return [...new Set(names)];
}

function collectibleOutItems(profile) {
  const names = [...profile.stash.bag, ...profile.stash.safe].filter((name) => {
    const item = ITEM_BY_NAME[name];
    return item && item.category === '绝版藏品' && !profile.collection.includes(name);
  });
  return [...new Set(names)];
}

function collectibleRegionItems(profile) {
  const names = [...profile.stash.bag, ...profile.stash.safe].filter((name) => {
    const item = ITEM_BY_NAME[name];
    return item && item.subCat === '地区限定藏品' && !profile.collection.includes(name);
  });
  return [...new Set(names)];
}

function fishingConfig() {
  return RULES.fishing || null;
}

function trackFishCoins(profile) {
  profile.stats.maxFishCoins = Math.max(
    Number(profile.stats.maxFishCoins) || 0,
    Number(profile.fishCoins) || 0
  );
}

function canFishAt(run, locId) {
  const config = fishingConfig();
  if (!config || !locId) return false;
  return (config.locations || []).includes(locId);
}

function fishingRods(profile) {
  const config = fishingConfig();
  if (!config) return [];
  const owned = new Set(profile.rods || ['beginner']);
  return (config.rods || []).map((rod) => ({ ...rod, owned: owned.has(rod.id) }));
}

function rollCatchFish(run, rodId) {
  const config = fishingConfig();
  const rod = (config?.rods || []).find((entry) => entry.id === rodId);
  if (!rod) return null;
  let pool = FISH_ITEMS.filter((item) => (rod.fish || []).includes(item.name));
  if (!pool.length) pool = FISH_ITEMS.slice();
  const habitat = config.habitats || {};
  pool = pool.filter((item) => {
    const places = habitat[item.name];
    return !places || places === 'all' || (Array.isArray(places) && places.includes(run.position));
  });
  if (!pool.length) pool = FISH_ITEMS.slice();
  const quality = weightedPick([
    { quality: 'purple', weight: 0.4 },
    { quality: 'gold', weight: 0.4 },
    { quality: 'red', weight: 0.2 },
  ]).quality;
  let candidates = pool.filter((item) => item.quality === quality);
  if (!candidates.length) candidates = pool;
  if (quality === 'red') {
    const sizeRoll = weightedPick([
      { bucket: 'small', weight: 0.6 },
      { bucket: 'medium', weight: 0.3 },
      { bucket: 'large', weight: 0.1 },
    ]).bucket;
    const cells = (item) => item.w * item.h;
    const filtered = candidates.filter((item) => {
      if (sizeRoll === 'small') return cells(item) <= 3;
      if (sizeRoll === 'medium') return cells(item) > 3 && cells(item) < 9;
      return cells(item) >= 9;
    });
    if (filtered.length) candidates = filtered;
  }
  return pick(candidates);
}

function buyRod(profile, rodId) {
  const rod = (fishingConfig()?.rods || []).find((entry) => entry.id === rodId);
  if (!rod) return { ok: false, message: '没有这根鱼竿' };
  if (rod.owned || (profile.rods || []).includes(rod.id)) {
    return { ok: false, message: '已经拥有这根鱼竿了' };
  }
  if ((profile.fishCoins || 0) < rod.cost) {
    return { ok: false, message: `鱼币不足，需要 ${rod.cost}` };
  }
  trackFishCoins(profile);
  profile.fishCoins -= rod.cost;
  profile.rods = [...new Set([...(profile.rods || ['beginner']), rod.id])];
  return { ok: true, rod, unlocked: checkProfileAchievements(profile) };
}

function sellFishFromBag(profile, run, name) {
  const index = run.bag.items.findIndex((item) => item.name === name);
  if (index < 0) return { ok: false, message: '背包里没有这条鱼' };
  const def = ITEM_BY_NAME[name];
  if (!def || def.category !== '鱼类') return { ok: false, message: '这不是鱼类物资' };
  run.bag.items.splice(index, 1);
  const value = def.fishValue || def.value;
  profile.fishCoins = (Number(profile.fishCoins) || 0) + value;
  trackFishCoins(profile);
  return { ok: true, name, value, unlocked: checkProfileAchievements(profile) };
}

const EXCHANGE_ITEMS = {
  '黄金鸟窝': 50000000,
  '音乐家鸟窝': 50000000,
  '阿萨拉口风琴': 20000000,
  '阿萨拉一号': 30000000,
};

function exchangeOutItem(profile, name) {
  const cost = EXCHANGE_ITEMS[name];
  if (!cost) return { ok: false, message: '这个商品不能兑换' };
  if ((profile.fishCoins || 0) < cost) {
    return { ok: false, message: `鱼币不足，需要 ${cost}` };
  }
  trackFishCoins(profile);
  profile.fishCoins -= cost;
  profile.warehouse.push(name);
  return { ok: true, name, cost, unlocked: checkProfileAchievements(profile) };
}

function moveToCollection(profile, names) {
  const allowed = names.filter((name) => {
    const item = ITEM_BY_NAME[name];
    return isCollectibleDef(item) && !profile.collection.includes(name);
  });
  profile.collection.push(...allowed);
  for (const name of allowed) {
    let index = profile.stash.bag.indexOf(name);
    if (index >= 0) {
      profile.stash.bag.splice(index, 1);
      continue;
    }
    index = profile.stash.safe.indexOf(name);
    if (index >= 0) profile.stash.safe.splice(index, 1);
  }
  const unlocked = checkAchievements(profile, {
    profile,
    success: false,
    result: {},
    brought: [],
    totalValue: 0,
    run: { squadKills: 0 },
  });
  refreshMaxAssets(profile);
  return { moved: allowed, unlocked };
}

function sellAll(profile) {
  const names = [...profile.stash.bag, ...profile.stash.safe];
  const total = names.reduce((sum, name) => sum + (ITEM_BY_NAME[name]?.value || 0), 0);
  const fishTotal = names.reduce((sum, name) => {
    const item = ITEM_BY_NAME[name];
    return sum + (item?.category === '鱼类' ? (item.fishValue || item.value || 0) : 0);
  }, 0);
  profile.cash += Math.max(0, total - fishTotal);
  profile.fishCoins = (Number(profile.fishCoins) || 0) + fishTotal;
  trackFishCoins(profile);
  profile.stash.bag = [];
  profile.stash.safe = [];
  refreshMaxAssets(profile);
  const unlocked = checkAchievements(profile, {
    profile,
    success: false,
    result: {},
    brought: [],
    totalValue: 0,
    run: { squadKills: 0 },
  });
  return { count: names.length, total: total - fishTotal, fishTotal, names, unlocked };
}

function sellStashItem(profile, name) {
  const def = ITEM_BY_NAME[name];
  if (!def) return { ok: false, message: '没有这件物资' };
  let index = profile.stash.bag.indexOf(name);
  let place = 'bag';
  if (index < 0) {
    index = profile.stash.safe.indexOf(name);
    place = 'safe';
  }
  if (index < 0) return { ok: false, message: '仓库里没有这件物资' };
  profile.stash[place].splice(index, 1);
  if (def.category === '鱼类') {
    const value = def.fishValue || def.value;
    profile.fishCoins = (Number(profile.fishCoins) || 0) + value;
    trackFishCoins(profile);
    return { ok: true, name, value, fish: true, unlocked: checkProfileAchievements(profile) };
  }
  profile.cash += def.value;
  refreshMaxAssets(profile);
  return { ok: true, name, value: def.value };
}

function ravenLevelOf(item) {
  if (!item) return 0;
  if (item.category === '限定藏品') return 7;
  const cells = item.w * item.h;
  if (item.quality === 'purple') return cells < 6 ? 1 : 2;
  if (item.quality === 'gold') return cells < 6 ? 3 : 4;
  if (item.quality === 'red') return cells < 6 ? 5 : 6;
  return 0;
}

function ravenVariant(level) {
  const def = RULES.raven.levels.find((entry) => entry.id === level);
  if (!def) return null;
  let pool = LIMITED_ITEMS;
  if (!def.limited) {
    pool = DATA.ITEMS.filter((item) => {
      if (item.category === '限定藏品' || item.category === '房卡' || item.category === '鱼类' || item.category === '绝版藏品' || item.subCat === '地区限定藏品') return false;
      if (item.quality !== def.quality) return false;
      const cells = item.w * item.h;
      if (def.maxCells && cells > def.maxCells) return false;
      if (def.minCells && cells < def.minCells) return false;
      return true;
    });
  }
  return pool.length ? pick(pool) : null;
}

function ravenGamble(item) {
  const level = ravenLevelOf(item);
  if (!level) return { ok: false, message: '这件物资无法开赌' };
  if (level === 7) return { ok: false, message: '限定藏品已是最上级' };
  const table = RULES.raven.outcomes[level];
  const roll = Math.random();
  let outcome = 'up';
  if (roll < (table.up || 0)) outcome = 'up';
  else if (roll < (table.up || 0) + (table.down || 0)) outcome = 'down';
  else if (roll < (table.up || 0) + (table.down || 0) + (table.gone || 0)) outcome = 'gone';
  if (outcome === 'gone') {
    return { ok: true, outcome, message: '等我回来！' };
  }
  const targetLevel = outcome === 'up' ? level + 1 : level - 1;
  const variant = ravenVariant(targetLevel);
  if (!variant) return { ok: true, outcome: 'none', message: '没有合适的升级物资' };
  return {
    ok: true,
    outcome,
    message: outcome === 'up' ? '啊！啊！恭喜发财！' : '没心肝，倒霉蛋！',
    item: makeItem(variant.name),
  };
}

function spinSlot(profile) {  if (!profile) return { ok: false, message: '档案不存在' };
  const cost = RULES.slot.cost;
  if (profile.cash < cost) {
    return { ok: false, code: 'insufficient', message: `游玩需要 ${cost} 哈夫币。` };
  }
  profile.cash -= cost;
  profile.stats.spentTotal = (Number(profile.stats.spentTotal) || 0) + cost;
  profile.stats.slotPlays = (Number(profile.stats.slotPlays) || 0) + 1;
  const reels = Array.from({ length: RULES.slot.reels }, () => randomInt(1, RULES.slot.symbols));
  const win = reels.every((value) => value === reels[0]);
  const playsForCheck = profile.stats.slotPlays;
  let prize = null;
  if (win) {
    const pool = LIMITED_ITEMS;
    if (pool.length) {
      prize = pick(pool);
      profile.warehouse.push(prize.name);
    }
    profile.stats.slotWins = (Number(profile.stats.slotWins) || 0) + 1;
    profile.stats.slotPlays = 0;
  }
  const unlocked = checkAchievements(profile, {
    profile,
    slotPlayed: true,
    slotWon: win,
    slotPad: playsForCheck > 20,
    success: false,
    result: {},
    brought: [],
    totalValue: 0,
    run: { squadKills: 0 },
  });
  refreshMaxAssets(profile);
  return { ok: true, cost, reels, win, prize, plays: profile.stats.slotPlays, unlocked };
}

function bankruptcy(profile) {
  const hasLoot = stashCount(profile) > 0;
  const assets = assetsOf(profile);
  if (hasLoot) {
    return { ok: false, code: 'has-loot', message: '请先卖完物资再说吧。' };
  }
  if (assets >= RULES.economy.bankruptcyThreshold) {
    return { ok: false, code: 'not-broke', message: '本选项仅限破产玩家使用，狗大户请自觉离开。' };
  }
  profile.cash = RULES.economy.bankruptcyGrant;
  refreshMaxAssets(profile);
  return {
    ok: true,
    code: 'granted',
    message: '可怜的破产玩家啊，拿去猛攻一把吧。',
    granted: RULES.economy.bankruptcyGrant,
  };
}

/* ------------------------------------------------------------------ */
/* 查询                                                                */
/* ------------------------------------------------------------------ */

function bagValue(run) {
  return gridValue(run.bag);
}

function safeValue(run) {
  return gridValue(run.safe);
}

function bagCount(run) {
  return run.bag.items.length;
}

function situationOf(run) {
  return RULES.situations[run.situation];
}

function achievementList(profile) {
  return RULES.achievements
    .map((achievement) => ({
      ...achievement,
      unlocked: Boolean(profile.achievements[achievement.id]),
      unlockedAt: profile.achievements[achievement.id] || null,
    }))
    .sort((a, b) => {
      if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
      if (a.unlocked && b.unlocked) return a.unlockedAt - b.unlockedAt;
      return 0;
    });
}

function recordStats(profile) {
  const matches = profile.stats.matches;
  const extractions = profile.stats.extractions;
  return {
    maxAssets: profile.stats.maxAssets,
    redsBroughtOut: profile.stats.redsBroughtOut,
    matches,
    extractions,
    rate: matches ? (extractions / matches) * 100 : 0,
  };
}

const Engine = {
  RULES,
  DATA,
  MAPS,
  activateMap,
  activeMapId: () => activeMapId,
  randomInt,
  pick,
  shuffle,
  weightedPick,
  chance,
  rollRange,
  createGrid,
  gridCells,
  gridUsed,
  gridValue,
  findSpot,
  makeItem,
  addItemToGrid,
  gridFullFor,
  cloneGrid,
  canPlaceAt,
  removeItemFromGrid,
  placeItemAt,
  placeItemAuto,
  moveInventoryItem,
  moveWithinGrid,
  discardInventoryItem,
  discardStagingByQuality,
  rotateItem,
  stagingValue,
  clearStaging,
  defaultProfile,
  normalizedProfile,
  stashValue,
  collectionValue,
  warehouseValue,
  warehouseCount,
  depositStashToWarehouse,
  sellWarehouseItem,
  warehouseToCollection,
  assetsOf,
  stashCount,
  refreshMaxAssets,
  loadSave,
  importSavePayload,
  writeSave,
  clearSave,
  createRun,
  addLog,
  ensureLocation,
  makeContainerInstance,
  searchMode,
  locationSearchLabel,
  hasLoot,
  isTaskBoxAvailable,
  unlockTaskBox,
  rollItemFromEntries,
  rollContainerItems,
  rollEnemyItems,
  makeEnemyContainer,
  makeEnemyBackpack,
  rollAirdropItems,
  makeAirdropContainer,
  eventExtraItems,
  openContainer,
  tick,
  spendFishingTime,
  hurt,
  rollCombatDamage,
  rollCappedDamage,
  recover,
  failRun,
  extractRun,
  matchupOf,
  fightRoll,
  killSquad,
  clearAi,
  checkAi,
  RED_ITEMS,
  GOLD_ITEMS,
  BLUE_ITEMS,
  CARD_ITEMS,
  COLLECTIBLE_RED,
  LIMITED_ITEMS,
  REGION_LIMITED_ITEMS,
  ravenLevelOf,
  ravenVariant,
  ravenGamble,
  spinSlot,
  activityEventLabel,
  makeKeyCard,
  keyPouchCards,
  availableKeyCards,
  depositKeyCard,
  keyRoomDefs,
  keyRoomForCard,
  keyRoomActionFor,
  initKeyRooms,
  consumeKeyCard,
  openKeyRoom,
  rollEntryEvent,
  isCoreLocation,
  rollCoreActionEvent,
  checkRat,
  rollRatEncounter,
  rollEncounter,
  nearbySquads,
  ambushFallbackTarget,
  ambushChance,
  rollAmbushOpponent,
  taskActionFor,
  acceptTask,
  applyTaskStep,
  bossActionFor,
  resolveBoss,
  gateActionFor,
  pullGate,
  extractionStatus,
  extractionList,
  canSpendExtractionTime,
  spendExtractionTime,
  countBigRed,
  settleRun,
  checkAchievements,
  collectibleRedItems,
  collectibleLimitedItems,
  collectibleFishItems,
  collectibleOutItems,
  collectibleRegionItems,
  fishingConfig,
  canFishAt,
  fishingRods,
  rollCatchFish,
  buyRod,
  sellFishFromBag,
  exchangeOutItem,
  EXCHANGE_ITEMS,
  moveToCollection,
  sellAll,
  sellStashItem,
  bankruptcy,
  bagValue,
  safeValue,
  bagCount,
  situationOf,
  achievementList,
  recordStats,
  ACHIEVEMENT_CHECKS,
};

if (typeof window !== 'undefined') window.Engine = Engine;
if (typeof module !== 'undefined' && module.exports) module.exports = Engine;
