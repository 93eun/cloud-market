const $ = (id) => document.getElementById(id);
const directoryScope = document.body.dataset.directory || '';
const seafoodCategory = '海鮮';
const isAquaticVendor = farm => farm.categories.includes(seafoodCategory);

const meatCategory = '肉品';
const isMeatVendor = farm => farm.categories.includes(meatCategory);
const isFarmVendor = farm => !isAquaticVendor(farm) && (!isMeatVendor(farm) ||
  farm.categories.some(category => ![meatCategory, '懶人料理包'].includes(category)));

function directoryResultsUrl(page, params) {
  const target = new URL(page, location.href);
  target.search = params.toString();
  target.searchParams.delete('category');
  return target;
}

const terms = '春分 清明 穀雨 立夏 小滿 芒種 夏至 小暑 大暑 立秋 處暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒 立春 雨水 驚蟄'.split(' ');

const produce = {
  cabbage: ['高麗菜', '蔬菜', 'LA1', '高麗菜', '適合清炒或煮湯。'],
  tomato: ['小番茄', '水果', '72', '小番茄', '適合鮮食，也可以做成沙拉。'],
  strawberry: ['草莓', '水果', '45', '草莓', '冬春常見，購買前可先確認採收與配送日。'],
  guava: ['芭樂', '水果', 'P1', '芭樂', '台灣全年可見，想吃脆口可找珍珠芭樂。'],
  ponkan: ['椪柑', '水果', 'C1', '椪柑', '秋冬常見，果皮帶綠也可能已成熟。'],
  orange: ['柳丁', '水果', 'E1', '柳丁', '秋末至冬季常見，可鮮食或榨汁。'],
  pineapple: ['鳳梨', '水果', 'B2', '鳳梨', '春夏可留意金鑽鳳梨。'],
  cucumber: ['小黃瓜', '蔬菜', 'FD1', '小黃瓜', '適合涼拌，挑選時可留意果身是否緊實。'],
  luffa: ['絲瓜', '蔬菜', 'FF1', '絲瓜', '暖季常見，適合清炒或煮湯。'],
  sweetpotato: ['地瓜', '蔬菜', 'SO1', '地瓜', '想簡單煮晚餐，可以蒸熟當主食。'],
  pumpkin: ['南瓜', '蔬菜', 'FT2', '南瓜', '適合蒸煮，切開後可分裝料理。'],
  watermelon: ['西瓜', '水果', 'T5', '西瓜', '夏季水果，購買前可確認品種與大小。'],
  pomelo: ['文旦', '水果', 'H1', '文旦', '初秋可留意文旦，依產地確認採收時間。'],
  mango: ['芒果', '水果', 'R3', '芒果', '夏季可留意愛文等品種，各產地到貨時間不同。'],
};
const monthly = [
  ['cabbage','strawberry','orange'], ['cabbage','strawberry','tomato'],
  ['cabbage','strawberry','pineapple'], ['cucumber','pineapple','guava'],
  ['cucumber','pineapple','watermelon'], ['luffa','watermelon','mango'],
  ['luffa','watermelon','mango'], ['luffa','mango','guava'],
  ['pumpkin','pomelo','guava'], ['pumpkin','guava','orange'],
  ['cabbage','sweetpotato','orange','ponkan'], ['cabbage','tomato','orange'],
];

function solarTerm(date) {
  const days = date.getTime() / 86400000 - 10957.5;
  const anomaly = (357.529 + 0.98560028 * days) * Math.PI / 180;
  const longitude = 280.459 + 0.98564736 * days + 1.915 * Math.sin(anomaly) + 0.020 * Math.sin(2 * anomaly);
  return terms[Math.floor(((longitude % 360 + 360) % 360) / 15)];
}

const now = new Date();
const month = Number(new Intl.DateTimeFormat('en', {timeZone:'Asia/Taipei',month:'numeric'}).format(now));
if ($('term')) $('term').textContent = solarTerm(now);
const taipeiDay = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit',
}).format(now);
const selected = monthly[month - 1].map((key) => produce[key]);
const number = new Intl.NumberFormat('zh-TW', {maximumFractionDigits:1});
const pageSize = 9;
const browseGroups = new Map([
  ['珍珠芭樂', '芭樂'],
  ['履歷生菜', '生菜'],
  ['歐式生菜', '生菜'],
  ['生菜萵苣', '生菜'],
  ['高山櫛瓜', '櫛瓜'],
  ['高山有機櫛瓜', '櫛瓜'],
  ['韓國櫛瓜', '櫛瓜'],
  ['溫室小黃瓜', '小黃瓜'],
  ['溫室葡萄', '葡萄'],
  ['麻豆文旦', '文旦'],
]);
const categoryColors = new Map([
  ['水果', 'orange'], ['蔬菜', 'green'], ['海鮮', 'red'], ['肉品', 'rose'],
  ['食用花卉/天然調味', 'pink'], ['懶人料理包', 'blue'], ['蛋奶類', 'neutral'],
  ['米麵雜糧', 'gray'], ['天然清潔用品', 'brown'], ['官方平台', 'yellow'],
]);
const channels = new Map([
  ['官方line', {name: 'LINE 訂購', tone: 'line', action: '前往 LINE 詢購'}],
  ['LINE社群', {name: 'LINE 社群', tone: 'line-community', action: '前往 LINE 社群'}],
  ['私訊訂購', {name: '私訊訂購', tone: 'message', action: '私訊店家'}],
  ['官方網站', {name: '官方網站', tone: 'website', action: '前往店家網站'}],
  ['FB社團', {name: 'Facebook 社團', tone: 'facebook', action: '前往 Facebook 社團'}],
  ['賣貨便', {name: '賣貨便', tone: 'seven', action: '到賣貨便選購'}],
  ['google表單', {name: 'Google 表單', tone: 'form', action: '開啟訂購表單'}],
  ['全家', {name: '全家賣場', tone: 'family', action: '前往全家賣場'}],
  ['蝦皮', {name: '蝦皮賣場', tone: 'shopee', action: '前往蝦皮賣場'}],
  ['momo', {name: 'momo 賣場', tone: 'momo', action: '前往 momo 賣場'}],
]);
const otherChannel = {name: '其他購買方式', tone: 'other'};
const byStroke = new Intl.Collator('zh-Hant-TW', {collation: 'stroke'});
let visibleCount = pageSize;
let farms = [];
let directoryReady = false;

