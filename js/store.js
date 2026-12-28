// Everything the app remembers.
//
// Documents: 'settings', 'item.<id>' and 'log.<yyyy-mm>' (one per calendar month, holding that month's entries).
// They always live in this browser. When the app runs as a claude.ai artifact they are also kept in the
// owner's private store there, so a phone and a computer show the same shelf.
//
// Other documents: 'about' (the profile: its name, picture, country, month and money), 'list' (things added to the shopping list by hand), 'share' (the keys of
// this Mouna when it is shared) and 'pic.<item>' (a photo that came from someone else).
// Other profiles are kept apart, under their own key, and opened one at a time: more homes of the same person (mine),
// and the ones of other people that came with a link.
import { factor, soldBy } from './units.js';
import { guessCountry, measureOf, placeOf } from './places.js';
import { EDITION } from './edition.js';
import { Line, canon, newKeys, linkOf, readLink } from './share.js';

const KEY = 'mouna.v1', OTHERS = 'mouna.others.v1';
const listeners = new Set();
let docs = {};
let dirty = new Set();
let remote = null; // the private collection, once it has answered
let localOk = true;

let real = null; // the true shelf, set aside while the demo or someone else's Mouna is open
let others = {}; // { id: { keys, name, docs, at, news, gone, mine, shared } }
let play = null; // the other profiles of the made-up house: { home, others }
export const status = { ready: false, demo: false, house: '', look: false, canShare: EDITION.share && !window.claude, cloud: false, saved: true, problem: '' };

function readLocal() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    docs = saved.docs || {};
    dirty = new Set(saved.dirty || []);
    others = JSON.parse(localStorage.getItem(OTHERS) || '{}');
  } catch { localOk = false; }
}
function writeLocal() {
  try {
    localStorage.setItem(KEY, JSON.stringify(real ? { docs: real.docs, dirty: [...real.dirty] } : { docs, dirty: [...dirty] }));
    localOk = true;
  } catch { localOk = false; }
}
function writeOthers() {
  try { localStorage.setItem(OTHERS, JSON.stringify(others)); } catch { localOk = false; }
}
function changed() { index(); listeners.forEach((fn) => fn()); }
export const onChange = (fn) => listeners.add(fn);

/* ---------- reading ---------- */
/** An entry as if it had been logged in the unit the item has now. */
function inPresentUnit(e) {
  const it = docs['item.' + e.i], from = e.n || it?.was;
  if (!it?.was || from === it.unit) return e;
  const f = factor(from, it.unit);
  if (!f) return e;
  const loose = !it.word && factor(soldBy(from), soldBy(it.unit));
  return { ...e, ...(e.q === undefined ? {} : { q: e.q * f }), ...(e.p && loose ? { p: Math.round((e.p / loose) * 100) / 100 } : {}) };
}
const DAY = 864e5;
let stock = {}, prices = {}, entries = {}, turns = {};
function index() {
  stock = {}; prices = {}; entries = {}; turns = {};
  auto = settings().auto ? settings().autoFrom || 0 : null;
  const all = [];
  for (const id in docs) if (id.startsWith('log.')) for (const e of Object.values(docs[id].e || {})) if (!e.x) all.push(e);
  all.sort((a, b) => a.at - b.at);
  for (const raw of all) {
    const e = inPresentUnit(raw);
    (entries[e.i] ||= []).push(e);
    if (e.t === 'use') stock[e.i] = (stock[e.i] || 0) - e.q;
    else if (e.t === 'buy' || e.t === 'count') stock[e.i] = (stock[e.i] || 0) + e.q;
    if (e.p > 0) (prices[e.i] ||= []).push({ at: e.at, p: e.p });
  }
}
export const items = () => Object.keys(docs).filter((k) => k.startsWith('item.') && !docs[k].gone).map((k) => docs[k]);
/** Also what was taken off the shelf: the past months keep it. */
export const everything = () => Object.keys(docs).filter((k) => k.startsWith('item.')).map((k) => docs[k]);
export const item = (id) => docs['item.' + id];
/** What was written down: everything that came in, less everything that went. */
export const counted = (id) => ((stock[id] || 0) < 0.005 ? 0 : Math.round(stock[id] * 1000) / 1000); // less than what a number shows is nothing
let auto = null; // since when Mouna lowers amounts by itself. Nothing until someone turned that on
/** How much goes in a day, when Mouna is asked to follow it. */
export const running = (id) => (auto === null || item(id)?.still ? 0 : rhythm(id));
/** What is at home. For those who want it, what Mouna knows well goes down by itself from the last thing written, a step at a time. */
export function left(id) {
  const have = counted(id), it = item(id), r = have && it ? running(id) : 0;
  if (!r) return have;
  const from = Math.max(entries[id].findLast((e) => e.q !== undefined)?.at || 0, it.goes || 0, auto), now = have - (r * Math.max(0, Date.now() - from)) / DAY;
  return now <= 0.005 ? 0 : Math.min(have, Math.round(Math.ceil(now / it.step - 1e-6) * it.step * 1000) / 1000);
}
/** Is that amount a guess? */
export const guessed = (id) => counted(id) - left(id) > 0.004;
/** How much of it goes in a day, or 0 while that is not clear. A round is from a purchase until it was finished, or nearly.
 *  Two rounds are needed, and the last three count: the one in the middle. What Mouna guessed by itself teaches it nothing. */
