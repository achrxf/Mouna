import { t, useLang, LANGS, lang, shelfName, colourName, nameOf, noun, unitName, unitFrom, fmt, dayName, clock, cap, deviceName, fmtMoney, whenName, letter } from './i18n.js';
import { CATALOG, BY_ID, SHELVES, SHAPES, COLOURS } from './catalog.js';
import * as S from './store.js';
import { DEVICES, FRAMES, BACKDROPS, measure, styleOf, marksOf } from './devices.js';
import { demoHouse } from './demo.js';
import { readLink } from './share.js';
import { qrcode } from './lib/qrcode.js';
import { month, used, toBuy, per, soldBy, compare, total, cost, moved, priceNow, guess, touched, inMonth, priceAt, daysLeft, useWithin, autoDue, usedOften, lastTime, months } from './plan.js';
import { tour } from './tour.js';

const $ = (q, root = document) => root.querySelector(q);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (s) => { const v = parseFloat(String(s).replace(',', '.').replace(/[^\d.]/g, '')); return v >= 0 ? Math.round(v * 1000) / 1000 : NaN; };
const money = (n) => `\u2066${fmtMoney(n)} ${esc(S.settings().money)}\u2069`;
// inside the Android app: what a page cannot do by itself (android/src)
const droid = window.MounaAndroid;
const buzz = () => { try { navigator.vibrate?.(8); } catch { /* not every phone can */ } };
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const round3 = (n) => Math.round(n * 1000) / 1000;

