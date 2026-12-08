'use strict';

/* 由 tools/item-catalog-v4.json 生成 js/data.js。
 * 运行：node tools/build-v4-data.js
 *
 * 本次更新把物资统一为 9 个大类，并把容器改为按大类抽取；
 * 点位容器来源为「点位搜索容器更新.txt」。
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const CATALOG_PATH = path.join(__dirname, 'item-catalog-v4.json');
const DATA_PATH = path.join(ROOT, 'js', 'data.js');

const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
const oldData = require(DATA_PATH);

const CATEGORIES = catalog.categories.slice();
const ITEMS = catalog.items
  .filter((item) => item.name !== '营养粥罐头')
  .map((item, index) => ({
  id: `it_${String(index + 1).padStart(3, '0')}`,
  name: item.name,
  quality: item.quality,
  value: Number(item.value),
  fishValue: Number(item.fishValue) || 0,
  w: Number(item.w),
  h: Number(item.h),
  category: item.category,
  subCat: item.subCat || item.category,
  map: item.map || 'dam',
  image: item.image ? `./${item.image.replace(/^\.?\//, '')}` : '',
}));

const CONTAINER_SPECS = [
  { id: 'big_safe', name: '大保险', aliases: ['大保险箱', '免费大保险'], tier: 'high', categories: ['工艺藏品'], rolls: [2, 4] },
  { id: 'small_safe', name: '小保险', aliases: ['小保险箱', '免费小保险', '手提保险箱', '小保险箱 x15', '金币堆'], tier: 'high', categories: ['工艺藏品'], rolls: [2, 4] },
  { id: 'pc', name: '电脑', aliases: ['电脑机箱'], tier: 'low', categories: ['电子物品', '资料情报'], rolls: [2, 4] },
  { id: 'pc_case', name: '电脑机箱', aliases: ['机箱'], tier: 'low', categories: ['电子物品', '资料情报'], rolls: [2, 4] },
  { id: 'server', name: '服务器', aliases: [], tier: 'low', categories: ['电子物品'], rolls: [2, 4] },
  { id: 'tool_box', name: '工具盒', aliases: ['工具箱'], tier: 'low', categories: ['电子物品', '能源材料', '工具材料'], rolls: [2, 4] },
  { id: 'backpack', name: '登山包', aliases: ['背包'], tier: 'low', categories: ['工艺藏品', '电子物品', '能源材料', '医疗道具', '工具材料', '家具物品'], rolls: [2, 4] },
  { id: 'weapon_box', name: '武器箱', aliases: [], tier: 'low', categories: ['工具材料'], rolls: [2, 4] },
  { id: 'ammo_box', name: '弹药箱', aliases: [], tier: 'low', categories: ['能源材料', '工具材料'], rolls: [2, 4] },
  { id: 'tool_cabinet', name: '工具柜', aliases: ['工具箱柜'], tier: 'low', categories: ['能源材料', '医疗道具', '工具材料'], rolls: [2, 4] },
  { id: 'lab_coat', name: '实验服', aliases: ['白衣服'], tier: 'low', categories: ['工艺藏品', '电子物品', '资料情报', '医疗道具', '家具物品'], rolls: [2, 4], emptyChance: 0.2 },
  { id: 'large_tool_box', name: '大工具盒', aliases: [], tier: 'low', categories: ['电子物品', '能源材料', '工具材料'], rolls: [2, 4] },
  { id: 'medical_bag', name: '医疗包', aliases: [], tier: 'low', categories: ['医疗道具'], rolls: [2, 4] },
  { id: 'medical_pile', name: '医疗物资堆', aliases: ['物资医疗堆'], tier: 'high', categories: ['医疗道具'], rolls: [2, 4] },
  { id: 'travel_bag', name: '旅行袋', aliases: [], tier: 'low', categories: ['资料情报', '医疗道具', '工具材料', '家具物品'], rolls: [2, 4] },
  { id: 'suitcase', name: '手提箱', aliases: [], tier: 'low', categories: ['工艺藏品'], rolls: [2, 4] },
  { id: 'storage_locker', name: '储物柜', aliases: ['储物箱'], tier: 'low', categories: ['电子物品', '资料情报', '医疗道具', '家具物品'], rolls: [2, 4] },
  { id: 'premium_box', name: '高级储物箱', aliases: ['高级储物柜'], tier: 'low', categories: ['电子物品', '资料情报', '能源材料', '医疗道具', '家具物品'], rolls: [2, 4] },
  { id: 'drawer', name: '抽屉柜', aliases: ['抽屉'], tier: 'low', categories: ['工艺藏品', '资料情报', '医疗道具', '家具物品'], rolls: [2, 4] },
  { id: 'express_box', name: '快递箱', aliases: ['快递盒'], tier: 'low', categories: ['能源材料', '医疗道具', '工具材料', '家具物品'], rolls: [2, 4] },
  { id: 'air_storage', name: '航空箱', aliases: ['航空储物箱'], tier: 'high', categories: ['电子物品', '资料情报', '能源材料', '医疗道具', '工具材料', '家具物品'], rolls: [2, 4] },
  { id: 'field_box', name: '野外物资箱', aliases: [], tier: 'low', categories: ['电子物品', '能源材料', '医疗道具', '工具材料'], rolls: [2, 4] },
  { id: 'bird_egg', name: '鸟窝', aliases: ['鸟蛋'], tier: 'low', categories: ['工艺藏品', '电子物品', '资料情报', '能源材料', '医疗道具', '工具材料', '家具物品'], rolls: [2, 4] },
  { id: 'manhole', name: '井盖', aliases: [], tier: 'low', categories: ['工艺藏品', '电子物品', '资料情报', '能源材料', '医疗道具', '工具材料', '家具物品'], rolls: [2, 4] },
  { id: 'premium_suitcase', name: '高级旅行箱', aliases: ['旅行箱'], tier: 'low', categories: ['工艺藏品', '家具物品'], rolls: [2, 4] },
  { id: 'cement_truck', name: '水泥车', aliases: ['水泥车（可触发）'], tier: 'low', categories: ['工艺藏品', '能源材料', '工具材料'], rolls: [2, 4] },
  { id: 'gold_pile', name: '金币堆', aliases: ['金币堆 ×15'], tier: 'low', categories: ['工艺藏品'], rolls: [2, 4] },
  { id: 'airdrop', name: '空投物资', aliases: ['空投'], tier: 'low', categories: ['工艺藏品'], rolls: [2, 4] },
];

const ENEMY_CONTAINERS = [
  { id: 'enemy_loot_knife', name: '敌方物资_跑刀装', aliases: [], tier: 'enemy', categories: [] },
  { id: 'enemy_loot_normal', name: '敌方物资_常规装', aliases: [], tier: 'enemy', categories: [] },
  { id: 'enemy_loot_assault', name: '敌方物资_猛攻装', aliases: [], tier: 'enemy', categories: [] },
];

const CONTAINERS = {};
for (const spec of [...CONTAINER_SPECS, ...ENEMY_CONTAINERS]) {
  const poolId = spec.tier === 'enemy' ? null : `pool_${spec.id}`;
  CONTAINERS[spec.id] = {
    id: spec.id,
    name: spec.name,
    aliases: spec.aliases || [],
    poolId,
    tier: spec.tier,
    categories: spec.categories || [],
    rolls: spec.rolls || [1, 3],
    emptyChance: spec.emptyChance || 0,
    note: spec.categories && spec.categories.length
      ? `按大类抽取：${spec.categories.join('、')}`
      : '',
  };
}

const POOLS = {};
for (const spec of CONTAINER_SPECS) {
  const entryItems = ITEMS.filter((item) => spec.categories.includes(item.category) && item.subCat !== '地区限定藏品');
  POOLS[`pool_${spec.id}`] = {
    id: `pool_${spec.id}`,
    name: `${spec.name} · ${spec.categories.join('、')}`,
    entries: entryItems.map((item) => ({ name: item.name, quality: item.quality })),
    note: `高/低爆率由 rules.js 的品质权重决定，候选为 ${spec.categories.join('、')}。`,
  };
}
for (const spec of ENEMY_CONTAINERS) {
  POOLS[`${spec.id}`] = {
    id: spec.id,
    name: spec.name,
    entries: [],
    note: '敌方战利品由 rules.js 动态生成。',
  };
}

/* 位置容器完全按「点位搜索容器更新.txt」重排。
 * 任务容器在引擎里由 unlockTaskBox 动态生成，这里保留其占位记录。 */
