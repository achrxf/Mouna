// The arithmetic: months, pace, what to buy, what it cost.
import { settings, left, entriesOf, pricesOf, items } from './store.js';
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

/** How much goes in a day: the plan at first, then more and more what really happens. */
export function pace(it, now = Date.now()) {
  const p = month(0, new Date(now));
  const plan = it.need / p.days;
  const since = Math.max(p.from, it.made || 0);
  const days = Math.max(0, (now - since) / DAY);
  const trust = Math.min(1, days / 15);
  return trust < 0.2 ? plan : plan * (1 - trust) + (used(it.id, p) / days) * trust;
}

/** Packs to buy now to reach the end of the month, and packs for the next month. */
export function toBuy(it, now = Date.now()) {
  const p = month(0, new Date(now));
  const rest = Math.max(0, (p.to - now) / DAY);
  const need = pace(it, now) * rest;
  const have = left(it.id);
  const packs = (q) => Math.max(0, Math.ceil(q / it.pack - 0.02));
  const soon = have < need ? packs(need - have) : 0;
  const after = Math.max(0, have + soon * it.pack - need);
  return { now: soon, next: packs(it.need - after), low: soon > 0 };
}

/** Prices are per pack; for things sold loose, per kilo, litre or piece. */
const BIG = { g: 'kg', gr: 'kg', ml: 'L' };
export const soldBy = (u) => BIG[String(u).toLowerCase()] || u;
export const per = (it) => (it.word ? it.pack : soldBy(it.unit) === it.unit ? 1 : 1000);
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
  return entriesOf(it.id).reduce((s, e) => (e.t === t && inside(e, p) ? s + (e.q / per(it)) * ((t === 'buy' && e.p) || priceAt(it.id, e.at) || 0) : s), 0);
}
export const total = (p, t) => items().reduce((s, it) => s + cost(it, p, t), 0);
export const priceNow = (id) => pricesOf(id).at(-1)?.p;
/** What `n` packs should cost at the last price. Nothing when there is no price. */
export const guess = (it, n) => { const p = priceNow(it.id); return p ? (n * it.pack / per(it)) * p : 0; };
export const touched = (id, p) => entriesOf(id).some((e) => inside(e, p));
export const inMonth = (id, p) => entriesOf(id).filter((e) => inside(e, p));
