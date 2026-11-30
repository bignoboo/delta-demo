'use strict';

/**
 * 从「需求/」目录生成 js/data.js。
 *
 * 用法：node tools/build-data.js
 *
 * 生成内容：物资、容器与掉落池、零号大坝 26 个点位。
 * 需求文件里的概率/规则不在这里，统一放在 js/rules.js。
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const REQ = path.resolve(ROOT, '..', '需求');

function readJsonWithComment(file) {
  const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const stripped = raw
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith('//'))
    .join('\n');
  return JSON.parse(stripped);
}

function normalizeQuality(value) {
  const text = String(value || '').trim().toLowerCase();
  if (text === '红' || text === 'red' || text === '大红') return 'red';
  if (text === '金' || text === 'gold' || text === '传说') return 'gold';
  throw new Error(`未知品质: ${value}`);
}

/* ------------------------------------------------------------------ */
/* 物资                                                                */
/* ------------------------------------------------------------------ */

const itemsRaw = readJsonWithComment(path.join(REQ, '物资.json'));
const ITEMS = itemsRaw.items.map((item) => ({
  id: item.id,
  name: item.name,
  // 需求内部冲突：非洲之心在池子里标金、在物资表里标红，且容器爆率代码把它
  // 放在红色池的 10% 特殊分组里。按“特殊红”处理，收藏/成就才能正常工作。
  quality: item.name === '非洲之心' ? 'red' : normalizeQuality(item.quality),
  value: item.value,
  w: item.w,
  h: item.h,
  subCat: item.subCat || '工艺',
  from: item.from || [],
  note: item.note || '',
}));

// 容器池里引用了「咖啡」，但物资表没有；补一条最小可用数据，避免抽到空。
if (!ITEMS.some((item) => item.name === '咖啡')) {
  ITEMS.push({
    id: 'it_053',
    name: '咖啡',
    quality: 'gold',
    value: 60000,
    w: 1,
    h: 1,
    subCat: '材料',
    from: ['实验服'],
    note: '需求容器池引用但物资表缺失，按金色 1×1 / 6w 补齐',
  });
}

/* ------------------------------------------------------------------ */
/* 容器与池                                                            */
/* ------------------------------------------------------------------ */

const containersRaw = readJsonWithComment(path.join(REQ, '容器.json'));

const POOLS = {};
for (const [poolId, pool] of Object.entries(containersRaw.lootPools)) {
  POOLS[poolId] = {
    id: poolId,
    name: pool.name,
    entries: (pool.entries || []).map((entry) => ({
      name: entry.name,
      quality: entry.name === '非洲之心' ? 'red' : normalizeQuality(entry.quality),
    })),
    note: pool.note || '',
  };
}

const CONTAINERS = {};
for (const container of containersRaw.containers) {
  CONTAINERS[container.id] = {
    id: container.id,
    name: container.name,
    aliases: container.aliases || [],
    poolId: container.poolId,
    tier: container.tier,
    rolls: parseRolls(container),
    emptyChance: container.emptyChance || 0,
    note: container.note || '',
  };
}

function parseRolls(container) {
  if (container.enemy || container.tier === 'enemy') {
    // 敌方容器由 rules.js 的 1-2 / 2-3 控制，这里保底。
    return [1, 3];
  }
  // 绝大多数容器 2-4 件；敌方容器在 rules 里另行处理。
  return [2, 4];
}

const CONTAINER_BY_ALIAS = {};
for (const container of Object.values(CONTAINERS)) {
  CONTAINER_BY_ALIAS[container.name] = container.id;
  for (const alias of container.aliases) CONTAINER_BY_ALIAS[alias] = container.id;
}

/* ------------------------------------------------------------------ */
/* 点位                                                                */
/* ------------------------------------------------------------------ */

const LOCATION_COORDS = {
  军营: [25, 28],
  水泥厂: [24, 52],
  管道: [10, 30],
  西区工地: [12, 58],
  西区河滩: [30, 72],
  西常规撤离点: [7, 72],
  丢包撤离点: [20, 14],
  行政西楼: [44, 42],
  行政东楼: [55, 44],
  中部河滩: [35, 68],
  地道: [46, 55],
  集装箱: [58, 33],
  金库: [65, 22],
  金库保险点: [72, 17],
  '工地(中部)': [41, 38],
  标杆任务点: [40, 52],
  任务撤离点: [52, 68],
  拉闸撤离点: [62, 58],
  游客中心: [80, 82],
  坝顶: [80, 44],
  大变电站: [57, 64],
  小变电站: [50, 80],
  停车场: [70, 52],
  野外营地: [62, 84],
  东边流放位: [88, 94],
  东常规撤离点: [93, 78],
  坝顶撤离点: [87, 50],
};

