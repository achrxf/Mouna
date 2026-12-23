import { t, useLang, LANGS, lang, shelfName, colourName, nameOf, noun, unitName, unitFrom, fmt, dayName, clock, cap, deviceName } from './i18n.js';
import { CATALOG, BY_ID, SHELVES, SHAPES, COLOURS } from './catalog.js';
import * as S from './store.js';
import { DEVICES, FRAMES, BACKDROPS, measure, styleOf, marksOf } from './devices.js';
import { demoHouse } from './demo.js';
import { month, used, toBuy, per, compare, total, touched, inMonth, priceAt } from './plan.js';

const $ = (q, root = document) => root.querySelector(q);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (s) => { const v = parseFloat(String(s).replace(',', '.').replace(/[^\d.]/g, '')); return v >= 0 ? Math.round(v * 1000) / 1000 : NaN; };
const money = (n) => `\u2066${fmt(n)} ${esc(S.settings().money)}\u2069`;
const round3 = (n) => Math.round(n * 1000) / 1000;

const PATHS = {
  home: 'M4 11L12 4L20 11V20H14V14H10V20H4Z', buy: 'M4 5H6L8 15H18L20 8H7M9 19.5H9.01M17 19.5H17.01', log: 'M5 6H19V20H5ZM5 10.5H19M9 3.5V7.5M15 3.5V7.5',
  settings: 'M4 8H13M19 8H20M4 16H5M11 16H20M16 5.5V10.5M8 13.5V18.5', device: 'M7 3.5H17V20.5H7ZM11 17.5H13',
  globe: 'M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17M3.5 12H20.5M12 3.5C7.5 8 7.5 16 12 20.5C16.5 16 16.5 8 12 3.5',
  plus: 'M12 5V19M5 12H19', minus: 'M5 12H19', check: 'M5 12.5L10 17.5L19 7', x: 'M6 6L18 18M18 6L6 18', back: 'M14 5L7 12L14 19', next: 'M10 5L17 12L10 19',
  up: 'M12 18V6M6.5 11.5L12 6L17.5 11.5', down: 'M12 6V18M6.5 12.5L12 18L17.5 12.5', copy: 'M9 9H19V20H9ZM15 9V4H5V15H9',
};
const icon = (k) => `<svg class="i${k === 'back' || k === 'next' ? ' flip' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[k]}"/></svg>`;
const round = (k, label, act, more = '') => `<button class="round" data-a="${act}" aria-label="${label}" ${more}>${icon(k)}</button>`;

/* ---------- words ---------- */
const unit = (n, u) => (!u || u === 'pcs' ? '' : ' ' + esc(unitName(u, n)));
const amount = (n, it) => fmt(n) + unit(n, it.unit);
const packs = (n, it) => (it.word ? `${fmt(n)} ${esc(noun(it.word, n))}` : amount(n * it.pack, it));
const oneOf = (it) => (it.word ? esc(noun(it.word)) : unit(1, it.unit).trim());
// a product keeps its English name until someone renames it, so it follows the language
const named = (it) => (it.pic && BY_ID[it.pic] && it.name === BY_ID[it.pic].name ? nameOf(it.pic) || it.name : it.name);
const label = (it) => esc(named(it));

/* ---------- pictures ---------- */
function pic(it) {
  if (it.photo) return `<span class="pic photo"><img src="${esc(it.photo)}" alt="" loading="lazy"></span>`;
  if (it.pic && BY_ID[it.pic]) return `<span class="pic"><img src="img/${it.pic}.webp" alt="" loading="lazy"></span>`;
  const shape = SHAPES[it.shape] ? it.shape : 'jar', colour = COLOURS[it.colour] ? it.colour : 'D9A441', s = SHAPES[shape];
  const size = Math.min(12.5, (s.wide * 74) / (Math.max(2, [...named(it)].length) * 0.6));
  return `<span class="pic"><img src="img/own/${shape}-${colour}.webp" alt="" loading="lazy">${size > 4 || it.big ? `<span data-print style="top:${s.top}%;font-size:${size}cqw;color:${COLOURS[colour]}">${label(it)}</span>` : ''}</span>`;
}

/* ---------- pages ---------- */
const ui = { tab: 'home', back: 0, ticked: new Set(), next: false };
const TABS = ['home', 'buy', 'log', 'settings'];
const shelf = () => S.items().sort((a, b) => (S.settings().order === 'name' ? named(a).localeCompare(named(b), lang()) : (a.made || 0) - (b.made || 0)));