function element(tag, value, className) {
  const item = document.createElement(tag);
  item.textContent = value;
  if (className) item.className = className;
  return item;
}

function sentenceLines(value) {
  return value.replace(/。([」』”’）》】]*)[ \t]*(?=[^\s」』”’）》】])/g, '。$1\n');
}

function safeLink(label, value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol)) return null;
    const link = element('a', label);
    link.href = url.href;
    return link;
  } catch {
    return null;
  }
}

const aliases = [
  [/番石榴|拔仔|芭辣/g, '芭樂'],
  [/蕃茄|西紅柿/g, '番茄'],
  [/番薯|甘藷|甘薯|紅薯/g, '地瓜'],
  [/包心菜|捲心菜|^甘藍$/g, '高麗菜'],
  [/柳橙|甜橙/g, '柳丁'],
  [/紅龍果/g, '火龍果'],
  [/筊白筍|茭白筍?/g, '茭白筍'],
  [/文旦柚/g, '文旦'],
  [/芭乐/g, '芭樂'],
];

function searchKey(value) {
  const normalized = value.normalize('NFKC').toLocaleLowerCase('zh-TW').replace(/[\s\p{P}]+/gu, '');
  return aliases.reduce((key, [pattern, replacement]) => key.replace(pattern, replacement), normalized);
}

function countyKey(value) {
  return searchKey(value || '').replace(/台/g, '臺');
}

function countyMatches(farm, query) {
  const key = countyKey(query);
  return Boolean(key && farm.countyKey &&
    (farm.countyKey === key || farm.countyKey.replace(/[縣市]$/, '') === key));
}

function productButton(name) {
  const button = element('button', name);
  button.type = 'button';
  button.dataset.product = name;
  return button;
}

function itemsForQuery(farm, query) {
  return farm.items.filter(({key}) => query && key.includes(query) &&
    !(query === '西瓜' && key.includes('西瓜李')));
}

function showSeasonalPicks() {
  const home = $('home-picks');
  const lists = {'蔬菜': $('vegetable-picks'), '水果': $('fruit-picks')};
  if (!home && !$('picks')) return;
  for (const [name, category, , query, note] of selected) {
    const key = searchKey(query);
    const shopCount = farms.filter((farm) => itemsForQuery(farm, key).length).length;
    if (home) {
      if (!shopCount) continue;
      const link = element('a', '');
      link.href = 'farms.html?q=' + encodeURIComponent(query) + '&from=home-picks';
      link.append(element('strong', name), element('span', shopCount + ' 家', 'meta'));
      home.append(link);
      continue;
    }
    const card = element('li', '', 'card pick');
    card.append(element('h4', name), element('p', sentenceLines(note), 'sentence-lines'));
    if (shopCount) {
      const link = element('a', '找' + name + '店家', 'pick-link');
      link.href = 'farms.html?q=' + encodeURIComponent(query) + '&from=season';
      card.append(link);
    } else {
      card.append(element('p', '名錄暫無販售店家', 'meta'));
    }
    lists[category].append(card);
  }
}

const reportSections = [
  {key: 'vegetables', label: '蔬菜', period: 'vegetable-period', content: 'vegetable-weekly-content', origin: 'vegetable-weekly', anchor: 'vegetable-weekly'},
  {key: 'fruits', label: '水果', period: 'fruit-period', content: 'fruit-weekly-content', origin: 'fruit-weekly', anchor: 'weekly'},
];
const reportGroups = [
  ['priority', '優先看'],
  ['steady', '價格較穩'],
  ['compare', '先比價'],
];

function reportPeriod(report) {
  const shortDate = (date) => date.slice(5).split('-').map(Number).join('/');
  return shortDate(report.start) + '–' + shortDate(report.end);
}

