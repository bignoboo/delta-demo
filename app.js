'use strict';

/* 三角洲模拟器 · 界面层
 * 页面：主页 / 特勤处 / 选择地图 / 对局 / 结算 / 收藏室 / 交易行 / 成就 / 记录
 * 复杂交互用 overlay 状态机，简单对话用 dialog。
 */

// 短名：避免与 engine.js 的全局 DATA / RULES 重复声明。
const R = Engine.RULES;
const D = Engine.DATA;
const RED_LIST = D.RED_ITEMS.filter((item) => item.category !== '房卡' && item.category !== '限定藏品' && item.category !== '绝版藏品' && item.category !== '鱼类' && item.subCat !== '地区限定藏品');
const LIMITED_LIST = D.LIMITED_ITEMS || [];
const FISH_LIST = D.FISH_ITEMS || [];
const OUT_LIST = D.OUT_OF_PRINT_ITEMS || [];
const REGION_LIST = D.REGION_LIMITED_ITEMS || [];
const CARD_LIST = D.CARD_ITEMS || D.ITEMS.filter((item) => item.category === '房卡');
const ITEM_DEFS = D.ITEM_BY_NAME;
const UPDATES = typeof DS_UPDATES !== 'undefined' ? DS_UPDATES : [];
const MINI_ART = {
  knife: './assets/minigame/跑刀装.jpg',
  standard: './assets/minigame/常规装.jpg',
  assault: './assets/minigame/猛攻装.jpg',
};

const appEl = document.getElementById('app');
const overlayEl = document.getElementById('overlay-root');
const toastEl = document.getElementById('toast-root');

const app = {
  screen: 'home',
  history: [],
  profile: null,
  run: null,
  overlay: null,
  selectedLoadout: 'standard',
  selectedMap: 'dam',
  selectedKeys: [],
  lastResult: null,
  saveExists: false,
  drag: null,
  touchPending: null,
  touchDrag: null,
  suppressClick: false,
  warehousePage: 0,
  collectionTab: 'red',
  slotDisplay: [1, 2, 3],
  slotTimer: null,
  fishingTimer: null,
  fishingRaf: null,
  turtleBag: false,
  keyBagExpanded: false,
};

const numberFormat = new Intl.NumberFormat('zh-CN');

/* ------------------------------------------------------------------ */
/* 小工具                                                              */
/* ------------------------------------------------------------------ */

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function money(value) {
  return `¥${numberFormat.format(Math.round(Number(value) || 0))}`;
}

function pct(value, digits = 0) {
  return `${(Number(value) || 0).toFixed(digits)}%`;
}

function dateText(timestamp) {
  if (!timestamp) return '';
  try {
    return new Date(timestamp).toLocaleDateString('zh-CN');
  } catch (error) {
    return '';
  }
}

function plural(count, unit) {
  return `${count} ${unit}`;
}

const ICONS = {
  map: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2V6Z"/><path d="M9 4v14M15 6v14"/></svg>',
  market: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 8h16l-1.4 12H5.4L4 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2M8 12h8"/></svg>',
  vault: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="12" cy="12" r="3.2"/><path d="M12 8.8V6.5M12 15.2v2.3M8.8 12H6.5M15.2 12h2.3"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 4h8v4.5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H5v2a3 3 0 0 0 3 3M16 6h3v2a3 3 0 0 1-3 3M12 12.5V17M8 20h8"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2M9 13h6"/></svg>',
  crosshair: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="7.2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.5 12S6 6 12 6s9.5 6 9.5 6S18 18 12 18 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.6"/></svg>',
  foot: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 20c-2.5 0-4-1.6-4-4 0-2 .7-3.3 1.5-5 .7-1.6.5-3.4 1.5-5C9.3 4 11 3 12.7 3c2.6 0 4.3 2.4 4.3 5.5 0 2.4-1 3.6-1.5 5-.5 1.5-.3 3.2-1.5 4.6-1 1.3-2.6 1.9-5 1.9Z"/></svg>',
  exit: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 4H5v16h9M10 12h11M17 8l4 4-4 4"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m12 3 8 3v5.5c0 4.5-3.4 7.3-8 9.5-4.6-2.2-8-5-8-9.5V6l8-3Z"/><path d="M12 7v8M9 10h6"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20s-7-4.2-7-9.3C5 7.6 7 6 9.2 6c1.4 0 2.4.6 2.8 1.4C12.4 6.6 13.4 6 14.8 6 17 6 19 7.6 19 10.7 19 15.8 12 20 12 20Z"/></svg>',
};

function icon(name) {
  return `<span class="icon" aria-hidden="true">${ICONS[name] || ''}</span>`;
}

function brandMark() {
  return `<span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 42 42" fill="none">
    <path d="M21 2 39 12v18L21 40 3 30V12L21 2Z" stroke="currentColor" stroke-width="1.4"/>
    <path d="m21 10 11 6.3v12.4L21 35l-11-6.3V16.3L21 10Z" stroke="currentColor" stroke-width="1" opacity=".45"/>
    <path d="M21 14v14M14 18l14 6M28 18l-14 6" stroke="currentColor" stroke-width="1.2"/>
  </svg></span>`;
}

function itemDefOf(value) {
  if (!value) return null;
  if (typeof value === 'string') return ITEM_DEFS[value] || null;
  return ITEM_DEFS[value.name] || value;
}

function itemArt(value, className) {
  const item = itemDefOf(value);
  if (!item) return '';
  const label = esc(item.name || '物资');
  if (item.image) {
    return `<img class="${className}" src="${esc(item.image)}" alt="${label}" loading="lazy" draggable="false">`;
  }
  return `<span class="${className} item-art--fallback" aria-hidden="true"><b>${esc((item.name || '?').slice(0, 1))}</b></span>`;
}

function itemThumb(value) {
  const item = itemDefOf(value);
  if (!item) return '';
  return `<span class="item-thumb q-${item.quality || 'purple'}" title="${esc(item.name || '')}">${itemArt(item, 'item-thumb__image')}</span>`;
}

function itemRow(name, options) {
  const item = itemDefOf(name);
  if (!item) return '';
  const opts = options || {};
  return `<div class="stash-row q-${item.quality || 'purple'} ${opts.sell ? 'has-sell' : ''}">
    ${itemThumb(item)}
    <span class="stash-row__name">${esc(item.name)}</span>
    <small>${item.w}×${item.h}</small>
    <strong>${money(item.value)}</strong>
    ${opts.sell ? `<button class="btn btn--small" data-action="sell-one" data-name="${esc(item.name)}">卖出</button>` : ''}
  </div>`;
}

/* ------------------------------------------------------------------ */
/* 主页                                                                */
/* ------------------------------------------------------------------ */

function homeArt() {
  return `<svg viewBox="0 0 640 430" preserveAspectRatio="xMidYMid slice">
    <g class="home-art__contours">
      <path d="M-20 315c52-39 92-18 120-54 20-26 12-63 49-76 45-16 65 24 98 13 32-11 28-58 70-64 47-6 53 49 92 76 39 27 84 6 118 35 33 29 41 72 98 79"/>
      <path d="M-10 338c48-36 85-20 110-56 19-28 8-59 44-72 43-15 68 29 104 19 35-9 31-52 68-58 45-7 52 45 93 70 35 21 76 8 108 33 36 28 44 61 95 68"/>
      <path d="M42 84c28-34 60-29 92-11 25 14 20 41 55 45 37 4 41-39 76-35 34 4 38 39 72 46 30 6 47-21 77-18 31 3 41 29 82 24 38-4 48-30 91-19 33 8 52 34 78 60"/>
      <path d="M186 177c-11-29 14-55 49-58 26-2 44 12 71 4 30-9 37-37 70-36 38 2 59 36 60 68 1 37-31 53-67 50-34-3-53-21-84-11-29 9-30 35-62 35-31 0-33-26-37-52Z"/>
      <path d="M434 288c-3-31 20-48 51-44 22 3 41 20 66 15 20-4 26-24 48-20 23 4 31 25 26 47-5 24-27 38-52 35-23-3-35-19-58-13-22 5-27 21-51 17-17-3-28-15-30-37Z"/>
    </g>
    <g class="home-art__grid"><path d="M80 0v430M230 0v430M390 0v430M550 0v430M0 85h640M0 218h640M0 348h640"/></g>
    <path class="home-art__river" d="M-30 294c82-2 118-38 177-29 55 9 56 54 115 55 61 0 74-47 128-46 57 1 63 42 116 43 57 1 83-24 159-5"/>
    <g class="home-art__roads"><path d="M29 383 161 301 249 216 354 150 503 102 621 42"/><path d="M143 42 220 128 245 213 323 294 453 348 622 386"/><path d="M84 167 229 194 378 175 550 207"/></g>
    <circle class="home-art__pulse" cx="354" cy="150" r="5"/>
    <circle class="home-art__pulse home-art__pulse--late" cx="503" cy="102" r="4"/>
    <text class="home-art__label" x="286" y="68">NORTH RIDGE</text>
    <text class="home-art__label" x="96" y="248">RIVER DELTA</text>
    <text class="home-art__label" x="457" y="164">RELAY STATION</text>
  </svg>`;
}

function menuButton(index, title, en, note, action, tone, disabled) {
  return `<button class="menu-item ${tone === 'primary' ? 'is-primary' : ''}" data-action="${action}" ${disabled ? 'disabled' : ''}>
    <span class="menu-item__index">${index}</span>
    <span class="menu-item__copy">
      <strong>${esc(title)}</strong>
      <small>${esc(en)}</small>
      <em>${esc(note)}</em>
    </span>
    <span class="menu-item__arrow" aria-hidden="true">→</span>
  </button>`;
}