const views = {
  home() {
    const list = shelf();
    if (!list.length) return welcome();
    const seen = list.map((it) => ({ it, low: toBuy(it).low }));
    if (S.settings().order === 'low') seen.sort((a, b) => b.low - a.low);
    const low = seen.filter((x) => x.low).length;
    return `<div class="top"><h1>${cap(month().name)}</h1>${demoChip()}${round('plus', t('addItems'), 'add')}</div>
<p class="quiet">${low ? t('soon', { n: low }) : t('enough')}</p>${problem()}
<div class="shelf">${seen.map(({ it, low }) => `<button data-a="use" data-id="${it.id}">${pic(it)}<b>${label(it)}</b><small class="${low ? 'low' : ''}">${S.left(it.id) ? t('left', { n: amount(S.left(it.id), it) }) : t('finished')}</small></button>`).join('')}</div>`;
  },
  buy() {
    const list = shelf().map((it) => ({ it, ...toBuy(it) }));
    const now = list.filter((x) => x.now), next = list.filter((x) => x.next), p = month(), after = month(-1);
    const late = (p.to - Date.now()) / 864e5 <= S.settings().ahead, open = ui.next || late;
    const row = ({ it }, n, k) => `<button class="row" data-a="tick" data-k="${k}:${it.id}" aria-pressed="${ui.ticked.has(k + ':' + it.id)}">${pic(it)}<div><b>${label(it)}</b><span class="quiet small">${packs(n, it)}</span></div><span class="tick">${icon('check')}</span></button>`;
    const n = ui.ticked.size;
    return `<div class="top"><h1>${t('toBuy')}</h1>${now.length + next.length ? round('copy', t('copyList'), 'copy') : ''}</div>
${now.length ? `<div class="rows">${now.map((x) => row(x, x.now, 'now')).join('')}</div>` : `<p class="quiet" style="margin-top:6px">${list.length ? t('nothingMissing', { m: after.name }) : t('listEmpty')}</p>`}
${next.length ? (open ? `<h2 style="margin:22px 0 4px">${t('forMonth', { m: after.name })}</h2><div class="rows">${next.map((x) => row(x, x.next, 'next')).join('')}</div>` : `<button class="plain" data-a="next" style="margin-top:10px">${t('seeList', { m: after.name })}</button>`) : ''}
${now.length || next.length ? `<div style="position:sticky;bottom:-24px;padding:10px 0 24px;margin-bottom:-24px;background:var(--ground)"><button class="main" data-a="bought" ${n ? '' : 'disabled'}>${n ? t('boughtThese', { n }) : t('tickBought')}</button></div>` : ''}`;
  },
  log() {
    const show = S.settings().prices, p = month(ui.back), q = month(ui.back + 1), sum = total(p), before = total(q);
    const list = shelf().filter((it) => used(it.id, p) || inMonth(it.id, p).some((e) => e.t === 'buy' || e.p)).sort((a, b) => used(b.id, p) / b.need - used(a.id, p) / a.need);
    const none = list.filter((it) => used(it.id, p) && !priceAt(it.id, p.to)).length;
    return `<div class="top"><h1>${cap(p.name)}${p.year === new Date().getFullYear() ? '' : ' ' + p.year}</h1>${round('back', t('monthBefore'), 'older')}${round('next', t('monthAfter'), 'newer', ui.back ? '' : 'disabled style="opacity:.35"')}</div>
${show && (sum || before) ? `<p class="sum">${money(sum)}</p><p class="quiet">${ui.back ? t('used') : t('usedSoFar')}</p>${before ? `<p class="quiet small">${t('wasMonth', { m: cap(q.name), x: money(before) })}</p>` : ''}` : ''}
${show && none && sum ? `<p class="quiet small">${t('noPriceN', { n: none })}</p>` : ''}
<div class="rows" style="margin-top:10px">${list.map((it) => {
      const c = compare(it.id, p.to), d = c.now - c.was;
      return `<button class="row" data-a="history" data-id="${it.id}">${pic(it)}<div><b>${label(it)}</b><span class="quiet small">${t('nUsed', { n: amount(used(it.id, p), it) })}</span></div><div class="end">${!show ? '' : c.now ? `<b style="font-size:16px">${money(c.now)}</b><span class="small ${d > 0 ? 'low' : d < 0 ? 'good' : 'quiet'}">${d ? `${d > 0 ? '▲' : '▼'} ${t('was', { x: fmt(c.was) })}` : c.was ? t('same') : t('firstPrice')}</span>` : `<span class="quiet small">${t('noPrice')}</span>`}</div></button>`;
    }).join('') || `<p class="quiet" style="margin-top:8px">${t('nothingLogged', { m: p.name })}</p>`}</div>`;
  },
  settings() {
    const now = S.settings(), demo = S.status.demo;
    const seg = (k, list) => `<div class="seg">${list.map(([v, l]) => `<button data-a="set" data-k="${k}" data-v="${v}" aria-pressed="${String(now[k]) === String(v)}">${l}</button>`).join('')}</div>`;
    const set = (l, body) => `<div class="set"><span>${l}</span>${body}</div>`;
    const flip = (k, l) => `<button class="flip-row" data-a="toggle" data-k="${k}" role="switch" aria-checked="${!!now[k]}"><span>${l}</span><i class="switch"></i></button>`;
    const link = (act, ic, l, more = '') => `<button class="flip-row" data-a="${act}">${icon(ic)}<span>${l}</span><span class="quiet small">${more}</span>${icon('next')}</button>`;
    return `<div class="top"><h1>${t('settings')}</h1>${demoChip()}</div>
<div class="cols"><section><h2>${t('look')}</h2><div class="card">
${set(t('colours'), seg('theme', [['auto', t('auto')], ['light', t('day')], ['dark', t('night')]]))}
${set(t('language'), tongue(now.lang, true))}
${set(t('textSize'), seg('text', [['m', t('normal')], ['l', t('large')]]))}
${set(t('pictures'), seg('pics', [['s', t('small')], ['m', t('normal')], ['l', t('big')]]))}
${wide.matches ? link('device', 'device', t('device'), deviceName(now.device)) : ''}</div></section>
<section><h2>${t('demo')}</h2><div class="card"><p class="quiet small">${t('demoNote')}</p><button class="main soft" data-a="demo">${demo ? t('stopDemo') : t('tryDemo')}</button></div></section>
<section><h2>${t('shopping')}</h2><div class="card">
${flip('prices', t('showPrices'))}
${set(t('order'), seg('order', [['low', t('lowFirst')], ['name', t('byName')], ['added', t('asAdded')]]))}
${set(t('nextList'), seg('ahead', [5, 10, 15].map((n) => [n, t('days', { n })])))}
<div class="fields" style="margin:0"><label class="field">${t('startDay')}<input data-set="start" inputmode="numeric" autocomplete="off" value="${esc(now.start)}"></label><label class="field">${t('money')}<input data-set="money" autocomplete="off" value="${esc(now.money)}"></label></div>
<p class="quiet small">${t('payday')}</p></div></section>
${demo ? '' : `<section><h2>${t('data')}</h2><div class="card"><p class="quiet small">${S.status.cloud ? t('cloudNote') : t('localNote')}</p>
<button class="main soft" data-a="backup">${t('saveBackup')}</button>
<label class="main soft">${t('openBackup')}<input class="hide" type="file" accept=".json,application/json" data-restore></label>
${S.items().length ? `<button class="plain low" data-a="erase">${ui.sure ? t('tapErase') : t('erase')}</button>` : ''}</div></section>`}</div>`;
  },
};
const demoChip = () => (S.status.demo ? `<button class="chip" data-a="demo" aria-label="${t('stopDemo')}">${t('demo')}${icon('x')}</button>` : '');
const problem = () => (S.status.problem ? `<p class="note">${t(S.status.problem)}</p>` : '');
const welcome = () => `<div class="empty"><div class="trio">${['tomato', 'milk', 'couscous'].map((id) => pic({ pic: id })).join('')}</div>
<h1>${t('whatKeep')}</h1><p class="quiet">${t('tapPictures')}</p>
<button class="main" data-a="add">${t('chooseItems')}</button><button class="main soft" style="margin-top:0" data-a="demo">${t('tryDemo')}</button><button class="plain" data-a="tab" data-k="settings">${t('haveBackup')}</button>${tongue(lang())}</div>`;
const tongue = (now, auto) => `<label class="tongue">${icon('globe')}<select data-lang aria-label="${t('language')}">${auto ? `<option value="auto" ${now === 'auto' ? 'selected' : ''}>${t('auto')}</option>` : ''}${Object.entries(LANGS).map(([k, l]) => `<option value="${k}" ${k === now ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;

function render() {
  const view = $('#view'), y = view.scrollTop, at = document.activeElement;
  if (!S.status.ready) return;
  if (at?.matches('#view input:not([type=file])')) return; // someone is typing: the page is drawn again when they finish
  const back = at?.matches('#view [data-a]') && `#view [data-a="${at.dataset.a}"]` + ['k', 'v', 'id'].map((k) => (at.dataset[k] ? `[data-${k}="${at.dataset[k]}"]` : '')).join('');
  view.innerHTML = views[ui.tab]();
  view.scrollTop = y;
  if (back) $(back)?.focus({ preventScroll: true });
  $('.tabs').innerHTML = TABS.map((k) => `<button data-a="tab" data-k="${k}" ${k === ui.tab ? 'aria-current="page"' : ''}>${icon(k)}<span>${t(k)}</span></button>`).join('');
  sides();
}
function go(tab) { document.activeElement?.blur?.(); ui.tab = tab; ui.back = 0; ui.sure = false; render(); $('#view').scrollTop = 0; }

/* ---------- layers: one sheet or page at a time ---------- */
let layer = null, came = null;
function open(next) { if (!layer) came = document.activeElement?.closest('[data-a]')?.dataset; layer = next; $('#toast').className = ''; paint(false); }
function paint(still = true) {
  const over = $('#over');
  const y = $('.sheet,.page main', over)?.scrollTop || 0;
  over.className = layer ? 'on' + (still ? ' still' : '') : '';
  over.innerHTML = layer ? (layer.page ? `<div class="page" role="dialog" aria-modal="true" aria-label="${esc(layer.label)}">${layer.html()}</div>` : `<div class="scrim" data-a="close"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(layer.label)}">${layer.html()}</div>`) : '';
  $('#app').inert = !!layer;
  const box = $('.sheet,.page main', over);
  if (box && still) box.scrollTop = y;
  if (layer && !still) $('button:not(.scrim)', over)?.focus({ preventScroll: true });
}
function close() {
  layer = null; paint(); render();
  if (came?.a) document.querySelector(`[data-a="${came.a}"]${came.id ? `[data-id="${came.id}"]` : ''}`)?.focus({ preventScroll: true });
  came = null;
}

let toastTimer;
function toast(text, undo) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(text)}</span>${undo ? `<button>${t('undo')}</button>` : '<i style="width:8px"></i>'}`;
  el.className = 'on';
  if (undo) $('button', el).onclick = () => { undo(); el.className = ''; };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = ''; }, 5000);
}

/* log what was used, or add what was bought */
function useSheet(id) {
  const it = S.item(id);
  const have = S.left(id);
  const st = { mode: have ? 'use' : 'buy', q: 0 };
  const reset = () => { st.q = st.mode === 'use' ? Math.min(it.step, have) : it.pack; };
  reset();
  const by = () => (st.mode === 'use' ? it.step : it.pack);
  const set = (q) => { st.q = Math.max(0, round3(st.mode === 'use' ? Math.min(have, q) : q)); $('#amount').value = fmt(st.q); };
  open({
    label: named(it),
    html: () => `<div style="display:flex;justify-content:flex-end">${round('x', t('close'), 'close')}</div>