const LOCATION_CONTAINERS = {
  '军营': { region: '西区', containers: ['pc', 'express_box', 'medical_bag', 'lab_coat'] },
  '水泥厂': { region: '西区', containers: ['air_storage', 'weapon_box', 'pc_case', 'tool_cabinet', 'cement_truck', 'lab_coat'] },
  '管道': { region: '西区', containers: ['tool_box'] },
  '西区工地': { region: '西区', containers: ['bird_egg', 'medical_pile'] },
  '西区河滩': { region: '西区', containers: ['travel_bag', 'bird_egg'] },
  '西常规撤离点': { region: '西区', containers: [] },
  '丢包撤离点': { region: '西区', containers: [] },
  '行政西楼': { region: '中部', containers: ['pc_case', 'lab_coat', 'lab_coat', 'weapon_box', 'tool_box', 'drawer', 'small_safe', 'server'] },
  '行政东楼': { region: '中部', containers: ['pc_case', 'lab_coat', 'lab_coat', 'weapon_box', 'tool_box', 'drawer', 'small_safe', 'premium_suitcase', 'pc', 'suitcase'] },
  '中部河滩': { region: '中部', containers: ['tool_box', 'bird_egg', 'field_box'] },
  '地道': { region: '中部', containers: ['tool_box'] },
  '集装箱': { region: '中部', containers: ['air_storage', 'weapon_box', 'medical_pile', 'bird_egg', 'lab_coat', 'tool_box'] },
  '金库': { region: '中部', containers: ['tool_cabinet', 'pc_case'] },
  '金库保险点': {
    region: '中部',
    containers: [
      { id: 'small_safe', count: 15, taskOnly: true, name: '小保险箱 ×15' },
      'lab_coat',
    ],
  },
  '工地(中部)': { region: '中部', containers: ['field_box', 'manhole', 'bird_egg'] },
  '标杆任务点': { region: '中部', containers: [] },
  '任务撤离点': { region: '中部', containers: [] },
  '拉闸撤离点': { region: '中部', containers: [] },
  '游客中心': { region: '东区', containers: ['pc_case', 'suitcase', 'premium_suitcase', 'lab_coat'] },
  '坝顶': { region: '东区', containers: ['lab_coat', 'tool_box'] },
  '大变电站': { region: '东区', containers: ['tool_cabinet', 'tool_box', 'ammo_box', 'storage_locker', 'server', 'lab_coat', 'lab_coat'] },
  '小变电站': { region: '东区', containers: ['air_storage', 'pc_case', 'express_box', 'small_safe', 'tool_box'] },
  '停车场': { region: '东区', containers: ['air_storage', 'weapon_box', 'field_box', 'tool_cabinet'] },
  '野外营地': { region: '东区', containers: ['medical_bag', 'tool_box'] },
  '东边流放位': { region: '东区', containers: [] },
  '东常规撤离点': { region: '东区', containers: [] },
  '坝顶撤离点': { region: '东区', containers: [] },
};