function homeScreen() {
  const profile = app.profile;
  const record = Engine.recordStats(profile);
  const unlocked = Object.keys(profile.achievements).length;
  const owned = profile.collection.length;
  const collectionTotal = RED_LIST.length + LIMITED_LIST.length + FISH_LIST.length + OUT_LIST.length + REGION_LIST.length;
  return `<section class="screen screen--home">
    <div class="home-art" aria-hidden="true">${homeArt()}</div>
    <header class="home-head">
      <div class="brand">
        ${brandMark()}
        <div class="brand__text">
          <strong>DELTA<span>//</span>SIM</strong>
          <small>三角洲模拟器 · 战术行动终端</small>
        </div>
      </div>
      <div class="home-head__meta"><span>ZONE-${R.mapId === 'longbow' ? '02' : '01'} · ${esc(R.mapName || '零号大坝')}</span><span>BUILD 2026.12</span></div>
    </header>

    <main class="home-main">
      <div class="home-intro">
        <span class="eyebrow">TACTICAL EXTRACTION SIMULATOR</span>
        <h1>三角洲<br /><em>模拟器</em></h1>
        <p class="home-kicker">${esc(R.mapName || '零号大坝')} · 烽火地带</p>
        <p class="home-desc">选一套起装落进大坝。搜刮、伏击、拉闸、撤离——带出来的才算你的。</p>
        <div class="home-readouts">
          <div><span>资产总金额</span><strong>${money(profile.cash)}</strong></div>
          <div><span>撤离率</span><strong>${record.rate.toFixed(0)}<small>%</small></strong></div>
          <div><span>收藏 / 成就</span><strong>${owned}<small>/${collectionTotal}</small> · ${unlocked}<small>/${R.achievements.length}</small></strong></div>
        </div>
      </div>

      <nav class="home-menu" aria-label="主菜单">
        ${menuButton('01', '新游戏', 'NEW GAME', '清空收藏室、成就与记录，从头开始', 'new-game', 'primary')}
        ${menuButton('02', app.saveExists ? (app.run ? '继续对局' : '继续游戏') : '继续游戏', 'CONTINUE', app.saveExists ? (app.run ? '回到上一局未完成的行动' : '进入特勤处') : '暂无存档', 'continue-game', '', !app.saveExists)}
        ${menuButton('03', '成就', 'ACHIEVEMENTS', `${unlocked} / ${R.achievements.length} 已解锁`, 'to-achievements')}
        ${menuButton('04', '记录', 'RECORDS', `最高总金额 ${money(record.maxAssets)}`, 'to-records')}
        ${menuButton('05', '更新公告', 'PATCH NOTES', UPDATES.length ? `${UPDATES[0].date} · ${UPDATES[0].title}` : '暂无公告', 'to-updates')}
        ${menuButton('06', '存档备份', 'SAVE DATA', '导出、导入、复制、粘贴存档', 'to-save')}
      </nav>
      <div class="home-save-tools">
        <button class="ghost-btn" data-action="export-save">导出存档</button>
        <button class="ghost-btn" data-action="import-save">导入存档</button>
        <button class="ghost-btn" data-action="copy-save">复制存档</button>
        <button class="ghost-btn" data-action="paste-save">粘贴导入</button>
        <small>微信/手机建议用“复制存档 → 粘贴导入”转移进度</small>
      </div>
    </main>

    <footer class="home-foot">
      <span>点位 / 物资 / 概率均为本地模拟，非官方数据</span>
      <span>${R.mapId === 'longbow' ? 'LONGBOW VALLEY' : 'ZERO DAM'} · OPERATION CONSOLE</span>
    </footer>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* 特勤处                                                              */
/* ------------------------------------------------------------------ */

function saveScreen() {
  return `<section class="screen screen--list">
    <header class="topbar">
      <button class="ghost-btn" data-action="back">← 返回</button>
      <div class="topbar__brand">${brandMark()}<div><strong>存档备份</strong><small>SAVE DATA</small></div></div>
      <div class="wallet"><span>存档版本</span><strong>v${esc(String(R.version))}</strong></div>
    </header>
    <main class="list-main">
      <div class="section-head section-head--tight">
        <span class="eyebrow">SAVE TRANSFER</span>
        <h1>存档备份</h1>
        <p>大版本更新前建议备份。微信或手机浏览器无法下载文件时，使用复制存档与粘贴导入。</p>
      </div>
      <div class="save-actions-grid">
        <button class="save-action" data-action="export-save"><strong>导出存档文件</strong><small>下载 JSON 备份文件，适合电脑</small></button>
        <button class="save-action" data-action="import-save"><strong>导入存档文件</strong><small>从本地选择 JSON 文件恢复</small></button>
        <button class="save-action" data-action="copy-save"><strong>复制存档文本</strong><small>微信 / 手机跨浏览器转移</small></button>
        <button class="save-action" data-action="paste-save"><strong>粘贴导入</strong><small>粘贴之前复制的存档文本</small></button>
      </div>
      <p class="overlay-note">导入会覆盖当前特勤处进度。不同浏览器的本地缓存彼此独立，单纯复制网址不会转移存档，请复制存档文本或导入文件。</p>
    </main>
  </section>`;
}

function hubCard(title, en, desc, meta, action, iconName) {
  return `<button class="hub-card" data-action="${action}">
    <span class="hub-card__icon">${icon(iconName)}</span>
    <span class="hub-card__body">
      <small>${en}</small>
      <strong>${esc(title)}</strong>
      <p>${esc(desc)}</p>
    </span>
    <span class="hub-card__meta">${esc(meta)}<i aria-hidden="true">→</i></span>
  </button>`;
}

function hubScreen() {
  const profile = app.profile;
  const record = Engine.recordStats(profile);
  const unlocked = Object.keys(profile.achievements).length;
  const stash = Engine.stashValue(profile);
  const stashCount = Engine.stashCount(profile);
  return `<section class="screen screen--hub">
    <header class="topbar">
      <button class="ghost-btn" data-action="to-home">← 主页</button>
      <div class="topbar__brand">
        ${brandMark()}
        <div><strong>特勤处</strong><small>OPERATIONS HUB</small></div>
      </div>
      <div class="wallet">
        <span>资产总金额</span>
        <strong>${money(profile.cash)}</strong>
        <small>待售物资 ${money(stash)}</small>
      </div>
    </header>

    <main class="hub-main">
      <div class="hub-hero">
        <div class="hub-hero__copy">
          <span class="eyebrow">OPERATIONS HUB</span>
          <h1>特勤处</h1>
          <p>检查资产、补齐消耗，然后决定下一趟怎么进大坝。仓库里的东西只有卖掉才会变成哈夫币。</p>
        </div>
        <button class="primary-btn primary-btn--map" data-action="to-select">
          <span class="primary-btn__icon">${icon('map')}</span>
          <span class="primary-btn__copy"><strong>选择地图</strong><small>${esc(R.mapName || '零号大坝')} · 烽火地带</small></span>
          <span class="primary-btn__arrow" aria-hidden="true">→</span>
        </button>
      </div>

      <div class="hub-grid">
        ${hubCard('仓库', 'WAREHOUSE', '存放带出的物资，8×9 分页管理', `${profile.warehouse.length} 件 · ${money(Engine.warehouseValue(profile))}`, 'to-warehouse', 'vault')}
        ${hubCard('交易行', 'MARKET', '卖出带出的物资，或领取破产补偿', `${stashCount} 件待售 · ${money(stash)}`, 'to-market', 'market')}
        ${hubCard('收藏室', 'COLLECTION', '红色物资无法拿出，但会永久留在这里', `${profile.collection.length} / ${RED_LIST.length + LIMITED_LIST.length + FISH_LIST.length + OUT_LIST.length + REGION_LIST.length} 件`, 'to-collection', 'vault')}
        ${hubCard('钥匙包', 'KEY POUCH', '存入房卡，入局时最多携带四张', `${profile.keyPouch.length} 张房卡`, 'to-keypouch', 'vault')}
        ${hubCard('成就', 'ACHIEVEMENTS', '每一局都在往全成就靠近', `${unlocked} / ${R.achievements.length} 已解锁`, 'to-achievements', 'trophy')}
        ${hubCard('记录', 'RECORDS', '最高资产、带出大红数与撤离率', `撤离率 ${record.rate.toFixed(0)}%`, 'to-records', 'chart')}
      </div>

      <div class="hub-readouts">
        <div><span>对局 / 撤离</span><strong>${record.matches} / ${record.extractions}</strong></div>
        <div><span>带出大红</span><strong>${record.redsBroughtOut}</strong></div>
        <div><span>最高总金额</span><strong>${money(record.maxAssets)}</strong></div>
        <div><span>撤离点覆盖</span><strong>${profile.stats.extractionPoints.length} / 6</strong></div>
      </div>
    </main>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* 选择地图 / 入局装备                                                  */
/* ------------------------------------------------------------------ */

function loadoutCard(id) {
  const loadout = R.loadouts[id];
  const selected = app.selectedLoadout === id;
  const affordable = app.profile.cash >= loadout.cost;
  return `<button class="loadout-card ${selected ? 'is-selected' : ''} ${affordable ? '' : 'is-unaffordable'}" data-action="pick-loadout" data-loadout="${id}">
    <span class="loadout-card__top">
      <small>${loadout.en}</small>
      <strong>${money(loadout.cost)}</strong>
    </span>
    <span class="loadout-card__name">${loadout.name}</span>
    <span class="loadout-card__desc">${esc(loadout.desc)}</span>
    <span class="loadout-card__stats">
      <span><small>血量</small><strong>${loadout.health}</strong></span>
      <span><small>护甲</small><strong>${loadout.armor}</strong></span>
      <span><small>血包</small><strong>${loadout.meds}</strong></span>
      <span><small>甲修</small><strong>${loadout.repairs || '—'}</strong></span>
      <span><small>背包</small><strong>${loadout.bag[0]}×${loadout.bag[1]}</strong></span>
    </span>
    <span class="loadout-card__check" aria-hidden="true">${selected ? '✓' : ''}</span>
  </button>`;
}

function selectScreen() {
  const profile = app.profile;
  const loadout = R.loadouts[app.selectedLoadout];
  const remaining = profile.cash - loadout.cost;
  const keyCards = Engine.keyPouchCards(profile, app.selectedMap);
  const keyMax = app.keyBagExpanded ? R.keyCard.expandedMaxEquip : R.keyCard.maxEquip;
  const selectedKeys = app.selectedKeys.filter((name) => keyCards.some((card) => card.name === name)).slice(0, keyMax);
  return `<section class="screen screen--select">
    <header class="topbar">
      <button class="ghost-btn" data-action="back">← 返回</button>
      <div class="topbar__brand">
        ${brandMark()}
        <div><strong>选择地图</strong><small>SELECT MAP / LOADOUT</small></div>
      </div>
      <div class="wallet"><span>资产总金额</span><strong>${money(profile.cash)}</strong></div>
    </header>

    <main class="select-main">
      <div class="section-head">
        <span class="eyebrow">ZONE SELECTION</span>
        <h1>选择地图</h1>
        <p>选择本局地图；落地分区与队伍分布每局随机。</p>
      </div>

      <div class="map-choice">
        <button class="map-tile ${app.selectedMap === 'dam' ? 'is-active' : ''}" data-action="pick-map" data-map="dam">
          <div class="map-tile__visual" aria-hidden="true">${homeArt()}</div>
          <div class="map-tile__meta">
            <span>ZONE-01 · 烽火地带</span>
            <strong>零号大坝</strong>
            <small>27 个点位 · 6 个撤离点 · 6 支队伍 · 25 分钟</small>
          </div>
          <span class="map-tile__tag">${app.selectedMap === 'dam' ? '当前选择' : '点击选择'}</span>
        </button>
        <button class="map-tile ${app.selectedMap === 'longbow' ? 'is-active' : ''}" data-action="pick-map" data-map="longbow">
          <div class="map-tile__visual map-tile__visual--longbow" aria-hidden="true">${homeArt()}</div>
          <div class="map-tile__meta">
            <span>ZONE-02 · 溪谷</span>
            <strong>长弓溪谷</strong>
            <small>${Engine.MAPS.longbow ? Engine.MAPS.longbow.locations.length : 43} 个点位 · 6 个撤离点 · 10 支队伍 · 30 分钟</small>
          </div>
          <span class="map-tile__tag">${app.selectedMap === 'longbow' ? '当前选择' : '点击选择'}</span>
        </button>
      </div>
      </div>

      <div class="section-head section-head--tight">
        <span class="eyebrow">INSERTION LOADOUT</span>
        <h2>入局装备</h2>
        <p>装备费用从资产中扣除。跑刀装没有甲修。</p>
      </div>

      <div class="loadout-grid">
        ${loadoutCard('knife')}
        ${loadoutCard('standard')}
        ${loadoutCard('assault')}
      </div>

      <div class="turtle-block">
        <div>
          <span class="eyebrow">BACKPACK EXPANSION</span>
          <strong>龟包 · 单局背包扩容</strong>
          <small>购买后本局背包容量提升至 5×8 格，入局后消耗，不可重复购买。</small>
        </div>
        <button class="btn ${app.turtleBag ? 'btn--ghost' : 'btn--primary'}" data-action="buy-turtle" ${app.turtleBag || profile.cash < R.turtleBag.cost + loadout.cost ? 'disabled' : ''}>
          ${app.turtleBag ? '已购买 · 入局生效' : profile.cash < R.turtleBag.cost + loadout.cost ? '资产不足' : `购买 ${money(R.turtleBag.cost)}`}
        </button>
      </div>

      <div class="turtle-block">
        <div>
          <span class="eyebrow">KEY POUCH EXPANSION</span>
          <strong>钥匙包扩容 · 单局携带上限提升</strong>
          <small>购买后本局最多携带 ${R.keyCard.expandedMaxEquip} 张房卡，入局后消耗，每次对局需重新购买。</small>
        </div>
        <button class="btn ${app.keyBagExpanded ? 'btn--ghost' : 'btn--primary'}" data-action="buy-keybag" ${app.keyBagExpanded || profile.cash < R.keyCard.expandCost + loadout.cost ? 'disabled' : ''}>
          ${app.keyBagExpanded ? '已购买 · 入局生效' : profile.cash < R.keyCard.expandCost + loadout.cost ? '资产不足' : `购买 ${money(R.keyCard.expandCost)}`}
        </button>
      </div>

      <div class="key-select-block">
        <div class="section-head section-head--tight">
          <span class="eyebrow">KEY POUCH</span>
          <h2>钥匙包</h2>
          <p>当前地图最多携带 ${keyMax} 张房卡，已选 ${selectedKeys.length}/${keyMax}。房卡按地图分类，只显示当前地图可用的房卡。</p>
        </div>
        ${keyCards.length
          ? `<div class="key-select-grid">${keyCards.map((card) => {
            const selected = selectedKeys.includes(card.name);
            const room = Engine.keyRoomForCard(card.name);
            return `<button class="key-card ${selected ? 'is-selected' : ''}" data-action="toggle-key" data-name="${esc(card.name)}">
              <span class="key-card__art">${itemArt(card, 'key-card__image')}</span>
              <span class="key-card__copy">
                <strong>${esc(card.name)}</strong>
                <small>${esc(room?.location || '未知点位')} · 耐久 ${card.durability}/${R.keyCard.durability}</small>
              </span>
              <i class="key-card__check" aria-hidden="true">${selected ? '✓' : '+'}</i>
            </button>`;
          }).join('')}</div>`
          : '<p class="empty-line">钥匙包里还没有房卡。带出房卡后到特勤处存入。</p>'}
      </div>

      <div class="start-bar">
        <div class="start-bar__readout">
          <div><span>资产总金额</span><strong>${money(profile.cash)}</strong></div>
          <div><span>起装花费</span><strong>${money(loadout.cost)}</strong></div>
          <div><span>入局后剩余</span><strong class="${remaining < 0 ? 'is-danger' : ''}">${money(remaining)}</strong></div>
        </div>
        <button class="primary-btn primary-btn--start" data-action="start-run">
          <span class="primary-btn__copy"><strong>进入对局</strong><small>${loadout.name} · ${money(loadout.cost)}</small></span>
          <span class="primary-btn__arrow" aria-hidden="true">→</span>
        </button>
      </div>
    </main>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* 对局                                                                */
/* ------------------------------------------------------------------ */

function taskText(run) {
  const task = run.task;
  if (run.mapId === 'longbow') {
    if (!task.accepted) return `未接取 · ${task.name}`;
    if (task.done) return `${task.name} · 已完成`;
    if (task.step === 0) return '铁穹行动 · 在标杆任务点驻守';
    return '铁穹行动 · 前往储藏站放置炮弹';
  }
  if (!task.accepted) return `未接取 · ${task.name}`;
  if (task.done) return `${task.name} · 已完成`;
  if (task.type === 'wall') {
    return task.step === 0 ? '破壁 · 前往金库保险点开门闸' : '破壁 · 搜刮小保险箱 ×15';
  }
  if (task.step === 0) return '硬通货 · 前往中部工地开井盖';
  if (task.step === 1) return '硬通货 · 前往金库保险点开门闸';
  return '硬通货 · 搜刮金币堆 ×15';
}

function situationClass(id) {
  return `situation situation--${id}`;
}

function matchScreen() {
  const run = app.run;
  if (!run) return homeScreen();
  const loc = D.LOCATION_BY_ID[run.position];
  if (!loc) return homeScreen();

  const locState = Engine.ensureLocation(run, run.position);
  locState.visited = true;
  if (!run.visited.includes(run.position)) run.visited.push(run.position);

  const situation = Engine.situationOf(run);
  const loadout = R.loadouts[run.loadoutId];
  const taskAction = Engine.taskActionFor(run, run.position);
  const gateAction = Engine.gateActionFor(run, run.position);
  const bossAction = Engine.bossActionFor(run, run.position);
  const keyAction = Engine.keyRoomActionFor(run, run.position);
  const passages = (run.passages || []).filter((entry) => entry.from === run.position);
  const detected = run.detectedLocation === run.position;
  const avoidLock = Boolean(run.avoidLock);
  const coreArea = Engine.isCoreLocation(run.position);
  const canLoot = Engine.hasLoot(locState);
  const unopened = locState.containers.filter((container) => !container.opened);
  const safeType = run.safeSpawns[run.position];
  const squadHere = run.squads.some((squad) => squad.alive && squad.locationId === run.position);
  const extraction = R.extraction.find((point) => point.location === loc.id);
  const extractionState = extraction ? Engine.extractionStatus(run, extraction) : null;
  const activity = run.activityEvent;
  const activityHere = activity
    && (activity.type === 'raven' || activity.type === 'airdrop')
    && (activity.points || []).includes(run.position)
    && !(activity.used || []).includes(run.position);

  const tags = [];
  if (unopened.length) tags.push(`容器 ×${unopened.length}`);
  if (safeType === 'big') tags.push('免费大保险箱');
  if (safeType === 'pc') tags.push('免费电脑');
  if (safeType === 'small') tags.push('免费小保险箱');
  if (locState.outdoor) tags.push('露天物资');
  if (locState.ai) tags.push('人机活动');
  if (locState.boss) tags.push(`BOSS ${R.boss.name || '赛伊德'}`);
  if (squadHere) tags.push('敌方小队');
  if (coreArea) tags.push('核心区');
  if (keyAction) tags.push('钥匙房');
  if (detected) tags.push('已被探测 · 伏击不可用');
  if (run.detectionPending) tags.push('已被探测 · 行动有风险');
  if (run.justiceCamp) tags.push('乌鲁鲁的封锁');
  if (avoidLock) tags.push('避其锋芒 · 仅可前进/撤离');
  if (passages.length) tags.push('单向通道');
  if (activity) tags.push(Engine.activityEventLabel(activity));
  if (activityHere) tags.push('本局活动点位');
  if (extraction) tags.push(extractionState.allowed ? '撤离点 · 可用' : '撤离点 · 条件未满足');

  const healthPercent = Math.max(0, Math.min(100, (run.health / run.healthMax) * 100));
  const armorPercent = run.armorMax ? Math.max(0, Math.min(100, (run.armor / run.armorMax) * 100)) : 0;
  const timePercent = Math.max(0, Math.min(100, (run.minutes / R.time.minutes) * 100));
  const bagCells = Engine.gridCells(run.bag);

  return `<section class="screen screen--match">
    <header class="match-head">
      <div class="match-brand">
        ${brandMark()}
        <div><strong>${esc(R.mapName || '零号大坝')}</strong><small>${R.mapId === 'longbow' ? 'LONGBOW VALLEY' : 'ZERO DAM'} · 烽火地带</small></div>
      </div>
      <div class="match-meta">
        <span class="live-badge"><i></i> IN MATCH</span>
        <span class="${situationClass(run.situation)}">${situation.name}</span>
        <span class="match-meta__landing">${esc(run.landingSite)} · ${run.landingZone === 'west' ? '西区' : '东区'}</span>
        ${run.mapId === 'longbow' ? `<span class="match-meta__fish">鱼币 ${numberFormat.format(app.profile.fishCoins || 0)}</span>` : ''}
      </div>
      <button class="ghost-btn ghost-btn--danger" data-action="abandon">中断行动</button>
    </header>

    <div class="match-grid">
      <aside class="match-rail">
        <button class="rail-btn" data-action="open-bag">
          <span class="rail-btn__icon">${icon('bag')}</span>
          <span class="rail-btn__copy"><strong>背包</strong><small>${run.bag.items.length}/${bagCells} 格</small></span>
          <span class="rail-btn__key">B</span>
        </button>
        <button class="rail-btn" data-action="open-map">
          <span class="rail-btn__icon">${icon('map')}</span>
          <span class="rail-btn__copy"><strong>地图</strong><small>已探索 ${run.visited.length}/${D.LOCATIONS.length}</small></span>
          <span class="rail-btn__key">M</span>
        </button>

        <div class="mini-panel">
          <span class="mini-panel__label">标杆任务</span>
          <strong>${esc(taskText(run))}</strong>
          ${taskAction ? '' : `<small>${run.task.accepted ? '' : '在标杆任务点接取'}</small>`}
        </div>

        <div class="mini-panel">
          <span class="mini-panel__label">落地点</span>
          <strong>${esc(run.landingSite)}</strong>
          <small>${run.landingZone === 'west' ? '西区' : '东区'} · ${situation.name}</small>
        </div>

        <div class="mini-panel">
          <span class="mini-panel__label">闸门</span>
          ${run.mapId === 'longbow'
            ? `<div class="gate-row"><span>超星车站闸</span><strong class="${run.gates.train ? 'is-on' : ''}">${run.gates.train ? '已拉' : '未拉'}</strong></div>`
            : `<div class="gate-row"><span>行政西楼闸</span><strong class="${run.gates.west ? 'is-on' : ''}">${run.gates.west ? '已拉' : '未拉'}</strong></div>
          <div class="gate-row"><span>大变电站闸</span><strong class="${run.gates.east ? 'is-on' : ''}">${run.gates.east ? '已拉' : '未拉'}</strong></div>`}
        </div>

        <div class="mini-panel">
          <span class="mini-panel__label">本局带出</span>
          <div class="gate-row"><span>背包</span><strong>${money(Engine.bagValue(run))}</strong></div>
          <div class="gate-row"><span>保险箱</span><strong>${money(Engine.safeValue(run))}</strong></div>
        </div>

        <div class="mini-panel">
          <span class="mini-panel__label">钥匙包 · ${run.keys.length}/${run.keyMax || R.keyCard.maxEquip}</span>
          <strong>${run.keys.length ? run.keys.map((card) => `${esc(card.name)}（${card.durability}）`).join('、') : '未携带房卡'}</strong>
          <small>${run.keys.length ? '开卡时消耗耐久' : '在特勤处钥匙包中选择'}</small>
        </div>
      </aside>

      <main class="match-center">
        <div class="mobile-vitals">
          <div><span>生命</span><strong>${run.health}<small>/${run.healthMax}</small></strong><i style="width:${healthPercent}%"></i></div>
          <div><span>护甲</span><strong>${run.armor}<small>/${run.armorMax}</small></strong><i style="width:${armorPercent}%"></i></div>
          <div><span>时间</span><strong>${run.minutes}<small>MIN</small></strong><i style="width:${timePercent}%"></i></div>
        </div>

        <div class="location-card">
          <div class="location-card__head">
            <span class="region-chip">${loc.region}</span>
            <h1>${loc.name}</h1>
            <span class="search-chip search-chip--${locState.mode}">${Engine.locationSearchLabel(locState)}</span>
          </div>
          <p class="location-card__note">${esc(loc.note)}</p>
          <div class="tag-row">${tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>
          <p class="mobile-brief">任务：${esc(taskText(run))} · ${run.mapId === 'longbow' ? `火车闸门 ${run.gates.train ? '已拉' : '未拉'}` : `闸门：西 ${run.gates.west ? '已拉' : '未拉'} / 东 ${run.gates.east ? '已拉' : '未拉'}`}${locState.boss ? ` · BOSS ${R.boss.name || '赛伊德'}在附近` : ''}</p>
          ${extraction ? `<p class="extract-note ${extractionState.allowed ? 'is-ok' : ''}">撤离条件：${esc(extraction.condition)}${extractionState.allowed ? ' · 当前可用' : ` · ${esc(extractionState.reason)}`}</p>` : ''}
        </div>

        <div class="action-grid">
          <button class="action-btn" data-action="ambush" ${detected || avoidLock ? 'disabled' : ''}>
            <span class="action-btn__icon">${icon('eye')}</span>
            <span class="action-btn__copy"><strong>伏击</strong><small>${avoidLock ? '避其锋芒 · 不可用' : detected ? '已被探测 · 暂不可用' : '蹲最近落地点 · 等一队人'}</small></span>
          </button>
          <button class="action-btn" data-action="search" ${canLoot && !avoidLock ? '' : 'disabled'}>
            <span class="action-btn__icon">${icon('bag')}</span>
            <span class="action-btn__copy"><strong>搜刮</strong><small>${avoidLock ? '避其锋芒 · 不可用' : canLoot ? '开容器 · 老六风险' : '这里已经空了'}</small></span>
          </button>
          <button class="action-btn" data-action="advance" ${loc.adj.length ? '' : 'disabled'}>
            <span class="action-btn__icon">${icon('foot')}</span>
            <span class="action-btn__copy"><strong>前进</strong><small>前往相邻点位</small></span>
          </button>
          <button class="action-btn" data-action="extract">
            <span class="action-btn__icon">${icon('exit')}</span>
            <span class="action-btn__copy"><strong>撤离</strong><small>检查 6 个撤离点</small></span>
          </button>
        </div>

        <div class="context-actions">
          ${taskAction && !avoidLock ? `<button class="context-btn" data-action="task">${esc(taskAction.label)}</button>` : ''}
          ${gateAction && !avoidLock ? `<button class="context-btn" data-action="gate">${esc(gateAction.label)}</button>` : ''}
          ${bossAction && !avoidLock ? `<button class="context-btn context-btn--boss" data-action="boss">${esc(bossAction.label)}</button>` : ''}
          ${keyAction && !avoidLock ? `<button class="context-btn" data-action="keyroom">${esc(keyAction.label)}</button>` : ''}
          ${Engine.canFishAt(run, run.position) && !avoidLock ? '<button class="context-btn context-btn--fish" data-action="start-fishing">钓鱼</button>' : ''}
          ${run.mapId === 'longbow' && (run.position === '世外桃源' || run.position === '溪谷岩洞') && !avoidLock ? '<button class="context-btn context-btn--fish" data-action="fish-shop">交易（鱼）</button>' : ''}
          ${activityHere && !avoidLock ? `<button class="context-btn context-btn--event" data-action="activity-point" data-type="${activity.type}">${activity.type === 'raven' ? '渡鸦路灯' : '空投物资'}</button>` : ''}
          ${passages.map((entry) => `<button class="context-btn" data-action="passage" data-id="${esc(entry.to)}">通道 → ${esc(D.LOCATION_BY_ID[entry.to]?.name || entry.to)}</button>`).join('')}
          ${avoidLock ? '<span class="context-hint">已避其锋芒：只能前进、走通道或撤离。</span>' : (!taskAction && !gateAction && !bossAction && !keyAction && !passages.length ? `<span class="context-hint">${loc.taskRole ? '当前点位没有可执行的额外操作。' : '搜索、移动或前往撤离点。'}</span>` : '')}
        </div>

        <div class="adj-block">
          <div class="adj-block__head"><span>前进 / 相邻点位</span><small>点击移动，消耗行动时间</small></div>
          <div class="adj-list">
            ${loc.adj.map((id) => {
              const target = D.LOCATION_BY_ID[id];
              return `<button class="adj-chip" data-action="move" data-id="${id}">
                <strong>${target.name}</strong><small>${target.region}</small>
              </button>`;
            }).join('')}
          </div>
        </div>

        <div class="match-tips">
          <span class="eyebrow">FIELD NOTES / 行动提示</span>
          <div class="match-tips__grid">
            <div><strong>搜刮</strong><span>搜刮前、完成搜刮后各 10% 老六；人机会在点位里打冷枪。</span></div>
            <div><strong>撤离</strong><span>撤离不受相邻限制，但每个撤离点的条件必须满足。</span></div>
            <div><strong>损失</strong><span>撤离失败只带出保险箱，背包物资全部丢失。</span></div>
            <div><strong>时间</strong><span>伏击/搜刮/前进每次选择消耗 1 分钟；撤离固定消耗 3 分钟。</span></div>
          </div>
        </div>
      </main>

      <aside class="match-side">
        <div class="vitals">
          <div class="vital">
            <div class="vital__head"><span>${icon('heart')} 生命</span><strong>${run.health}<small>/${run.healthMax}</small></strong></div>
            <div class="vital__bar"><i style="width:${healthPercent}%"></i></div>
          </div>
          <div class="vital vital--armor">
            <div class="vital__head"><span>${icon('shield')} 护甲</span><strong>${run.armor}<small>/${run.armorMax}</small></strong></div>
            <div class="vital__bar"><i style="width:${armorPercent}%"></i></div>
          </div>
          <div class="vital vital--time">
            <div class="vital__head"><span>${icon('clock')} 剩余时间</span><strong>${run.minutes}<small>MIN</small></strong></div>
            <div class="vital__bar"><i style="width:${timePercent}%"></i></div>
          </div>
          <div class="vital__meta"><span>${loadout.name}</span><span>血包 ${run.meds}</span><span>甲修 ${run.repairs}</span></div>
        </div>

        <div class="log-panel">
          <header class="log-panel__head"><span>行动日志</span><small>LIVE FEED</small></header>
          <div class="log-list">
            ${run.log.length ? run.log.map((entry) => `<div class="log-entry log-entry--${entry.tone}"><i></i><span>${esc(entry.text)}</span></div>`).join('') : '<p class="empty-line">还没有动静。</p>'}
          </div>
        </div>
      </aside>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* 结算                                                                */
/* ------------------------------------------------------------------ */

function broughtGroups(names) {
  const map = new Map();
  for (const name of names) map.set(name, (map.get(name) || 0) + 1);
  return [...map.entries()].map(([name, count]) => ({ name, count, def: ITEM_DEFS[name] })).filter((entry) => entry.def);
}

function resultScreen() {
  const result = app.lastResult;
  if (!result) return homeScreen();
  const groups = broughtGroups(result.brought);
  return `<section class="screen screen--result ${result.success ? 'is-success' : 'is-failure'}">
    <div class="result-halo" aria-hidden="true"></div>
    <div class="result-card">
      <span class="eyebrow">EXTRACTION REPORT / 对局结算</span>
      <h1>${result.success ? '撤离成功' : '撤离失败'}</h1>
      <p class="result-sub">${result.success
        ? `从 ${result.extractionName} 撤离`
        : `${result.reason} · 仅保险箱物资带出，背包遗失 ${Number(result.lostBagCount) || 0} 件 / ${money(result.lostBagValue || 0)}`}</p>

      <div class="result-stats">
        <div><span>带出物资总价值</span><strong>${money(result.totalValue)}</strong></div>
        <div><span>背包 / 保险箱</span><strong>${result.bagCount} / ${result.safeCount} 件</strong></div>
        <div><span>战胜小队</span><strong>${result.squadKills}</strong></div>
        <div><span>剩余时间</span><strong>${result.minutes} 分钟</strong></div>
      </div>

      <div class="result-items">
        <div class="result-items__head"><span>带出物资</span><small>${result.success ? '背包 + 保险箱已带回特勤处' : '仅保险箱物资带出，背包遗失'}</small></div>
        ${groups.length ? groups.map((group) => `<div class="result-item q-${group.def.quality}">
          ${itemThumb(group.def)}
          <span>${group.name}</span>
          <small>${group.def.w}×${group.def.h}</small>
          <strong>${group.count > 1 ? `×${group.count}` : ''} ${money(group.def.value * group.count)}</strong>
        </div>`).join('') : '<p class="empty-line">什么都没有带出来。</p>'}
      </div>

      ${result.unlocked.length ? `<div class="result-unlocks">
        <span class="eyebrow">ACHIEVEMENT UNLOCKED</span>
        ${result.unlocked.map((achievement) => `<div class="unlock-row"><i>✦</i><strong>${achievement.name}</strong><span>${achievement.desc}</span></div>`).join('')}
      </div>` : ''}

      <button class="primary-btn primary-btn--wide" data-action="result-hub">
        <span class="primary-btn__copy"><strong>返回特勤处</strong><small>整理物资，准备下一局</small></span>
        <span class="primary-btn__arrow" aria-hidden="true">→</span>
      </button>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* 收藏室 / 交易行                                                     */
/* ------------------------------------------------------------------ */

function stashRows(names, options) {
  if (!names.length) return '<p class="empty-line">空空如也。</p>';
  return names.map((name) => itemRow(name, options)).join('');
}

function collectionScreen() {
  const profile = app.profile;
  const bagValue = profile.stash.bag.reduce((sum, name) => sum + (ITEM_DEFS[name]?.value || 0), 0);
  const safeValue = profile.stash.safe.reduce((sum, name) => sum + (ITEM_DEFS[name]?.value || 0), 0);
  const tab = ['red', 'limited', 'fish', 'out', 'region'].includes(app.collectionTab) ? app.collectionTab : 'red';
  const lists = { red: RED_LIST, limited: LIMITED_LIST, fish: FISH_LIST, out: OUT_LIST, region: REGION_LIST };
  const list = lists[tab];
  const labels = { red: '红色藏品', limited: '限定藏品', fish: '鱼类图鉴', out: '绝版藏品', region: '地区限定藏品' };
  const candidates = tab === 'limited'
    ? Engine.collectibleLimitedItems(profile)
    : tab === 'fish'
      ? Engine.collectibleFishItems(profile)
      : tab === 'out'
        ? Engine.collectibleOutItems(profile)
        : tab === 'region'
          ? Engine.collectibleRegionItems(profile)
          : Engine.collectibleRedItems(profile);
  const ownedCount = list.filter((item) => profile.collection.includes(item.name)).length;
  return `<section class="screen screen--collection">
    <header class="topbar">
      <button class="ghost-btn" data-action="back">← 返回</button>
      <div class="topbar__brand">${brandMark()}<div><strong>收藏室</strong><small>COLLECTION</small></div></div>
      <div class="wallet"><span>资产总金额</span><strong>${money(profile.cash)}</strong></div>
    </header>

    <main class="collection-main">
      <div class="section-head section-head--tight">
        <span class="eyebrow">COLLECTION VAULT</span>
        <h1>收藏室</h1>
        <p>红色藏品、限定藏品、鱼类图鉴与绝版藏品分栏收藏。放入后无法取出，已有藏品会被跳过。</p>
      </div>

      <div class="collection-tabs">
        <button class="collection-tab ${tab === 'red' ? 'is-active' : ''}" data-action="collection-tab" data-tab="red">红色藏品 <small>${RED_LIST.filter((item) => profile.collection.includes(item.name)).length}/${RED_LIST.length}</small></button>
        <button class="collection-tab ${tab === 'limited' ? 'is-active' : ''}" data-action="collection-tab" data-tab="limited">限定藏品 <small>${LIMITED_LIST.filter((item) => profile.collection.includes(item.name)).length}/${LIMITED_LIST.length}</small></button>
        <button class="collection-tab ${tab === 'fish' ? 'is-active' : ''}" data-action="collection-tab" data-tab="fish">鱼类图鉴 <small>${FISH_LIST.filter((item) => profile.collection.includes(item.name)).length}/${FISH_LIST.length}</small></button>
        <button class="collection-tab ${tab === 'out' ? 'is-active' : ''}" data-action="collection-tab" data-tab="out">绝版藏品 <small>${OUT_LIST.filter((item) => profile.collection.includes(item.name)).length}/${OUT_LIST.length}</small></button>
        <button class="collection-tab ${tab === 'region' ? 'is-active' : ''}" data-action="collection-tab" data-tab="region">地区限定藏品 <small>${REGION_LIST.filter((item) => profile.collection.includes(item.name)).length}/${REGION_LIST.length}</small></button>
      </div>

      <div class="collection-grid">
        <section class="panel stash-panel">
          <header class="panel-head"><div><strong>背包物资</strong><small>${profile.stash.bag.length} 件 · ${money(bagValue)}</small></div></header>
          <div class="stash-list">${stashRows(profile.stash.bag)}</div>
          <header class="panel-head panel-head--sub"><div><strong>个人保险箱</strong><small>${profile.stash.safe.length} 件 · ${money(safeValue)}</small></div></header>
          <div class="stash-list">${stashRows(profile.stash.safe)}</div>
        </section>

        <section class="panel collection-panel">
          <header class="panel-head"><div><strong>${labels[tab]}</strong><small>${ownedCount} / ${list.length} 件</small></div></header>
          <div class="collection-list">
            ${list.map((item) => {
              const owned = profile.collection.includes(item.name);
              const detailAction = tab === 'fish' ? 'fish-info' : 'collection-info';
              return `<div class="collection-item ${owned ? 'is-owned' : ''} is-clickable" data-action="${detailAction}" data-name="${esc(item.name)}" role="button" tabindex="0">
                ${itemThumb(item)}
                <div><strong>${item.name}</strong><small>${item.subCat ? `${item.subCat} · ` : ''}${item.w}×${item.h} · ${item.category === '鱼类' ? `${numberFormat.format(item.fishValue || item.value)} 鱼币` : money(item.value)}</small></div>
                <span>${owned ? '已收藏' : '未获得'}</span>
              </div>`;
            }).join('')}
          </div>
        </section>
      </div>

      <div class="footer-actions">
        <button class="primary-btn" data-action="${tab === 'limited' ? 'collect-limited' : tab === 'fish' ? 'collect-fish' : tab === 'out' ? 'collect-out' : tab === 'region' ? 'collect-region' : 'collect-all'}" ${candidates.length ? '' : 'disabled'}>
          <span class="primary-btn__copy"><strong>一键放入${labels[tab]}</strong><small>${candidates.length ? `${candidates.length} 件可放入` : '没有可放入的藏品'}</small></span>
        </button>
        <button class="ghost-btn ghost-btn--wide" data-action="back">返回</button>
      </div>
    </main>
  </section>`;
}

function collectionItemSources(item) {
  if (item.subCat === '地区限定藏品') {
    const special = Engine.MAPS.longbow && Engine.MAPS.longbow.specialOutdoor;
    const rule = special && special[item.name];
    const points = rule && Array.isArray(rule.points) ? rule.points : [];
    return [
      '长弓溪谷露天额外刷新',
      ...(points.length ? [`刷新点位：${points.join('、')}`] : []),
    ];
  }
  if (item.category === '绝版藏品') {
    return ['交易行鱼币兑换'];
  }
  if (item.category === '限定藏品') {
    const labels = {
      活动藏品: '局内活动事件、空投物资',
      限定手办: '手办活动事件、空投物资',
      联动藏品: '联动活动事件、空投物资',
      节日藏品: '节日活动事件、实验服、旅行袋',
    };
    return [labels[item.subCat] || '局内活动事件、空投物资', '交易行老虎机'];
  }
  if (Array.isArray(item.from) && item.from.length) {
    return [`容器：${item.from.join('、')}`];
  }
  return ['局内搜索 / 交易行'];
}

function openCollectionItemInfo(name) {
  const item = ITEM_DEFS[name];
  if (!item || item.category === '鱼类') return;
  const qualityLabel = { purple: '紫色', gold: '金色', red: '红色', blue: '蓝色' }[item.quality] || item.quality;
  const sources = collectionItemSources(item);
  dialog({
    kicker: 'COLLECTION / 藏品',
    title: item.name,
    wide: true,
    closable: true,
    actions: [],
    body: `<div class="fish-detail item-detail">
      <div class="fish-detail__art">${itemArt(item, 'fish-detail__image')}<span class="q-badge q-${item.quality}">${esc(qualityLabel)}品质</span></div>
      <div class="fish-detail__copy">
        <p class="fish-detail__lead">收藏室 · ${esc(item.subCat || item.category)}</p>
        <dl class="fish-detail__stats">
          <div><dt>品质</dt><dd>${esc(qualityLabel)}</dd></div>
          <div><dt>容量</dt><dd>${item.w}×${item.h}</dd></div>
          <div><dt>价值</dt><dd>${money(item.value)}</dd></div>
        </dl>
        <div class="fish-detail__section"><span>获取途径</span><div class="fish-detail__tags">${sources.map((source) => `<i>${esc(source)}</i>`).join('')}</div></div>
      </div>
    </div>`,
  });
}

function openFishInfo(name) {
  const item = ITEM_DEFS[name];
  if (!item || item.category !== '鱼类') return;
  const fishing = Engine.MAPS.longbow && Engine.MAPS.longbow.fishing;
  const habitat = fishing && fishing.habitats ? fishing.habitats[name] : null;
  const locations = habitat === 'all'
    ? (fishing.locations || [])
    : (Array.isArray(habitat) ? habitat : []);
  const rod = fishing && Array.isArray(fishing.rods)
    ? fishing.rods.find((entry) => (entry.fish || []).includes(name))
    : null;
  const qualityLabel = { purple: '紫色', gold: '金色', red: '红色', blue: '蓝色' }[item.quality] || item.quality;
  dialog({
    kicker: 'FISH CODEX / 鱼类图鉴',
    title: item.name,
    wide: true,
    closable: true,
    actions: [],
    body: `<div class="fish-detail">
      <div class="fish-detail__art">${itemArt(item, 'fish-detail__image')}<span class="q-badge q-${item.quality}">${esc(qualityLabel)}品质</span></div>
      <div class="fish-detail__copy">
        <p class="fish-detail__lead">长弓溪谷鱼类图鉴</p>
        <dl class="fish-detail__stats">
          <div><dt>品质</dt><dd>${esc(qualityLabel)}</dd></div>
          <div><dt>容量</dt><dd>${item.w}×${item.h}</dd></div>
          <div><dt>价值</dt><dd>${numberFormat.format(item.fishValue || item.value)} 鱼币</dd></div>
          <div><dt>所需鱼竿</dt><dd>${rod ? esc(rod.name) : '未知'}</dd></div>
        </dl>
        <div class="fish-detail__section"><span>出没点位</span><div class="fish-detail__tags">${locations.length ? locations.map((location) => `<i>${esc(location)}</i>`).join('') : '<em>暂无记录</em>'}</div></div>
      </div>
    </div>`,
  });
}

function keyPouchScreen() {
  const profile = app.profile;
  const stored = Engine.keyPouchCards(profile);
  const available = Engine.availableKeyCards(profile);
  return `<section class="screen screen--keypouch">
    <header class="topbar">
      <button class="ghost-btn" data-action="back">← 返回</button>
      <div class="topbar__brand">${brandMark()}<div><strong>钥匙包</strong><small>KEY POUCH</small></div></div>
      <div class="wallet"><span>已存入</span><strong>${stored.length} 张</strong></div>
    </header>

    <main class="keypouch-main">
      <div class="section-head section-head--tight">
        <span class="eyebrow">KEY POUCH</span>
        <h1>钥匙包</h1>
        <p>存入后的房卡不能取出，也不能卖出。房卡按地图分类；入局时默认最多携带 ${R.keyCard.maxEquip} 张，购买扩容后本局最多 ${R.keyCard.expandedMaxEquip} 张。每开一次钥匙房消耗 ${R.keyCard.useCost} 点耐久，耐久归零销毁。</p>
      </div>

      <div class="keypouch-grid">
        <section class="panel">
          <header class="panel-head"><div><strong>已存入房卡</strong><small>${stored.length} 张</small></div></header>
          <div class="keypouch-list">
            ${stored.length ? stored.map((card) => {
              const room = Engine.keyRoomForCard(card.name, card.map);
              return `<div class="keypouch-row q-${card.quality}">
                ${itemThumb(card)}
                <div><strong>${esc(card.name)}</strong><small>${card.map === 'longbow' ? '长弓溪谷' : '零号大坝'} · ${esc(room?.location || '未知点位')} · 耐久 ${card.durability}/${R.keyCard.durability}</small></div>
                <span>${esc(room?.name || '钥匙房')}</span>
              </div>`;
            }).join('') : '<p class="empty-line">还没有房卡。带出房卡后可以在右侧存入。</p>'}
          </div>
        </section>

        <section class="panel">
          <header class="panel-head"><div><strong>仓库中的房卡</strong><small>${available.length} 种可存入</small></div></header>
          <div class="keypouch-list">
            ${available.length ? available.map((card) => {
              const room = Engine.keyRoomForCard(card.name, card.map);
              return `<div class="keypouch-row q-${card.quality}">
                ${itemThumb(card)}
                <div><strong>${esc(card.name)}</strong><small>${card.map === 'longbow' ? '长弓溪谷' : '零号大坝'} · ${esc(room?.location || '未知点位')} · 价值 ${money(card.value)}</small></div>
                <div class="keypouch-row__actions">
                  <button class="btn btn--small" data-action="deposit-key" data-name="${esc(card.name)}">存入</button>
                  <button class="btn btn--small btn--ghost" data-action="sell-key" data-name="${esc(card.name)}">卖出</button>
                </div>
              </div>`;
            }).join('') : '<p class="empty-line">仓库里没有可存入的房卡。</p>'}
          </div>
        </section>
      </div>

      <div class="footer-actions">
        <button class="ghost-btn ghost-btn--wide" data-action="back">返回</button>
      </div>
    </main>
  </section>`;
}

function marketScreen() {
  const profile = app.profile;
  const all = [...profile.stash.bag, ...profile.stash.safe];
  const total = Engine.stashValue(profile);
  return `<section class="screen screen--market">
    <header class="topbar">
      <button class="ghost-btn" data-action="back">← 返回</button>
      <div class="topbar__brand">${brandMark()}<div><strong>交易行</strong><small>MARKET</small></div></div>
      <div class="wallet"><span>资产总金额</span><strong>${money(profile.cash)}</strong><small class="wallet__fish">鱼币 ${numberFormat.format(profile.fishCoins || 0)}</small></div>
    </header>

    <main class="market-main">
      <div class="section-head section-head--tight">
        <span class="eyebrow">MARKET TERMINAL</span>
        <h1>交易行</h1>
        <p>一键卖出背包与保险箱里的全部物资。红色物资可以先放进收藏室，再卖剩下的。</p>
      </div>

      <div class="market-summary">
        <div><span>待售件数</span><strong>${all.length}</strong></div>
        <div><span>待售总价值</span><strong>${money(total)}</strong></div>
        <div><span>当前资产</span><strong>${money(profile.cash)}</strong></div>
      </div>

      <section class="panel market-list-panel">
        <header class="panel-head"><div><strong>待售物资</strong><small>背包 ${profile.stash.bag.length} 件 / 保险箱 ${profile.stash.safe.length} 件</small></div></header>
        <div class="stash-list stash-list--market">${stashRows(all, { sell: true })}</div>
      </section>

      <section class="panel slot-panel">
        <header class="panel-head"><div><strong>老虎机</strong><small>100w 一次 · 三格同图即中奖</small></div><span class="slot-plays">中奖前累计 ${profile.stats.slotPlays || 0} 次</span></header>
        <div class="slot-machine">
          <div class="slot-reels">
            ${(app.slotDisplay || [1, 2, 3]).map((symbol, index) => `<span class="slot-reel" data-slot-index="${index}"><img src="./assets/laohuji/${symbol}.jpg" alt="图案 ${symbol}"></span>`).join('')}
          </div>
          <div class="slot-copy">
            <p>每次游玩消耗 100w 哈夫币。只有三个格子图案完全相同时才会中奖，奖品会直接放入仓库。</p>
            <button class="primary-btn" data-action="slot-spin" ${profile.cash >= R.slot.cost ? '' : 'disabled'}>
              <span class="primary-btn__copy"><strong>游玩老虎机</strong><small>${money(R.slot.cost)} / 次</small></span>
            </button>
          </div>
        </div>
      </section>

      <div class="footer-actions">
        <button class="primary-btn" data-action="sell-all" ${all.length ? '' : 'disabled'}>
          <span class="primary-btn__copy"><strong>一键卖出</strong><small>${all.length ? `预计 ${money(total)}` : '没有可卖的物资'}</small></span>
        </button>
        <button class="ghost-btn ghost-btn--wide" data-action="to-exchange">鱼币兑换</button>
        <button class="ghost-btn ghost-btn--wide" data-action="bankruptcy">破产专用</button>
        <button class="ghost-btn ghost-btn--wide" data-action="back">返回</button>
      </div>
    </main>
  </section>`;
}

function exchangeScreen() {
  const profile = app.profile;
  const items = [
    ['黄金鸟窝', 50000000], ['音乐家鸟窝', 50000000],
    ['阿萨拉口风琴', 20000000], ['阿萨拉一号', 30000000],
  ];
  return `<section class="screen screen--market">
    <header class="topbar">
      <button class="ghost-btn" data-action="back">← 返回</button>
      <div class="topbar__brand">${brandMark()}<div><strong>鱼币兑换</strong><small>EXCHANGE</small></div></div>
      <div class="wallet"><span>鱼币</span><strong>${numberFormat.format(profile.fishCoins || 0)}</strong></div>
    </header>
    <main class="market-main">
      <div class="section-head section-head--tight">
        <span class="eyebrow">FISH COIN EXCHANGE</span>
        <h1>鱼币兑换</h1>
        <p>兑换后物资直接放入仓库。</p>
      </div>
      <section class="panel market-list-panel">
        <div class="exchange-grid">
          ${items.map(([name, cost]) => {
            const item = ITEM_DEFS[name];
            if (!item) return '';
            return `<button class="exchange-card" data-action="exchange-buy" data-name="${esc(name)}" ${profile.fishCoins >= cost ? '' : 'disabled'}>
              ${itemThumb(item)}
              <strong>${name}</strong>
              <small>${item.w}×${item.h} · ${numberFormat.format(cost)} 鱼币</small>
            </button>`;
          }).join('')}
        </div>
      </section>
      <div class="footer-actions"><button class="ghost-btn ghost-btn--wide" data-action="back">返回</button></div>
    </main>
  </section>`;
}


function warehouseScreen() {
  const profile = app.profile;
  const all = profile.warehouse || [];
  const pageSize = 8 * 9;
  const pages = Math.max(1, Math.ceil(all.length / pageSize));
  const page = Math.min(Math.max(0, app.warehousePage || 0), pages - 1);
  const slice = all.slice(page * pageSize, (page + 1) * pageSize);
  const total = Engine.warehouseValue(profile);
  const rows = slice.map((name) => {
    const item = ITEM_DEFS[name];
    if (!item) return '';
    return `<button class="warehouse-slot q-${item.quality}" data-action="warehouse-item" data-name="${esc(name)}">
      ${itemThumb(item)}
      <span>${esc(item.name)}</span>
      <small>${money(item.value)}</small>
    </button>`;
  }).join('');
  return `<section class="screen screen--warehouse">
    <header class="topbar">
      <button class="ghost-btn" data-action="back">← 返回</button>
      <div class="topbar__brand">${brandMark()}<div><strong>仓库</strong><small>WAREHOUSE</small></div></div>
      <div class="wallet"><span>仓库总价值</span><strong>${money(total)}</strong></div>
    </header>
    <main class="list-main">
      <div class="section-head section-head--tight">
        <span class="eyebrow">WAREHOUSE / 8×9</span>
        <h1>仓库</h1>
        <p>所有物资都可以转入仓库。点击物资可卖出或放入收藏室；收藏室已有的藏品会被拒绝。</p>
      </div>
      <div class="warehouse-summary">
        <button class="btn btn--small" data-action="warehouse-deposit" ${(profile.stash.bag.length + profile.stash.safe.length) ? '' : 'disabled'}>一键放入</button>
        <span>${all.length} 件物资</span>
        <span>第 ${page + 1} / ${pages} 页</span>
        <span>每页 8×9 格</span>
      </div>
      <section class="panel warehouse-panel">
        <div class="warehouse-grid">${rows || '<p class="empty-line">仓库还是空的。可以从交易行页一键放入带出的物资。</p>'}</div>
      </section>
      <div class="footer-actions">
        <button class="primary-btn" data-action="warehouse-deposit" ${(profile.stash.bag.length + profile.stash.safe.length) ? '' : 'disabled'}>
          <span class="primary-btn__copy"><strong>一键放入</strong><small>把背包与保险箱里的物资转入仓库</small></span>
        </button>
        <button class="ghost-btn ghost-btn--wide" data-action="warehouse-page" data-page="${Math.max(0, page - 1)}" ${page > 0 ? '' : 'disabled'}>上一页</button>
        <button class="ghost-btn ghost-btn--wide" data-action="warehouse-page" data-page="${Math.min(pages - 1, page + 1)}" ${page < pages - 1 ? '' : 'disabled'}>下一页</button>
        <button class="ghost-btn ghost-btn--wide" data-action="back">返回</button>
      </div>
    </main>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* 成就 / 记录                                                         */
/* ------------------------------------------------------------------ */

function achievementsScreen() {
  const profile = app.profile;
  const list = Engine.achievementList(profile);
  const unlocked = list.filter((item) => item.unlocked).length;
  return `<section class="screen screen--achievements">
    <header class="topbar">
      <button class="ghost-btn" data-action="back">← 返回</button>
      <div class="topbar__brand">${brandMark()}<div><strong>成就</strong><small>ACHIEVEMENTS</small></div></div>
      <div class="wallet"><span>已解锁</span><strong>${unlocked} / ${list.length}</strong></div>
    </header>

    <main class="list-main">
      <div class="section-head section-head--tight">
        <span class="eyebrow">FIELD RECORD</span>
        <h1>成就</h1>
        <p>已解锁的排在前面，未解锁的按原始顺序排在后面。</p>
      </div>
      <div class="achievement-list">
        ${list.map((achievement, index) => `<div class="achievement ${achievement.unlocked ? 'is-unlocked' : ''}">
          <span class="achievement__index">${String(index + 1).padStart(2, '0')}</span>
          <div class="achievement__body">
            <strong>${achievement.name}</strong>
            <small>${achievement.desc}</small>
          </div>
          <span class="achievement__state">${achievement.unlocked ? `已解锁 · ${dateText(achievement.unlockedAt)}` : '未解锁'}</span>
        </div>`).join('')}
      </div>
    </main>
  </section>`;
}

function recordsScreen() {
  const profile = app.profile;
  const record = Engine.recordStats(profile);
  return `<section class="screen screen--records">
    <header class="topbar">
      <button class="ghost-btn" data-action="back">← 返回</button>
      <div class="topbar__brand">${brandMark()}<div><strong>记录</strong><small>RECORDS</small></div></div>
      <div class="wallet"><span>资产总金额</span><strong>${money(profile.cash)}</strong></div>
    </header>

    <main class="list-main">
      <div class="section-head section-head--tight">
        <span class="eyebrow">CAREER RECORD</span>
        <h1>记录</h1>
        <p>最高总金额、带出大红数与撤离率。</p>
      </div>

      <div class="record-grid">
        <div class="record-card"><span>最高总金额</span><strong>${money(record.maxAssets)}</strong><small>资产到达过的最高点</small></div>
        <div class="record-card"><span>带出大红数</span><strong>${record.redsBroughtOut}<small> 件</small></strong><small>3×3 / 3×4 红色物资</small></div>
        <div class="record-card"><span>撤离率</span><strong>${record.rate.toFixed(1)}<small>%</small></strong><small>${record.extractions} 次撤离 / ${record.matches} 局</small></div>
      </div>

      <div class="record-extra">
        <div><span>对局总数</span><strong>${record.matches}</strong></div>
        <div><span>成功撤离</span><strong>${record.extractions}</strong></div>
        <div><span>撤离点覆盖</span><strong>${profile.stats.extractionPoints.length} / 6</strong></div>
        <div><span>最高单局带出</span><strong>${money(profile.stats.bestExtractionValue)}</strong></div>
      </div>
    </main>
  </section>`;
}

function updatesScreen() {
  return `<section class="screen screen--updates">
    <header class="topbar">
      <button class="ghost-btn" data-action="back">← 返回</button>
      <div class="topbar__brand">${brandMark()}<div><strong>更新公告</strong><small>PATCH NOTES</small></div></div>
      <div class="wallet"><span>版本</span><strong>${UPDATES.length ? esc(UPDATES[0].tag) : '—'}</strong></div>
    </header>

    <main class="updates-main">
      <div class="section-head section-head--tight">
        <span class="eyebrow">PATCH NOTES / 行动记录</span>
        <h1>更新公告</h1>
        <p>只记录本次改了什么，不罗列具体数值。</p>
      </div>

      <div class="updates-list">
        ${UPDATES.length ? UPDATES.map((entry, index) => `<article class="update-card ${index === 0 ? 'is-latest' : ''}">
          <header class="update-card__head">
            <div>
              <span class="update-card__date">${esc(entry.date)}</span>
              <span class="update-card__tag">${esc(entry.tag)}</span>
            </div>
            <h2>${esc(entry.title)}</h2>
          </header>
          <ul>${entry.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
        </article>`).join('') : '<p class="empty-line">暂无更新公告。</p>'}
      </div>
    </main>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* 弹层：通用对话框                                                     */
/* ------------------------------------------------------------------ */

function panelHtml(options) {
  const {
    kicker = '',
    title = '',
    body = '',
    actions = [],
    footer = '',
    wide = false,
    closable = true,
    extraClass = '',
  } = options;
  return `<div class="overlay">
    <div class="overlay__panel ${wide ? 'is-wide' : ''} ${extraClass}" role="dialog" aria-modal="true">
      <header class="overlay__head">
        <div><span class="eyebrow">${kicker}</span><h2>${title}</h2></div>
        ${closable ? '<button class="overlay__close" data-action="close-overlay" aria-label="关闭">×</button>' : ''}
      </header>
      <div class="overlay__body">${body}</div>
      ${footer || (actions.length ? `<footer class="overlay__actions">${actions.map((action, index) => `<button class="btn ${action.tone || ''}" data-action="dialog" data-index="${index}" ${action.disabled ? 'disabled' : ''}>${action.label}</button>`).join('')}</footer>` : '')}
    </div>
  </div>`;
}

function clearFishingAnimation() {
  if (app.fishingRaf) {
    cancelAnimationFrame(app.fishingRaf);
    app.fishingRaf = null;
  }
}

function updateFishingTensionUi() {
  const overlay = app.overlay;
  if (!overlay || overlay.type !== 'fishing' || overlay.phase !== 'reel') return;
  const labels = ['深绿', '浅绿', '浅黄', '深黄', '橙红', '深红'];
  const tension = Math.max(0, Math.min(6, Number(overlay.tension)));
  const pointer = document.querySelector('.tension-pointer');
  if (pointer) {
    pointer.style.left = `${Math.max(5, Math.min(95, (tension / 6) * 100))}%`;
  }
  const label = document.querySelector('[data-fishing-tension]');
  if (label) label.textContent = `当前张力 ${labels[Math.min(5, Math.max(0, Math.floor(tension)))]}`;
}

function startFishingAnimation() {
  clearFishingAnimation();
  const overlay = app.overlay;
  if (!overlay || overlay.type !== 'fishing' || overlay.phase !== 'reel') return;
  const spin = document.querySelector('.timing-ring-spin');
  if (!spin) return;
  const green = Math.max(1, Math.min(180, Number(overlay.timingGreen) || 55));
  spin.style.setProperty(
    'background',
    `conic-gradient(from 0deg,#4bd18b 0deg ${green}deg,rgba(255,255,255,.16) ${green}deg 360deg)`,
    'important'
  );
  overlay.tensionUpdatedAt = Date.now();
  const tick = () => {
    if (app.overlay !== overlay || overlay.phase !== 'reel') return;
    const now = Date.now();
    const elapsed = now - (overlay.tensionUpdatedAt || now);
    overlay.tensionUpdatedAt = now;
    overlay.tension = Math.min(6, (Number(overlay.tension) || 0) + elapsed / (overlay.driftMs || 3000));
    if (overlay.tension >= 6) {
      finishFishingEscape();
      return;
    }
    updateFishingTensionUi();
    const duration = overlay.circleDuration || 1200;
    const angle = (((now - (overlay.reelStartedAt || now)) + (overlay.circleDelay || 0)) % duration) / duration * 360;
    spin.style.transform = `rotate(${angle}deg)`;
    app.fishingRaf = requestAnimationFrame(tick);
  };
  app.fishingRaf = requestAnimationFrame(tick);
}

function clearFishingTimer() {
  if (app.fishingTimer) {
    window.clearTimeout(app.fishingTimer);
    app.fishingTimer = null;
  }
}

function openFishing() {
  const run = app.run;
  if (!run || !Engine.canFishAt(run, run.position)) return;
  clearFishingTimer();
  clearFishingAnimation();
  app.overlay = {
    type: 'fishing',
    locId: run.position,
    phase: 'rod',
    rod: (app.profile.rods || ['beginner'])[0] || 'beginner',
    tension: 2,
  };
  renderOverlay();
}

function fishingOverlayHtml() {
  const overlay = app.overlay;
  const run = app.run;
  if (!overlay || !run) return '';
  const rods = Engine.fishingRods(app.profile).filter((rod) => rod.owned);
  const rod = rods.find((entry) => entry.id === overlay.rod) || rods[0];
  const labels = ['深绿', '浅绿', '浅黄', '深黄', '橙红', '深红'];
  const tension = Math.max(0, Math.min(6, Number(overlay.tension)));
  const pointerLeft = Math.max(5, Math.min(95, (tension / 6) * 100));
  const currentLabel = labels[Math.min(5, Math.max(0, Math.floor(tension)))];
  const quality = overlay.hookedFish?.quality || 'purple';
  const qualityLabel = { purple: '紫色鱼', gold: '金色鱼', red: '红色鱼' }[quality] || '鱼';
  const greenDeg = Number(overlay.timingGreen) || 55;
  const biteMessage = overlay.biteMessage || '鱼咬钩了！';
  return `<div class="overlay-backdrop"><section class="panel fishing-panel">
    <header class="panel-head"><div><strong>钓鱼</strong><small>${esc(D.LOCATION_BY_ID[overlay.locId]?.name || '')} · 鱼币 ${numberFormat.format(app.profile.fishCoins || 0)}</small></div><button class="ghost-btn" data-action="fishing-close">关闭</button></header>
    <div class="fishing-body">
      <div class="fishing-rods">
        ${rods.map((entry) => `<button class="fish-rod ${entry.id === overlay.rod ? 'is-active' : ''}" data-action="fishing-rod" data-rod="${entry.id}" ${overlay.phase === 'rod' ? '' : 'disabled'}><strong>${entry.name}</strong><small>${entry.fish.length} 种鱼</small></button>`).join('')}
      </div>
      <div class="fish-rod-detail"><strong>${rod.name}</strong><small>${rod.cost ? `${numberFormat.format(rod.cost)} 鱼币` : '默认鱼竿'} · 可钓：${rod.fish.join('、')}</small></div>
      ${overlay.phase === 'rod' ? `<p class="fishing-hint">选择鱼竿后抛竿。咬钩后 3 秒内点击收线。</p><button class="primary-btn" data-action="fishing-cast"><span class="primary-btn__copy"><strong>抛竿</strong><small>等待鱼咬钩</small></span></button>` : ''}
      ${overlay.phase === 'waiting' ? `<div class="fishing-wait"><span class="fishing-spinner"></span><strong>抛竿中…</strong><small>等待鱼咬钩</small></div>` : ''}
      ${overlay.phase === 'bite' ? `<div class="fishing-wait"><strong class="bite-message bite-${quality}">${biteMessage}</strong><small>${qualityLabel} · 3 秒内点击收线</small><button class="primary-btn" data-action="fishing-reel"><span class="primary-btn__copy"><strong>收线</strong><small>进入张力判定</small></span></button></div>` : ''}
      ${overlay.phase === 'reel' ? `<div class="fishing-reel">
        <div class="fishing-lake" aria-hidden="true"><div class="fishing-rod"></div><div class="fishing-line"></div><div class="fishing-float"></div><div class="fishing-ripple"></div></div>
        <div class="tension-asset-wrap">
          <img class="tension-asset" src="./assets/diaoyu/张力条_alpha.png" alt="张力条">
          <img class="tension-pointer" src="./assets/diaoyu/指针_alpha.png" alt="张力指针" style="left:${pointerLeft}%">
        </div>
        <div class="timing-dial" data-action="fishing-judge" role="button" tabindex="0" aria-label="点击时机圈收线">
          <div class="timing-ring-spin" style="--timing-green:${greenDeg}deg;background:conic-gradient(from 0deg,#4bd18b 0deg ${greenDeg}deg,rgba(255,255,255,.16) ${greenDeg}deg 360deg) !important"></div>
          <div class="timing-ring-inner"></div>
          <div class="timing-pointer-fixed"></div>
        </div>
        <p class="fishing-hint">${qualityLabel} · 绿色判定区 ${greenDeg}°。绿弧转到顶部白色指针时点击判定；判定失败向右半格，张力指针会持续向右缓慢移动。</p>
        <button class="primary-btn" data-action="fishing-judge"><span class="primary-btn__copy"><strong>收线判定</strong><small data-fishing-tension>当前张力 ${currentLabel}</small></span></button>
      </div>` : ''}
      ${overlay.phase === 'result' ? `<div class="fishing-wait"><strong>${esc(overlay.message || '')}</strong><div class="footer-actions"><button class="primary-btn" data-action="fishing-continue"><span class="primary-btn__copy"><strong>继续</strong><small>再钓一次</small></span></button><button class="ghost-btn ghost-btn--wide" data-action="fishing-return">返回</button></div></div>` : ''}
    </div>
  </section></div>`;
}

function castFishing() {
  const overlay = app.overlay;
  if (!overlay || overlay.type !== 'fishing' || overlay.phase !== 'rod') return;
  clearFishingTimer();
  overlay.phase = 'waiting';
  overlay.hookedFish = null;
  overlay.biteMessage = '';
  renderOverlay();
  app.fishingTimer = window.setTimeout(() => {
    if (app.overlay !== overlay) return;
    const run = app.run;
    const fish = run ? Engine.rollCatchFish(run, overlay.rod) : null;
    overlay.hookedFish = fish;
    overlay.biteMessage = {
      purple: '鱼咬钩了！',
      gold: '好鱼上钩了！',
      red: '大的来了！',
    }[fish?.quality] || '鱼咬钩了！';
    overlay.phase = 'bite';
    renderOverlay();
    app.fishingTimer = window.setTimeout(() => {
      if (app.overlay !== overlay || overlay.phase !== 'bite') return;
      if (run) Engine.tick(run);
      overlay.phase = 'result';
      overlay.message = '真可惜，鱼跑走了！';
      persist();
      renderOverlay();
    }, 3000);
  }, 3000);
}

function startFishingReel() {
  const overlay = app.overlay;
  if (!overlay || overlay.type !== 'fishing') return;
  clearFishingTimer();
  const quality = overlay.hookedFish?.quality || 'purple';
  const config = {
    purple: { green: 120, duration: 1200, drift: 3000 },
    gold: { green: 90, duration: 800, drift: 2000 },
    red: { green: 72, duration: 400, drift: 1000 },
  }[quality] || { green: 120, duration: 1200, drift: 3000 };
  overlay.phase = 'reel';
  overlay.tension = 3;
  overlay.tensionUpdatedAt = Date.now();
  overlay.timingGreen = config.green;
  overlay.circleDuration = config.duration;
  overlay.driftMs = config.drift;
  overlay.circleDelay = Math.random() * config.duration;
  overlay.reelStartedAt = Date.now();
  renderOverlay();
  startFishingAnimation();
}

function finishFishingEscape() {
  const overlay = app.overlay;
  const run = app.run;
  if (!overlay || !run) return;
  clearFishingAnimation();
  if (!Engine.spendFishingTime(run, 0.5)) {
    app.overlay = null;
    persist();
    endRun();
    return;
  }
  overlay.phase = 'result';
  overlay.message = '真可惜，鱼跑走了！';
  persist();
  renderOverlay();
}

function finishFishingCatch() {
  const overlay = app.overlay;
  const run = app.run;
  if (!overlay || !run) return;
  clearFishingAnimation();
  const fish = overlay.hookedFish || Engine.rollCatchFish(run, overlay.rod);
  if (!fish) {
    overlay.phase = 'result';
    overlay.message = '鱼跑走了！';
    renderOverlay();
    return;
  }
  run.staging.push(Engine.makeItem(fish.name));
  if (!Engine.spendFishingTime(run, 0.5)) {
    app.overlay = null;
    persist();
    endRun();
    return;
  }
  app.overlay = null;
  persist();
  openLoot(run.position);
  toast(`捕获 ${fish.name}，已放入待拾取区。`, 'good');
}

function fishingJudge(clicked) {
  const overlay = app.overlay;
  const run = app.run;
  if (!overlay || overlay.type !== 'fishing' || overlay.phase !== 'reel' || !run) return;
  const duration = overlay.circleDuration || 1200;
  const angle = (((Date.now() - (overlay.reelStartedAt || Date.now())) + (overlay.circleDelay || 0)) % duration) / duration * 360;
  const green = Number(overlay.timingGreen) || 55;
  const inGreen = angle >= (360 - green) || angle <= 0.001;
  const judgeButton = document.querySelector('[data-action="fishing-judge"]');
  if (judgeButton) {
    judgeButton.classList.remove('is-success', 'is-fail');
    judgeButton.classList.add(inGreen ? 'is-success' : 'is-fail');
    window.setTimeout(() => judgeButton.classList.remove('is-success', 'is-fail'), 260);
  }
  if (!clicked) {
    updateFishingTensionUi();
    return;
  }
  if (!inGreen) {
    overlay.tension = Math.min(6, (Number(overlay.tension) || 0) + 0.5);
    updateFishingTensionUi();
    if (overlay.tension >= 6) finishFishingEscape();
    return;
  }
  overlay.tension = Math.max(0, overlay.tension - 1);
  updateFishingTensionUi();
  if (overlay.tension <= 0.001) finishFishingCatch();
}

function fishingContinue() {
  const overlay = app.overlay;
  if (!overlay || overlay.type !== 'fishing') return;
  clearFishingTimer();
  overlay.phase = 'rod';
  overlay.tension = 3;
  overlay.message = '';
  overlay.hookedFish = null;
  overlay.biteMessage = '';
  clearFishingAnimation();
  renderOverlay();
}

function openFishShop() {
  const run = app.run;
  if (!run || run.mapId !== 'longbow' || !['世外桃源', '溪谷岩洞'].includes(run.position)) return;
  app.overlay = { type: 'fishshop' };
  renderOverlay();
}

function fishShopOverlayHtml() {
  const profile = app.profile;
  const run = app.run;
  const fish = run ? run.bag.items.filter((item) => item.category === '鱼类') : [];
  const rods = Engine.fishingRods(profile);
  return `<div class="overlay-backdrop"><section class="panel fishshop-panel">
    <header class="panel-head"><div><strong>${esc(D.LOCATION_BY_ID[run?.position]?.name || '溪谷')} · 交易</strong><small>鱼币 ${numberFormat.format(profile.fishCoins || 0)}</small></div><button class="ghost-btn" data-action="fishshop-close">关闭</button></header>
    <div class="fishshop-body">
      <h3>卖出背包里的鱼</h3>
      <div class="fishshop-list">${fish.length ? fish.map((item) => `<button class="fishshop-row" data-action="fish-sell" data-name="${esc(item.name)}"><span>${esc(item.name)}</span><small>+${numberFormat.format(ITEM_DEFS[item.name]?.fishValue || item.value)} 鱼币</small></button>`).join('') : '<p class="empty-line">背包里没有鱼。</p>'}</div>
      <h3>购买鱼竿</h3>
      <div class="fishshop-list">${rods.map((rod) => `<button class="fishshop-row" data-action="buy-rod" data-rod="${rod.id}" ${rod.owned ? 'disabled' : ''}><span>${rod.name}</span><small>${rod.owned ? '已拥有' : `${numberFormat.format(rod.cost)} 鱼币`}</small></button>`).join('')}</div>
    </div>
  </section></div>`;
}

function renderOverlay() {
  document.body.classList.toggle('has-overlay', Boolean(app.overlay));
  if (!app.overlay) {
    overlayEl.innerHTML = '';
    return;
  }
  const overlay = app.overlay;
  let html = '';
  if (overlay.type === 'dialog') {
    html = panelHtml(overlay);
  } else if (overlay.type === 'loot') {
    html = lootOverlayHtml();
  } else if (overlay.type === 'search') {
    html = searchOverlayHtml();
  } else if (overlay.type === 'bag') {
    html = bagOverlayHtml();
  } else if (overlay.type === 'staging') {
    html = stagingOverlayHtml();
  } else if (overlay.type === 'map') {
    html = mapOverlayHtml();
  } else if (overlay.type === 'extract') {
    html = extractOverlayHtml();
  } else if (overlay.type === 'fight') {
    html = fightOverlayHtml();
  } else if (overlay.type === 'ambush') {
    html = ambushOverlayHtml();
  } else if (overlay.type === 'tail') {
    html = tailOverlayHtml();
  } else if (overlay.type === 'raven') {
    html = ravenOverlayHtml();
  } else if (overlay.type === 'fishing') {
    html = fishingOverlayHtml();
  } else if (overlay.type === 'fishshop') {
    html = fishShopOverlayHtml();
  } else if (overlay.type === 'save-copy') {
    html = copySaveOverlayHtml();
  }
  overlayEl.innerHTML = html;
}

function dialog(options) {
  app.overlay = {
    type: 'dialog',
    kicker: options.kicker || 'SYSTEM',
    title: options.title || '',
    body: options.body || '',
    actions: options.actions || [{ label: '知道了' }],
    wide: options.wide || false,
    closable: options.closable !== false,
  };
  renderOverlay();
}

function alertDialog(title, body, label = '知道了') {
  dialog({ title, body, actions: [{ label }] });
}

function confirmDialog(options) {
  dialog({
    kicker: options.kicker || 'CONFIRM',
    title: options.title,
    body: options.body,
    wide: options.wide,
    closable: options.closable !== false,
    actions: [
      { label: options.cancelLabel || '取消', tone: 'btn--ghost' },
      {
        label: options.confirmLabel || '确认',
        tone: options.danger ? 'btn--danger' : 'btn--primary',
        onClick: options.onConfirm,
      },
    ],
  });
}

function handleDialogAction(index) {
  const overlay = app.overlay;
  if (!overlay || overlay.type !== 'dialog') return;
  const action = overlay.actions[index];
  if (!action) return;
  app.overlay = null;
  if (action.onClick) action.onClick();
  if (!app.overlay) render();
}

/* ------------------------------------------------------------------ */
/* 弹层：搜刮                                                          */
/* ------------------------------------------------------------------ */

function openLoot(locId) {
  app.overlay = { type: 'loot', locId: locId || app.run.position };
  renderOverlay();
}

function packSearchItems(items) {
  const sorted = items
    .map((item) => ({ ...item }))
    .sort((a, b) => b.w * b.h - a.w * a.h);
  for (const cols of [5, 6]) {
    for (let rows = 5; rows <= 12; rows += 1) {
      const grid = Engine.createGrid(cols, rows);
      const placed = [];
      let ok = true;
      for (const item of sorted) {
        const copy = { ...item };
        if (!Engine.placeItemAuto(grid, copy)) {
          ok = false;
          break;
        }
        placed.push(copy);
      }
      if (ok) return { cols, rows, items: placed };
    }
  }
  return null;
}

function openSearch(container, locId, packed) {
  const overlay = {
    type: 'search',
    locId,
    containerName: container.name,
    boxKey: container.key,
    packed,
    revealed: [],
    phase: 'scanning',
  };
  app.overlay = overlay;
  renderOverlay();
  window.setTimeout(() => {
    if (app.overlay !== overlay) return;
    overlay.phase = 'ready';
    renderOverlay();
  }, 720);
}

function searchOverlayHtml() {
  const overlay = app.overlay;
  if (!overlay || !overlay.packed) return '';
  const items = overlay.packed.items;
  const scanning = overlay.phase === 'scanning';
  const revealedCount = overlay.revealed.filter(Boolean).length;
  const complete = items.length > 0 && revealedCount === items.length;
  const itemHtml = items.map((item, index) => {
    const revealed = Boolean(overlay.revealed[index]);
    const itemClass = revealed
      ? `search-item q-${item.quality || 'purple'} is-revealed`
      : 'search-item is-unrevealed';
    return `<button class="${itemClass}" style="grid-column:${item.x + 1}/span ${item.w};grid-row:${item.y + 1}/span ${item.h}" data-action="search-reveal" data-index="${index}">
      ${revealed
        ? `${itemArt(item, 'search-item__image')}<span class="search-item__name">${esc(item.name)}</span><small>${item.w}×${item.h}</small>`
        : `<span class="search-item__unknown">?</span><small>${item.w}×${item.h}</small>`}
    </button>`;
  }).join('');

  return `<div class="overlay">
    <div class="overlay__panel overlay__panel--search" role="dialog" aria-modal="true">
      <header class="search-head ${scanning ? 'is-scanning' : ''} ${complete ? 'is-complete' : ''}">
        <span class="search-head__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.5 4.5"/></svg>
        </span>
        <h2>${scanning ? '正在搜索物资' : esc(overlay.containerName)}</h2>
        <span class="search-head__meta">${scanning ? 'SCANNING' : complete ? '搜索完成' : `已查看 ${revealedCount}/${items.length}`}</span>
      </header>
      <div class="overlay__body search-body">
        <div class="search-grid ${scanning ? 'is-scanning' : ''} ${complete ? 'is-complete' : ''}" style="--cols:${overlay.packed.cols};--rows:${overlay.packed.rows}">
          ${scanning ? '<span class="search-sweep" aria-hidden="true"></span><span class="search-grid__hint">正在搜索……</span>' : itemHtml}
          ${complete ? '<span class="search-complete-badge">搜索完成</span>' : ''}
        </div>
        <div class="search-foot">
          <span>${scanning ? '搜索中' : `点击物资查看名称 · ${revealedCount}/${items.length}`}</span>
          <span>${complete ? '即将收起' : '全部查看后自动收起'}</span>
        </div>
      </div>
    </div>
  </div>`;
}

function handleSearchReveal(index) {
  const overlay = app.overlay;
  if (!overlay || overlay.type !== 'search' || overlay.phase !== 'ready') return;
  if (overlay.revealed[index]) return;
  overlay.revealed[index] = true;
  const complete = overlay.packed.items.every((item, itemIndex) => overlay.revealed[itemIndex]);
  if (!complete) {
    renderOverlay();
    return;
  }
  overlay.phase = 'done';
  renderOverlay();
  const target = overlay;
  const count = overlay.packed.items.length;
  window.setTimeout(() => {
    if (app.overlay !== target) return;
    openLoot(target.locId);
    toast(`已找到 ${count} 件物资。`, 'good');
  }, 520);
}

function lootOverlayHtml() {
  const run = app.run;
  if (!run) return '';
  const overlay = app.overlay;
  const locState = Engine.ensureLocation(run, overlay.locId);
  const items = [];
  for (const container of locState.containers) {
    if (!container.opened || container.enemyBackpack) continue;
    for (const item of container.items) {
      items.push({ item, key: container.key, source: container.name });
    }
  }
  if (locState.outdoor) {
    items.push({ item: locState.outdoor, key: 'outdoor', source: '露天' });
  }
  for (const item of locState.outdoorExtras || []) {
    items.push({ item, key: 'outdoor-extra', source: '露天额外' });
  }

  const safeBlocked = (item) => item.w > R.safe.w || item.h > R.safe.h;
  const boxHtml = locState.containers.map((container) => {
    if (container.enemyBackpack) {
      return `<div class="loot-box loot-box--enemybag">
        <div class="loot-box__copy"><strong>${esc(container.name)}</strong><small>容量 ${esc(container.capacityLabel || '')} · ${container.items.length} 件</small></div>
        <button class="btn btn--small btn--primary" data-action="loot-swap-backpack" data-key="${container.key}">替换</button>
      </div>`;
    }
    return `<div class="loot-box ${container.opened ? 'is-open' : ''}">
    <div class="loot-box__copy">
      <strong>${esc(container.name)}</strong>
      <small>${container.opened ? `剩余 ${container.items.length} 件` : '未开启'}</small>
    </div>
    ${container.opened ? '' : `<button class="btn btn--small btn--primary" data-action="loot-open" data-key="${container.key}">开启</button>`}
  </div>`;
  }).join('');

  const itemHtml = items.map(({ item, key, source }) => `<div class="loot-item q-${item.quality}">
    <div class="loot-item__copy">
      ${itemThumb(item)}
      <div><strong>${esc(item.name)}</strong><small>${item.w}×${item.h} · ${money(item.value)} · ${esc(source)}</small></div>
    </div>
    <div class="loot-item__actions">
      <button class="btn btn--small" data-action="loot-take" data-target="bag" data-key="${key}" data-uid="${item.uid}">背包</button>
      <button class="btn btn--small" data-action="loot-take" data-target="safe" data-key="${key}" data-uid="${item.uid}" ${safeBlocked(item) ? 'disabled title="3×3 保险箱放不下"' : ''}>保险箱</button>
      <button class="btn btn--small" data-action="loot-stage" data-key="${key}" data-uid="${item.uid}">待整理区</button>
      <button class="btn btn--small btn--ghost" data-action="loot-drop" data-key="${key}" data-uid="${item.uid}">放弃</button>
    </div>
  </div>`).join('');
  const purpleLootCount = items.filter(({ item }) => item.quality === 'purple').length;
  const goldLootCount = items.filter(({ item }) => item.quality === 'gold').length;

  const body = `<div class="loot-summary">
      <span>背包 ${run.bag.items.length}/${Engine.gridCells(run.bag)} 格 · ${money(Engine.bagValue(run))}</span>
      <span>保险箱 ${run.safe.items.length}/${Engine.gridCells(run.safe)} 格 · ${money(Engine.safeValue(run))}</span>
      <span>待整理 ${run.staging.length} 件 · ${money(Engine.stagingValue(run))}</span>
    </div>
    <div class="loot-layout loot-layout--staging">
      <button class="loot-staging-box" data-action="open-staging">
        <span class="eyebrow">STAGING</span>
        <strong>待整理区</strong>
        <small>${run.staging.length} 件 · ${money(Engine.stagingValue(run))}</small>
        <i>点击打开，可拖动物资整理</i>
      </button>
      <div class="loot-boxes">
        <span class="overlay-note">容器</span>
        ${boxHtml || '<p class="empty-line">没有容器。</p>'}
        ${locState.outdoor ? `<div class="loot-box is-open">${itemThumb(locState.outdoor)}<div class="loot-box__copy"><strong>露天物资</strong><small>${esc(locState.outdoor.name)}</small></div></div>` : ''}
        ${(locState.outdoorExtras || []).map((item) => `<div class="loot-box is-open">${itemThumb(item)}<div class="loot-box__copy"><strong>露天额外</strong><small>${esc(item.name)}</small></div></div>`).join('')}
      </div>
      <div class="loot-items">
        <div class="loot-items__head">
          <div class="loot-head-title"><span>待拾取</span><small>${items.length} 件</small></div>
          <div class="loot-head-tools">
            <button class="btn btn--small btn--ghost" data-action="loot-discard-quality" data-quality="purple" ${purpleLootCount ? '' : 'disabled'}>丢弃所有紫色物资</button>
            <button class="btn btn--small btn--ghost" data-action="loot-discard-quality" data-quality="gold" ${goldLootCount ? '' : 'disabled'}>丢弃所有金色物资</button>
          </div>
        </div>
        ${itemHtml || '<p class="empty-line">还没有开出东西。点击左侧容器开启。</p>'}
      </div>
    </div>`;

  return panelHtml({
    kicker: 'LOOT / 搜刮',
    title: `${D.LOCATION_BY_ID[overlay.locId].name} · 物资`,
    body,
    wide: true,
    closable: true,
    actions: [],
    extraClass: 'overlay__panel--loot',
    footer: `<footer class="overlay__actions overlay__actions--loot">
      <button class="btn" data-action="loot-bag">背包</button>
      <button class="btn" data-action="loot-take-all">能装的全装进背包</button>
      <button class="btn btn--primary" data-action="loot-done">完成搜刮</button>
    </footer>`,
  });
}

function swapEnemyBackpack(key) {
  const run = app.run;
  const overlay = app.overlay;
  if (!run || !overlay || overlay.type !== 'loot') return;
  const state = Engine.ensureLocation(run, overlay.locId);
  const box = state.containers.find((container) => container.key === key && container.enemyBackpack);
  if (!box) return;
  if (!box.enemyWidth) box.enemyWidth = box.width;
  if (!box.enemyHeight) box.enemyHeight = box.height;
  const showingOwn = box.showing === 'own';
  const targetWidth = showingOwn ? (box.ownWidth || run.bag.w) : box.enemyWidth;
  const targetHeight = showingOwn ? (box.ownHeight || run.bag.h) : box.enemyHeight;
  const targetLabel = `${targetWidth}×${targetHeight}`;
  const locId = overlay.locId;
  confirmDialog({
    kicker: 'BACKPACK',
    title: `替换为 ${targetLabel} 背包`,
    body: `替换后背包里面的全部物资将放入待整理区，是否确认替换？`,
    confirmLabel: '确认替换',
    onConfirm: () => {
      if (!showingOwn) {
        box.ownWidth = run.bag.w;
        box.ownHeight = run.bag.h;
      }
      run.staging.push(...run.bag.items);
      if (box.items.length) {
        run.staging.push(...box.items);
        box.items = [];
      }
      run.bag = Engine.createGrid(targetWidth, targetHeight);
      box.showing = showingOwn ? 'enemy' : 'own';
      box.name = box.showing === 'own'
        ? `己方背包：${box.ownWidth}×${box.ownHeight}`
        : `敌方背包：${box.enemyWidth}×${box.enemyHeight}`;
      box.capacityLabel = box.showing === 'own'
        ? `${box.ownWidth}×${box.ownHeight}`
        : `${box.enemyWidth}×${box.enemyHeight}`;
      Engine.addLog(run, `已替换为 ${box.name}。`, 'good');
      persist();
      app.overlay = { type: 'loot', locId };
      renderOverlay();
      toast(`背包已替换为 ${box.name}，原背包物资已放入待整理区。`, 'good');
    },
  });
}

function takeLootItem(target, key, itemUid) {
  const run = app.run;
  const overlay = app.overlay;
  if (!run || !overlay || overlay.type !== 'loot') return;
  const locState = Engine.ensureLocation(run, overlay.locId);
  let item = null;
  let remove = null;
  if (key === 'outdoor') {
    item = locState.outdoor;
    remove = () => { locState.outdoor = null; };
  } else if (key === 'outdoor-extra') {
    item = (locState.outdoorExtras || []).find((entry) => entry.uid === itemUid);
    remove = () => {
      locState.outdoorExtras = (locState.outdoorExtras || []).filter((entry) => entry.uid !== itemUid);
    };
  } else {
    const container = locState.containers.find((entry) => entry.key === key);
    if (!container) return;
    item = container.items.find((entry) => entry.uid === itemUid);
    remove = () => {
      const index = container.items.indexOf(item);
      if (index >= 0) container.items.splice(index, 1);
    };
  }
  if (!item) return;
  const grid = target === 'safe' ? run.safe : run.bag;
  const placed = Engine.placeItemAuto(grid, item);
  if (!placed) {
    toast(target === 'safe' ? '保险箱放不下这件物资。' : '背包空间不足。', 'bad');
    return;
  }
  remove();
  persist();
  renderOverlay();
}

function dropLootItem(key, itemUid) {
  const run = app.run;
  const overlay = app.overlay;
  if (!run || !overlay || overlay.type !== 'loot') return;
  const locState = Engine.ensureLocation(run, overlay.locId);
  if (key === 'outdoor') {
    locState.outdoor = null;
  } else if (key === 'outdoor-extra') {
    locState.outdoorExtras = (locState.outdoorExtras || []).filter((entry) => entry.uid !== itemUid);
  } else {
    const container = locState.containers.find((entry) => entry.key === key);
    if (!container) return;
    const index = container.items.findIndex((entry) => entry.uid === itemUid);
    if (index >= 0) container.items.splice(index, 1);
  }
  persist();
  renderOverlay();
}

function takeAllLoot() {
  const run = app.run;
  const overlay = app.overlay;
  if (!run || !overlay || overlay.type !== 'loot') return;
  const locState = Engine.ensureLocation(run, overlay.locId);
  const candidates = [];
  for (const container of locState.containers) {
    if (!container.opened) continue;
    for (const item of container.items.slice()) {
      candidates.push({
        item,
        remove: () => {
          const index = container.items.indexOf(item);
          if (index >= 0) container.items.splice(index, 1);
        },
      });
    }
  }
  if (locState.outdoor) {
    candidates.push({ item: locState.outdoor, remove: () => { locState.outdoor = null; } });
  }
  for (const item of (locState.outdoorExtras || []).slice()) {
    candidates.push({
      item,
      remove: () => {
        locState.outdoorExtras = (locState.outdoorExtras || []).filter((entry) => entry.uid !== item.uid);
      },
    });
  }
  const qualityOrder = { red: 0, gold: 1, purple: 2 };
  candidates.sort((a, b) => (qualityOrder[a.item.quality] ?? 9) - (qualityOrder[b.item.quality] ?? 9));
  let moved = 0;
  for (const candidate of candidates) {
    if (!Engine.placeItemAuto(run.bag, candidate.item)) continue;
    candidate.remove();
    moved += 1;
  }
  persist();
  renderOverlay();
  toast(moved ? `装进背包 ${moved} 件。` : '背包已经装不下了。', moved ? 'good' : 'bad');
}

function stageLootItem(key, itemUid) {
  const run = app.run;
  const overlay = app.overlay;
  if (!run || !overlay || overlay.type !== 'loot') return;
  const locState = Engine.ensureLocation(run, overlay.locId);
  if (key === 'outdoor') {
    if (!locState.outdoor || locState.outdoor.uid !== itemUid) return;
    run.staging.push(locState.outdoor);
    locState.outdoor = null;
  } else if (key === 'outdoor-extra') {
    const index = (locState.outdoorExtras || []).findIndex((entry) => entry.uid === itemUid);
    if (index < 0) return;
    run.staging.push(locState.outdoorExtras.splice(index, 1)[0]);
  } else {
    const container = locState.containers.find((entry) => entry.key === key);
    if (!container) return;
    const index = container.items.findIndex((entry) => entry.uid === itemUid);
    if (index < 0) return;
    run.staging.push(container.items.splice(index, 1)[0]);
  }
  persist();
  renderOverlay();
}

function openStaging() {
  const locId = (app.overlay && app.overlay.locId) || (app.run && app.run.position);
  app.overlay = { type: 'staging', locId };
  renderOverlay();
}

function stagingOverlayHtml() {
  const run = app.run;
  const overlay = app.overlay;
  if (!run || !overlay) return '';
  const items = run.staging.map((item) => `<div class="staging-item q-${item.quality}" draggable="true" data-drag-source="staging" data-uid="${item.uid}">
    <div class="staging-item__copy">
      ${itemThumb(item)}
      <div><strong>${esc(item.name)}</strong><small>${item.w}×${item.h} · ${money(item.value)}</small></div>
    </div>
    <div class="staging-item__actions">
      <button class="btn btn--small" data-action="staging-rotate" data-uid="${item.uid}">翻转</button>
      <button class="btn btn--small" data-action="staging-move" data-target="bag" data-uid="${item.uid}">背包</button>
      <button class="btn btn--small" data-action="staging-move" data-target="safe" data-uid="${item.uid}">保险箱</button>
      <button class="btn btn--small btn--danger" data-action="staging-discard" data-uid="${item.uid}">丢弃</button>
    </div>
  </div>`).join('');

  const body = `<div class="staging-layout">
    <section class="staging-column" data-staging-drop="true">
      <div class="bag-block__head"><span>待整理区</span><small>${run.staging.length} 件 · ${money(Engine.stagingValue(run))}</small></div>
      <div class="staging-list">${items || '<p class="empty-line">把背包或保险箱里的物资拖到这里，或点击物资选择移入。</p>'}</div>
    </section>
    <section class="staging-bag">
      <div class="bag-block">
        <div class="bag-block__head"><span>背包</span><small>${run.bag.items.length} 件 · ${money(Engine.bagValue(run))}</small></div>
        ${gridHtml(run.bag, 'bag')}
      </div>
      <div class="bag-block">
        <div class="bag-block__head"><span>个人保险箱</span><small>${run.safe.items.length} 件 · ${money(Engine.safeValue(run))}</small></div>
        ${gridHtml(run.safe, 'safe')}
      </div>
    </section>
  </div>
  <p class="overlay-note">拖动物资到背包/保险箱即可整理；形状或容量不足会拒绝。点击物资可以翻转、移动或丢弃。完成搜刮后待整理区会清空。</p>`;

  return panelHtml({
    kicker: 'STAGING / 待整理区',
    title: '整理物资',
    body,
    wide: true,
    closable: true,
    extraClass: 'overlay__panel--staging',
    footer: `<footer class="overlay__actions"><button class="btn btn--primary" data-action="close-overlay">返回搜刮</button></footer>`,
  });
}

function unresolvedLootCount(run, locId) {
  if (!run) return 0;
  let count = run.staging.length;
  const state = Engine.ensureLocation(run, locId);
  if (state.outdoor) count += 1;
  count += (state.outdoorExtras || []).length;
  for (const container of state.containers) {
    if (container.opened && !container.enemyBackpack) count += container.items.length;
  }
  return count;
}

function clearUnresolvedLoot(run, locId) {
  Engine.clearStaging(run);
  const state = Engine.ensureLocation(run, locId);
  state.outdoor = null;
  state.outdoorExtras = [];
  for (const container of state.containers) {
    if (container.opened && !container.enemyBackpack) container.items = [];
  }
}

function finishSearch() {
  const run = app.run;
  if (!run) {
    app.overlay = null;
    render();
    return;
  }
  const locId = (app.overlay && app.overlay.locId) || run.position;
  const left = run.staging.length;
  const complete = () => {
    if (left) toast(`待整理区 ${left} 件物资已清空。`, 'warn');
    Engine.clearStaging(run);
    app.overlay = null;

    if (!handleCoreActionEvent(currentLocState())) return;

    if (run.codeRatPending && run.codeRatPending === run.position) {
      run.codeRatPending = null;
      if (Engine.chance(R.entryEvents.codeBadRatChance)) {
        run.badRat = true;
        const bad = Engine.rollRatEncounter(run, 1, { label: '坏鼠鼠', loadout: 'knife' });
        startRatFight(bad, {
          intro: '你被坏鼠鼠背刺了。对方抽出短刀扑了上来。',
          failReason: '被坏鼠鼠背刺',
        });
        return;
      }
    } else if (run.codeRatPending) {
      run.codeRatPending = null;
    }

    if (Engine.chance(R.detection.postSearchChance)) {
      run.detectionPending = true;
      Engine.addLog(run, '你已被探测到：下次前进/撤离会被盯上。', 'bad');
      toast('你已被探测到：下次前进或撤离会被盯上。', 'bad');
    }

    const rat = Engine.rollRatEncounter(run, R.rat.postChance);
    if (rat) {
      startRatFight(rat, { intro: '搜刮完转身时，墙角有人先开了枪。' });
      return;
    }
    persist();

    if (run.justiceNotice) {
      run.justiceNotice = false;
      persist();
      dialog({
        kicker: 'EVENT / 乌鲁鲁',
        title: '你惊动了乌鲁鲁！',
        body: '<p>由于你痛杀鼠鼠，你惊动了乌鲁鲁！本局选择撤离时，100% 会遭遇堵撤离点。</p>',
        closable: false,
        actions: [{ label: '继续', tone: 'btn--primary', onClick: () => {
          app.overlay = null;
          if (run.pendingMove) {
            completePendingMove(run.pendingMove);
            return;
          }
          render();
        } }],
      });
      return;
    }
    if (run.pendingMove) {
      completePendingMove(run.pendingMove);
      return;
    }
    render();
  };
  complete();
}

function openBagOverlay(returnTo, locId) {
  app.overlay = {
    type: 'bag',
    returnTo: returnTo || null,
    locId: locId || (app.run && app.run.position),
  };
  renderOverlay();
}

function closeOverlayAction() {
  const overlay = app.overlay;
  if (!overlay) {
    render();
    return;
  }
  if (overlay.type === 'loot') {
    app.overlay = null;
    render();
    return;
  }
  if (overlay.type === 'search') {
    return;
  }
  if (overlay.type === 'staging') {
    openLoot(overlay.locId);
    return;
  }
  if (overlay.type === 'bag' && overlay.returnTo === 'loot') {
    openLoot(overlay.locId);
    return;
  }
  app.overlay = null;
  render();
}

function handleInventoryItemClick(element) {
  if (app.suppressClick) return;
  const overlay = app.overlay;
  if (!overlay || (overlay.type !== 'bag' && overlay.type !== 'staging')) return;
  const source = element.dataset.dragSource;
  if (source !== 'bag' && source !== 'safe') return;
  discardItemDialog(source, element.dataset.uid);
}

function clearDropTargets() {
  overlayEl.querySelectorAll('.inv-grid.is-drop-target, [data-staging-drop].is-drop-target').forEach((target) => {
    target.classList.remove('is-drop-target');
  });
  overlayEl.querySelectorAll('.inv-item.is-dragging, .staging-item.is-dragging').forEach((item) => {
    item.classList.remove('is-dragging');
  });
}

document.addEventListener('dragstart', (event) => {
  const item = event.target.closest('[data-drag-source]');
  if (!item || !app.overlay || (app.overlay.type !== 'bag' && app.overlay.type !== 'staging')) return;
  app.drag = { source: item.dataset.dragSource, uid: item.dataset.uid };
  item.classList.add('is-dragging');
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', item.dataset.uid);
  }
});

document.addEventListener('dragover', (event) => {
  if (!app.drag) return;
  const grid = event.target.closest('.inv-grid');
  const lane = event.target.closest('[data-staging-drop]');
  if (!grid && !lane) return;
  if (lane && app.drag.source === 'staging') return;
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  overlayEl.querySelectorAll('.inv-grid.is-drop-target, [data-staging-drop].is-drop-target').forEach((target) => {
    target.classList.remove('is-drop-target');
  });
  if (grid) grid.classList.add('is-drop-target');
  else if (lane) lane.classList.add('is-drop-target');
});

document.addEventListener('dragleave', (event) => {
  const grid = event.target.closest('.inv-grid');
  if (grid) {
    if (!grid.contains(event.relatedTarget)) grid.classList.remove('is-drop-target');
    return;
  }
  const lane = event.target.closest('[data-staging-drop]');
  if (lane && !lane.contains(event.relatedTarget)) lane.classList.remove('is-drop-target');
});

document.addEventListener('drop', (event) => {
  const lane = event.target.closest('[data-staging-drop]');
  if (lane) {
    if (!app.drag || !app.run) return;
    if (app.drag.source === 'staging') {
      app.drag = null;
      clearDropTargets();
      return;
    }
    event.preventDefault();
    const result = Engine.moveInventoryItem(app.run, app.drag.source, 'staging', app.drag.uid);
    app.drag = null;
    clearDropTargets();
    if (!result.ok) {
      toast(result.message, 'bad');
      return;
    }
    persist();
    renderOverlay();
    toast(result.message, 'good');
    return;
  }

  const grid = event.target.closest('.inv-grid');
  if (!grid || !app.drag || !app.run) return;
  event.preventDefault();
  const cols = Number(grid.dataset.cols) || app.run.bag.w;
  const rows = Number(grid.dataset.rows) || app.run.bag.h;
  const rect = grid.getBoundingClientRect();
  const x = Math.floor((event.clientX - rect.left) / (rect.width / cols));
  const y = Math.floor((event.clientY - rect.top) / (rect.height / rows));
  const result = Engine.moveInventoryItem(app.run, app.drag.source, grid.dataset.grid, app.drag.uid, x, y);
  app.drag = null;
  clearDropTargets();
  if (!result.ok) {
    toast(result.message, 'bad');
    return;
  }
  persist();
  renderOverlay();
  toast(result.message, 'good');
});

document.addEventListener('dragend', () => {
  app.drag = null;
  clearDropTargets();
  app.suppressClick = true;
  window.setTimeout(() => {
    app.suppressClick = false;
  }, 180);
});

/* 移动端没有可用的 HTML5 拖放，用 pointer 事件补一套触摸拖拽。 */
function touchDropTargetAt(clientX, clientY) {
  const element = document.elementFromPoint(clientX, clientY);
  if (!element) return { grid: null, lane: null };
  return {
    grid: element.closest('.inv-grid'),
    lane: element.closest('[data-staging-drop]'),
  };
}

function highlightTouchTarget(grid, lane) {
  overlayEl.querySelectorAll('.inv-grid.is-drop-target, [data-staging-drop].is-drop-target').forEach((target) => {
    target.classList.remove('is-drop-target');
  });
  if (grid) grid.classList.add('is-drop-target');
  else if (lane) lane.classList.add('is-drop-target');
}

function removeTouchGhost() {
  if (app.touchDrag?.ghost) app.touchDrag.ghost.remove();
  if (app.touchDrag?.item) app.touchDrag.item.classList.remove('is-dragging');
  clearDropTargets();
}

function beginTouchDrag(item, event) {
  const rect = item.getBoundingClientRect();
  const ghost = item.cloneNode(true);
  ghost.classList.add('touch-drag-ghost');
  ghost.removeAttribute('data-drag-source');
  ghost.removeAttribute('data-uid');
  ghost.setAttribute('aria-hidden', 'true');
  ghost.style.width = `${rect.width}px`;
  ghost.style.height = `${rect.height}px`;
  ghost.style.left = `${event.clientX}px`;
  ghost.style.top = `${event.clientY}px`;
  document.body.appendChild(ghost);
  item.classList.add('is-dragging');
  app.touchDrag = {
    source: item.dataset.dragSource,
    uid: item.dataset.uid,
    pointerId: event.pointerId,
    ghost,
    item,
  };
  app.suppressClick = true;
}

function finishTouchDrag(event, cancelled) {
  const drag = app.touchDrag;
  if (!drag) {
    app.touchPending = null;
    return;
  }
  const run = app.run;
  const target = cancelled ? { grid: null, lane: null } : touchDropTargetAt(event.clientX, event.clientY);
  if (drag.ghost) drag.ghost.remove();
  if (drag.item) drag.item.classList.remove('is-dragging');
  clearDropTargets();
  app.touchDrag = null;
  app.touchPending = null;
  app.suppressClick = true;
  window.setTimeout(() => {
    app.suppressClick = false;
  }, 240);
  if (!run || cancelled) return;

  let result = null;
  if (target.grid) {
    const cols = Number(target.grid.dataset.cols) || run.bag.w;
    const rows = Number(target.grid.dataset.rows) || run.bag.h;
    const rect = target.grid.getBoundingClientRect();
    const x = Math.floor((event.clientX - rect.left) / (rect.width / cols));
    const y = Math.floor((event.clientY - rect.top) / (rect.height / rows));
    result = Engine.moveInventoryItem(run, drag.source, target.grid.dataset.grid, drag.uid, x, y);
  } else if (target.lane && drag.source !== 'staging') {
    result = Engine.moveInventoryItem(run, drag.source, 'staging', drag.uid);
  }

  if (!result) return;
  if (!result.ok) {
    toast(result.message, 'bad');
    return;
  }
  persist();
  renderOverlay();
  toast(result.message, 'good');
}

document.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'mouse' || event.isPrimary === false) return;
  const overlay = app.overlay;
  if (!overlay || (overlay.type !== 'bag' && overlay.type !== 'staging')) return;
  const item = event.target.closest('[data-drag-source]');
  if (!item || event.target.closest('button')) return;
  app.touchPending = {
    item,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
  };
});

document.addEventListener('pointermove', (event) => {
  const pending = app.touchPending;
  if (!pending || pending.pointerId !== event.pointerId) return;
  if (!app.touchDrag) {
    const distance = Math.hypot(event.clientX - pending.startX, event.clientY - pending.startY);
    if (distance < 7) return;
    event.preventDefault();
    beginTouchDrag(pending.item, event);
  } else {
    event.preventDefault();
  }
  const drag = app.touchDrag;
  if (!drag) return;
  drag.ghost.style.left = `${event.clientX}px`;
  drag.ghost.style.top = `${event.clientY}px`;
  const target = touchDropTargetAt(event.clientX, event.clientY);
  if (target.lane && drag.source === 'staging') {
    highlightTouchTarget(null, null);
    return;
  }
  highlightTouchTarget(target.grid, target.lane);
}, { passive: false });

document.addEventListener('pointerup', (event) => {
  if (!app.touchPending || app.touchPending.pointerId !== event.pointerId) return;
  if (app.touchDrag) {
    event.preventDefault();
    finishTouchDrag(event, false);
  } else {
    app.touchPending = null;
  }
});

document.addEventListener('pointercancel', (event) => {
  if (!app.touchPending || app.touchPending.pointerId !== event.pointerId) return;
  finishTouchDrag(event, true);
});

function discardItemDialog(source, itemUid) {
  const run = app.run;
  const overlay = app.overlay;
  if (!run || !overlay) return;
  const grid = source === 'safe' ? run.safe : run.bag;
  const item = grid.items.find((entry) => entry.uid === itemUid);
  if (!item) return;
  const returnTo = overlay.returnTo || null;
  const locId = overlay.locId || run.position;
  const fromStaging = overlay.type === 'staging';
  const reopen = () => {
    if (fromStaging) openStaging();
    else openBagOverlay(returnTo, locId);
  };
  const other = source === 'bag' ? 'safe' : 'bag';
  dialog({
    kicker: 'INVENTORY / 背包',
    title: '物资操作',
    body: `<p>${itemThumb(item)}「${esc(item.name)}」${item.w}×${item.h}。可以翻转 90°、移动到另一个容器，或直接丢弃；拖动可精细换位。</p>`,
    closable: false,
    actions: [
      { label: '取消', tone: 'btn--ghost', onClick: reopen },
      {
        label: '翻转 90°',
        tone: 'btn--ghost',
        onClick: () => {
          const result = Engine.rotateItem(run, source, itemUid);
          persist();
          reopen();
          toast(result.message, result.ok ? 'good' : 'bad');
        },
      },
      {
        label: other === 'safe' ? '移到保险箱' : '移到背包',
        tone: 'btn--primary',
        onClick: () => {
          const result = Engine.moveInventoryItem(run, source, other, itemUid);
          if (!result.ok) {
            toast(result.message, 'bad');
            reopen();
            return;
          }
          persist();
          reopen();
          toast(result.message, 'good');
        },
      },
      ...(fromStaging ? [{
        label: '移入待整理区',
        tone: 'btn--ghost',
        onClick: () => {
          const result = Engine.moveInventoryItem(run, source, 'staging', itemUid);
          persist();
          reopen();
          toast(result.message, result.ok ? 'good' : 'bad');
        },
      }] : []),
      {
        label: '丢弃',
        tone: 'btn--danger',
        onClick: () => {
          Engine.discardInventoryItem(run, source, itemUid);
          persist();
          reopen();
          toast(`已丢弃 ${item.name}。`, 'warn');
        },
      },
    ],
  });
}

/* ------------------------------------------------------------------ */
/* 弹层：背包 / 地图 / 撤离                                             */
/* ------------------------------------------------------------------ */

function gridHtml(grid, name) {
  const items = grid.items.map((item) => `<div class="inv-item q-${item.quality || 'purple'}" draggable="true" data-drag-source="${name}" data-uid="${item.uid}" style="grid-column:${item.x + 1}/span ${item.w};grid-row:${item.y + 1}/span ${item.h}" title="${esc(item.name)} · ${item.w}×${item.h} · ${money(item.value)}">
    ${itemArt(item, 'inv-item__image')}
    <span class="inv-item__name">${esc(item.name)}</span>
  </div>`).join('');
  return `<div class="inv-grid" data-grid="${name}" data-cols="${grid.w}" data-rows="${grid.h}" style="--cols:${grid.w};--rows:${grid.h}">${items}</div>`;
}

function bagOverlayHtml() {
  const run = app.run;
  const overlay = app.overlay;
  if (!run || !overlay) return '';
  const fromLoot = overlay.returnTo === 'loot';
  const body = `<div class="bag-layout">
    <div class="bag-block">
      <div class="bag-block__head"><span>背包</span><small>${run.bag.items.length} 件 · ${Engine.gridUsed(run.bag)}/${Engine.gridCells(run.bag)} 格 · ${money(Engine.bagValue(run))}</small></div>
      ${gridHtml(run.bag, 'bag')}
    </div>
    <div class="bag-block">
      <div class="bag-block__head"><span>个人保险箱</span><small>${run.safe.items.length} 件 · ${Engine.gridUsed(run.safe)}/${Engine.gridCells(run.safe)} 格 · ${money(Engine.safeValue(run))}</small></div>
      ${gridHtml(run.safe, 'safe')}
    </div>
  </div>
  <p class="overlay-note">拖动背包/保险箱里的物资可以换位或互换容器内容；PC 用鼠标拖动，移动端按住物资拖动。形状或容量不足会拒绝。点击物资可以翻转、移动或丢弃。${fromLoot ? '返回后会回到搜刮页面。' : ''}</p>`;
  return panelHtml({
    kicker: 'INVENTORY / 背包',
    title: '背包与保险箱',
    body,
    wide: true,
    extraClass: 'overlay__panel--bag',
    footer: `<footer class="overlay__actions"><button class="btn btn--primary" data-action="close-overlay">${fromLoot ? '返回搜刮' : '关闭'}</button></footer>`,
  });
}

function mapOverlayHtml() {
  const run = app.run;
  if (!run) return '';
  const pairs = new Set();
  const lines = [];
  for (const loc of D.LOCATIONS) {
    for (const targetId of loc.adj) {
      const key = [loc.id, targetId].sort().join('|');
      if (pairs.has(key)) continue;
      pairs.add(key);
      const target = D.LOCATION_BY_ID[targetId];
      if (!target) continue;
      lines.push(`<line x1="${loc.x}" y1="${loc.y}" x2="${target.x}" y2="${target.y}"/>`);
    }
  }

  const nodes = D.LOCATIONS.map((loc) => {
    const isCurrent = loc.id === run.position;
    const isAdj = loc.adj.includes(run.position);
    const isVisited = run.visited.includes(loc.id);
    const safeType = run.safeSpawns[loc.id];
    const classes = [
      'map-node',
      isCurrent ? 'is-current' : '',
      isAdj ? 'is-adj' : '',
      isVisited ? 'is-visited' : '',
      loc.extraction ? 'is-extract' : '',
      safeType === 'big' ? 'has-big-safe' : '',
      safeType === 'pc' ? 'has-pc' : '',
      safeType === 'small' ? 'has-small-safe' : '',
      loc.taskRole ? 'is-task' : '',
      loc.gate ? 'is-gate' : '',
    ].filter(Boolean).join(' ');
    const title = `${loc.name} · ${loc.region}${safeType === 'big' ? ' · 免费大保险' : ''}${safeType === 'pc' ? ' · 免费电脑' : ''}${safeType === 'small' ? ' · 免费小保险' : ''}${loc.extraction ? ' · 撤离点' : ''}`;
    return `<button class="${classes}" style="left:${loc.x}%;top:${loc.y}%" data-action="${isAdj ? 'map-move' : 'map-inspect'}" data-id="${loc.id}" title="${esc(title)}">
      <i></i><span>${loc.name}</span>
    </button>`;
  }).join('');

  const body = `<div class="map-board">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines.join('')}</svg>
    ${nodes}
  </div>
  <div class="map-legend">
    <span><i class="map-legend__dot is-current"></i>当前位置</span>
    <span><i class="map-legend__dot is-adj"></i>可前进</span>
    <span><i class="map-legend__dot is-extract"></i>撤离点</span>
    <span><i class="map-legend__dot has-big-safe"></i>免费大保险</span>
    <span><i class="map-legend__dot has-pc"></i>免费电脑</span>
  </div>`;

  return panelHtml({
    kicker: 'TACTICAL MAP / 本局地图',
    title: '零号大坝 · 免费保险 / 电脑点位',
    body,
    wide: true,
    closable: true,
    extraClass: 'overlay__panel--map',
  });
}

function extractOverlayHtml() {
  const run = app.run;
  if (!run) return '';
  const list = Engine.extractionList(run);
  const body = `<div class="extract-list">
    ${list.map((point) => {
      const blocked = Boolean(run.avoidLock && run.avoidExtraction === point.id);
      const allowed = point.allowed && !blocked;
      return `<button class="extract-row ${allowed ? '' : 'is-locked'}" data-action="extract-point" data-id="${point.id}" ${allowed ? '' : 'disabled'}>
      <div class="extract-row__copy">
        <strong>${point.name}</strong>
        <small>${blocked ? '刚刚被人堵过，换一个撤离点' : point.condition}</small>
      </div>
      <span class="extract-row__state">${blocked ? '已被堵 · 换点' : allowed ? (point.type === 'drop' ? '需丢包' : '可用') : point.reason}</span>
    </button>`;
    }).join('')}
  </div>
  <p class="overlay-note">撤离不受相邻点位限制，但必定消耗 3 分钟；剩余时间不足 3 分钟时视为撤离失败。若选择丢包撤离，背包内全部物资会被丢弃。</p>`;
  return panelHtml({
    kicker: 'EXTRACTION / 撤离',
    title: '选择撤离点',
    body,
    wide: true,
    extraClass: 'overlay__panel--extract',
  });
}

/* ------------------------------------------------------------------ */
/* 弹层：战斗 / 伏击 / 尾随                                             */
/* ------------------------------------------------------------------ */

function miniClass(loadoutId) {
  return R.miniGame.classes[loadoutId] || R.miniGame.classes.standard;
}

function enemyLoadoutOf(payload) {
  return payload.enemyLoadout || payload.lootLoadout || (payload.squad && payload.squad.loadout) || 'standard';
}

function miniBarsHtml(prefix, health, healthMax, armor, armorMax) {
  return `<div class="mg-bars">
    <div class="mg-bar mg-bar--hp"><span>HP</span><i><b id="mg-${prefix}-hp-bar"></b></i><em id="mg-${prefix}-hp">${health}</em></div>
    <div class="mg-bar mg-bar--armor"><span>甲</span><i><b id="mg-${prefix}-armor-bar"></b></i><em id="mg-${prefix}-armor">${armor}</em></div>
  </div>`;
}

function miniResultHtml(overlay) {
  const run = app.run;
  const result = overlay.result;
  if (!run || !result) return '';
  const outcomeText = result.outcome === 'win' ? '战斗胜利' : result.outcome === 'pause' ? '点到为止' : '战斗失败';
  const outcomeClass = result.outcome === 'win' ? 'is-win' : result.outcome === 'pause' ? 'is-pause' : 'is-lose';
  return `<p class="fight-result ${outcomeClass}">${outcomeText}</p>
    <div class="mg-result-grid">
      <div><span>你 · 交火结束时</span><strong>${result.playerHealth} 血 / ${result.playerArmor} 甲</strong><small>上限 ${result.playerHealthMax} / ${result.playerArmorMax}</small></div>
      <div><span>敌方 · ${esc(result.enemyName)}</span><strong>${result.enemyHealth} 血 / ${result.enemyArmor} 甲</strong><small>上限 ${result.enemyHealthMax} / ${result.enemyArmorMax}</small></div>
    </div>
    <p class="overlay-note">${result.outcome === 'win'
      ? '敌方血量清零。战后整备已按原有血包/甲修规则执行。'
      : result.outcome === 'pause'
        ? '时间耗尽，双方均未倒下。继续会先整备，再以当前血甲重新交火；避其锋芒后只能前进或撤离。'
        : '己方血量清零，本局行动结束。'}</p>`;
}

function fightOverlayHtml() {
  const run = app.run;
  const overlay = app.overlay;
  if (!run || !overlay) return '';
  const payload = overlay.payload;
  const enemyId = enemyLoadoutOf(payload);
  const enemy = R.loadouts[enemyId] || R.loadouts.standard;
  const playerClass = miniClass(run.loadoutId);
  const enemyClass = miniClass(enemyId);
  const enemyHealth = overlay.enemyState ? overlay.enemyState.health : enemy.health;
  const enemyArmor = overlay.enemyState ? overlay.enemyState.armor : enemy.armor;

  const actions = [];
  if (overlay.phase === 'result') {
    if (overlay.result?.outcome === 'win') {
      if (payload.extractPointId) actions.push({ label: '继续撤离', tone: 'btn--primary', action: 'fight-extract' });
      if (payload.lootLoadout) actions.push({ label: '搜刮战利品', tone: payload.extractPointId ? 'btn--ghost' : 'btn--primary', action: 'fight-loot' });
      actions.push({ label: payload.returnToLoot ? '返回搜刮' : '离开该点', tone: 'btn--ghost', action: 'fight-leave' });
    } else if (overlay.result?.outcome === 'pause') {
      actions.push({ label: '继续', tone: 'btn--primary', action: 'fight-continue' });
      actions.push({ label: '避其锋芒', tone: 'btn--ghost', action: 'fight-avoid' });
    } else {
      actions.push({ label: '确认', tone: 'btn--primary', action: 'fight-lose-ok' });
    }
  }

  const body = overlay.phase === 'game'
    ? `<div class="mg-arena" id="mg-arena" data-player="${esc(run.loadoutId)}" data-enemy="${esc(enemyId)}">
        <div class="mg-entity mg-entity--enemy" id="mg-enemy" style="--mg-size:${enemyClass.iconSize}px">
          ${miniBarsHtml('enemy', enemyHealth, enemy.health, enemyArmor, enemy.armor)}
          <div class="mg-icon"><img src="${esc(MINI_ART[enemyId])}" alt="${esc(enemy.name)}"></div>
          <span class="mg-name">${esc(payload.opponentName || enemy.name)}</span>
        </div>
        <div class="mg-entity mg-entity--player" id="mg-player" style="--mg-size:${playerClass.iconSize}px">
          ${miniBarsHtml('player', run.health, run.healthMax, run.armor, run.armorMax)}
          <div class="mg-icon"><img src="${esc(MINI_ART[run.loadoutId])}" alt="${esc(R.loadouts[run.loadoutId].name)}"></div>
          <span class="mg-name">${esc(R.loadouts[run.loadoutId].name)}</span>
        </div>
        <div class="mg-bullets" id="mg-bullets"></div>
        <span class="mg-timer" id="mg-timer">${R.miniGame.timeLimit}</span>
        <span class="mg-arena__hint">拖动移动 · 自动开火 · 装甲优先承伤</span>
      </div>
      <div class="mg-foot">${esc(payload.intro)}</div>`
    : miniResultHtml(overlay);

  return `<div class="overlay">
    <div class="overlay__panel overlay__panel--fight is-mandatory" role="dialog" aria-modal="true">
      <header class="mg-head">
        <div><span class="eyebrow">${esc(payload.kicker)}</span><h2>${esc(payload.title)}</h2></div>
        ${overlay.phase === 'game' ? '<span class="mg-head__time">剩余时间 <strong id="mg-timer-head">' + R.miniGame.timeLimit + '</strong>s</span>' : ''}
      </header>
      <div class="overlay__body">${body}</div>
      ${actions.length ? `<footer class="overlay__actions">${actions.map((action) => `<button class="btn ${action.tone}" data-action="${action.action}">${action.label}</button>`).join('')}</footer>` : ''}
    </div>
  </div>`;
}

function ambushOverlayHtml() {
  const run = app.run;
  const overlay = app.overlay;
  if (!run || !overlay) return '';
  const chance = Engine.ambushChance(overlay.wait);
  const nearby = overlay.nearby || [];
  const guaranteed = chance >= 1;
  const canTry = nearby.length > 0 || guaranteed;
  const body = `<p class="fight-intro">${nearby.length
    ? `最近落地点有动静：${nearby.map((squad) => esc(squad.site)).join('、')}。蹲守成功率 ${Math.round(chance * 100)}%。`
    : guaranteed
      ? '成功率已满：再蹲下去，一定会有队伍经过。'
      : '最近落地点没有其他小队。再等一轮碰碰运气吧。'}</p>
    <div class="ambush-status">
      <div><span>等待轮数</span><strong>${overlay.wait}</strong></div>
      <div><span>当前成功率</span><strong>${Math.round(chance * 100)}%</strong></div>
      <div><span>最近落地点小队</span><strong>${nearby.length}</strong></div>
    </div>
    <p class="overlay-note">每多等一轮，蹲守成功率 +20%。等待会消耗行动时间；成功率满后必定能蹲到人。</p>`;
  const actions = [];
  if (canTry) actions.push({ label: '蹲守', tone: 'btn--primary', action: 'ambush-roll' });
  actions.push({ label: '再等一轮', tone: 'btn--ghost', action: 'ambush-wait' });
  actions.push({ label: '离开', tone: 'btn--ghost', action: 'close-overlay' });
  return `<div class="overlay"><div class="overlay__panel" role="dialog" aria-modal="true">
    <header class="overlay__head"><div><span class="eyebrow">AMBUSH / 伏击</span><h2>蹲守最近落地点</h2></div>
      <button class="overlay__close" data-action="close-overlay" aria-label="关闭">×</button></header>
    <div class="overlay__body">${body}</div>
    <footer class="overlay__actions">${actions.map((action) => `<button class="btn ${action.tone}" data-action="${action.action}">${action.label}</button>`).join('')}</footer>
  </div></div>`;
}

function tailOverlayHtml() {
  const run = app.run;
  const overlay = app.overlay;
  if (!run || !overlay) return '';
  const squad = overlay.squad;
  const body = `<p class="fight-intro">相邻点位传来枪声。你看见一队人正在转移，队形松散。跟上去，有机会打他们一个措手不及；跟丢了，就会被反咬一口。</p>
    <div class="ambush-status">
      <div><span>目标小队</span><strong>${R.loadouts[squad.loadout].name}</strong></div>
      <div><span>尾随成功率</span><strong>80%</strong></div>
      <div><span>失败后果</span><strong>反伏击</strong></div>
    </div>`;
  return `<div class="overlay"><div class="overlay__panel" role="dialog" aria-modal="true">
    <header class="overlay__head"><div><span class="eyebrow">TAIL / 尾随</span><h2>跟上去</h2></div>
      <button class="overlay__close" data-action="close-overlay" aria-label="关闭">×</button></header>
    <div class="overlay__body">${body}</div>
    <footer class="overlay__actions">
      <button class="btn btn--primary" data-action="tail-go">尾随过去</button>
      <button class="btn btn--ghost" data-action="close-overlay">按兵不动</button>
    </footer>
  </div></div>`;
}

/* ------------------------------------------------------------------ */
/* 对局动作                                                            */
/* ------------------------------------------------------------------ */

function persist() {
  if (!app.profile) return;
  app.saveExists = true;
  Engine.writeSave(app.profile, app.run);
}

function stopMiniGame() {
  const mini = app.overlay && app.overlay.mini;
  if (!mini) return;
  mini.running = false;
  if (mini.raf) window.cancelAnimationFrame(mini.raf);
}

function startFight(payload) {
  stopMiniGame();
  app.overlay = { type: 'fight', phase: 'game', result: null, payload, mini: null, enemyState: null };
  renderOverlay();
  window.requestAnimationFrame(() => startMiniGame());
}

function startMiniGame() {
  const overlay = app.overlay;
  const run = app.run;
  if (!run || !overlay || overlay.type !== 'fight' || overlay.phase !== 'game') return;
  const arena = document.getElementById('mg-arena');
  if (!arena) return;
  const enemyId = enemyLoadoutOf(overlay.payload);
  const enemyDef = R.loadouts[enemyId] || R.loadouts.standard;
  if (!overlay.enemyState) {
    const armorMultiplier = Number(overlay.payload?.enemyArmorMultiplier) || 1;
    overlay.enemyState = {
      loadoutId: enemyId,
      health: enemyDef.health,
      maxHealth: enemyDef.health,
      armor: Math.round(enemyDef.armor * armorMultiplier),
      maxArmor: Math.round(enemyDef.armor * armorMultiplier),
    };
  }
  const playerEl = document.getElementById('mg-player');
  const enemyEl = document.getElementById('mg-enemy');
  if (!playerEl || !enemyEl) return;
  const width = arena.clientWidth;
  const height = arena.clientHeight;
  if (!width || !height) return;
  const playerClass = miniClass(run.loadoutId);
  const enemyClass = miniClass(enemyId);
  const enemySpeedMultiplier = enemyId === 'assault'
    ? R.miniGame.assaultEnemySpeedMultiplier
    : R.miniGame.enemySpeedMultiplier;
  const mini = {
    width,
    height,
    time: R.miniGame.timeLimit,
    last: performance.now(),
    nextPlayerFire: performance.now() + playerClass.fireInterval,
    nextEnemyFire: performance.now() + enemyClass.fireInterval,
    bullets: [],
    running: true,
    dragging: false,
    pointerId: null,
    player: {
      x: width * 0.36,
      y: height * R.miniGame.playerY,
      size: playerClass.iconSize,
      fireInterval: playerClass.fireInterval,
      bulletSpeed: playerClass.bulletSpeed,
      bulletSize: playerClass.bulletSize,
      damage: playerClass.damage,
      el: playerEl,
    },
    enemy: {
      x: width * 0.64,
      y: height * R.miniGame.enemyY,
      dir: -1,
      size: enemyClass.iconSize,
      speed: enemyClass.speed * enemySpeedMultiplier,
      fireInterval: enemyClass.fireInterval,
      bulletSpeed: enemyClass.bulletSpeed * R.miniGame.enemyBulletSpeedMultiplier,
      bulletSize: enemyClass.bulletSize,
      damage: enemyClass.damage,
      el: enemyEl,
    },
  };
  overlay.mini = mini;
  playerEl.style.width = `${playerClass.iconSize}px`;
  enemyEl.style.width = `${enemyClass.iconSize}px`;
  playerEl.style.left = `${mini.player.x}px`;
  playerEl.style.top = `${mini.player.y}px`;
  enemyEl.style.left = `${mini.enemy.x}px`;
  enemyEl.style.top = `${mini.enemy.y}px`;
  const movePlayerTo = (clientX) => {
    const rect = arena.getBoundingClientRect();
    const half = mini.player.size / 2;
    mini.player.x = Math.max(half, Math.min(width - half, clientX - rect.left));
  };
  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    mini.dragging = true;
    mini.pointerId = event.pointerId;
    arena.classList.add('is-dragging');
    if (arena.setPointerCapture) {
      try {
        arena.setPointerCapture(event.pointerId);
      } catch (error) {
        // 合成事件没有活动指针时 setPointerCapture 会抛错，忽略即可。
      }
    }
    movePlayerTo(event.clientX);
  };
  const onPointerMove = (event) => {
    if (!mini.dragging || (mini.pointerId != null && event.pointerId !== mini.pointerId)) return;
    event.preventDefault();
    movePlayerTo(event.clientX);
  };
  const onPointerUp = (event) => {
    if (mini.pointerId != null && event.pointerId !== mini.pointerId) return;
    mini.dragging = false;
    arena.classList.remove('is-dragging');
    if (arena.hasPointerCapture && arena.hasPointerCapture(event.pointerId)) {
      arena.releasePointerCapture(event.pointerId);
    }
  };
  arena.addEventListener('pointerdown', onPointerDown, { passive: false });
  arena.addEventListener('pointermove', onPointerMove, { passive: false });
  arena.addEventListener('pointerup', onPointerUp);
  arena.addEventListener('pointercancel', onPointerUp);
  const loop = (now) => {
    if (!mini.running) return;
    const current = app.overlay;
    if (!current || current !== overlay || current.phase !== 'game') return;
    const dt = Math.min(0.05, (now - mini.last) / 1000);
    mini.last = now;
    mini.time -= dt;

    const enemy = mini.enemy;
    enemy.x += enemy.dir * enemy.speed * dt;
    const half = enemy.size / 2;
    if (enemy.x < half) {
      enemy.x = half;
      enemy.dir = 1;
    } else if (enemy.x > mini.width - half) {
      enemy.x = mini.width - half;
      enemy.dir = -1;
    }

    if (now >= mini.nextPlayerFire) {
      mini.nextPlayerFire = now + mini.player.fireInterval;
      spawnMiniBullet(mini, 'player');
    }
    if (now >= mini.nextEnemyFire) {
      mini.nextEnemyFire = now + mini.enemy.fireInterval;
      spawnMiniBullet(mini, 'enemy');
    }

    for (let index = mini.bullets.length - 1; index >= 0; index -= 1) {
      const bullet = mini.bullets[index];
      bullet.y += bullet.vy * dt;
      bullet.el.style.left = `${bullet.x - bullet.size / 2}px`;
      bullet.el.style.top = `${bullet.y - bullet.size / 2}px`;
      let removed = false;
      if (bullet.owner === 'player') {
        if (
          bullet.x + bullet.size / 2 >= mini.enemy.x - mini.enemy.size / 2 &&
          bullet.x - bullet.size / 2 <= mini.enemy.x + mini.enemy.size / 2 &&
          bullet.y - bullet.size / 2 <= mini.enemy.y + mini.enemy.size * 0.38 &&
          bullet.y + bullet.size / 2 >= mini.enemy.y - mini.enemy.size * 0.38
        ) {
          damageMiniEnemy(mini, bullet.damage);
          removed = true;
        }
      } else if (
        bullet.x + bullet.size / 2 >= mini.player.x - mini.player.size / 2 &&
        bullet.x - bullet.size / 2 <= mini.player.x + mini.player.size / 2 &&
        bullet.y + bullet.size / 2 >= mini.player.y - mini.player.size * 0.38 &&
        bullet.y - bullet.size / 2 <= mini.player.y + mini.player.size * 0.38
      ) {
        damageMiniPlayer(run, mini, bullet.damage);
        removed = true;
      }
      if (bullet.y < -30 || bullet.y > mini.height + 30) removed = true;
      if (removed) {
        bullet.el.remove();
        mini.bullets.splice(index, 1);
      }
    }

    updateMiniHud(run, overlay, mini);
    if (mini.enemy && overlay.enemyState.health <= 0) {
      finishMiniGame('win');
      return;
    }
    if (run.health <= 0) {
      finishMiniGame('lose');
      return;
    }
    if (mini.time <= 0) {
      finishMiniGame('pause');
      return;
    }
    mini.raf = window.requestAnimationFrame(loop);
  };
  updateMiniHud(run, overlay, mini);
  mini.raf = window.requestAnimationFrame(loop);
}