<div class="hero">${pic({ ...it, big: 1 })}<h2>${label(it)}</h2><p class="quiet">${have ? t('left', { n: amount(have, it) }) : t('finished')}</p></div>
<div class="count"><button class="round big" data-a="less" aria-label="${t('less')}">${icon('minus')}</button><label>${st.mode === 'use' ? t('usedLabel') : t('boughtLabel')}<input id="amount" inputmode="decimal" autocomplete="off" value="${fmt(st.q)}">${it.unit && it.unit !== 'pcs' ? esc(unitName(it.unit)) : '&nbsp;'}</label><button class="round big" data-a="more" aria-label="${t('more')}">${icon('plus')}</button></div>
<button class="main" data-a="save">${t('save')}</button>
<div class="pair">${have || st.mode === 'use' ? `<button class="plain" data-a="flip">${st.mode === 'use' ? t('boughtMore') : t('usedSome')}</button>` : ''}<button class="plain" data-a="edit">${t('changeItem')}</button></div>`,
    on: {
      less: () => set(st.q - by()), more: () => set(st.q + by()),
      flip: () => { st.mode = st.mode === 'use' ? 'buy' : 'use'; reset(); paint(); },
      edit: () => editSheet(id),
      save: () => {
        if (st.q > 0) {
          const made = S.log([{ i: id, t: st.mode, q: st.q }]);
          toast(t(st.mode === 'use' ? 'toastUsed' : 'toastAdded', { n: fmt(st.q) + (it.unit && it.unit !== 'pcs' ? ' ' + unitName(it.unit, st.q) : ''), name: named(it) }), () => S.unlog(made));
        }
        close();
      },
    },
    input: (el) => { const v = num(el.value); st.q = Number.isNaN(v) ? 0 : st.mode === 'use' ? Math.min(have, v) : v; },
  });
}

/* change an item */
function editSheet(id) {
  const it = S.item(id), have = S.left(id), last = S.pricesOf(id).at(-1)?.p;
  const st = { name: named(it), need: fmt(it.need), unit: it.unit === 'pcs' ? '' : unitName(it.unit), pack: fmt(it.pack), have: fmt(have), price: last ? fmt(last) : '', sure: false };
  const f = (k, l, mode = 'decimal', ph = '') => `<label class="field">${l}<input data-f="${k}" inputmode="${mode}" autocomplete="off" value="${esc(st[k])}" placeholder="${ph}"></label>`;
  open({
    label: t('changeItem'),
    html: () => `<div class="top"><div style="width:60px;flex:none">${pic(it)}</div><h2 style="flex:1">${t('changeItem')}</h2>${round('x', t('close'), 'close')}</div>
