import { t, useLang, LANGS, lang, shelfName, colourName, nameOf, noun, unitName, unitFrom, fmt, dayName, clock, cap, monthShort, deviceName, langName, fmtMoney, whenName, letter, countryName, longDate, dayAt, withSign, wordsOf } from './i18n.js';
import { atHome, alsoCalled } from './local.js';
import { CATALOG, BY_ID, SHELVES, SHAPES, COLOURS, FACES, ONCE } from './catalog.js';
import { PLACES, COUNTRIES, CASH, placeOf, moneyOf, guessCountry } from './places.js';
import { WEIGHT, VOLUME, COUNT, inUnit, inMeasure, factor as factorOf } from './units.js';
import { draw, toBlob, toPdf } from './card.js';
import * as S from './store.js';
import { EDITION } from './edition.js';
import { DEVICES, FRAMES, BACKDROPS, measure, styleOf, marksOf } from './devices.js';
import { demoHouse, demoFriends, makeDemo, DEMOS } from './demo.js';
import { site, BAR } from './site.js';
import { readLink } from './share.js';
import { qrcode } from './lib/qrcode.js';
import { month, used, toBuy, per, soldBy, compare, total, cost, moved, priceNow, guess, touched, inMonth, priceAt, useWithin, months, history, lowest, quarter, full, spending, spent, bought, askable } from './plan.js';
import { BOUNDS, OWN } from './bounds.js';
import * as photo from './photo.js';
import { hints } from './hints.js';
import { tour } from './tour.js';

const $ = (q, root = document) => root.querySelector(q);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// digits of every alphabet count: ٢ and २ are 2
const latin = (s) => String(s).replace(/\p{Nd}/gu, (d) => { const c = d.codePointAt(0); let z = c; while (/\p{Nd}/u.test(String.fromCodePoint(z - 1)) && c - z < 9) z -= 1; return c - z; }).replace(/[٫،]/g, '.');
const num = (s) => { const v = parseFloat(latin(s).replace(',', '.').replace(/[^\d.]/g, '')); return v >= 0 ? Math.round(v * 1000) / 1000 : NaN; };
const money = (n) => `\u2066${withSign(n, esc(S.settings().money))}\u2069`;
// inside the Android app: what a page cannot do by itself (android/src)
const droid = window.MounaAndroid;
const buzz = () => { try { navigator.vibrate?.(8); } catch { /* not every phone can */ } };
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const round3 = (n) => Math.round(n * 1000) / 1000;

const PATHS = {
  photo: 'M4 8H8L9.5 5.5H14.5L16 8H20V19H4ZM12 10a3.2 3.2 0 1 0 0 6.4a3.2 3.2 0 0 0 0-6.4', heart: 'M12 19.5C6.5 15.5 4 12.6 4 9.6A4 4 0 0 1 12 8A4 4 0 0 1 20 9.6C20 12.6 17.5 15.5 12 19.5Z', phone: 'M7.5 3.5H16.5V20.5H7.5ZM12 8V14.5M9.5 12L12 14.5L14.5 12',
  shelf: 'M3.5 10.5H20.5M3.5 19.5H20.5M7 10.5V5H11.5V10.5M13 19.5V14H17.5V19.5',
  home: 'M4 11L12 4L20 11V20H14V14H10V20H4Z', buy: 'M4 5H6L8 15H18L20 8H7M9 19.5H9.01M17 19.5H17.01', log: 'M5 6H19V20H5ZM5 10.5H19M9 3.5V7.5M15 3.5V7.5',
  settings: 'M4 8H13M19 8H20M4 16H5M11 16H20M16 5.5V10.5M8 13.5V18.5', device: 'M7 3.5H17V20.5H7ZM11 17.5H13',
  share: 'M9 11.5a3.25 3.25 0 1 0 0-6.5a3.25 3.25 0 0 0 0 6.5M3 19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5.3a3.2 3.2 0 0 1 0 6.2M17.7 14.3c2.2.7 3.6 2.6 3.6 5.2',
  list: 'M5 7H19M5 12H19M5 17H13', learn: 'M12 7C10 5.3 7 5 4 5.5V18.5C7 18 10 18.3 12 20C14 18.3 17 18 20 18.5V5.5C17 5 14 5.3 12 7ZM12 7V20', look: 'M12 4a8 8 0 1 0 0 16ZM12 4a8 8 0 0 1 0 16', data: 'M12 4V14M7.5 10L12 14.5L16.5 10M5 19.5H19',
  globe: 'M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17M3.5 12H20.5M12 3.5C7.5 8 7.5 16 12 20.5C16.5 16 16.5 8 12 3.5',
  plus: 'M12 5V19M5 12H19', minus: 'M5 12H19', check: 'M5 12.5L10 17.5L19 7', x: 'M6 6L18 18M18 6L6 18', back: 'M14 5L7 12L14 19', next: 'M10 5L17 12L10 19',
  spending: 'M4 7.5H19V19.5H4ZM4 7.5L15.5 4V7.5M14.5 12H20.5V15.5H14.5Z', coin: 'M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17M12 8V16M9 12H15',
  clock: 'M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17M12 7.5V12L15.2 14',
  dots: 'M6 12H6.01M12 12H12.01M18 12H18.01',
  lock: 'M6.5 11H17.5V20H6.5ZM9 11V8a3 3 0 0 1 6 0V11',
  bin: 'M5 7H19M10 7V4.5H14V7M7 7L8 19.5H16L17 7M10.5 11V15.5M13.5 11V15.5', pen: 'M5 19L6 15L15.5 5.5L18.5 8.5L9 18ZM13.5 7.5L16.5 10.5', send: 'M12 15V4M7.5 8L12 3.5L16.5 8M5 12V20H19V12', undo: 'M9 6L5 10L9 14M5 10H14.5a4.5 4.5 0 0 1 0 9H11', place: 'M12 20.5C8 16 6 13 6 10a6 6 0 0 1 12 0C18 13 16 16 12 20.5ZM12 8a2 2 0 1 0 0 4a2 2 0 0 0 0-4', scale: 'M12 4V20M8 20H16M5 7H19M5 7L2.5 13H7.5ZM19 7L16.5 13H21.5Z',
  open: 'M6 9.5L12 15.5L18 9.5', up: 'M12 18V6M6.5 11.5L12 6L17.5 11.5', down: 'M12 6V18M6.5 12.5L12 18L17.5 12.5', copy: 'M9 9H19V20H9ZM15 9V4H5V15H9',
};
const icon = (k) => `<svg class="i${k === 'back' || k === 'next' ? ' flip' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[k]}"/></svg>`;
const round = (k, label, act, more = '') => `<button class="round" data-a="${act}" aria-label="${label}" ${more}>${icon(k)}</button>`;

/* ---------- words ---------- */
const unit = (n, u) => (!u || u === 'pcs' ? '' : ' ' + esc(unitName(u, n)));
const amount = (n, it) => fmt(n) + unit(n, it.unit);
const sized = (it) => it.word && !(it.pack === 1 && (it.unit === 'pcs' || unitFrom(noun(it.word)) === it.unit));
const packs = (n, it) => (it.word ? `${fmt(n)} ${esc(noun(it.word, n))}${sized(it) ? ` \u2066×\u2069 ${it.unit === 'pcs' ? fmt(it.pack) : amount(it.pack, it)}` : ''}` : it.unit === 'pcs' ? `${fmt(n * it.pack)} ${esc(noun('piece', n * it.pack))}` : amount(n * it.pack, it));
const oneOf = (it) => (it.word ? esc(noun(it.word)) + (sized(it) && it.pack ? ` (${it.unit === 'pcs' ? fmt(it.pack) : amount(it.pack, it)})` : '') : unit(1, soldBy(it.unit)).trim());
// a product keeps its English name until someone renames it, so it follows the language
const named = (it) => (it.pic && BY_ID[it.pic] && (it.name === BY_ID[it.pic].name || it.name === ONCE[it.pic]) ? nameOf(it.pic) || it.name : it.name);
const label = (it) => esc(named(it));

/* ---------- pictures ---------- */
function pic(it) {
  const photo = S.photoOf(it);
  if (photo && it.cut) return `<span class="pic"><img src="${esc(photo)}" alt="" loading="lazy"></span>`;
  if (photo) return `<span class="pic photo"><img src="${esc(photo)}" alt="" loading="lazy"></span>`;
  if (it.pic && BY_ID[it.pic]) return `<span class="pic"><img src="img/${it.pic}.webp" alt="" loading="lazy"></span>`;
  const shape = SHAPES[it.shape] ? it.shape : 'jar', colour = COLOURS[it.colour] ? it.colour : 'D9A441', s = SHAPES[shape];
  const size = Math.min(12.5, (s.wide * 74) / (Math.max(2, [...named(it)].length) * 0.6));
  return `<span class="pic"><img src="img/own/${shape}-${colour}.webp" alt="" loading="lazy">${size > 4 || it.big ? `<span data-print style="top:${s.top}%;font-size:${size}cqw;color:${COLOURS[colour]}">${label(it)}</span>` : ''}</span>`;
}

/* a picture that is as full as the shelf, with a line where it is time to buy. `flow` names it, so it is seen filling and emptying */
const level = (it, have, all) => { const [top, end] = it.photo ? it.cut || [8, 92] : BOUNDS[it.pic] || OWN[SHAPES[it.shape] ? it.shape : 'jar']; return have >= all ? top : have <= 0 ? end : Math.round((end - ((end - top) * have) / all) * 10) / 10; };
function filled(it, have, all, min = 0, flow = '') {
  const cut = level(it, have, all);
  return `<span class="filled" ${flow ? `data-flow="${flow}"` : ''} style="--cut:${cut}%;--at:${level(it, min, all)}%">${pic(it)}${pic(it)}${min > 0 && min < all ? '<i></i>' : ''}</span>`;
}
const refill = (box, it, have, all, min) => { const a = $('.filled', box), now = document.createElement('div'); now.innerHTML = filled({ ...it, big: 1 }, have, all, min); a.style.cssText = now.firstChild.style.cssText; const line = $('i', now); if (!line) $('i', a)?.remove(); else if (!$('i', a)) a.append(line); };
/* the shelf is drawn again after every change: each picture starts where it was a moment ago and flows to where it is now */
const flows = new Map(), FLOW = 1100;
function flow() {
  const now = Date.now(), ease = (p) => 1 - (1 - p) ** 3;
  for (const el of document.querySelectorAll('#view [data-flow]')) {
    const k = el.dataset.flow, to = parseFloat(el.style.getPropertyValue('--cut')), was = flows.get(k), at = was ? was.from + (was.to - was.from) * ease(Math.min(1, (now - was.t) / FLOW)) : to;
    if (was && was.to === to && now - was.t >= FLOW) continue;
    const rest = was && was.to === to ? FLOW - (now - was.t) : FLOW, t0 = was && was.to === to ? was.t : now;
    flows.set(k, { from: was && was.to === to ? was.from : at, to, t: at === to ? 0 : t0 });
    if (at === to || calm.matches || document.hidden) continue;
    $('.pic+.pic', el).animate([{ clipPath: `inset(${at}% 0 0 0)` }, { clipPath: `inset(${to}% 0 0 0)` }], { duration: rest, easing: 'cubic-bezier(.3,.7,.2,1)' });
  }
}

const face = (o) => { if (o.photo) return `<span class="face"><img class="self" src="${esc(o.photo)}" alt=""></span>`; const f = FACES[o.face] ? o.face : 'avocado'; return `<span class="face" style="background:${FACES[f]}"><img src="img/${f}.webp" alt=""></span>`; };
const homeOf = (o) => esc(o.name || t('myHome'));

const VERSION = '2.2';
const cell = (act, ic, l, more = '') => `<button class="cell" data-a="${act}">${icon(ic)}<span>${l}</span><span class="quiet">${more}</span>${icon('next')}</button>`;
/* ---------- pages ---------- */
const ui = { tab: 'home', back: 0, ticked: new Set(), side: 'use', find: '', add: '', want: {}, edit: '' };
/** The top of every tab: whose home it is, what this is, and what can be done here. */
const head = (title, right = '') => { const o = S.me(), all = S.mounas(), many = all.length > 0 || EDITION.homes > 1; return `<div class="top">${many ? `<button class="me" data-a="profiles" aria-label="${t('profiles')}, ${homeOf(o)}">${face(o)}${all.some((x) => x.news) ? '<i class="dot new"></i>' : ''}</button>` : ''}<h1>${many && title !== homeOf(o) ? `<small>${homeOf(o)}</small>` : ''}${title}</h1>${right}</div>${houseNote()}`; };
/** What was chosen, and a tap opens the choices (menu below). */
const chosen = (act, text, label, more = '') => `<button class="chosen" data-a="${act}" aria-haspopup="listbox" aria-label="${esc(label)}, ${esc(text)}" ${more}><span>${esc(text)}</span>${icon('next')}</button>`;
const TABS = () => ['home', 'buy', ...(S.settings().prices ? ['spending'] : []), ...(EDITION.log ? ['log'] : []), 'settings'];
const shelf = () => S.items().sort((a, b) => (S.settings().order === 'name' ? named(a).localeCompare(named(b), lang()) : (a.made || 0) - (b.made || 0)));