function spawnMiniBullet(mini, owner) {
  const entity = owner === 'player' ? mini.player : mini.enemy;
  const size = entity.bulletSize;
  const el = document.createElement('i');
  el.className = `mg-bullet mg-bullet--${owner}`;
  el.style.width = `${size}px`;
  el.style.height = `${size * 1.8}px`;
  el.style.left = `${entity.x - size / 2}px`;
  el.style.top = `${entity.y + (owner === 'player' ? -entity.size / 2 : entity.size / 2)}px`;
  const arena = document.getElementById('mg-arena');
  if (arena) arena.appendChild(el);
  mini.bullets.push({
    owner,
    x: entity.x,
    y: entity.y + (owner === 'player' ? -entity.size / 2 : entity.size / 2),
    vy: owner === 'player' ? -entity.bulletSpeed : entity.bulletSpeed,
    size: size * 1.4,
    damage: entity.damage,
    el,
  });
}

function damageMiniEnemy(mini, damage) {
  const state = app.overlay.enemyState;
  const armorLoss = Math.min(state.armor, damage);
  state.armor -= armorLoss;
  state.health = Math.max(0, state.health - (damage - armorLoss));
  if (mini.enemy.el) {
    mini.enemy.el.classList.add('is-hit');
    window.setTimeout(() => mini.enemy.el && mini.enemy.el.classList.remove('is-hit'), 90);
  }
}