function renderWeeklyReport(section, report) {
  const period = reportPeriod(report);
  const homeLabel = $('home-' + section.period);
  if (homeLabel) {
    homeLabel.textContent = section.label + '週報 ' + period + (taipeiDay > report.end ? '（已過期）' : '');
  }
  const content = $(section.content);
  if (!content) return;
  $(section.period).textContent = period;
  const expired = taipeiDay > report.end;
  const status = expired ? '本期週報已過期。點有底色的品項找店家。' : '市場預測。點有底色的品項找店家。';
  const rows = element('dl', '', 'weekly-rows');
  for (const [key, label] of reportGroups) {
    const group = report.groups[key];
    const row = element('div', '');
    const choices = element('dd', '');
    group.items.forEach((item, index) => {
      if (index) choices.append(document.createTextNode('、'));
      if (item.farmQuery) {
        const link = element('a', item.name, 'produce-link');
        link.href = 'farms.html?' + new URLSearchParams({q: item.farmQuery, from: section.origin});
        choices.append(link);
      } else {
        choices.append(element('span', item.name));
      }
      if (item.note) choices.append(element('span', '（' + item.note + '）', 'meta'));
    });
    if (group.note) choices.append(element('span', '（' + group.note + '）', 'meta'));
    row.append(element('dt', label), choices);
    rows.append(row);
  }
  const source = element('p', '來源 ', 'meta');
  const attribution = safeLink('Threads ' + report.source.account + '〈' + report.source.title + '〉', report.source.url);
  if (attribution) source.append(attribution);
  content.replaceChildren(element('p', sentenceLines(status), 'meta sentence-lines'), rows, source);
  if (report.fullText) {
    const full = element('details', '', 'full-weekly');
    full.append(
      element('summary', '展開完整' + section.label + '週報'),
      element('div', sentenceLines(report.fullText), 'weekly-original')
    );
    content.append(full);
  }
}

function showPriceCards(reports) {
  const cards = [];
  for (const section of reportSections) {
    const report = reports[section.key];
    const wrapper = element('section', '', 'price-section');
    const suffix = taipeiDay > report.end ? '（週報已過期）' : '';
    wrapper.append(element('h2', section.label + ' ' + reportPeriod(report) + suffix));
    const grid = element('div', '', 'grid');
    const foods = new Map();
    for (const [key, label] of reportGroups.slice(0, 2)) {
      for (const item of report.groups[key].items) {
        if (!foods.has(item.name)) foods.set(item.name, {item, label});
      }
    }
    for (const {item, label} of foods.values()) {
      const card = element('article', '', 'card');
      const quote = element('div', '讀取行情中', 'price-quotes');
      card.append(element('span', label, 'tag'), element('h3', item.name), quote);
      cards.push({item, quote});
      grid.append(card);
    }
    wrapper.append(grid);
    $('quotes').append(wrapper);
  }
  return cards;
}

let guideReports = null;

function prepareGuideCounties() {
  const select = $('guide-county');
  if (!select) return;
  const options = new Map(farms.filter(farm => farm.countyKey && acceptsOnlineOrders(farm))
    .map(farm => [farm.countyKey, farm['產地縣市'].trim().replace(/台/g, '臺')]));
  select.append(...[...options].sort(([, a], [, b]) => byStroke.compare(a, b))
    .map(([key, label]) => new Option(label, key)));
  $('guide-county-wrap').hidden = !options.size;
  select.addEventListener('change', paintShoppingGuide);
}

function paintShoppingGuide() {
  const container = $('guide-cards');
  if (!container || !guideReports) return;
  const status = $('guide-week');
  const credit = $('guide-source');
  credit.hidden = true;
  credit.replaceChildren();
  const active = reportSections.flatMap(section => {
    const report = guideReports[section.key];
    return report?.start <= taipeiDay && taipeiDay <= report.end ? [{section, report}] : [];
  });
  if (!active.length) {
    $('guide-county-wrap').hidden = true;
    status.textContent = '目前沒有有效的本週清單。可看完整週報的日期，或到批發行情查最近交易。';
    container.replaceChildren();
    return;
  }
  $('guide-county-wrap').hidden = $('guide-county').options.length < 2;
  status.textContent = active.map(({section, report}) => section.label + '週報 ' + reportPeriod(report)).join('、') +
    (active.length === 1 ? '。本期僅列有適用週報的類型。' : '。');
  const sources = [...new Map(active.map(({report}) => [report.source?.url, report.source])).values()].filter(Boolean);
  for (const source of sources) {
    const link = safeLink(source.account + '〈' + source.title + '〉', source.url);
    if (!link) continue;
    credit.append(document.createTextNode(credit.hidden ? '行情摘要參考：' : '、'), link);
    credit.hidden = false;
  }
  const county = $('guide-county').value;
  const origin = location.pathname.endsWith('/season.html') ? 'guide-season' : 'guide-home';
  const buildCard = (item, section, compare) => {
    const card = element('article', '', 'guide-card');
    const q = item.farmQuery || item.name;
    card.append(element('h4', item.name, 'guide-food'));
    card.append(element('p', section.label + (item.note ? '｜' + item.note : ''), 'guide-note'));
    if (item.guideTip) card.append(element('p', item.guideTip, 'guide-tip'));

    const actions = element('div', '', 'guide-card-actions');
    const prices = element('a', '查行情', 'guide-action guide-outline');
    prices.href = 'prices.html?' + new URLSearchParams({q, from: origin}) + '#regional-prices';
    prices.setAttribute('aria-label', '查' + item.name + '批發價');
    actions.append(prices);
    if (!compare && directoryReady) {
      const key = searchKey(q);
      const vendors = farms.filter(farm => (!county || farm.countyKey === county) &&
        itemsForQuery(farm, key).length && acceptsOnlineOrders(farm));
      if (vendors.length) {
        const shops = element('a', '看收錄店家（' + vendors.length + '）', 'guide-shop-link');
        shops.setAttribute('aria-label', '看' + item.name + '收錄的線上店家（' + vendors.length + ' 家）');
        shops.href = 'farms.html?' + new URLSearchParams({q, ...(county ? {county} : {}), online: '1', from: origin});
        actions.append(shops);
      } else {
        card.append(element('p', county ? '此產地暫無線上店家' : '名錄暫無線上店家', 'guide-vendors'));
      }
    }
    card.append(actions);
    return card;
  };

  const rowsFor = (key, limit, backup = '') => {
    const list = [];
    for (const group of [key, backup].filter(Boolean)) for (const {section, report} of active) {
      for (const item of report.groups?.[group]?.items || []) {
        if (item?.name && !list.some(row => row.item.name === item.name)) list.push({item, section});
      }
    }
    return list.slice(0, limit);
  };
  const nodes = [];
  for (const [label, group, count, backup] of [
    ['本週可留意', 'priority', 3, 'steady'],
    ['價格先比較', 'compare', 2, ''],
  ]) {
    const rows = rowsFor(group, count, backup);
    if (!rows.length) continue;
    const isWait = group === 'compare';
    const heading = element('h3', label, 'guide-group-title' + (isWait ? ' guide-wait-title' : ''));
    const cards = element('div', '', 'guide-cards' + (isWait ? ' guide-wait' : ''));
    for (const {item, section} of rows) cards.append(buildCard(item, section, isWait));
    nodes.push(heading, cards);
  }
  if (!nodes.length) status.textContent = '本期週報暫無採買清單。';
  container.replaceChildren(...nodes);
}