const views = {
  home() {
    const list = shelf(), look = S.status.look;
    if (!list.length) return S.status.house && !S.mounas().find((x) => x.open)?.mine ? emptyMouna() : S.status.house || S.me().name ? emptyShelf() : welcome();
    const seen = list.map((it) => { const w = useWithin(it); return { it, low: toBuy(it).low, fresh: !S.entriesOf(it.id).length, fast: w !== null && w <= 2 ? w : null }; }), fresh = seen.every((x) => x.fresh), order = S.settings().order;
    if (order === 'low') seen.sort((a, b) => (b.fast !== null) - (a.fast !== null) || b.low - a.low);
    const low = wanted().list.length;
    const under = ({ it, fast, fresh }) => (fast !== null ? (fast > 0 ? t('useWithin', { n: fast }) : t('useNow')) : S.left(it.id) ? t(S.guessed(it.id) ? 'aboutLeft' : 'left', { n: amount(S.left(it.id), it) }) : t(fresh ? 'noneLeft' : S.guessed(it.id) ? 'maybeOut' : 'finished'));
    const tile = ({ it, low, fast, fresh }) => `<button data-a="${look ? 'history' : 'use'}" data-id="${it.id}" data-name="${esc(norm(named(it)))}">${filled(it, S.left(it.id), full(it), 0, it.id)}<b>${label(it)}</b><small class="${(low && !fresh) || fast !== null ? 'low' : ''}">${under({ it, fast, fresh })}</small></button>`;
    const kinds = [...SHELVES, ''], kind = (it) => BY_ID[it.pic]?.shelf || '';
    return `${head(t('home'), look ? '' : round('plus', t('addItems'), 'add'))}
<p class="quiet">${fresh && !look ? t('tapAmount') : low ? t('soon', { n: low }) : t('enough')}</p>${problem()}${offer()}
${list.length > 24 ? `<input class="search home-search" type="search" data-find placeholder="${t('search')}" aria-label="${t('search')}" autocomplete="off" value="${esc(ui.find)}">` : ''}
${order === 'kind' ? kinds.map((k) => { const some = seen.filter((x) => kind(x.it) === k); return some.length ? `<div class="kind"><h2>${k ? shelfName(k) : t('other')}</h2><div class="shelf">${some.map(tile).join('')}</div></div>` : ''; }).join('') : `<div class="shelf">${seen.map(tile).join('')}</div>`}
${look ? '' : `<div class="float"><button class="main" data-a="quick">${t('update')}</button></div>`}`;
  },
  buy() {
    const look = S.status.look;
    return `${head(t('toBuy'), wanted().list.length ? round('send', t('shareTheList'), 'sendList') : '')}
${look ? '' : `<div class="addrow">${icon('plus')}<input data-add enterkeyhint="done" autocapitalize="sentences" autocomplete="off" maxlength="60" placeholder="${t('addTo')}" aria-label="${t('addToList')}" value="${esc(ui.add)}"><button class="round" data-a="addTyped" aria-label="${t('addToList')}" ${ui.add.trim() ? '' : 'hidden'}>${icon('check')}</button></div><div class="rows" id="ideas">${ideas()}</div>`}
<div id="buy">${buyList()}</div><div class="float" id="got">${buyFoot()}</div>`;
  },
  log() {
    const side = ui.side, show = S.settings().prices, p = month(ui.back), q = month(ui.back + 1), sum = total(p, side), before = total(q, side);
    const list = S.everything().map((it) => ({ it, n: moved(it.id, p, side), worth: cost(it, p, side) })).filter((x) => x.n > 0).sort((a, b) => (show && b.worth - a.worth) || b.n / b.it.need - a.n / a.it.need);
    const none = list.filter((x) => !priceAt(x.it.id, p.to)).length, priced = list.length > none;
    const top = `${head(cap(p.name) + (p.year === new Date().getFullYear() ? '' : ' ' + p.year))}
${bars(side === 'buy' ? 'buy' : 'use')}
<div class="seg" style="margin-top:14px">${[['use', t('usedLabel')], ['buy', t('boughtLabel')], ['all', t('history')]].map(([k, l]) => `<button data-a="side" data-k="${k}" aria-pressed="${side === k}">${l}</button>`).join('')}</div>`;
    if (side === 'all') return top + diary([p]);
    return `${top}<p class="quiet small" style="margin:12px 2px 0">${t(side === 'use' ? 'usedIn' : 'boughtIn', { m: p.name })}</p>
${show && list.length ? `<div class="totals"><span class="quiet">${t('total')}</span><p class="sum">${priced ? money(sum) : '–'}</p>${side === 'buy' && S.settings().budget > 0 ? `<div class="meter ${sum > S.settings().budget ? 'over' : ''}"><i style="width:${Math.min(100, (sum / S.settings().budget) * 100)}%"></i></div><p class="quiet small">${t('budget')}: ${t('ofBudget', { x: money(sum), y: money(S.settings().budget) })}</p>` : before ? `<p class="quiet small">${t('wasMonth', { m: cap(q.name), x: money(before) })}</p>` : ''}${priced ? (none ? missing(none) : '') : `<p class="quiet small">${t('totalNone')}</p>${S.status.look ? '' : `<button class="main soft" data-a="prices">${t('addPrices')}</button>`}`}</div>` : ''}
<div class="rows" style="margin-top:10px">${list.map(({ it, n, worth }) => {
      const c = compare(it.id, p.to), d = c.was ? c.now - c.was : 0;
      return `<button class="row" data-a="history" data-id="${it.id}">${pic(it)}<div><b>${label(it)}</b><span class="quiet small">${amount(n, it) || fmt(n)}</span></div><div class="end">${!show ? '' : c.now ? `<b style="font-size:16px">${money(worth)}</b><span class="small ${d > 0 ? 'low' : d < 0 ? 'good' : 'quiet'}">${d ? `${d > 0 ? '▲' : '▼'} \u2066${fmtMoney(c.was)} → ${fmtMoney(c.now)}\u2069` : `${money(c.now)}${oneOf(it) ? ' / ' + oneOf(it) : ''}`}</span>` : `<span class="quiet small">${t('costNone')}</span>`}</div></button>`;
    }).join('') || `<p class="quiet" style="margin-top:8px">${t('nothingLogged', { m: p.name })}</p>${!ui.back && side === 'use' && !S.status.look && S.items().some((it) => S.left(it.id)) ? `<button class="main soft" style="margin-top:14px" data-a="quick">${t('update')}</button>` : ''}`}</div>`;
  },
  spending() {
    const all = spent(), p = month(ui.back), { sum, weeks, none, list } = spending(p), short = (n) => money(Math.round(n)).replace(/[.,٫]00(?!\d)/, ''), day = (at) => fmt(new Date(at).getDate());
    const bar = (n, top, on, l) => `${n ? `<b>${short(n)}</b>` : ''}<i style="height:${Math.round(Math.max(4, (n / (top || 1)) * 92))}px"></i><span>${l}</span>`, most = (x) => Math.max(...x.map((m) => m.worth));
    return `${head(t('spending'))}
<p class="quiet" style="margin-top:12px">${cap(p.name)}</p>${sum ? `<p class="sum" style="margin-top:0">${money(sum)}</p>` : ''}${none ? `<p class="quiet small">${t('costNone', { n: none })}</p>` : ''}
${all.length > 1 ? `<div class="bars" role="group" aria-label="${t('spending')}">${all.map((m) => `<button data-a="back" data-k="${m.back}" aria-pressed="${m.back === ui.back}" aria-label="${cap(m.p.name)}, ${money(m.worth)}">${bar(m.worth, most(all), 0, esc(monthShort(m.p.from, m.p.name)))}</button>`).join('')}</div>` : ''}
${EDITION.weeks && list.length ? `<div class="bars">${weeks.map((w) => `<div data-now="${Date.now() >= w.from && Date.now() < w.to}">${bar(w.worth, most(weeks), 0, `\u2066${day(w.from)}–${day(w.to - 1)}\u2069`)}</div>`).join('')}</div>` : ''}
${list.length ? `<h2 class="head">${t('whereWent')}</h2><div class="rows">${list.map(({ it, n, worth }) => `<button class="row" data-a="cost" data-id="${it.id}">${pic(it)}<div><b>${label(it)}</b><span class="quiet small">${t('nTimes', { n })}</span></div><span class="end"><b>${worth ? money(worth) : '–'}</b></span></button>`).join('')}</div>` : `<p class="quiet" style="margin-top:16px">${t('spendNone')}</p>`}`;
  },
  settings() {
    const now = S.settings(), look = S.status.look;
    return `${head(t('settings'))}
${look ? '' : `<button class="mine" data-a="editHome">${face(S.me())}<span><b>${homeOf(S.me())}</b><small class="quiet">${t(S.status.cloud ? 'cloudNote' : 'onPhone')}</small></span>${icon('next')}</button>`}
<div class="cells">${EDITION.share ? cell('share', 'share', t('share')) : ''}${EDITION.log ? '' : cell('historyPage', 'undo', t('history'))}${look ? '' : cell('unitsPage', 'scale', t('unitsLog'), t(now.measure === 'us' ? 'imperial' : 'metric'))}</div>
${look ? '' : `<div class="cells">${cell('autoPage', 'clock', t('autoTitle'), t(now.auto ? 'isOn' : 'isOff'))}</div>`}
${EDITION.prices && !look ? `<div class="cells"><button class="flip-row" data-a="keepSwitch" role="switch" aria-checked="${!!now.prices}">${icon('spending')}<span>${t('keepSwitch')}</span><i class="switch"></i></button>${now.prices ? cell('cash', 'coin', t('currency'), esc(now.money) || t('choose')) : ''}</div>` : ''}
<div class="cells">${cell('language', 'globe', t('language'), LANGS[now.lang] || LANGS[lang()])}${cell('look', 'look', t('look'))}${wide.matches ? cell('device', 'device', t('device'), deviceName(now.device)) : ''}</div>
<div class="cells">${install ? cell('install', 'phone', t('install')) : ''}${cell('privacy', 'lock', t('privacy'))}</div>
<p class="quiet small foot">Mouna ${VERSION}</p>`;
  },
};
/* the list itself. A tick is enough: things stay where they are */
function buyList() {
  const look = S.status.look, { list } = wanted();
  if (!list.length) return `<p class="quiet" style="margin-top:14px">${S.items().length ? t('enough') : t('listEmpty')}</p>`;
  const line = (x) => {
    const on = ui.ticked.has(x.key), it = x.it || x.make || { name: x.name, shape: 'bag', colour: 'DADBDC', pack: 1 }, name = x.it ? label(x.it) : esc(x.name), have = x.it ? S.left(x.it.id) : 0, all = x.it ? full(x.it) : 1;
    const inside = `${x.it || x.make ? filled(it, on ? all : have, all, 0, 'buy' + x.key) : pic(it)}<div><b>${name}</b>${x.it ? `<span class="quiet small">${have ? t(S.guessed(x.it.id) ? 'aboutLeft' : 'youHave', { n: amount(have, x.it) }) : t(S.guessed(x.it.id) ? 'maybeOut' : 'noneLeft')}</span>` : ''}</div>`;
    const much = x.it || x.make ? amount(x.q, it) : fmt(x.q);
    if (look) return `<div class="row">${inside}<span class="end"><b>${much}</b></span></div>`;
    const least = x.q <= x.step + 1e-6, off = least && x.extra;
    return `<div class="take" data-line="${x.key}" data-on="${on}"><button class="row" data-a="tick" data-k="${x.key}" aria-pressed="${on}">${inside}</button>${ui.edit === x.key ? `<div class="lots"><button class="round" data-a="${off ? 'untake' : 'wantLess'}" data-k="${off ? x.extra : x.key}" aria-label="${off ? t('takeOff') : t('less')}, ${name}" ${least && !off ? 'disabled' : ''}>${icon(off ? 'bin' : 'minus')}</button><label><input data-want="${x.key}" inputmode="decimal" autocomplete="off" aria-label="${t('toBuy')}, ${name}" value="${fmt(x.q)}"><small class="quiet">${x.it || x.make ? esc(unitAfter(it, x.q)) : ''}</small></label><button class="round" data-a="wantMore" data-k="${x.key}" aria-label="${t('more')}, ${name}">${icon('plus')}</button></div>` : `<button class="qty" data-a="want" data-k="${x.key}" aria-label="${t('change')}, ${name}, ${much}">${much}</button>`}<button class="tick" data-a="tick" data-k="${x.key}" tabindex="-1" aria-hidden="true">${icon('check')}</button></div>`;
  };
  return `<div class="rows">${list.map(line).join('')}</div>`;
}
/* what floats over the list once something is ticked */
function buyFoot() {
  const { list } = wanted(), got = list.filter((x) => ui.ticked.has(x.key)), count = (got.length ? got : list).filter((x) => x.it), sum = count.reduce((a, x) => a + x.worth, 0), none = count.filter((x) => !priceNow(x.it.id)).length;
  const main = S.status.look ? '' : got.length ? `<button class="main" data-a="bought">${t('doneShopping', { n: got.length })}</button>` : toAsk().length ? `<button class="main" data-a="shop">${t('shopNow')}</button>` : '';
  return S.settings().prices && sum ? `<div class="dock"><div class="bill"><span>${t('aboutSum')}${none ? `<small class="quiet">${t('costNone', { n: none })}</small>` : ''}</span><b>${money(sum)}</b></div>${main}</div>` : main;
}
/* the list alone, drawn again: what is typed above it stays */
function buyAgain() { drawn = ''; $('#buy').innerHTML = buyList(); $('#got').innerHTML = buyFoot(); drawTabs(); flow(); }
function wantBy(k, up) { const x = wanted().list.find((o) => o.key === k); if (!x) return; want(k, Math.max(x.step, stepTo(x.q, x.step, up))); buzz(); buyAgain(); $(`[data-a=${up ? 'wantMore' : 'wantLess'}]`)?.focus({ preventScroll: true }); }
/** Another amount than the one proposed. It is forgotten once it was bought. */
function want(key, q) { if (q > 0) ui.want[key] = round3(q); keepTicks(); }
/* what someone may be typing: first what is on the shelf, then what could be */
const listed = () => new Set(wanted().list.map((x) => x.it?.pic || x.make?.id || x.it?.id).filter(Boolean));
function guesses(q) {
  if (!q) return [];
  const on = listed(), fits = (words) => norm(words).split(/\s+/).some((w) => w.startsWith(q)) || norm(words).startsWith(q);
  const mine = shelf().filter((it) => !on.has(it.pic || it.id) && fits(`${named(it)} ${BY_ID[it.pic]?.also || ''}`)).map((it) => ({ i: it.id, name: named(it), pic: it }));
  const have = new Set(S.items().map((it) => it.pic)), places = S.settings().places;
  const more = CATALOG.filter((c) => !have.has(c.id) && !on.has(c.id) && (!c.places.length || c.places.some((p) => places.includes(p))) && fits(`${nameOf(c.id)} ${c.also} ${alsoCalled(c.id)}`)).map((c) => ({ pic: { pic: c.id }, id: c.id, name: nameOf(c.id) }));
  return [...mine, ...more].sort((a, b) => norm(b.name).startsWith(q) - norm(a.name).startsWith(q)).slice(0, 3);
}
const ideas = () => guesses(norm(ui.add.trim())).map((x) => `<button class="row" data-a="addIdea" data-i="${x.i || ''}" data-id="${x.id || ''}">${pic(x.pic)}<div><b>${esc(x.name)}</b></div>${icon('plus')}</button>`).join('');
/** On the list at once, and ready for the next one. */
function addToList(x) {
  const e = S.saveExtra(x), box = $('[data-add]');
  ui.add = ''; buzz();
  if (!box) return;
  box.value = ''; $('.addrow .round').hidden = true; $('#ideas').innerHTML = ''; buyAgain();
  $(`[data-line="also:${e.id}"]`)?.classList.add('new');
}
function addTyped() {
  const text = ui.add.trim(), q = norm(text);
  if (!q) return;
  // the exact name of something we know is that thing
  const on = wanted().list.find((x) => norm(x.it ? named(x.it) : x.name) === q);
  if (on) { ui.add = ''; $('[data-add]').value = ''; $('.addrow .round').hidden = true; $('#ideas').innerHTML = ''; const el = $(`[data-line="${on.key}"]`); el?.scrollIntoView({ block: 'center' }); el?.classList.remove('new'); el?.offsetWidth; el?.classList.add('new'); return; }
  const it = shelf().find((o) => norm(named(o)) === q), c = !it && CATALOG.find((o) => norm(nameOf(o.id)) === q);
  addToList(it ? { i: it.id } : c ? { name: nameOf(c.id), pic: c.id } : { name: cap(text) });
}
/** What the list has: everything that is at its minimum, and what was added by hand. */
function wanted() {
  const aisle = (it) => { const k = SHELVES.indexOf(BY_ID[it.pic]?.shelf); return k < 0 ? 99 : k; };
  // how much: what is proposed, or what someone made of it. It goes up and down by half a pack
  const much = (key, it, n, pack) => { const q = ui.want[key] || round3(n * pack); return { q, n: q / pack, step: it ? half(it) : 1 }; };
  const list = shelf().map((it) => { const { n } = toBuy(it), key = 'it:' + it.id; if (!n) return { q: 0 }; const m = much(key, it, n, it.pack); return { key, it, ...m, worth: guess(it, m.n) }; }).filter((x) => x.q > 0).sort((a, b) => aisle(a.it) - aisle(b.it));
  for (const x of S.extras()) { const it = x.i && S.item(x.i); if (x.i && (!it || it.gone)) continue; const key = 'also:' + x.id, make = !it && BY_ID[x.pic] ? { ...asHere([x.pic])[x.pic], pic: x.pic } : null, m = much(key, it || make, x.n, (it || make)?.pack || 1); list.push(it ? { key, extra: x.id, it, ...m, worth: guess(it, m.n) } : { key, extra: x.id, name: make ? nameOf(x.pic) : x.name || '', ...m, worth: 0, ...(make ? { make } : {}) }); }
  return { list };
}
/** Everything done in a month, each with its own undo. */
function diary(ps) {
  const show = S.settings().prices, all = ps.flatMap((p) => history(p)).filter((g) => show || g.list.some(({ e }) => e.t !== 'price')), look = S.status.look, plus = (e, it) => `${label(it)} ${e.t === 'count' ? (e.q > 0 ? '+' : '−') : ''}${amount(Math.abs(e.q || 0), it) || fmt(Math.abs(e.q || 0))}`;
  let day = '';
  return `<p class="quiet small" style="margin:12px 2px 0">${t('historyNote')}</p>${all.map((g) => {
    const now = dayAt(g.at), title = now === day ? '' : `<h2 class="head">${day = now}</h2>`;
    const by = g.list[0].e.w ? esc(g.list[0].e.w) + ' · ' : '', what = by + (g.auto ? t('autoDown') : g.t === 'use' ? t('usedLabel') + (g.s > 27 ? ' · ' + t('inMonth') : g.s > 1 ? ' · ' + t('inWeek') : '') : g.t === 'buy' ? t('boughtLabel') : g.t === 'price' ? t('aPrice') : t('counted'));
    const list = g.list.filter(({ e, it }) => e.t !== 'price' || (show && !g.list.some((x) => x.it === it && x.e.t !== 'price'))), some = list.slice(0, 3);
    return `${title}<div class="did"><span class="heap">${some.map(({ it }) => pic(it)).join('')}</span><div><b>${what}</b><span class="quiet small">${some.map(({ it, e }) => (e.t === 'price' ? `${label(it)} ${money(priceFor(sizeOf(it), it, e.p))}` : plus(e, it))).join(', ')}${list.length > 3 ? ` +${list.length - 3}` : ''}</span></div>${look ? '' : `<button class="pill" data-a="undoOne" data-k="${esc(g.key)}">${t('undo')}</button>`}</div>`;
  }).join('') || `<p class="quiet" style="margin-top:14px">${t('nothingLogged', { m: ps[0].name })}</p>`}`;
}
/* one bar for each month; the chosen one is dark */
function bars(side) {
  const list = months(side);
  if (list.length < 2) return '';
  const size = (m) => m.worth || m.share, top = Math.max(...list.map((m) => (list.some((x) => x.worth) ? m.worth : m.share))) || 1, priced = list.some((x) => x.worth);
  return `<div class="bars" role="group" aria-label="${t('month')}">${list.map((m) => `<button data-a="back" data-k="${m.back}" aria-pressed="${m.back === ui.back}" aria-label="${cap(m.p.name)}${m.worth ? ', ' + money(m.worth) : ''}"><i style="height:${Math.round(Math.max(4, ((priced ? m.worth : size(m)) / top) * 84))}px"></i><span>${letter(m.p.from, m.p.name)}</span></button>`).join('')}</div>`;
}
const houseNote = () => { const o = S.mounas().find((x) => x.open); return o && !o.mine && !o.gone ? `<p class="quiet small">${(o.write ? t('writeToo') : o.full ? t('seatFull') : t('lookOnly')).replace(/[.。।]$/, '')}${o.at ? `. ${t('updatedAt', { x: whenName(o.at) })}` : ''}</p>` : ''; };
function emptyMouna() {
  const o = S.mounas().find((x) => x.open), line = S.lineOf(o.id);
  const say = o.gone ? t('wasStopped') : line?.found ? t('listEmpty') : line?.missing && line.live ? t('notFound') : t('looking');
  return `${head(homeOf(S.me()))}<div class="empty"><h1>${esc(o.name)}</h1><p class="quiet">${say}</p>${o.write && line?.found ? `<button class="main" data-a="add">${t('chooseItems')}</button>` : ''}${o.gone || line?.missing ? `<button class="main soft" data-a="dropHouse" data-k="${o.id}">${t('leaveHouse')}</button>` : ''}</div>`;
}
const problem = () => (S.status.problem ? `<p class="note">${t(S.status.problem)}</p>` : '');
/* the first screen of all: a shelf where things run out, are bought, and are back.
   Each picture stands on the board: where it begins and ends inside its square, in hundredths */