export function rhythm(id) {
  if (id in turns) return turns[id];
  const rounds = [], since = item(id)?.since || 0;
  let have = 0, top = 0, used = 0, from = 0, end = null, own = '';
  const round = () => { const days = end ? (end.at - from) / DAY : 0; if (days >= 0.5 && end.sure && end.used > 0) rounds.push(end.used / days); };
  for (const e of entries[id] || []) {
    if (!e.q) continue;
    if (e.t === 'use') {
      have = Math.max(0, have - e.q); used += e.q;
      if (e.id.startsWith('g-')) own = e.b;
      if (from && have <= top * 0.3 + 1e-6) end = { at: e.at, used, sure: !e.id.startsWith('g-') };
    } else if (e.t === 'count' && from && own && e.b === own) { // the guess was too low, and someone put it right
      have += e.q; used -= e.q;
      end = have <= top * 0.3 + 1e-6 ? { at: e.at, used, sure: true } : null;
    } else {
      if (!from || end) { round(); from = e.at >= since ? e.at : 0; used = 0; top = 0; end = null; }
      have += e.q; top = Math.max(top, have);
    }
  }
  if (have < 0.005) round();
  const some = rounds.slice(-3).sort((a, b) => a - b), n = some.length;
  return (turns[id] = n < 2 || some[n - 1] > some[0] * 3 ? 0 : n === 3 ? some[1] : (some[0] + some[1]) / 2);
}
export const entriesOf = (id) => entries[id] || [];
export const pricesOf = (id) => prices[id] || [];
export const photoOf = (it) => (it.photo === '@' ? docs['pic.' + it.id]?.p || '' : it.photo);
export const extras = () => Object.values(docs.list?.e || {}).filter((x) => !x.x).sort((a, b) => a.at - b.at);
const here = guessCountry();
const HOUSE = ['start', 'money', 'budget']; // these belong to a profile, the rest to this phone
const PHONE = ['theme', 'lang', 'text', 'pics', 'device', 'frame', 'backdrop', 'turned']; // the look of this phone stays even when it was changed in the demo
const FIRST = { start: 1, money: '', budget: 0, country: here, measure: measureOf(here), places: placeOf(here) ? [placeOf(here)] : [], theme: 'auto', lang: 'auto', text: 'm', pics: 'm', prices: true, auto: false, order: 'low', who: '', device: 'everyday', frame: 'black', backdrop: 'green', turned: false };
/** The country is only used once someone chose it. */
const chosen = () => !!docs.settings?.chosen || !!status.house;
export const settings = () => ({ ...FIRST, ...(docs.settings || {}), ...(chosen() ? {} : { country: '', places: [] }), ...(status.house ? { start: docs.about?.start || 1, money: docs.about?.money || FIRST.money, budget: docs.about?.budget || 0 } : {}), ...(EDITION.prices ? {} : { prices: false }) });
/** The open profile. */
export const me = () => ({ face: 'avocado', ...(docs.about || {}), name: docs.about?.name || docs.share?.name || others[status.house]?.name || '', ...(chosen() ? {} : { country: '' }) });

/** The chosen language, before anything else has loaded. */
export function savedLang() { try { return JSON.parse(localStorage.getItem(KEY)).docs.settings.lang; } catch { return 'auto'; } }

/* ---------- writing ---------- */
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
function put(id, body) {
  if (status.look) return;
  docs[id] = body;
  dirty.add(id);
}
function commit() {
  if (status.house && !status.demo) { keepOther(); writeOthers(); }
  writeLocal(); changed(); push();
  if (!status.demo) lines.get(status.house)?.sync();
}
const stamp = () => ({ u: Date.now() });