<div class="fields">${f('name', t('name'), 'text')}</div>
<div class="fields">${f('need', t('eachMonth'))}${f('unit', t('unit'), 'text')}</div>
<div class="fields">${f('have', t('leftNow'))}${f('pack', it.word ? t('holds', { x: oneOf(it) }) : t('buyAtLeast'))}</div>
${S.settings().prices ? `<div class="fields">${f('price', `${t('priceFor', { x: oneOf(it) })}, ${t('optional')}`, 'decimal', esc(S.settings().money))}</div>` : ''}
<button class="main" data-a="save" style="margin-top:20px">${t('save')}</button>
<button class="plain" data-a="remove">${st.sure ? t('tapRemove') : t('removeItem')}</button>`,
    on: {
      save: () => {
        const need = num(st.need), pack = num(st.pack), now = num(st.have), price = num(st.price);
        S.saveItem({ ...it, name: st.name.trim() && st.name.trim() !== named(it) ? st.name.trim() : it.name, unit: unitFrom(st.unit) || (it.unit === 'pcs' ? 'pcs' : ''), need: need > 0 ? need : it.need, pack: pack > 0 ? pack : it.pack });
        const add = [];
        if (!Number.isNaN(now) && Math.abs(now - have) > 0.005) add.push({ i: id, t: 'count', q: round3(now - have) });
        if (price > 0 && price !== last) add.push({ i: id, t: 'price', p: price });
        if (add.length) S.log(add);
        close(); toast(t('saved'));
      },
      remove: () => {
        if (!st.sure) { st.sure = true; paint(); return; }
        S.saveItem({ ...it, gone: 1 }); close();
        toast(t('removed', { name: named(it) }), () => S.saveItem({ ...it, gone: 0 }));
      },
    },
    input: (el) => { st[el.dataset.f] = el.value; },
  });
}

/* choose from the pictures */
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g, '');
function addPage() {
  const st = { shelf: SHELVES[0], q: '', picked: [] };
  const mine = new Set(S.items().map((i) => i.pic));
  const found = () => { const q = norm(st.q.trim()); return q ? CATALOG.filter((c) => norm(c.name + ' ' + c.also + ' ' + nameOf(c.id)).includes(q)) : CATALOG.filter((c) => c.shelf === st.shelf); };
  const grid = () => {
    const list = found(), q = st.q.trim();
    return `<div class="shelf" style="margin-top:4px">${list.map((c) => `<button class="pick ${mine.has(c.id) ? 'have' : ''}" data-a="pick" data-id="${c.id}" aria-pressed="${st.picked.includes(c.id)}" ${mine.has(c.id) ? 'disabled' : ''}>${pic({ pic: c.id })}<b>${nameOf(c.id)}</b><small>${mine.has(c.id) ? t('onShelf') : ''}</small><span class="tick">${icon('check')}</span></button>`).join('')}</div>
<button class="row" data-a="own" style="margin-top:10px">${pic({ name: q || t('name'), shape: 'jar', colour: 'D9A441' })}<div><b>${q ? t('make', { q: esc(q) }) : t('somethingElse')}</b><span class="quiet small">${t('giveContainer')}</span></div>${icon('next')}</button>`;
  };
  const foot = () => `<button class="main" data-a="counts" ${st.picked.length ? '' : 'disabled'}>${st.picked.length ? t('nextN', { n: st.picked.length }) : t('tapWhatUse')}</button>`;
  const self = {
    page: true, label: t('addItems'),
    html: () => `<header>${round('back', t('back'), 'close')}<h1>${t('addItems')}</h1></header>