const STAND = { olive: [36, 3, 64, 90], coffee: [20, 8, 80, 95], milk: [28, 4, 72, 93], honey: [20, 15, 80, 94], tomato: [9, 20, 91, 92.5], pasta: [18, 5, 82, 95.5], banana: [24, 14, 85, 87], eggs: [7, 45, 93, 92], dish: [27, 8, 73, 91.5], rolls: [7, 20, 92, 94] };
const BOARDS = [['coffee', 'milk', 'honey', 'olive'], ['tomato', 'pasta', 'banana'], ['rolls', 'dish', 'eggs']], RUNS = ['milk', 'banana', 'dish'];
const stand = (id, k) => { const [l, top, r, b] = STAND[id], run = RUNS.indexOf(id); return `<span class="thing${run < 0 ? '' : ' runs'}" style="--w:${(r - l) / 100};--h:${(b - top) / 100};--x:${-l / 100};--y:${-top / 100};--n:${k};--run:${run};--t:${top}%;--b:${b}%"><img src="img/${id}.webp" alt="">${run < 0 ? '' : `<img src="img/${id}.webp" alt=""><i class="need">${icon('buy')}</i><i class="here">${icon('check')}</i>`}</span>`; };
const welcome = () => `<div class="hello"><div class="crown"><b>Mouna</b><button data-a="language" aria-haspopup="listbox" aria-label="${t('language')}, ${LANGS[lang()]}">${icon('globe')}${LANGS[lang()]}</button></div>
<div class="scene" aria-hidden="true"><div class="boards">${BOARDS.map((row, n) => `<div class="board">${row.map((id, k) => stand(id, n * 3 + k)).join('')}</div>`).join('')}</div></div>
<h1>${t('welcomeTitle')}</h1><p class="quiet">${t('welcomeNote')}</p>
<button class="main" data-a="begin">${t('startShelf')}</button>${EDITION.share ? `<button class="main soft" data-a="follow">${t('joinShelf')}</button>` : ''}<small class="quiet">${t('noAccount')}</small></div>`;
/* it waits until every picture can be drawn, so nothing jumps in half way; a new language does not start it again */
let greeted = false;
function greet() {
  const box = $('.hello'), late = new Promise((r) => setTimeout(r, 1500));
  if (!box) return;
  if (greeted) { box.classList.add('go', 'calm'); return; }
  Promise.race([late, Promise.allSettled([document.fonts?.ready, ...[...box.querySelectorAll('img')].map((i) => i.decode())])]).then(() => requestAnimationFrame(() => requestAnimationFrame(() => { greeted = true; $('.hello')?.classList.add('go'); })));
}
/* a home with nothing in it yet */
const emptyShelf = () => `${head(t('home'))}<div class="empty"><div class="trio">${['tomato', 'milk', 'croissant'].map((id) => pic({ pic: id })).join('')}</div>
<h1>${t('whatKeep')}</h1><p class="quiet">${t('tipPick')}</p><button class="main" data-a="add">${t('chooseItems')}</button></div>`;

let welcomed = '', drawn = ''; // the last page, as it was drawn whole
function render() {
  const view = $('#view'), y = view.scrollTop, at = document.activeElement;
  if (!S.status.ready) return;
  if (at?.matches('[data-add]') && ui.tab === 'buy' && $('#buy')) { buyAgain(); return; } // someone is adding: only the list under it is drawn again
  if (at?.matches('#view input:not([type=file])')) return; // someone is typing: the page is drawn again when they finish
  if (ui.back && !S.items().length) ui.back = 0;
  const back = at?.matches('#view [data-a]') && `#view [data-a="${at.dataset.a}"]` + ['k', 'v', 'id'].map((k) => (at.dataset[k] ? `[data-${k}="${at.dataset[k]}"]` : '')).join('');
  document.documentElement.classList.toggle('newcomer', ui.tab === 'home' && !S.status.house && !S.items().length && !S.me().name);
  if (!TABS().includes(ui.tab)) ui.tab = 'home';
  const html = views[ui.tab]();
  // the first page moves: it is only drawn again when it says something else
  if (html === welcomed && $('.hello', view)) { drawTabs(); site.show(); return; }
  // the same page again is left alone: drawing it anew would make every picture blink
  if (html === drawn && view.firstChild) { flow(); drawTabs(); awake(); badge(); tour.place(); guard(); site.show(); return; }
  view.innerHTML = drawn = html; welcomed = $('.hello', view) ? html : '';
  if (welcomed) greet(); else flow();
  if (ui.find && ui.tab === 'home') filterShelf();
  view.scrollTop = y;
  if (back) $(back)?.focus({ preventScroll: true });
  // a long title gets smaller before it breaks
  const h = $('.top h1', view);
  for (let z = 28; h && h.scrollWidth > h.clientWidth + 1 && z > 17;) h.style.fontSize = `${(z -= 1) / 16}rem`;
  drawTabs();
  awake(); badge(); tour.place(); guard(); site.show();
}
let tabbed = '';
function drawTabs() {
  const low = wanted().list.length;
  const html = TABS().map((k) => `<button data-a="tab" data-k="${k}" ${k === ui.tab ? 'aria-current="page"' : ''}>${icon(k === 'home' ? 'shelf' : k)}${k === 'buy' && low ? `<i class="many">${fmt(low)}</i>` : ''}<span>${t(k)}</span></button>`).join('');
  if (html !== tabbed) $('.tabs').innerHTML = tabbed = html;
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
  const n = wanted().list.length;
  if (n !== badged) { badged = n; (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); }
}
/* ticks survive a closed app */
const TICKS = 'mouna.ticks';
function keepTicks() { if (!S.status.demo) try { localStorage.setItem(TICKS, JSON.stringify([S.status.house, ...ui.ticked, ...Object.entries(ui.want).map(([k, q]) => `want=${q}=${k}`)])); } catch { /* only for this visit */ } }
function loadTicks() { try { const [h, ...k] = (JSON.parse(localStorage.getItem(TICKS)) || ['']).filter((x, i) => !i || /^(it|also):|^want=/.test(x)); const all = h === S.status.house ? k : []; ui.ticked = new Set(all.filter((x) => !x.startsWith('want='))); ui.want = Object.fromEntries(all.filter((x) => x.startsWith('want=')).map((x) => { const [, q, ...key] = x.split('='); return [key.join('='), +q]; })); } catch { ui.ticked = new Set(); ui.want = {}; } }

function go(tab) {
  if (tab !== ui.tab && !calm.matches) $('#view').animate([{ opacity: 0.2, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.32,.72,0,1)' });
  document.activeElement?.blur?.(); ui.tab = tab; ui.back = 0; ui.find = ui.add = ui.edit = ''; hush(); render(); $('#view').scrollTop = 0; }

/* ---------- layers: one sheet or page at a time ---------- */
let layer = null, came = null;
/* a page that keeps what was changed however it is left; gives back what to say about it */
const keepLayer = () => { const f = layer?.leave; if (f) layer.leave = null; return f?.(); };
function open(next) { if (layer?.way && next.page && !next.from && !next.way) next.from = layer; if (!layer) came = document.activeElement?.closest('[data-a]')?.dataset; layer = next; $('#toast').className = ''; paint(false); next.after?.(); guard(); }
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
  const say = keepLayer();
  leave();
  layer = null; paint(); render(); say?.();
  if (came?.a) document.querySelector(`[data-a="${came.a}"]${came.id ? `[data-id="${came.id}"]` : ''}`)?.focus({ preventScroll: true });
  came = null;
}

/* ---------- choosing one thing: a small sheet over whatever is open ---------- */
let picking = null;
function menu(m) {
  const back = document.activeElement, box = $('#menu');
  const row = ([v, l, more]) => `<button role="option" data-v="${esc(v)}" data-name="${esc(norm(l))}" aria-selected="${v === m.now}">${more ? `<span>${esc(l)}<small class="quiet">${esc(more)}</small></span>` : esc(l)}${m.pills ? '' : icon('check')}</button>`;
  picking = m; m.back = back;
  box.innerHTML = `<div class="scrim"></div><div class="sheet ${m.pills ? 'pills' : ''}" role="dialog" aria-modal="true" aria-label="${esc(m.label)}"><div class="top"><h2 style="flex:1">${m.label}</h2><button class="round" data-shut aria-label="${t('close')}">${icon('x')}</button></div>
${m.find ? `<input class="search" type="search" placeholder="${t('search')}" aria-label="${t('search')}" autocomplete="off">` : ''}<div class="options" role="listbox" aria-label="${esc(m.label)}">${m.groups.map(([l, all]) => `${l ? `<h3>${l}</h3>` : ''}<div>${all.map(row).join('')}</div>`).join('')}</div></div>`;
  box.hidden = false; $('#app').inert = $('#over').inert = true;
  const on = $('[aria-selected=true]', box);
  on?.scrollIntoView({ block: 'center' }); (on || $('[role=option]', box))?.focus({ preventScroll: true });
  guard();
}
function shutMenu() {
  const m = picking, box = $('#menu');
  if (!m) return;
  picking = null;
  const node = $('.sheet', box), scrim = $('.scrim', box), done = () => { if (!picking) { box.hidden = true; box.innerHTML = ''; } };
  $('#over').inert = false; $('#app').inert = !!layer;
  if (calm.matches) done(); else { scrim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }); node.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: 230, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'forwards' }).finished.then(done, done); }
  if (m.back?.isConnected) m.back.focus({ preventScroll: true });
}
$('#menu').addEventListener('click', (e) => {
  const el = e.target.closest('[role=option]');
  if (el && picking) { const m = picking, v = m.groups.flatMap(([, all]) => all).find(([x]) => String(x) === el.dataset.v)[0]; buzz(); shutMenu(); if (v !== m.now) m.pick(v); } else if (e.target.closest('[data-shut],.scrim')) shutMenu();
});
$('#menu').addEventListener('input', (e) => { const q = norm(e.target.value.trim()); document.querySelectorAll('#menu [role=option]').forEach((b) => { b.hidden = !!q && !b.dataset.name.includes(q); }); });
const languageMenu = () => menu({ label: t('language'), now: S.settings().lang === 'auto' ? lang() : S.settings().lang, groups: [['', Object.entries(LANGS).map(([k, l]) => [k, l, langName(k)])]], pick: (l) => S.saveSettings({ lang: l }) });

let toastTimer;
const hush = () => { $('#toast').className = ''; };
function toast(text, undo, word = t('undo')) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(text)}</span>${undo ? `<button>${icon('undo')}${word}</button>` : '<i style="width:8px"></i>'}`;
  el.className = 'on';
  requestAnimationFrame(perch);
  if (undo) $('button', el).onclick = () => { el.className = ''; undo(); };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = ''; }, undo ? 7000 : 3000);
}
/* above whatever button is at the bottom, never over a title */
function perch() {
  const el = $('#toast'), box = $('#screen').getBoundingClientRect(), k = box.height / ($('#screen').offsetHeight || box.height), foot = [...document.querySelectorAll(layer ? '#over .page footer' : '#view .dock,#view .float')].find((x) => x.offsetHeight) || (layer ? null : $('.tabs')), top = foot?.getBoundingClientRect();
  // a page may still be sliding in, so its button is measured by its height
  el.style.bottom = `${top && layer ? top.height / k + 8 : top && top.top > box.top + box.height / 2 ? (box.bottom - top.top) / k + 12 : 24}px`;
}

const dateOf = (at) => new Date(at).toLocaleDateString('en-CA');
/* what changed between before and now, as things to log */
const told2 = (id, now) => { const d = round3(now - S.left(id)); return Math.abs(d) < 0.004 ? [] : [d < 0 ? { i: id, t: 'use', q: -d } : { i: id, t: 'count', q: d }]; };
// on the way down, 1.3 goes to 1.25 and then to 1: always a number people say
const stepTo = (q, step, up) => { const k = q / step; return Math.max(0, round3((up ? Math.floor(k + 1.0001) : Math.ceil(k - 1.0001)) * step)); };
const unitAfter = (it, n) => (it.unit === 'pcs' ? '' : unitName(it.unit, n));
/* one product: how much there is, how much a month takes, and when to buy. Closing it keeps the changes too. */
function useSheet(id) {
  const it = S.item(id), have = S.left(id), all = full(it);
  const st = { have, min: it.min >= 0 ? it.min : -1, still: !!it.still, cost: '', typed: false, per: sizeOf(it) }, was = { ...st }, p0 = priceNow(id), known = knows().find((x) => x.it.id === id);
  const low = () => (st.min >= 0 ? st.min : quarter(all, it.step)), value = (k) => (k === 'min' ? low() : st[k]);
  const show = () => { for (const k of ['have', 'min']) { const el = $(`.plan [data-f=${k}]`); if (el && el !== document.activeElement) el.value = fmt(value(k)); if (el) el.nextElementSibling.textContent = unitAfter(it, value(k)); } refill($('.hero'), it, st.have, Math.max(all, low() + it.step), low()); };
  const cost = () => { if (!st.typed) { const n = priceFor(st.per, it, p0); st.cost = n ? inField(n) : ''; } }; cost();
  const keep = () => {
    const now = S.item(id), made = told2(id, st.have);
    const size = st.per.n > 0 && (st.per.n !== was.per.n || st.per.u !== was.per.u) ? { forQ: st.per.n, forU: st.per.u } : null;
    if (st.min !== was.min || size) S.saveItem({ ...now, ...(st.min !== was.min ? { min: st.min } : {}), ...size });
    if (st.still !== was.still) follow(it, !st.still);
    if (st.typed && st.per.n > 0 && cash(st.cost) > 0 && cash(st.cost) !== priceFor(st.per, it, p0)) S.log([{ i: id, t: 'price', p: (cash(st.cost) / inItem(st.per, it)) * per(it) }]);
    if (made.length) { const back = S.log(made); buzz(); return () => toast(`${named(it)}: ${st.have ? plainText(t('left', { n: amount(st.have, it) })) : t('finished')}`, () => S.unlog(back)); }
    return () => {};
  };
  const row = (k, l) => `<div class="plan" data-row="${k}"><b>${l}</b><div class="lots"><button class="round" data-a="less" data-k="${k}" aria-label="${t('less')}, ${l}">${icon('minus')}</button><label><input data-f="${k}" inputmode="decimal" autocomplete="off" aria-label="${l}" value="${fmt(value(k))}"><small class="quiet">${esc(unitAfter(it, value(k)))}</small></label><button class="round" data-a="more" data-k="${k}" aria-label="${t('more')}, ${l}">${icon('plus')}</button></div></div>`;
  open({
    label: named(it), leave: keep,
    html: () => `<div class="grab acts">${round('dots', t('options'), 'menu')}<i></i>${round('x', t('close'), 'close')}</div>
