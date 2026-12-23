// Everything the app remembers.
//
// Documents: 'settings', 'item.<id>' and 'log.<yyyy-mm>' (one per calendar month, holding that month's entries).
// They always live in this browser. When the app runs as a claude.ai artifact they are also kept in the
// owner's private store there, so a phone and a computer show the same shelf.
//
// Other documents: 'about' (whose Mouna it is), 'list' (things added to the shopping list by hand), 'share' (the keys of
// this Mouna when it is shared) and 'pic.<item>' (a photo that came from someone else).
// Other people's Mounas are kept apart, under their own key, and opened one at a time.
import { Line, canon, newKeys, linkOf, readLink } from './share.js';

const KEY = 'mouna.v1', OTHERS = 'mouna.others.v1';
const listeners = new Set();
let docs = {};
let dirty = new Set();
let remote = null; // the private collection, once it has answered
let localOk = true;

let real = null; // the true shelf, set aside while the demo or someone else's Mouna is open
let others = {}; // { id: { keys, name, docs, at, news, gone } }
export const status = { ready: false, demo: false, house: '', look: false, canShare: !window.claude, cloud: false, saved: true, problem: '' };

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
let stock = {}, prices = {}, entries = {};
function index() {
  stock = {}; prices = {}; entries = {};
  const all = [];
  for (const id in docs) if (id.startsWith('log.')) for (const e of Object.values(docs[id].e || {})) if (!e.x) all.push(e);
  all.sort((a, b) => a.at - b.at);
  for (const e of all) {
    (entries[e.i] ||= []).push(e);
    if (e.t === 'use') stock[e.i] = (stock[e.i] || 0) - e.q;
    else if (e.t === 'buy' || e.t === 'count') stock[e.i] = (stock[e.i] || 0) + e.q;
    if (e.p > 0) (prices[e.i] ||= []).push({ at: e.at, p: e.p });
  }
}
export const items = () => Object.keys(docs).filter((k) => k.startsWith('item.') && !docs[k].gone).map((k) => docs[k]);
export const item = (id) => docs['item.' + id];
export const left = (id) => Math.max(0, Math.round((stock[id] || 0) * 1000) / 1000);
export const entriesOf = (id) => entries[id] || [];
export const pricesOf = (id) => prices[id] || [];
export const photoOf = (it) => (it.photo === '@' ? docs['pic.' + it.id]?.p || '' : it.photo);
export const extras = () => Object.values(docs.list?.e || {}).filter((x) => !x.x).sort((a, b) => a.at - b.at);
export const settings = () => ({ start: 1, money: 'DH', theme: 'auto', lang: 'auto', text: 'm', pics: 'm', prices: true, order: 'low', ahead: 10, budget: 0, device: 'everyday', frame: 'black', backdrop: 'green', turned: false, ...(docs.settings || {}), ...(status.house ? { start: docs.about?.start || 1, money: docs.about?.money || 'DH' } : {}) });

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
  if (status.house) { keepOther(); writeOthers(); }
  writeLocal(); changed(); push();
  if (!status.demo) lines.get(status.house)?.sync();
}
const stamp = () => ({ u: Date.now() });

export function saveItem(it) { saveItems([it]); }
export function saveItems(list) { list.forEach((it) => put('item.' + it.id, { ...it, ...stamp() })); commit(); }
/** Things on the shopping list that the arithmetic did not put there. */
export function saveExtra(x) { const e = { id: uid(), at: Date.now(), n: 1, ...x, ...stamp() }; put('list', { e: { ...(docs.list?.e || {}), [e.id]: e } }); commit(); return e; }
function about() {
  const s = { start: 1, money: 'DH', ...(docs.settings || {}) }, now = docs.about || {};
  if (docs.share && (now.start !== s.start || now.money !== s.money || now.name !== docs.share.name)) put('about', { name: docs.share.name, start: s.start, money: s.money, ...stamp() });
}
export function saveSettings(patch) {
  const mine = real?.docs || docs;
  mine.settings = { ...(mine.settings || {}), ...patch };
  (real?.dirty || dirty).add('settings');
  docs.settings = mine.settings;
  if (real) { writeLocal(); changed(); } else { about(); commit(); }
}
/** Play with a made-up house. The true shelf waits untouched, and nothing done here is saved. */
export function startDemo(sample) {
  if (status.demo) return;
  if (status.house) openMouna('');
  real = { docs, dirty };
  docs = { ...sample, ...(docs.settings ? { settings: docs.settings } : {}) };
  dirty = new Set();
  status.demo = true;
  changed();
}
export function stopDemo() {
  if (!status.demo) return;
  ({ docs, dirty } = real);
  real = null; status.demo = false;
  commit();
}

