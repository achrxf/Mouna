import { t, useLang, LANGS, lang, shelfName, colourName, nameOf, noun, unitName, unitFrom, fmt, dayName, clock, cap, deviceName, fmtMoney, whenName, letter, countryName, longDate, dayAt, withSign, wordsOf } from './i18n.js';
import { atHome, alsoCalled } from './local.js';
import { CATALOG, BY_ID, SHELVES, SHAPES, COLOURS, FACES, ONCE } from './catalog.js';
import { PLACES, COUNTRIES, placeOf, moneyOf, measureOf, guessCountry } from './places.js';
import { WEIGHT, VOLUME, COUNT, inUnit, inMeasure, factor as factorOf } from './units.js';
import { draw, toBlob, toPdf } from './card.js';
import * as S from './store.js';
import { EDITION } from './edition.js';
import { DEVICES, FRAMES, BACKDROPS, measure, styleOf, marksOf } from './devices.js';
import { demoHouse, demoFriends, makeDemo, DEMOS } from './demo.js';
import { site, BAR } from './site.js';
import { readLink } from './share.js';
import { qrcode } from './lib/qrcode.js';
import { month, used, toBuy, per, soldBy, compare, total, cost, moved, priceNow, guess, touched, inMonth, priceAt, daysLeft, useWithin, autoDue, usedOften, lastTime, months, history, monthly, until } from './plan.js';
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
  home: 'M4 11L12 4L20 11V20H14V14H10V20H4Z', buy: 'M4 5H6L8 15H18L20 8H7M9 19.5H9.01M17 19.5H17.01', log: 'M5 6H19V20H5ZM5 10.5H19M9 3.5V7.5M15 3.5V7.5',
  settings: 'M4 8H13M19 8H20M4 16H5M11 16H20M16 5.5V10.5M8 13.5V18.5', device: 'M7 3.5H17V20.5H7ZM11 17.5H13',
  share: 'M9 11.5a3.25 3.25 0 1 0 0-6.5a3.25 3.25 0 0 0 0 6.5M3 19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5.3a3.2 3.2 0 0 1 0 6.2M17.7 14.3c2.2.7 3.6 2.6 3.6 5.2',
  list: 'M5 7H19M5 12H19M5 17H13', learn: 'M12 7C10 5.3 7 5 4 5.5V18.5C7 18 10 18.3 12 20C14 18.3 17 18 20 18.5V5.5C17 5 14 5.3 12 7ZM12 7V20', look: 'M12 4a8 8 0 1 0 0 16ZM12 4a8 8 0 0 1 0 16', data: 'M12 4V14M7.5 10L12 14.5L16.5 10M5 19.5H19',
  globe: 'M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17M3.5 12H20.5M12 3.5C7.5 8 7.5 16 12 20.5C16.5 16 16.5 8 12 3.5',
  plus: 'M12 5V19M5 12H19', minus: 'M5 12H19', check: 'M5 12.5L10 17.5L19 7', x: 'M6 6L18 18M18 6L6 18', back: 'M14 5L7 12L14 19', next: 'M10 5L17 12L10 19',
  dots: 'M6 12H6.01M12 12H12.01M18 12H18.01',
  lock: 'M6.5 11H17.5V20H6.5ZM9 11V8a3 3 0 0 1 6 0V11',
  bin: 'M5 7H19M10 7V4.5H14V7M7 7L8 19.5H16L17 7M10.5 11V15.5M13.5 11V15.5', pen: 'M5 19L6 15L15.5 5.5L18.5 8.5L9 18ZM13.5 7.5L16.5 10.5', send: 'M12 15V4M7.5 8L12 3.5L16.5 8M5 12V20H19V12', undo: 'M9 6L5 10L9 14M5 10H14.5a4.5 4.5 0 0 1 0 9H11', place: 'M12 20.5C8 16 6 13 6 10a6 6 0 0 1 12 0C18 13 16 16 12 20.5ZM12 8a2 2 0 1 0 0 4a2 2 0 0 0 0-4', scale: 'M12 4V20M8 20H16M5 7H19M5 7L2.5 13H7.5ZM19 7L16.5 13H21.5Z',
  up: 'M12 18V6M6.5 11.5L12 6L17.5 11.5', down: 'M12 6V18M6.5 12.5L12 18L17.5 12.5', copy: 'M9 9H19V20H9ZM15 9V4H5V15H9',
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
  if (photo) return `<span class="pic photo"><img src="${esc(photo)}" alt="" loading="lazy"></span>`;
  if (it.pic && BY_ID[it.pic]) return `<span class="pic"><img src="img/${it.pic}.webp" alt="" loading="lazy"></span>`;
  const shape = SHAPES[it.shape] ? it.shape : 'jar', colour = COLOURS[it.colour] ? it.colour : 'D9A441', s = SHAPES[shape];
  const size = Math.min(12.5, (s.wide * 74) / (Math.max(2, [...named(it)].length) * 0.6));
  return `<span class="pic"><img src="img/own/${shape}-${colour}.webp" alt="" loading="lazy">${size > 4 || it.big ? `<span data-print style="top:${s.top}%;font-size:${size}cqw;color:${COLOURS[colour]}">${label(it)}</span>` : ''}</span>`;
}

const face = (o) => { const f = FACES[o.face] ? o.face : 'avocado'; return `<span class="face" style="background:${FACES[f]}"><img src="img/${f}.webp" alt=""></span>`; };
const homeOf = (o) => esc(o.name || t('myHome'));

/* ---------- pages ---------- */
const ui = { tab: 'home', back: 0, ticked: new Set(), side: 'use', find: '' };
/** The top of every tab: whose home it is, what this is, and what can be done here. */
const head = (title, right = '') => { const o = S.me(), all = S.mounas(), many = all.length > 0 || EDITION.homes > 1; return `<div class="top">${many ? `<button class="me" data-a="profiles" aria-label="${t('profiles')}, ${homeOf(o)}">${face(o)}${all.some((x) => x.news) ? '<i class="dot new"></i>' : ''}</button>` : ''}<h1>${many && title !== homeOf(o) ? `<small>${homeOf(o)}</small>` : ''}${title}</h1>${right}</div>${houseNote()}`; };
/** A choice that is right most of the time: it says what it is, and opens when touched. */
const choose = (k, now, list, label) => `<label class="choose"><select data-choose="${k}" aria-label="${label}">${list.map(([v, l]) => `<option value="${v}" ${v === now ? 'selected' : ''}>${l}</option>`).join('')}</select>${icon('next')}</label>`;
const askWhat = () => t({ day: 'usedDay', week: 'usedWeek', month: 'usedMonth' }[S.settings().every] || 'usedDay');
const TABS = ['home', 'buy', ...(EDITION.log ? ['log'] : []), 'settings'];
const shelf = () => S.items().sort((a, b) => (S.settings().order === 'name' ? named(a).localeCompare(named(b), lang()) : (a.made || 0) - (b.made || 0)));