async function loadWeeklyReports() {
  try {
    const response = await fetch('weekly-reports.json', {cache: 'no-cache'});
    if (!response.ok) throw new Error('週報讀取失敗');
    const reports = await response.json();
    for (const section of reportSections) renderWeeklyReport(section, reports[section.key]);
    guideReports = reports;
    paintShoppingGuide();
    if ($('quotes')) loadPrices(showPriceCards(reports));
  } catch {
    if ($('guide-week')) $('guide-week').textContent = '暫時無法載入本週清單，可先查批發行情。';
    if ($('quote-status')) $('quote-status').textContent = '暫時無法載入週報推薦品項。';
    for (const {content} of reportSections) {
      if ($(content)) $(content).textContent = '暫時無法載入週報。';
    }
  }
}

function browseLabels(items) {
  const labels = new Map();
  for (const {name, key} of items) {
    const group = browseGroups.get(key) || key;
    if (!labels.has(group)) labels.set(group, name);
    if (group !== key || labels.get(group) !== name) labels.set(group, group);
  }
  return [...labels.values()].sort((a, b) => a.localeCompare(b, 'zh-TW'));
}

function acceptsOnlineOrders(farm) {
  return Boolean(channels.has(farm['購買管道']) && safeLink('線上詢購', farm['傳送門']));
}

function renderSuggestions(query, category, county, onlineOnly) {
  const suggestions = $('product-suggestions');
  if (!suggestions) return;
  const products = browseLabels(farms
    .filter((farm) => (!category || farm.categories.includes(category)) && (!county || farm.countyKey === county) && (!onlineOnly || acceptsOnlineOrders(farm)))
    .flatMap((farm) => query ? itemsForQuery(farm, query) : farm.items));
  const common = directoryScope === 'aquatic' ? ['白蝦', '虱目魚', '鱸魚', '牡蠣', '蛤蜊'] :
    directoryScope === 'meat' ? ['雞肉', '豬肉', '鵝肉', '牛肉'] : ['高麗菜', '小黃瓜', '地瓜', '芭樂', '柳丁', '草莓'];
  const matches = query ? products.filter((name) => searchKey(name) !== query) : common.filter((name) => products.includes(name));
  const shown = (query || !category ? matches : [...new Set([...matches, ...products])]).slice(0, 6);
  $('suggestion-label').textContent = query ? '相符品項' : category ? '此類別的品項' : '常見品項';
  $('suggestion-list').replaceChildren(...shown.map(productButton));
  suggestions.hidden = shown.length === 0;
}

const favoritesStorageKey = 'cloud-market:favorites:v1';
function readFavorites() {
  try {
    const entries = JSON.parse(localStorage.getItem(favoritesStorageKey) || '[]');
    return new Set(Array.isArray(entries) ? entries.filter(id => typeof id === 'string') : []);
  } catch { return new Set(); }
}
let favoriteFarms = readFavorites();
function updateFavoritesCount() {
  const count = $('favorite-count');
  if (count && directoryReady) count.textContent = '（' + farms.filter(farm => favoriteFarms.has(farm.favoriteId)).length + '）';
}
function renderFavoriteState(button, selected) {
  button.setAttribute('aria-pressed', String(selected));
  button.firstElementChild.textContent = selected ? '★' : '☆';
  button.lastElementChild.textContent = selected ? '已收藏' : '收藏';
}
function favoriteButton(farm) {
  const button = element('button', '', 'farm-favorite');
  button.type = 'button';
  button.setAttribute('aria-label', '收藏 ' + farm['品牌名稱']);
  const star = element('span', '', 'farm-favorite-icon');
  star.setAttribute('aria-hidden', 'true');
  button.append(star, element('span', ''));
  renderFavoriteState(button, favoriteFarms.has(farm.favoriteId));
  button.addEventListener('click', () => {
    const selected = !favoriteFarms.has(farm.favoriteId);
    if (selected) favoriteFarms.add(farm.favoriteId);
    else favoriteFarms.delete(farm.favoriteId);
    try { localStorage.setItem(favoritesStorageKey, JSON.stringify([...favoriteFarms])); }
    catch {
      let warning = $('favorites-storage-warning');
      if (!warning) {
        warning = element('p', '', 'meta favorites-warning');
        warning.id = 'favorites-storage-warning';
        warning.setAttribute('role', 'status');
        ($('favorite-farms')?.closest('.favorite-filters') || $('search-results'))?.prepend(warning);
      }
      warning.textContent = '這個瀏覽器未允許儲存，收藏只會保留到這次頁面關閉。';
    }
    if ($('favorite-farms')?.checked && !selected) {
      resetResults();
      $('favorite-farms').focus();
    } else {
      renderFavoriteState(button, selected);
      updateFavoritesCount();
    }
  });
  return button;
}