const LOCATIONS = oldData.LOCATIONS.map((oldLocation) => {
  const location = JSON.parse(JSON.stringify(oldLocation));
  const update = LOCATION_CONTAINERS[location.name];
  if (!update) return location;
  location.region = update.region;
  location.containers = update.containers.map((entry) => {
    if (typeof entry === 'string') {
      if (!CONTAINERS[entry]) throw new Error(`点位 ${location.name} 引用了未知容器 ${entry}`);
      return { id: entry, count: 1 };
    }
    if (!CONTAINERS[entry.id]) throw new Error(`点位 ${location.name} 引用了未知容器 ${entry.id}`);
    return { ...entry };
  });
  return location;
});

const missingLocations = Object.keys(LOCATION_CONTAINERS).filter(
  (name) => !LOCATIONS.some((location) => location.name === name)
);
if (missingLocations.length) throw new Error(`未知点位: ${missingLocations.join('、')}`);

const containerNamesByCategory = new Map(CATEGORIES.map((category) => [category, []]));
for (const spec of CONTAINER_SPECS) {
  for (const category of spec.categories) {
    if (!containerNamesByCategory.has(category)) throw new Error(`未知物资大类: ${category}`);
    containerNamesByCategory.get(category).push(spec.name);
  }
}
for (const item of ITEMS) {
  item.from = item.subCat === '地区限定藏品' ? [] : (containerNamesByCategory.get(item.category) || []);
}