const views = {
  home() {
    const list = shelf(), look = S.status.look;
    if (!list.length) return S.status.house && !S.mounas().find((x) => x.open)?.mine ? emptyMouna() : S.status.house || S.me().name ? emptyShelf() : welcome();
    const seen = list.map((it) => { const w = useWithin(it); return { it, low: toBuy(it).low, fast: w !== null && w <= 2 ? w : null }; }), order = S.settings().order;
    if (order === 'low') seen.sort((a, b) => (b.fast !== null) - (a.fast !== null) || b.low - a.low);
    const low = wanted().list.length;
    const under = ({ it, fast }) => (fast !== null ? (fast > 0 ? t('useWithin', { n: fast }) : t('useNow')) : S.left(it.id) ? t('left', { n: amount(S.left(it.id), it) }) : t('finished'));
    const tile = ({ it, low, fast }) => `<button data-a="${look ? 'history' : 'use'}" data-id="${it.id}" data-name="${esc(norm(named(it)))}">${pic(it)}<b>${label(it)}</b><small class="${low || fast !== null ? 'low' : ''}">${under({ it, fast })}</small></button>`;
    const kinds = [...SHELVES, ''], kind = (it) => BY_ID[it.pic]?.shelf || '';
    return `${head(homeOf(S.me()), look ? '' : round('plus', t('addItems'), 'add'))}
<p class="quiet">${low ? t('soon', { n: low }) : t('enough')}</p>${problem()}
${list.length > 24 ? `<input class="search home-search" type="search" data-find placeholder="${t('search')}" aria-label="${t('search')}" autocomplete="off" value="${esc(ui.find)}">` : ''}
${order === 'kind' ? kinds.map((k) => { const some = seen.filter((x) => kind(x.it) === k); return some.length ? `<div class="kind"><h2>${k ? shelfName(k) : t('other')}</h2><div class="shelf">${some.map(tile).join('')}</div></div>` : ''; }).join('') : `<div class="shelf">${seen.map(tile).join('')}</div>`}
${look || !list.some((it) => S.left(it.id)) ? '' : `<div class="float"><button class="main" data-a="quick">${askWhat()}</button></div>`}`;
  },
  buy() {
    const look = S.status.look, show = S.settings().prices, { list, span, p, after } = wanted(), any = list.length > 0;
    const got = list.filter((x) => ui.ticked.has(x.key)), rest = list.filter((x) => !ui.ticked.has(x.key));
    const line = (x) => {
      const inside = `${pic(x.it || { name: x.name, shape: 'bag', colour: 'DADBDC' })}<div><b>${x.it ? label(x.it) : esc(x.name)}</b>${x.it ? `<span class="quiet small">${x.extra ? t('byHand') : S.left(x.it.id) ? t('youHave', { n: amount(S.left(x.it.id), x.it) }) : t('noneLeft')}</span>` : ''}</div><span class="end"><b>${x.it ? packs(x.n, x.it) : ''}</b>${show && x.worth ? `<span class="quiet small">${money(x.worth)}</span>` : ''}</span>`;
      if (look) return `<div class="row">${inside}</div>`;
      return `<div class="take"><button class="row" data-a="tick" data-k="${x.key}" aria-pressed="${ui.ticked.has(x.key)}">${inside}<span class="tick">${icon('check')}</span></button>${x.extra ? `<button class="round" data-a="untake" data-k="${x.extra}" aria-label="${t('takeOff')}, ${esc(x.it ? named(x.it) : x.name)}">${icon('x')}</button>` : ''}</div>`;
    };
    const count = got.length ? got : list, sum = count.reduce((a, x) => a + x.worth, 0), none = count.filter((x) => x.it && !priceNow(x.it.id)).length;
    return `${head(t('toBuy'), any ? round('send', t('shareTheList'), 'sendList') : '')}
${S.items().length ? choose('span', span, [['week', t('days7')], ['month', t('untilEnd', { m: p.name })], ['next', `${cap(p.name)} + ${after.name}`]], t('toBuy')) : ''}
${any ? (look ? '' : `<p class="quiet small" style="margin:12px 2px 0">${t('tapBasket')}</p>`) : `<p class="quiet" style="margin-top:14px">${S.items().length ? t('enough') : t('listEmpty')}</p>`}
<div class="rows">${rest.map(line).join('')}</div>
${look ? '' : `<button class="plain start" data-a="extra">${icon('plus')}${t('addToList')}</button>`}
${got.length ? `<h2 class="head">${t('inBasket')}</h2><div class="rows got">${got.map(line).join('')}</div>` : ''}
${any && (show || got.length) ? `<div class="dock">${show && list.some((x) => x.it) ? `<div class="bill"><span>${got.length ? t('inBasket') : t('total')}</span><b>${sum ? `≈ ${money(sum)}` : '–'}</b></div>${none ? missing(none) : ''}` : ''}${look || !got.length ? '' : `<button class="main" data-a="bought">${t('doneShopping', { n: got.length })}</button>`}</div>` : ''}`;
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
      return `<button class="row" data-a="history" data-id="${it.id}">${pic(it)}<div><b>${label(it)}</b><span class="quiet small">${amount(n, it) || fmt(n)}</span></div><div class="end">${!show ? '' : c.now ? `<b style="font-size:16px">${money(worth)}</b><span class="small ${d > 0 ? 'low' : d < 0 ? 'good' : 'quiet'}">${d ? `${d > 0 ? '▲' : '▼'} \u2066${fmtMoney(c.was)} → ${fmtMoney(c.now)}\u2069` : `${money(c.now)}${oneOf(it) ? ' / ' + oneOf(it) : ''}`}</span>` : `<span class="quiet small">${t('noPrice')}</span>`}</div></button>`;
    }).join('') || `<p class="quiet" style="margin-top:8px">${t('nothingLogged', { m: p.name })}</p>${!ui.back && side === 'use' && !S.status.look && S.items().some((it) => S.left(it.id)) ? `<button class="main soft" style="margin-top:14px" data-a="quick">${askWhat()}</button>` : ''}`}</div>`;
  },
  settings() {
    const now = S.settings(), look = S.status.look;
    const cell = (act, ic, l, more = '') => `<button class="cell" data-a="${act}">${icon(ic)}<span>${l}</span><span class="quiet">${more}</span>${icon('next')}</button>`;
    return `${head(t('settings'))}