function renderFarms() {
  const query = searchKey($('search').value);
  const select = $('category');
  const category = select?.value;
  const county = $('county')?.value;
  const activeSearch = Boolean(query || county);
  if (select) select.className = category ? 'tone-' + (categoryColors.get(category) || 'neutral') : '';
  const homeResults = $('search-results');
  if (homeResults) {
    homeResults.hidden = !activeSearch;
    $('shop-ideas').hidden = activeSearch;
  }
  if (!directoryReady || (homeResults && !activeSearch)) return;
  const onlineOnly = Boolean(homeResults || $('online')?.checked);
  if ($('all-farm-results')) {
    const params = new URLSearchParams();
    if ($('search').value.trim()) params.set('q', $('search').value.trim());
    if (county) params.set('county', county);
    $('all-farm-results').href = 'farms.html?' + params;
  }
  for (const [id, page] of [['aquatic-results', 'aquatic.html'], ['meat-results', 'meat.html']]) {
    const link = $(id);
    if (!link) continue;
    const params = new URLSearchParams();
    if ($('search').value.trim()) params.set('q', $('search').value.trim());
    if (county) params.set('county', county);
    if (onlineOnly) params.set('online', '1');
    link.href = directoryResultsUrl(page, params).href;
  }
  const favoritesOnly = Boolean($('favorite-farms')?.checked);
  updateFavoritesCount();
  if (favoritesOnly) $('product-suggestions').hidden = true;
  else renderSuggestions(query, category, county, onlineOnly);
  const results = farms.flatMap((farm) => {
    if (farm['僅官方區'] && category !== '官方平台') return [];
    if ((category && !farm.categories.includes(category)) || (county && farm.countyKey !== county) ||
        (onlineOnly && !acceptsOnlineOrders(farm)) || (favoritesOnly && !favoriteFarms.has(farm.favoriteId))) return [];
    const items = itemsForQuery(farm, query);
    const brandMatch = farm.brandKey.includes(query);
    const categoryMatch = farm.categories.some((value) => searchKey(value) === query);
    if (query && !items.length && !brandMatch && !categoryMatch && !farm.originKey.includes(query) && !countyMatches(farm, query)) return [];
    const rank = items.some(({key}) => key === query) || farm.brandKey === query ? 0 : items.length ? 1 : 2;
    return [{farm, items, rank}];
  });
  if (query) results.sort((a, b) => a.rank - b.rank);
  $('count').textContent = favoritesOnly ?
    (results.length ? '找到 ' + results.length + ' 家已收藏店家' :
      ($('favorite-count')?.textContent === '（0）' ? '還沒有收藏。點店家卡片右上角的星號就能收藏。' : '這些條件下沒有收藏的店家，可清除其他篩選條件再找。')) :
    results.length ? '找到 ' + results.length + ' 家店家' :
    sentenceLines(onlineOnly ? '目前找不到符合條件且有線上詢購管道的店家。' : '名錄目前沒有符合的店家。可換個關鍵字或生產地，也可以清除篩選重找。');
  $('no-results').hidden = favoritesOnly || Boolean(results.length);
  const listing = $('farms');
  const channelLinks = $('channel-links');
  const grouped = Boolean(category && channelLinks);
  $('more').hidden = grouped || results.length <= visibleCount;
  if (channelLinks) {
    channelLinks.hidden = !grouped || !results.length;
    channelLinks.replaceChildren();
  }
  if (!grouped) {
    listing.replaceChildren(...results.slice(0, visibleCount).map(farmCard));
    return;
  }

  const groups = new Map();
  for (const result of results) {
    const {channel} = farmPurchaseLinks(result.farm);
    if (!groups.has(channel)) groups.set(channel, []);
    groups.get(channel).push(result);
  }
  const sections = [];
  const sortedGroups = [...groups].sort(([a], [b]) => byStroke.compare(a.name, b.name));
  for (const [channel, entries] of sortedGroups) {
    entries.sort((a, b) => byStroke.compare(a.farm['品牌名稱'], b.farm['品牌名稱']));
    const id = 'purchase-group-' + (sections.length + 1);
    const jump = element('a', channel.name, 'channel-label');
    jump.dataset.channel = channel.tone;
    jump.href = '#' + id;
    channelLinks.append(jump);
    const section = element('section', '', 'purchase-group');
    section.setAttribute('aria-labelledby', id);
    const heading = element('h2', channel.name, 'channel-label');
    heading.dataset.channel = channel.tone;
    heading.id = id;
    const cards = element('div', '', 'grid farm-grid');
    cards.append(...entries.map(farmCard));
    section.append(heading, cards);
    sections.push(section);
  }
  listing.replaceChildren(...sections);
}