<main><input class="search" type="search" placeholder="${t('search')}" aria-label="${t('search')}" autocomplete="off" value="${esc(st.q)}">
<div class="chips">${SHELVES.map((s) => `<button data-a="shelf" data-k="${s}" aria-pressed="${!st.q && s === st.shelf}">${shelfName(s)}</button>`).join('')}</div><div id="grid">${grid()}</div></main><footer>${foot()}</footer>`,
    on: {
      shelf: (el) => { st.shelf = el.dataset.k; st.q = ''; const x = $('.chips').scrollLeft; paint(); $('.chips').scrollLeft = x; $('.page main').scrollTop = 0; },
      pick: (el) => {
        const id = el.dataset.id, on = st.picked.includes(id);
        st.picked = on ? st.picked.filter((x) => x !== id) : [...st.picked, id];
        el.setAttribute('aria-pressed', !on);
        $('.page footer').innerHTML = foot();
      },
      own: () => ownPage(st.q.trim(), self),
      counts: () => countsPage(st.picked, self),
    },
    input: (el) => { st.q = el.value; $('#grid').innerHTML = grid(); document.querySelectorAll('.chips button').forEach((b) => b.setAttribute('aria-pressed', !st.q && b.dataset.k === st.shelf)); },
  };
  open(self);
}

/* how much is there now, how much each month */
function countsPage(ids, from) {
  const st = Object.fromEntries(ids.map((id) => [id, { have: '', need: fmt(BY_ID[id].need) }]));
  open({
    page: true, label: t('howMuch'),
    html: () => `<header>${round('back', t('back'), 'back')}<h1>${t('howMuch')}</h1></header><main><p class="quiet" style="margin-bottom:8px">${t('guess')}</p>
${ids.map((id) => { const c = BY_ID[id], u = unitName(c.unit); return `<div style="padding:8px 0"><div class="row">${pic({ pic: id })}<div><b>${nameOf(c.id)}</b><span class="quiet small">${u}</span></div>
<label class="field" style="flex:0 0 78px;font-size:13px">${t('now')}<input data-id="${id}" data-f="have" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(st[id].have)}" style="padding:0 8px;text-align:center"></label>
<label class="field" style="flex:0 0 78px;font-size:13px">${t('aMonth')}<input data-id="${id}" data-f="need" inputmode="decimal" autocomplete="off" value="${esc(st[id].need)}" style="padding:0 8px;text-align:center"></label></div></div>`; }).join('')}</main>
<footer><button class="main" data-a="save">${t('putShelf')}</button></footer>`,
    on: {
      back: () => open(from),
      save: () => {
        const t = Date.now(), add = [];
        S.saveItems(ids.map((id, k) => { const c = BY_ID[id], need = num(st[id].need); return { id: S.uid(), pic: id, name: c.name, unit: c.unit, need: need > 0 ? need : c.need, pack: c.pack, step: c.step, word: c.word, made: t + k }; }).map((it) => { const h = num(st[it.pic].have); if (h > 0) add.push({ i: it.id, t: 'count', q: h }); return it; }));
        if (add.length) S.log(add);
        ui.tab = 'home'; close(); $('#view').scrollTop = 0;
      },
    },
    input: (el) => { st[el.dataset.id][el.dataset.f] = el.value; },
  });
}

/* something with no picture */
function ownPage(name, from) {
  const st = { name, shape: 'jar', colour: 'D9A441', photo: '', need: '', unit: '', have: '', price: '' };
  const f = (k, l, mode = 'decimal', ph = '') => `<label class="field">${l}<input data-f="${k}" inputmode="${mode}" autocomplete="off" value="${esc(st[k])}" placeholder="${ph}"></label>`;
  const show = () => pic({ ...st, name: st.name.trim() || t('name'), big: 1 });
  open({
    page: true, label: t('newItem'),
    html: () => `<header>${round('back', t('back'), 'back')}<h1>${t('newItem')}</h1></header><main>
<div id="own" style="width:200px;margin:-6px auto 0">${show()}</div>
<div class="shapes">${Object.keys(SHAPES).map((s) => `<button data-a="shape" data-k="${s}" aria-label="${noun(s)}" aria-pressed="${!st.photo && st.shape === s}"><span class="pic"><img src="img/own/${s}-DADBDC.webp" alt=""></span></button>`).join('')}</div>
<div class="dots">${Object.keys(COLOURS).map((c, k) => `<button data-a="colour" data-k="${c}" aria-label="${colourName(k)}" aria-pressed="${!st.photo && st.colour === c}"><i style="background:#${c}"></i></button>`).join('')}<label>${t('usePhoto')}<input class="hide" type="file" accept="image/*" data-f="photo"></label></div>
<div class="fields">${f('name', t('name'), 'text', 'Harissa')}</div>
<div class="fields">${f('need', t('eachMonth'), 'decimal', '1')}${f('unit', t('unit'), 'text', `${unitName('kg')}, ${unitName('L')}`)}</div>
<div class="fields">${f('have', t('haveNow'), 'decimal', '0')}${S.settings().prices ? f('price', `${t('price')}, ${t('optional')}`, 'decimal', esc(S.settings().money)) : ''}</div></main>
<footer><button class="main" data-a="save">${t('putShelf')}</button></footer>`,
    on: {
      back: () => open(from),
      shape: (el) => { st.shape = el.dataset.k; st.photo = ''; paint(); },
      colour: (el) => { st.colour = el.dataset.k; st.photo = ''; paint(); },
      save: () => {
        const n = st.name.trim();
        if (!n) { toast(t('giveName')); $('[data-f=name]').focus(); return; }
        const need = num(st.need) || 1, id = S.uid(), u = unitFrom(st.unit);
        const small = /^(g|ml|gr)$/i.test(u) ? 25 : /^(kg|l)$/i.test(u) ? 0.25 : 1;
        S.saveItem({ id, name: n, unit: u, need, pack: /^(kg|l)$/i.test(u) ? 0.5 : /^(g|ml|gr)$/i.test(u) ? Math.max(25, need) : 1, step: small, word: '', made: Date.now(), ...(st.photo ? { photo: st.photo } : { shape: st.shape, colour: st.colour }) });
        const add = [];
        if (num(st.have) > 0) add.push({ i: id, t: 'count', q: num(st.have) });
        if (num(st.price) > 0) add.push({ i: id, t: 'price', p: num(st.price) });
        if (add.length) S.log(add);
        ui.tab = 'home'; close(); toast(t('isOnShelf', { name: n }));
      },
    },
    input: async (el) => {
      if (el.dataset.f !== 'photo') { st[el.dataset.f] = el.value; if (el.dataset.f === 'name') $('#own').innerHTML = show(); return; }
      if (!el.files[0]) return;
      try { st.photo = await shrink(el.files[0]); paint(); } catch (err) { toast(t(err?.message === 'photoNo' ? 'photoNo' : 'photoBad')); }
    },
  });
}
async function shrink(file) {
  const img = await createImageBitmap(file).catch(() => { throw new Error('photoBad'); });
  const s = Math.min(img.width, img.height), c = Object.assign(document.createElement('canvas'), { width: 320, height: 320 });
  c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 320, 320);
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.82));
  return S.savePhoto(blob, c.toDataURL('image/jpeg', 0.82));
}

/* after shopping */
function boughtPage() {
  const list = {};
  for (const k of ui.ticked) { const [w, id] = k.split(':'), it = S.item(id); if (it && !it.gone) (list[id] ||= { it, n: 0, p: '' }).n += toBuy(it)[w]; }
  const rows = Object.values(list).filter((x) => x.n);
  if (!rows.length) { ui.ticked.clear(); render(); return; }
  open({
    page: true, label: t('didPrice'),
    html: () => `<header>${round('back', t('back'), 'close')}<h1>${S.settings().prices ? t('didPrice') : t('whatBought')}</h1></header><main>${S.settings().prices ? `<p class="quiet">${t('leaveEmpty')}</p>` : ''}