function damageMiniPlayer(run, mini, damage) {
  const armorLoss = Math.min(run.armor, damage);
  run.armor = Math.max(0, run.armor - armorLoss);
  run.health = Math.max(0, run.health - (damage - armorLoss));
  if (mini.player.el) {
    mini.player.el.classList.add('is-hit');
    window.setTimeout(() => mini.player.el && mini.player.el.classList.remove('is-hit'), 90);
  }
}

function updateMiniHud(run, overlay, mini) {
  const setBar = (prefix, value, max, barId, textId) => {
    const bar = document.getElementById(barId);
    const text = document.getElementById(textId);
    if (bar) bar.style.width = `${max ? Math.max(0, Math.min(100, (value / max) * 100)) : 0}%`;
    if (text) text.textContent = String(Math.max(0, Math.round(value)));
  };
  const enemy = overlay.enemyState;
  setBar('player', run.health, run.healthMax, 'mg-player-hp-bar', 'mg-player-hp');
  setBar('player', run.armor, run.armorMax, 'mg-player-armor-bar', 'mg-player-armor');
  setBar('enemy', enemy.health, enemy.maxHealth, 'mg-enemy-hp-bar', 'mg-enemy-hp');
  setBar('enemy', enemy.armor, enemy.maxArmor, 'mg-enemy-armor-bar', 'mg-enemy-armor');
  const timer = document.getElementById('mg-timer');
  if (timer) timer.textContent = String(Math.max(0, Math.ceil(mini.time)));
  const headTimer = document.getElementById('mg-timer-head');
  if (headTimer) headTimer.textContent = String(Math.max(0, Math.ceil(mini.time)));
  if (mini.player.el) {
    mini.player.el.style.left = `${mini.player.x}px`;
    mini.player.el.style.top = `${mini.player.y}px`;
  }
  if (mini.enemy.el) {
    mini.enemy.el.style.left = `${mini.enemy.x}px`;
    mini.enemy.el.style.top = `${mini.enemy.y}px`;
  }
}