export function saveItem(it) { saveItems([it]); }
export function saveItems(list) { list.forEach((it) => put('item.' + it.id, { ...it, ...stamp() })); commit(); }
/** Things on the shopping list that the arithmetic did not put there. */
export function saveExtra(x) { const e = { id: uid(), at: Date.now(), n: 1, ...x, ...stamp() }; put('list', { e: { ...(docs.list?.e || {}), [e.id]: e } }); commit(); return e; }
/** The part of the settings that other people need travels with the profile. */
function about() {
  if (real) return;
  const want = settings(), now = docs.about || {}, name = now.name || docs.share?.name || '';
  if (!name && !docs.share) return;
  if (name !== now.name || HOUSE.some((k) => (now[k] || 0) !== (want[k] || 0))) put('about', { ...now, name, start: want.start, money: want.money, budget: want.budget, ...stamp() });
}
export function saveProfile(patch) {
  if (status.house) { put('about', { ...(docs.about || {}), ...patch, ...stamp() }); if (!status.demo) others[status.house].name = docs.about.name; commit(); return; }
  put('about', { ...(docs.about || {}), ...patch, ...stamp() });
  commit();
}
export function saveSettings(patch) {
  const all = { ...patch }, house = {};
  if ('who' in all && !status.demo) signSeats(all.who);
  if (status.house) for (const k of HOUSE) if (k in all) { house[k] = all[k]; delete all[k]; }
  if (Object.keys(house).length && !status.look) { put('about', { ...(docs.about || {}), ...house, ...stamp() }); commit(); }
  if (!Object.keys(all).length) return;
  if (status.demo && !Object.keys(all).some((k) => PHONE.includes(k))) { play.home.settings = docs.settings = { ...docs.settings, ...all }; changed(); return; }
  const mine = real?.docs || docs;
  mine.settings = { ...(mine.settings || {}), ...all };
  (real?.dirty || dirty).add('settings');
  docs.settings = real ? { ...docs.settings, ...all } : mine.settings;
  if (real) { writeLocal(); changed(); } else { about(); commit(); }
}
/** Play with a made-up house. The true shelf waits untouched, and nothing done here is saved. */
export function startDemo(sample, friends = {}) {
  if (status.demo) return;
  if (status.house) openMouna('');
  real = { docs, dirty };
  docs = { ...sample, settings: { ...(docs.settings || {}), ...(sample.settings || {}), span: 'month' } };
  dirty = new Set();
  play = { home: docs, others: friends };
  status.demo = true;
  changed();
}
/** The made-up house as it is now, to come back to it. */
export function heldDemo() { openMouna(''); return { docs: play.home, friends: play.others }; }
export function stopDemo() {
  if (!status.demo) return;
  ({ docs, dirty } = real);
  real = null; play = null; status.demo = false; status.house = ''; status.look = false;
  commit();
}