${rows.map(({ it, n, p }, k) => { const last = S.pricesOf(it.id).at(-1)?.p; return `<div class="row" style="min-height:92px">${pic(it)}<div><b>${label(it)}</b><div class="lots" style="margin-inline-start:-8px"><button class="round" style="background:none" data-a="fewer" data-k="${k}" aria-label="${t('fewer')}">${icon('minus')}</button><span class="small">${packs(n, it)}</span><button class="round" style="background:none" data-a="extra" data-k="${k}" aria-label="${t('more')}">${icon('plus')}</button></div></div>
${S.settings().prices ? `<label class="small quiet" style="text-align:center">${t('forOne', { x: oneOf(it) })}<input class="price" style="display:block;margin:4px auto 0;color:var(--ink)" data-k="${k}" inputmode="decimal" autocomplete="off" placeholder="${last ? fmt(last) : esc(S.settings().money)}" value="${esc(p)}"></label>` : ''}</div>`; }).join('')}</main>
<footer><button class="main" data-a="save">${t('putShelf')}</button></footer>`,
    on: {
      fewer: (el) => { const r = rows[el.dataset.k]; r.n = Math.max(1, r.n - 1); paint(); },
      extra: (el) => { rows[el.dataset.k].n += 1; paint(); },
      save: () => {
        const made = S.log(rows.map(({ it, n, p }) => { const paid = num(p), last = S.pricesOf(it.id).at(-1)?.p, price = paid > 0 ? paid : last; return { i: it.id, t: 'buy', q: round3(n * it.pack), ...(price ? { p: price } : {}) }; }));
        ui.ticked.clear(); ui.tab = 'home'; close();
        toast(t('onShelfN', { n: rows.length }), () => S.unlog(made));
      },
    },
    input: (el) => { rows[el.dataset.k].p = el.value; },
  });
}

/* one item, month by month */
function historySheet(id) {
  const it = S.item(id);
  let draft = '';
  const what = (e) => (e.t === 'use' ? `${t('usedLabel')} ${amount(e.q, it)}` : e.t === 'buy' ? `${t('boughtLabel')} ${amount(e.q, it)}` : e.t === 'price' ? t('newPrice') : `${t('counted')} \u2066${e.q > 0 ? '+' : '−'}${amount(Math.abs(e.q), it)}\u2069`);
  open({
    label: named(it),
    html: () => {
      const rows = [0, 1, 2, 3, 4, 5].map((k) => month(ui.back + k)).filter((p, k) => !k || touched(id, p));
      const list = inMonth(id, month(ui.back)).slice().reverse();
      const show = S.settings().prices;
      return `<div class="top"><span style="width:84px">${pic(it)}</span><div style="flex:1"><h2 style="font-size:24px">${label(it)}</h2>${show ? `<p class="quiet small">${t('priceFor', { x: oneOf(it) })}</p>` : ''}</div>${round('x', t('close'), 'close')}</div>