const EXTRACTION_BY_LOCATION = {
  西常规撤离点: 'west-normal',
  丢包撤离点: 'drop',
  任务撤离点: 'task',
  拉闸撤离点: 'gate',
  东常规撤离点: 'east-normal',
  坝顶撤离点: 'dam-top',
};

const GATE_BY_LOCATION = {
  行政西楼: 'west',
  大变电站: 'east',
};

const TASK_ROLE_BY_LOCATION = {
  标杆任务点: 'board',
  金库保险点: 'vault',
  '工地(中部)': 'switch',
};

const LOCATION_ALIASES = {
  工地: '工地(中部)',
  行政西楼1号位: '行政西楼一号位',
  东边流放点: '东边流放位',
};

const CONTAINER_NAME_ALIASES = {
  鸟窝: 'bird_egg',
  小保险: 'small_safe',
};

const LOCATION_TEXT = fs.readFileSync(path.join(REQ, '大坝点位.txt'), 'utf8');

const LOCATIONS = parseLocations(LOCATION_TEXT);

function parseLocations(text) {
  const blocks = text.split(/\n(?=\[LOC )/).filter((block) => block.trim().startsWith('[LOC '));
  const list = [];

  for (const block of blocks) {
    const nameMatch = block.match(/^\[LOC ([^\]]+)\]/);
    if (!nameMatch) continue;
    const name = nameMatch[1].trim();
    const region = field(block, 'region');
    const near = splitList(field(block, 'near')).map((target) => LOCATION_ALIASES[target] || target);
    let adj = splitList(field(block, 'adj')).map((target) => LOCATION_ALIASES[target] || target);
    if (name === '坝顶' && adj.includes('坝顶')) {
      adj = adj.map((target) => (target === '坝顶' ? '坝顶撤离点' : target));
    }
    adj = [...new Set(adj.filter((target) => target !== name))];
    const containerText = field(block, 'container');
    const insurance = parseInsurance(field(block, 'insurance'));
    const outdoor = parseOutdoor(field(block, 'outdoor'));
    const note = field(block, 'note');

    const containers = [];
    if (containerText !== '无') {
      for (const rawName of splitList(containerText)) {
        if (rawName.startsWith('小保险箱 x15')) {
          containers.push({ id: 'small_safe', count: 15, taskOnly: true });
          continue;
        }
        const id = CONTAINER_BY_ALIAS[rawName] || CONTAINER_NAME_ALIASES[rawName];
        if (!id) throw new Error(`[${name}] 无法映射容器: ${rawName}`);
        containers.push({ id, count: 1, taskOnly: false });
      }
    }

    const coords = LOCATION_COORDS[name];
    if (!coords) throw new Error(`点位缺少地图坐标: ${name}`);

    list.push({
      id: name,
      name,
      region,
      near,
      adj,
      containers,
      insurance,
      outdoor,
      note,
      x: coords[0],
      y: coords[1],
      extraction: EXTRACTION_BY_LOCATION[name] || null,
      gate: GATE_BY_LOCATION[name] || null,
      taskRole: TASK_ROLE_BY_LOCATION[name] || null,
    });
  }

  if (list.length !== 27) throw new Error(`点位数量应为 27，实际 ${list.length}`);

  // 需求表里有不少单向遗漏（A 写了 B，B 没写 A）。相邻点位按双向处理，
  // 否则玩家前进后会发现回不去；地图连线也按双向绘制。
  const byName = Object.fromEntries(list.map((loc) => [loc.name, loc]));
  for (const loc of list) {
    for (const targetName of loc.adj.slice()) {
      const target = byName[targetName];
      if (target && !target.adj.includes(loc.name)) target.adj.push(loc.name);
    }
  }

  return list;
}

function field(block, key) {
  const match = block.match(new RegExp(`${key}=([^\\n]+)`));
  if (!match) return '';
  return match[1].trim();
}