<div class="hero">${filled({ ...it, big: 1 }, st.have, Math.max(all, low() + it.step), low())}<h2>${label(it)}</h2>${known ? `<p class="quiet">${lastsText(known)}</p>` : ''}</div>
<div class="plans">${row('have', t('leftNow'))}${row('min', t('minimum'))}${S.settings().prices ? `<div class="plan" data-row="cost"><b>${t('aPrice')}</b><input class="price" data-a="pricing" data-k="cost" data-f="cost" inputmode="decimal" autocomplete="off" placeholder="${esc(S.settings().money) || '–'}" aria-label="${t('aPrice')}, ${esc(S.settings().money)}" value="${esc(st.cost)}"><i class="quiet">/</i>${sizeBox(st.per, 'cost', t('aPrice'))}</div>` : ''}${known && S.settings().auto ? `<button class="flip-row plan" data-a="still" role="switch" aria-checked="${!st.still}"><span>${t('autoDown')}</span><i class="switch"></i></button>` : ''}</div>
<button class="main" data-a="save">${t('save')}</button>${have ? `<button class="plain" data-a="gone">${t('allGone')}</button>` : ''}`,
    on: {
      gone: () => { st.have = 0; close(); }, pricing,
      less: ({ dataset: { k } }) => { st[k] = stepTo(value(k), it.step, false); show(); buzz(); },
      more: ({ dataset: { k } }) => { st[k] = stepTo(value(k), it.step, true); show(); buzz(); },
      perUnit: () => { st.per = turnSize(st.per, it); cost(); paint(); buzz(); },
      still: (el) => { st.still = !st.still; el.setAttribute('aria-checked', !st.still); buzz(); },
      menu: () => { const say = keep(); menuSheet(id); say(); }, save: () => close(),
    },
    input: (el) => { const v = num(el.value), { f } = el.dataset; if (f === 'cost') { st.cost = el.value; st.typed = true; return; } if (f === 'per') { st.per = { ...st.per, n: v > 0 ? v : 0 }; sayUnit(el, st.per); cost(); $('.sheet input.price').value = st.cost; return; } if (Number.isNaN(v)) { if (!el.value.trim() && f === 'have') st.have = 0; } else st[f] = v; show(); },
  });
}

/* off the shelf at once: a slip is one tap away from being undone */
function offShelf(id) {
  const it = S.item(id);
  S.saveItem({ ...it, gone: 1 }); close();
  toast(t('removed', { name: named(it) }), () => S.saveItem({ ...S.item(id), gone: 0 }));
}
/* rows with a minus, an amount and a plus */
/* what a full one is: what this home usually has, or a pack of something new */
const topOf = (it, have) => Math.max(S.item(it.id) ? full(it) : it.pack, S.item(it.id) ? 0 : have);
const stockRows = (list, now) => `<div class="rows">${list.map((it) => `<div class="stock" data-id="${it.id}">${filled(it, now[it.id], topOf(it, now[it.id]))}<b>${label(it)}</b><div class="lots"><button class="round" data-a="less" data-id="${it.id}" aria-label="${t('less')}, ${label(it)}">${icon('minus')}</button><label><input data-id="${it.id}" inputmode="decimal" autocomplete="off" aria-label="${label(it)}" value="${fmt(now[it.id])}"><small class="unit quiet">${it.unit === 'pcs' ? '' : esc(unitName(it.unit, now[it.id]))}</small></label><button class="round" data-a="more" data-id="${it.id}" aria-label="${t('more')}, ${label(it)}">${icon('plus')}</button></div></div>`).join('')}</div>`;
function stockMove(list, now, id, up, by) {
  const it = list.find((x) => x.id === id), row = $(`.stock[data-id="${id}"]`);
  now[id] = stepTo(now[id], by ? by(it) : it.step, up); buzz();
  $('input', row).value = fmt(now[id]); $('.unit', row).textContent = unitAfter(it, now[id]); refill(row, it, now[id], topOf(it, now[id]));
}
function stockType(list, now, el) { const v = num(el.value), { id } = el.dataset; now[id] = Number.isNaN(v) ? (el.value.trim() ? now[id] : 0) : v; const it = list.find((x) => x.id === id), row = el.closest('.stock'); $('.unit', row).textContent = unitAfter(it, now[id]); refill(row, it, now[id], topOf(it, now[id])); }
/* the whole shelf in one list: less when some was used, more when there is more */
function stockPage() {
  const list = shelf(), now = Object.fromEntries(list.map((it) => [it.id, S.left(it.id)]));
  const keep = () => { const made = list.filter((it) => !S.item(it.id).gone).flatMap((it) => told2(it.id, now[it.id])); if (!made.length) return () => {}; const back = S.log(made); buzz(); return () => toast(t('saved'), () => S.unlog(back)); };
  open({
    page: true, label: t('update'), leave: keep,
    html: () => `<header>${round('back', t('back'), 'close')}<h1>${t('update')}</h1></header><main><p class="quiet small" style="margin:0 2px 6px">${t('updateNote')}</p>
${stockRows(list, now)}</main><footer><button class="main" data-a="save">${t('save')}</button></footer>`,
    on: { less: (el) => stockMove(list, now, el.dataset.id, false), more: (el) => stockMove(list, now, el.dataset.id, true), save: () => close() },
    input: (el) => stockType(list, now, el),
  });
}
/* hold a picture: the quick choices */
function menuSheet(id) {
  const it = S.item(id), have = S.left(id), row = (a, ic, l) => `<button class="cell" data-a="${a}">${icon(ic)}<span>${l}</span></button>`;
  open({
    label: named(it),
    html: () => `<div class="top"><span style="width:64px;flex:none">${pic(it)}</span><h2 style="flex:1">${label(it)}<small class="quiet" style="display:block;font-size:14px;font-weight:400">${have ? t(S.guessed(id) ? 'aboutLeft' : 'left', { n: amount(have, it) }) : t(S.guessed(id) ? 'maybeOut' : 'finished')}</small></h2>${round('x', t('close'), 'close')}</div>
<div class="cells"><label class="cell">${icon('photo')}<span>${t('changePic')}</span><input class="hide" type="file" accept="image/*" data-photo></label>${it.photo && (BY_ID[it.pic] || it.shape) ? row('plainPic', 'x', t('firstPic')) : ''}${row('months', 'undo', t('history'))}${S.settings().prices && (priceNow(id) || bought(it).length) ? row('costs', 'spending', t('prices')) : ''}</div><div class="cells low">${row('remove', 'bin', t('removeShelf'))}</div>`,
    on: {
      months: () => historySheet(id), costs: () => { layer = null; costPage(id); }, remove: () => offShelf(id), plainPic: () => { const { photo: _, cut: __, ...rest } = S.item(id); S.saveItem(rest); close(); },
    },
    photo: (f) => photoPage(f, (got) => { const { cut: _, ...rest } = S.item(id); S.saveItem({ ...rest, ...got }); layer = null; close(); }),
  });
}
let held = null, justHeld = 0;
document.addEventListener('pointerdown', (e) => {
  justHeld = 0;
  const el = e.target.closest('#view [data-a=use]');
  if (!el || tour.on || e.button) return;
  held = { x: e.clientX, y: e.clientY, timer: setTimeout(() => { held = null; justHeld = Date.now(); buzz(); menuSheet(el.dataset.id); }, 450) };
});
const letGo = () => { clearTimeout(held?.timer); held = null; };
document.addEventListener('pointermove', (e) => { if (held && Math.hypot(e.clientX - held.x, e.clientY - held.y) > 10) letGo(); });
['pointerup', 'pointercancel'].forEach((k) => document.addEventListener(k, () => { if (justHeld) justHeld = Date.now(); letGo(); }));
// a mouse wheel moves the row of names sideways
document.addEventListener('wheel', (e) => { const c = e.target.closest?.('.chips'); if (c && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { c.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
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

/* the unit of a thing: chosen from a list, or typed */
const unitWord = (u) => (u === '' ? '–' : WEIGHT.includes(u) || VOLUME.includes(u) ? unitName(u) : cap(unitName(u)));
const unitField = (st) => `<div class="field">${t('unit')}${chosen('unit', unitWord(st.unit), t('unit'))}</div>`;
const unitMenu = (now, pick) => menu({ label: t('unit'), now, pick, pills: true, groups: [[t('weight'), WEIGHT], [t('volume'), VOLUME], [t('countUnit'), [...COUNT, ...(now && ![...WEIGHT, ...VOLUME, ...COUNT].includes(now) ? [now] : [])]]].map(([l, all]) => [l, all.map((u) => [u, unitWord(u)])]) });

/* choose from the pictures */
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g, '');
const placeName = (p) => (p === 'ME' ? t('middleEast') : cap(countryName(p)));
// what nearly every home has: together under the first tab, nothing chosen yet
const BASICS = 'onion potato tomato banana milk eggs chicken slicedbread rice pasta tableoil sugarjar salt coffee tea rolls dish soap'.split(' ');
function addPage() {
  const places = S.settings().places, basic = !S.items().length && BASICS.length ? [...BASICS, ...CATALOG.filter((c) => c.places.includes(places[0])).slice(0, 6).map((c) => c.id)].filter((x, k, all) => all.indexOf(x) === k) : [];
  const tabs = [...(basic.length ? ['*'] : []), ...SHELVES, ...places], st = { shelf: tabs[0], q: '', picked: [], own: [], made: {}, paid: {} }, title = basic.length ? t('whatUse') : t('addItems');
  const mine = new Set(S.items().map((i) => i.pic));
  // the name first, then a word that starts like it, then anything that has it inside
  const rank = (c, q) => { const n = norm(nameOf(c.id)), all = norm(`${c.name} ${c.also} ${alsoCalled(c.id)}`); return n.startsWith(q) ? 1 : ` ${n} ${all}`.includes(' ' + q) ? 2 : q.length > 2 && `${n} ${all}`.includes(q) ? 3 : 0; };
  const near = (c) => !c.places.length || c.places.some((p) => places.includes(p)) || mine.has(c.id);
  const found = () => { const q = norm(st.q.trim()); return q ? CATALOG.map((c) => [c, rank(c, q)]).filter(([, r]) => r).sort((a, b) => a[1] - b[1] || near(b[0]) - near(a[0])).map(([c]) => c) : st.shelf === '*' ? basic.map((id) => BY_ID[id]) : PLACES.includes(st.shelf) ? CATALOG.filter((c) => c.places.includes(st.shelf)) : CATALOG.filter((c) => c.shelf === st.shelf && near(c)); };
  const grid = () => {
    const list = found(), q = st.q.trim();
    const free = list.filter((c) => !mine.has(c.id)), all = free.length && free.every((c) => st.picked.includes(c.id));
    return `${free.length > 1 && !q ? `<button class="plain every" data-a="every">${t(all ? 'pickNone' : 'pickAll')}</button>` : ''}<div class="shelf" style="margin-top:4px">${q ? '' : st.own.map((it) => `<button class="pick" data-a="pick" data-id="${it.id}" aria-pressed="${st.picked.includes(it.id)}">${pic(it)}<b>${label(it)}</b><small></small><span class="tick">${icon('check')}</span></button>`).join('')}${list.map((c) => `<button class="pick ${mine.has(c.id) ? 'have' : ''}" data-a="pick" ${mine.has(c.id) ? 'disabled' : ''} data-id="${c.id}" aria-pressed="${st.picked.includes(c.id)}">${pic({ pic: c.id })}<b>${nameOf(c.id)}</b><small>${mine.has(c.id) ? t('onShelf') : st.q && !near(c) ? placeName(c.places[0]) : ''}</small><span class="tick">${icon('check')}</span></button>`).join('')}</div>
<button class="row" data-a="own" style="margin-top:10px">${pic({ name: q || t('name'), shape: 'jar', colour: 'D9A441' })}<div><b>${q ? t('make', { q: esc(q) }) : t('somethingElse')}</b><span class="quiet small">${t('giveContainer')}</span></div>${icon('next')}</button>`;
  };
  const foot = () => `<button class="main" data-a="save" ${st.picked.length ? '' : 'disabled'}>${st.picked.length ? `${t('nextStep')} (${fmt(st.picked.length)})` : t('tapWhatUse')}</button>`;
  const more = () => { const b = $('.every'), ids = found().filter((c) => !mine.has(c.id)); if (b) b.textContent = t(ids.every((c) => st.picked.includes(c.id)) ? 'pickNone' : 'pickAll'); };
  const self = {
    page: true, label: title, take: (it, paid) => { st.own.push(it); st.picked.push(it.id); if (paid) st.paid[it.id] = paid; st.q = ''; open(self); $('.page main').scrollTop = 0; },
    html: () => `<header>${round('back', t('back'), 'close')}<h1>${title}</h1></header>
<main><input class="search" type="search" placeholder="${t('search')}" aria-label="${t('search')}" autocomplete="off" value="${esc(st.q)}">
<div class="chips">${tabs.map((s) => `<button data-a="shelf" data-k="${s}" aria-pressed="${!st.q && s === st.shelf}">${s === '*' ? t('basics') : PLACES.includes(s) ? placeName(s) : shelfName(s)}</button>`).join('')}</div><div id="grid">${grid()}</div></main><footer>${foot()}</footer>`,
    on: {
      shelf: (el) => { st.shelf = el.dataset.k; st.q = ''; const x = $('.chips').scrollLeft; paint(); $('.chips').scrollLeft = x; $('.chips [aria-pressed=true]').scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); $('.page main').scrollTop = 0; },
      pick: (el) => {
        const id = el.dataset.id, on = st.picked.includes(id);
        st.picked = on ? st.picked.filter((x) => x !== id) : [...st.picked, id];
        el.setAttribute('aria-pressed', !on);
        $('.page footer').innerHTML = foot(); more();
      },
      every: () => {
        const ids = found().filter((c) => !mine.has(c.id)).map((c) => c.id), all = ids.every((id) => st.picked.includes(id));
        st.picked = all ? st.picked.filter((id) => !ids.includes(id)) : [...new Set([...st.picked, ...ids])];
        $('#grid').innerHTML = grid(); $('.page footer').innerHTML = foot(); $('.every')?.focus({ preventScroll: true });
      },
      own: () => ownPage(st.q.trim(), self),
      save: () => {
        const of = asHere(st.picked.filter((id) => BY_ID[id])), at = Date.now();
        amountsPage(st.picked.map((id, k) => (of[id] ? (st.made[id] ||= itemOf(of[id], at + k)) : st.own.find((x) => x.id === id))), st, self);
      },
    },
    input: (el) => { st.q = el.value; $('#grid').innerHTML = grid(); document.querySelectorAll('.chips button').forEach((b) => b.setAttribute('aria-pressed', !st.q && b.dataset.k === st.shelf)); },
  };
  open(self);
}

/* the products as this home buys them, and putting them on the shelf */
const asHere = (ids) => Object.fromEntries(ids.map((id) => [id, inMeasure(atHome(BY_ID[id], S.me().country || S.settings().country), S.settings().measure)]));
const itemOf = (c, made) => ({ id: S.uid(), pic: c.id, name: c.name, unit: c.unit, need: c.need, pack: c.pack, step: c.step, word: c.word, made, ...(c.keeps ? { keeps: c.keeps } : {}) });
/* half a pack: how amounts go up when a lot is said at once */
const half = (it) => Math.max(it.step, round3(Math.round(it.pack / 2 / it.step) * it.step));
/* the second step: how much there is now */
function amountsPage(list, st, from) {
  st.now ||= {};
  list.forEach((it) => { st.now[it.id] ??= 0; });
  open({
    page: true, label: t('haveTitle'), from,
    html: () => `<header>${round('back', t('back'), 'close')}<h1>${t('haveTitle')}</h1></header><main><p class="quiet" style="margin:0 2px 8px">${t('haveNote')}</p>${stockRows(list, st.now)}</main><footer><button class="main" data-a="save">${t('putShelf')}</button></footer>`,
    on: {
      less: (el) => stockMove(list, st.now, el.dataset.id, false, half), more: (el) => stockMove(list, st.now, el.dataset.id, true, half),
      save: () => {
        if (!S.me().name) { const { measure, money } = S.settings(); S.saveProfile({ name: t('myHome'), face: 'avocado' }); S.saveSettings({ measure, money }); }
        S.saveItems(list);
        const log = [...list.filter((it) => st.now[it.id] > 0).map((it) => ({ i: it.id, t: 'count', q: st.now[it.id] })), ...list.filter((it) => st.paid[it.id]).map((it) => ({ i: it.id, t: 'price', p: st.paid[it.id] }))];
        if (log.length) S.log(log);
        if (!S.status.demo) navigator.storage?.persist?.().catch(() => {}); // ask the browser not to clear it by itself
        layer = null; ui.tab = 'home'; close(); $('#view').scrollTop = 0; buzz();
      },
    },
    input: (el) => stockType(list, st.now, el),
  });
}

/* something with no picture */
function ownPage(name, from) {
  const st = { name, shape: 'jar', colour: 'D9A441', photo: '', cut: null, unit: 'pcs', price: '' };
  const f = (k, l, mode = 'decimal', ph = '') => `<label class="field">${l}<input data-f="${k}" inputmode="${mode}" autocomplete="off" value="${esc(st[k])}" placeholder="${ph}"></label>`;
  const show = () => pic({ ...st, name: st.name.trim() || t('name'), big: 1 });
  const by = () => `${t('priceFor', { x: oneOf({ unit: st.unit }) }).trim()} (${t('optional')})`;
  open({
    page: true, label: t('newItem'),
    html: () => `<header>${round('back', t('back'), 'back')}<h1>${t('newItem')}</h1></header><main>