function farmSocialLinks(farm) {
  const profiles = new Map();
  for (const value of [farm['@帳號'], farm['傳送門']]) {
    const link = safeLink('', value);
    if (!link) continue;
    const url = new URL(link.href);
    if (url.protocol !== 'https:' || url.port || url.username || url.password) continue;
    const host = url.hostname.replace(/^www\./, '');
    const path = url.pathname.replace(/\/$/, '');
    let platform;
    if (/^threads\.(com|net)$/.test(host) && /^\/@[\w.]+$/.test(path)) platform = 'Threads';
    else if (host === 'instagram.com' && /^\/[\w.]+$/.test(path) &&
             !/^\/(accounts|explore|reels?|stories|direct|p|share|about|developer)$/i.test(path)) platform = 'IG';
    else if ((host === 'facebook.com' || host === 'm.facebook.com') &&
             value === farm['@帳號']) platform = 'Facebook';
    if (!platform) continue;
    const key = platform + ':' + path.toLowerCase() + (platform === 'Facebook' ? url.search : '');
    if (profiles.has(key)) continue;
    link.className = 'farm-social-link';
    link.textContent = platform;
    link.setAttribute('aria-label', farm['品牌名稱'] + ' 的 ' + platform + ' 社群頁');
    profiles.set(key, {platform, link});
  }
  const links = [...profiles.values()];
  const threadsOrIG = links.filter(({platform}) => platform !== 'Facebook');
  return (threadsOrIG.length ? threadsOrIG : links).map(({link}) => link);
}

function farmPurchaseLinks(farm) {
  const channel = channels.get(farm['購買管道']) || otherChannel;
  const purchase = safeLink(channel.action || '前往購買管道', farm['傳送門']);
  return {purchase, channel: purchase ? channel : otherChannel};
}

function farmCard({farm, items}) {
  const card = element('article', '', 'card farm-card');
  const title = element('div', '', 'farm-card-title');
  const identity = element('div', '', 'farm-card-identity');
  const socials = farmSocialLinks(farm);
  identity.append(element('h3', farm['品牌名稱']),
    ...(socials.length ? socials : [element('span', '未附社群', 'farm-social-empty')]));
  title.append(identity, favoriteButton(farm));
  card.append(
    title,
    element('p', '生產地：' + ([farm['產地縣市'], farm['生產地細節']].filter(Boolean).join('・') || '未提供'), 'farm-origin')
  );
  if (farm.categories.length) {
    const categories = element('div', '', 'farm-categories');
    for (const category of farm.categories) {
      categories.append(element('span', category, 'tag tone-' + (categoryColors.get(category) || 'neutral')));
    }
    card.append(categories);
  }
  if (items.length) {
    card.append(element('p', items.map(({name}) => name).join('、'), 'matched-products'));
  }
  const otherItems = farm.items.filter((item) => !items.includes(item));
  if (otherItems.length) {
    card.append(element('p', (items.length ? '也販售 ' : '') + otherItems.map(({name}) => name).join('、')));
  }
  if (farm['備註']) card.append(element('p', sentenceLines(farm['備註']), 'meta sentence-lines'));
  const links = element('div', '', 'links');
  const purchaseClass = 'purchase farm-purchase';
  const {purchase, channel} = farmPurchaseLinks(farm);
  if (purchase) {
    purchase.className = purchaseClass;
    purchase.dataset.channel = channel.tone;
    links.append(purchase);
  }
  if (links.childNodes.length) card.append(links);
  return card;
}

function resetResults() {
  visibleCount = pageSize;
  renderFarms();
}