const PATHS = {
  home: 'M4 11L12 4L20 11V20H14V14H10V20H4Z', buy: 'M4 5H6L8 15H18L20 8H7M9 19.5H9.01M17 19.5H17.01', log: 'M5 6H19V20H5ZM5 10.5H19M9 3.5V7.5M15 3.5V7.5',
  settings: 'M4 8H13M19 8H20M4 16H5M11 16H20M16 5.5V10.5M8 13.5V18.5', device: 'M7 3.5H17V20.5H7ZM11 17.5H13',
  share: 'M9 11.5a3.25 3.25 0 1 0 0-6.5a3.25 3.25 0 0 0 0 6.5M3 19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5.3a3.2 3.2 0 0 1 0 6.2M17.7 14.3c2.2.7 3.6 2.6 3.6 5.2',
  list: 'M5 7H19M5 12H19M5 17H13', learn: 'M12 7C10 5.3 7 5 4 5.5V18.5C7 18 10 18.3 12 20C14 18.3 17 18 20 18.5V5.5C17 5 14 5.3 12 7ZM12 7V20', look: 'M12 4a8 8 0 1 0 0 16ZM12 4a8 8 0 0 1 0 16', data: 'M12 4V14M7.5 10L12 14.5L16.5 10M5 19.5H19',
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
const oneOf = (it) => (it.word ? esc(noun(it.word)) : unit(1, soldBy(it.unit)).trim());
// a product keeps its English name until someone renames it, so it follows the language
const named = (it) => (it.pic && BY_ID[it.pic] && it.name === BY_ID[it.pic].name ? nameOf(it.pic) || it.name : it.name);
const label = (it) => esc(named(it));

/* ---------- pictures ---------- */
function pic(it) {
  const photo = S.photoOf(it);
  if (photo) return `<span class="pic photo"><img src="${esc(photo)}" alt="" loading="lazy"></span>`;
  if (it.pic && BY_ID[it.pic]) return `<span class="pic"><img src="img/${it.pic}.webp" alt="" loading="lazy"></span>`;
  const shape = SHAPES[it.shape] ? it.shape : 'jar', colour = COLOURS[it.colour] ? it.colour : 'D9A441', s = SHAPES[shape];
  const size = Math.min(12.5, (s.wide * 74) / (Math.max(2, [...named(it)].length) * 0.6));
  return `<span class="pic"><img src="img/own/${shape}-${colour}.webp" alt="" loading="lazy">${size > 4 || it.big ? `<span data-print style="top:${s.top}%;font-size:${size}cqw;color:${COLOURS[colour]}">${label(it)}</span>` : ''}</span>`;
}

/* ---------- pages ---------- */
const ui = { tab: 'home', back: 0, ticked: new Set(), next: false, side: 'use', find: '' };
const TABS = ['home', 'buy', 'log', 'settings'];
const shelf = () => S.items().sort((a, b) => (S.settings().order === 'name' ? named(a).localeCompare(named(b), lang()) : (a.made || 0) - (b.made || 0)));

const views = {
  home() {
    const list = shelf(), look = S.status.look;
    if (!list.length) return S.status.house ? emptyMouna() : welcome();
    const seen = list.map((it) => { const w = useWithin(it); return { it, low: toBuy(it).low, fast: w !== null && w <= 2 ? w : null }; }), order = S.settings().order;
    if (order === 'low') seen.sort((a, b) => (b.fast !== null) - (a.fast !== null) || b.low - a.low);
    const low = seen.filter((x) => x.low).length;
    const under = ({ it, fast }) => (fast !== null ? (fast > 0 ? t('useWithin', { n: fast }) : t('useNow')) : S.left(it.id) ? t('left', { n: amount(S.left(it.id), it) }) : t('finished'));
    const tile = ({ it, low, fast }) => `<button data-a="${look ? 'history' : 'use'}" data-id="${it.id}" data-name="${esc(norm(named(it)))}">${pic(it)}<b>${label(it)}</b><small class="${low || fast !== null ? 'low' : ''}">${under({ it, fast })}</small></button>`;
    const kinds = [...SHELVES, ''], kind = (it) => BY_ID[it.pic]?.shelf || '';
    return `${houses()}<div class="top"><h1>${cap(month().name)}</h1>${demoChip()}${S.status.house || (S.status.demo && S.settings().text === 'l') ? '' : round('share', t('share'), 'share')}${look ? '' : round('plus', t('addItems'), 'add')}</div>
${low ? `<button class="quiet hint" data-a="tab" data-k="buy">${t('soon', { n: low })}</button>` : `<p class="quiet">${t('enough')}</p>`}${problem()}${houseNote()}
${list.length > 12 ? `<input class="search home-search" type="search" data-find placeholder="${t('search')}" aria-label="${t('search')}" autocomplete="off" value="${esc(ui.find)}">` : ''}
${order === 'kind' ? kinds.map((k) => { const some = seen.filter((x) => kind(x.it) === k); return some.length ? `<div class="kind"><h2>${k ? shelfName(k) : t('other')}</h2><div class="shelf">${some.map(tile).join('')}</div></div>` : ''; }).join('') : `<div class="shelf">${seen.map(tile).join('')}</div>`}
${look || !list.some((it) => S.left(it.id)) ? '' : `<div class="float"><button class="main" data-a="quick">${t('quickAsk')}</button></div>`}`;
  },
  buy() {
    const look = S.status.look, show = S.settings().prices, aisle = (x) => { const k = SHELVES.indexOf(BY_ID[x.it.pic]?.shelf); return k < 0 ? 99 : k; }, list = shelf().map((it) => ({ it, ...toBuy(it) })).sort((a, b) => aisle(a) - aisle(b));
    const now = list.filter((x) => x.now), next = list.filter((x) => x.next), also = S.extras(), p = month(), after = month(-1);
    const late = (p.to - Date.now()) / 864e5 <= S.settings().ahead, open = ui.next || late;
    const line = (key, art, name, sub, end) => { const inside = `${art}<div><b>${name}</b><span class="quiet small">${sub}</span></div>${end ? `<span class="quiet small">${end}</span>` : ''}`; return look ? `<div class="row">${inside}</div>` : `<button class="row" data-a="tick" data-k="${key}" aria-pressed="${ui.ticked.has(key)}">${inside}<span class="tick">${icon('check')}</span></button>`; };
    const worth = (it, n) => (show && guess(it, n) ? money(guess(it, n)) : '');
    const row = ({ it }, n, k) => line(k + ':' + it.id, pic(it), label(it), packs(n, it), worth(it, n));
    const extra = (x) => { const it = x.i && S.item(x.i); return it ? line('also:' + x.id, pic(it), label(it), packs(x.n, it), worth(it, x.n)) : line('also:' + x.id, pic({ name: x.name || '', shape: 'bag', colour: 'DADBDC' }), esc(x.name), '', ''); };
    const all = [...now.map((x) => ['now:' + x.it.id, x.it, x.now]), ...(open ? next.map((x) => ['next:' + x.it.id, x.it, x.next]) : []), ...also.filter((x) => x.i && S.item(x.i)).map((x) => ['also:' + x.id, S.item(x.i), x.n])];
    const here = new Set([...all.map(([k]) => k), ...also.map((x) => 'also:' + x.id)]), n = [...ui.ticked].filter((k) => here.has(k)).length, count = n ? all.filter(([k]) => ui.ticked.has(k)) : all, sum = count.reduce((a, [, it, q]) => a + guess(it, q), 0), none = new Set(count.filter(([, it]) => !priceNow(it.id)).map(([, it]) => it.id)).size;
    const worthOf = (l) => (show ? l.reduce((a, x) => a + guess(x.it, x.next), 0) : 0);
    const any = now.length || next.length || also.length;
    return `${houses()}<div class="top"><h1>${t('toBuy')}</h1>${demoChip()}${any ? round('copy', t('copyList'), 'copy') : ''}${look ? '' : round('plus', t('addToList'), 'extra')}</div>${houseNote()}
${now.length ? `<div class="rows">${now.map((x) => row(x, x.now, 'now')).join('')}</div>` : `<p class="quiet" style="margin-top:6px">${list.length ? t('nothingMissing', { m: after.name }) : t('listEmpty')}</p>`}
${also.length ? `<h2 style="margin:22px 0 4px">${t('alsoBuy')}</h2><div class="rows">${also.map(extra).join('')}</div>` : ''}
${next.length ? (open ? `<div class="bill" style="margin:22px 0 0;padding:0 0 4px"><h2>${t('forMonth', { m: after.name })}</h2>${worthOf(next) ? `<span class="quiet small">≈ ${money(worthOf(next))}</span>` : ''}</div><div class="rows">${next.map((x) => row(x, x.next, 'next')).join('')}</div>` : `<button class="plain" data-a="next" style="margin-top:10px">${t('seeList', { m: after.name })}</button>`) : ''}
${any && !(look && !show) ? `<div class="dock">${show && all.length ? `<div class="bill"><span>${t('total')}</span><b>${sum ? `≈ ${money(sum)}` : '–'}</b></div>${none ? missing(none) : ''}` : ''}${look ? '' : `<button class="main" data-a="bought" ${n ? '' : 'disabled'}>${n ? t('boughtThese', { n }) : t('tickBought')}</button>`}</div>` : ''}`;
  },
  log() {
    const side = ui.side, show = S.settings().prices, p = month(ui.back), q = month(ui.back + 1), sum = total(p, side), before = total(q, side);
    const list = shelf().map((it) => ({ it, n: moved(it.id, p, side), worth: cost(it, p, side) })).filter((x) => x.n > 0).sort((a, b) => (show && b.worth - a.worth) || b.n / b.it.need - a.n / a.it.need);
    const none = list.filter((x) => !priceAt(x.it.id, p.to)).length, priced = list.length > none;
    return `${houses()}<div class="top"><h1>${cap(p.name)}${p.year === new Date().getFullYear() ? '' : ' ' + p.year}</h1>${demoChip()}</div>${houseNote()}
${bars(side)}
<div class="seg" style="margin-top:14px">${[['use', t('usedLabel')], ['buy', t('boughtLabel')]].map(([k, l]) => `<button data-a="side" data-k="${k}" aria-pressed="${side === k}">${l}</button>`).join('')}</div>
${show && list.length ? `<div class="totals"><span class="quiet">${t('total')}</span><p class="sum">${priced ? money(sum) : '–'}</p>${side === 'buy' && S.settings().budget > 0 ? `<div class="meter ${sum > S.settings().budget ? 'over' : ''}"><i style="width:${Math.min(100, (sum / S.settings().budget) * 100)}%"></i></div><p class="quiet small">${t('budget')}: ${t('ofBudget', { x: money(sum), y: money(S.settings().budget) })}</p>` : before ? `<p class="quiet small">${t('wasMonth', { m: cap(q.name), x: money(before) })}</p>` : ''}${priced ? (none ? missing(none) : '') : `<p class="quiet small">${t('totalNone')}</p>${S.status.look ? '' : `<button class="main soft" data-a="prices">${t('addPrices')}</button>`}`}</div>` : ''}
<div class="rows" style="margin-top:10px">${list.map(({ it, n, worth }) => {
      const c = compare(it.id, p.to), d = c.was ? c.now - c.was : 0;
      return `<button class="row" data-a="history" data-id="${it.id}">${pic(it)}<div><b>${label(it)}</b><span class="quiet small">${amount(n, it) || fmt(n)}</span></div><div class="end">${!show ? '' : c.now ? `<b style="font-size:16px">${money(worth)}</b><span class="small ${d > 0 ? 'low' : d < 0 ? 'good' : 'quiet'}">${d ? `${d > 0 ? '▲' : '▼'} \u2066${fmtMoney(c.was)} → ${fmtMoney(c.now)}\u2069` : `${money(c.now)}${oneOf(it) ? ' / ' + oneOf(it) : ''}`}</span>` : `<span class="quiet small">${t('noPrice')}</span>`}</div></button>`;
    }).join('') || `<p class="quiet" style="margin-top:8px">${t('nothingLogged', { m: p.name })}</p>`}</div>`;
  },
  settings() {
    const now = S.settings(), web = S.mounas().length + (S.myShare() ? 1 : 0);
    const cell = (act, ic, l, more = '') => `<button class="cell" data-a="${act}">${icon(ic)}<span>${l}</span><span class="quiet">${more}</span>${icon('next')}</button>`;
    return `<div class="top"><h1>${t('settings')}</h1>${demoChip()}</div>
<div class="cells">${cell('learn', 'learn', t('tutorial'), fresh() ? `<em>${t('isNew')}</em>` : '')}</div>
<div class="cells">${cell('share', 'share', t('share'), web || '')}</div>
<div class="cells">${cell('look', 'look', t('look'))}
<label class="cell">${icon('globe')}<span>${t('language')}</span><select data-lang aria-label="${t('language')}">${tongues(now.lang, true)}</select></label>
${wide.matches ? cell('device', 'device', t('device'), deviceName(now.device)) : ''}</div>
<div class="cells">${cell('shopping', 'buy', t('shopping'))}${now.prices && S.items().length && !S.status.look ? cell('prices', 'list', t('showPrices')) : ''}</div>
${S.status.house ? '' : `<div class="cells">${cell('data', 'data', t('data'))}</div>`}`;
  },
};
const missing = (n) => (S.status.look ? `<p class="quiet small">${t('withoutPrice', { n })}</p>` : `<button class="missing" data-a="prices">${t('withoutPrice', { n })}<u>${t('addPrices')}</u></button>`);
/* one bar for each month; the chosen one is dark */
function bars(side) {
  const list = months(side);
  if (list.length < 2) return '';
  const size = (m) => m.worth || m.share, top = Math.max(...list.map((m) => (list.some((x) => x.worth) ? m.worth : m.share))) || 1, priced = list.some((x) => x.worth);
  return `<div class="bars" role="group" aria-label="${t('month')}">${list.map((m) => `<button data-a="back" data-k="${m.back}" aria-pressed="${m.back === ui.back}" aria-label="${cap(m.p.name)}${m.worth ? ', ' + money(m.worth) : ''}"><i style="height:${Math.round(Math.max(4, ((priced ? m.worth : size(m)) / top) * 84))}px"></i><span>${letter(m.p.from, m.p.name)}</span></button>`).join('')}</div>`;
}
/* whose Mouna is open */
const houses = () => { const all = S.mounas(); return all.length && !S.status.demo ? `<div class="chips houses">${[{ id: '', name: t('myMouna'), open: !S.status.house }, ...all].map((o) => `<button data-a="house" data-k="${o.id}" aria-pressed="${!!o.open}">${esc(o.name)}${o.news ? '<i class="dot"></i>' : ''}</button>`).join('')}</div>` : ''; };
const houseNote = () => { const o = S.mounas().find((x) => x.open); return o ? `<p class="quiet small">${o.write ? t('writeToo') : t('lookOnly')}${o.at ? `. ${t('updatedAt', { x: whenName(o.at) })}` : ''}</p>` : ''; };
function emptyMouna() {
  const o = S.mounas().find((x) => x.open), line = S.lineOf(o.id);
  const say = o.gone ? t('wasStopped') : line?.found ? t('listEmpty') : line?.missing && line.live ? t('notFound') : t('looking');
  return `${houses()}<div class="empty"><h1>${esc(o.name)}</h1><p class="quiet">${say}</p>${o.write && line?.found ? `<button class="main" data-a="add">${t('chooseItems')}</button>` : ''}${o.gone || line?.missing ? `<button class="main soft" data-a="dropHouse" data-k="${o.id}">${t('leaveHouse')}</button>` : ''}</div>`;
}
const demoChip = () => (S.status.demo ? `<button class="chip" data-a="demo" aria-label="${t('stopDemo')}">${t('demo')}${icon('x')}</button>` : '');
const problem = () => (S.status.problem ? `<p class="note">${t(S.status.problem)}</p>` : '');
const welcome = () => `${houses()}<div class="empty"><div class="trio">${['tomato', 'milk', 'couscous'].map((id) => pic({ pic: id })).join('')}</div>
<h1>${t('whatKeep')}</h1><p class="quiet">${t('tapPictures')}</p>
<button class="main" data-a="add">${t('chooseItems')}</button><button class="main soft" style="margin-top:0" data-a="tour">${t('showMe')}</button><button class="plain" data-a="data">${t('haveBackup')}</button>${tongue(lang())}</div>`;
const tongue = (now, auto = false) => `<label class="tongue">${icon('globe')}<select data-lang aria-label="${t('language')}">${tongues(now, auto)}</select></label>`;
const tongues = (now, auto) => `${auto ? `<option value="auto" ${now === 'auto' ? 'selected' : ''}>${t('auto')}</option>` : ''}${Object.entries(LANGS).map(([k, l]) => `<option value="${k}" ${k === now ? 'selected' : ''}>${l}</option>`).join('')}`;

function render() {
  const view = $('#view'), y = view.scrollTop, at = document.activeElement;
  if (!S.status.ready) return;
  if (at?.matches('#view input:not([type=file])')) return; // someone is typing: the page is drawn again when they finish
  if (ui.back && !S.items().length) ui.back = 0;
  const back = at?.matches('#view [data-a]') && `#view [data-a="${at.dataset.a}"]` + ['k', 'v', 'id'].map((k) => (at.dataset[k] ? `[data-${k}="${at.dataset[k]}"]` : '')).join('');
  view.innerHTML = views[ui.tab]();
  if (ui.find && ui.tab === 'home') filterShelf();
  view.scrollTop = y;
  if (back) $(back)?.focus({ preventScroll: true });
  $('.tabs').innerHTML = TABS.map((k) => `<button data-a="tab" data-k="${k}" ${k === ui.tab ? 'aria-current="page"' : ''}>${icon(k)}<span>${t(k)}</span></button>`).join('');
  awake(); badge(); tour.place();
}
/* keep the screen on while shopping, and show on the app's icon how many things to buy */
let lamp = null;
async function awake() {
  const want = ui.tab === 'buy' && ui.ticked.size > 0 && !S.status.demo && !document.hidden;
  if (droid) { droid.awake(want); return; }
  try { if (want && !lamp) { lamp = navigator.wakeLock ? await navigator.wakeLock.request('screen') : null; lamp?.addEventListener('release', () => { lamp = null; }); } else if (!want && lamp) await lamp.release(); } catch { lamp = null; }
}
let badged = -1;
function badge() {
  if (S.status.demo || S.status.house || !navigator.setAppBadge) return;
  const n = S.items().filter((it) => toBuy(it).low).length;
  if (n !== badged) { badged = n; (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); }
}
/* ticks survive a closed app */
const TICKS = 'mouna.ticks';
function keepTicks() { if (!S.status.demo) try { localStorage.setItem(TICKS, JSON.stringify([S.status.house, ...ui.ticked])); } catch { /* only for this visit */ } }
function loadTicks() { try { const [h, ...k] = JSON.parse(localStorage.getItem(TICKS)) || ['']; ui.ticked = new Set(h === S.status.house ? k : []); } catch { ui.ticked = new Set(); } }
/* let the days pass for what goes down by itself */
function settle() { if (S.status.demo || S.status.look || !S.status.ready) return; const due = autoDue(); if (due.length) S.log(due); }

function go(tab) {
  if (tab !== ui.tab && !calm.matches) $('#view').animate([{ opacity: 0.2, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.32,.72,0,1)' });
  document.activeElement?.blur?.(); ui.tab = tab; ui.back = 0; ui.sure = false; ui.find = ''; render(); $('#view').scrollTop = 0; }

/* ---------- layers: one sheet or page at a time ---------- */
let layer = null, came = null;
function open(next) { if (!layer) came = document.activeElement?.closest('[data-a]')?.dataset; layer = next; $('#toast').className = ''; paint(false); }
function paint(still = true) {
  if (layer?.live) layer.shown = layer.html();
  const over = $('#over');
  const y = $('.sheet,.page main', over)?.scrollTop || 0;
  over.className = layer ? 'on' + (still ? ' still' : '') : '';
  over.innerHTML = layer ? (layer.page ? `<div class="page" role="dialog" aria-modal="true" aria-label="${esc(layer.label)}">${layer.html()}</div>` : `<div class="scrim" data-a="close"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(layer.label)}">${layer.html()}</div>`) : '';
  $('#app').inert = !!layer;
  const box = $('.sheet,.page main', over);
  if (box && still) box.scrollTop = y;
  if (layer && !still) $('button:not(.scrim)', over)?.focus({ preventScroll: true });
}
/* the sheet leaves the way it came; what comes next does not wait for it */
function leave() {
  const node = $('#over .sheet, #over .page'), ghost = $('#ghost');
  if (!node || calm.matches || tour.on) return;
  const scrim = document.createElement('div');
  scrim.className = 'scrim'; scrim.style.animation = 'none';
  const from = node.style.transform || 'none', top = node.scrollTop;
  node.style.animation = 'none';
  ghost.replaceChildren(...(node.matches('.sheet') ? [scrim, node] : [node]));
  node.scrollTop = top;
  scrim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' });
  node.animate([{ transform: from }, { transform: 'translateY(100%)' }], { duration: 280, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'forwards' }).finished.then(() => node.remove(), () => {}).finally(() => scrim.remove());
}
function close() {
  leave();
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

const lasts = (it) => { const n = Math.round(daysLeft(it)); return n >= 1 && n <= 99 ? ` · ${t('lasts', { n })}` : ''; };
const dateOf = (at) => new Date(at).toLocaleDateString('en-CA');
/* log what was used, or add what was bought */
function useSheet(id) {
  const it = S.item(id);
  const have = S.left(id);
  const today = dateOf(Date.now()), st = { mode: have ? 'use' : 'buy', q: 0, day: today, price: '' };
  const reset = () => { st.q = st.mode === 'use' ? Math.min(it.step, have) : it.pack; };
  reset();
  const dayWord = () => (!st.day || st.day === today ? t('today') : dayName(+new Date(st.day + 'T12:00')));
  const by = () => (st.mode === 'use' ? it.step : it.pack);
  const set = (q) => { st.q = Math.max(0, round3(st.mode === 'use' ? Math.min(have, q) : q)); $('#amount').value = fmt(st.q); };
  open({
    label: named(it),
    html: () => `<div class="grab" style="display:flex;justify-content:flex-end">${round('x', t('close'), 'close')}</div>
<div class="hero">${pic({ ...it, big: 1 })}<h2>${label(it)}</h2><p class="quiet">${have ? t('left', { n: amount(have, it) }) + lasts(it) : t('finished')}</p></div>
<div class="count"><button class="round big" data-a="less" aria-label="${t('less')}">${icon('minus')}</button><label>${st.mode === 'use' ? t('usedLabel') : t('boughtLabel')}<input id="amount" inputmode="decimal" autocomplete="off" value="${fmt(st.q)}">${it.unit && it.unit !== 'pcs' ? esc(unitName(it.unit)) : '&nbsp;'}</label><button class="round big" data-a="more" aria-label="${t('more')}">${icon('plus')}</button></div>
<div class="fields" style="margin:0 0 16px;align-items:flex-end;justify-content:center"><label class="day"><span id="dayname">${dayWord()}</span><input type="date" data-f="day" aria-label="${t('when')}" max="${today}" value="${st.day}"></label>${st.mode === 'buy' && S.settings().prices ? `<label class="field">${t('forOne', { x: oneOf(it) })}<input data-f="price" inputmode="decimal" autocomplete="off" placeholder="${priceNow(id) ? fmt(priceNow(id)) : esc(S.settings().money)}" value="${esc(st.price)}"></label>` : ''}</div>
<button class="main" data-a="save">${t('save')}</button>
<div class="pair">${have || st.mode === 'use' ? `<button class="plain" data-a="flip">${st.mode === 'use' ? t('boughtMore') : t('usedSome')}</button>` : ''}<button class="plain" data-a="edit">${t('changeItem')}</button></div>`,
    on: {
      less: () => set(st.q - by()), more: () => set(st.q + by()),
      flip: () => { st.mode = st.mode === 'use' ? 'buy' : 'use'; reset(); paint(); },
      edit: () => editSheet(id),
      save: () => {
        if (st.q > 0) {
          buzz();
          const p = st.mode === 'buy' && (num(st.price) > 0 ? num(st.price) : priceNow(id));
          const made = S.log([{ i: id, t: st.mode, q: st.q, ...(p ? { p } : {}), ...(st.day && st.day !== today ? { at: Math.min(Date.now(), +new Date(st.day + 'T12:00')) } : {}) }]);
          toast(t(st.mode === 'use' ? 'toastUsed' : 'toastAdded', { n: fmt(st.q) + (it.unit && it.unit !== 'pcs' ? ' ' + unitName(it.unit, st.q) : ''), name: named(it) }), () => S.unlog(made));
        }
        close();
      },
    },
    input: (el) => { if (el.dataset.f) { st[el.dataset.f] = el.value; if (el.dataset.f === 'day') $('#dayname').textContent = dayWord(); return; } const v = num(el.value); st.q = Number.isNaN(v) ? 0 : st.mode === 'use' ? Math.min(have, v) : v; },
  });
}

/* the whole day at once: tap the pictures */
function quickPage() {
  const q = {}, last = lastTime(), list = shelf().filter((it) => S.left(it.id)).sort((a, b) => usedOften(b.id) - usedOften(a.id));
  const again = Object.keys(last).filter((id) => S.item(id) && !S.item(id).gone && S.left(id));
  const count = () => Object.values(q).filter((n) => n > 0).length;
  const foot = () => `<button class="main" data-a="save" ${count() ? '' : 'disabled'}>${count() ? t('saveN', { n: count() }) : t('save')}</button>`;
  const show = (id) => { const it = S.item(id), b = $(`.tap[data-id="${id}"]`); b.classList.toggle('on', q[id] > 0); $('.badge', b).textContent = q[id] > 0 ? amount(q[id], it).replace(/&#39;/g, "'") : ''; $('.badge', b).tabIndex = q[id] > 0 ? 0 : -1; $('.page footer').innerHTML = foot(); };
  open({
    page: true, label: t('quickAsk'),
    html: () => `<header>${round('back', t('back'), 'close')}<h1>${t('quickAsk')}</h1></header><main>
${again.length ? `<button class="again" data-a="again">${t('sameAsLast')}</button>` : ''}
<div class="shelf">${list.map((it) => `<div class="tap" data-id="${it.id}"><button data-a="more" data-id="${it.id}" aria-label="${t('more')}, ${label(it)}">${pic(it)}<b>${label(it)}</b><small>${t('left', { n: amount(S.left(it.id), it) })}</small></button><button class="badge" data-a="less" data-id="${it.id}" tabindex="-1" aria-label="${t('less')}, ${label(it)}"></button></div>`).join('')}</div></main><footer>${foot()}</footer>`,
    on: {
      more: ({ dataset: { id } }) => { q[id] = round3(Math.min(S.left(id), (q[id] || 0) + S.item(id).step)); buzz(); show(id); },
      less: ({ dataset: { id } }) => { q[id] = round3(Math.max(0, (q[id] || 0) - S.item(id).step)); show(id); },
      again: () => again.forEach((id) => { q[id] = Math.min(S.left(id), last[id]); show(id); }),
      save: () => { const made = S.log(Object.keys(q).filter((id) => q[id] > 0).map((id) => ({ i: id, t: 'use', q: q[id] }))); buzz(); close(); toast(t('saved'), () => S.unlog(made)); },
    },
  });
}
/* hold a picture: one is used at once */
let held = null, justHeld = 0;
document.addEventListener('pointerdown', (e) => {
  justHeld = 0;
  const el = e.target.closest('#view [data-a=use]');
  if (!el || tour.on || e.button) return;
  const id = el.dataset.id;
  held = { x: e.clientX, y: e.clientY, timer: setTimeout(() => {
    const it = S.item(id), q = Math.min(it.step, S.left(id));
    held = null; justHeld = Date.now();
    if (!q) return;
    buzz();
    const made = S.log([{ i: id, t: 'use', q }]);
    toast(t('toastUsed', { n: fmt(q) + (it.unit && it.unit !== 'pcs' ? ' ' + unitName(it.unit, q) : ''), name: named(it) }), () => S.unlog(made));
  }, 480) };
});
const letGo = () => { clearTimeout(held?.timer); held = null; };
document.addEventListener('pointermove', (e) => { if (held && Math.hypot(e.clientX - held.x, e.clientY - held.y) > 10) letGo(); });
['pointerup', 'pointercancel'].forEach((k) => document.addEventListener(k, () => { if (justHeld) justHeld = Date.now(); letGo(); }));
document.addEventListener('contextmenu', (e) => { if (e.target.closest('#view [data-a=use]')) e.preventDefault(); });

/* pull a sheet down to close it */
let pull = null;
document.addEventListener('pointerdown', (e) => {
  const sheet = e.target.closest('#over .sheet');
  if (!sheet || !e.target.closest('.hero,.top,.grab') || e.target.closest('button,input') || sheet.scrollTop > 0) return;
  pull = { sheet, y: e.clientY, k: sheet.getBoundingClientRect().width / sheet.offsetWidth || 1, at: 0, trail: [[e.timeStamp, e.clientY]] };
  sheet.setPointerCapture(e.pointerId); sheet.getAnimations().forEach((a) => a.cancel()); sheet.style.animation = 'none';
});
document.addEventListener('pointermove', (e) => {
  if (!pull) return;
  const d = (e.clientY - pull.y) / pull.k;
  pull.at = d > 0 ? d : d / 6;
  pull.trail = [...pull.trail.slice(-4), [e.timeStamp, e.clientY]];
  pull.sheet.style.transform = `translateY(${pull.at}px)`;
});
['pointerup', 'pointercancel'].forEach((k) => document.addEventListener(k, (e) => {
  if (!pull) return;
  const { sheet, at, trail } = pull, a = trail[0], b = trail.at(-1), speed = b[0] > a[0] && e.timeStamp - b[0] < 90 ? ((b[1] - a[1]) / (b[0] - a[0])) * 1000 : 0;
  pull = null;
  if (at + speed * 0.2 > sheet.offsetHeight * 0.4) { acts.close(); return; }
  sheet.style.transform = '';
  if (!calm.matches && at) sheet.animate([{ transform: `translateY(${at}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.32,.72,0,1)' });
}));

/* change an item */
function editSheet(id) {
  const it = S.item(id), have = S.left(id), last = S.pricesOf(id).at(-1)?.p;
  const st = { name: named(it), need: fmt(it.need), unit: it.unit === 'pcs' ? '' : unitName(it.unit), pack: fmt(it.pack), have: fmt(have), price: last ? fmt(last) : '', keeps: it.keeps ? fmt(it.keeps) : '', auto: !!it.auto, sure: false };
  const f = (k, l, mode = 'decimal', ph = '') => `<label class="field">${l}<input data-f="${k}" inputmode="${mode}" autocomplete="off" value="${esc(st[k])}" placeholder="${ph}"></label>`;
  open({
    label: t('changeItem'),
    html: () => `<div class="top"><div style="width:60px;flex:none">${pic(it)}</div><h2 style="flex:1">${t('changeItem')}</h2>${round('x', t('close'), 'close')}</div>
<div class="fields">${f('name', t('name'), 'text')}</div>
<div class="fields">${f('need', t('eachMonth'))}${f('unit', t('unit'), 'text')}</div>
<div class="fields">${f('have', t('leftNow'))}${f('pack', it.word ? t('holds', { x: oneOf(it) }) : t('buyAtLeast'))}</div>
<div class="fields">${S.settings().prices ? f('price', t('priceFor', { x: oneOf(it) }), 'decimal', esc(S.settings().money)) : ''}${f('keeps', t('keepsFor'), 'numeric', '–')}</div>
<button class="flip-row auto" data-a="auto" role="switch" aria-checked="${st.auto}"><span>${t('autoDown')}<small class="quiet">${t('autoNote')}</small></span><i class="switch"></i></button>
<button class="main" data-a="save" style="margin-top:16px">${t('save')}</button>
<button class="plain" data-a="remove">${st.sure ? t('tapRemove') : t('removeItem')}</button>`,
    on: {
      auto: (el) => { st.auto = !st.auto; el.setAttribute('aria-checked', st.auto); },
      save: () => {
        const need = num(st.need), pack = num(st.pack), now = num(st.have), price = num(st.price);
        S.saveItem({ ...it, name: st.name.trim() && st.name.trim() !== named(it) ? st.name.trim() : it.name, unit: unitFrom(st.unit) || (it.unit === 'pcs' ? 'pcs' : ''), need: need > 0 ? need : it.need, pack: pack > 0 ? pack : it.pack, keeps: num(st.keeps) > 0 ? Math.round(num(st.keeps)) : 0, auto: st.auto ? it.auto || Date.now() : 0 });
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
  const by = () => `${t('priceFor', { x: oneOf({ unit: unitFrom(st.unit) }) }).trim()}, ${t('optional')}`;
  open({
    page: true, label: t('newItem'),
    html: () => `<header>${round('back', t('back'), 'back')}<h1>${t('newItem')}</h1></header><main>
<div id="own" style="width:200px;margin:-6px auto 0">${show()}</div>
<div class="shapes">${Object.keys(SHAPES).map((s) => `<button data-a="shape" data-k="${s}" aria-label="${noun(s)}" aria-pressed="${!st.photo && st.shape === s}"><span class="pic"><img src="img/own/${s}-DADBDC.webp" alt=""></span></button>`).join('')}</div>
<div class="dots">${Object.keys(COLOURS).map((c, k) => `<button data-a="colour" data-k="${c}" aria-label="${colourName(k)}" aria-pressed="${!st.photo && st.colour === c}"><i style="background:#${c}"></i></button>`).join('')}<label>${t('usePhoto')}<input class="hide" type="file" accept="image/*" data-f="photo"></label></div>
<div class="fields">${f('name', t('name'), 'text', 'Harissa')}</div>
<div class="fields">${f('need', t('eachMonth'), 'decimal', '1')}${f('unit', t('unit'), 'text', `${unitName('kg')}, ${unitName('L')}`)}</div>
<div class="fields">${f('have', t('haveNow'), 'decimal', '0')}${S.settings().prices ? f('price', `<span id="by">${by()}</span>`, 'decimal', esc(S.settings().money)) : ''}</div></main>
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
      if (el.dataset.f !== 'photo') { st[el.dataset.f] = el.value; if (el.dataset.f === 'name') $('#own').innerHTML = show(); if (el.dataset.f === 'unit' && $('#by')) $('#by').innerHTML = by(); return; }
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
  const list = {}, extras = S.extras(), done = [];
  for (const k of ui.ticked) {
    const [w, id] = k.split(':'), x = w === 'also' && extras.find((e) => e.id === id), it = S.item(x ? x.i : id);
    if (x) done.push(x);
    if (it && !it.gone) (list[it.id] ||= { it, n: 0, p: '' }).n += x ? x.n : toBuy(it)[w];
  }
  const rows = Object.values(list).filter((x) => x.n);
  const finish = () => { done.forEach((x) => S.saveExtra({ ...x, x: 1 })); ui.ticked.clear(); keepTicks(); };
  if (!rows.length) { finish(); render(); return; }
  const show = S.settings().prices;
  const paid = ({ it, n, p }) => { const one = num(p) > 0 ? num(p) : priceNow(it.id); return one ? (n * it.pack / per(it)) * one : 0; };
  const bill = () => `<span>${t('total')}</span><b>${money(rows.reduce((a, x) => a + paid(x), 0))}</b>`;
  const each = (x) => (paid(x) ? money(paid(x)) : '');
  open({
    page: true, label: show ? t('didPrice') : t('whatBought'),
    html: () => `<header>${round('back', t('back'), 'close')}<h1>${show ? t('didPrice') : t('whatBought')}</h1></header><main>${show ? `<p class="quiet">${t('leaveEmpty')}</p>` : ''}
${rows.map((x, k) => { const { it, n, p } = x, last = priceNow(it.id); return `<div class="row" style="min-height:122px">${pic(it)}<div><b>${label(it)}</b><div class="lots" style="margin-inline-start:-8px"><button class="round" style="background:none" data-a="fewer" data-k="${k}" aria-label="${t('fewer')}">${icon('minus')}</button><span class="small">${packs(n, it)}</span><button class="round" style="background:none" data-a="extra" data-k="${k}" aria-label="${t('more')}">${icon('plus')}</button></div></div>
${show ? `<label class="small quiet" style="text-align:center">${t('forOne', { x: oneOf(it) })}<input class="price" style="display:block;margin:4px auto 0;color:var(--ink)" data-k="${k}" inputmode="decimal" autocomplete="off" placeholder="${last ? fmt(last) : esc(S.settings().money)}" value="${esc(p)}"><span data-each="${k}" style="display:block;min-height:20px">${each(x)}</span></label>` : ''}</div>`; }).join('')}</main>
<footer>${show ? `<div class="bill" id="bill">${bill()}</div>` : ''}<button class="main" data-a="save">${t('putShelf')}</button></footer>`,
    on: {
      fewer: (el) => { const r = rows[el.dataset.k]; r.n = Math.max(1, r.n - 1); paint(); },
      extra: (el) => { rows[el.dataset.k].n += 1; paint(); },
      save: () => {
        const made = S.log(rows.map(({ it, n, p }) => { const price = num(p) > 0 ? num(p) : priceNow(it.id); return { i: it.id, t: 'buy', q: round3(n * it.pack), ...(price ? { p: price } : {}) }; }));
        finish(); ui.tab = 'home'; close();
        toast(t('onShelfN', { n: rows.length }), () => { S.unlog(made); done.forEach((x) => S.saveExtra({ ...x, x: 0 })); });
      },
    },
    input: (el) => { const k = el.dataset.k; rows[k].p = el.value; $(`[data-each="${k}"]`).innerHTML = each(rows[k]); $('#bill').innerHTML = bill(); },
  });
}

/* every price in one place, the missing ones first */
function pricesPage() {
  const list = shelf().map((it) => ({ it, last: priceNow(it.id), p: '' })).sort((a, b) => !!a.last - !!b.last);
  open({
    page: true, label: t('addPrices'),
    html: () => `<header>${round('back', t('back'), 'close')}<h1>${t('addPrices')}</h1></header><main><p class="quiet" style="margin-bottom:6px">${t('pricesNote')}</p>
<div class="rows">${list.map(({ it, last, p }, k) => `<label class="row">${pic(it)}<div><b>${label(it)}</b><span class="quiet small">${t('forOne', { x: oneOf(it) })}</span></div><input class="price" data-k="${k}" inputmode="decimal" autocomplete="off" placeholder="${last ? fmt(last) : esc(S.settings().money)}" value="${esc(p)}"></label>`).join('')}</div></main>
<footer><button class="main" data-a="save">${t('save')}</button></footer>`,
    on: {
      save: () => {
        const made = list.filter((x) => num(x.p) > 0 && num(x.p) !== x.last).map((x) => ({ i: x.it.id, t: 'price', p: num(x.p) }));
        if (made.length) S.log(made);
        close(); if (made.length) toast(t('saved'));
      },
    },
    input: (el) => { list[el.dataset.k].p = el.value; },
  });
}

/* put something on the list by hand */
function extraPage() {
  const st = { q: '' };
  const found = () => { const q = norm(st.q.trim()); return shelf().filter((it) => !q || norm(it.name + ' ' + named(it) + ' ' + (BY_ID[it.pic]?.also || '')).includes(q)); };
  const body = () => { const q = st.q.trim(); return `${q ? `<button class="row" data-a="free">${pic({ name: q, shape: 'bag', colour: 'DADBDC' })}<div><b>${t('addNamed', { q: esc(q) })}</b></div>${icon('plus')}</button>` : ''}<div class="rows">${found().map((it) => `<button class="row" data-a="put" data-id="${it.id}">${pic(it)}<div><b>${label(it)}</b><span class="quiet small">${packs(1, it)}</span></div>${icon('plus')}</button>`).join('')}</div>`; };
  const add = (x, name) => { const e = S.saveExtra(x); close(); toast(name, () => S.saveExtra({ ...e, x: 1 })); };
  open({
    page: true, label: t('addToList'),
    html: () => `<header>${round('back', t('back'), 'close')}<h1>${t('addToList')}</h1></header><main><input class="search" type="search" placeholder="${t('search')}" aria-label="${t('search')}" autocomplete="off" value="${esc(st.q)}"><div id="found">${body()}</div></main>`,
    on: { free: () => add({ name: st.q.trim() }, st.q.trim()), put: (el) => { const it = S.item(el.dataset.id); add({ i: it.id }, named(it)); } },
    input: (el) => { st.q = el.value; $('#found').innerHTML = body(); },
  });
}

/* sharing: mine with others, and theirs with me */
const WEB = 'https://achrxf.github.io/Mouna/';
function qr(link) {
  const q = qrcode(0, 'M'); q.addData(link); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) if (q.isDark(y, x)) d += `M${x + 3} ${y + 3}h1v1h-1z`;
  return `<svg class="qr" viewBox="0 0 ${n + 6} ${n + 6}" role="img" aria-label="${t('scan')}"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
function sharePage() {
  const st = { name: S.myShare()?.name || '', link: '', qr: '', sure: '', bad: false };
  const demo = S.status.demo;
  const state = () => { if (demo) return ['on', t('online')]; const l = S.lineOf(''); return !l?.live ? ['', t('noNet')] : l.busy || !l.ready || !l.found ? ['', t('sending')] : ['on', t('online')]; };
  const way = (k, title, note) => `<div class="card way"><div><b>${title}</b><p class="quiet small">${note}</p></div><div class="fields" style="margin:0"><button class="main soft" data-a="send" data-k="${k}">${t('sendLink')}</button><button class="main soft" data-a="link" data-k="${k}">${t('copyLink')}</button></div>
<button class="plain" data-a="scan" data-k="${k}">${t('scan')}</button>${st.qr === k ? qr(S.shareLink(k === 'join')) : ''}</div>`;
  open({
    page: true, live: true, dead: demo, label: t('shareTitle'),
    html: () => {
      const mine = demo ? { name: 'Mouna' } : S.myShare(), all = demo ? [{ id: 'demo', name: 'Fatima', write: true, at: Date.now() - 6e5, news: 1 }] : S.mounas();
      return `<header>${round('back', t('back'), 'close')}<h1>${t('shareTitle')}</h1></header><main>${!S.status.canShare && !demo ? `<div class="card"><p>${t('webOnly')}</p><button class="main soft" data-a="backup">${t('saveBackup')}</button><a class="main" href="${WEB}" target="_blank" rel="noopener">${t('openWeb')}</a></div>` : `
<h2 class="head">${t('myMouna')}</h2>
${mine ? `<p class="line small"><i class="dot ${state()[0]}"></i>${state()[1]}</p><div class="stack">${way('see', t('canLook'), t('canLookNote'))}${way('join', t('canWrite'), t('canWriteNote'))}</div><p class="quiet small" style="margin-top:12px">${t('shareNote')}</p><button class="plain low" data-a="stop">${st.sure === 'stop' ? t('stopSure') : t('stopShare')}</button>`
    : `<div class="card"><p class="quiet small">${t('shareIntro')}</p><label class="field">${t('yourName')}<input data-f="name" autocomplete="given-name" maxlength="30" value="${esc(st.name)}"></label><button class="main" data-a="start">${t('startShare')}</button></div>`}
<h2 class="head" style="margin-top:26px">${t('others')}</h2>
<div class="card">${all.map((o) => `<div class="line"><button class="flip-row" data-a="house" data-k="${o.id}"><i class="dot ${o.news ? 'new' : o.gone ? '' : 'on'}"></i><span>${esc(o.name)}<small class="quiet" style="display:block;font-weight:400">${o.gone ? t('wasStopped') : `${o.write ? t('writeToo') : t('lookOnly')}${o.at ? `. ${t('updatedAt', { x: whenName(o.at) })}` : ''}`}</small></span></button><button class="round" style="background:none" data-a="dropHouse" data-k="${o.id}" aria-label="${t('leaveHouse')}">${st.sure === o.id ? `<span class="low small">${t('removeItem')}</span>` : icon('x')}</button></div>`).join('')}
<label class="field">${t('pasteLink')}<input data-f="link" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(st.link)}"></label>${st.bad ? `<p class="low small">${t('badLink')}</p>` : ''}<button class="main soft" data-a="join">${t('addOther')}</button></div>`}</main>`;
    },
    on: demo ? {} : {
      start: () => { if (S.status.house) S.openMouna(''); S.startShare(st.name.trim() || 'Mouna'); paint(); },
      stop: () => { if (st.sure !== 'stop') { st.sure = 'stop'; paint(); return; } if (S.status.house) S.openMouna(''); S.stopShare(); st.sure = ''; paint(); },
      send: async (el) => {
        const url = S.shareLink(el.dataset.k === 'join');
        if (droid) droid.share(S.myShare().name, url); else if (navigator.share) { try { await navigator.share({ title: 'Mouna', text: S.myShare().name, url }); } catch { /* they changed their mind */ } } else copyText(url, t('linkCopied'));
      },
      link: (el) => copyText(S.shareLink(el.dataset.k === 'join'), t('linkCopied')),
      scan: (el) => { st.qr = st.qr === el.dataset.k ? '' : el.dataset.k; paint(); },
      join: () => { const id = S.addMouna(st.link); st.bad = !id; if (!id) { paint(); return; } close(); visit(id); },
      house: (el) => { close(); visit(el.dataset.k); },
      dropHouse: (el) => { if (st.sure !== el.dataset.k) { st.sure = el.dataset.k; paint(); return; } st.sure = ''; S.dropMouna(el.dataset.k); paint(); },
    },
    input: (el) => { st[el.dataset.f] = el.value; st.bad = false; },
  });
}
async function copyText(text, say) { try { if (droid) droid.copy(text); else await navigator.clipboard.writeText(text); toast(say); } catch { toast(t('copyFail')); } }
function visit(id) { ui.find = ''; S.openMouna(id); loadTicks(); settle(); go('home'); }
/** A link was opened: add that Mouna and show it. */
function welcomeLink() {
  if (!readLink(location.hash)) return;
  const id = S.status.canShare && S.addMouna(location.href);
  history.replaceState(null, '', location.pathname + location.search);
  if (id) { if (layer) close(); visit(id); }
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
      const show = S.settings().prices, look = S.status.look;
      return `<div class="top"><span style="width:84px">${pic(it)}</span><div style="flex:1"><h2 style="font-size:24px">${label(it)}</h2>${show ? `<p class="quiet small">${t('priceFor', { x: oneOf(it) })}</p>` : ''}</div>${round('x', t('close'), 'close')}</div>
<div class="months ${show ? '' : 'two'}"><span class="quiet small">${t('month')}</span><span class="quiet small">${t('usedLabel')}</span>${show ? `<span class="quiet small">${t('price')}</span>` : ''}${rows.map((p, k) => { const c = compare(id, p.to).now, z = k ? '' : 'class="now"'; return `<span ${z}>${cap(p.name)}</span><span ${z}>${amount(used(id, p), it)}</span>${show ? `<span ${z}>${c ? money(c) : '–'}</span>` : ''}`; }).join('')}</div>
${show && !look ? `<div style="display:flex;align-items:center;gap:10px;margin:8px 0 16px"><label for="np" style="flex:1;font-weight:500">${t('paidNew')}</label><input id="np" class="price" inputmode="decimal" autocomplete="off" placeholder="${esc(S.settings().money)}" value="${esc(draft)}"><button class="main" style="width:auto;min-height:52px;font-size:16px" data-a="save">${t('save')}</button></div>` : ''}
${list.map((e) => `<div class="entry"><span class="quiet" style="min-width:56px">${dayName(e.at)}</span><span>${what(e)}</span>${e.p && show ? `<span class="quiet">${money(e.p)}</span>` : ''}${look ? '' : `<button data-a="drop" data-id="${e.id}" aria-label="${t('deleteEntry')}">${icon('x')}</button>`}</div>`).join('')}`;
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
<div class="card" style="margin-top:18px">${DEVICES[S.settings().device]?.tablet && !DEVICES[S.settings().device].lying ? flip('turned', t('turn')) : ''}
<div class="set"><span>${t('frame')}</span>${dots('frame', FRAMES)}</div><div class="set"><span>${t('backdrop')}</span>${dots('backdrop', BACKDROPS)}</div></div></main>`,
    on: {}, again: true,
  });
}
/* the pages behind Settings */
const seg = (k, list) => `<div class="seg">${list.map(([v, l]) => `<button data-a="set" data-k="${k}" data-v="${v}" aria-pressed="${String(S.settings()[k]) === String(v)}">${l}</button>`).join('')}</div>`;
const set = (l, body) => `<div class="set"><span>${l}</span>${body}</div>`;
const panel = (title, html, more = {}) => open({ page: true, again: true, label: title, html: () => `<header>${round('back', t('back'), 'close')}<h1>${title}</h1></header><main>${html()}</main>`, on: {}, ...more });
const lookPage = () => panel(t('look'), () => `<div class="card">${set(t('colours'), seg('theme', [['auto', t('auto')], ['light', t('day')], ['dark', t('night')]]))}
${set(t('textSize'), seg('text', [['m', t('normal')], ['l', t('large')]]))}
${set(t('pictures'), seg('pics', [['s', t('small')], ['m', t('normal')], ['l', t('big')]]))}
${set(t('order'), seg('order', [['low', t('lowFirst')], ['name', t('byName')], ['kind', t('byKind')], ['added', t('asAdded')]]))}</div>`);
const shoppingPage = () => panel(t('shopping'), () => {
  const now = S.settings(), off = S.status.house ? 'disabled' : '';
  const f = (k, l, mode, v) => `<label class="field">${l}<input ${off} data-set="${k}" ${mode ? `inputmode="${mode}"` : ''} autocomplete="off" placeholder="–" value="${esc(v)}"></label>`;
  return `<div class="card">${set(t('nextList'), seg('ahead', [5, 10, 15].map((n) => [n, t('days', { n })])))}
<div class="fields" style="margin:0">${f('start', t('startDay'), 'numeric', now.start)}${f('money', t('money'), '', now.money)}</div><p class="quiet small">${t('payday')}</p></div>
<div class="card" style="margin-top:14px"><button class="flip-row" data-a="toggle" data-k="prices" role="switch" aria-checked="${!!now.prices}"><span>${t('showPrices')}</span><i class="switch"></i></button>
${now.prices ? f('budget', `${t('budget')}, ${t('optional')}`, 'decimal', now.budget ? fmt(now.budget) : '') : ''}</div>`;
});
function dataPage() {
  let sure = false;
  panel(t('data'), () => `<div class="card"><p class="quiet small">${S.status.cloud ? t('cloudNote') : t('localNote')}</p>
<button class="main soft" data-a="backup">${t('saveBackup')}</button>
<label class="main soft">${t('openBackup')}<input class="hide" type="file" accept=".json,application/json" data-restore></label>
${S.items().length ? `<button class="plain low" data-a="erase">${sure ? t('tapErase') : t('erase')}</button>` : ''}</div>`, {
    dead: S.status.demo,
    on: { erase: () => { if (!sure) { sure = true; paint(); return; } S.eraseAll(); ui.ticked.clear(); keepTicks(); close(); go('home'); } },
  });
}

/* the tutorial: every part of the app, shown in a made-up house */
const DEMO = (pic) => 'demo-' + pic;
const shut = () => { if (layer) { layer = null; paint(); } };
const some = () => { const list = S.items().map((it) => ({ it, ...toBuy(it) })); ui.ticked = new Set([...list.filter((x) => x.now).map((x) => 'now:' + x.it.id), ...list.filter((x) => x.next).map((x) => 'next:' + x.it.id)].slice(0, 2)); };
const scenes = {
  home: () => { shut(); go('home'); }, quick: () => { shut(); quickPage(); }, use: () => { shut(); useSheet(DEMO('milk')); },
  buy: () => { shut(); ui.next = true; if (!S.extras().length) S.saveExtra({ name: nameOf('candle') }); some(); go('buy'); },
  bought: () => { shut(); some(); boughtPage(); }, prices: () => { shut(); pricesPage(); },
  log: () => { shut(); ui.side = 'use'; go('log'); }, history: () => { shut(); historySheet(DEMO('milk')); },
  add: () => { shut(); addPage(); }, own: () => { shut(); addPage(); ownPage('Amlou', layer); }, edit: () => { shut(); editSheet(DEMO('dish')); },
  share: () => { shut(); sharePage(); }, look: () => { shut(); lookPage(); }, device: () => { shut(); devicePage(); }, shopping: () => { shut(); shoppingPage(); },
  data: () => { shut(); dataPage(); }, end: () => { shut(); go('home'); },
};
function playHouse() { if (!S.status.demo) S.startDemo(demoHouse()); ui.ticked = new Set(); ui.next = false; ui.back = 0; }
function leaveHouse() { shut(); S.stopDemo(); ui.next = false; ui.back = 0; loadTicks(); }
tour.setup({ t, icon, scenes, begin: playHouse, wide: () => wide.matches, web: () => !window.claude && !droid && !matchMedia('(display-mode:standalone)').matches, end: (all) => { leaveHouse(); if (S.items().length && !all) { go('settings'); learnPage(); } else go(S.items().length ? 'settings' : 'home'); } });
const fresh = () => tour.chapters().some((c) => c.fresh);
const learnPage = () => panel(t('tutorial'), () => `<p class="quiet">${t('tutorialNote')}</p><div class="cells">${tour.chapters().map((c) => `<button class="cell" data-a="chapter" data-k="${c.k}">${icon(c.icon)}<span>${t(c.k)}</span>${c.done ? `<span class="good">${icon('check')}</span>` : c.fresh ? `<em>${t('isNew')}</em>` : ''}${icon('next')}</button>`).join('')}</div>
<button class="main" style="margin-top:20px" data-a="tour">${t('startTour')}</button><button class="plain" data-a="demo">${S.status.demo ? t('stopDemo') : t('lookAround')}</button>`, {
  on: { chapter: (el) => { shut(); tour.start(el.dataset.k); } },
});
async function backup() {
  const filename = `mouna-${new Date().toLocaleDateString('en-CA')}.json`, data = S.backup();
  try {
    if (droid) droid.save(filename, data);
    else if (window.claude?.use) { const d = await claude.use('downloads'); if (!d) throw 0; await d.save({ filename, data }); }
    else { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([data], { type: 'application/json' })), download: filename }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  } catch { toast(t('backupFail')); }
}
const told = [];
function theme() {
  const mode = S.settings().theme, root = document.documentElement;
  if (mode === 'auto') { if (root.dataset.mine) { delete root.dataset.theme; delete root.dataset.mine; } } else { root.dataset.theme = mode; root.dataset.mine = 1; }
  if (!droid) return;
  const c = getComputedStyle($('#screen')).backgroundColor, words = [t('quickAsk'), t('toBuy')];
  if (c !== told[0]) { told[0] = c; droid.bars(...c.match(/\d+/g).map(Number)); }
  if (words.join() !== told[1]) { told[1] = words.join(); droid.shortcuts(...words); }
}
if (droid) {
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme);
  // the back button: out of the tutorial, out of a page, then Home, then out of the app
  window.mounaBack = () => {
    if (tour.on || layer) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    else if (ui.tab !== 'home') go('home');
    else if (S.status.demo) { leaveHouse(); go('home'); }
    else return false;
    return true;
  };
  window.mounaSaved = (ok) => toast(t(ok ? 'saved' : 'backupFail'));
}

/* ---------- taps ---------- */
const acts = {
  tab: (el) => go(el.dataset.k),
  add: addPage, bought: boughtPage, prices: pricesPage, extra: extraPage, share: sharePage,
  house: (el) => visit(el.dataset.k),
  dropHouse: (el) => { S.dropMouna(el.dataset.k); go('home'); },
  quick: quickPage, look: lookPage, shopping: shoppingPage, data: dataPage, learn: learnPage, tour: () => { shut(); tour.start(); },
  back: (el) => { ui.back = +el.dataset.k; render(); },
  side: (el) => { ui.side = el.dataset.k; render(); }, backup, device: devicePage,
  set: (el) => { const { k, v } = el.dataset; S.saveSettings({ [k]: k === 'ahead' ? +v : v }); if (layer?.again) refocus(el); },
  toggle: (el) => { S.saveSettings({ [el.dataset.k]: !S.settings()[el.dataset.k] }); if (layer?.again) refocus(el); },
  demo: () => { shut(); if (S.status.demo) leaveHouse(); else playHouse(); go('home'); },
  use: (el) => useSheet(el.dataset.id),
  history: (el) => historySheet(el.dataset.id),
  tick: (el) => { const k = el.dataset.k; ui.ticked.has(k) ? ui.ticked.delete(k) : ui.ticked.add(k); buzz(); keepTicks(); render(); $(`[data-k="${k}"]`)?.focus({ preventScroll: true }); },
  next: () => { ui.next = true; render(); },
  close: () => { layer?.leave?.(); close(); },
  copy: async () => {
    const list = shelf().map((it) => ({ it, ...toBuy(it) }));
    const now = list.filter((x) => x.now).map((x) => `- ${label(x.it)}: ${packs(x.now, x.it)}`), next = list.filter((x) => x.next).map((x) => `- ${label(x.it)}: ${packs(x.next, x.it)}`), also = S.extras().map((x) => { const it = x.i && S.item(x.i); return it ? `- ${label(it)}: ${packs(x.n, it)}` : `- ${esc(x.name)}`; });
    const plain = Object.assign(document.createElement('textarea'), { innerHTML: [now.length + also.length ? t('copyHead') + '\n' + [...now, ...also].join('\n') : '', next.length ? t('forMonth', { m: month(-1).name }) + '\n' + next.join('\n') : ''].filter(Boolean).join('\n\n') }).value;
    copyText(plain, t('copied'));
  },
};
function filterShelf() {
  const q = norm(ui.find.trim());
  document.querySelectorAll('#view [data-name]').forEach((b) => { b.hidden = !!q && !b.dataset.name.includes(q); });
  document.querySelectorAll('#view .kind').forEach((k) => { k.hidden = !k.querySelector('[data-name]:not([hidden])'); });
}
function refocus({ dataset: { k, v } }) { paint(); $(`#over [data-k="${k}"]${v ? `[data-v="${v}"]` : ''}`)?.focus({ preventScroll: true }); }
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const a = el.dataset.a;
  if (Date.now() - justHeld < 400) { justHeld = 0; return; }
  justHeld = 0;
  if (layer?.dead && a !== 'close') return;
  (layer?.on?.[a] || acts[a])?.(el);
});
document.addEventListener('input', (e) => { if (e.target.matches('[data-find]')) { ui.find = e.target.value; filterShelf(); } if (layer && e.target.closest('#over')) layer.input?.(e.target); });
document.addEventListener('focusin', (e) => { if (e.target.matches('#over input:not([type=file]):not([type=search])')) e.target.select?.(); });
document.addEventListener('keydown', (e) => {
  if (tour.on) return;
  if (e.key === 'Escape' && layer) acts.close();
  if (e.key === 'Enter' && e.target.matches('#over input:not([type=search]),#view input')) { e.preventDefault(); e.target.blur(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) return; S.wake(); settle(); if (!layer) render(); });
addEventListener('online', () => S.wake());
addEventListener('hashchange', welcomeLink);

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.matches('[data-lang]')) S.saveSettings({ lang: el.value });
  if (el.matches('[data-set=start]')) { const d = Math.round(num(el.value)); el.value = d >= 1 && d <= 28 ? d : 1; S.saveSettings({ start: +el.value }); }
  if (el.matches('[data-set=money]')) { el.value = el.value.trim() || 'DH'; S.saveSettings({ money: el.value }); }
  if (el.matches('[data-set=budget]')) { const n = num(el.value); el.value = n > 0 ? fmt(n) : ''; S.saveSettings({ budget: n > 0 ? n : 0 }); }
  if (el.matches('[data-restore]') && el.files[0]) el.files[0].text().then((text) => { S.restore(text); if (layer) close(); settle(); go('home'); toast(t('backupOpened')); }).catch(() => toast(t('backupBad')));
});

/* ---------- on a computer: the app inside the chosen device ---------- */
const handheld = navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
const room = matchMedia('(min-width:600px) and (min-height:480px)'), wide = { get matches() { return !handheld && room.matches; } };
const bar = () => `<div class="bar" aria-hidden="true"><b>${clock()}</b><i></i></div>`;
/** Size the chosen device to the window. */
function fit() {
  const on = wide.matches, root = document.documentElement, now = S.settings(), main = $('.main-phone'), bars = $('#bar');
  root.classList.toggle('desk', on);
  $('#screen').style.setProperty('--text', now.text === 'l' ? 1.14 : 1);
  $('#screen').style.setProperty('--pics', { s: '76px', m: '102px', l: '150px' }[now.pics] || '102px');
  if (!on) { main.removeAttribute('style'); bars.innerHTML = ''; return; }
  const high = innerHeight - 56, m = measure(now.device, now.turned, high, innerWidth - 56);
  main.style.cssText = styleOf(m, now.frame);
  Object.assign(main.dataset, { cam: m.d.cam, extra: m.d.extra || '' });
  main.toggleAttribute('data-over', m.over);
  root.style.setProperty('--stage', BACKDROPS[now.backdrop] || BACKDROPS.green);
  bars.innerHTML = bar();
  const pick = $('#pick'), roomy = (innerWidth - m.width) / 2 > 190;
  pick.innerHTML = icon('device') + (roomy ? `<span>${deviceName(now.device)}</span>` : '');
  pick.setAttribute('aria-label', t('device') + ': ' + deviceName(now.device));
}
let fitTimer;
addEventListener('resize', () => { fit(); tour.place(); clearTimeout(fitTimer); fitTimer = setTimeout(() => { if (S.status.ready) render(); }, 150); });
setInterval(() => { if (wide.matches) document.querySelectorAll('.bar b').forEach((b) => { b.textContent = clock(); }); }, 20000);

let speaking = Promise.resolve();
S.onChange((what) => {
  if (layer?.live && !document.activeElement?.matches('#over input') && layer.html() !== layer.shown) paint();
  if (what === 'share') { if (S.status.house || S.mounas().length) render(); return; }
  theme(); fit(); render();
  speaking = useLang(S.settings().lang).then((fresh) => { if (fresh) { theme(); fit(); render(); if (layer) paint(); tour.show(); } });
});
await useLang(S.savedLang()).catch(() => {});
fit();
S.start().then(() => {
  loadTicks(); settle(); theme(); render(); welcomeLink();
  // the shortcuts on the app's icon
  const want = new URLSearchParams(location.search).get('go');
  if (want) { history.replaceState(null, '', location.pathname); if (want === 'buy') go('buy'); else if (want === 'quick' && !S.status.look && S.items().some((it) => S.left(it.id))) quickPage(); }
});
if ('serviceWorker' in navigator && window.top === window && !window.claude && !droid) {
  // a new version takes over by itself, but never in the middle of something
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if (!layer && !tour.on && !S.status.demo) location.reload(); }, { once: true });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