function finishMiniGame(outcome) {
  const overlay = app.overlay;
  const run = app.run;
  if (!run || !overlay || overlay.type !== 'fight' || overlay.phase !== 'game') return;
  stopMiniGame();
  const payload = overlay.payload;
  const enemyId = enemyLoadoutOf(payload);
  const enemyDef = R.loadouts[enemyId] || R.loadouts.standard;
  const enemyState = overlay.enemyState;
  const result = {
    outcome,
    playerHealth: run.health,
    playerArmor: run.armor,
    playerHealthMax: run.healthMax,
    playerArmorMax: run.armorMax,
    enemyName: payload.opponentName || enemyDef.name,
    enemyHealth: enemyState.health,
    enemyArmor: enemyState.armor,
    enemyHealthMax: enemyState.maxHealth,
    enemyArmorMax: enemyState.maxArmor,
    enemyLoadout: enemyId,
  };
  overlay.result = result;
  overlay.phase = 'result';
  if (outcome === 'win') {
    if (payload.squad) Engine.killSquad(run, payload.squad);
    if (payload.aiState) Engine.clearAi(run, payload.aiState);
    Engine.recover(run);
    if (payload.lootLoadout) {
      const state = Engine.ensureLocation(run, payload.locId || run.position);
      const lootBox = Engine.makeEnemyContainer(payload.lootLoadout);
      const bagBox = Engine.makeEnemyBackpack(payload.lootLoadout);
      state.containers.push(lootBox, bagBox);
      payload.enemyBoxKey = bagBox.key;
      Engine.addLog(run, `击败敌人，掉落战利品与 ${bagBox.capacityLabel} 敌方背包。`, 'good');
    }
    if (payload.extractPointId) {
      run.extractClear = payload.extractPointId;
      Engine.addLog(run, '堵撤离点的队伍已被击退，撤离路线打通。', 'good');
    }
    if (payload.justiceCamp) run.justiceCamp = false;
    if (payload.onWinNext) payload.onWinNext();
  } else if (outcome === 'lose') {
    run.health = 0;
    if (payload.detectionCamp || payload.detectionFight) run.detectionFailed = true;
    if (payload.justiceCamp) run.justiceFailed = true;
    const source = payload.failSource || (payload.kind === 'rat' ? 'rat' : 'combat');
    const reason = payload.failReason || (payload.kind === 'rat' ? '被老六击杀' : '交火落败');
    Engine.failRun(run, reason, source);
  }
  if (!run.over) persist();
  renderOverlay();
}

