// The arithmetic: months, pace, what to buy, what it cost.
import { settings, left, entriesOf, pricesOf, items, everything } from './store.js';
import { soldBy, inOne } from './units.js';
import { monthName } from './i18n.js';

const DAY = 864e5;

/** The household month, `back` months ago. It can start on payday instead of the 1st. */
export function month(back = 0, now = new Date()) {
  const s = settings().start;
  let y = now.getFullYear(), m = now.getMonth() - (now.getDate() < s ? 1 : 0) - back;
  const from = new Date(y, m, s), to = new Date(y, m + 1, s);
  const named = s > 15 ? to : from;
  return { from: +from, to: +to, days: Math.round((to - from) / DAY), name: monthName(named), year: named.getFullYear() };
}

const inside = (e, p) => e.at >= p.from && e.at < p.to;
export const used = (id, p) => entriesOf(id).reduce((s, e) => s + (e.t === 'use' && inside(e, p) ? e.q : 0), 0);

/** The last time anyone said what was used. Between two logs we do not know, so those days do not count as "nothing used". */
function lastTold() {
  const n = items();
  let at = 0;
  for (const it of n) { const e = entriesOf(it.id).findLast((x) => x.t === 'use'); if (e && e.at > at) at = e.at; }
  return at;
}
/** How much goes in a day: the plan at first, then more and more what really happens. */
export function pace(it, now = Date.now()) {
  const p = month(0, new Date(now));
  const plan = it.need / p.days;
  const since = Math.max(p.from, it.made || 0), until = Math.min(now, lastTold());
  const days = Math.max(0, (until - since) / DAY);
  const trust = Math.min(1, days / 15);
  return trust < 0.2 ? plan : plan * (1 - trust) + (used(it.id, p) / days) * trust;
}

/** What is kept at home: a month of it, or only what stays good. */
const far = (it) => (it.keeps > 0 ? Math.min(30, Math.max(7, it.keeps)) : 30);
/** At this much it goes on the list. Nobody has to set it: it is a quarter of what is usually there, in steps people use. */
export const lowest = (it) => (it.min >= 0 ? it.min : Math.round(Math.floor((it.need * far(it)) / 30 / 4 / it.step + 1e-6) * it.step * 1000) / 1000);
/** Packs to buy: enough to be full again, and always past the minimum. */
export function toBuy(it, now = Date.now()) {
  const have = left(it.id), min = lowest(it);
  if (have > min) return { n: 0, low: false };
  const full = Math.max(pace(it, now) * far(it), min + it.step);
  return { n: Math.max(1, Math.ceil((full - have) / it.pack - 0.1), Math.floor((min - have) / it.pack + 1e-6) + 1), low: true };
}

/** Prices are per pack; for things sold loose, per kilo, pound, litre, gallon or piece. */
export { soldBy };
export const per = (it) => (it.word ? it.pack : inOne(it.unit));
export function priceAt(id, at) {
  const list = pricesOf(id);
  let found = list[0]?.p;
  for (const x of list) if (x.at <= at) found = x.p;
  return found;
}
/** Last price up to a moment, and the one before it. */
export function compare(id, at) {
  const list = pricesOf(id).filter((x) => x.at <= at);
  return { now: list.at(-1)?.p, was: list.at(-2)?.p };
}
/** How much went ('use') or came in ('buy') in a month, and what it was worth. */
export const moved = (id, p, t) => entriesOf(id).reduce((s, e) => s + (e.t === t && inside(e, p) ? e.q : 0), 0);
export function cost(it, p, t = 'use') {
  return cents(entriesOf(it.id).reduce((s, e) => (e.t === t && inside(e, p) ? s + (e.q / per(it)) * ((t === 'buy' && e.p) || priceAt(it.id, e.at) || 0) : s), 0));
}
const cents = (n) => Math.round(n * 100) / 100;
export const total = (p, t) => everything().reduce((s, it) => s + cost(it, p, t), 0);
export const priceNow = (id) => pricesOf(id).at(-1)?.p;
/** What `n` packs should cost at the last price. Nothing when there is no price. */
export const guess = (it, n) => { const p = priceNow(it.id); return p ? cents((n * it.pack / per(it)) * p) : 0; };
export const touched = (id, p) => entriesOf(id).some((e) => inside(e, p));
export const inMonth = (id, p) => entriesOf(id).filter((e) => inside(e, p));

/** How many days what is left should last, at the usual pace. */
export function daysLeft(it, now = Date.now()) { const p = pace(it, now); return p > 0 ? left(it.id) / p : Infinity; }
/** Days until something that does not keep should be used. Nothing unless someone said how long it keeps. */
export function useWithin(it, now = Date.now()) {
  if (!(it.keeps > 0) || !left(it.id)) return null;
  const came = entriesOf(it.id).filter((e) => e.t === 'buy' || (e.t === 'count' && e.q > 0)).at(-1);
  return came ? Math.ceil((came.at + it.keeps * DAY - now) / DAY) : null;
}

/** The last months that have anything in them, oldest first: [{ back, name, worth }]. */
export function months(t, most = 12) {
  const out = [];
  let far = 0;
  for (let back = 0; back < most; back += 1) {
    const p = month(back), any = everything().some((it) => moved(it.id, p, t) > 0);
    if (any) far = back;
    out.push({ back, p, worth: settings().prices ? total(p, t) : 0, share: everything().reduce((s, it) => s + moved(it.id, p, t) / it.need, 0) });
  }
  return out.slice(0, far + 1).reverse();
}

/** Everything done in a month, newest first. What was logged together stays together, what went by itself is one line a day. */
export function history(p) {
  const groups = new Map();
  for (const it of everything()) for (const e of entriesOf(it.id)) {
    if (!inside(e, p)) continue;
    const auto = e.id.startsWith('a-'), key = auto ? 'a' + new Date(e.at).toDateString() : e.b || e.id;
    if (!groups.has(key)) groups.set(key, { key, at: e.at, auto, t: e.t, s: e.s || 1, list: [] });
    const g = groups.get(key); g.list.push({ it, e }); if (e.t !== 'price') g.t = e.t;
  }
  return [...groups.values()].sort((a, b) => b.at - a.at);
}