const monthOf = (at) => { const d = new Date(at); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
/** Add entries. Returns their ids so the caller can undo them. */
export function log(list) {
  // what went by itself until now is written down first, together with what someone says now
  const settled = new Set(), all = list.flatMap((x) => { const gone = settled.has(x.i) || x.at || x.t === 'price' || !guessed(x.i) ? 0 : counted(x.i) - left(x.i); settled.add(x.i); return gone ? [{ id: 'g-' + uid(), i: x.i, t: 'use', q: Math.round(gone * 1000) / 1000 }, x] : [x]; });
  const made = [], group = all.length > 1 && !list[0].b ? uid() : '';
  for (const raw of all) {
    const { n: _, ...rest } = raw, it = docs['item.' + raw.i];
    const e = { id: uid(), at: Date.now(), ...(group ? { b: group } : {}), ...(settings().who && (docs.share || status.house) ? { w: settings().who } : {}), ...rest, ...(it?.was ? { n: it.unit } : {}) };
    const key = 'log.' + monthOf(e.at);
    put(key, { m: monthOf(e.at), e: { ...(docs[key]?.e || {}), [e.id]: e } });
    made.push([key, e.id]);
  }
  commit();
  return made;
}
/** Is there already an entry with this name, even a deleted one? */
export const holds = (at, id) => !!docs['log.' + monthOf(at)]?.e?.[id];
export function unlog(made) {
  for (const [key, id] of made) {
    const e = docs[key]?.e?.[id];
    if (e) put(key, { ...docs[key], e: { ...docs[key].e, [id]: { ...e, x: 1 } } });
  }
  commit();
}
/** Take entries back, with what went by itself just before them. Returns the way to bring them again. */
export function takeBack(list) {
  const groups = new Set(list.map((e) => e.b + '|' + e.i)), mine = new Set(list.map((e) => e.id)), docsOfE = Object.keys(docs).filter((k) => k.startsWith('log.'));
  const gone = docsOfE.flatMap((k) => Object.values(docs[k].e || {}).filter((e) => !e.x && (mine.has(e.id) || (e.b && e.id.startsWith('g-') && groups.has(e.b + '|' + e.i)))).map((e) => [k, e]));
  unlog(gone.map(([k, e]) => [k, e.id]));
  return () => { for (const [k, e] of gone) { const id = (e.id.startsWith('g-') ? 'g-' : '') + uid(); put(k, { ...docs[k], e: { ...docs[k].e, [id]: { ...e, id } } }); } commit(); };
}
/** Write down what went by itself, before that changes. */
export function settle(id) { if (guessed(id)) log([{ i: id, t: 'use', q: 0 }]); }
/** Let Mouna lower the amounts by itself, from now on, or stop it. What it lowered until now stays as it is. */
export function setAuto(on) {
  const list = on ? [] : items().filter((it) => guessed(it.id));
  if (list.length) log(list.map((it) => ({ i: it.id, t: 'use', q: 0 })));
  saveSettings({ auto: on, autoFrom: Date.now(), autoAsked: 1 });
}
/** Put right what one purchase cost, for one pack or one kilo as they are sold now. Nothing takes the price away. */
export function repay(e, p) {
  const key = 'log.' + monthOf(e.at), raw = docs[key]?.e?.[e.id], it = item(e.i);
  if (!raw) return;
  const from = raw.n || it?.was, f = it && !it.word && from && from !== it.unit ? factor(soldBy(from), soldBy(it.unit)) : 0, { p: _, ...rest } = raw;
  put(key, { ...docs[key], e: { ...docs[key].e, [e.id]: { ...rest, ...(p > 0 ? { p: f ? p * f : p } : {}) } } });
  commit();
}
/** What was paid, for one pack or one kilo, on purchases already written down. */
export function pay(made, paid) {
  for (const [key, id] of made) { const e = docs[key]?.e?.[id]; if (e?.t === 'buy' && paid[e.i] > 0) put(key, { ...docs[key], e: { ...docs[key].e, [id]: { ...e, p: paid[e.i] } } }); }
  commit();
}

const kept = (d) => Object.fromEntries(Object.entries(d).filter(([k]) => k !== 'share' && k !== 'settings' && k !== 'seats'));
/** Everything of mine: this phone's settings and all my homes. The keys of a share stay out of it. */
export function backup() {
  const d = mineDocs();
  return JSON.stringify({ app: 'mouna', version: 2, saved: new Date().toISOString(), docs: { ...kept(d), ...(d.settings ? { settings: d.settings } : {}) }, homes: Object.entries(others).filter(([, o]) => o.mine).map(([id, o]) => ({ id, docs: kept(docsOf(id)) })) }, null, 1);
}
const fine = (d) => d && typeof d === 'object' && Object.entries(d).every(([k, v]) => /^(settings|about|list|pic\.[\w-]+|item\.[\w-]+|log\.\d{4}-\d\d)$/.test(k) && v && typeof v === 'object' && (!k.startsWith('item.') || goodItem(k.slice(5), v)) && (!k.startsWith('log.') || Object.entries(v.e || {}).every(([id, e]) => goodEntry(id, e))));
export function restore(text) {
  const data = JSON.parse(text);
  if (data.app !== 'mouna' || !fine(data.docs) || (data.homes || []).some((h) => !fine(h?.docs))) throw new Error('not a backup');
  if (status.demo) stopDemo();
  openMouna('');
  for (const id in docs) if (!(id in data.docs) && id !== 'share' && id !== 'settings') clear(id);
  for (const id in data.docs) put(id, data.docs[id]);
  for (const h of data.homes || []) {
    if (others[h.id]?.mine) { others[h.id].docs = h.docs; others[h.id].name = h.docs.about?.name || ''; } else { const keys = newKeys(); others[keys.pk] = { keys, name: h.docs.about?.name || '', docs: h.docs, at: Date.now(), news: 0, mine: 1 }; }
  }
  writeOthers(); about(); commit();
}
function clear(id) {
  if (id.startsWith('item.')) put(id, { ...docs[id], gone: 1, ...stamp() });
  else if (id === 'list') put(id, { e: {} });
  else if (id === 'about') put(id, stamp());
  else if (id.startsWith('log.')) put(id, { m: docs[id].m, e: {} , wiped: Date.now() });
}
export function eraseAll() { openMouna(''); stopShare(); Object.keys(others).forEach(dropMouna); for (const id in docs) clear(id); commit(); }
/** As on the first day, but for the language and the phone drawn around it. */
export function startAgain() {
  if (status.demo) stopDemo();
  eraseAll();
  const { lang, device, frame, backdrop, turned } = docs.settings || {};
  put('settings', JSON.parse(JSON.stringify({ lang, device, frame, backdrop, turned })));
  commit();
}

/* ---------- sharing ---------- */
// The parts that travel. Settings such as colours stay on each phone.
const MONTHS_SENT = 6;
function partsOf(d) {
  const house = { a: d.about || {}, i: {}, l: d.list?.e || {} }, out = { house };
  for (const k in d) {
    if (k.startsWith('item.')) {
      const it = d[k], own = it.photo?.startsWith('data:');
      house.i[it.id] = own ? { ...it, photo: '@' } : it;
      if (own && !it.gone) out['pic.' + it.id] = { p: it.photo };
    } else if (k.startsWith('pic.') && !out[k]) out[k] = d[k];
  }
  if (d.seats) out.seats = d.seats;
  Object.keys(d).filter((k) => k.startsWith('log.')).sort().slice(-MONTHS_SENT).forEach((k) => { out[k] = { m: d[k].m, e: d[k].e || {} }; });
  return out;
}
const id0 = /^[\w-]+$/, okNum = (n) => n === undefined || Number.isFinite(n), okText = (x) => x === undefined || typeof x === 'string';
const goodEntry = (id, x) => id0.test(id) && x?.id === id && id0.test(x.i) && ['use', 'buy', 'count', 'price'].includes(x.t) && Number.isFinite(x.at) && okNum(x.q) && okNum(x.p) && okText(x.w) && okText(x.b) && okText(x.n);
const goodItem = (id, x) => id0.test(id) && x?.id === id && typeof x.name === 'string' && x.need > 0 && x.pack > 0 && x.step > 0 && [x.need, x.pack, x.step].every(Number.isFinite) && okText(x.unit) && okText(x.word) && okText(x.was) && okText(x.pic) && okText(x.photo) && okNum(x.keeps) && okNum(x.auto) && (x.min === undefined || x.min >= 0);
const goodSeat = (id, x) => id0.test(id) && x?.id === id && Number.isFinite(x.at) && okText(x.w);
const goodExtra = (id, x) => id0.test(id) && x?.id === id && Number.isFinite(x.n) && (!x.i || id0.test(x.i));
const newer = (a, b) => (!a ? b : !b ? a : (a.u || 0) !== (b.u || 0) ? ((a.u || 0) > (b.u || 0) ? a : b) : canon(a) >= canon(b) ? a : b);
/** Join one part that came in with what is here. The order they arrive in does not matter. Returns the changed documents. */
export function join(d, part, body) {
  const hit = [];
  const set = (k, v) => { if (canon(d[k]) !== canon(v)) { d[k] = v; hit.push(k); } };
  if (part === 'house' && body && typeof body === 'object') {
    if (body.a?.u) set('about', newer(d.about, body.a));
    for (const [id, it] of Object.entries(body.i || {})) {
      if (!goodItem(id, it)) continue;
      const k = 'item.' + id, mine = d[k], flat = mine?.photo?.startsWith('data:') ? { ...mine, photo: '@' } : mine;
      const win = newer(flat, it);
      if (win !== flat) set(k, win.photo === '@' && mine?.photo?.startsWith('data:') ? { ...win, photo: mine.photo } : win);
    }
    const l = { ...(d.list?.e || {}) };
    for (const [id, x] of Object.entries(body.l || {})) if (goodExtra(id, x)) l[id] = newer(l[id], x);
    if (Object.keys(l).length) set('list', { e: l });
  } else if (part === 'seats') {
    const e = { ...(d.seats?.e || {}) };
    for (const [id, x] of Object.entries(body.e || {})) if (goodSeat(id, x)) e[id] = newer(e[id], x);
    if (Object.keys(e).length) set('seats', { e });
  } else if (/^log\.\d{4}-\d\d$/.test(part)) {
    const e = { ...(d[part]?.e || {}) };
    for (const [id, x] of Object.entries(body.e || {})) if (goodEntry(id, x) && (!e[id] || (x.x && !e[id].x))) e[id] = x;
    set(part, { m: part.slice(4), e });
  } else if (/^pic\.[\w-]+$/.test(part) && /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(body.p || '')) {
    if (!d['item.' + part.slice(4)]?.photo?.startsWith('data:')) set(part, { p: body.p });
  }
  return hit;
}

/* ---------- who may change a home ---------- */
// The owner always may. Of the others, the first ones to take a seat: each phone with the writing link asks for one,
// and the seats travel with the home. x: 1 left by itself, 2 sent back to looking by the owner.
const PHONE_KEY = 'mouna.phone';
let phone = '';
const thisPhone = () => { if (!phone) { try { phone = localStorage.getItem(PHONE_KEY) || ''; } catch { /* a new name each time */ } if (!phone) { phone = uid(); try { localStorage.setItem(PHONE_KEY, phone); } catch { /* as above */ } } } return phone; };
const seated = (d) => Object.values(d?.seats?.e || {}).filter((s) => !s.x).sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1)).slice(0, EDITION.editors - 1);
const mayWrite = (id) => { const o = others[id]; return !!o?.keys.sk && (!!o.mine || seated(docsOf(id)).some((s) => s.id === thisPhone())); };
/** The people who keep the open profile with its owner. */
export const seats = () => seated(docs);
export const seatsFull = () => seated(docs).length >= EDITION.editors - 1;
export function freeSeat(id) { const s = docs.seats?.e?.[id]; if (s) { put('seats', { e: { ...docs.seats.e, [id]: { ...s, x: 2, ...stamp() } } }); commit(); } }
function takeSeat(id, line) {
  const o = others[id];
  if (!o || o.mine || o.gone || !o.keys.sk || !line.ready || !line.found) return;
  const d = docsOf(id), all = d.seats?.e || {}, mine = all[thisPhone()];
  if ((mine && mine.x !== 1) || seated(d).length >= EDITION.editors - 1) return;
  const at = Math.max(Date.now(), ...Object.values(all).map((s) => s.at + 1)), w = settings().who;
  d.seats = { e: { ...all, [phone]: { id: phone, at, ...(w ? { w } : {}), ...stamp() } } };
  if (status.house === id) keepOther();
  writeOthers(); seatChange(id); line.sync();
}
function seatChange(id) { if (status.house !== id || status.demo) return; const look = !mayWrite(id); if (look !== status.look) { status.look = look; changed(); } }
/** The name on this phone, shown to the people it keeps homes with. */
function signSeats(w) {
  for (const id in others) {
    const d = docsOf(id), s = d.seats?.e?.[thisPhone()];
    if (!s || s.x || (s.w || '') === w) continue;
    d.seats = { e: { ...d.seats.e, [phone]: { ...s, w, ...stamp() } } };
    if (status.house === id) keepOther();
    writeOthers(); lines.get(id)?.sync();
  }
}