function startRatFight(encounter, options) {
  const run = app.run;
  if (!run || !encounter) return;
  const opts = options || {};
  const enemyLoadout = encounter.enemyLoadout || 'knife';
  startFight({
    kind: 'rat',
    matchup: Engine.matchupOf(run.loadoutId, enemyLoadout),
    mandatory: true,
    lootLoadout: enemyLoadout,
    locId: run.position,
    title: encounter.label || '老六',
    kicker: 'RAT / 遭遇',
    intro: opts.intro || `墙角有人先开了枪。对方是${R.loadouts[enemyLoadout].name}。`,
    opponentName: R.loadouts[enemyLoadout].name,
    failReason: opts.failReason || `被${encounter.label || '老六'}击杀`,
    returnToLoot: Boolean(opts.returnToLoot),
    onWinNext: opts.onWinNext,
  });
}

function currentLocState() {
  if (!app.run) return null;
  return Engine.ensureLocation(app.run, app.run.position);
}

function openAiCounter(locState, options) {
  const run = app.run;
  if (!run) return;
  const loadout = R.ai.counterLoadout[run.situation] || 'standard';
  startFight({
    kind: 'counter',
    matchup: Engine.matchupOf(run.loadoutId, loadout),
    mandatory: true,
    aiState: locState,
    lootLoadout: loadout,
    locId: run.position,
    detectionFight: Boolean(options && options.detection),
    title: '反伏击',
    kicker: 'COUNTER AMBUSH',
    intro: '人机把你逼进了死角，只能应战。',
    opponentName: R.loadouts[loadout].name,
  });
}

function startEncounterFight(kind, squad, locId) {
  const run = app.run;
  if (!run) return;
  startFight({
    kind,
    matchup: Engine.matchupOf(run.loadoutId, squad.loadout),
    mandatory: true,
    squad,
    lootLoadout: squad.loadout,
    locId,
    title: kind === 'clash' ? '遭遇战' : '偷袭',
    kicker: kind === 'clash' ? 'CONTACT' : 'AMBUSHED',
    intro: kind === 'clash'
      ? '你和敌方小队在同一片掩体后撞上了。没有退路，只能先开枪。'
      : '对方先发现了你。子弹从侧面打过来，你只能就地还击。',
    opponentName: R.loadouts[squad.loadout].name,
  });
}

function openAdvance() {
  const run = app.run;
  if (!run) return;
  const loc = D.LOCATION_BY_ID[run.position];
  if (!loc.adj.length) return;
  dialog({
    kicker: 'MOVE / 前进',
    title: '选择相邻点位',
    body: `<p>当前在 ${loc.name}。前进一次消耗行动时间，抵达后会重新判定搜刮状态与遭遇。</p>`,
    actions: [
      ...loc.adj.map((id) => {
        const target = D.LOCATION_BY_ID[id];
        return {
          label: `${target.name} · ${target.region}`,
          onClick: () => doMove(id),
        };
      }),
      { label: '取消', tone: 'btn--ghost' },
    ],
  });
}

function openCodeEvent() {
  dialog({
    kicker: 'EVENT / 暗号',
    title: '新年快乐！',
    body: '<p>你突然听到一声“新年快乐！”，仔细一看，是一只鼠鼠在眼前蹦蹦跳跳。</p>',
    closable: false,
    actions: [
      { label: '回应暗号', tone: 'btn--primary', onClick: openCodeResponse },
      { label: '痛下杀手', tone: 'btn--danger', onClick: () => openCodeLoot('kill') },
    ],
  });
}

function openCodeResponse() {
  dialog({
    kicker: 'EVENT / 回应暗号',
    title: '鼠鼠的背包',
    body: '<p>你回应暗号后，鼠鼠脱下背包让你检查。它蹲在一边，眼巴巴地看着你。</p>',
    closable: false,
    actions: [
      { label: '搜刮', tone: 'btn--primary', onClick: () => openCodeLoot('search') },
      { label: '放他离开', tone: 'btn--ghost', onClick: openCodeRelease },
    ],
  });
}

function openCodeLoot(kind) {
  const run = app.run;
  if (!run) return;
  const state = currentLocState();
  const box = Engine.makeEnemyContainer('knife', '鼠鼠的背包');
  state.containers.push(box);
  if (kind === 'search') {
    run.codeRatPending = run.position;
    Engine.addLog(run, '你开始翻鼠鼠的背包。', 'dim');
  } else {
    run.justiceCamp = true;
    run.justiceNotice = true;
    if (run.loadoutId === 'knife') run.knifeCodeKill = true;
    Engine.addLog(run, '你痛下杀手，鼠鼠倒下了。', 'bad');
  }
  persist();
  openLoot(run.position);
}

function openCodeRelease() {
  const run = app.run;
  if (!run) return;
  if (Engine.chance(R.entryEvents.codePremiumChance)) {
    run.premiumRat = true;
    const heart = D.ITEM_BY_NAME['非洲之心'];
    const pool = D.RED_ITEMS.filter((item) => item.category !== '房卡' && item.name !== '非洲之心');
    const roll = Math.random();
    let candidates = [];
    if (roll < 0.1 && heart) {
      candidates = [heart];
    } else if (roll < 0.4) {
      candidates = pool.filter((item) => item.w === 2 && item.h === 2);
    } else if (roll < 0.7) {
      candidates = pool.filter((item) => (item.w === 2 && item.h === 3) || (item.w === 3 && item.h === 2));
    } else {
      candidates = pool.filter((item) => (item.w === 3 && item.h === 3) || (item.w === 3 && item.h === 4));
    }
    const def = candidates.length ? Engine.pick(candidates) : (heart || Engine.pick(D.RED_ITEMS));
    const item = Engine.makeItem(def.name);
    run.staging.push(item);
    Engine.addLog(run, '鼠鼠感激地献上大礼，待整理区多了一件红色物资。', 'good');
    persist();
    dialog({
      kicker: 'EVENT / 极品鼠鼠',
      title: '鼠鼠的谢礼',
      body: '<p>鼠鼠对你的行为表示感激，献上了大礼！请查看待整理区！</p>',
      closable: false,
      actions: [
        { label: '查看待整理区', tone: 'btn--primary', onClick: () => openStaging() },
      ],
    });
    return;
  }
  Engine.addLog(run, '鼠鼠朝你拜了拜，钻进草丛不见了。', 'dim');
  persist();
  render();
  toast('鼠鼠离开了。', 'dim');
}

function handleEntryDetection(state) {
  const run = app.run;
  if (!run || !Engine.chance(R.detection.entryChance)) return false;
  run.detectedLocation = run.position;
  Engine.addLog(run, '你已被探测到，伏击选项不可用。', 'bad');
  toast('你已被探测到，伏击选项不可用。', 'bad');
  if (Engine.chance(R.detection.counterChance)) {
    persist();
    openAiCounter(state, { detection: true });
    return true;
  }
  return false;
}

function handleEntryEvent(event, state) {
  const run = app.run;
  if (!run) return;
  if (!event || !event.type) {
    Engine.addLog(run, '这一路没有遇到人。', 'dim');
    persist();
    render();
    return;
  }
  if (event.type === 'trap') {
    run.trapCount = (run.trapCount || 0) + 1;
    Engine.hurt(run, R.entryEvents.trapDamage, 0, 'trap');
    Engine.addLog(run, `你踩到了牧羊人的声波陷阱，肉伤 ${R.entryEvents.trapDamage}。`, 'bad');
    if (run.over) {
      endRun();
      return;
    }
    if (Engine.chance(R.entryEvents.trapCounterChance)) {
      persist();
      openAiCounter(state);
      return;
    }
    persist();
    render();
    toast('你被陷阱炸伤，但没有引来敌人。', 'warn');
    return;
  }
  if (event.type === 'code') {
    openCodeEvent();
    return;
  }
  if (event.type === 'clash' || event.type === 'sneak') {
    startEncounterFight(event.type, event.squad, run.position);
    persist();
    return;
  }
  if (event.type === 'tail') {
    app.overlay = { type: 'tail', squad: event.squad };
    renderOverlay();
    persist();
    return;
  }
}

function canActAfterAvoid() {
  const run = app.run;
  if (!run || !run.avoidLock) return true;
  toast('已避其锋芒：该点位只能前进、走通道或撤离。', 'bad');
  return false;
}

function handleCoreActionEvent(state) {
  const run = app.run;
  if (!run || run.over) return false;
  const event = Engine.rollCoreActionEvent(run);
  if (!event) return true;
  if (event === 'counter') {
    persist();
    openAiCounter(state);
    return false;
  }
  const rat = Engine.rollRatEncounter(run, 1);
  if (rat) {
    startRatFight(rat, { intro: '核心区里有人先开了枪。' });
    return false;
  }
  return true;
}

function promptLeaveStaging(run, onConfirm) {
  if (!run.staging.length) {
    onConfirm();
    return;
  }
  dialog({
    kicker: 'LOOT / 离开点位',
    title: '待整理区还有物资',
    body: `<p>待整理区还有 ${run.staging.length} 件物资。离开当前点位会清空它们，是否继续？</p>`,
    closable: false,
    actions: [
      { label: '继续整理', tone: 'btn--ghost', onClick: () => openLoot(run.position) },
      {
        label: '完成并清空',
        tone: 'btn--primary',
        onClick: () => {
          Engine.clearStaging(run);
          onConfirm();
        },
      },
    ],
  });
}

function doMove(locId) {
  const run = app.run;
  if (!run || run.over) return;
  const current = D.LOCATION_BY_ID[run.position];
  if (!current.adj.includes(locId)) return;
  if (run.staging.length) {
    promptLeaveStaging(run, () => doMove(locId));
    return;
  }
  if (!Engine.tick(run)) {
    endRun();
    return;
  }
  run.pendingMove = null;
  const state = currentLocState();
  const ai = Engine.checkAi(run, state, 'action');
  if (run.over) {
    endRun();
    return;
  }
  if (ai && ai.ambush) {
    run.pendingMove = locId;
    persist();
    openAiCounter(state);
    return;
  }
  run.pendingMove = locId;
  if (!handleCoreActionEvent(state)) return;
  if (run.detectionPending) {
    run.detectionPending = false;
    if (Engine.chance(R.detection.moveCounterChance)) {
      run.pendingMove = locId;
      persist();
      openAiCounter(state, { detection: true });
      return;
    }
    toast('探测信号消散了，你趁机转移。', 'warn');
  }
  if (run.detectedLocation === run.position) run.detectedLocation = null;
  if (run.codeRatPending === run.position) run.codeRatPending = null;
  run.avoidLock = false;
  run.avoidExtraction = null;
  run.pendingMove = null;
  run.position = locId;
  if (!run.visited.includes(locId)) run.visited.push(locId);
  const targetState = Engine.ensureLocation(run, locId);
  targetState.visited = true;
  Engine.addLog(run, `移动到 ${D.LOCATION_BY_ID[locId].name}。`, 'dim');
  persist();
  render();

  if (handleEntryDetection(targetState)) return;
  const event = Engine.rollEntryEvent(run, locId);
  handleEntryEvent(event, targetState);
}

function completePendingMove(locId) {
  const run = app.run;
  if (!run || run.over || !locId) return false;
  run.pendingMove = null;
  const current = D.LOCATION_BY_ID[run.position];
  if (!current || !current.adj.includes(locId)) {
    persist();
    render();
    return false;
  }
  run.position = locId;
  if (!run.visited.includes(locId)) run.visited.push(locId);
  const targetState = Engine.ensureLocation(run, locId);
  targetState.visited = true;
  Engine.addLog(run, `战斗结束后继续前进，抵达 ${D.LOCATION_BY_ID[locId].name}。`, 'good');
  persist();
  render();
  toast(`已前进到 ${D.LOCATION_BY_ID[locId].name}。`, 'good');
  return true;
}

function doSearch() {
  const run = app.run;
  if (!run || run.over || !canActAfterAvoid()) return;
  const state = currentLocState();
  if (!Engine.hasLoot(state)) {
    toast('这里没有可搜刮的物资了。', 'bad');
    return;
  }
  if (!Engine.tick(run)) {
    endRun();
    return;
  }
  if (!handleCoreActionEvent(state)) return;
  const ai = Engine.checkAi(run, state, 'search');
  if (run.over) {
    endRun();
    return;
  }
  if (ai && ai.ambush) {
    persist();
    openAiCounter(state);
    return;
  }
  const rat = Engine.rollRatEncounter(run, R.rat.chance);
  if (rat) {
    startRatFight(rat);
    return;
  }
  Engine.addLog(run, '开始搜刮。', 'dim');
  persist();
  render();
  openLoot(run.position);
}

function doAmbush() {
  const run = app.run;
  if (!run || run.over || !canActAfterAvoid()) return;
  if (run.detectedLocation === run.position) {
    toast('你已被探测到，伏击选项不可用。', 'bad');
    return;
  }
  if (!Engine.tick(run)) {
    endRun();
    return;
  }
  const state = currentLocState();
  const ai = Engine.checkAi(run, state, 'action');
  if (run.over) {
    endRun();
    return;
  }
  if (ai && ai.ambush) {
    persist();
    openAiCounter(state);
    return;
  }
  const nearby = Engine.nearbySquads(run, run.position);
  app.overlay = {
    type: 'ambush',
    wait: 0,
    nearby,
  };
  Engine.addLog(run, nearby.length ? '你在最近落地点附近蹲了下来。' : '你蹲了很久，最近落地点没有队伍经过。', 'dim');
  persist();
  render();
}

function doActivityPoint(type) {
  const run = app.run;
  if (!run || run.over || !canActAfterAvoid()) return;
  if (type === 'airdrop') {
    const event = run.activityEvent;
    if (!event || !event.points.includes(run.position) || event.used.includes(run.position)) {
      toast('这个点位没有空投物资。', 'bad');
      return;
    }
    if (!Engine.tick(run)) {
      endRun();
      return;
    }
    const state = Engine.ensureLocation(run, run.position);
    state.containers.push(Engine.makeAirdropContainer());
    event.used.push(run.position);
    Engine.addLog(run, '空投物资已落地，开始搜刮。', 'good');
    persist();
    openLoot(run.position);
    return;
  }
  if (type === 'raven') openRaven();
}

function openRaven() {
  const run = app.run;
  if (!run || run.over) return;
  app.overlay = { type: 'raven', locId: run.position };
  renderOverlay();
}

function ravenOverlaySources(source, names) {
  const run = app.run;
  const grid = source === 'bag' ? run.bag : source === 'safe' ? run.safe : null;
  return names.map((name) => {
    const def = ITEM_DEFS[name];
    if (!def) return '';
    const entry = grid ? grid.items.find((item) => item.name === name) : run.staging.find((item) => item.name === name);
    if (!entry) return '';
    return `<div class="raven-source-row">${itemThumb(def)}<div><strong>${esc(def.name)}</strong><small>${def.w}×${def.h} · ${money(def.value)}</small></div><button class="btn btn--small" data-action="raven-pick" data-source="${source}" data-uid="${entry.uid}">放入</button></div>`;
  }).join('');
}

function ravenOverlayHtml() {
  const run = app.run;
  if (!run) return '';
  const item = run.ravenItem;
  const stagingRows = ravenOverlaySources('staging', run.staging.map((entry) => entry.name));
  const bagRows = ravenOverlaySources('bag', run.bag.items.map((entry) => entry.name));
  const safeRows = ravenOverlaySources('safe', run.safe.items.map((entry) => entry.name));
  return `<div class="overlay"><div class="overlay__panel overlay__panel--raven is-mandatory" role="dialog" aria-modal="true">
    <header class="overlay__head"><div><span class="eyebrow">RAVEN LAMP / 渡鸦路灯</span><h2>开赌</h2></div></header>
    <div class="overlay__body">
      <p class="overlay-note">投放区只能放一件物资。开赌会按品质与格数判定等级，再按等级概率升级、降级或消失。</p>
      <div class="raven-drop ${item ? 'has-item' : ''}">
        <span class="eyebrow">DROP / 投放区</span>
        ${item ? `<div class="raven-drop__item">${itemThumb(item)}<strong>${esc(item.name)}</strong><small>${item.w}×${item.h} · ${money(item.value)}</small></div>
        <div class="raven-drop__actions"><button class="btn btn--primary" data-action="raven-gamble">开赌</button><button class="btn" data-action="raven-rotate">翻转</button><button class="btn" data-action="raven-to" data-target="bag">背包</button><button class="btn" data-action="raven-to" data-target="safe">保险箱</button><button class="btn" data-action="raven-return">放入待整理区</button></div>` : '<p class="empty-line">从下方选择一件物资放入投放区。</p>'}
      </div>
      <div class="raven-sources">
        <section><header><strong>待整理区</strong><small>${run.staging.length} 件</small></header>${stagingRows || '<p class="empty-line">没有待整理物资。</p>'}</section>
        <section><header><strong>背包</strong><small>${run.bag.items.length} 件</small></header>${bagRows || '<p class="empty-line">背包为空。</p>'}</section>
        <section><header><strong>保险箱</strong><small>${run.safe.items.length} 件</small></header>${safeRows || '<p class="empty-line">保险箱为空。</p>'}</section>
      </div>
    </div>
    <footer class="overlay__actions"><button class="btn" data-action="close-overlay">离开</button></footer>
  </div></div>`;
}

function ravenPick(element) {
  const run = app.run;
  if (!run) return;
  if (run.ravenItem) {
    toast('投放区只能放一件物资。', 'bad');
    return;
  }
  const source = element.dataset.source;
  const uid = element.dataset.uid;
  let item = null;
  if (source === 'staging') {
    const index = run.staging.findIndex((entry) => entry.uid === uid);
    if (index >= 0) item = run.staging.splice(index, 1)[0];
  } else {
    const grid = source === 'bag' ? run.bag : run.safe;
    item = Engine.removeItemFromGrid(grid, uid);
  }
  if (!item) {
    toast('找不到这件物资。', 'bad');
    return;
  }
  run.ravenItem = item;
  persist();
  renderOverlay();
}

function ravenReturn() {
  const run = app.run;
  if (!run || !run.ravenItem) return;
  run.staging.push(run.ravenItem);
  run.ravenItem = null;
  persist();
  renderOverlay();
}

function ravenRotate() {
  const run = app.run;
  if (!run || !run.ravenItem || run.ravenItem.w === run.ravenItem.h) return;
  const item = run.ravenItem;
  const width = item.w;
  item.w = item.h;
  item.h = width;
  persist();
  renderOverlay();
}

function ravenMoveTo(target) {
  const run = app.run;
  if (!run || !run.ravenItem) return;
  const grid = target === 'safe' ? run.safe : run.bag;
  const item = run.ravenItem;
  if (!Engine.addItemToGrid(grid, item.name).ok) {
    toast(`${target === 'safe' ? '保险箱' : '背包'}放不下这件物资。`, 'bad');
    return;
  }
  run.ravenItem = null;
  persist();
  renderOverlay();
}