<div class="months ${show ? '' : 'two'}"><span class="quiet small">${t('month')}</span><span class="quiet small">${t('usedLabel')}</span>${show ? `<span class="quiet small">${t('price')}</span>` : ''}${rows.map((p, k) => { const c = compare(id, p.to).now, z = k ? '' : 'class="now"'; return `<span ${z}>${cap(p.name)}</span><span ${z}>${amount(used(id, p), it)}</span>${show ? `<span ${z}>${c ? money(c) : '–'}</span>` : ''}`; }).join('')}</div>
${show ? `<div style="display:flex;align-items:center;gap:10px;margin:8px 0 16px"><label for="np" style="flex:1;font-weight:500">${t('paidNew')}</label><input id="np" class="price" inputmode="decimal" autocomplete="off" placeholder="${esc(S.settings().money)}" value="${esc(draft)}"><button class="main" style="width:auto;min-height:52px;font-size:16px" data-a="save">${t('save')}</button></div>` : ''}
${list.map((e) => `<div class="entry"><span class="quiet" style="width:56px">${dayName(e.at)}</span><span>${what(e)}</span>${e.p && show ? `<span class="quiet">${money(e.p)}</span>` : ''}<button data-a="drop" data-id="${e.id}" aria-label="${t('deleteEntry')}">${icon('x')}</button></div>`).join('')}`;
    },
    on: {
      save: () => { const p = num(draft); if (p > 0) { S.log([{ i: id, t: 'price', p }]); draft = ''; paint(); } },
      drop: (el) => { const e = S.entriesOf(id).find((x) => x.id === el.dataset.id); if (!e) return; S.removeEntry(e); paint(); toast(t('entryDeleted'), () => { S.log([{ ...e, id: S.uid() }]); if (layer) paint(); }); },
    },
    input: (el) => { draft = el.value; },
  });
}

/* the phones and tablets to choose from */
function devicePage() {
  const mini = (id) => { const m = measure(id, S.settings().turned, 118, 84, 0.2); return `<span class="mini" style="width:${m.width}px;height:${m.height}px"><span class="phone" ${marksOf(m)} style="${styleOf(m, S.settings().frame)}"><span class="screen"><span class="bar"></span><img src="img/${DEVICES[id].tablet ? 'orange' : 'tomato'}.webp" alt=""></span></span></span>`; };
  const group = (tablet) => `<div class="devices">${Object.keys(DEVICES).filter((id) => !!DEVICES[id].tablet === tablet).map((id) => `<button data-a="set" data-k="device" data-v="${id}" aria-pressed="${S.settings().device === id}">${mini(id)}<b>${deviceName(id)}</b></button>`).join('')}</div>`;
  const label = { black: t('black'), silver: colourName(4), grey: colourName(4), gold: colourName(0), red: colourName(1), green: colourName(2), blue: colourName(3) };
  const dots = (k, list) => `<div class="dots">${Object.keys(list).map((c) => `<button data-a="set" data-k="${k}" data-v="${c}" aria-label="${label[c]}" aria-pressed="${S.settings()[k] === c}"><i style="background:${list[c]}"></i></button>`).join('')}</div>`;
  const flip = (k, l) => `<button class="flip-row" data-a="toggle" data-k="${k}" role="switch" aria-checked="${!!S.settings()[k]}"><span>${l}</span><i class="switch"></i></button>`;
  open({
    page: true, label: t('device'),
    html: () => `<header>${round('back', t('back'), 'close')}<h1>${t('device')}</h1></header><main>
<h2 class="head">${t('phones')}</h2>${group(false)}
<h2 class="head">${t('tablets')}</h2>${group(true)}
<div class="card" style="margin-top:18px">${DEVICES[S.settings().device]?.tablet && !DEVICES[S.settings().device].lying ? flip('turned', t('turn')) : ''}${flip('beside', t('sideScreens'))}
<div class="set"><span>${t('frame')}</span>${dots('frame', FRAMES)}</div><div class="set"><span>${t('backdrop')}</span>${dots('backdrop', BACKDROPS)}</div></div></main>`,
    on: {}, again: true,
  });
}
async function backup() {
  const filename = `mouna-${new Date().toLocaleDateString('en-CA')}.json`, data = S.backup();
  try {
    if (window.claude?.use) { const d = await claude.use('downloads'); if (!d) throw 0; await d.save({ filename, data }); }
    else { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([data], { type: 'application/json' })), download: filename }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  } catch { toast(t('backupFail')); }
}
function theme() {
  const t = S.settings().theme, root = document.documentElement;
  if (t === 'auto') { if (root.dataset.mine) { delete root.dataset.theme; delete root.dataset.mine; } } else { root.dataset.theme = t; root.dataset.mine = 1; }
}

/* ---------- taps ---------- */
const acts = {
  tab: (el) => go(el.dataset.k),
  add: addPage, bought: boughtPage, backup, device: devicePage,
  set: (el) => { const { k, v } = el.dataset; S.saveSettings({ [k]: k === 'ahead' ? +v : v }); if (layer?.again) refocus(el); },
  toggle: (el) => { S.saveSettings({ [el.dataset.k]: !S.settings()[el.dataset.k] }); if (layer?.again) refocus(el); },
  demo: () => { ui.ticked.clear(); if (S.status.demo) S.stopDemo(); else S.startDemo(demoHouse()); go('home'); },
  erase: () => { if (!ui.sure) { ui.sure = true; render(); return; } S.eraseAll(); go('home'); },
  use: (el) => useSheet(el.dataset.id),
  history: (el) => historySheet(el.dataset.id),
  tick: (el) => { const k = el.dataset.k; ui.ticked.has(k) ? ui.ticked.delete(k) : ui.ticked.add(k); render(); $(`[data-k="${k}"]`)?.focus({ preventScroll: true }); },
  next: () => { ui.next = true; render(); },
  older: () => { ui.back += 1; render(); }, newer: () => { ui.back = Math.max(0, ui.back - 1); render(); },
  close: () => { layer?.leave?.(); close(); },
  copy: async () => {
    const list = shelf().map((it) => ({ it, ...toBuy(it) }));
    const now = list.filter((x) => x.now).map((x) => `- ${label(x.it)}: ${packs(x.now, x.it)}`), next = list.filter((x) => x.next).map((x) => `- ${label(x.it)}: ${packs(x.next, x.it)}`);
    const plain = Object.assign(document.createElement('textarea'), { innerHTML: [now.length ? t('copyHead') + '\n' + now.join('\n') : '', next.length ? t('forMonth', { m: month(-1).name }) + '\n' + next.join('\n') : ''].filter(Boolean).join('\n\n') }).value;
    try { await navigator.clipboard.writeText(plain); toast(t('copied')); } catch { toast(t('copyFail')); }
  },
};
function refocus({ dataset: { k, v } }) { paint(); $(`#over [data-k="${k}"]${v ? `[data-v="${v}"]` : ''}`)?.focus({ preventScroll: true }); }
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const a = el.dataset.a;
  (layer?.on?.[a] || acts[a])?.(el);
});
document.addEventListener('input', (e) => { if (layer && e.target.closest('#over')) layer.input?.(e.target); });
document.addEventListener('focusin', (e) => { if (e.target.matches('#over input:not([type=file]):not([type=search])')) e.target.select?.(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && layer) acts.close();
  if (e.key === 'Enter' && e.target.matches('#over input:not([type=search]),#view input')) { e.preventDefault(); e.target.blur(); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && !layer) render(); });

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.matches('[data-lang]')) S.saveSettings({ lang: el.value });
  if (el.matches('[data-set=start]')) { const d = Math.round(num(el.value)); el.value = d >= 1 && d <= 28 ? d : 1; S.saveSettings({ start: +el.value }); }
  if (el.matches('[data-set=money]')) { el.value = el.value.trim() || 'DH'; S.saveSettings({ money: el.value }); }
  if (el.matches('[data-restore]') && el.files[0]) el.files[0].text().then((text) => { S.restore(text); go('home'); toast(t('backupOpened')); }).catch(() => toast(t('backupBad')));
});