<div id="own" style="width:200px;margin:-6px auto 0">${show()}</div>
${photoInput(t(st.photo ? 'otherPhoto' : 'takePhoto'))}
<div class="shapes">${Object.keys(SHAPES).map((s) => `<button data-a="shape" data-k="${s}" aria-label="${noun(s)}" aria-pressed="${!st.photo && st.shape === s}"><span class="pic"><img src="img/own/${s}-DADBDC.webp" alt=""></span></button>`).join('')}</div>
<div class="dots">${Object.keys(COLOURS).map((c, k) => `<button data-a="colour" data-k="${c}" aria-label="${colourName(k)}" aria-pressed="${!st.photo && st.colour === c}"><i style="background:#${c}"></i></button>`).join('')}</div>
<div class="fields">${f('name', t('name'), 'text')}</div>
<div class="fields">${unitField(st)}</div></main>
<footer><button class="main" data-a="save">${t('add')}</button></footer>`,
    on: {
      back: () => open(from),
      unit: () => unitMenu(st.unit, (u) => { st.unit = u; paint(); }),
      shape: (el) => { st.shape = el.dataset.k; st.photo = ''; paint(); },
      colour: (el) => { st.colour = el.dataset.k; st.photo = ''; paint(); },
      save: () => {
        const n = cap(st.name.trim());
        if (!n) { toast(t('giveName')); $('[data-f=name]').focus(); return; }
        from.take({ id: S.uid(), name: n, unit: st.unit, ...usual(st.unit), word: '', made: Date.now(), ...(st.photo ? { photo: st.photo, ...(st.cut ? { cut: st.cut } : {}) } : { shape: st.shape, colour: st.colour }) }, num(st.price) > 0 ? num(st.price) : 0);
      },
    },
    photo: (f) => photoPage(f, (got) => { Object.assign(st, { cut: null }, got); paint(); }),
    input: (el) => {
      st[el.dataset.f] = el.value; if (el.dataset.f === 'name') $('#own').innerHTML = show();
    },
  });
}
/* a photo someone took. It is cut out by the phone and stands on the shelf like the others, or stays whole; for a face it is round */
const photoInput = (label, cls = 'main soft') => `<label class="${cls}">${icon('photo')}<span>${label}</span><input class="hide" type="file" accept="image/*" data-photo></label>`;
async function photoPage(file, done, round_ = false) {
  const from = layer, st = { mode: round_ ? 'whole' : 'cut', busy: true, cut: null, src: null, bad: false, at: { x: 0.5, y: 0.5, zoom: 1 } };
  let turn = 0;
  const now = () => (st.mode === 'cut' ? st.cut : round_ ? photo.square(st.src, st.at, 440) : photo.tile(st.src, st.at));
  const draw = () => { const c = $('#studio canvas'); if (!c || !st.src || layer !== self) return; const g = c.getContext('2d'), it = now(); g.clearRect(0, 0, 440, 440); if (it?.canvas) g.drawImage(it.canvas, 0, 0, 440, 440); };
  const self = {
    page: true, from, label: t('photo'),
    html: () => `<header>${round('back', t('back'), 'close')}<h1>${t('photo')}</h1></header><main class="studio">
<div id="studio" class="${round_ ? 'round_' : ''} ${st.busy ? 'busy' : ''} ${st.mode}"><canvas width="440" height="440" role="img" aria-label="${t('photo')}"></canvas>${st.busy ? '<i class="scan"></i>' : ''}</div>
<p class="quiet small" role="status">${st.busy ? t('cutting') : st.mode === 'whole' ? t('moveIt') : t('plainTip')}</p>
${round_ ? '' : `<div class="seg">${[['cut', t('cutOut')], ['whole', t('wholePhoto')]].map(([k, l]) => `<button data-a="mode" data-k="${k}" aria-pressed="${st.mode === k}" ${st.busy || (k === 'cut' && !st.cut) ? 'disabled' : ''}>${l}</button>`).join('')}</div>`}
${photoInput(t('otherPhoto'), 'plain')}</main><footer><button class="main" data-a="save" ${st.busy ? 'disabled' : ''}>${t('usePhoto')}</button></footer>`,
    on: {
      mode: (el) => { st.mode = el.dataset.k; paint(); draw(); },
      save: async () => { const it = now(), { blob, url } = await photo.pack(round_ ? photo.square(st.src, st.at).canvas : it.canvas, !round_); try { const saved = await S.savePhoto(blob, url); layer = from; paint(); done({ photo: saved, ...(round_ ? {} : { cut: it.box }) }); } catch { toast(t('photoNo')); } },
    },
    photo: (f) => load(f),
  };
  const load = async (f) => {
    const me = turn += 1;
    Object.assign(st, { busy: !round_, cut: null, src: null, mode: round_ ? 'whole' : 'cut', at: { x: 0.5, y: 0.5, zoom: 1 } });
    try { st.src = await photo.read(f); } catch { if (layer === self) { layer = from; paint(); } toast(t('photoBad')); return; }
    if (layer !== self) open(self); else paint();
    const c = $('#studio canvas'); if (!round_) c.getContext('2d').drawImage(photo.tile(st.src, { ...st.at }).canvas, 0, 0); else draw();
    if (round_) return;
    let it = null; try { it = await photo.cut(st.src); } catch { /* the whole photo is still there */ }
    if (me !== turn || layer !== self) return;
    st.busy = false; if (it?.canvas) st.cut = it; if (!it?.good) st.mode = 'whole';
    paint(); draw(); if (it?.good) { buzz(); $('#studio').classList.add('done'); }
  };
  await load(file);
  // move it with a finger, make it bigger with two, or with a wheel
  const fingers = new Map(), box = () => $('#studio');
  const mine = (e) => layer === self && st.mode === 'whole' && !st.busy && e.target.closest?.('#studio');
  const down = (e) => { if (mine(e)) { fingers.set(e.pointerId, [e.clientX, e.clientY]); e.target.setPointerCapture?.(e.pointerId); } };
  const move = (e) => {
    if (!fingers.has(e.pointerId) || layer !== self) return;
    const old = [...fingers.values()].map((p) => [...p]); fingers.set(e.pointerId, [e.clientX, e.clientY]); const cur = [...fingers.values()], w = box().getBoundingClientRect().width * (round_ ? 1 : 0.76), short = Math.min(st.src.width, st.src.height) / st.at.zoom, mid = (p) => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length], [ax, ay] = mid(old), [bx, by] = mid(cur);
    st.at.x -= ((bx - ax) / w) * (short / st.src.width); st.at.y -= ((by - ay) / w) * (short / st.src.height);
    if (cur.length > 1) { const far = (p) => Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); st.at.zoom = Math.min(5, Math.max(1, (st.at.zoom * far(cur)) / (far(old) || 1))); }
    draw();
  };
  const up = (e) => fingers.delete(e.pointerId), wheel = (e) => { if (!mine(e)) return; e.preventDefault(); st.at.zoom = Math.min(5, Math.max(1, st.at.zoom * (e.deltaY < 0 ? 1.08 : 0.93))); draw(); };
  const keep = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]];
  keep.forEach(([k, f]) => document.addEventListener(k, f)); document.addEventListener('wheel', wheel, { passive: false });
  const gone = setInterval(() => { if (layer === self) return; clearInterval(gone); keep.forEach(([k, f]) => document.removeEventListener(k, f)); document.removeEventListener('wheel', wheel); }, 500);
}

/* after shopping: what was ticked is on the shelf. A new product gets its place there */
function shelve() {
  const got = wanted().list.filter((x) => ui.ticked.has(x.key)), ticks = [...ui.ticked], done = got.filter((x) => x.extra).map((x) => S.extras().find((e) => e.id === x.extra));
  const fresh = got.filter((x) => x.make).map((x, k) => ({ x, it: itemOf(x.make, Date.now() + k) }));
  if (fresh.length) S.saveItems(fresh.map((f) => f.it));
  const buy = [...got.filter((x) => x.it).map((x) => ({ i: x.it.id, t: 'buy', q: x.q })), ...fresh.map(({ x, it }) => ({ i: it.id, t: 'buy', q: x.q }))];
  const made = buy.length ? S.log(buy) : null;
  const wants = { ...ui.want }; got.forEach((x) => { delete ui.want[x.key]; });
  done.forEach((x) => S.saveExtra({ ...x, x: 1 })); ui.ticked.clear(); keepTicks(); buzz();
  if (buy.length) go('home'); else render();
  const say = () => toast(buy.length ? t('onShelfN', { n: buy.length }) : t('saved'), () => { if (made) S.unlog(made); if (fresh.length) S.saveItems(fresh.map((f) => ({ ...f.it, gone: 1 }))); done.forEach((x) => S.saveExtra({ ...x, x: 0 })); ui.ticked = new Set(ticks); ui.want = wants; keepTicks(); go('buy'); });
  const now = S.settings();
  if (!made || !EDITION.prices) { say(); return; }
  if (now.prices) { paidSheet(made, say); return; }
  say();
}
/* after shopping, for those who keep prices. What was bought is on the shelf already: this only adds what it cost */
function paidSheet(made, say) {
  const got = new Map();
  for (const [key, id] of made) { const e = S.items().flatMap((it) => S.entriesOf(it.id)).find((x) => x.id === id); if (e?.t === 'buy' && key) got.set(e.i, (got.get(e.i) || 0) + e.q); }
  const fill = (x) => { if (!x.typed) { const n = priceFor(x.size, x.it, x.was); x.p = n ? inField(n) : ''; } };
  const rows = [...got].map(([id, q]) => { const it = S.item(id), was = priceNow(id), size = it.forQ > 0 ? sizeOf(it) : { n: q, u: it.unit }, x = { it, q, was, size, first: size, p: '', typed: false }; fill(x); return x; });
  let save = false;
  // the price of one pack or one kilo, from what was written, and what the whole purchase cost
  const one = (x) => (!x.typed ? x.was || 0 : cash(x.p) > 0 && x.size.n > 0 ? (cash(x.p) / inItem(x.size, x.it)) * per(x.it) : 0), worth = (x) => round2((x.q / per(x.it)) * one(x)), all = (x) => Math.abs(inItem(x.size, x.it) - x.q) < 0.0005;
  const makes = (x) => (!all(x) && worth(x) ? `${sizeText({ n: x.q, u: x.it.unit })} = ${money(worth(x))}` : '');
  const sum = () => money(rows.reduce((n, x) => n + worth(x), 0));
  open({
    label: t('whatCost'), leave: () => { if (save) { S.pay(made, Object.fromEntries(rows.filter(worth).map((x) => [x.it.id, one(x)]))); const other = rows.filter((x) => x.size.n > 0 && (x.size.n !== x.first.n || x.size.u !== x.first.u)); if (other.length) S.saveItems(other.map((x) => ({ ...S.item(x.it.id), forQ: x.size.n, forU: x.size.u }))); } return say; },
    html: () => `<div class="top"><h2 style="flex:1">${t('whatCost')}</h2>${round('x', t('close'), 'close')}</div><p class="quiet">${t(rows.some((x) => x.was) ? 'costNote' : 'costFirst')}</p>
<div class="rows costs">${rows.map((x, k) => `<div class="row">${pic(x.it)}<div><b>${label(x.it)}</b>${sizeBox(x.size, k, `${label(x.it)}`)}<span class="quiet small" data-makes>${makes(x)}</span></div><input class="price" data-a="pricing" data-k="${k}" inputmode="decimal" autocomplete="off" placeholder="${esc(S.settings().money) || '–'}" aria-label="${label(x.it)}, ${esc(S.settings().money)}" value="${esc(x.p)}"></div>`).join('')}</div>
<div class="pay"><div class="bill"><span>${t('sumAll')}</span><b id="sum">${sum()}</b></div><button class="main" data-a="save">${t('save')}</button><button class="plain" data-a="close">${t('skip')}</button></div>`,
    on: { pricing, perUnit: (el) => { const x = rows[el.dataset.k]; x.size = turnSize(x.size, x.it); fill(x); paint(); buzz(); }, save: () => { if (!S.settings().money && rows.some(worth)) { moneyMenu(() => { save = true; close(); }); return; } save = true; close(); } },
    input: (el) => {
      const x = rows[el.dataset.k], row = el.closest('.row');
      if (el.dataset.f === 'per') { const v = num(el.value); x.size = { ...x.size, n: v > 0 ? v : 0 }; sayUnit(el, x.size); fill(x); $('.price', row).value = x.p; } else { x.p = el.value; x.typed = true; }
      $('[data-makes]', row).innerHTML = makes(x); $('#sum').innerHTML = sum();
    },
  });
}
const round2 = (n) => Math.round(n * 100) / 100;
/* a price as it stands in its field: no thousands mark, so that it is read back as it was written */
const inField = (n) => (n >= 1000 ? fmt(n) : fmtMoney(n));
/* a price as people write it: 15.000 and 1,200 are thousands, except where money has three decimals */
const MILLS = ['KWD', 'BHD', 'TND', 'OMR', 'JOD', 'LYD', 'IQD'].map((c) => CASH[c]).filter(Boolean);
const cash = (s) => { const v = latin(s).trim(); return /^[1-9]\d{0,2}([.,\s\u00a0\u202f'’]\d{3})+$/.test(v) && !MILLS.includes(S.settings().money) ? +v.replace(/\D/g, '') : num(v); };
/* what a price is for: 1 kg, 2 L, 6 pieces. Each product keeps its own, as it was written last */
const TWIN = { g: 'kg', kg: 'g', ml: 'L', L: 'ml', oz: 'lb', lb: 'oz', floz: 'gal', gal: 'floz' };
const sizeOf = (it) => (it.forQ > 0 && factorOf(it.forU, it.unit) ? { n: it.forQ, u: it.forU } : { n: !it.word && ['kg', 'L', 'lb', 'gal'].includes(it.unit) ? 1 : it.pack, u: it.unit });
const inItem = (b, it) => b.n * (factorOf(b.u, it.unit) || 1);
const priceFor = (b, it, p) => (p > 0 && b.n > 0 ? round2((inItem(b, it) / per(it)) * p) : 0);
const sizeText = (b) => (b.u === 'pcs' ? `${fmt(b.n)} ${esc(noun('piece', b.n))}` : fmt(b.n) + unit(b.n, b.u));
const sizeUnit = (b) => esc(b.u === 'pcs' ? noun('piece', b.n) : unitName(b.u, b.n));
const sizeBox = (b, k, name) => `<span class="per ${TWIN[b.u] ? 'two' : ''}" data-k="${k}"><input data-f="per" data-k="${k}" inputmode="decimal" autocomplete="off" aria-label="${name}, ${sizeUnit(b)}" value="${fmt(b.n)}">${TWIN[b.u] ? `<button data-a="perUnit" data-k="${k}"><span>${sizeUnit(b)}</span>${icon('open')}</button>` : `<small class="quiet">${sizeUnit(b)}</small>`}</span>`;
const sayUnit = (el, b) => { $('small,button span', el.parentElement).innerHTML = sizeUnit(b); };
/* kilos to grams and back: one kilo, or a usual pack of grams */
const turnSize = (b, it) => { const u = TWIN[b.u], big = ['kg', 'L', 'lb', 'gal'].includes(u); return { u, n: big ? 1 : it.unit === u ? it.pack : round3(Math.min(it.pack, 1) * factorOf(it.unit, u)) || 100 }; };
/* which money: asked the first time a price is written. The likely one is first, and nobody is stuck with it */
function moneyMenu(then) {
  let names; try { names = new Intl.DisplayNames([document.documentElement.lang, 'en'], { type: 'currency' }); } catch { /* the codes alone */ }
  const list = Object.entries(CASH).map(([code, sign]) => [sign, `${cap(names?.of(code) || code)}`, sign]).sort((a, b) => a[1].localeCompare(b[1], lang())), likely = moneyOf(guessCountry());
  menu({ label: t('whichMoney'), now: S.settings().money, find: true, groups: [['', list.filter((x) => x[0] === likely)], ['', list.filter((x) => x[0] !== likely)]].filter((g) => g[1].length), pick: (sign) => { S.saveSettings({ money: sign }); then?.(); } });
}
/* a tap on a price that has no money yet asks for it, then goes back to that price */
function pricing(el) {
  if (S.settings().money) return;
  const q = `#over [data-a=pricing][data-k="${el.dataset.k}"]`;
  el.blur(); moneyMenu(() => { paint(); setTimeout(() => $(q)?.focus(), 280); });
}
const keepSwitch = () => S.saveSettings({ prices: !S.settings().prices });
/* one product: its price now, and what was paid each time. A wrong one is put right here */
function costPage(id) {
  const from = layer, it = S.item(id), size = sizeOf(it), all = bought(it), whole = (e) => (e.p ? round2((e.q / per(it)) * e.p) : 0);
  panel(named(it), () => {
    const list = S.pricesOf(id).map((x) => priceFor(size, it, x.p)), last = list.at(-1), was = list.at(-2), d = was ? round2(last - was) : 0, of = sizeText(size);
    return `<div class="costpic">${pic(it)}</div>${last ? `<p class="sum" style="text-align:center">${money(last)}</p><p class="quiet small" style="text-align:center;margin-top:2px">${of}${was ? ` · <span class="${d > 0 ? 'low' : ''}">${d ? t(d > 0 ? 'costMore' : 'costLess', { x: money(Math.abs(d)) }) : t('costSame')}</span>` : ''}</p>` : ''}
${all.length ? `<h2 class="head" style="margin-top:26px">${t('whatYouPaid')}</h2><div class="rows">${all.slice(0, 24).map((e, k) => `<label class="row"><div><b>${dayAt(e.at)}</b><span class="quiet small">${amount(e.q, it) || fmt(e.q)}</span></div><input class="price" data-a="pricing" data-k="${k}" ${S.status.look ? 'disabled' : ''} inputmode="decimal" autocomplete="off" placeholder="${esc(S.settings().money) || '–'}" aria-label="${dayAt(e.at)}, ${esc(S.settings().money)}" value="${whole(e) ? inField(whole(e)) : ''}"></label>`).join('')}</div>` : `<p class="quiet" style="text-align:center;margin-top:20px">${t('spendNone')}</p>`}`;
  }, { from, on: { pricing }, change: (el) => {
    const k = +el.dataset.k, e = S.entriesOf(id).find((x) => x.id === all[k]?.id), v = cash(el.value);
    if (!e || (v || 0) === whole(e)) return;
    S.repay(e, v > 0 ? (v / e.q) * per(it) : 0); all[k] = S.entriesOf(id).find((x) => x.id === e.id); paint();
  } });
}