<div class="cells">${look ? '' : cell('editHome', 'home', t('profile'), homeOf(S.me()))}${cell('share', 'share', t('share'))}${look || EDITION.log ? '' : cell('historyPage', 'undo', t('history'))}</div>
<div class="cells"><label class="cell">${icon('globe')}<span>${t('language')}</span><select data-lang aria-label="${t('language')}">${tongues(now.lang, true)}</select></label>${cell('look', 'look', t('look'))}</div>
<div class="cells">${cell('learn', 'learn', t('tutorial'))}${cell('morePage', 'settings', t('options'))}</div>`;
  },
};
const missing = (n) => (S.status.look ? `<p class="quiet small">${t('withoutPrice', { n })}</p>` : `<button class="missing" data-a="prices">${t('withoutPrice', { n })}<u>${t('addPrices')}</u></button>`);
/** What the list has: for the rest of the month, or with the next month too. */
function wanted() {
  const p = month(), after = month(-1), span = S.settings().span;
  const aisle = (it) => { const k = SHELVES.indexOf(BY_ID[it.pic]?.shelf); return k < 0 ? 99 : k; };
  const list = shelf().map((it) => { const n = toBuy(it).n; return { key: 'it:' + it.id, it, n, worth: guess(it, n) }; }).filter((x) => x.n > 0).sort((a, b) => aisle(a.it) - aisle(b.it));
  for (const x of S.extras()) { const it = x.i && S.item(x.i); if (x.i && (!it || it.gone)) continue; list.push(it ? { key: 'also:' + x.id, extra: x.id, it, n: x.n, worth: guess(it, x.n) } : { key: 'also:' + x.id, extra: x.id, name: x.name || '', n: x.n, worth: 0 }); }
  return { list, span, p, after };
}
/** Everything done in a month, each with its own undo. */
function diary(ps) {
  const show = S.settings().prices, all = ps.flatMap((p) => history(p)).filter((g) => show || g.list.some(({ e }) => e.t !== 'price')), look = S.status.look, plus = (e, it) => `${label(it)} ${amount(Math.abs(e.q || 0), it) || fmt(Math.abs(e.q || 0))}`;
  let day = '';
  return `<p class="quiet small" style="margin:12px 2px 0">${t('historyNote')}</p>${all.map((g) => {
    const now = dayAt(g.at), title = now === day ? '' : `<h2 class="head">${day = now}</h2>`;
    const by = g.list[0].e.w ? esc(g.list[0].e.w) + ' · ' : '', what = by + (g.auto ? t('autoDown') : g.t === 'use' ? t('usedLabel') + (g.s > 27 ? ' · ' + t('inMonth') : g.s > 1 ? ' · ' + t('inWeek') : '') : g.t === 'buy' ? t('boughtLabel') : g.t === 'price' ? t('newPrice') : t('counted'));
    const list = g.list.filter(({ e, it }) => e.t !== 'price' || (show && !g.list.some((x) => x.it === it && x.e.t !== 'price'))), some = list.slice(0, 3);
    return `${title}<div class="did"><span class="heap">${some.map(({ it }) => pic(it)).join('')}</span><div><b>${what}</b><span class="quiet small">${some.map(({ it, e }) => (e.t === 'price' ? `${label(it)} ${money(e.p)}` : plus(e, it))).join(', ')}${list.length > 3 ? ` +${list.length - 3}` : ''}</span></div>${look ? '' : `<button class="pill" data-a="undoOne" data-k="${esc(g.key)}">${t('undo')}</button>`}</div>`;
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
/* the first screen of all */
const welcome = () => `<div class="empty first"><div class="trio">${['tomato', 'milk', 'croissant'].map((id) => pic({ pic: id })).join('')}</div>
<h1>${t('welcomeTitle')}</h1><p class="quiet">${t('welcomeNote')}</p>
<button class="main" data-a="firstHome">${t('start')}</button>
<div class="pair" style="margin:0"><button class="plain" data-a="tour">${t('showMe')}</button><button class="plain" data-a="had">${t('haveMouna')}</button></div>${tongue(lang())}</div>`;
/* someone who comes from another phone, or with a link */
const hadPage = () => open({ label: t('haveMouna'), way: true, html: () => `<div class="top"><h2 style="flex:1">${t('haveMouna')}</h2>${round('x', t('close'), 'close')}</div><div class="cells">${S.status.canShare ? `<button class="cell" data-a="follow">${icon('share')}<span>${t('haveLink')}</span>${icon('next')}</button>` : ''}<button class="cell" data-a="data">${icon('data')}<span>${t('haveBackup')}</span>${icon('next')}</button></div>` });
/* a home with nothing in it yet */
const emptyShelf = () => `${head(homeOf(S.me()))}<div class="empty"><div class="trio">${['tomato', 'milk', 'croissant'].map((id) => pic({ pic: id })).join('')}</div>
<h1>${t('whatKeep')}</h1><p class="quiet">${t('tapPictures')}</p><button class="main" data-a="add">${t('chooseItems')}</button><button class="main soft" style="margin-top:0" data-a="tour">${t('showMe')}</button></div>`;
const tongue = (now, auto = false) => `<label class="tongue">${icon('globe')}<select data-lang aria-label="${t('language')}">${tongues(now, auto)}</select></label>`;
const tongues = (now, auto) => `${auto ? `<option value="auto" ${now === 'auto' ? 'selected' : ''}>${t('auto')}</option>` : ''}${Object.entries(LANGS).map(([k, l]) => `<option value="${k}" ${k === now ? 'selected' : ''}>${l}</option>`).join('')}`;

function render() {
  const view = $('#view'), y = view.scrollTop, at = document.activeElement;
  if (!S.status.ready) return;
  if (at?.matches('#view input:not([type=file])')) return; // someone is typing: the page is drawn again when they finish
  if (ui.back && !S.items().length) ui.back = 0;
  const back = at?.matches('#view [data-a]') && `#view [data-a="${at.dataset.a}"]` + ['k', 'v', 'id'].map((k) => (at.dataset[k] ? `[data-${k}="${at.dataset[k]}"]` : '')).join('');
  document.documentElement.classList.toggle('newcomer', ui.tab === 'home' && !S.status.house && !S.items().length && !S.me().name);
  view.innerHTML = views[ui.tab]();
  if (ui.find && ui.tab === 'home') filterShelf();
  view.scrollTop = y;
  if (back) $(back)?.focus({ preventScroll: true });
  // a long title gets smaller before it breaks
  const h = $('.top h1', view);
  for (let z = 28; h && h.scrollWidth > h.clientWidth + 1 && z > 17;) h.style.fontSize = `${(z -= 1) / 16}rem`;
  const low = S.items().length ? wanted().list.length : 0;
  $('.tabs').innerHTML = TABS.map((k) => `<button data-a="tab" data-k="${k}" ${k === ui.tab ? 'aria-current="page"' : ''}>${icon(k)}${k === 'buy' && low ? `<i class="many">${fmt(low)}</i>` : ''}<span>${t(k)}</span></button>`).join('');
  awake(); badge(); tour.place(); guard(); site.show();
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
function keepTicks() { if (!S.status.demo) try { localStorage.setItem(TICKS, JSON.stringify([S.status.house, ...ui.ticked])); } catch { /* only for this visit */ } }
function loadTicks() { try { const [h, ...k] = (JSON.parse(localStorage.getItem(TICKS)) || ['']).filter((x, i) => !i || /^(it|also):/.test(x)); ui.ticked = new Set(h === S.status.house ? k : []); } catch { ui.ticked = new Set(); } }
/* let the days pass for what goes down by itself */
function settle() { if (S.status.demo || S.status.look || !S.status.ready) return; const due = autoDue(); if (due.length) S.log(due); }

function go(tab) {
  if (tab !== ui.tab && !calm.matches) $('#view').animate([{ opacity: 0.2, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.32,.72,0,1)' });
  document.activeElement?.blur?.(); ui.tab = tab; ui.back = 0; ui.find = ''; hush(); render(); $('#view').scrollTop = 0; }

/* ---------- layers: one sheet or page at a time ---------- */
let layer = null, came = null;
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
  leave();
  layer = null; paint(); render();
  if (came?.a) document.querySelector(`[data-a="${came.a}"]${came.id ? `[data-id="${came.id}"]` : ''}`)?.focus({ preventScroll: true });
  came = null;
}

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
  const el = $('#toast'), box = $('#screen').getBoundingClientRect(), k = box.height / ($('#screen').offsetHeight || box.height), foot = $(layer ? '#over .page footer' : '#view .dock,#view .float') || (layer ? null : $('.tabs')), top = foot?.getBoundingClientRect();
  // a page may still be sliding in, so its button is measured by its height
  el.style.bottom = `${top && layer ? top.height / k + 8 : top && top.top > box.top + box.height / 2 ? (box.bottom - top.top) / k + 12 : 24}px`;
}

const lasts = (it) => { const w = useWithin(it), n = Math.floor(daysLeft(it)); if (w !== null && w < n) return ` · ${w > 0 ? t('useWithin', { n: w }) : t('useNow')}`; return n >= 1 && n <= 99 ? ` · ${t('lasts', { n })}` : ''; };
const dateOf = (at) => new Date(at).toLocaleDateString('en-CA');
/* log what was used, or add what was bought */
function useSheet(id, more = {}) {
  const it = S.item(id);
  const have = S.left(id);
  const today = dateOf(Date.now()), st = { mode: more.mode || (have ? 'use' : 'buy'), q: 0, day: today, price: '' };
  const reset = () => { st.q = st.mode === 'use' ? Math.min(it.step, have) : it.pack; };
  reset();
  const dayWord = () => (!st.day || st.day === today ? t('today') : dayName(+new Date(st.day + 'T12:00')));
  const by = () => (st.mode === 'use' ? it.step : it.pack);
  const set = (q) => { st.q = Math.max(0, round3(st.mode === 'use' ? Math.min(have, q) : q)); $('#amount').value = fmt(st.q); if (it.unit && it.unit !== 'pcs') $('#unit').textContent = unitName(it.unit, st.q); };
  open({
    label: named(it),
    html: () => `<div class="grab acts">${round('dots', t('options'), 'menu')}<i></i>${round('x', t('close'), 'close')}</div>
<div class="hero">${pic({ ...it, big: 1 })}<h2>${label(it)}</h2><p class="quiet">${have ? t('left', { n: amount(have, it) }) + lasts(it) : t('finished')}</p></div>
<div class="count"><button class="round big" data-a="less" aria-label="${t('less')}">${icon('minus')}</button><label>${st.mode === 'use' ? t('usedLabel') : t('boughtLabel')}<input id="amount" inputmode="decimal" autocomplete="off" value="${fmt(st.q)}"><span id="unit">${it.unit && it.unit !== 'pcs' ? esc(unitName(it.unit, st.q)) : '&nbsp;'}</span></label><button class="round big" data-a="more" aria-label="${t('more')}">${icon('plus')}</button></div>
<div class="fields" style="margin:0 0 16px;align-items:flex-end;justify-content:center">${more.day ? `<label class="day"><span id="dayname">${dayWord()}</span><input type="date" data-f="day" aria-label="${t('when')}" max="${today}" value="${st.day}"></label>` : ''}${st.mode === 'buy' && S.settings().prices ? `<label class="field">${t('forOne', { x: oneOf(it) })}<input data-f="price" inputmode="decimal" autocomplete="off" placeholder="${priceNow(id) ? fmt(priceNow(id)) : esc(S.settings().money)}" value="${esc(st.price)}"></label>` : ''}</div>
<button class="main" data-a="save">${t('save')}</button>
`,
    on: {
      less: () => set(st.q - by()), more: () => set(st.q + by()),
      menu: () => menuSheet(id),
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

/* off the shelf at once: a slip is one tap away from being undone */
function offShelf(id) {
  const it = S.item(id);
  S.saveItem({ ...it, gone: 1 }); close();
  toast(t('removed', { name: named(it) }), () => S.saveItem({ ...S.item(id), gone: 0 }));
}
/* a day, a week or a month at once: tap what was used, or type what is left */
const SPAN = { day: 1, week: 7, month: 30 };
function quickPage() {
  const st = { span: SPAN[S.settings().every] ? S.settings().every : 'day', way: 'use' }, left = {};
  let q = {};
  const list = shelf().filter((it) => S.left(it.id)).sort((a, b) => usedOften(b.id) - usedOften(a.id));
  // three taps are about what the plan says for that time
  const step = (it) => (st.span === 'day' ? it.step : Math.max(it.step, round3(Math.round((it.need / (st.span === 'week' ? 4.3 : 1) / 3) / it.step) * it.step)));
  const again = () => { const last = lastTime(SPAN[st.span]); return Object.fromEntries(Object.entries(last).filter(([id]) => S.item(id) && !S.item(id).gone && S.left(id))); };
  const typed = () => Object.entries(left).filter(([id, v]) => !Number.isNaN(num(v)) && Math.abs(num(v) - S.left(id)) > 0.004);
  const count = () => (st.way === 'use' ? Object.values(q).filter((n) => n > 0).length : typed().length);
  const foot = () => `<button class="main" data-a="save" ${count() ? '' : 'disabled'}>${count() ? t('saveN', { n: count() }) : t('save')}</button>`;
  const show = (id) => { const it = S.item(id), b = $(`.tap[data-id="${id}"]`); b.classList.toggle('on', q[id] > 0); $('.badge', b).textContent = q[id] > 0 ? amount(q[id], it).replace(/&#39;/g, "'") : ''; $('.badge', b).tabIndex = q[id] > 0 ? 0 : -1; $('button>small', b).textContent = t('left', { n: plainText(amount(round3(S.left(id) - (q[id] || 0)), it)) }); $('.page footer').innerHTML = foot(); };
  const fill = () => Object.keys(q).forEach((id) => { if (!S.left(id)) { delete q[id]; return; } q[id] = Math.min(q[id], S.left(id)); if ($(`.tap[data-id="${id}"]`)) show(id); });
  open({
    page: true, label: askWhat(), choose: (k, v) => { st.way = v === 'left' ? 'left' : 'use'; if (v !== 'left' && v !== st.span) { st.span = v; q = {}; } paint(); if (st.way === 'use') fill(); }, after: () => { if (st.way === 'use') fill(); },
    html: () => `<header>${round('back', t('back'), 'close')}<h1>${t('logUse')}</h1></header><main>
${choose('how', st.way === 'left' ? 'left' : st.span, [['day', t('today')], ['week', t('thisWeek')], ['month', t('thisMonth')], ['left', t('iHave')]], t('when'))}
${st.way === 'left' ? `<p class="quiet small" style="margin:12px 2px 0">${t('leftNote')}</p><div class="rows">${list.map((it) => `<label class="row">${pic(it)}<div><b>${label(it)}</b><span class="quiet small">${t('youHave', { n: amount(S.left(it.id), it) })}</span></div><input class="price" data-id="${it.id}" inputmode="decimal" autocomplete="off" placeholder="${fmt(S.left(it.id))}" value="${esc(left[it.id] ?? '')}"></label>`).join('')}</div>`
    : `<p class="quiet small" style="margin:12px 2px 6px">${t('tapUsed')}</p>${st.span !== 'day' && Object.keys(again()).length ? `<button class="again" data-a="again">${t('sameAsLast')}</button>` : ''}
<div class="shelf">${list.map((it) => `<div class="tap" data-id="${it.id}"><button data-a="more" data-id="${it.id}" aria-label="${t('more')}, ${label(it)}">${pic(it)}<b>${label(it)}</b><small>${t('left', { n: amount(S.left(it.id), it) })}</small></button><button class="badge" data-a="less" data-id="${it.id}" tabindex="-1" aria-label="${t('less')}, ${label(it)}"></button></div>`).join('')}</div>`}</main><footer>${foot()}</footer>`,
    on: {
      more: ({ dataset: { id } }) => { q[id] = round3(Math.min(S.left(id), (q[id] || 0) + step(S.item(id)))); buzz(); show(id); },
      less: ({ dataset: { id } }) => { q[id] = round3(Math.max(0, (q[id] || 0) - step(S.item(id)))); show(id); },
      again: () => Object.entries(again()).forEach(([id, n]) => { q[id] = Math.min(S.left(id), n); show(id); }),
      save: () => {
        const s = SPAN[st.span] > 1 ? { s: SPAN[st.span] } : {};
        const list = st.way === 'use' ? Object.keys(q).filter((id) => q[id] > 0).map((id) => ({ i: id, t: 'use', q: q[id], ...s }))
          : typed().map(([id, v]) => { const d = round3(S.left(id) - num(v)); return d > 0 ? { i: id, t: 'use', q: d, ...s } : { i: id, t: 'count', q: -d }; });
        const made = S.log(list); buzz(); close(); toast(t('saved'), () => S.unlog(made));
      },
    },
    input: (el) => { left[el.dataset.id] = el.value; $('.page footer').innerHTML = foot(); },
  });
}
/* hold a picture: the quick choices */
function menuSheet(id) {
  const it = S.item(id), have = S.left(id), row = (a, ic, l) => `<button class="cell" data-a="${a}">${icon(ic)}<span>${l}</span></button>`;
  open({
    label: named(it),
    html: () => `<div class="top"><span style="width:64px;flex:none">${pic(it)}</span><h2 style="flex:1">${label(it)}<small class="quiet" style="display:block;font-size:14px;font-weight:400">${have ? t('left', { n: amount(have, it) }) : t('finished')}</small></h2>${round('x', t('close'), 'close')}</div>
<div class="cells">${row('got', 'plus', t('boughtMore'))}${have ? row('past', 'log', t('otherDay')) : ''}</div>
<div class="cells">${row('edit', 'pen', t('changeItem'))}${row('months', 'undo', t('history'))}</div><div class="cells low">${row('remove', 'bin', t('removeShelf'))}</div>`,
    on: {
      got: () => useSheet(id, { mode: 'buy' }), past: () => useSheet(id, { mode: 'use', day: true }), edit: () => editSheet(id), months: () => historySheet(id), remove: () => offShelf(id),
    },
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
const unitWord = (u) => (u === '' ? '–' : cap(unitName(u)));
function unitField(st) {
  const known = [...WEIGHT, ...VOLUME, ...COUNT], group = (l, all) => `<optgroup label="${l}">${all.map((u) => `<option value="${u}" ${u === st.unit && !st.own ? 'selected' : ''}>${esc(unitWord(u))}</option>`).join('')}</optgroup>`;
  if (st.unit && !known.includes(st.unit)) st.own = true;
  return `<label class="field">${t('unit')}<select data-f="unit">${group(t('weight'), WEIGHT)}${group(t('volume'), VOLUME)}${group(t('countUnit'), COUNT)}<option value="*" ${st.own ? 'selected' : ''}>${st.own && st.unit ? esc(unitName(st.unit)) : t('ownUnit')}</option></select></label>${st.own ? `<label class="field">${t('ownUnit')}<input data-f="own" autocomplete="off" maxlength="20" value="${esc(st.unit ? unitName(st.unit) : '')}"></label>` : ''}`;
}

/* change an item */
function editSheet(id, more = false) {
  const it = S.item(id), last = S.pricesOf(id).at(-1)?.p;
  let now = it;
  const st = { name: named(it), need: fmt(it.need), unit: it.unit, own: false, pack: fmt(it.pack), have: fmt(S.left(id)), price: last ? fmt(last) : '', keeps: it.keeps ? fmt(it.keeps) : '', auto: !!it.auto, more: !!more };
  let before = { have: st.have, price: st.price };
  const f = (k, l, mode = 'decimal', ph = '') => `<label class="field">${l}<input data-f="${k}" inputmode="${mode}" autocomplete="off" value="${esc(st[k])}" placeholder="${ph}"></label>`;
  const change = (to) => { // the amounts follow the new unit
    const as = { ...now, need: num(st.need) || now.need, pack: num(st.pack) || now.pack }, next = inUnit(as, to), k = next.was ? factorOf(now.unit, to) : 0;
    if (k) { st.need = fmt(next.need); st.pack = fmt(next.pack); if (num(st.have) >= 0) st.have = fmt(num(st.have) * k); if (!it.word && last) { st.price = ''; } before = { have: st.have, price: st.price }; }
    now = next; st.unit = to;
  };
  open({
    label: t('changeItem'),
    html: () => `<div class="top"><div style="width:60px;flex:none">${pic(it)}</div><h2 style="flex:1">${t('changeItem')}</h2>${round('x', t('close'), 'close')}</div>
<div class="fields">${f('name', t('name'), 'text')}</div>
<div class="fields">${f('need', t('eachMonth'))}${unitField(st)}</div>
<div class="fields">${f('have', t('leftNow'))}</div>
${st.more ? `<div class="fields">${f('pack', it.word ? t('holds', { x: esc(noun(it.word)) }) : t('buyAtLeast'))}${S.settings().prices ? f('price', t('priceFor', { x: it.word ? esc(noun(it.word)) : oneOf({ ...it, unit: st.unit }) }), 'decimal', esc(S.settings().money)) : ''}${f('keeps', t('keepsFor'), 'numeric', '–')}</div>
<button class="flip-row auto" data-a="auto" role="switch" aria-checked="${st.auto}"><span>${t('autoDown')}<small class="quiet">${t('autoNote')}</small></span><i class="switch"></i></button>` : `<button class="plain" data-a="rest">${t('options')}</button>`}
<button class="main" data-a="save" style="margin-top:16px">${t('save')}</button>
<button class="plain low" data-a="remove">${icon('bin')}&nbsp;${t('removeShelf')}</button>`,
    on: {
      rest: () => { st.more = true; paint(); $('.sheet [data-f=pack]')?.focus({ preventScroll: true }); },
      auto: (el) => { st.auto = !st.auto; el.setAttribute('aria-checked', st.auto); },
      save: () => {
        const need = num(st.need), pack = num(st.pack), have = num(st.have), price = num(st.price);
        S.saveItem({ ...it, ...now, name: st.name.trim() && st.name.trim() !== named(it) ? st.name.trim() : it.name, unit: st.unit, need: need > 0 ? need : now.need, pack: pack > 0 ? pack : now.pack, keeps: num(st.keeps) > 0 ? Math.round(num(st.keeps)) : 0, auto: st.auto ? it.auto || Date.now() : 0 });
        const add = [];
        if (st.have !== before.have && !Number.isNaN(have) && Math.abs(have - S.left(id)) > 0.004) add.push({ i: id, t: 'count', q: round3(have - S.left(id)) });
        if (price > 0 && st.price !== before.price) add.push({ i: id, t: 'price', p: price });
        if (add.length) S.log(add);
        close(); toast(t('saved'));
      },
      remove: () => offShelf(id),
    },
    input: (el) => {
      const k = el.dataset.f;
      if (k === 'unit') { if (el.value === '*') { st.own = true; now = { ...now, unit: '' }; st.unit = ''; } else { st.own = false; change(el.value); } paint(); if (st.own) $('[data-f=own]').focus(); return; }
      if (k === 'own') { st.unit = unitFrom(el.value) || el.value.trim(); now = { ...now, unit: st.unit }; return; }
      st[k] = el.value;
    },
  });
}

/* choose from the pictures */
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g, '');
const placeName = (p) => (p === 'ME' ? t('middleEast') : cap(countryName(p)));
// what nearly every home has: already chosen the first time, so there is only something to take off
const BASICS = 'onion potato tomato banana milk eggs chicken slicedbread rice pasta tableoil sugarjar salt coffee tea rolls dish soap'.split(' ');
function addPage() {
  const places = S.settings().places, basic = !S.items().length && BASICS.length ? [...BASICS, ...CATALOG.filter((c) => c.places.includes(places[0])).slice(0, 6).map((c) => c.id)].filter((x, k, all) => all.indexOf(x) === k) : [];
  const tabs = [...(basic.length ? ['*'] : []), ...SHELVES, ...places], st = { shelf: tabs[0], q: '', picked: basic.length ? [...BASICS] : [] }, title = basic.length ? t('whatUse') : t('addItems');
  const mine = new Set(S.items().map((i) => i.pic));
  // the name first, then a word that starts like it, then anything that has it inside
  const rank = (c, q) => { const n = norm(nameOf(c.id)), all = norm(`${c.name} ${c.also} ${alsoCalled(c.id)}`); return n.startsWith(q) ? 1 : ` ${n} ${all}`.includes(' ' + q) ? 2 : q.length > 2 && `${n} ${all}`.includes(q) ? 3 : 0; };
  const near = (c) => !c.places.length || c.places.some((p) => places.includes(p)) || mine.has(c.id);
  const found = () => { const q = norm(st.q.trim()); return q ? CATALOG.map((c) => [c, rank(c, q)]).filter(([, r]) => r).sort((a, b) => a[1] - b[1] || near(b[0]) - near(a[0])).map(([c]) => c) : st.shelf === '*' ? basic.map((id) => BY_ID[id]) : PLACES.includes(st.shelf) ? CATALOG.filter((c) => c.places.includes(st.shelf)) : CATALOG.filter((c) => c.shelf === st.shelf && near(c)); };
  const grid = () => {
    const list = found(), q = st.q.trim();
    return `${st.shelf === '*' && !q ? `<p class="quiet small" style="margin:0 2px 8px">${t('basicsNote')}</p>` : ''}<div class="shelf" style="margin-top:4px">${list.map((c) => `<button class="pick ${mine.has(c.id) ? 'have' : ''}" data-a="${mine.has(c.id) ? 'owned' : 'pick'}" data-id="${c.id}" aria-pressed="${st.picked.includes(c.id)}">${pic({ pic: c.id })}<b>${nameOf(c.id)}</b><small>${mine.has(c.id) ? t('onShelf') : st.q && !near(c) ? placeName(c.places[0]) : ''}</small><span class="tick">${icon('check')}</span></button>`).join('')}</div>
<button class="row" data-a="own" style="margin-top:10px">${pic({ name: q || t('name'), shape: 'jar', colour: 'D9A441' })}<div><b>${q ? t('make', { q: esc(q) }) : t('somethingElse')}</b><span class="quiet small">${t('giveContainer')}</span></div>${icon('next')}</button>`;
  };
  const foot = () => `<button class="main" data-a="counts" ${st.picked.length ? '' : 'disabled'}>${st.picked.length ? t('nextN', { n: st.picked.length }) : t('tapWhatUse')}</button>`;
  const self = {
    page: true, label: title, picked: () => st.picked.length > 0, clear: () => { st.q = ''; },
    html: () => `<header>${round('back', t('back'), 'close')}<h1>${title}</h1></header>
<main><input class="search" type="search" placeholder="${t('search')}" aria-label="${t('search')}" autocomplete="off" value="${esc(st.q)}">
<div class="chips">${tabs.map((s) => `<button data-a="shelf" data-k="${s}" aria-pressed="${!st.q && s === st.shelf}">${s === '*' ? t('basics') : PLACES.includes(s) ? placeName(s) : shelfName(s)}</button>`).join('')}</div><div id="grid">${grid()}</div></main><footer>${foot()}</footer>`,
    on: {
      shelf: (el) => { st.shelf = el.dataset.k; st.q = ''; const x = $('.chips').scrollLeft; paint(); $('.chips').scrollLeft = x; $('.chips [aria-pressed=true]').scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); $('.page main').scrollTop = 0; },
      pick: (el) => {
        const id = el.dataset.id, on = st.picked.includes(id);
        st.picked = on ? st.picked.filter((x) => x !== id) : [...st.picked, id];
        el.setAttribute('aria-pressed', !on);
        $('.page footer').innerHTML = foot();
      },
      owned: (el) => editSheet(S.items().find((x) => x.pic === el.dataset.id).id),
      own: () => ownPage(st.q.trim(), self),
      counts: () => missingPage(st.picked, self),
    },
    input: (el) => { st.q = el.value; $('#grid').innerHTML = grid(); document.querySelectorAll('.chips button').forEach((b) => b.setAttribute('aria-pressed', !st.q && b.dataset.k === st.shelf)); },
  };
  open(self);
}

/* the products as this home buys them, and putting them on the shelf */
const asHere = (ids) => Object.fromEntries(ids.map((id) => [id, inMeasure(atHome(BY_ID[id], S.me().country || S.settings().country, S.settings().people), S.settings().measure)]));
function putNew(ids, of, get) {
  const at = Date.now(), add = [];
  S.saveItems(ids.map((id, k) => { const c = of[id], { need, have } = get(id), it = { id: S.uid(), pic: id, name: c.name, unit: c.unit, need: need > 0 ? need : c.need, pack: c.pack, step: c.step, word: c.word, made: at + k, ...(c.keeps ? { keeps: c.keeps } : {}) }; if (have > 0) add.push({ i: it.id, t: 'count', q: have }); return it; }));
  if (add.length) S.log(add);
  ui.tab = 'home'; close(); $('#view').scrollTop = 0;
}
/* which of them have run out: one tap each, no numbers */
function missingPage(ids, from) {
  const of = asHere(ids), out = new Set(), self = {
    page: true, label: t('whatMissing'),
    html: () => `<header>${round('back', t('back'), 'back')}<h1>${t('whatMissing')}</h1></header><main><p class="quiet">${t('missingNote')}</p>
<div class="shelf">${ids.map((id) => `<button class="pick out" data-a="out" data-id="${id}" aria-pressed="${out.has(id)}">${pic({ pic: id })}<b>${nameOf(id)}</b><small class="low">${out.has(id) ? t('noneLeft') : ''}</small></button>`).join('')}</div><button class="plain" data-a="exact">${t('exact')}</button></main>
<footer><button class="main" data-a="save">${t('putShelf')}</button></footer>`,
    on: {
      back: () => open(from), exact: () => countsPage(ids, self),
      out: (el) => { const { id } = el.dataset; out.has(id) ? out.delete(id) : out.add(id); el.setAttribute('aria-pressed', out.has(id)); $('small', el).textContent = out.has(id) ? t('noneLeft') : ''; buzz(); },
      // the others: about half of what a month takes
      save: () => putNew(ids, of, (id) => { const c = of[id]; return { have: out.has(id) ? 0 : round3(Math.max(c.step, Math.round(c.need / 2 / c.step) * c.step)) }; }),
    },
  };
  open(self);
}
/* how much is there now, how much each month */
function countsPage(ids, from) {
  const of = asHere(ids), st = Object.fromEntries(ids.map((id) => [id, { have: '', need: fmt(of[id].need) }]));
  open({
    page: true, label: t('howMuch'),
    html: () => `<header>${round('back', t('back'), 'back')}<h1>${t('howMuch')}</h1></header><main><p class="quiet" style="margin-bottom:8px">${t('guess')}</p>
${ids.map((id) => { const c = of[id], u = unitName(c.unit); return `<div style="padding:8px 0"><div class="row">${pic({ pic: id })}<div><b>${nameOf(c.id)}</b><span class="quiet small">${u}</span></div>
<label class="field" style="flex:0 0 78px;font-size:13px">${t('now')}<input data-id="${id}" data-f="have" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(st[id].have)}" style="padding:0 8px;text-align:center"></label>
<label class="field" style="flex:0 0 78px;font-size:13px">${t('aMonth')}<input data-id="${id}" data-f="need" inputmode="decimal" autocomplete="off" value="${esc(st[id].need)}" style="padding:0 8px;text-align:center"></label></div></div>`; }).join('')}</main>
<footer><button class="main" data-a="save">${t('putShelf')}</button></footer>`,
    on: {
      back: () => open(from),
      save: () => putNew(ids, of, (id) => ({ need: num(st[id].need), have: num(st[id].have) })),
    },
    input: (el) => { st[el.dataset.id][el.dataset.f] = el.value; },
  });
}

/* something with no picture */
function ownPage(name, from) {
  const st = { name, shape: 'jar', colour: 'D9A441', photo: '', need: '', unit: 'pcs', own: false, have: '', price: '' };
  const f = (k, l, mode = 'decimal', ph = '') => `<label class="field">${l}<input data-f="${k}" inputmode="${mode}" autocomplete="off" value="${esc(st[k])}" placeholder="${ph}"></label>`;
  const show = () => pic({ ...st, name: st.name.trim() || t('name'), big: 1 });
  const by = () => `${t('priceFor', { x: oneOf({ unit: st.unit }) }).trim()} (${t('optional')})`;
  open({
    page: true, label: t('newItem'),
    html: () => `<header>${round('back', t('back'), 'back')}<h1>${t('newItem')}</h1></header><main>
<div id="own" style="width:200px;margin:-6px auto 0">${show()}</div>
<div class="shapes">${Object.keys(SHAPES).map((s) => `<button data-a="shape" data-k="${s}" aria-label="${noun(s)}" aria-pressed="${!st.photo && st.shape === s}"><span class="pic"><img src="img/own/${s}-DADBDC.webp" alt=""></span></button>`).join('')}</div>
<div class="dots">${Object.keys(COLOURS).map((c, k) => `<button data-a="colour" data-k="${c}" aria-label="${colourName(k)}" aria-pressed="${!st.photo && st.colour === c}"><i style="background:#${c}"></i></button>`).join('')}<label>${t('usePhoto')}<input class="hide" type="file" accept="image/*" data-f="photo"></label></div>
<div class="fields">${f('name', t('name'), 'text')}</div>
<div class="fields">${f('need', t('eachMonth'), 'decimal', '1')}${unitField(st)}</div>
<div class="fields">${f('have', t('haveNow'), 'decimal', '0')}${S.settings().prices ? f('price', `<span id="by">${by()}</span>`, 'decimal', esc(S.settings().money)) : ''}</div></main>
<footer><button class="main" data-a="save">${t('putShelf')}</button></footer>`,
    on: {
      back: () => open(from),
      shape: (el) => { st.shape = el.dataset.k; st.photo = ''; paint(); },
      colour: (el) => { st.colour = el.dataset.k; st.photo = ''; paint(); },
      save: () => {
        const n = st.name.trim();
        if (!n) { toast(t('giveName')); $('[data-f=name]').focus(); return; }
        const need = num(st.need) || 1, id = S.uid(), u = st.unit, bit = ['g', 'ml'].includes(u), big = ['kg', 'L', 'lb', 'gal'].includes(u), small = bit ? 25 : big ? 0.25 : 1;
        S.saveItem({ id, name: n, unit: u, need, pack: big ? 0.5 : bit ? Math.max(25, need) : ['oz', 'floz'].includes(u) ? Math.max(1, need) : 1, step: small, word: '', made: Date.now(), ...(st.photo ? { photo: st.photo } : { shape: st.shape, colour: st.colour }) });
        const add = [];
        if (num(st.have) > 0) add.push({ i: id, t: 'count', q: num(st.have) });
        if (num(st.price) > 0) add.push({ i: id, t: 'price', p: num(st.price) });
        if (add.length) S.log(add);
        // the pictures that were already chosen wait for the next step
        if (from?.picked?.()) { from.clear(); open(from); toast(t('isOnShelf', { name: n })); return; }
        ui.tab = 'home'; close(); toast(t('isOnShelf', { name: n }));
      },
    },
    input: async (el) => {
      if (el.dataset.f === 'unit') { st.own = el.value === '*'; st.unit = st.own ? '' : el.value; paint(); if (st.own) $('[data-f=own]').focus(); return; }
      if (el.dataset.f === 'own') { st.unit = unitFrom(el.value) || el.value.trim(); return; }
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
  const list = {}, done = [];
  for (const x of wanted().list) {
    if (!ui.ticked.has(x.key)) continue;
    if (x.extra) done.push(S.extras().find((e) => e.id === x.extra));
    if (x.it) (list[x.it.id] ||= { it: x.it, n: 0, p: '' }).n += x.n;
  }
  const rows = Object.values(list).filter((x) => x.n);
  const ticks = [...ui.ticked];
  const finish = () => { done.forEach((x) => S.saveExtra({ ...x, x: 1 })); ui.ticked.clear(); keepTicks(); };
  if (!rows.length) { finish(); render(); toast(t('saved'), () => done.forEach((x) => S.saveExtra({ ...x, x: 0 }))); return; }
  const show = S.settings().prices;
  const paid = ({ it, n, p }) => { const one = num(p) > 0 ? num(p) : priceNow(it.id); return one ? (n * it.pack / per(it)) * one : 0; };
  const bill = () => `<span>${t('total')}</span><b>${money(rows.reduce((a, x) => a + paid(x), 0))}</b>`;
  const each = (x) => (paid(x) ? money(paid(x)) : '');
  open({
    page: true, label: show ? t('didPrice') : t('whatBought'),
    html: () => `<header>${round('back', t('back'), 'close')}<h1>${show ? t('didPrice') : t('whatBought')}</h1></header><main>${show ? `<p class="quiet">${t('leaveEmpty')}</p>` : ''}
${rows.map((x, k) => { const { it, n, p } = x, last = priceNow(it.id); return `<div class="row" style="min-height:122px">${pic(it)}<div><b>${label(it)}</b><div class="lots" style="margin-inline-start:-8px"><button class="round" style="background:none" data-a="fewer" data-k="${k}" aria-label="${t('fewer')}">${icon('minus')}</button><span class="small">${packs(n, it)}</span><button class="round" style="background:none" data-a="extra" data-k="${k}" aria-label="${t('more')}">${icon('plus')}</button></div></div>
${show ? `<label class="small quiet" style="text-align:center">${t('forOne', { x: oneOf(it) })}<input class="price" style="display:block;margin:4px auto 0;color:var(--ink)" data-k="${k}" inputmode="decimal" autocomplete="off" placeholder="${last ? fmtMoney(last, S.settings().money) : esc(S.settings().money)}" value="${esc(p)}"><span data-each="${k}" style="display:block;min-height:20px">${each(x)}</span></label>` : ''}</div>`; }).join('')}</main>
<footer>${show ? `<div class="bill" id="bill">${bill()}</div>` : ''}<button class="main" data-a="save">${t('putShelf')}</button></footer>`,
    on: {
      fewer: (el) => { const r = rows[el.dataset.k]; r.n = Math.max(1, r.n - 1); paint(); },
      extra: (el) => { rows[el.dataset.k].n += 1; paint(); },
      save: () => {
        const made = S.log(rows.map(({ it, n, p }) => { const price = num(p) > 0 ? num(p) : priceNow(it.id); return { i: it.id, t: 'buy', q: round3(n * it.pack), ...(price ? { p: price } : {}) }; }));
        finish(); ui.tab = 'home'; close();
        toast(t('onShelfN', { n: rows.length }), () => { ui.ticked = new Set(ticks); keepTicks(); S.unlog(made); done.forEach((x) => S.saveExtra({ ...x, x: 0 })); });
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
/* make or change a profile. 'first': the very first one, 'new': one more, 'edit': the open one */
function homePage(way) {
  const edit = way === 'edit', now = S.settings(), o = edit ? S.me() : {}, faces = Object.keys(FACES), other = S.mounas().find((x) => x.open);
  const here = edit ? o.country || now.country : now.country || guessCountry();
  const st = { name: edit ? o.name : '', face: edit ? o.face : faces[S.mounas().length % faces.length], country: here, money: edit || way === 'new' ? now.money : moneyOf(here), measure: now.measure, every: now.every, people: now.people, sure: false, faces: false, more: false }, from = way === 'first' ? null : layer;
  const segs = (k, all) => `<div class="seg">${all.map(([v, l]) => `<button data-a="pickOne" data-k="${k}" data-v="${v}" aria-pressed="${st[k] === v}">${l}</button>`).join('')}</div>`;
  const list = [...new Set([...COUNTRIES, st.country])].map((c) => [c, countryName(c)]).sort((a, b) => a[1].localeCompare(b[1], lang()));
  open({
    page: true, from, label: t(edit ? 'editProfile' : way === 'new' ? 'newProfile' : 'createProfile'),
    html: () => `<header>${round('back', t('back'), 'close')}<h1>${t(edit ? 'editProfile' : way === 'new' ? 'newProfile' : 'createProfile')}</h1></header><main>
<button class="bigface" data-a="faces" aria-label="${t('pictures')}" aria-expanded="${st.faces}">${face(st)}<span class="round">${icon('pen')}</span></button>${!st.faces ? '' : `<div class="faces">${faces.map((f) => `<button data-a="pickOne" data-k="face" data-v="${f}" aria-label="${nameOf(f)}" aria-pressed="${st.face === f}">${face({ face: f })}</button>`).join('')}</div>`}
<label class="field" style="margin-top:18px">${t('profileName')}<input data-f="name" autocomplete="off" maxlength="30" placeholder="${t('myHome')}" value="${esc(st.name)}"></label>
${way === 'first' ? `<div class="flip-row" style="margin-top:18px"><span>${t('people')}</span><div class="lots"><button class="round" data-a="fewer" aria-label="${t('fewer')}">${icon('minus')}</button><span>${st.people}</span><button class="round" data-a="extra" aria-label="${t('more')}">${icon('plus')}</button></div></div>` : ''}
${edit || st.more ? `<div class="fields"><label class="field">${t('country')}<select data-f="country">${list.map(([c, l]) => `<option value="${c}" ${c === st.country ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>${EDITION.prices ? `<label class="field" style="flex:0 0 96px">${t('money')}<input data-f="money" autocomplete="off" maxlength="6" value="${esc(st.money)}"></label>` : ''}</div>` : ''}
${way === 'first' && st.more ? `<div class="set" style="margin-top:14px"><span>${t('measures')}</span>${segs('measure', [['metric', t('metric')], ['us', t('imperial')]])}</div><div class="set" style="margin-top:18px"><span>${t('howOften')}</span>${segs('every', [['day', t('everyDay')], ['week', t('everyWeek')], ['month', t('everyMonth')]])}</div>` : ''}
${way === 'first' && !st.more ? `<button class="plain guess" data-a="rest">${[esc(countryName(st.country)), t(st.measure === 'us' ? 'imperial' : 'metric').toLocaleLowerCase(lang())].join(' · ')}<u>${t('change')}</u></button>` : ''}
${edit && other?.mine ? `<button class="plain low" data-a="dropHome">${icon('bin')}&nbsp;${st.sure ? t('tapDelete') : t('deleteProfile')}</button>` : ''}</main>
<footer><button class="main" data-a="save">${t(way === 'first' ? 'nextStep' : 'save')}</button></footer>`,
    on: {
      fewer: () => { st.people = Math.max(1, st.people - 1); paint(); }, extra: () => { st.people = Math.min(20, st.people + 1); paint(); },
      faces: () => { st.faces = !st.faces; paint(); }, rest: () => { st.more = true; paint(); $('.page [data-f=country]')?.focus({ preventScroll: true }); },
      pickOne: (el) => { st[el.dataset.k] = el.dataset.v; paint(); },
      dropHome: () => { if (!st.sure) { st.sure = true; paint(); return; } const id = S.status.house; close(); S.dropMouna(id); go('home'); },
      save: () => {
        const about = { name: st.name.trim() || t('myHome'), face: st.face, country: st.country }, cash = st.money.trim() || moneyOf(st.country);
        if (way === 'new') { const id = S.addHome({ ...about, start: now.start, money: cash }); close(); visit(id); return; }
        const near = placeOf(st.country);
        S.saveProfile(about);
        S.saveSettings({ money: cash, country: st.country, ...(way === 'first' ? { measure: st.measure, every: st.every, people: st.people } : {}), ...(near && (way === 'first' || st.country !== here) ? { places: [...new Set(way === 'first' ? [near] : [...now.places, near])] } : {}) });
        if (way === 'first') { layer = null; paint(); go('home'); addPage(); } else { close(); toast(t('saved')); }
      },
    },
    input: (el) => {
      const k = el.dataset.f; st[k] = el.value;
      if (k === 'country') { st.money = moneyOf(st.country); if (way === 'first') st.measure = measureOf(st.country); paint(); }
    },
  });
}
/* the shopping list for someone else: a picture, a PDF or plain words */
function listPage() {
  const st = { as: EDITION.card ? 'png' : 'txt', prices: false, shot: '', sheets: [] };
  let turn = 0;
  const from = layer;
  const { list: all, span, p, after } = wanted(), show = S.settings().prices, list = all.filter((x) => !ui.ticked.has(x.key));
  const rows = () => list.map((x) => { const own = x.it ? !S.photoOf(x.it) && !BY_ID[x.it.pic] : true, it = x.it || { name: x.name, shape: 'bag', colour: 'DADBDC' }, shape = SHAPES[it.shape] ? it.shape : 'jar', colour = COLOURS[it.colour] ? it.colour : 'D9A441'; return { src: (x.it && S.photoOf(it)) || (own ? `img/own/${shape}-${colour}.webp` : `img/${it.pic}.webp`), print: own ? { top: SHAPES[shape].top, colour: COLOURS[colour] } : null, name: x.it ? named(it) : x.name, amount: x.it ? plainText(packs(x.n, it)) : '', price: st.prices && x.worth ? plainText(money(x.worth)) : '' }; });
  const card = () => ({ title: t('shopList'), who: S.me().name || t('myHome'), when: `${longDate(Date.now())} · ${span === 'week' ? t('days7') : cap(p.name) + (span === 'next' ? ' + ' + after.name : '')}`, face: `img/${FACES[S.me().face] ? S.me().face : 'avocado'}.webp`, tint: FACES[S.me().face] || FACES.avocado, rows: rows(), total: st.prices ? `≈ ${plainText(money(list.reduce((a, x) => a + x.worth, 0)))}` : '', totalWord: t('total'), foot: 'Mouna', rtl: document.documentElement.dir === 'rtl', lang: document.documentElement.lang, font: getComputedStyle(document.body).fontFamily });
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
  } catch (e) { if (e?.code !== 'declined') toast(t('backupFail')); }
}
async function copyText(text, say) { try { if (droid) droid.copy(text); else await navigator.clipboard.writeText(text); toast(say); } catch { toast(t('copyFail')); } }
function visit(id) { ui.find = ''; S.openMouna(id); loadTicks(); settle(); go('home'); }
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
      const show = S.settings().prices, list = (EDITION.log ? inMonth(id, month(ui.back)) : [...inMonth(id, month(1)), ...inMonth(id, month(0))]).filter((e) => show || e.t !== 'price').reverse(), look = S.status.look;
      return `<div class="top"><span style="width:84px">${pic(it)}</span><div style="flex:1"><h2 style="font-size:24px">${label(it)}</h2>${show ? `<p class="quiet small">${t('priceFor', { x: oneOf(it) })}</p>` : ''}</div>${round('x', t('close'), 'close')}</div>
${!EDITION.log ? `<p class="quiet" style="margin:4px 0 12px">${S.left(id) ? t('left', { n: amount(S.left(id), it) }) + lasts(it) : t('finished')}</p>${list.length ? '' : `<p class="quiet small">${t('nothingLogged', { m: month().name })}</p>`}` : `<div class="months ${show ? '' : 'two'}"><span class="quiet small">${t('month')}</span><span class="quiet small">${t('usedLabel')}</span>${show ? `<span class="quiet small">${t('price')}</span>` : ''}${rows.map((p, k) => { const c = compare(id, p.to).now, z = k ? '' : 'class="now"'; return `<span ${z}>${cap(p.name)}</span><span ${z}>${amount(used(id, p), it)}</span>${show ? `<span ${z}>${c ? money(c) : '–'}</span>` : ''}`; }).join('')}</div>`}
${show && !look ? `<div style="display:flex;align-items:center;gap:10px;margin:8px 0 16px"><label for="np" style="flex:1;font-weight:500">${t('paidNew')}</label><input id="np" class="price" inputmode="decimal" autocomplete="off" placeholder="${esc(S.settings().money)}" value="${esc(draft)}"><button class="main" style="width:auto;min-height:52px;font-size:16px" data-a="save">${t('save')}</button></div>` : ''}
${list.map((e) => `<div class="entry"><span class="quiet" style="min-width:56px">${dayName(e.at)}</span><span>${what(e)}${e.s > 1 ? `, ${t(e.s > 27 ? 'inMonth' : 'inWeek')}` : ''}</span>${e.p && show ? `<span class="quiet">${money(e.p)}</span>` : ''}${look ? '' : `<button data-a="drop" data-id="${e.id}" aria-label="${t('deleteEntry')}">${icon('x')}</button>`}</div>`).join('')}`;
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
  const now = S.settings(), off = S.status.look ? 'disabled' : '';
  const f = (k, l, mode, v) => `<label class="field">${l}<input ${off} data-set="${k}" ${mode ? `inputmode="${mode}"` : ''} autocomplete="off" placeholder="–" value="${esc(v)}"></label>`;
  return `<div class="card"><div class="fields" style="margin:0">${f('start', t('startDay'), 'numeric', now.start)}${f('money', t('money'), '', now.money)}</div><p class="quiet small">${t('payday')}</p></div>
<div class="card" style="margin-top:14px"><button class="flip-row" data-a="toggle" data-k="prices" role="switch" aria-checked="${!!now.prices}"><span>${t('showPrices')}</span><i class="switch"></i></button>
${now.prices ? f('budget', `${t('budget')} (${t('optional')})`, 'decimal', now.budget ? fmt(now.budget) : '') : ''}</div>`;
});
const unitsPage = () => panel(t('unitsLog'), () => `<div class="card">${set(t('measures'), `<div class="seg">${[['metric', t('metric')], ['us', t('imperial')]].map(([k, l]) => `<button data-a="measure" data-k="${k}" aria-pressed="${S.settings().measure === k}">${l}</button>`).join('')}</div>`)}<p class="quiet small">${t('convertNote')}</p></div>
<div class="card" style="margin-top:14px">${set(t('howOften'), seg('every', [['day', t('everyDay')], ['week', t('everyWeek')], ['month', t('everyMonth')]]))}</div>${EDITION.prices ? '' : `<div class="card" style="margin-top:14px"><label class="field">${t('startDay')}<input data-set="start" inputmode="numeric" autocomplete="off" value="${S.settings().start}"></label><p class="quiet small">${t('payday')}</p></div>`}`, {
  on: { measure: (el) => { const k = el.dataset.k; if (k === S.settings().measure) return; S.saveSettings({ measure: k }); if (!S.status.look) { const list = S.items().map((it) => [it, inMeasure(it, k)]).filter(([a, b]) => a !== b).map(([, b]) => b); if (list.length) S.saveItems(list); } paint(); } },
});
/* what most people never need to touch */
const morePage = () => panel(t('options'), () => {
  const now = S.settings(), look = S.status.look, cell = (act, ic, l, more = '') => `<button class="cell" data-a="${act}">${icon(ic)}<span>${l}</span><span class="quiet">${more}</span>${icon('next')}</button>`;
  return `<div class="cells">${look ? '' : cell('unitsPage', 'scale', t('unitsLog'), t(now.measure === 'us' ? 'imperial' : 'metric'))}${cell('placesPage', 'place', t('localProducts'), now.places.length || '')}${EDITION.prices ? cell('shopping', 'buy', t('shopping')) : ''}${now.prices && S.items().length && !look ? cell('prices', 'list', t('showPrices')) : ''}${wide.matches ? cell('device', 'device', t('device'), deviceName(now.device)) : ''}</div>
<div class="cells">${cell('data', 'data', t('data'))}${cell('privacy', 'lock', t('privacy'))}</div>`;
}, { way: true });
const privacyPage = () => { const from = layer; panel(t('privacy'), () => `<div class="card">${['priv1', 'priv2', 'priv3', 'priv4'].map((k) => `<p>${t(k)}</p>`).join('')}</div>`, { from }); };
const historyPage = () => { const from = layer; panel(t('history'), () => diary([month(0), month(1)]), { from, live: true }); };
const placesPage = () => panel(t('localProducts'), () => `<p class="quiet small" style="margin-bottom:12px">${t('placesNote')}</p><div class="cells" style="margin:0">${PLACES.map((p) => [p, placeName(p)]).sort((a, b) => a[1].localeCompare(b[1], lang())).map(([p, l]) => { const on = S.settings().places.includes(p), some = CATALOG.filter((c) => c.places.includes(p)); return `<button class="cell flip-row" data-a="place" data-k="${p}" role="switch" aria-checked="${on}"><span class="heap">${some.slice(-3).map((c) => pic({ pic: c.id })).join('')}</span><span>${l}</span><i class="switch"></i></button>`; }).join('')}</div>`, {
  on: { place: (el) => { const k = el.dataset.k, now = S.settings().places; S.saveSettings({ places: now.includes(k) ? now.filter((x) => x !== k) : [...now, k] }); refocus(el); } },
});
function dataPage() {
  let sure = false;
  panel(t('data'), () => `<div class="card"><p class="quiet small">${t('backupNote')}</p><p class="quiet small">${S.status.cloud ? t('cloudNote') : S.canInvite() ? t('sharedNote') : t('localNote')}</p>
<button class="main soft" data-a="backup">${t('saveBackup')}</button>
<label class="main soft">${t('openBackup')}<input class="hide" type="file" accept=".json,application/json" data-restore></label>
${S.items().length || S.me().name ? `<button class="plain low" data-a="erase">${sure ? t('tapErase') : t('erase')}</button>` : ''}</div>${S.items().length ? `<p class="quiet small" style="margin:16px 4px 0">${t('notBackup')}</p>` : ''}`, {
    dead: S.status.demo,
    on: { erase: () => { if (!sure) { sure = true; paint(); return; } S.eraseAll(); ui.ticked.clear(); keepTicks(); close(); go('home'); } },
  });
}

/* the tutorial: every part of the app, shown in a made-up house */
const DEMO = (pic) => 'demo-' + pic;
const shut = () => { if (layer) { layer = null; paint(); } };
const full = () => (S.items().find((it) => /-(milk|coffee|apple)$/.test(it.id) && S.left(it.id) > it.step) || S.items().find((it) => S.left(it.id) > it.step * 2)).id;
const tick = (n) => { ui.ticked = new Set(wanted().list.slice(1, 1 + n).map((x) => x.key)); };
const scenes = {
  home: () => { shut(); go('home'); }, hold: () => { shut(); go('home'); menuSheet(full()); }, quick: () => { shut(); quickPage(); }, left: () => { shut(); quickPage(); layer.choose('how', 'left'); },
  use: () => { shut(); useSheet(full()); }, buy: () => { shut(); tick(2); S.saveSettings({ span: 'month' }); go('buy'); }, far: () => { shut(); tick(2); go('buy'); }, card: () => { shut(); go('buy'); listPage(); },
  bought: () => { shut(); go('buy'); tick(3); boughtPage(); }, prices: () => { shut(); pricesPage(); },
  log: () => { shut(); ui.side = 'use'; go('log'); }, diary: () => { shut(); if (EDITION.log) { ui.side = 'all'; go('log'); } else { go('settings'); historyPage(); } }, history: () => { shut(); historySheet(DEMO('milk')); },
  add: () => { shut(); addPage(); }, own: () => { shut(); addPage(); ownPage('Granola', layer); }, edit: () => { shut(); editSheet(DEMO('dish')); }, editMore: () => { shut(); editSheet(DEMO('dish'), true); },
  people: () => { shut(); profilesPage(); }, share: () => { shut(); sharePage(); }, look: () => { shut(); lookPage(); }, shopping: () => { shut(); shoppingPage(); }, units: () => { shut(); unitsPage(); }, places: () => { shut(); placesPage(); },
  data: () => { shut(); dataPage(); }, end: () => { shut(); go('home'); },
};
const fromStart = () => { ui.ticked = new Set(); ui.back = 0; ui.side = 'use'; ui.find = ''; };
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
    demo = k; S.startDemo(docs, friends); if (to) S.openMouna(to); fromStart();
  }
  setHash(demo); go('home');
}
const setHash = (k) => { if (!window.claude && (k || location.hash.startsWith('#demo-'))) window.history.replaceState(window.history.state, '', k ? '#demo-' + k : location.pathname + location.search); };
const hashDemo = () => { const k = /^#demo-(\w+)$/.exec(location.hash)?.[1]; return site.on && k in DEMOS ? k : ''; };
site.setup({ t, icon, now: () => demo || aside?.id || '', demo: tryHome, empty: () => !S.items().length && !S.me().name && !S.mounas().length,
  reset: () => { if (tour.on) $('#coach .stop').click(); shut(); S.startAgain(); tour.forget(); fromStart(); keepTicks(); go('home'); toast(t('siteDone')); } });
tour.setup({ t, icon, scenes, prices: () => EDITION.prices, card: () => EDITION.card, words: () => !EDITION.card, free: () => !EDITION.prices, log: () => EDITION.log, homes: () => EDITION.homes > 1, begin: playHouse, web: () => !window.claude && !droid && !matchMedia('(display-mode:standalone)').matches, end: (all) => { leaveHouse(); if (S.items().length && !all) { go('settings'); learnPage(); } else go(S.items().length ? 'settings' : 'home'); } });
const learnPage = () => panel(t('tutorial'), () => `<p class="quiet">${t('tutorialNote')}</p><div class="cells">${tour.chapters().map((c) => `<button class="cell" data-a="chapter" data-k="${c.k}">${icon(c.icon)}<span>${t(c.k)}</span>${c.done ? `<span class="good">${icon('check')}</span>` : ''}${icon('next')}</button>`).join('')}</div>
<button class="main" style="margin-top:20px" data-a="tour">${t('startTour')}</button><button class="main soft" style="margin-top:10px" data-a="film">${t('playItself')}</button>`, {
  on: { chapter: (el) => { shut(); tour.start(el.dataset.k); }, film: () => { shut(); tour.start('', true); } },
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
  const c = getComputedStyle($('#screen')).backgroundColor, words = [t('logUse'), t('toBuy')];
  if (c !== told[0]) { told[0] = c; droid.bars(...c.match(/\d+/g).map(Number)); }
  if (words.join() !== told[1]) { told[1] = words.join(); droid.shortcuts(...words); }
}
/** The back button: out of the tutorial, out of a page, then Home, then out of the app. */
function stepBack() {
  if (tour.on || layer) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  else if (ui.tab !== 'home') go('home');
  else if (S.status.demo) tryHome('');
  else return false;
  return true;
}
// in a browser: one spare step in its history while there is something to go back from
const guard = () => { if (!droid && !window.claude && !window.history.state?.in && (tour.on || layer || ui.tab !== 'home' || S.status.demo)) window.history.pushState({ in: 1 }, ''); };
addEventListener('popstate', () => { if (!droid && !window.claude && stepBack()) guard(); });
if (droid) {
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme);
  window.mounaBack = stepBack;
  window.mounaSaved = (ok) => toast(t(ok ? 'saved' : 'backupFail'));
}

/* ---------- taps ---------- */
const acts = {
  tab: (el) => go(el.dataset.k), had: hadPage, morePage,
  add: addPage, bought: boughtPage, prices: pricesPage, extra: extraPage, share: sharePage, sendList: listPage, follow: followPage, profiles: profilesPage, unitsPage, placesPage, historyPage, privacy: privacyPage,
  editHome: () => homePage('edit'), firstHome: () => homePage('first'), house: (el) => visit(el.dataset.k),
  untake: (el) => { const x = S.extras().find((e) => e.id === el.dataset.k); if (!x) return; S.saveExtra({ ...x, x: 1 }); toast(t('removed', { name: x.i ? named(S.item(x.i)) : x.name }), () => S.saveExtra({ ...x, x: 0 })); },
  undoOne: (el) => { const g = [ui.back, 0, 1].flatMap((n) => history(month(n))).find((x) => x.key === el.dataset.k); if (!g) return; const again = g.list.map(({ e }) => e); again.forEach((e) => S.removeEntry(e)); buzz(); toast(t('undone'), () => { const b = again.length > 1 ? S.uid() : undefined; S.log(again.map((e) => ({ ...e, id: S.uid(), ...(b ? { b } : {}) }))); }, t('redo')); },
  dropHouse: (el) => { S.dropMouna(el.dataset.k); go('home'); },
  quick: quickPage, look: lookPage, shopping: shoppingPage, data: dataPage, learn: learnPage, tour: () => { const short = !layer; shut(); tour.start(short ? 'short' : ''); },
  back: (el) => { ui.back = +el.dataset.k; render(); },
  side: (el) => { ui.side = el.dataset.k; render(); }, backup, device: devicePage,
  set: (el) => { const { k, v } = el.dataset; S.saveSettings({ [k]: v }); if (layer?.again) refocus(el); },
  toggle: (el) => { S.saveSettings({ [el.dataset.k]: !S.settings()[el.dataset.k] }); if (layer?.again) refocus(el); },
  use: (el) => useSheet(el.dataset.id),
  history: (el) => historySheet(el.dataset.id),
  tick: (el) => { const k = el.dataset.k; ui.ticked.has(k) ? ui.ticked.delete(k) : ui.ticked.add(k); buzz(); keepTicks(); render(); $(`[data-k="${k}"]`)?.focus({ preventScroll: true }); },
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
  if (e.target.matches('[data-find]')) { ui.find = e.target.value; filterShelf(); } if (layer && e.target.closest('#over')) layer.input?.(e.target); });
document.addEventListener('focusin', (e) => { if (e.target.matches('#over input:not([type=file]):not([type=search])')) e.target.select?.(); });
document.addEventListener('keydown', (e) => {
  if (tour.on) return;
  if (e.key === 'Escape' && layer) acts.close();
  if (e.key === 'Enter' && e.target.matches('#over input:not([type=search]),#view input')) { e.preventDefault(); e.target.blur(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) return; S.wake(); settle(); if (!layer) render(); });
addEventListener('online', () => S.wake());
addEventListener('hashchange', () => { const k = hashDemo(); if (k && k !== demo) tryHome(k); else welcomeLink(); });

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.matches('#over select[data-f]')) layer?.input?.(el);
  if (el.matches('[data-choose]')) { const { choose: k } = el.dataset; if (layer) layer.choose?.(k, el.value); else S.saveSettings({ [k]: el.value }); }
  if (el.matches('[data-lang]')) S.saveSettings({ lang: el.value });
  if (el.matches('[data-set=start]')) { const d = Math.round(num(el.value)); el.value = d >= 1 && d <= 28 ? d : 1; S.saveSettings({ start: +el.value }); }
  if (el.matches('[data-set=money]')) { el.value = el.value.trim() || moneyOf(S.settings().country); S.saveSettings({ money: el.value }); }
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
  if (!on) { site.place(false); main.removeAttribute('style'); bars.innerHTML = ''; return; }
  let m = measure(now.device, now.turned, innerHeight - 56, innerWidth - 56);
  const beside = (innerWidth - m.width) / 2 > 320;
  site.place(beside);
  if (site.on && !beside) m = measure(now.device, now.turned, innerHeight - 56 - BAR, innerWidth - 56);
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
  if (wordsOf(S.settings().country) && layer) paint();
  theme(); fit(); render();
  speaking = useLang(S.settings().lang).then((fresh) => { if (fresh) { wordsOf(S.settings().country); theme(); fit(); render(); if (layer) paint(); tour.show(); } });
});
await useLang(S.savedLang()).catch(() => {});
fit();
S.start().then(() => {
  wordsOf(S.settings().country); loadTicks(); settle(); theme(); render(); hashDemo() ? tryHome(hashDemo()) : welcomeLink();
  // the shortcuts on the app's icon
  const want = new URLSearchParams(location.search).get('go');
  if (want) { history0(); if (want === 'buy') go('buy'); else if (want === 'quick' && !S.status.look && S.items().some((it) => S.left(it.id))) quickPage(); }
});
if ('serviceWorker' in navigator && window.top === window && !window.claude && !droid) {
  // a new version takes over by itself, but never in the middle of something
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if (!layer && !tour.on && !S.status.demo) location.reload(); }, { once: true });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