/* ---------- on a computer: the app inside a phone, its other pages on the phones beside it ---------- */
const handheld = navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
const room = matchMedia('(min-width:600px) and (min-height:480px)'), wide = { get matches() { return !handheld && room.matches; } };
let trio = false, beside = '';
function sides() {
  if (!trio) return;
  const mine = S.items().length > 0;
  const keep = { ...ui };
  const others = TABS.filter((k) => k !== 'settings' && k !== (mine ? ui.tab : 'home'));
  const draw = () => document.querySelectorAll('.side').forEach((el, i) => {
    const k = others[i];
    Object.assign(ui, { back: 0, next: true, ticked: new Set() });
    el.innerHTML = `<div class="phone" ${beside} inert><div class="screen">${bar()}<div class="app"><div class="view">${views[k]()}</div><nav class="tabs">${TABS.map((x) => `<button ${x === k ? 'aria-current="page"' : ''}>${icon(x)}<span>${t(x)}</span></button>`).join('')}</nav></div></div></div><button class="cover" data-a="tab" data-k="${k}" aria-label="${t(k)}"></button>${mine ? '' : `<p>${t('example')}</p>`}`;
  });
  if (mine) draw(); else S.pretend(demoHouse(), draw);
  Object.assign(ui, keep);
}
const bar = () => `<div class="bar" aria-hidden="true"><b>${clock()}</b><i></i></div>`;
/** Size the chosen device to the window, and see if two phones fit beside it. */
function fit() {
  const on = wide.matches, root = document.documentElement, now = S.settings(), main = $('.main-phone'), bars = $('#bar');
  root.classList.toggle('desk', on);
  $('#screen').style.setProperty('--text', now.text === 'l' ? 1.14 : 1);
  $('#screen').style.setProperty('--pics', { s: '76px', m: '102px', l: '150px' }[now.pics] || '102px');
  if (!on) { trio = false; root.classList.remove('trio'); main.removeAttribute('style'); bars.innerHTML = ''; return; }
  const high = innerHeight - 56, m = measure(now.device, now.turned, high, innerWidth - 56);
  main.style.cssText = styleOf(m, now.frame);
  Object.assign(main.dataset, { cam: m.d.cam, extra: m.d.extra || '' });
  main.toggleAttribute('data-over', m.over);
  const phone = m.d.w > 560 ? 'everyday' : now.device, tall = Math.min(high * 0.82, m.d.w > 560 ? 720 : 1e4);
  const s = measure(phone, false, tall, Math.max(150, (innerWidth - m.width - 120) / 2)), free = innerWidth - m.width - 2 * s.width;
  trio = !!now.beside && free >= 119 && s.width >= 215;
  beside = `${marksOf(s)} style="${styleOf(s, now.frame)}"`;
  root.classList.toggle('trio', trio);
  $('#stage').style.gap = Math.min(84, free / 4) + 'px';
  root.style.setProperty('--stage', BACKDROPS[now.backdrop] || BACKDROPS.green);
  root.style.setProperty('--on-stage', now.backdrop === 'black' ? '#fff' : '#171a19');
  bars.innerHTML = bar();
  const pick = $('#pick'), roomy = (innerWidth - m.width) / 2 > 190;
  pick.innerHTML = icon('device') + (roomy ? `<span>${deviceName(now.device)}</span>` : '');
  pick.setAttribute('aria-label', t('device') + ': ' + deviceName(now.device));
}
let fitTimer;
addEventListener('resize', () => { fit(); clearTimeout(fitTimer); fitTimer = setTimeout(() => { if (S.status.ready) render(); }, 150); });
setInterval(() => { if (wide.matches) document.querySelectorAll('.bar b').forEach((b) => { b.textContent = clock(); }); }, 20000);

let speaking = Promise.resolve();
S.onChange(() => {
  theme(); fit(); render();
  speaking = useLang(S.settings().lang).then((fresh) => { if (fresh) { fit(); render(); if (layer) paint(); } });
});
await useLang(S.savedLang()).catch(() => {});
fit();
S.start();
if ('serviceWorker' in navigator && window.top === window && !window.claude) navigator.serviceWorker.register('sw.js').catch(() => {});