/* Mouna can lower the amounts by itself. Off until someone wants it, so it is explained where it is turned on */
const knows = () => shelf().map((it) => { const r = S.rhythm(it.id), some = r ? round3(Math.max(1, Math.round(full(it) / it.pack)) * it.pack) : 0; return { it, days: r ? Math.max(1, Math.round(some / r)) : 0, some }; }).filter((x) => x.days);
const lastsText = ({ it, some, days }) => t('lastsYou', { x: amount(some, it) || fmt(some), n: days });
function autoPage() {
  const from = layer, step = (n, f, k) => `<li>${filled({ pic: 'milk' }, f, 1)}<span>${t(k)}</span></li>`;
  if (!S.settings().autoAsked) S.saveSettings({ autoAsked: 1 });
  panel(t('autoTitle'), () => {
    const on = S.settings().auto, list = knows();
    return `<div class="cells" style="margin-top:0"><button class="flip-row" data-a="auto" role="switch" aria-checked="${!!on}">${icon('clock')}<span>${t('autoTitle')}</span><i class="switch"></i></button></div>
<p class="quiet" style="margin:12px 4px 4px">${t('autoWhat')}</p>
<ol class="steps">${step(1, 1, 'autoHow1')}${step(2, 0.5, 'autoHow2')}${step(3, 0.18, 'autoHow3')}</ol>
<h2 class="head">${t('autoKnows')}</h2>${list.length ? `<div class="rows">${list.map((x) => `<div class="row">${pic(x.it)}<div><b>${label(x.it)}</b><span class="quiet small">${lastsText(x)}</span></div>${on ? `<button class="bare" data-a="one" data-id="${x.it.id}" role="switch" aria-checked="${!x.it.still}" aria-label="${t('autoDown')}, ${label(x.it)}"><i class="switch"></i></button>` : ''}</div>`).join('')}</div>` : `<p class="quiet">${t('autoNothing')}</p>`}`;
  }, { from, on: {
    auto: () => { S.setAuto(!S.settings().auto); buzz(); paint(); },
    one: (el) => { const it = S.item(el.dataset.id); follow(it, !!it.still); buzz(); paint(); },
  } });
}
/** Let one product go down by itself, or not. */
function follow(it, on) { S.settle(it.id); S.saveItem({ ...S.item(it.id), still: on ? 0 : 1, goes: Date.now() }); }
/* the first time Mouna has learnt something, it says so, once */
function offer() {
  const now = S.settings(), x = now.auto || now.autoAsked || S.status.look ? null : knows()[0];
  return x ? `<div class="offer"><button data-a="autoPage">${pic(x.it)}<span><b>${t('autoOffer', { x: label(x.it) })}</b><small class="quiet">${t('autoOffer2')}</small></span>${icon('next')}</button>${round('x', t('noThanks'), 'autoNo')}</div>` : '';
}

/* before shopping: what Mouna is least sure of, one thing at a time. The answers count when the check is left, all as one change */
const toAsk = () => (S.status.look ? [] : askable(new Set(wanted().list.map((x) => x.it?.id).filter(Boolean))));
function checkPage() {
  const list = toAsk(), said = {};
  let at = 0, over = !list.length;
  const done = () => {
    const made = [], extra = [], seen = [];
    for (const it of list) {
      const say = said[it.id], all = full(it), low = lowest(it), have = S.left(it.id);
      if (!say) continue;
      const some = Math.max(low, 0) || it.step, enough = Math.max(have, stepTo(all / 2 + it.step / 2, it.step, false), round3(low + it.step));
      seen.push({ ...S.item(it.id), seen: Date.now() });
      if (say === 'low' && some > low) extra.push(it.id);
      made.push(...told2(it.id, say === 'out' ? 0 : say === 'low' ? some : enough));
    }
    if (seen.length) S.saveItems(seen);
    const back = made.length ? S.log(made) : null, more = extra.map((i) => S.saveExtra({ i }));
    if (!over && !seen.length) return undefined;
    return () => { const n = wanted().list.length; toast(n ? t('listReady', { n }) : t('enough'), back || more.length ? () => { if (back) S.unlog(back); more.forEach((x) => S.saveExtra({ ...x, x: 1 })); } : null); };
  };
  if (!list.length) { done()(); return; }
  const next = () => { at += 1; if (at < list.length) paint(false); else { over = true; close(); } };
  open({
    page: true, label: t('checkTitle'), leave: done,
    html: () => {
      const it = list[at], all = 1, b = (k, f, l) => `<button data-a="say" data-k="${k}" aria-pressed="${said[it.id] === k}">${filled(it, f, all)}<span>${l}</span></button>`;
      return `<header>${round('back', t('back'), 'before')}<h1>${t('checkTitle')}</h1></header><main class="check"><p class="quiet">${t('nOf', { n: fmt(at + 1), m: fmt(list.length) })}</p><h2>${label(it)}</h2><p class="quiet">${t('looksLike')}</p><div class="three">${b('out', 0, t('lvlOut'))}${b('low', 0.22, t('lvlLow'))}${b('ok', 0.8, t('lvlOk'))}</div></main><footer><button class="plain" data-a="skip">${t('dontKnow')}</button></footer>`;
    },
    on: {
      say: (el) => { said[list[at].id] = el.dataset.k; buzz(); el.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === el)); const me = layer; el.parentNode.style.pointerEvents = 'none'; setTimeout(() => { if (layer === me) next(); }, calm.matches ? 0 : 220); },
      skip: () => { delete said[list[at].id]; next(); }, before: () => { if (at) { at -= 1; paint(false); } else close(); },
    },
  });
}

/* put something on the list by hand */
/* sharing: the open profile, live; or only its list; or following someone */
const WEB = 'https://achrxf.github.io/Mouna/';
function qr(link) {
  const q = qrcode(0, 'M'); q.addData(link); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) if (q.isDark(y, x)) d += `M${x + 3} ${y + 3}h1v1h-1z`;
  return `<svg class="qr" viewBox="0 0 ${n + 6} ${n + 6}" role="img" aria-label="${t('scan')}"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
const webOnly = () => `<p>${t('webOnly')}</p><a class="main soft" href="${WEB}" target="_blank" rel="noopener">${t('openWeb')}</a>`;
function sharePage() {
  const st = { way: ui.way || 'see', qr: false, sure: false };
  const demo = S.status.demo, link = () => S.shareLink(st.way === 'join' && S.canInvite() === 'write');
  const state = () => { if (demo) return ['on', t('online')]; const l = S.lineOf(S.status.house); return !l?.live ? ['', t('noNet')] : l.busy || !l.ready || !l.found ? ['', t('sending')] : ['on', t('online')]; };
  open({
    page: true, live: true, dead: demo, label: t('share'),
    html: () => {
      const o = S.me(), name = homeOf(o), can = demo ? 'write' : S.canInvite(), mine = demo || S.myShare();
      const with0 = mine && !demo ? S.seats() : [], full = with0.length > 0 && S.seatsFull(), both = st.way === 'join' && can === 'write', ask = both ? !full : can && !mine && S.mounas().find((x) => x.open)?.write;
      return `<header>${round('back', t('back'), 'close')}<h1>${t('share')}</h1></header><main>
<div class="card way"><div class="who">${face(o)}<div><b>${t('shareLive')}</b><p class="quiet small">${t('shareLiveNote', { name })}</p></div></div>
${!S.status.canShare && !demo ? webOnly() : !can ? `<button class="main" data-a="start">${t('shareHome', { name })}</button>` : `
${mine ? `<p class="line small"><i class="dot ${state()[0]}"></i>${state()[1]}</p>` : ''}
${can === 'write' ? `<div class="seg">${[['see', t('canLook')], ['join', t('canWrite')]].map(([k, l]) => `<button data-a="way" data-k="${k}" aria-pressed="${st.way === k}">${l}</button>`).join('')}</div>` : ''}
<p class="quiet small">${t(both ? 'canWriteNote' : 'canLookNote')}</p>
${both ? with0.map((s) => `<div class="seat"><b>${t('seatWho', { name: esc(s.w || t('someone')) })}</b><button class="pill" data-a="seat" data-k="${s.id}">${st.off === s.id ? t('sure') : t('seatFree')}</button></div>`).join('') : ''}
${both && full ? '' : `<button class="main" data-a="send">${t('sendLink')}</button><div class="pair" style="margin:0"><button class="plain" data-a="link">${t('copyLink')}</button><button class="plain" data-a="scan">${t('scan')}</button></div>${st.qr ? qr(link()) : ''}`}
${ask ? `<label class="field">${t('whoName')}<input data-f="who" autocomplete="given-name" maxlength="20" value="${esc(S.settings().who)}"></label>` : ''}
${mine ? `<button class="plain low" data-a="stop">${st.sure ? t('stopSure') : t('stopShare')}</button>` : ''}`}</div>
<div class="cells"><button class="cell tall" data-a="sendList">${icon('list')}<span>${t('shareList')}<small class="quiet">${t(EDITION.card ? 'shareListNote' : 'sendText')}</small></span>${icon('next')}</button>
<button class="cell tall" data-a="follow">${icon('share')}<span>${t('followNew')}<small class="quiet">${t('gotLink')}</small></span>${icon('next')}</button></div>
<p class="quiet small" style="margin:16px 4px 0">${t('notBackup')}</p><button class="plain" data-a="privacy">${t('privacy')}</button></main>`;
    },
    on: demo ? {} : {
      start: () => { if (!S.me().name) S.saveProfile({ name: t('myHome'), face: S.me().face }); S.startShare(); paint(); },
      seat: (el) => { const k = el.dataset.k; if (st.off !== k) { st.off = k; paint(); return; } st.off = ''; S.freeSeat(k); paint(); },
      way: (el) => { st.way = ui.way = el.dataset.k; paint(); },
      stop: () => { if (!st.sure) { st.sure = true; paint(); return; } st.sure = false; S.stopShare(); paint(); },
      send: async () => {
        const url = link(), name = S.me().name || 'Mouna';
        if (droid) droid.share(name, url); else if (navigator.share) { try { await navigator.share({ title: 'Mouna', text: name, url }); } catch { /* they changed their mind */ } } else copyText(url, t('linkCopied'));
      },
      link: () => copyText(link(), t('linkCopied')),
      scan: () => { st.qr = !st.qr; paint(); },
    },
    input: (el) => { if (el.dataset.f === 'who') S.saveSettings({ who: el.value.trim() }); },
  });
}
/* paste a link */
function followPage() {
  const st = { link: '', bad: '' }, from = layer;
  open({
    page: true, dead: S.status.demo, label: t('followNew'),
    html: () => `<header>${round('back', t('back'), 'close')}<h1>${t('followNew')}</h1></header><main><div class="card">${S.status.canShare || S.status.demo ? `<p class="quiet">${t('followNote')}</p><label class="field">${t('pasteLink')}<input data-f="link" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(st.link)}"></label>${st.bad ? `<p class="low small">${st.bad}</p>` : ''}<button class="main" data-a="join">${t('addOther')}</button>` : webOnly()}</div></main>`,
    on: { join: () => { const id = S.addMouna(st.link); if (!id) { st.bad = t(id === '' ? 'ownLink' : 'badLink'); paint(); return; } close(); visit(id); } },
    from, input: (el) => { st.link = el.value; st.bad = ''; },
  });
}
/* all the profiles: mine, and the people I follow */
function profilesPage() {
  let sure = '';
  const line = (o) => {
    const [low, some] = o.gone ? [0, 0] : S.peek(o.id, () => [wanted().list.length, S.items().length]) || [0, 0];
    const more = o.gone ? t('wasStopped') : [low ? t('soon', { n: low }) : some ? t('enough') : '', !o.mine && o.at ? whenName(o.at) : ''].filter(Boolean).join(' · ');
    return `<div class="cell person"><button data-a="house" data-k="${o.id}">${face(o)}<span><b>${homeOf(o)}${o.news ? '<i class="dot new"></i>' : ''}</b><small class="quiet">${more}</small></span>${o.open ? `<span class="good">${icon('check')}</span>` : ''}</button>${o.mine ? '' : `<button class="round" data-a="leave" data-k="${o.id}" aria-label="${t('leaveHouse')}, ${homeOf(o)}">${sure === o.id ? `<span class="low small">${t('sure')}</span>` : icon('x')}</button>`}</div>`;
  };
  open({
    page: true, live: true, label: t('profiles'),
    html: () => {
      const all = S.mounas(), mine = [S.first(), ...all.filter((o) => o.mine)], theirs = all.filter((o) => !o.mine);
      return `<header>${round('back', t('back'), 'close')}<h1>${t('profiles')}</h1></header><main>
<div class="cells">${mine.map(line).join('')}</div>
${mine.length < EDITION.homes ? `<button class="plain start" data-a="newHome">${icon('plus')}${t('newProfile')}</button>` : ''}
<h2 class="head">${t('family')}</h2>${theirs.length ? `<div class="cells">${theirs.map(line).join('')}</div>` : `<p class="quiet small">${t('followNote')}</p>`}
<button class="plain start" data-a="follow">${icon('plus')}${t('followNew')}</button></main>`;
    },
    on: {
      house: (el) => { close(); if (el.dataset.k !== S.status.house) visit(el.dataset.k); },
      leave: (el) => { if (S.status.demo) return; if (sure !== el.dataset.k) { sure = el.dataset.k; paint(); return; } sure = ''; S.dropMouna(el.dataset.k); paint(); },
      newHome: () => { if (!S.status.demo) homePage('new'); },
    },
  });
}
/* how many different products came or were used in the last thirty days */
/* change a profile, or ('new') make one more */
function homePage(way) {
  const edit = way === 'edit', now = S.settings(), o = edit ? S.me() : {}, faces = Object.keys(FACES), other = S.mounas().find((x) => x.open);
  const here = edit ? o.country || now.country : now.country;
  const st = { name: edit ? o.name : '', face: edit ? o.face : faces[S.mounas().length % faces.length], photo: o.photo || '', country: here, sure: false, faces: false }, from = layer;
  const list = [...new Set([...COUNTRIES, ...(st.country ? [st.country] : [])])].map((c) => [c, countryName(c)]).sort((a, b) => a[1].localeCompare(b[1], lang()));
  open({
    page: true, from, label: t(edit ? 'editProfile' : 'newProfile'),
    html: () => `<header>${round('back', t('back'), 'close')}<h1>${edit ? homeOf(o) : t('newProfile')}</h1></header><main>