const lines = new Map(); // '' is mine
export const lineOf = (id) => lines.get(id);
const mineDocs = () => (real ? real.docs : docs);
function dialMine() {
  const keys = mineDocs().share;
  if (!status.canShare || !keys || lines.has('')) return;
  lines.set('', new Line(keys, {
    parts: () => partsOf(mineDocs()),
    receive(part, body) {
      if (body?.gone) return;
      const hit = join(mineDocs(), part, body);
      if (!hit.length) return;
      const d = mineDocs();
      // someone who keeps it with me changed the month, the money or the budget
      if (hit.includes('about')) { d.settings = { ...(d.settings || {}), ...Object.fromEntries(HOUSE.filter((k) => d.about[k] !== undefined).map((k) => [k, d.about[k]])) }; hit.push('settings'); }
      hit.forEach((k) => (real ? real.dirty : dirty).add(k));
      writeLocal();
      if (!real) { changed(); push(); }
    },
    state: tellAll,
  }));
}
function dialOther(id) {
  const o = others[id];
  if (!status.canShare || lines.has(id) || o.gone || (o.mine && !o.shared)) return;
  lines.set(id, new Line(o.keys, {
    parts: () => (o.mine || mayWrite(id) ? partsOf(docsOf(id)) : {}),
    receive(part, body) {
      if (body?.gone) { if (part === 'house') { o.gone = 1; o.docs = {}; if (status.house === id) docs = view(id); lines.get(id)?.close(); lines.delete(id); writeOthers(); changed(); } return; }
      const d = docsOf(id);
      const hit = join(d, part, body);
      if (!hit.length) return;
      if (hit.length === 1 && hit[0] === 'seats') { if (status.house === id) keepOther(); writeOthers(); seatChange(id); tellAll(); return; }
      o.at = Date.now(); o.name = d.about?.name || o.name;
      if (status.house === id) { keepOther(); writeOthers(); changed(); } else { o.news = 1; writeOthers(); tellAll(); }
    },
    state: (line) => { takeSeat(id, line); tellAll(); },
  }));
}
const docsOf = (id) => (status.house === id && !status.demo ? docs : others[id].docs);
let telling;
function tellAll() { clearTimeout(telling); telling = setTimeout(() => listeners.forEach((fn) => fn('share')), 60); }
const view = (id) => ({ ...others[id].docs, settings: real.docs.settings });
function keepOther() { const { settings: _, ...rest } = docs; others[status.house].docs = rest; }