async function loadFarms() {
  try {
    const response = await fetch('farms.json');
    if (!response.ok) throw new Error('名錄讀取失敗');
    const allVendors = (await response.json()).map((farm) => {
      const items = new Map();
      for (const name of (farm['販售品項'] || '').split(/[｜|、]/).map((name) => name.trim()).filter(Boolean)) {
        const key = searchKey(name);
        if (!items.has(key)) items.set(key, {name, key});
      }
      return {
        ...farm,
        categories: JSON.parse(farm['販售類別'] || '[]'),
        brandKey: searchKey(farm['品牌名稱']),
        favoriteId: (farm['店家編號'] || farm['品牌名稱']).normalize('NFKC').trim(),
        originKey: searchKey(farm['生產地細節'] || ''),
        countyKey: countyKey(farm['產地縣市']),
        items: [...items.values()],
      };
    });
    if (directoryScope === 'farms') {
      const params = new URLSearchParams(location.search);
      const brandQuery = searchKey(params.get('q') || '');
      const category = params.get('category');
      const branded = brandQuery ? allVendors.filter(farm => farm.brandKey.includes(brandQuery)) : [];
      const moved = branded.length && !branded.some(isFarmVendor);
      const page = category === seafoodCategory || (moved && branded.every(isAquaticVendor)) ? 'aquatic.html' :
        category === meatCategory || (moved && branded.every(isMeatVendor)) ? 'meat.html' : '';
      if (page) {
        const target = directoryResultsUrl(page, params);
        target.hash = location.hash;
        location.replace(target.href);
        return;
      }
    }
    farms = directoryScope === 'aquatic' ? allVendors.filter(isAquaticVendor) :
      directoryScope === 'meat' ? allVendors.filter(isMeatVendor) :
      directoryScope === 'farms' ? allVendors.filter(isFarmVendor) : allVendors;
    const select = $('category');
    if (select) {
      const categories = [...new Set(farms.flatMap((farm) => farm.categories))];
      for (const category of categories.sort((a, b) => a.localeCompare(b, 'zh-TW'))) {
        select.append(new Option(category, category));
      }
      const requested = new URLSearchParams(location.search).get('category');
      if (categories.includes(requested)) select.value = requested;
    }
    const countySelect = $('county');
    if (countySelect) {
      const counties = new Map(farms.filter((farm) => farm.countyKey)
        .map((farm) => [farm.countyKey, farm['產地縣市'].trim().replace(/台/g, '臺')]));
      const sorted = [...counties].sort(([, a], [, b]) => byStroke.compare(a, b));
      countySelect.append(...sorted.map(([key, label]) => new Option(label, key)));
      const requested = new URLSearchParams(location.search).get('county');
      const match = sorted.find(([key]) => key === countyKey(requested)) ||
        sorted.find(([key]) => countyMatches({countyKey: key}, requested));
      if (match) countySelect.value = match[0];
    }
    const list = $('product-list');
    if (list) {
      const labels = browseLabels(farms.flatMap((farm) => farm.items));
      list.append(...labels.map(productButton));
    }
    directoryReady = true;
    prepareGuideCounties();
    paintShoppingGuide();
    if ($('filters')) renderFarms();
    showSeasonalPicks();
  } catch {
    if ($('count')) $('count').textContent = '暫時無法讀取名錄，請稍後重新整理。';
    if ($('picks')) $('picks').textContent = '暫時無法查詢當季品項的販售店家。';
  }
}

async function loadMarketSnapshot() {
  const response = await fetch('tapmc-quotes.json', {cache: 'no-cache'});
  if (!response.ok) throw new Error('行情讀取失敗');
  const snapshot = await response.json();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(snapshot.tradeDate) || snapshot.tradeDate > taipeiDay ||
      !Array.isArray(snapshot.records) || !snapshot.records.length) {
    throw new Error('無交易資料');
  }
  const records = snapshot.records.filter((record) => record.originCategory === 'domestic' &&
    !/進口|外國|國外/.test(record.name));
  return {...snapshot, records};
}

async function showNorthCheapest() {
  const status = $('cheapest-status');
  try {
    const {tradeDate, records} = await loadMarketSnapshot();
    const current = tradeDate === taipeiDay;
    $('cheapest-title').textContent = current ? '北農｜今日國產蔬果最低批發價' : '北農｜最近交易日國產蔬果最低批發價';
    const date = tradeDate.replaceAll('-', '/');
    const gap = (Date.parse(taipeiDay) - Date.parse(tradeDate)) / 86400000;
    status.textContent = sentenceLines('北農第二市場｜交易日 ' + date + '。' +
      (gap > 3 ? '目前顯示上次成功取得的行情，最新價格請查北農。' : '') +
      '國產蔬菜與水果各列 3 項，依每公斤交易均價由低到高排列，同價時成交量多者優先。此為批發價，非零售價。');
    const sections = [];
    for (const [category, tone] of [['蔬菜', 'green'], ['水果', 'orange']]) {
      const rows = records.filter((record) => record.category === category && record.unit === '公斤')
        .sort((a, b) => a.price - b.price || b.quantity - a.quantity);
      const seen = new Set();
      const list = element('ol', '', 'cheapest-items');
      for (const record of rows) {
        if (seen.has(record.baseName)) continue;
        seen.add(record.baseName);
        const item = element('li', '');
        item.append(
          element('strong', record.name),
          element('span', 'NT$ ' + number.format(record.price) + '／公斤', 'price')
        );
        list.append(item);
        if (seen.size === 3) break;
      }
      const section = element('div', '', 'cheapest-group');
      section.append(element('h3', category, 'seasonal-label tone-' + tone),
        seen.size ? list : element('p', '本次未取得國產行情', 'meta'));
      sections.push(section);
    }
    $('cheapest-groups').replaceChildren(...sections);
  } catch {
    status.textContent = '暫時無法載入北農行情。';
  }
}

async function loadPrices(cards) {
  try {
    const {tradeDate, records} = await loadMarketSnapshot();
    $('quote-status').textContent = '北農資料交易日 ' + tradeDate.replaceAll('-', '/');
    for (const {item, quote} of cards) {
      const seen = new Set();
      const matching = records.filter((record) => {
        if (seen.has(record.code)) return false;
        const codeMatch = item.quoteCodes?.includes(record.code);
        const nameMatch = item.quoteNames?.some((name) => record.name.includes(name));
        if (!codeMatch && !nameMatch) return false;
        seen.add(record.code);
        return true;
      });
      if (!matching.length) {
        quote.textContent = '北農該日未列此品項的國產行情';
        continue;
      }
      quote.replaceChildren(...matching.map((record) => {
        const row = element('p', '');
        row.append(element('strong', 'NT$ ' + number.format(record.price) + '／' + record.unit, 'price'),
          element('span', record.name, 'meta quote-detail'));
        return row;
      }));
    }
  } catch {
    for (const {quote} of cards) quote.textContent = '行情暫時無法載入';
    $('quote-status').textContent = '可透過下方連結到北農查詢。';
  }
}