<button class="bigface" data-a="faces" aria-label="${t('pictures')}" aria-expanded="${st.faces}">${face(st)}<span class="round">${icon('pen')}</span></button>${!st.faces ? '' : `<div class="faces"><label class="shoot" aria-label="${t('takePhoto')}">${icon('photo')}<input class="hide" type="file" accept="image/*" data-photo></label>${faces.filter((f, i) => i < 11 || f === o?.face).map((f) => `<button data-a="pickOne" data-k="face" data-v="${f}" aria-label="${nameOf(f)}" aria-pressed="${!st.photo && st.face === f}">${face({ face: f })}</button>`).join('')}</div>`}
<label class="field" style="margin-top:18px">${t('profileName')}<input data-f="name" autocomplete="off" maxlength="30" placeholder="${t('myHome')}" value="${esc(st.name)}"></label>
${edit ? `<div class="fields"><div class="field">${t('country')}${chosen('country', st.country ? countryName(st.country) : t('choose'), t('country'))}</div></div><p class="quiet small" style="margin:8px 4px 0">${t('countryHint')}</p>` : ''}
${edit && other?.mine ? `<button class="plain low" data-a="dropHome">${icon('bin')}&nbsp;${st.sure ? t('tapDelete') : t('deleteProfile')}</button>` : ''}</main>
<footer><button class="main" data-a="save">${t('save')}</button></footer>`,
    on: {
      faces: () => { st.faces = !st.faces; paint(); },
      country: () => menu({ label: t('country'), now: st.country, find: true, groups: [['', list]], pick: (c) => { st.country = c; paint(); } }),
      pickOne: (el) => { st[el.dataset.k] = el.dataset.v; st.photo = ''; paint(); },
      dropHome: () => { if (!st.sure) { st.sure = true; paint(); return; } const id = S.status.house; close(); S.dropMouna(id); go('home'); },
      save: () => {
        const about = { name: st.name.trim() || t('myHome'), face: st.face, photo: st.photo, country: st.country };
        if (way === 'new') { const id = S.addHome({ ...about, start: now.start, money: now.money }); close(); visit(id); return; }
        const near = placeOf(st.country);
        S.saveProfile(about);
        S.saveSettings({ country: st.country, chosen: st.country ? 1 : 0, places: near ? [near] : [] });
        close(); toast(t('saved'));
      },
    },
    photo: (f) => photoPage(f, (got) => { st.photo = got.photo; st.faces = false; paint(); }, true),
    input: (el) => { st[el.dataset.f] = el.value; },
  });
}
/* the shopping list for someone else: a picture, a PDF or plain words */
function listPage() {
  const st = { as: EDITION.card ? 'png' : 'txt', prices: false, shot: '', sheets: [] };
  let turn = 0;
  const from = layer;
  const { list: all } = wanted(), show = EDITION.log && S.settings().prices, list = all.filter((x) => !ui.ticked.has(x.key));
  const rows = () => list.map((x) => { const own = x.it ? !S.photoOf(x.it) && !BY_ID[x.it.pic] : true, it = x.it || { name: x.name, shape: 'bag', colour: 'DADBDC' }, shape = SHAPES[it.shape] ? it.shape : 'jar', colour = COLOURS[it.colour] ? it.colour : 'D9A441'; return { src: (x.it && S.photoOf(it)) || (own ? `img/own/${shape}-${colour}.webp` : `img/${it.pic}.webp`), print: own ? { top: SHAPES[shape].top, colour: COLOURS[colour] } : null, name: x.it ? named(it) : x.name, amount: x.it || x.make ? plainText(amount(x.q, x.it || x.make)) : x.q > 1 ? fmt(x.q) : '', price: st.prices && x.worth ? plainText(money(x.worth)) : '' }; });
  const card = () => ({ title: t('shopList'), who: S.me().name || t('myHome'), when: longDate(Date.now()), face: `img/${FACES[S.me().face] ? S.me().face : 'avocado'}.webp`, tint: FACES[S.me().face] || FACES.avocado, rows: rows(), total: st.prices ? `≈ ${plainText(money(list.reduce((a, x) => a + x.worth, 0)))}` : '', totalWord: t('total'), foot: 'Mouna', rtl: document.documentElement.dir === 'rtl', lang: document.documentElement.lang, font: getComputedStyle(document.body).fontFamily });
  const words = () => `${t('shopList')}\n${rows().map((x) => `- ${x.name}${x.amount ? ': ' + x.amount : ''}${x.price ? ' (' + x.price + ')' : ''}`).join('\n')}`;
  const both = () => st.as === 'txt' && (droid || navigator.share); // send it to someone, or copy it
  const make = async () => { const me = turn += 1; if (st.as === 'txt') return; const sheets = await draw(card(), st.as === 'pdf'); if (me !== turn) return; st.sheets = sheets; const box = $('#card'); if (box) { box.replaceChildren(...sheets); } };
  const self = {
    page: true, from, label: t('shareTheList'),
    html: () => `<header>${round('back', t('back'), 'close')}<h1>${t('shareTheList')}</h1></header><main>
${EDITION.card ? `<div class="seg">${[['png', t('picture')], ['pdf', t('pdf')], ['txt', t('asText')]].map(([k, l]) => `<button data-a="as" data-k="${k}" aria-pressed="${st.as === k}">${l}</button>`).join('')}</div>` : ''}
${show && list.some((x) => x.worth) ? `<button class="flip-row" data-a="cash" role="switch" aria-checked="${st.prices}" style="margin:8px 4px"><span>${t('withPrices')}</span><i class="switch"></i></button>` : ''}
${st.as === 'txt' ? `<pre class="words">${esc(words())}</pre>` : '<div id="card" aria-hidden="true"></div>'}</main><footer class="${both() ? 'two' : ''}">${both() ? `<button class="main soft" data-a="copy">${t('copyList')}</button>` : ''}<button class="main" data-a="give">${t(st.as === 'txt' && !both() ? 'copyList' : 'send')}</button></footer>`,
    on: {
      copy: () => copyText(words(), t('copied')),
      as: (el) => { st.as = el.dataset.k; paint(); make(); }, cash: () => { st.prices = !st.prices; paint(); make(); },
      give: async () => {
        if (both()) { const [title, ...body] = words().split('\n'); if (droid) droid.share(title, body.join('\n')); else { try { await navigator.share({ title, text: words() }); } catch { /* they changed their mind */ } } return; }
        if (st.as === 'txt') { copyText(words(), t('copied')); return; }
        if (!st.sheets.length) return;
        const pdf = st.as === 'pdf', blob = pdf ? await toPdf(st.sheets) : await toBlob(st.sheets[0]);
        giveFile(`mouna-${dateOf(Date.now())}.${pdf ? 'pdf' : 'png'}`, blob);
      },
    },
  };
  open(self); make();
}
const plainText = (html) => Object.assign(document.createElement('textarea'), { innerHTML: html }).value.replace(/[\u2066\u2069]/g, '');
/** Hand a file over the way this place can: the share sheet, or a download. */
async function giveFile(name, blob) {
  try {
    if (droid?.shareFile) { const r = new FileReader(); r.onload = () => droid.shareFile(name, blob.type, r.result.split(',')[1]); r.readAsDataURL(blob); return; }
    if (window.claude?.use) { const d = await claude.use('downloads'); if (!d) throw 0; await d.save({ filename: name, data: blob }); return; }
    const file = new File([blob], name, { type: blob.type });
    if (handheld && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch (e) { if (e?.name !== 'AbortError') throw e; } return; }
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast(t('saved'));
  } catch (e) { if (e?.code !== 'declined') toast(t('copyFail')); }
}
async function copyText(text, say) { try { if (droid) droid.copy(text); else await navigator.clipboard.writeText(text); toast(say); } catch { toast(t('copyFail')); } }
function visit(id) { ui.find = ''; S.openMouna(id); loadTicks(); go('home'); }
/** A link was opened: add that profile and show it. In a phone's browser, offer the app first. */
function welcomeLink() {
  if (!readLink(location.hash)) return;
  const link = location.href, code = location.hash.slice(1);
  history0(); if (tour.on) return;
  if (S.status.demo) leaveHouse();
  const here = () => { const id = S.status.canShare && S.addMouna(link); if (layer) close(); if (id) visit(id); else if (id === '') { S.openMouna(''); go('home'); } };
  if (droid || !/Android/i.test(navigator.userAgent) || window.claude) { here(); return; }
  open({
    label: t('linkHere'),
    html: () => `<div class="empty" style="padding:10px 0 0"><div class="trio">${['tomato', 'milk', 'croissant'].map((id) => pic({ pic: id })).join('')}</div><h2>${t('linkHere')}</h2>
<a class="main" href="intent://open?l=${code}#Intent;scheme=mouna;package=io.github.achrxf.mouna;end">${t('openInApp')}</a><button class="main soft" style="margin-top:0" data-a="here">${t('stayHere')}</button></div>`,
    on: { here },
  });
}
const history0 = () => window.history.replaceState(null, '', location.pathname);

/* one item, month by month */
function historySheet(id) {
  const it = S.item(id);
  let draft = '';
  const what = (e) => (e.t === 'use' ? `${t('usedLabel')} ${amount(e.q, it)}` : e.t === 'buy' ? `${t('boughtLabel')} ${amount(e.q, it)}` : e.t === 'price' ? t('newPrice') : `${t('counted')} \u2066${e.q > 0 ? '+' : '−'}${amount(Math.abs(e.q), it)}\u2069`);
  open({
    label: named(it),
    html: () => {
      const rows = [0, 1, 2, 3, 4, 5].map((k) => month(ui.back + k)).filter((p, k) => !k || touched(id, p));
      const show = EDITION.log && S.settings().prices, list = (EDITION.log ? inMonth(id, month(ui.back)) : [...inMonth(id, month(1)), ...inMonth(id, month(0))]).filter((e) => (show || e.t !== 'price') && (e.q || e.t === 'price') && !e.id.startsWith('g-')).reverse(), look = S.status.look;
      return `<div class="top"><span style="width:84px">${pic(it)}</span><div style="flex:1"><h2 style="font-size:24px">${label(it)}</h2>${show ? `<p class="quiet small">${t('priceFor', { x: oneOf(it) })}</p>` : ''}</div>${round('x', t('close'), 'close')}</div>
${!EDITION.log ? `<p class="quiet" style="margin:4px 0 12px">${S.left(id) ? t(S.guessed(id) ? 'aboutLeft' : 'left', { n: amount(S.left(id), it) }) : t(S.guessed(id) ? 'maybeOut' : 'finished')}</p>${list.length ? '' : `<p class="quiet small">${t('nothingLogged', { m: month().name })}</p>`}` : `<div class="months ${show ? '' : 'two'}"><span class="quiet small">${t('month')}</span><span class="quiet small">${t('usedLabel')}</span>${show ? `<span class="quiet small">${t('price')}</span>` : ''}${rows.map((p, k) => { const c = compare(id, p.to).now, z = k ? '' : 'class="now"'; return `<span ${z}>${cap(p.name)}</span><span ${z}>${amount(used(id, p), it)}</span>${show ? `<span ${z}>${c ? money(c) : '–'}</span>` : ''}`; }).join('')}</div>`}
${show && !look ? `<div style="display:flex;align-items:center;gap:10px;margin:8px 0 16px"><label for="np" style="flex:1;font-weight:500">${t('paidNew')}</label><input id="np" class="price" inputmode="decimal" autocomplete="off" placeholder="${esc(S.settings().money)}" value="${esc(draft)}"><button class="main" style="width:auto;min-height:52px;font-size:16px" data-a="save">${t('save')}</button></div>` : ''}
${list.map((e) => `<div class="entry"><span class="quiet" style="min-width:56px">${dayName(e.at)}</span><span>${what(e)}${e.s > 1 ? `, ${t(e.s > 27 ? 'inMonth' : 'inWeek')}` : ''}</span>${e.p && show ? `<span class="quiet">${money(e.p)}</span>` : ''}${look ? '' : `<button data-a="drop" data-id="${e.id}" aria-label="${t('deleteEntry')}">${icon('x')}</button>`}</div>`).join('')}`;
    },
    on: {
      save: () => { const p = num(draft); if (p > 0) { S.log([{ i: id, t: 'price', p }]); draft = ''; paint(); } },
      drop: (el) => { const e = S.entriesOf(id).find((x) => x.id === el.dataset.id); if (!e) return; const again = S.takeBack([e]); paint(); toast(t('entryDeleted'), () => { again(); if (layer) paint(); }); },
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
/* a sensible month, pack and step for something in this unit */
const usual = (u) => (['g', 'ml'].includes(u) ? { need: 500, pack: 500, step: 50 } : ['kg', 'L', 'lb', 'gal'].includes(u) ? { need: 1, pack: 0.5, step: 0.25 } : ['oz', 'floz'].includes(u) ? { need: 16, pack: 16, step: 2 } : { need: 1, pack: 1, step: 1 });
const unitsPage = () => { const from = layer; panel(t('unitsLog'), () => `<div class="card">${set(t('measures'), `<div class="seg">${[['metric', t('metric')], ['us', t('imperial')]].map(([k, l]) => `<button data-a="measure" data-k="${k}" aria-pressed="${S.settings().measure === k}">${l}</button>`).join('')}</div>`)}<p class="quiet small">${t('convertNote')}</p></div>
${shelf().length ? `<h2 class="head">${t('unitEach')}</h2><div class="rows">${shelf().map((it) => `<div class="row">${pic(it)}<div><b>${label(it)}</b></div>${chosen('oneUnit', unitWord(it.unit), `${t('unit')}, ${named(it)}`, `data-id="${it.id}"`)}</div>`).join('')}</div>` : ''}`, {
  from, on: { oneUnit: ({ dataset: { id } }) => unitMenu(S.item(id).unit, (u) => { unitTo(id, u); paint(); }), measure: (el) => { const k = el.dataset.k; if (k === S.settings().measure) return; S.saveSettings({ measure: k }); if (!S.status.look) { const list = S.items().map((it) => [it, inMeasure(it, k)]).filter(([a, b]) => a !== b).map(([, b]) => b); if (list.length) S.saveItems(list); } paint(); } },
}); };
/** The same product counted in another unit. Kilos become pounds; kilos cannot become boxes, so there only the number stays. */
function unitTo(id, to) {
  const it = S.item(id);
  if (it.unit === to) return;
  if (factorOf(it.unit, to)) { S.saveItem(inUnit(it, to)); return; }
  // back to the unit of the picture: its own pack and amounts again
  const have = S.left(id), { min: _, ...rest } = it, own = BY_ID[it.pic] && inUnit(asHere([it.pic])[it.pic], to), like = own && (own.unit === to && factorOf(asHere([it.pic])[it.pic].unit, to)) ? { need: own.need, pack: own.pack, step: own.step, word: own.word } : { ...usual(to), word: '' };
  S.saveItem({ ...rest, unit: to, ...like });
  // two kilos sold by the half are four boxes, and the other way round
  const loose = (u) => WEIGHT.includes(u) || VOLUME.includes(u), count = (n) => (n ? Math.max(1, Math.round(n)) : 0);
  if (!factorOf(it.unit, to)) S.saveItem({ ...S.item(id), since: Date.now() });
  const next = loose(it.unit) && !loose(to) ? count(have / it.pack) : !loose(it.unit) && loose(to) ? have * like.pack : have, d = round3(next - S.left(id));
  if (d) S.log([{ i: id, t: 'count', q: d }]);
}
/* the full texts, which are also pages of the website; in English */
async function legalPage(k) {
  const from = layer; let text;
  try { const r = await fetch(`legal/${k}.html`); if (!r.ok) throw 0; text = (await r.text()).split('</h1>')[1].split('</main>')[0]; } catch { toast(t('needWeb')); return; }
  if (layer === from) panel(t(k === 'terms' ? 'terms' : 'policy'), () => `<div class="legal" lang="en" dir="ltr">${text.replaceAll('<a ', '<a target="_blank" rel="noopener" ')}</div>`, { from });
}
function privacyPage() {
  let sure = false;
  panel(t('privacy'), () => `<div class="card">${(EDITION.share ? ['priv1', 'priv2', 'priv3', 'priv4'] : ['priv1', 'priv4']).map((k) => `<p>${t(k === 'priv1' && S.status.cloud ? 'cloudNote' : k)}</p>`).join('')}</div>