const row = (id, o) => ({ id, name: o.name || 'Mouna', face: (status.house === id ? docs : o.docs).about?.face || 'avocado', write: play ? !!o.write : mayWrite(id), full: !play && !o.mine && !!o.keys?.sk && !mayWrite(id) && seated(status.house === id ? docs : o.docs).length > 0, mine: !!o.mine, shared: !!o.shared, at: o.at, news: o.news, gone: o.gone, open: status.house === id });
/** The other profiles: more homes of mine, and the ones I follow. */
export const mounas = () => (play ? Object.entries(play.others) : Object.entries(others).filter(([, o]) => EDITION.share || o.mine)).map(([id, o]) => row(id, o));
/** The first profile, whichever one is open. */
export function first() {
  const d = play ? play.home : mineDocs(), a = (status.house ? d : docs).about || {};
  return { id: '', name: a.name || '', face: a.face || 'avocado', write: true, mine: true, shared: !!d.share, open: !status.house };
}
/** Look into another profile for a moment without opening it. */
export function peek(id, look) {
  if (id === status.house) return look();
  const was = [docs, status.house], d = id ? (play ? play.others[id].docs : others[id].docs) : play ? play.home : real?.docs;
  if (!d) return undefined;
  docs = d; status.house = id; index();
  try { return look(); } finally { [docs, status.house] = was; index(); }
}
const openOne = () => others[status.house];
/** How the open profile is shared: nothing when it is not, or when it is somebody else's. */
export const myShare = () => (status.demo ? null : status.house ? (openOne().mine && openOne().shared ? { name: me().name } : null) : docs.share);
/** Whose link can be passed on from here, and with which rights. */
export const canInvite = () => (status.demo ? null : myShare() ? 'write' : status.house && !openOne().mine ? 'look' : null);
export const shareLink = (write) => { const k = status.house ? openOne().keys : docs.share; return linkOf(k, write && k.sk); };
export function startShare() {
  if (status.demo || !status.canShare) return;
  if (status.house) { if (openOne().mine) { openOne().shared = 1; writeOthers(); dialOther(status.house); } changed(); return; }
  put('share', { ...(docs.share || newKeys()), name: me().name });
  about(); commit(); dialMine();
}
export function stopShare() {
  if (status.demo) return;
  if (status.house) {
    const id = status.house, o = others[id];
    if (!o.mine || !o.shared) return;
    lines.get(id)?.wipe(); lines.delete(id);
    // the old link is spent: this home goes on under a new key
    openMouna('');
    const keys = newKeys();
    others[keys.pk] = { ...others[id], keys, shared: 0 };
    delete others[keys.pk].docs.seats;
    delete others[id]; writeOthers();
    openMouna(keys.pk);
    return;
  }
  if (!docs.share) return;
  const line = lines.get('');
  lines.delete('');
  line?.wipe();
  delete docs.share; dirty.delete('share');
  if (docs.seats) put('seats', { e: {} });
  if (remote) { remote.doc('share').delete?.()?.catch?.(() => {}); }
  commit();
}
/** One more home of mine. */
export function addHome(about0) {
  const keys = newKeys();
  others[keys.pk] = { keys, name: about0.name, docs: { about: { ...about0, ...stamp() } }, at: Date.now(), news: 0, mine: 1, shared: 0 };
  writeOthers();
  return keys.pk;
}
/** Open my first profile ('') or another one. */
export function openMouna(id) {
  if (status.demo) {
    if (id && !play.others[id]) return;
    if (!status.house) play.home = docs; else play.others[status.house].docs = docs;
    docs = id ? { ...play.others[id].docs, settings: play.home.settings } : play.home;
    status.house = id; status.look = !!id && !play.others[id].write;
    changed(); return;
  }
  if (id === status.house || (id && !others[id])) return;
  if (status.house) keepOther(); else real = { docs, dirty };
  status.house = id;
  if (id) { docs = view(id); dirty = new Set(); others[id].news = 0; } else { ({ docs, dirty } = real); real = null; }
  status.look = !!id && !mayWrite(id);
  writeOthers();
  try { localStorage.setItem('mouna.open', id); } catch { /* opens mine next time */ }
  changed(); if (!id) push();
}
export function addMouna(link) {
  const keys = readLink(link);
  if (!keys) return null;
  if (keys.pk === mineDocs().share?.pk) return '';
  const old = others[keys.pk];
  if (old?.mine) return keys.pk;
  if (!old || old.gone || (keys.sk && !old.keys.sk)) {
    lines.get(keys.pk)?.close(); lines.delete(keys.pk);
    others[keys.pk] = { name: '', docs: {}, at: 0, news: 0, ...(old || {}), keys, gone: 0 };
    writeOthers(); dialOther(keys.pk);
  }
  return keys.pk;
}
export function dropMouna(id) {
  if (status.demo || !others[id]) return;
  if (status.house === id) openMouna('');
  const line = lines.get(id), d = others[id].docs, seat = d.seats?.e?.[thisPhone()]; lines.delete(id);
  // leave the seat to someone else
  if (line && !others[id].mine && seat && !seat.x) line.put('seats', { e: { ...d.seats.e, [phone]: { ...seat, x: 1, ...stamp() } } }).finally(() => line.close());
  else if (others[id].mine && others[id].shared) line?.wipe(); else line?.close();
  delete others[id]; writeOthers(); changed();
}
export const wake = () => lines.forEach((l) => l.wake());