if ($('filters')) {
  const search = $('search');
  const category = $('category');
  const county = $('county');
  const online = $('online');
  if (online) online.checked = new URLSearchParams(location.search).get('online') === '1';
  const resultHeading = $('results-heading') || $('count');
  const focusResults = () => {
    if (!searchKey(search.value) && !county?.value) return;
    resultHeading.tabIndex = -1;
    resultHeading.focus();
  };
  search.value = new URLSearchParams(location.search).get('q') || '';
  $('filters').addEventListener('submit', (event) => {
    event.preventDefault();
    resetResults();
    focusResults();
  });
  const guideQuery = $('guide-query');
  let guideManual = false;
  function syncGuideQuery() {
    if (guideQuery && !guideManual) guideQuery.value = search.value;
  }
  guideQuery?.addEventListener('input', () => {guideManual = Boolean(guideQuery.value);});
  syncGuideQuery();
  search.addEventListener('input', () => {syncGuideQuery(); resetResults();});
  category?.addEventListener('change', resetResults);
  county?.addEventListener('change', resetResults);
  online?.addEventListener('change', resetResults);
  $('favorite-farms')?.addEventListener('change', resetResults);
  window.addEventListener('storage', (event) => {
    if (event.key === favoritesStorageKey || event.key === null) {
      favoriteFarms = readFavorites();
      renderFarms();
    }
  });
  $('clear').addEventListener('click', () => {
    search.value = '';
    if (category) category.value = '';
    if (county) county.value = '';
    if (online) online.checked = false;
    syncGuideQuery();
    resetResults();
    search.focus();
  });
  function chooseProduct(event) {
    const name = event.target.closest('button[data-product]')?.dataset.product;
    if (!name) return;
    search.value = name;
    if (category && event.currentTarget === $('product-list')) category.value = '';
    event.currentTarget.closest('details')?.removeAttribute('open');
    resetResults();
    focusResults();
  }
  $('product-list')?.addEventListener('click', chooseProduct);
  $('suggestion-list')?.addEventListener('click', chooseProduct);
  $('more').addEventListener('click', () => {
    const firstNewCard = visibleCount;
    visibleCount += pageSize;
    renderFarms();
    const heading = $('farms').children[firstNewCard]?.querySelector('h3');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus();
    }
  });
  resetResults();
}
if ($('filters') || $('picks')) loadFarms();
if ($('home-vegetable-period') || $('vegetable-weekly-content') || $('quotes')) loadWeeklyReports();
if ($('cheapest-status')) showNorthCheapest();

const sourceReturn = $('source-return');
if (sourceReturn) {
  const origins = new Map([
    ['guide-home', ['index.html#shopping-guide', '回到本週採買參考']],
    ['guide-season', ['season.html#shopping-guide', '回到本週採買參考']],
    ['home-picks', ['index.html#shop-ideas', '回到首頁食材推薦']],
    ['vegetable-weekly', ['season.html#vegetable-weekly', '回到蔬菜週報']],
    ['fruit-weekly', ['season.html#weekly', '回到水果週報']],
    ['season', ['season.html#season', '回到當季推薦']],
    ['season-search', ['season.html#season-search', '回到當季頁搜尋']],
    ['price-search', ['prices.html#price-search', '回到批發行情搜尋']],
    ['directory', ['farms.html#filters', '回到名錄分類']],
  ]);
  const previous = origins.get(new URLSearchParams(location.search).get('from'));
  if (previous) {
    sourceReturn.href = previous[0];
    sourceReturn.textContent = previous[1];
  }
}

async function loadPublishDate() {
  const display = $('published-at');
  if (!display) return;
  try {
    const response = await fetch('index.html', {method: 'HEAD', cache: 'no-cache', signal: AbortSignal.timeout(8000)});
    const modified = response.headers.get('Last-Modified');
    const time = new Date(modified || '');
    if (!response.ok || Number.isNaN(time.getTime())) throw new Error('無發布時間');
    const date = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(time);
    display.dateTime = date;
    display.textContent = date.replaceAll('-', '/');
  } catch {
    display.textContent = '暫時無法查詢';
  }
}

loadPublishDate();

async function loadDirectoryUpdateDate() {
  const display = $('directory-updated-at');
  if (!display) return;
  const original = display.dateTime;
  const cacheKey = 'cloud-market:directory-date:v1';
  function show(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < display.dateTime) return;
    display.dateTime = value;
    display.textContent = value.replaceAll('-', '/');
  }
  try { show(localStorage.getItem(cacheKey) || original); } catch {}
  try {
    const response = await fetch('https://api.github.com/repos/93eun/cloud-market/commits?sha=main&path=farms.json&per_page=1', {
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return;
    const [latest] = await response.json();
    const timestamp = new Date(latest?.commit?.committer?.date || '');
    if (Number.isNaN(timestamp.getTime())) return;
    const date = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(timestamp);
    show(date);
    try { localStorage.setItem(cacheKey, display.dateTime); } catch {}
  } catch { /* Leave the last confirmed date visible. */ }
}

loadDirectoryUpdateDate();
