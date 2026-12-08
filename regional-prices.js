(() => {
  'use strict';
  const form = document.getElementById('regional-filters');
  if (!form) return;
  const query = $('regional-query');
  const market = $('regional-market');
  const category = $('regional-category');
  const status = $('regional-status');
  const table = $('regional-table');
  const tbody = $('regional-rows');
  const more = $('regional-more');
  const shop = $('regional-shop');
  const shopLink = $('regional-shop-link');
  let shopTimer, shopData;
  let shopGeneration = 0;
  const names = {'104': '北農第二市場', '109': '北農第一市場', '241': '三重果菜市場', '220': '板橋果菜市場', '338': '桃農綜合批發市場', '400': '台中果菜市場', '648': '西螺果菜市場', '800': '高雄果菜市場', '260': '宜蘭市果菜市場', '950': '花蓮市果菜市場', '930': '台東市果菜市場'};
  const keys = {'109': '台北一', '241': '三重區', '220': '板橋區', '338': '桃農', '400': '台中市', '648': '西螺鎮', '800': '高雄市', '260': '宜蘭市', '950': '花蓮市', '930': '台東市'};
  const kind = {N04: '蔬菜', N05: '水果'};
  const source = 'https://data.moa.gov.tw/Service/OpenData/FromM/FarmTransData.aspx';
  const countFormat = new Intl.NumberFormat('zh-TW', {maximumFractionDigits: 0});
  const requests = new Map();
  const page = 18;
  let limit = page, loaded = null;

  function toRoc(date) {
    const [y, m, d] = date.split('-');
    return [String(Number(y) - 1911).padStart(3, '0'), m, d].join('.');
  }

  function daysAgo(days) {
    const utc = new Date(taipeiDay + 'T00:00:00Z');
    utc.setUTCDate(utc.getUTCDate() - days);
    return utc.toISOString().slice(0, 10);
  }

  function parseOfficial(rows, code) {
    const result = new Map();
    for (const record of rows) {
      const name = record['作物名稱']?.trim();
      const itemCode = record['作物代號'];
      const price = Number(record['平均價']);
      const quantity = Number(record['交易量']);
      const group = kind[record['種類代碼']];
      const match = /^(\d{2,3})\.(\d{2})\.(\d{2})$/.exec(record['交易日期'] || '');
      if (String(record['市場代號']) !== code || !match || !group ||
          !/^[A-Z0-9]{2,6}$/.test(itemCode || '') || !name || name === '其他' ||
          /進口|外國|國外|草莓|枇杷|石蓮花|盒[裝)]|盒）/.test(name) ||
          !Number.isFinite(price) || price <= 0 || !Number.isFinite(quantity) || quantity <= 0) continue;
      const day = [Number(match[1]) + 1911, match[2], match[3]].join('-');
      if (day > taipeiDay) continue;
      if (!result.has(day)) result.set(day, new Map());
      result.get(day).set(itemCode, {code: itemCode, name, price, quantity, category: group});
    }
    const tradeDate = [...result.keys()].sort().pop();
    return tradeDate ? {tradeDate, records: [...result.get(tradeDate).values()]} : null;
  }

  async function loadOther(code, days) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    const rows = [];
    try {
      for (let skip = 0; skip < 8000; skip += 2000) {
        const params = new URLSearchParams({Market: keys[code], StartDate: toRoc(daysAgo(days)),
          EndDate: toRoc(taipeiDay), '$top': '2000', '$skip': String(skip)});
        const response = await fetch(source + '?' + params, {signal: controller.signal});
        if (!response.ok) throw new Error('Market feed unavailable');
        const batch = await response.json();
        if (!Array.isArray(batch)) throw new Error('Invalid market response');
        rows.push(...batch);
        if (batch.length < 2000) return parseOfficial(rows, code);
      }
      throw new Error('Market feed returned too many rows');
    } finally {
      clearTimeout(timeout);
    }
  }

  function fetchMarket(code) {
    if (!requests.has(code)) {
      const promise = (code === '104'
        ? loadMarketSnapshot().then(s => ({tradeDate: s.tradeDate,
            records: [...new Map(s.records.filter(r => r.unit === '公斤' && r.price > 0 && r.quantity > 0)
              .map(r => [r.code, r])).values()]}))
        : loadOther(code, 3).then(s => s || loadOther(code, 9)))
        .catch(error => {requests.delete(code); throw error;});
      requests.set(code, promise);
    }
    return requests.get(code);
  }

  function foodKey(value) {
    return searchKey(value.replaceAll('甘藍', '高麗菜').replaceAll('甜橙', '柳丁').replaceAll('包心白-', '包心白菜-'));
  }

  function offerOnlineShop() {
    const generation = ++shopGeneration;
    clearTimeout(shopTimer);
    shop.hidden = true;
    const term = query.value.trim();
    const needle = foodKey(term);
    if (!needle) return;
    shopTimer = setTimeout(async () => {
      try {
        shopData ||= fetch('farms.json').then(r => {
          if (!r.ok) throw new Error('Farm directory unavailable');
          return r.json();
        }).catch(error => { shopData = null; throw error; });
        const directory = await shopData;
        if (generation !== shopGeneration) return;
        const farmQuery = term.includes('甘藍') ? term.replaceAll('甘藍', '高麗菜') : term;
        const hasListedSeller = directory.some(farm => acceptsOnlineOrders(farm) &&
          (farm['販售品項'] || '').split(/[｜|、]/).some(name => foodKey(name.trim()).includes(needle)));
        if (!hasListedSeller) return;
        shopLink.href = 'farms.html?' + new URLSearchParams({q: farmQuery, online: '1', from: 'price-search'});
        shopLink.textContent = '找「' + farmQuery + '」的線上店家';
        shop.hidden = false;
      } catch {
        // Keep the comparison usable if the separate farm directory cannot load.
      }
    }, 120);
  }

  function paint() {
    if (!loaded) return;
    const needle = foodKey(query.value);
    const matches = loaded.records.filter(r => (!category.value || r.category === category.value) &&
      (!needle || foodKey(r.name).includes(needle) || needle === searchKey(r.code)))
      .sort((a, b) => a.price - b.price || b.quantity - a.quantity || a.name.localeCompare(b.name, 'zh-TW'));
    const date = loaded.tradeDate.replaceAll('-', '/');
    status.textContent = names[loaded.code] + '｜交易日 ' + date +
      (matches.length ? '｜' + matches.length + ' 項，均價由低到高' : '｜沒有符合的品項');
    const rows = matches.slice(0, limit).map(r => {
      const row = document.createElement('tr');
      row.append(element('td', r.name), element('td', number.format(r.price)), element('td', countFormat.format(r.quantity)));
      return row;
    });
    tbody.replaceChildren(...rows);
    table.hidden = !rows.length;
    more.hidden = matches.length <= limit;
  }

  async function changeMarket() {
    const code = market.value;
    loaded = null;
    limit = page;
    table.hidden = more.hidden = true;
    tbody.replaceChildren();
    status.textContent = '正在載入' + names[code] + '行情。';
    try {
      const result = await fetchMarket(code);
      if (market.value !== code) return;
      if (!result) {
        status.textContent = names[code] + '｜最近 10 天未取得公斤計價的蔬果行情。';
        return;
      }
      loaded = {code, ...result};
      paint();
    } catch {
      if (market.value === code) status.textContent = '暫時無法讀取' + names[code] + '的行情，可稍後重試或查看下方官方來源。';
    }
  }

  form.addEventListener('submit', event => event.preventDefault());
  market.addEventListener('change', changeMarket);
  for (const control of [query, category]) control.addEventListener('input', () => {limit = page; paint();});
  query.addEventListener('input', offerOnlineShop);
  more.addEventListener('click', () => {limit += page; paint();});
  const params = new URLSearchParams(location.search);
  if (Object.hasOwn(names, params.get('market'))) market.value = params.get('market');
  query.value = params.get('q') || '';
  changeMarket();
  offerOnlineShop();
})();