<div class="cells" style="margin-top:14px">${cell('policy', 'lock', t('policy'))}${cell('terms', 'learn', t('terms'))}</div>
${S.items().length || S.me().name ? `<button class="plain low" style="margin-top:12px" data-a="erase">${icon('bin')}&nbsp;${sure ? t('tapErase') : t('erase')}</button>` : ''}`, {
    dead: S.status.demo,
    on: { policy: () => legalPage('privacy'), terms: () => legalPage('terms'), erase: () => { if (!sure) { sure = true; paint(); return; } S.eraseAll(); ui.ticked.clear(); keepTicks(); close(); go('home'); } },
  });
}
const historyPage = () => { const from = layer; panel(t('history'), () => diary([month(0), month(1)]), { from, live: true }); };
/* the tutorial: every part of the app, shown in a made-up house */
const DEMO = (pic) => 'demo-' + pic;
const shut = () => { if (layer) { layer = null; paint(); } };
const someFull = () => (S.items().find((it) => /-(milk|coffee|apple)$/.test(it.id) && S.left(it.id) > it.step) || S.items().find((it) => S.left(it.id) > it.step * 2)).id;
const tick = (n) => { ui.ticked = new Set(wanted().list.slice(1, 1 + n).map((x) => x.key)); };
const scenes = {
  home: () => { shut(); go('home'); }, hold: () => { shut(); go('home'); menuSheet(someFull()); }, quick: () => { shut(); stockPage(); },
  use: () => { shut(); useSheet(someFull()); }, buy: () => { shut(); tick(2); go('buy'); }, card: () => { shut(); go('buy'); listPage(); },
  log: () => { shut(); ui.side = 'use'; go('log'); }, diary: () => { shut(); if (EDITION.log) { ui.side = 'all'; go('log'); } else { go('settings'); historyPage(); } }, history: () => { shut(); historySheet(DEMO('milk')); },
  add: () => { shut(); addPage(); }, own: () => { shut(); addPage(); ownPage('Granola', layer); }, amounts: () => { shut(); addPage(); const free = CATALOG.filter((c) => !c.places.length && !S.items().some((i) => i.pic === c.id)).slice(0, 6).map((c) => c.id), of = asHere(free); amountsPage(free.map((id) => itemOf(of[id], 0)), { paid: {} }, layer); },
  people: () => { shut(); profilesPage(); }, share: () => { shut(); sharePage(); }, look: () => { shut(); lookPage(); }, units: () => { shut(); unitsPage(); },
  end: () => { shut(); go('home'); },
};
const fromStart = () => { ui.ticked = new Set(); ui.want = {}; ui.edit = ''; ui.back = 0; ui.side = 'use'; ui.find = ui.add = ''; };
let demo = '', aside = null; // the made-up home of the website that is open, and what became of it while the tutorial runs
function playHouse() {
  if (demo && !aside) { aside = { id: demo, ...S.heldDemo() }; S.stopDemo(); demo = ''; }
  if (!S.status.demo) S.startDemo(demoHouse(t('myHome'), S.settings()), demoFriends(S.settings())); else if (S.status.house) S.openMouna('');
  fromStart();
}
function leaveHouse() {
  shut(); S.stopDemo(); demo = ''; fromStart(); loadTicks();
  if (aside) { const { id, docs, friends } = aside; aside = null; demo = id; S.startDemo(docs, friends); }
}
/* the homes to try on the website: k is one of DEMOS, or nothing for one's own */
function tryHome(k) {
  if (tour.on) $('#coach .stop').click();
  shut(); hush(); S.stopDemo(); demo = ''; fromStart(); loadTicks();
  if (k in DEMOS) {
    const { docs, friends, open: to } = makeDemo(k, t('demo' + k[0].toUpperCase() + k.slice(1)), S.settings());
    demo = k; S.startDemo(docs, friends); if (to) S.openMouna(to); fromStart(); if (k === 'new') hints.forget();
  }
  setHash(demo); go('home');
}
const setHash = (k) => { if (!window.claude && (k || location.hash.startsWith('#demo-'))) window.history.replaceState(window.history.state, '', k ? '#demo-' + k : location.pathname + location.search); };
const hashDemo = () => { const k = /^#demo-(\w+)$/.exec(location.hash)?.[1]; return site.on && k in DEMOS ? k : ''; };
site.setup({ t, icon, now: () => demo || aside?.id || '', demo: tryHome, tour: () => { shut(); hush(); tour.start(); }, empty: () => !S.items().length && !S.me().name && !S.mounas().length,
  reset: () => { if (tour.on) $('#coach .stop').click(); shut(); S.startAgain(); tour.forget(); hints.forget(); fromStart(); keepTicks(); go('home'); toast(t('siteDone')); } });
tour.setup({ t, icon, scenes, prices: () => false, card: () => EDITION.card, words: () => !EDITION.card, free: () => true, log: () => EDITION.log, share: () => EDITION.share, homes: () => EDITION.homes > 1, begin: playHouse, web: () => !window.claude && !droid && !matchMedia('(display-mode:standalone)').matches, end: () => { leaveHouse(); go('home'); } });
// bubbles for one's own home, and for the demo that begins from nothing; the filled demos have none
hints.setup({ t, icon, some: (id) => !!id && S.left(id) > 0, trial: () => demo === 'new', busy: () => /\bon\b/.test($('#toast').className), quiet: (tap) => tour.on || (demo && demo !== 'new') || !S.status.ready || (!tap && (!!picking || !!$('.hello') && !layer)) });
const told = [];
function theme() {
  const mode = S.settings().theme, root = document.documentElement;
  if (mode === 'auto') { if (root.dataset.mine) { delete root.dataset.theme; delete root.dataset.mine; } } else { root.dataset.theme = mode; root.dataset.mine = 1; }
  if (!droid) return;
  const c = getComputedStyle($('#screen')).backgroundColor, words = [t('update'), t('toBuy')];
  if (c !== told[0]) { told[0] = c; droid.bars(...c.match(/\d+/g).map(Number)); }
  if (words.join() !== told[1]) { told[1] = words.join(); droid.shortcuts(...words); }
}
/** The back button: out of the tutorial, out of a page, then Home, then out of the app. */
function stepBack() {
  if (tour.on || layer || picking) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  else if (ui.tab !== 'home') go('home');
  else if (S.status.demo) tryHome('');
  else return false;
  return true;
}
// in a browser: one spare step in its history while there is something to go back from
const guard = () => { if (!droid && !window.claude && !window.history.state?.in && (tour.on || layer || picking || ui.tab !== 'home' || S.status.demo)) window.history.pushState({ in: 1 }, ''); };
addEventListener('popstate', () => { if (!droid && !window.claude && stepBack()) guard(); });
if (droid) {
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme);
  window.mounaBack = stepBack;
  window.mounaSaved = (ok) => toast(t(ok ? 'saved' : 'copyFail'));
}

/* putting Mouna on the phone: the browser offers it, or the way to do it is said */
let install = null;
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone && !window.claude;
if (apple) install = 'say';
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); install = e; if (ui.tab === 'settings' && !layer) render(); });
addEventListener('appinstalled', () => { install = null; render(); });
async function installIt() {
  if (install === 'say') { toast(t('installHow')); return; }
  const e = install; install = null; await e?.prompt(); render();
}
/* ---------- taps ---------- */
const acts = {
  tab: (el) => go(el.dataset.k), addTyped, addIdea: (el) => addToList(el.dataset.i ? { i: el.dataset.i } : { name: nameOf(el.dataset.id), pic: el.dataset.id }),
  add: addPage, bought: shelve, shop: checkPage, keepSwitch, autoPage, autoNo: () => S.saveSettings({ autoAsked: 1 }), cash: () => moneyMenu(), cost: (el) => costPage(el.dataset.id), share: sharePage, sendList: listPage, follow: followPage, profiles: profilesPage, unitsPage, historyPage, privacy: privacyPage,
  editHome: () => homePage('edit'), begin: () => addPage(), install: installIt, language: languageMenu, house: (el) => visit(el.dataset.k),
  untake: (el) => { const x = S.extras().find((e) => e.id === el.dataset.k); if (!x) return; S.saveExtra({ ...x, x: 1 }); toast(t('removed', { name: x.i ? named(S.item(x.i)) : x.name }), () => S.saveExtra({ ...x, x: 0 })); },
  undoOne: (el) => { const g = [ui.back, 0, 1].flatMap((n) => history(month(n))).find((x) => x.key === el.dataset.k); if (!g) return; const again = S.takeBack(g.list.map(({ e }) => e)); buzz(); toast(t('undone'), again, t('redo')); },
  dropHouse: (el) => { S.dropMouna(el.dataset.k); go('home'); },
  quick: stockPage, look: lookPage,
  back: (el) => { ui.back = +el.dataset.k; render(); },
  side: (el) => { ui.side = el.dataset.k; render(); }, device: devicePage,
  set: (el) => { const { k, v } = el.dataset; S.saveSettings({ [k]: v }); if (layer?.again) refocus(el); },
  toggle: (el) => { S.saveSettings({ [el.dataset.k]: !S.settings()[el.dataset.k] }); if (layer?.again) refocus(el); },
  use: (el) => useSheet(el.dataset.id),
  history: (el) => historySheet(el.dataset.id),
  tick: (el) => { const k = el.dataset.k; ui.ticked.has(k) ? ui.ticked.delete(k) : ui.ticked.add(k); ui.edit = ''; buzz(); keepTicks(); buyAgain(); awake(); $(`.row[data-k="${k}"]`)?.focus({ preventScroll: true }); },
  want: (el) => { ui.edit = el.dataset.k; buyAgain(); $(`[data-a=wantMore]`)?.focus({ preventScroll: true }); },
  wantLess: (el) => wantBy(el.dataset.k, false), wantMore: (el) => wantBy(el.dataset.k, true),
  close: () => { const from = layer?.from; if (from && !tour.on) open(from); else close(); },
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
document.addEventListener('input', (e) => {
  if (e.target.matches('select')) return; // told by 'change' below
  if (e.target.matches('[data-add]')) { drawn = ''; ui.add = e.target.value; $('.addrow .round').hidden = !ui.add.trim(); $('#ideas').innerHTML = ideas(); return; }
  if (e.target.matches('[data-want]')) { const q = num(e.target.value); if (q > 0) { drawn = ''; want(e.target.dataset.want, q); $('#got').innerHTML = buyFoot(); } return; }
  if (e.target.matches('[data-find]')) { ui.find = e.target.value; filterShelf(); } if (layer && e.target.closest('#over')) layer.input?.(e.target); });
document.addEventListener('focusin', (e) => { if (e.target.matches('#over input:not([type=file]):not([type=search])')) e.target.select?.(); });
// a finger on a suggestion must not close the keyboard, and the page catches up after the typing
document.addEventListener('pointerdown', (e) => { if (e.target.closest('#ideas,.addrow .round')) e.preventDefault(); });
document.addEventListener('focusout', (e) => { if (e.target.matches('[data-add]')) setTimeout(() => { if (ui.tab === 'buy' && !layer && !tour.on && !document.activeElement?.matches('[data-add]')) render(); }, 350); });
document.addEventListener('keydown', (e) => {
  if (picking) { if (e.key === 'Escape') shutMenu(); else if (/^Arrow(Down|Up|Left|Right)$/.test(e.key) && !e.target.matches('input')) { const all = [...document.querySelectorAll('#menu [role=option]:not([hidden])')], k = all.indexOf(document.activeElement); all[Math.max(0, Math.min(all.length - 1, k + (/Down|Right/.test(e.key) ? 1 : -1)))]?.focus(); e.preventDefault(); } return; }
  if (tour.on) return;
  if (e.key === 'Enter' && e.target.matches('[data-add]') && !e.isComposing) { e.preventDefault(); if (ui.add.trim()) addTyped(); else e.target.blur(); return; }
  if (e.key === 'Escape' && layer) acts.close();
  if (e.key === 'Enter' && e.target.matches('#over input:not([type=search]),#view input')) { e.preventDefault(); e.target.blur(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) return; S.wake(); if (!layer) render(); });
addEventListener('online', () => S.wake());
addEventListener('hashchange', () => { const k = hashDemo(); if (k && k !== demo) tryHome(k); else welcomeLink(); });

document.addEventListener('change', (e) => {
  const el = e.target;
  if (layer?.change && el.closest('#over')) { layer.change(el); return; }
  if (el.matches('[data-photo]')) { const f = el.files[0]; el.value = ''; if (f) layer?.photo?.(f); return; }
  if (el.matches('[data-set=start]')) { const d = Math.round(num(el.value)); el.value = d >= 1 && d <= 28 ? d : 1; S.saveSettings({ start: +el.value }); }
});

/* ---------- on a computer: the app inside the chosen device ---------- */
const handheld = navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
const room = matchMedia('(min-width:600px) and (min-height:480px)'), wide = { get matches() { return !handheld && room.matches; } };
const bar = () => `<div class="bar" aria-hidden="true"><b>${clock()}</b><i></i></div>`;
const put = (el, k, v) => { if (el.dataset['was' + k] !== v) { el.setAttribute(k, v); el.dataset['was' + k] = v; } };
/** Size the chosen device to the window. */
function fit() {
  const on = wide.matches, root = document.documentElement, now = S.settings(), main = $('.main-phone'), bars = $('#bar');
  root.classList.toggle('desk', on);
  $('#screen').style.setProperty('--text', now.text === 'l' ? 1.14 : 1);
  $('#screen').style.setProperty('--pics', { s: '76px', m: '102px', l: '150px' }[now.pics] || '102px');
  if (!on) { site.place(false); main.removeAttribute('style'); delete main.dataset.wasstyle; bars.innerHTML = ''; return; }
  let m = measure(now.device, now.turned, innerHeight - 56, innerWidth - 56);
  const beside = (innerWidth - m.width) / 2 > 320;
  site.place(beside);
  if (site.on && !beside) m = measure(now.device, now.turned, innerHeight - 56 - BAR, innerWidth - 56);
  put(main, 'style', styleOf(m, now.frame));
  Object.assign(main.dataset, { cam: m.d.cam, extra: m.d.extra || '' });
  main.toggleAttribute('data-over', m.over);
  root.style.setProperty('--stage', BACKDROPS[now.backdrop] || BACKDROPS.green);
  if (!bars.firstChild) bars.innerHTML = bar();
  const pick = $('#pick'), roomy = (innerWidth - m.width) / 2 > 190;
  const face1 = icon('device') + (roomy ? `<span>${deviceName(now.device)}</span>` : '');
  if (pick.dataset.is !== face1) { pick.innerHTML = face1; pick.dataset.is = face1; }
  pick.setAttribute('aria-label', t('device') + ': ' + deviceName(now.device));
}
let fitTimer;
addEventListener('resize', () => { fit(); tour.place(); clearTimeout(fitTimer); fitTimer = setTimeout(() => { if (S.status.ready) render(); }, 150); });
setInterval(() => { if (wide.matches) document.querySelectorAll('.bar b').forEach((b) => { b.textContent = clock(); }); }, 20000);

// British or American words: by the country if there is one, or by what the phone says
const speaks = () => S.settings().country || /^en-(\w\w)/i.exec(navigator.language)?.[1]?.toUpperCase() || '';
const OLD_NAMES = ['بيتي', 'Dari', 'داري', 'Mein Zuhause', 'My home', 'Mi casa', 'Ma maison', 'मेरा घर', 'Minha casa', '我的家'];
let speaking = Promise.resolve();
S.onChange((what) => {
  if (layer?.live && !document.activeElement?.matches('#over input') && layer.html() !== layer.shown) paint();
  if (what === 'share') { if (S.status.house || S.mounas().length) render(); return; }
  if (wordsOf(speaks()) && layer) paint();
  theme(); fit(); render();
  speaking = useLang(S.settings().lang).then((fresh) => { if (fresh) { wordsOf(speaks()); theme(); fit(); render(); if (layer) paint(); tour.show(); } });
});
await useLang(S.savedLang()).catch(() => {});
fit();
S.start().then(() => {
  wordsOf(speaks()); if (!S.status.house && OLD_NAMES.includes(S.me().name)) S.saveProfile({ name: t('myHome') });
  loadTicks(); theme(); render(); hashDemo() ? tryHome(hashDemo()) : welcomeLink();
  // the shortcuts on the app's icon
  const want = new URLSearchParams(location.search).get('go');
  if (want) { history0(); if (want === 'buy') go('buy'); else if (want === 'quick' && !S.status.look && S.items().length) stockPage(); }
});
if ('serviceWorker' in navigator && window.top === window && !window.claude && !droid) {
  // a new version takes over by itself, but never while someone is looking
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { const go1 = () => { if (document.hidden && !layer && !tour.on && !S.status.demo) location.reload(); }; document.addEventListener('visibilitychange', go1); go1(); }, { once: true });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