function ravenGamble() {
  const run = app.run;
  if (!run || !run.ravenItem) return;
  const result = Engine.ravenGamble(run.ravenItem);
  if (!result.ok) {
    alertDialog('渡鸦路灯', result.message);
    return;
  }
  if (result.outcome === 'gone') {
    run.ravenItem = null;
    run.ravenGone = true;
    run.activityEvent.used.push(run.position);
    persist();
    dialog({
      kicker: 'RAVEN LAMP',
      title: '等我回来！',
      body: '<p>物资消失了。</p>',
      closable: false,
      actions: [{ label: '回到行动', onClick: () => { app.overlay = null; render(); } }],
    });
    return;
  }
  if (result.item) {
    run.ravenItem = result.item;
    if (result.item.category === '限定藏品') run.ravenLimited = true;
  }
  persist();
  renderOverlay();
  dialog({
    kicker: 'RAVEN LAMP',
    title: result.message,
    body: `<p>${result.outcome === 'up' ? '物资升级了！' : result.outcome === 'down' ? '物资降级了。' : '没有发生变化。'}</p>`,
    closable: false,
    actions: [{ label: '继续', onClick: () => openRaven() }],
  });
}

function doKeyRoom() {
  const run = app.run;
  if (!run || run.over || !canActAfterAvoid()) return;
  const state = currentLocState();
  const rooms = state.keyRooms || [];
  if (!rooms.length) return;
  if (!Engine.tick(run)) {
    endRun();
    return;
  }
  const openRoom = (roomId) => {
    const result = Engine.openKeyRoom(app.profile, run, run.position, roomId);
    if (!result.ok) {
      toast(result.message, 'bad');
      return;
    }
    persist();
    if (result.destroyed) toast(`${result.room.card} 耐久耗尽，已销毁。`, 'warn');
    if (result.type === 'passage') {
      render();
      toast('地下通道已开启：单向通往行政西楼或行政东楼。', 'good');
      return;
    }
    openLoot(run.position);
    toast(`${result.room.name} 已开启。`, 'good');
  };
  dialog({
    kicker: 'KEY ROOM / 开卡',
    title: '选择要开启的钥匙房',
    body: `<p>每个钥匙房需要对应房卡。房卡每次开启消耗 ${R.keyCard.useCost} 点耐久，耐久归零销毁。</p>`,
    closable: false,
    actions: [
      ...rooms.map((room) => {
        const card = (run.keys || []).find((entry) => entry.name === room.card);
        const label = room.opened
          ? `${room.name} · 已被开启`
          : card
            ? `${room.name} · ${room.card}（${card.durability}）`
            : `${room.name} · 缺少房卡`;
        return {
          label,
          tone: room.opened || !card ? 'btn--ghost' : 'btn--primary',
          onClick: () => openRoom(room.id),
        };
      }),
      { label: '取消', tone: 'btn--ghost' },
    ],
  });
}

function doPassage(targetId) {
  const run = app.run;
  if (!run || run.over) return;
  const passage = (run.passages || []).find((entry) => entry.from === run.position && entry.to === targetId);
  if (!passage) return;
  if (run.staging.length) {
    promptLeaveStaging(run, () => doPassage(targetId));
    return;
  }
  if (!Engine.tick(run)) {
    endRun();
    return;
  }
  if (run.detectedLocation === run.position) run.detectedLocation = null;
  if (run.codeRatPending === run.position) run.codeRatPending = null;
  run.avoidLock = false;
  run.avoidExtraction = null;
  run.position = targetId;
  if (!run.visited.includes(targetId)) run.visited.push(targetId);
  const state = Engine.ensureLocation(run, targetId);
  state.visited = true;
  Engine.addLog(run, `通过单向通道抵达 ${D.LOCATION_BY_ID[targetId].name}。`, 'good');
  persist();
  render();
  toast(`已通过通道抵达 ${D.LOCATION_BY_ID[targetId].name}。`, 'good');
}

function doExtractList() {
  const run = app.run;
  if (!run || run.over) return;
  app.overlay = { type: 'extract' };
  renderOverlay();
}

function doExtractPoint(pointId) {
  startExtractionAttempt(pointId);
}

function startExtractionAttempt(pointId, options) {
  const run = app.run;
  if (!run || run.over) return;
  const point = R.extraction.find((entry) => entry.id === pointId);
  if (!point) return;
  const status = Engine.extractionStatus(run, point);
  if (!status.allowed) {
    toast(status.reason, 'bad');
    return;
  }
  if (run.avoidLock && run.avoidExtraction === point.id) {
    toast('该撤离点刚刚被人堵过，请选择其他撤离点。', 'bad');
    return;
  }
  if (!Engine.canSpendExtractionTime(run)) {
    Engine.failRun(run, '撤离时间不足（撤离需要 3 分钟）', 'timeout');
    endRun();
    return;
  }
  if (run.staging.length && !(options && options.skipStagingCheck)) {
    dialog({
      kicker: 'LOOT / 撤离',
      title: '待整理区还有物资',
      body: `<p>待整理区还有 ${run.staging.length} 件物资。撤离前会清空这些物资，是否继续？</p>`,
      closable: false,
      actions: [
        { label: '继续整理', tone: 'btn--ghost', onClick: () => openLoot(run.position) },
        {
          label: '撤离并清空',
          tone: 'btn--primary',
          onClick: () => {
            Engine.clearStaging(run);
            persist();
            startExtractionAttempt(pointId, { ...(options || {}), skipStagingCheck: true });
          },
        },
      ],
    });
    return;
  }
  if (run.justiceCamp) {
    run.detectionPending = false;
    openExtractionCamp(point, { justice: true });
    return;
  }
  if (run.detectionPending) {
    run.detectionPending = false;
    if (Engine.chance(R.detection.extractCampChance)) {
      openExtractionCamp(point, { detection: true });
      return;
    }
  }
  const skipCamp = Boolean(options && options.skipCamp) || run.extractClear === point.id;
  if (!skipCamp && Engine.chance(R.extractionCamp.chance)) {
    openExtractionCamp(point);
    return;
  }
  if (point.type === 'drop') {
    confirmDialog({
      title: '丢包撤离',
      body: '丢弃背包内全部物资，只带保险箱撤离。确认继续？',
      confirmLabel: '丢弃并撤离',
      danger: true,
      onConfirm: () => completeExtraction(point),
    });
    return;
  }
  completeExtraction(point);
}

function openExtractionCamp(point, options) {
  const run = app.run;
  if (!run) return;
  const opts = options || {};
  const loadout = R.ai.counterLoadout[run.situation] || 'standard';
  Engine.addLog(run, `撤离点「${point.name}」有人堵截。`, 'bad');
  startFight({
    kind: 'counter',
    matchup: Engine.matchupOf(run.loadoutId, loadout),
    mandatory: true,
    lootLoadout: loadout,
    locId: run.position,
    extractPointId: point.id,
    detectionCamp: Boolean(opts.detection),
    justiceCamp: Boolean(opts.justice),
    title: '堵撤离点',
    kicker: 'EXTRACTION / BLOCKED',
    intro: opts.justice
      ? `乌鲁鲁的人堵住了${point.name}。你惊动了他们，只能强行突围。`
      : opts.detection
        ? `你的行踪暴露了，${point.name}已经有人架好了枪。`
        : `你刚靠近${point.name}，枪口就从掩体后抬了起来。对方堵住了撤离路线，只能强行突围。`,
    opponentName: '堵撤离点的队伍',
  });
  persist();
}

function completeExtraction(point) {
  const run = app.run;
  if (!run || run.over) return;
  if (!Engine.canSpendExtractionTime(run)) {
    Engine.failRun(run, '撤离时间不足（撤离需要 3 分钟）', 'timeout');
    endRun();
    return;
  }
  Engine.spendExtractionTime(run);
  Engine.extractRun(run, point);
  endRun();
}

function doTaskAction() {
  const run = app.run;
  if (!run || run.over || !canActAfterAvoid()) return;
  const action = Engine.taskActionFor(run, run.position);
  if (!action) return;
  if (run.mapId !== 'longbow' && !Engine.tick(run)) {
    endRun();
    return;
  }
  const state = currentLocState();
  const ai = Engine.checkAi(run, state, 'action');
  if (run.over) {
    endRun();
    return;
  }
  if (ai && ai.ambush) {
    persist();
    openAiCounter(state);
    return;
  }
  if (action.id === 'accept') {
    Engine.applyTaskStep(run, run.position);
    persist();
    render();
    toast(`已接取标杆任务：${run.task.name}`, 'good');
    return;
  }
  if (Engine.chance(R.task.stepRisk)) {
    if (Engine.chance(R.task.stepRiskSplit.counter)) {
      const loadout = R.ai.counterLoadout[run.situation] || 'standard';
      startFight({
        kind: 'counter',
        matchup: Engine.matchupOf(run.loadoutId, loadout),
        mandatory: true,
        lootLoadout: loadout,
        locId: run.position,
        title: '任务步骤 · 反伏击',
        kicker: 'TASK / INTERRUPTED',
        intro: '任务步骤进行到一半，侧面突然响枪。',
        opponentName: R.loadouts[loadout].name,
        onWinNext: () => Engine.applyTaskStep(run, run.position),
      });
      persist();
      return;
    }
    const rat = Engine.rollRatEncounter(run, 1);
    if (rat) {
      startRatFight(rat, {
        intro: '任务步骤进行到一半，墙角有人先开了枪。',
        failReason: '任务步骤被老六击杀',
        onWinNext: () => {
          Engine.applyTaskStep(run, run.position);
          persist();
        },
      });
      return;
    }
  }
  Engine.applyTaskStep(run, run.position);
  persist();
  render();
}

function doGateAction() {
  const run = app.run;
  if (!run || run.over || !canActAfterAvoid()) return;
  const action = Engine.gateActionFor(run, run.position);
  if (!action) return;
  if (!Engine.tick(run)) {
    endRun();
    return;
  }
  const state = currentLocState();
  const ai = Engine.checkAi(run, state, 'action');
  if (run.over) {
    endRun();
    return;
  }
  if (ai && ai.ambush) {
    persist();
    openAiCounter(state);
    return;
  }
  Engine.pullGate(run, action.id);
  persist();
  render();
}

function doBossAction() {
  const run = app.run;
  if (!run || run.over || !canActAfterAvoid()) return;
  const state = currentLocState();
  if (!state || !state.boss) return;
  if (!Engine.tick(run)) {
    endRun();
    return;
  }
  const result = Engine.resolveBoss(run, run.position);
  persist();
  if (run.over) {
    endRun();
    return;
  }
  if (result && result.killed) {
    dialog({
      kicker: `BOSS / ${R.boss.name || '赛伊德'}`,
      title: `${R.boss.name || '赛伊德'}已击杀`,
      body: `<p>你击杀了${R.boss.name || '赛伊德'}，但也被他打中。</p><div class="damage-row"><span>肉伤 <strong>${result.flesh}</strong></span><span>甲伤 <strong>${result.armor}</strong></span></div>`,
      actions: [
        { label: `搜刮${R.boss.name || '赛伊德'}物资`, tone: 'btn--primary', onClick: () => openLoot(run.position) },
        { label: '稍后再搜', tone: 'btn--ghost' },
      ],
    });
  } else {
    render();
  }
}

/* ------------------------------------------------------------------ */
/* 战斗 / 伏击 / 尾随 处理                                              */
/* ------------------------------------------------------------------ */

function handleFightExtract() {
  const run = app.run;
  const overlay = app.overlay;
  if (!run || !overlay || overlay.type !== 'fight') return;
  if (overlay.phase !== 'result' || overlay.result?.outcome !== 'win') return;
  const pointId = overlay.payload.extractPointId;
  if (!pointId) return;
  app.overlay = null;
  startExtractionAttempt(pointId, { skipCamp: true });
}

function handleFightContinue() {
  const run = app.run;
  const overlay = app.overlay;
  if (!run || !overlay || overlay.type !== 'fight') return;
  if (overlay.phase !== 'result' || overlay.result?.outcome !== 'pause') return;
  Engine.recover(run);
  Engine.addLog(run, '脱离接触，原地整备后再次交火。', 'dim');
  overlay.phase = 'game';
  overlay.result = null;
  persist();
  renderOverlay();
  window.requestAnimationFrame(() => startMiniGame());
}

function handleFightAvoid() {
  const run = app.run;
  const overlay = app.overlay;
  if (!run || !overlay || overlay.type !== 'fight') return;
  if (overlay.phase !== 'result' || overlay.result?.outcome !== 'pause') return;
  const blocked = overlay.payload.extractPointId || null;
  run.avoidLock = true;
  run.avoidExtraction = blocked;
  if (overlay.payload.justiceCamp) {
    run.justiceCamp = false;
    Engine.addLog(run, '你避开了乌鲁鲁的堵截，封锁暂时松动。', 'warn');
  }
  app.overlay = null;
  const pendingMove = run.pendingMove;
  if (pendingMove && completePendingMove(pendingMove)) return;
  persist();
  render();
  toast(blocked ? '已避其锋芒：该撤离点不可用，请选择其他撤离点，或先前进。' : '已避其锋芒：该点位只能前进或撤离。', 'warn');
}

function handleFightLeave() {
  const run = app.run;
  const overlay = app.overlay;
  if (!run || !overlay || overlay.type !== 'fight') return;
  if (overlay.payload.returnToLoot) {
    openLoot(overlay.payload.locId || run.position);
    persist();
    return;
  }
  app.overlay = null;
  const pendingMove = run.pendingMove;
  if (pendingMove && completePendingMove(pendingMove)) return;
  persist();
  render();
}

function handleFightLoot() {
  const overlay = app.overlay;
  const run = app.run;
  if (!run || !overlay || overlay.type !== 'fight') return;
  openLoot(overlay.payload.locId || run.position);
  persist();
}

function handleFightLoseOk() {
  endRun();
}

function handleAmbushRoll() {
  const run = app.run;
  const overlay = app.overlay;
  if (!run || !overlay || overlay.type !== 'ambush') return;
  const chance = Engine.ambushChance(overlay.wait);
  let targets = overlay.nearby || [];
  if (!targets.length && chance >= 1) {
    const fallback = Engine.ambushFallbackTarget(run, run.position);
    if (fallback) {
      targets = [fallback];
      overlay.nearby = targets;
    }
  }
  if (!targets.length) {
    toast('最近落地点没有队伍，蹲守失败。', 'bad');
    return;
  }
  if (!Engine.chance(chance)) {
    overlay.phase = 'fail';
    Engine.addLog(run, '蹲守失败：没有队伍经过。', 'dim');
    persist();
    renderOverlay();
    return;
  }
  const opponent = Engine.rollAmbushOpponent(run.loadoutId);
  const squad = targets[0];
  Engine.addLog(run, `蹲到${opponent.name}。`, 'good');
  app.overlay = null;
  startFight({
    kind: 'ambush',
    matchup: opponent.type,
    mandatory: true,
    enemyArmorMultiplier: 0.5,
    squad,
    lootLoadout: opponent.loadout,
    locId: run.position,
    title: '伏击',
    kicker: 'AMBUSH / 蹲到人',
    intro: `你蹲到了${opponent.name}。对方还没完全展开，先手在你这里。`,
    opponentName: opponent.name,
  });
  persist();
}

function handleAmbushWait() {
  const run = app.run;
  const overlay = app.overlay;
  if (!run || !overlay || overlay.type !== 'ambush') return;
  if (!Engine.tick(run)) {
    endRun();
    return;
  }
  overlay.wait += 1;
  overlay.nearby = Engine.nearbySquads(run, run.position);
  if (!overlay.nearby.length && Engine.ambushChance(overlay.wait) >= 1) {
    const fallback = Engine.ambushFallbackTarget(run, run.position);
    if (fallback) overlay.nearby = [fallback];
  }
  Engine.addLog(run, `继续等待（第 ${overlay.wait} 轮）。`, 'dim');
  persist();
  render();
}

function handleTailGo() {
  const run = app.run;
  const overlay = app.overlay;
  if (!run || !overlay || overlay.type !== 'tail') return;
  if (run.staging.length) {
    promptLeaveStaging(run, () => handleTailGo());
    return;
  }
  const squad = overlay.squad;
  if (!Engine.chance(0.8)) {
    Engine.addLog(run, '尾随被发现了，对方先开的枪。', 'bad');
    app.overlay = null;
    const loadout = squad.loadout;
    startFight({
      kind: 'counter',
      matchup: Engine.matchupOf(run.loadoutId, loadout),
      mandatory: true,
      squad,
      lootLoadout: loadout,
      locId: run.position,
      title: '尾随失败',
      kicker: 'TAIL / LOST',
      intro: '对方发现你了。他们先开的枪。',
      opponentName: R.loadouts[loadout].name,
    });
    persist();
    return;
  }
  run.position = squad.locationId;
  if (!run.visited.includes(run.position)) run.visited.push(run.position);
  Engine.ensureLocation(run, run.position);
  Engine.addLog(run, `尾随到 ${D.LOCATION_BY_ID[run.position].name}，对方没有发现你。`, 'good');
  app.overlay = null;
  startFight({
    kind: 'sneak',
    matchup: Engine.matchupOf(run.loadoutId, squad.loadout),
    mandatory: true,
    enemyArmorMultiplier: 0.5,
    squad,
    lootLoadout: squad.loadout,
    locId: run.position,
    title: '偷袭',
    kicker: 'SNEAK / 先手',
    intro: '你从侧后摸近了对方，第一枪由你来开。',
    opponentName: R.loadouts[squad.loadout].name,
  });
  persist();
}

/* ------------------------------------------------------------------ */
/* 结束对局                                                            */
/* ------------------------------------------------------------------ */

function endRun() {
  const run = app.run;
  if (!run) return;
  if (!run.over) Engine.failRun(run, '行动结束', 'abandon');
  const result = Engine.settleRun(app.profile, run);
  app.lastResult = result;
  app.run = null;
  app.overlay = null;
  app.saveExists = true;
  Engine.writeSave(app.profile, null);
  app.history = [];
  app.screen = 'result';
  render();
  window.scrollTo(0, 0);
}

function abandonMatch() {
  if (!app.run) {
    go('hub');
    return;
  }
  confirmDialog({
    title: '中断行动',
    body: '中断行动将视为撤离失败：保险箱物资带出，背包物资全部丢失。是否继续？',
    confirmLabel: '中断并结算',
    danger: true,
    onConfirm: () => {
      Engine.failRun(app.run, '主动中断行动', 'abandon');
      endRun();
    },
  });
}

/* ------------------------------------------------------------------ */
/* 导航                                                                */
/* ------------------------------------------------------------------ */

const screens = {
  home: homeScreen,
  hub: hubScreen,
  select: selectScreen,
  match: matchScreen,
  result: resultScreen,
  collection: collectionScreen,
  keypouch: keyPouchScreen,
  market: marketScreen,
  exchange: exchangeScreen,
  warehouse: warehouseScreen,
  achievements: achievementsScreen,
  records: recordsScreen,
  updates: updatesScreen,
  save: saveScreen,
};

function go(screen, options) {
  const opts = options || {};
  if (opts.reset) app.history = [];
  else if (!opts.replace && app.screen !== screen) app.history.push(app.screen);
  app.screen = screen;
  app.overlay = null;
  render();
  window.scrollTo(0, 0);
}

function goBack() {
  const previous = app.history.pop() || 'home';
  go(previous, { replace: true });
}

function maybeShowTimeWarning() {
  const run = app.run;
  if (!run || run.over || app.screen !== 'match' || app.overlay) return;
  if (run.timeWarningShown || run.minutes >= 5 || run.minutes <= 0) return;
  run.timeWarningShown = true;
  persist();
  dialog({
    kicker: 'TIME WARNING',
    title: '行动时间提醒',
    body: '<p>请把握好撤离的时间，干员！</p><p class="overlay-note">（撤离需要额外扣除3分钟时长）</p>',
    actions: [{ label: '知道了', tone: 'btn--primary' }],
  });
}

function render() {
  if (!app.profile) return;
  if (app.screen === 'match' && !app.run) app.screen = 'home';
  if (app.screen === 'result' && !app.lastResult) app.screen = 'home';
  const template = screens[app.screen] || homeScreen;
  appEl.innerHTML = template();
  renderOverlay();
  maybeShowTimeWarning();
}

/* ------------------------------------------------------------------ */
/* 操作入口                                                            */
/* ------------------------------------------------------------------ */

function buildSavePayload() {
  const now = new Date();
  return {
    game: 'delta-sim',
    version: R.version,
    savedAt: Date.now(),
    exportedAt: now.toISOString(),
    profile: app.profile,
    run: app.run || null,
  };
}