const ITEM_BY_NAME = Object.fromEntries(ITEMS.map((item) => [item.name, item]));

const output = `/* 由 tools/build-v4-data.js 生成，请勿手改。
 * 数据来源：tools/item-catalog-v4.json、点位搜索容器更新.txt。
 * 重新生成：node tools/build-v4-data.js
 */
'use strict';

const DS_DATA = (() => {
  const CATEGORIES = ${JSON.stringify(CATEGORIES, null, 2)};
  const ITEMS = ${JSON.stringify(ITEMS, null, 2)};
  const POOLS = ${JSON.stringify(POOLS, null, 2)};
  const CONTAINERS = ${JSON.stringify(CONTAINERS, null, 2)};
  const LOCATIONS = ${JSON.stringify(LOCATIONS, null, 2)};

  const ITEM_BY_NAME = Object.fromEntries(ITEMS.map((item) => [item.name, item]));

  return {
    CATEGORIES,
    ITEMS,
    ITEM_BY_NAME,
    POOLS,
    CONTAINERS,
    LOCATIONS,
    LOCATION_BY_ID: Object.fromEntries(LOCATIONS.map((loc) => [loc.id, loc])),
    RED_ITEMS: ITEMS.filter((item) => item.quality === 'red'),
    GOLD_ITEMS: ITEMS.filter((item) => item.quality === 'gold'),
    PURPLE_ITEMS: ITEMS.filter((item) => item.quality === 'purple'),
    BLUE_ITEMS: ITEMS.filter((item) => item.quality === 'blue'),
    CARD_ITEMS: ITEMS.filter((item) => item.category === '房卡'),
    LIMITED_ITEMS: ITEMS.filter((item) => item.category === '限定藏品'),
    FISH_ITEMS: ITEMS.filter((item) => item.category === '鱼类'),
    OUT_OF_PRINT_ITEMS: ITEMS.filter((item) => item.category === '绝版藏品'),
    REGION_LIMITED_ITEMS: ITEMS.filter((item) => item.subCat === '地区限定藏品'),
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = DS_DATA;
`;

if (process.argv.includes('--stdout')) {
  process.stdout.write(output);
} else {
  fs.writeFileSync(DATA_PATH, output, 'utf8');

  const qualityCount = ITEMS.reduce((counts, item) => {
    counts[item.quality] = (counts[item.quality] || 0) + 1;
    return counts;
  }, {});
  const categoryCount = ITEMS.reduce((counts, item) => {
    counts[item.category] = (counts[item.category] || 0) + 1;
    return counts;
  }, {});
  console.log(`已生成 ${path.relative(ROOT, DATA_PATH)}`);
  console.log(`物资 ${ITEMS.length} 件：`, qualityCount);
  console.log('分类：', categoryCount);
  console.log(`容器 ${Object.keys(CONTAINERS).length} 种，点位 ${LOCATIONS.length} 个。`);
}