const monthOf = (at) => { const d = new Date(at); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
/** Add entries. Returns their ids so the caller can undo them. */
export function log(list) {
  const made = [];
  for (const raw of list) {
    const e = { id: uid(), at: Date.now(), ...raw };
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
export const removeEntry = (e) => unlog([['log.' + monthOf(e.at), e.id]]);

export const backup = () => JSON.stringify({ app: 'mouna', version: 1, saved: new Date().toISOString(), docs: Object.fromEntries(Object.entries(docs).filter(([k]) => k !== 'share')) }, null, 1);
export function restore(text) {
  const data = JSON.parse(text);
  if (data.app !== 'mouna' || typeof data.docs !== 'object') throw new Error('not a backup');
  const bad = Object.keys(data.docs).some((k) => !/^(settings|about|list|pic\.[\w-]+|item\.[\w-]+|log\.\d{4}-\d\d)$/.test(k));
  if (bad) throw new Error('not a backup');
  for (const id in docs) if (!(id in data.docs) && id !== 'share') clear(id);
  for (const id in data.docs) put(id, data.docs[id]);
  commit();
}
function clear(id) {
  if (id.startsWith('item.')) put(id, { ...docs[id], gone: 1, ...stamp() });
  else if (id === 'list') put(id, { e: {} });
  else if (id.startsWith('log.')) put(id, { m: docs[id].m, e: {} , wiped: Date.now() });
}
export function eraseAll() { stopShare(); for (const id in docs) clear(id); commit(); }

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
  Object.keys(d).filter((k) => k.startsWith('log.')).sort().slice(-MONTHS_SENT).forEach((k) => { out[k] = { m: d[k].m, e: d[k].e || {} }; });
  return out;
}
const id0 = /^[\w-]+$/, okNum = (n) => n === undefined || Number.isFinite(n);
const goodEntry = (id, x) => id0.test(id) && x?.id === id && id0.test(x.i) && ['use', 'buy', 'count', 'price'].includes(x.t) && Number.isFinite(x.at) && okNum(x.q) && okNum(x.p);
const goodItem = (id, x) => id0.test(id) && x?.id === id && typeof x.name === 'string' && x.need > 0 && x.pack > 0 && x.step > 0 && [x.need, x.pack, x.step].every(Number.isFinite) && okNum(x.keeps) && okNum(x.auto);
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
  } else if (/^log\.\d{4}-\d\d$/.test(part)) {
    const e = { ...(d[part]?.e || {}) };
    for (const [id, x] of Object.entries(body.e || {})) if (goodEntry(id, x) && (!e[id] || (x.x && !e[id].x))) e[id] = x;
    set(part, { m: part.slice(4), e });
  } else if (/^pic\.[\w-]+$/.test(part) && /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(body.p || '')) {
    if (!d['item.' + part.slice(4)]?.photo?.startsWith('data:')) set(part, { p: body.p });
  }
  return hit;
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
      hit.forEach((k) => (real ? real.dirty : dirty).add(k));
      writeLocal();
      if (!real) { changed(); push(); }
    },
    state: tellAll,
  }));
}
function dialOther(id) {
  const o = others[id];
  if (!status.canShare || lines.has(id) || o.gone) return;
  lines.set(id, new Line(o.keys, {
    parts: () => partsOf(docsOf(id)),
    receive(part, body) {
      if (body?.gone) { if (part === 'house') { o.gone = 1; o.docs = {}; if (status.house === id) docs = view(id); lines.get(id)?.close(); lines.delete(id); writeOthers(); changed(); } return; }
      const d = docsOf(id);
      if (!join(d, part, body).length) return;
      o.at = Date.now(); o.name = d.about?.name || o.name;
      if (status.house === id) { keepOther(); writeOthers(); changed(); } else { o.news = 1; writeOthers(); tellAll(); }
    },
    state: tellAll,
  }));
}
const docsOf = (id) => (status.house === id ? docs : others[id].docs);
let telling;
function tellAll() { clearTimeout(telling); telling = setTimeout(() => listeners.forEach((fn) => fn('share')), 60); }
const view = (id) => ({ ...others[id].docs, settings: real.docs.settings });
function keepOther() { const { settings: _, ...rest } = docs; others[status.house].docs = rest; }