function splitList(text) {
  return text
    .split(/[,，、]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function parseInsurance(text) {
  if (!text) return { none: 1, pc: 0, small: 0, big: 0 };
  if (text.includes('固定15个小保险箱')) return { none: 0, pc: 0, small: 0, big: 0, taskBoxes: 15 };
  const none = Number((text.match(/(\d+)%无保险/) || [])[1] || 0);
  const pc = Number((text.match(/(\d+)%电脑/) || [])[1] || 0);
  const small = Number((text.match(/(\d+)%免费小保险/) || [])[1] || 0);
  const big = Number((text.match(/(\d+)%免费大保险/) || [])[1] || 0);
  const total = none + pc + small + big;
  if (!total) throw new Error(`无法解析保险概率: ${text}`);
  return {
    none: none / total,
    pc: pc / total,
    small: small / total,
    big: big / total,
  };
}

function parseOutdoor(text) {
  if (!text || text === '无') return { chance: 0, redOnly: false, slots: [] };
  const chance = Number((text.match(/(\d+)%/) || [])[1] || 0) / 100;
  const slotText = (text.split('槽位:')[1] || '').trim();
  const slots = slotText
    ? slotText.split('/').map((slot) => slot.trim()).filter(Boolean)
    : [];
  return {
    chance,
    redOnly: text.includes('大红'),
    slots,
  };
}

/* ------------------------------------------------------------------ */
/* 校验                                                                */
/* ------------------------------------------------------------------ */

const itemNames = new Set(ITEMS.map((item) => item.name));
const missing = [];
for (const pool of Object.values(POOLS)) {
  for (const entry of pool.entries) {
    if (!itemNames.has(entry.name)) missing.push(`${pool.id}:${entry.name}`);
  }
}
if (missing.length) throw new Error(`池内物资缺失: ${missing.join(', ')}`);

const locationNames = new Set(LOCATIONS.map((loc) => loc.name));
const badAdj = [];
for (const loc of LOCATIONS) {
  for (const target of loc.adj) {
    if (!locationNames.has(target)) badAdj.push(`${loc.name} -> ${target}`);
  }
}
if (badAdj.length) throw new Error(`相邻点位不存在: ${badAdj.join(', ')}`);

const qualityOf = new Map(ITEMS.map((item) => [item.name, item.quality]));
const redCount = ITEMS.filter((item) => item.quality === 'red').length;

/* ------------------------------------------------------------------ */
/* 输出                                                                */
/* ------------------------------------------------------------------ */

const header = `/* 由 tools/build-data.js 生成，请勿手改。
 * 数据来源：../需求/物资.json、../需求/容器.json、../需求/大坝点位.txt
 * 重新生成：node tools/build-data.js
 */`;

const body = `${header}
'use strict';

const DS_DATA = (() => {
  const ITEMS = ${JSON.stringify(ITEMS, null, 2).replace(/\n/g, '\n  ')};

  const POOLS = ${JSON.stringify(POOLS, null, 2).replace(/\n/g, '\n  ')};

  const CONTAINERS = ${JSON.stringify(CONTAINERS, null, 2).replace(/\n/g, '\n  ')};

  const LOCATIONS = ${JSON.stringify(LOCATIONS, null, 2).replace(/\n/g, '\n  ')};

  const ITEM_BY_NAME = Object.fromEntries(ITEMS.map((item) => [item.name, item]));

  return {
    ITEMS,
    ITEM_BY_NAME,
    POOLS,
    CONTAINERS,
    LOCATIONS,
    LOCATION_BY_ID: Object.fromEntries(LOCATIONS.map((loc) => [loc.id, loc])),
    RED_ITEMS: ITEMS.filter((item) => item.quality === 'red'),
    GOLD_ITEMS: ITEMS.filter((item) => item.quality === 'gold'),
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = DS_DATA;
`;

// Node 在当前环境里可能没有写权限，--stdout 交给 shell 重定向。
if (process.argv.includes('--stdout')) {
  process.stdout.write(body);
} else {
  fs.mkdirSync(path.join(ROOT, 'js'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'js', 'data.js'), body, 'utf8');
}

console.error('已生成 js/data.js');
console.error(`  物资 ${ITEMS.length} 件（红 ${redCount} / 金 ${ITEMS.length - redCount}）`);
console.error(`  掉落池 ${Object.keys(POOLS).length} 个，容器 ${Object.keys(CONTAINERS).length} 个`);
console.error(`  点位 ${LOCATIONS.length} 个，撤离点 ${Object.values(EXTRACTION_BY_LOCATION).length} 个`);