function exportSaveFile() {
  if (!app.profile) return;
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
  const blob = new Blob([JSON.stringify(buildSavePayload(), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `delta-sim-save-${stamp}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('存档已导出。', 'good');
}

function copySaveText(text) {
  return (async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        toast('存档文本已复制。', 'good');
        return;
      }
    } catch (error) {
      /* 微信内置浏览器可能拒绝剪贴板权限，继续走手动复制 */
    }
    let area = document.getElementById('save-copy-text');
    let temporary = false;
    if (!area) {
      area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      temporary = true;
    }
    area.focus();
    area.select();
    area.setSelectionRange(0, text.length);
    try {
      if (document.execCommand('copy')) {
        toast('存档文本已复制。', 'good');
        if (temporary) area.remove();
        return;
      }
    } catch (error) {
      /* ignore */
    }
    if (temporary) area.remove();
    toast('自动复制失败，请长按文本框全选复制。', 'warn');
  })();
}

function copySaveOverlayHtml() {
  const text = app.overlay?.text || '';
  return `<div class="overlay"><div class="overlay__panel" role="dialog" aria-modal="true">
    <header class="overlay__head"><div><span class="eyebrow">SAVE DATA / COPY</span><h2>复制存档</h2></div><button class="overlay__close" data-action="close-overlay" aria-label="关闭">×</button></header>
    <div class="overlay__body">
      <p>微信或手机浏览器无法下载文件时，复制下面这段存档文本，发送到文件传输助手或另一台设备。</p>
      <p class="overlay-note">到另一台设备后，点主页「粘贴导入」，把文本粘贴进去即可。文本包含当前特勤处进度${app.run ? '和当前对局' : ''}。</p>
      <textarea id="save-copy-text" class="save-textarea" readonly>${esc(text)}</textarea>
    </div>
    <footer class="overlay__actions">
      <button class="btn btn--primary" data-action="copy-save-text">复制文本</button>
      <button class="btn btn--ghost" data-action="close-overlay">关闭</button>
    </footer>
  </div></div>`;
}

function copySaveData() {
  if (!app.profile) return;
  app.overlay = { type: 'save-copy', text: JSON.stringify(buildSavePayload()) };
  renderOverlay();
}

function applyImportedSave(result) {
  Engine.writeSave(result.profile, result.run);
  app.profile = result.profile;
  app.run = result.run;
  app.lastResult = null;
  app.saveExists = true;
  app.overlay = null;
  app.selectedMap = result.run?.mapId || 'dam';
  Engine.activateMap(app.selectedMap);
  if (result.run) {
    Engine.addLog(result.run, '已从存档文件恢复行动。', 'good');
    go('match');
  } else {
    go('hub');
  }
  toast(result.message || '存档导入成功。', result.runInvalid ? 'warn' : 'good');
}

function importSaveFromText() {
  dialog({
    kicker: 'SAVE DATA / PASTE',
    title: '粘贴导入',
    body: `<p>把「复制存档」得到的文本粘贴到下面。导入会覆盖当前进度。</p><textarea id="save-paste-text" class="save-textarea" placeholder="在这里粘贴存档文本"></textarea>`,
    closable: true,
    actions: [
      { label: '取消', tone: 'btn--ghost' },
      {
        label: '导入',
        tone: 'btn--primary',
        onClick: () => {
          const raw = (document.getElementById('save-paste-text')?.value || '').trim();
          if (!raw) {
            alertDialog('导入存档', '请先粘贴存档文本。');
            return;
          }
          let parsed = null;
          try {
            parsed = JSON.parse(raw);
          } catch (error) {
            alertDialog('导入存档', '粘贴的内容不是有效的存档文本。');
            return;
          }
          const result = Engine.importSavePayload(parsed);
          if (!result.ok) {
            alertDialog('导入存档', result.message);
            return;
          }
          confirmDialog({
            kicker: 'SAVE DATA / IMPORT',
            title: '导入存档',
            body: `将覆盖当前特勤处进度${result.run ? '和当前对局' : ''}。<br /><br />${esc(result.message)}<br /><br />确定导入吗？`,
            confirmLabel: '确认导入',
            onConfirm: () => applyImportedSave(result),
          });
        },
      },
    ],
  });
}

function importSaveFile() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  input.addEventListener('change', () => {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let parsed = null;
      try {
        parsed = JSON.parse(String(reader.result || ''));
      } catch (error) {
        alertDialog('导入存档', '文件不是有效的 JSON 存档。');
        return;
      }
      const result = Engine.importSavePayload(parsed);
      if (!result.ok) {
        alertDialog('导入存档', result.message);
        return;
      }
      confirmDialog({
        kicker: 'SAVE DATA / IMPORT',
        title: '导入存档',
        body: `将覆盖当前特勤处进度${result.run ? '和当前对局' : ''}。<br /><br />${esc(result.message)}<br /><br />确定导入吗？`,
        confirmLabel: '确认导入',
        onConfirm: () => applyImportedSave(result),
      });
    };
    reader.onerror = () => alertDialog('导入存档', '读取文件失败。');
    reader.readAsText(file);
  });
  input.click();
}

function promptNewGame() {
  confirmDialog({
    kicker: 'NEW GAME',
    title: '开始新游戏',
    body: '此选项会清空之前的游戏记录，是否继续？<br /><br /><small>收藏室、成就、记录与资产都会重置。</small>',
    confirmLabel: '确认清空',
    danger: true,
    onConfirm: () => {
      app.profile = Engine.defaultProfile();
      app.run = null;
      app.lastResult = null;
      app.selectedLoadout = 'standard';
      app.selectedKeys = [];
      app.saveExists = true;
      Engine.writeSave(app.profile, null);
      toast('新的行动记录已开始。', 'good');
      go('hub');
    },
  });
}

function continueGame() {
  if (!app.saveExists) {
    toast('没有可继续的存档。', 'bad');
    return;
  }
  if (app.run) {
    Engine.activateMap(app.run.mapId || 'dam');
    go('match');
  } else go('hub');
}

function startRun() {
  const loadout = R.loadouts[app.selectedLoadout];
  if (!loadout) return;
  if (app.profile.cash < loadout.cost) {
    dialog({
      kicker: 'INSUFFICIENT FUNDS',
      title: '金额不足',
      body: `当前金额不足，请选择其他起装或者进入交易行领取破产补偿。<br /><br />当前资产 ${money(app.profile.cash)}，${loadout.name}需要 ${money(loadout.cost)}。`,
      actions: [
        { label: '去交易行', tone: 'btn--primary', onClick: () => go('market') },
        { label: '返回', tone: 'btn--ghost' },
      ],
    });
    return;
  }
  app.profile.cash -= loadout.cost;
  app.profile.stats.spentTotal = (Number(app.profile.stats.spentTotal) || 0) + loadout.cost;
  Engine.refreshMaxAssets(app.profile);
  const keyMax = app.keyBagExpanded ? R.keyCard.expandedMaxEquip : R.keyCard.maxEquip;
  const keyCards = Engine.keyPouchCards(app.profile, app.selectedMap)
    .filter((card) => app.selectedKeys.includes(card.name))
    .slice(0, keyMax);
  app.run = Engine.createRun(loadout.id, keyCards, app.selectedMap);
  app.run.keyMax = keyMax;
  app.keyBagExpanded = false;
  if (app.turtleBag) {
    app.run.bag = Engine.createGrid(R.turtleBag.w, R.turtleBag.h);
    app.run.turtleBag = true;
    app.turtleBag = false;
  }
  Engine.ensureLocation(app.run, app.run.position).visited = true;
  app.saveExists = true;
  persist();
  go('match');
  showActivityNotice();
  toast(`${loadout.name} 已入局，扣款 ${money(loadout.cost)}`, 'good');
}

function collectAll() {
  const candidates = Engine.collectibleRedItems(app.profile);
  if (!candidates.length) {
    alertDialog('收藏室', '背包与保险箱中没有可放入的红色物资，或者收藏室已经拥有了这些藏品。');
    return;
  }
  const value = candidates.reduce((sum, name) => sum + (ITEM_DEFS[name]?.value || 0), 0);
  confirmDialog({
    kicker: 'COLLECTION',
    title: '放入收藏室',
    body: `将放入 ${candidates.length} 件红色物资，总价值 ${money(value)}。<br /><br />放入收藏室的物资无法拿出，确认是否放入？`,
    confirmLabel: '确认放入',
    onConfirm: () => {
      const result = Engine.moveToCollection(app.profile, candidates);
      persist();
      render();
      if (result.unlocked.length) {
        dialog({
          kicker: 'ACHIEVEMENT UNLOCKED',
          title: '解锁成就',
          body: result.unlocked.map((achievement) => `<div class="unlock-row"><i>✦</i><strong>${achievement.name}</strong><span>${achievement.desc}</span></div>`).join(''),
          actions: [{ label: '收下' }],
        });
      } else {
        toast(`已放入收藏室：${result.moved.length} 件。`, 'good');
      }
    },
  });
}

function collectLimited() {
  const candidates = Engine.collectibleLimitedItems(app.profile);
  if (!candidates.length) {
    alertDialog('收藏室', '背包与保险箱中没有可放入的限定藏品，或者收藏室已经拥有了这些藏品。');
    return;
  }
  const value = candidates.reduce((sum, name) => sum + (ITEM_DEFS[name]?.value || 0), 0);
  confirmDialog({
    kicker: 'COLLECTION / LIMITED',
    title: '放入限定藏品',
    body: `将放入 ${candidates.length} 件限定藏品，总价值 ${money(value)}。<br /><br />放入收藏室的物资无法拿出，确认是否放入？`,
    confirmLabel: '确认放入',
    onConfirm: () => {
      const result = Engine.moveToCollection(app.profile, candidates);
      persist();
      render();
      toast(`已放入限定藏品：${result.moved.length} 件。`, 'good');
    },
  });
}

function collectFish() {
  collectTab(Engine.collectibleFishItems(app.profile), '鱼类图鉴', 'COLLECTION / FISH');
}

function collectOut() {
  collectTab(Engine.collectibleOutItems(app.profile), '绝版藏品', 'COLLECTION / OUT OF PRINT');
}

function collectRegion() {
  collectTab(Engine.collectibleRegionItems(app.profile), '地区限定藏品', 'COLLECTION / REGION');
}

function collectTab(candidates, label, kicker) {
  if (!candidates.length) {
    alertDialog('收藏室', `没有可放入的${label}，或者收藏室已经拥有了这些藏品。`);
    return;
  }
  const value = candidates.reduce((sum, name) => sum + (ITEM_DEFS[name]?.value || 0), 0);
  confirmDialog({
    kicker,
    title: `放入${label}`,
    body: `将放入 ${candidates.length} 件${label}，总价值 ${money(value)}。<br /><br />放入收藏室的物资无法拿出，确认是否放入？`,
    confirmLabel: '确认放入',
    onConfirm: () => {
      const result = Engine.moveToCollection(app.profile, candidates);
      persist();
      render();
      toast(`已放入${label}：${result.moved.length} 件。`, 'good');
      announceAchievements(result.unlocked);
    },
  });
}

function announceAchievements(unlocked) {
  if (!unlocked || !unlocked.length) return;
  dialog({
    kicker: 'ACHIEVEMENT UNLOCKED',
    title: '解锁成就',
    body: unlocked.map((achievement) => `<div class="unlock-row"><i>✦</i><strong>${achievement.name}</strong><span>${achievement.desc}</span></div>`).join(''),
    actions: [{ label: '收下' }],
  });
}

function playSlot() {
  const result = Engine.spinSlot(app.profile);
  if (!result.ok) {
    alertDialog('老虎机', result.message || '无法游玩。');
    return;
  }
  app.slotDisplay = result.reels;
  persist();
  render();
  if (app.slotTimer) window.clearInterval(app.slotTimer);
  let ticks = 0;
  app.slotTimer = window.setInterval(() => {
    const reels = [...document.querySelectorAll('.slot-reel img')];
    if (!reels.length) {
      window.clearInterval(app.slotTimer);
      app.slotTimer = null;
      return;
    }
    reels.forEach((img) => {
      img.src = `./assets/laohuji/${1 + Math.floor(Math.random() * R.slot.symbols)}.jpg`;
    });
    ticks += 1;
    if (ticks >= 10) {
      window.clearInterval(app.slotTimer);
      app.slotTimer = null;
      app.slotDisplay = result.reels;
      render();
      const unlockedHtml = (result.unlocked || []).length
        ? `<div class="result-unlocks"><span class="eyebrow">ACHIEVEMENT UNLOCKED</span>${result.unlocked.map((achievement) => `<div class="unlock-row"><i>✦</i><strong>${achievement.name}</strong><span>${achievement.desc}</span></div>`).join('')}</div>`
        : '';
      if (result.win) {
        const prize = result.prize;
        dialog({
          kicker: 'SLOT / JACKPOT',
          title: '恭喜中奖',
          body: `<p>恭喜中奖，奖品已发放仓库！</p><p class="dialog-highlight">${prize ? `获得限定藏品：${prize.name}` : '奖品已发放。'}</p>${unlockedHtml}`,
          actions: [{ label: '收下' }],
        });
      } else {
        toast(`这次是 ${result.reels.join(' · ')}，还差一点。`, 'warn');
        if (unlockedHtml) {
          dialog({ kicker: 'ACHIEVEMENT UNLOCKED', title: '成就解锁', body: unlockedHtml, actions: [{ label: '收下' }] });
        }
      }
    }
  }, 80);
}

function showActivityNotice() {
  const run = app.run;
  const event = run && run.activityEvent;
  if (!event || !event.notice) return;
  event.notice = false;
  persist();
  const pointNames = (event.points || [])
    .map((id) => D.LOCATION_BY_ID[id]?.name)
    .filter(Boolean)
    .join('、');
  let detail = '';
  if (event.type === 'raven') {
    detail = `地图中出现渡鸦路灯：${pointNames}。到达点位后会出现「渡鸦路灯」按钮。`;
  } else if (event.type === 'airdrop') {
    detail = `地图中出现空投：${pointNames}。到达点位后会出现「空投物资」按钮。`;
  } else if (event.type === 'festival') {
    detail = {
      christmas: '实验服有概率额外搜出阿萨拉极品平安果。',
      snake: '旅行袋有概率额外搜出乙巳玄武。',
      horse: '旅行袋有概率额外搜出马上转运或马上起飞。',
    }[event.subtype] || '';
  } else if (event.type === 'figurine') {
    detail = '工具盒和快递箱有概率额外搜出限定手办。';
  } else if (event.type === 'collab') {
    detail = '工具盒和快递箱有概率额外搜出联动藏品。';
  }
  dialog({
    kicker: 'RANDOM EVENT / 本局活动',
    title: Engine.activityEventLabel(event),
    body: `<p>本局的随机活动事件是：<strong>${Engine.activityEventLabel(event)}</strong>。</p>${detail ? `<p>${detail}</p>` : ''}`,
    actions: [{ label: '开始行动' }],
  });
}

function sellAllItems() {  if (!Engine.stashCount(app.profile)) {
    alertDialog('交易行', '背包和保险箱里都没有物资。');
    return;
  }
  confirmDialog({
    kicker: 'MARKET',
    title: '一键卖出',
    body: '是否确认卖出，多余的红色物资可放入收藏室。',
    confirmLabel: '确认卖出',
    onConfirm: () => {
      const result = Engine.sellAll(app.profile);
      persist();
      render();
      const unlocked = result.unlocked || [];
      const unlockHtml = unlocked.length
        ? `<div class="result-unlocks"><span class="eyebrow">ACHIEVEMENT UNLOCKED</span>${unlocked.map((achievement) => `<div class="unlock-row"><i>✦</i><strong>${achievement.name}</strong><span>${achievement.desc}</span></div>`).join('')}</div>`
        : '';
      alertDialog(
        '交易行',
        `已卖出 ${result.count} 件物资，共 ${money(result.total)}。${result.fishTotal ? `<br />鱼类另获得 ${numberFormat.format(result.fishTotal)} 鱼币。` : ''}<br /><br />资产已更新为 ${money(app.profile.cash)}。${unlockHtml}`
      );
    },
  });
}

function bankruptcy() {
  const result = Engine.bankruptcy(app.profile);
  persist();
  render();
  dialog({
    kicker: 'BANKRUPTCY',
    title: '破产专用',
    body: `<p>${esc(result.message)}</p>${result.ok ? `<p class="dialog-highlight">已补足至 ${money(result.granted)}。</p>` : ''}`,
    actions: [{ label: '知道了' }],
  });
}

/* ------------------------------------------------------------------ */
/* 事件委托                                                            */
/* ------------------------------------------------------------------ */

const actions = {
  'new-game': promptNewGame,
  'continue-game': continueGame,
  'to-home': () => go('home', { reset: true }),
  'to-select': () => go('select'),
  'start-fishing': openFishing,
  'fish-shop': openFishShop,
  'fishing-rod': (element) => {
    if (!app.overlay || app.overlay.type !== 'fishing' || app.overlay.phase !== 'rod') return;
    app.overlay.rod = element.dataset.rod;
    renderOverlay();
  },
  'fishing-cast': castFishing,
  'fishing-reel': () => { if (app.overlay?.type === 'fishing' && app.overlay.phase === 'bite') startFishingReel(); },
  'fishing-judge': () => fishingJudge(true),
  'fishing-continue': fishingContinue,
  'fishing-return': () => { clearFishingTimer(); clearFishingAnimation(); app.overlay = null; render(); },
  'fishing-close': () => { clearFishingTimer(); clearFishingAnimation(); app.overlay = null; render(); },
  'fishshop-close': () => { app.overlay = null; render(); },
  'fish-sell': (element) => {
    const result = Engine.sellFishFromBag(app.profile, app.run, element.dataset.name);
    if (!result.ok) return toast(result.message, 'bad');
    persist();
    renderOverlay();
    toast(`卖出 ${result.name}，获得 ${numberFormat.format(result.value)} 鱼币。`, 'good');
    announceAchievements(result.unlocked);
  },
  'buy-rod': (element) => {
    const result = Engine.buyRod(app.profile, element.dataset.rod);
    if (!result.ok) return toast(result.message, 'bad');
    persist();
    renderOverlay();
    toast(`已解锁 ${result.rod.name}。`, 'good');
    announceAchievements(result.unlocked);
  },
  'pick-map': (element) => {
    const mapId = element.dataset.map === 'longbow' ? 'longbow' : 'dam';
    Engine.activateMap(mapId);
    app.selectedMap = mapId;
    const validNames = new Set(Engine.keyPouchCards(app.profile, mapId).map((card) => card.name));
    app.selectedKeys = app.selectedKeys.filter((name) => validNames.has(name));
    render();
  },
  'to-market': () => go('market'),
  'to-exchange': () => go('exchange'),
  'exchange-buy': (element) => {
    const result = Engine.exchangeOutItem(app.profile, element.dataset.name);
    if (!result.ok) return toast(result.message, 'bad');
    persist();
    render();
    if (result.unlocked && result.unlocked.length) {
      announceAchievements(result.unlocked);
      return;
    }
    dialog({
      kicker: 'EXCHANGE',
      title: '兑换成功',
      body: `<p>${esc(result.name)} 已放入仓库。</p>`,
      actions: [{ label: '去仓库', tone: 'btn--primary', onClick: () => go('warehouse') }, { label: '继续兑换' }],
    });
  },
  'to-warehouse': () => {
    app.warehousePage = 0;
    go('warehouse');
  },
  'to-collection': () => go('collection'),
  'to-keypouch': () => go('keypouch'),
  'to-achievements': () => go('achievements'),
  'to-records': () => go('records'),
  'to-updates': () => go('updates'),
  'to-save': () => go('save'),
  'export-save': exportSaveFile,
  'import-save': importSaveFile,
  'copy-save': copySaveData,
  'copy-save-text': () => copySaveText(document.getElementById('save-copy-text')?.value || ''),
  'paste-save': importSaveFromText,
  'deposit-key': (element) => {
    const result = Engine.depositKeyCard(app.profile, element.dataset.name);
    persist();
    render();
    toast(result.message, result.ok ? 'good' : 'bad');
  },
  'sell-key': (element) => {
    const result = Engine.sellStashItem(app.profile, element.dataset.name);
    persist();
    render();
    toast(result.ok ? `已卖出 ${result.name}，获得 ${money(result.value)}。` : result.message, result.ok ? 'good' : 'bad');
  },
  'sell-one': (element) => {
    const result = Engine.sellStashItem(app.profile, element.dataset.name);
    persist();
    render();
    toast(result.ok
      ? (result.fish ? `已卖出 ${result.name}，获得 ${numberFormat.format(result.value)} 鱼币。` : `已卖出 ${result.name}，获得 ${money(result.value)}。`)
      : result.message, result.ok ? 'good' : 'bad');
    if (result.ok) announceAchievements(result.unlocked);
  },
  'warehouse-item': (element) => {
    const name = element.dataset.name;
    const def = ITEM_DEFS[name];
    if (!def) return;
    const isKeyCard = def.category === '房卡';
    const inKeyPouch = isKeyCard && (app.profile.keyPouch || []).some((card) => card.name === name);
    const keyRoom = isKeyCard ? Engine.keyRoomForCard(name, def.map) : null;
    const actions = [];
    if (isKeyCard) {
      actions.push({
        label: inKeyPouch ? '已在钥匙包' : '存入钥匙包',
        tone: 'btn--primary',
        disabled: inKeyPouch,
        onClick: () => {
          const result = Engine.depositKeyCard(app.profile, name);
          if (!result.ok) {
            toast(result.message, 'bad');
            return;
          }
          persist();
          render();
          toast(result.message, 'good');
        },
      });
    }
    actions.push({
      label: '卖出',
      tone: 'btn--primary',
      onClick: () => {
        const result = Engine.sellWarehouseItem(app.profile, name);
        persist();
        render();
        toast(result.ok ? (result.fish ? `已卖出 ${result.name}，获得 ${numberFormat.format(result.value)} 鱼币。` : `已卖出 ${result.name}，获得 ${money(result.value)}。`) : result.message, result.ok ? 'good' : 'bad');
        if (result.ok) announceAchievements(result.unlocked);
      },
    });
    if (!isKeyCard) {
      actions.push({
        label: '放入收藏室',
        tone: 'btn--ghost',
        onClick: () => {
          const result = Engine.warehouseToCollection(app.profile, name);
          persist();
          render();
          toast(result.ok ? `${result.name} 已放入收藏室。` : result.message, result.ok ? 'good' : 'bad');
        },
      });
    }
    actions.push({ label: '取消', tone: 'btn--ghost' });
    dialog({
      kicker: 'WAREHOUSE / 物资',
      title: def.name,
      body: `<p>${def.w}×${def.h} · ${money(def.value)}</p>${isKeyCard ? `<p class="overlay-note">${def.map === 'longbow' ? '长弓溪谷' : '零号大坝'}房卡${keyRoom ? ` · ${keyRoom.location}` : ''}；可存入钥匙包。</p>` : '<p class="overlay-note">卖出会直接增加资产；放入收藏室后不可取出，已有藏品会被拒绝。</p>'}`,
      actions,
    });
  },
  'warehouse-deposit': () => {
    const names = Engine.depositStashToWarehouse(app.profile);
    persist();
    render();
    toast(`已放入仓库 ${names.length} 件物资。`, names.length ? 'good' : 'warn');
  },
  'warehouse-page': (element) => {
    app.warehousePage = Number(element.dataset.page) || 0;
    render();
  },
  'toggle-key': (element) => {
    const name = element.dataset.name;
    const keyMax = app.keyBagExpanded ? R.keyCard.expandedMaxEquip : R.keyCard.maxEquip;
    const valid = Engine.keyPouchCards(app.profile, app.selectedMap).some((card) => card.name === name);
    if (!valid) return;
    const index = app.selectedKeys.indexOf(name);
    if (index >= 0) {
      app.selectedKeys.splice(index, 1);
    } else if (app.selectedKeys.length < keyMax) {
      app.selectedKeys.push(name);
    } else {
      toast(`最多携带 ${keyMax} 张房卡。`, 'bad');
      return;
    }
    render();
  },
  'back': goBack,
  'close-overlay': closeOverlayAction,
  'pick-loadout': (element) => {
    app.selectedLoadout = element.dataset.loadout;
    render();
  },
  'start-run': startRun,
  'buy-turtle': () => {
    if (app.turtleBag) {
      toast('本局已经购买过龟包了。', 'bad');
      return;
    }
    const loadout = R.loadouts[app.selectedLoadout];
    if (app.profile.cash < R.turtleBag.cost + loadout.cost) {
      toast('资产不足以同时购买龟包和当前起装。', 'bad');
      return;
    }
    app.profile.cash -= R.turtleBag.cost;
    app.profile.stats.spentTotal = (Number(app.profile.stats.spentTotal) || 0) + R.turtleBag.cost;
    app.turtleBag = true;
    Engine.refreshMaxAssets(app.profile);
    persist();
    render();
    toast('已购买龟包，本局背包将扩容至 5×8。', 'good');
  },
  'buy-keybag': () => {
    if (app.keyBagExpanded) {
      toast('本局已经扩容过钥匙包了。', 'bad');
      return;
    }
    const loadout = R.loadouts[app.selectedLoadout];
    if (app.profile.cash < R.keyCard.expandCost + loadout.cost) {
      toast('资产不足以同时购买钥匙包扩容和当前起装。', 'bad');
      return;
    }
    app.profile.cash -= R.keyCard.expandCost;
    app.profile.stats.spentTotal = (Number(app.profile.stats.spentTotal) || 0) + R.keyCard.expandCost;
    app.keyBagExpanded = true;
    Engine.refreshMaxAssets(app.profile);
    persist();
    render();
    toast(`已购买钥匙包扩容，本局最多携带 ${R.keyCard.expandedMaxEquip} 张房卡。`, 'good');
  },
  'open-bag': () => openBagOverlay(null),
  'open-map': () => {
    app.overlay = { type: 'map' };
    renderOverlay();
  },
  'abandon': abandonMatch,
  'search': doSearch,
  'ambush': doAmbush,
  'extract': doExtractList,
  'advance': openAdvance,
  'move': (element) => {
    app.overlay = null;
    doMove(element.dataset.id);
  },
  'map-move': (element) => {
    app.overlay = null;
    doMove(element.dataset.id);
  },
  'map-inspect': (element) => {
    const loc = D.LOCATION_BY_ID[element.dataset.id];
    if (!loc) return;
    dialog({
      kicker: 'TACTICAL MAP',
      title: loc.name,
      body: `<p>${esc(loc.note)}</p><p class="overlay-note">区域：${loc.region} · 相邻：${loc.adj.map((id) => D.LOCATION_BY_ID[id].name).join('、')}</p>`,
      actions: [{ label: '知道了' }],
    });
  },
  'task': doTaskAction,
  'gate': doGateAction,
  'boss': doBossAction,
  'keyroom': doKeyRoom,
  'activity-point': (element) => doActivityPoint(element.dataset.type),
  'raven-pick': (element) => ravenPick(element),
  'raven-return': ravenReturn,
  'raven-rotate': ravenRotate,
  'raven-to': (element) => ravenMoveTo(element.dataset.target),
  'raven-gamble': ravenGamble,
  'passage': (element) => doPassage(element.dataset.id),
  'extract-point': (element) => doExtractPoint(element.dataset.id),
  'loot-open': (element) => {
    const run = app.run;
    const overlay = app.overlay;
    if (!run || !overlay || overlay.type !== 'loot') return;
    const locState = Engine.ensureLocation(run, overlay.locId);
    const container = locState.containers.find((entry) => entry.key === element.dataset.key);
    if (!container || container.opened) return;
    if (container.keyRoom) {
      const rat = Engine.rollRatEncounter(run, R.keyRoom.containerRatChance);
      if (rat) {
        startRatFight(rat, {
          intro: '钥匙房里有人先开了枪。',
          returnToLoot: true,
        });
        return;
      }
    }
    const opened = Engine.openContainer(run, locState, container.key);
    if (!opened) return;
    if (opened.taskOnly) {
      toast(`任务容器已开启：${opened.name}`, 'good');
    }
    persist();
    if (opened.items.length > 0 && opened.items.length <= 12) {
      const packed = packSearchItems(opened.items);
      if (packed) {
        openSearch(opened, overlay.locId, packed);
        return;
      }
    }
    renderOverlay();
    if (opened.items.length > 12) {
      toast('物资较多，已直接放入待拾取区。', 'warn');
    }
  },
  'search-reveal': (element) => handleSearchReveal(Number(element.dataset.index)),
  'loot-take': (element) => takeLootItem(element.dataset.target, element.dataset.key, element.dataset.uid),
  'loot-drop': (element) => dropLootItem(element.dataset.key, element.dataset.uid),
  'loot-swap-backpack': (element) => swapEnemyBackpack(element.dataset.key),
  'loot-stage': (element) => stageLootItem(element.dataset.key, element.dataset.uid),
  'loot-bag': () => openBagOverlay('loot', app.overlay && app.overlay.locId),
  'loot-done': finishSearch,
  'open-staging': openStaging,
  'staging-rotate': (element) => {
    const run = app.run;
    if (!run) return;
    const result = Engine.rotateItem(run, 'staging', element.dataset.uid);
    if (!result.ok) {
      toast(result.message, 'bad');
      return;
    }
    persist();
    renderOverlay();
    toast(result.message, result.rotated ? 'good' : 'normal');
  },
  'staging-discard': (element) => {
    const run = app.run;
    if (!run) return;
    const result = Engine.discardInventoryItem(run, 'staging', element.dataset.uid);
    if (!result.ok) {
      toast(result.message, 'bad');
      return;
    }
    persist();
    renderOverlay();
    toast('物资已从待整理区丢弃。', 'good');
  },
  'loot-discard-quality': (element) => {
    const run = app.run;
    const overlay = app.overlay;
    if (!run || !overlay || overlay.type !== 'loot') return;
    const quality = element.dataset.quality === 'gold' ? 'gold' : 'purple';
    const locState = Engine.ensureLocation(run, overlay.locId);
    let count = 0;
    let value = 0;
    for (const container of locState.containers) {
      if (!container.opened) continue;
      const removed = container.items.filter((item) => item.quality === quality);
      if (!removed.length) continue;
      count += removed.length;
      value += removed.reduce((sum, item) => sum + (Number(item.value) || 0), 0);
      container.items = container.items.filter((item) => item.quality !== quality);
    }
    if (locState.outdoor && locState.outdoor.quality === quality) {
      count += 1;
      value += Number(locState.outdoor.value) || 0;
      locState.outdoor = null;
    }
    const extraRemoved = (locState.outdoorExtras || []).filter((item) => item.quality === quality);
    if (extraRemoved.length) {
      count += extraRemoved.length;
      value += extraRemoved.reduce((sum, item) => sum + (Number(item.value) || 0), 0);
      locState.outdoorExtras = (locState.outdoorExtras || []).filter((item) => item.quality !== quality);
    }
    if (!count) {
      toast('待拾取区没有这种品质的物资。', 'bad');
      return;
    }
    persist();
    renderOverlay();
    toast(`已丢弃 ${count} 件${quality === 'gold' ? '金色' : '紫色'}物资，价值 ${money(value)}。`, 'good');
  },
  'staging-move': (element) => {
    const run = app.run;
    if (!run) return;
    const result = Engine.moveInventoryItem(run, 'staging', element.dataset.target, element.dataset.uid);
    if (!result.ok) {
      toast(result.message, 'bad');
      return;
    }
    persist();
    renderOverlay();
    toast(result.message, 'good');
  },
  'loot-take-all': takeAllLoot,
  'dialog': (element) => handleDialogAction(Number(element.dataset.index)),
  'fight-extract': handleFightExtract,
  'fight-continue': handleFightContinue,
  'fight-avoid': handleFightAvoid,
  'fight-leave': handleFightLeave,
  'fight-loot': handleFightLoot,
  'fight-lose-ok': handleFightLoseOk,
  'ambush-roll': handleAmbushRoll,
  'ambush-wait': handleAmbushWait,
  'tail-go': handleTailGo,
  'collect-all': collectAll,
  'collect-limited': collectLimited,
  'collect-fish': collectFish,
  'collect-out': collectOut,
  'collect-region': collectRegion,
  'fish-info': (element) => openFishInfo(element.dataset.name),
  'collection-info': (element) => openCollectionItemInfo(element.dataset.name),
  'collection-tab': (element) => {
    const tab = element.dataset.tab;
    app.collectionTab = ['red', 'limited', 'fish', 'out', 'region'].includes(tab) ? tab : 'red';
    render();
  },
  'sell-all': sellAllItems,
  'slot-spin': playSlot,
  'bankruptcy': bankruptcy,
  'result-hub': () => {
    app.lastResult = null;
    go('hub', { reset: true });
  },
};

function dispatch(action, element) {
  const handler = actions[action];
  if (!handler) return;
  handler(element);
}

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-action]');
  if (trigger) {
    if (trigger.disabled) return;
    event.preventDefault();
    dispatch(trigger.dataset.action, trigger);
    return;
  }
  const dragItem = event.target.closest('[data-drag-source]');
  if (dragItem) handleInventoryItemClick(dragItem);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && app.overlay) {
    const closable =
      app.overlay.closable !== false &&
      (app.overlay.type !== 'fight' || app.overlay.payload?.optional);
    if (closable) closeOverlayAction();
    return;
  }
  if (app.screen !== 'match' || app.overlay) return;
  if (event.key === 'b' || event.key === 'B') {
    openBagOverlay(null);
  }
  if (event.key === 'm' || event.key === 'M') {
    app.overlay = { type: 'map' };
    renderOverlay();
  }
});

function toast(message, tone) {
  if (!toastEl) return;
  const node = document.createElement('div');
  node.className = `toast toast--${tone || 'normal'}`;
  node.textContent = message;
  toastEl.appendChild(node);
  window.setTimeout(() => node.classList.add('is-out'), 2600);
  window.setTimeout(() => node.remove(), 3100);
}

/* ------------------------------------------------------------------ */
/* 启动                                                                */
/* ------------------------------------------------------------------ */

function init() {
  const saved = Engine.loadSave();
  if (saved) {
    app.profile = saved.profile;
    app.saveExists = true;
    if (saved.run) {
      Engine.activateMap(saved.run.mapId || 'dam');
      app.selectedMap = saved.run.mapId || 'dam';
    }
    if (saved.run && saved.run.over) {
      // 上次在战斗中失败、结算页还没来得及保存就关了页面：补一次结算。
      app.lastResult = Engine.settleRun(app.profile, saved.run);
      app.run = null;
      app.screen = 'result';
      Engine.writeSave(app.profile, null);
    } else if (saved.run) {
      Engine.activateMap(saved.run.mapId || 'dam');
      app.selectedMap = saved.run.mapId || 'dam';
      app.run = saved.run;
      Engine.addLog(app.run, '已恢复上一局行动。', 'dim');
    }
  } else {
    app.profile = Engine.defaultProfile();
  }
  render();
}

init();