export const mounas = () => Object.entries(others).map(([id, o]) => ({ id, name: o.name || 'Mouna', write: !!o.keys.sk, at: o.at, news: o.news, gone: o.gone, open: status.house === id }));
export const myShare = () => mineDocs().share;
export const shareLink = (write) => linkOf(mineDocs().share, write);
export function startShare(name) {
  if (real || !status.canShare) return;
  put('share', { ...(docs.share || newKeys()), name });
  about(); commit(); dialMine();
}
export function stopShare() {
  if (!docs.share || real) return;
  const line = lines.get('');
  lines.delete('');
  line?.wipe();
  delete docs.share; delete docs.about;
  dirty.delete('share'); dirty.delete('about');
  if (remote) { remote.doc('share').delete?.()?.catch?.(() => {}); }
  commit();
}
/** Open mine ('') or someone else's Mouna. */
export function openMouna(id) {
  if (status.demo) stopDemo();
  if (id === status.house || (id && !others[id])) return;
  if (status.house) keepOther(); else real = { docs, dirty };
  status.house = id;
  if (id) { docs = view(id); dirty = new Set(); others[id].news = 0; } else { ({ docs, dirty } = real); real = null; }
  status.look = !!id && !others[id].keys.sk;
  writeOthers();
  try { localStorage.setItem('mouna.open', id); } catch { /* opens mine next time */ }
  changed(); if (!id) push();
}
export function addMouna(link) {
  const keys = readLink(link);
  if (!keys) return null;
  const old = others[keys.pk];
  if (!old || old.gone || (keys.sk && !old.keys.sk)) {
    lines.get(keys.pk)?.close(); lines.delete(keys.pk);
    others[keys.pk] = { name: '', docs: {}, at: 0, news: 0, ...(old || {}), keys, gone: 0 };
    writeOthers(); dialOther(keys.pk);
  }
  return keys.pk;
}
export function dropMouna(id) {
  if (status.house === id) openMouna('');
  lines.get(id)?.close(); lines.delete(id);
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
      const id = dirty.values().next().value;
      const body = docs[id];
      await remote.doc(id).set(JSON.parse(JSON.stringify(body)));
      if (docs[id] === body) dirty.delete(id);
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
function merge(snap) {
  if (!real) { mergeInto(snap); return; }
  const played = { docs, dirty };
  ({ docs, dirty } = real);
  real = null;
  mergeInto(snap);
  real = { docs, dirty };
  ({ docs, dirty } = played);
}
function mergeInto(snap) {
  const seen = new Set();
  for (const d of snap.docs) {
    seen.add(d.id);
    const theirs = d.data();
    if (!dirty.has(d.id)) docs[d.id] = theirs;
    else if (d.id.startsWith('log.') && !docs[d.id]?.wiped) {
      // both sides added entries: keep every one, and keep deletions
      const e = { ...theirs.e };
      for (const [k, v] of Object.entries(docs[d.id].e || {})) if (!e[k]?.x) e[k] = v;
      docs[d.id] = { ...docs[d.id], e };
    }
  }
  // anything this device has that the online copy never got
  for (const id in docs) if (!seen.has(id)) dirty.add(id);
  writeLocal();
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
      merge(snap);
      remote = mine; status.cloud = true; status.problem = '';
      changed(); push(); resolve();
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
  if (last && others[last] && !status.house) openMouna(last);
}