/* ---------- keeping the private copy in step ---------- */
let pushing = false;
async function push() {
  if (!remote || pushing || real) return;
  pushing = true;
  try {
    while (!real && dirty.size) {
      // a few at a time, so that a whole new shelf is safe in a moment
      await Promise.all([...dirty].slice(0, 5).map(async (id) => {
        const body = docs[id];
        await remote.doc(id).set(JSON.parse(JSON.stringify(body)));
        if (docs[id] === body && !real) dirty.delete(id);
      }));
      writeLocal();
    }
    status.problem = '';
  } catch (err) {
    status.problem = err?.code === 'quota_exceeded' ? 'full' : 'notSynced';
    setTimeout(push, 20000);
  }
  pushing = false;
  status.saved = !dirty.size;
}
/** Bring in what the online copy says. Tells whether anything is different now: mostly it only repeats what was just saved. */
function merge(snap) {
  if (!real) return mergeInto(snap);
  const played = { docs, dirty };
  ({ docs, dirty } = real);
  real = null;
  mergeInto(snap);
  real = { docs, dirty };
  ({ docs, dirty } = played);
  return false; // the demo that is open stays as it is
}
function mergeInto(snap) {
  const seen = new Set();
  let hit = false;
  for (const d of snap.docs) {
    seen.add(d.id);
    const theirs = d.data();
    if (!dirty.has(d.id)) { if (canon(docs[d.id]) !== canon(theirs)) { docs[d.id] = theirs; hit = true; } }
    else if (d.id.startsWith('log.') && !docs[d.id]?.wiped) {
      // both sides added entries: keep every one, and keep deletions
      const e = { ...theirs.e };
      for (const [k, v] of Object.entries(docs[d.id].e || {})) if (!e[k]?.x) e[k] = v;
      if (canon(docs[d.id].e || {}) !== canon(e)) { docs[d.id] = { ...docs[d.id], e }; hit = true; }
    }
  }
  // anything this device has that the online copy never got
  for (const id in docs) if (!seen.has(id)) dirty.add(id);
  if (hit) writeLocal();
  return hit;
}
async function connect() {
  const claude = window.claude;
  if (!claude?.use) return;
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
  const id = await user?.id();
  if (!db || !id) return;
  const mine = db.collection('data/users/' + id);
  await new Promise((resolve) => {
    const slow = setTimeout(() => { status.problem = 'slow'; resolve(); }, 10000);
    mine.onSnapshot((snap) => {
      if (snap.metadata.fromCache) return;
      clearTimeout(slow);
      const news = merge(snap) || !status.cloud || !!status.problem;
      remote = mine; status.cloud = true; status.problem = '';
      if (news) changed();
      push(); resolve();
    }, () => { clearTimeout(slow); remote = null; status.cloud = false; status.problem = 'offline'; resolve(); });
  });
}

/** Save a photo and return the address to show it from. */
export async function savePhoto(blob, dataUrl) {
  if (window.claude?.use && !real) {
    const assets = await claude.use('assets');
    if (!assets) throw new Error('photoNo');
    return '/_blob/' + (await assets.upload(blob)).id;
  }
  return dataUrl;
}

export async function start() {
  readLocal();
  index();
  const known = items().length > 0;
  if (known) { status.ready = true; changed(); }
  try { await connect(); } catch { /* this device's copy still works */ }
  if (!status.cloud && !localOk) status.problem = 'noSave';
  about();
  status.ready = true;
  changed();
  dialMine();
  Object.keys(others).forEach(dialOther);
  let last = ''; try { last = localStorage.getItem('mouna.open') || ''; } catch { /* mine */ }
  if (last && others[last] && (EDITION.share || others[last].mine) && !status.house) openMouna(last);
}
