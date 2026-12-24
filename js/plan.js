// The arithmetic: months, pace, what to buy, what it cost.
import { settings, left, entriesOf, pricesOf, items, everything } from './store.js';
import { soldBy, inOne } from './units.js';
import { monthName } from './i18n.js';
import { EDITION } from './edition.js';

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

/** How much goes in a day, from what was really used in the last month. Nothing until there is a week to go by. */
export function pace(it, now = Date.now()) {
  const all = entriesOf(it.id), from = Math.max(all[0]?.at || now, now - 30 * DAY), days = (now - from) / DAY, uses = all.filter((e) => e.t === 'use' && e.at >= from);
  return days < 7 || uses.length < 2 ? 0 : uses.reduce((a, e) => a + e.q, 0) / days;
}

/** What this home keeps when it is well stocked. Nobody is asked: it is how much there was, the last three times, before it went down again. */
export function full(it) {
  const some = entriesOf(it.id).filter((e) => e.q).slice(-150), up = (e) => (e.t === 'use' ? -e.q : e.t === 'price' ? 0 : e.q);
  let have = left(it.id) - some.reduce((a, e) => a + up(e), 0), rising = true;
  const tops = [];
  for (const e of some) { const d = up(e); if (d < 0 && rising && have > 0) tops.push(have); if (d) rising = d > 0; have += d; }
  if (rising && have > 0) tops.push(have);
  return Math.max(it.pack, ...tops.slice(-3)); // the most of three: a small correction is not a refill
}
const inSteps = (n, step) => Math.round(Math.floor(n / step + 1e-6) * step * 1000) / 1000;
/** Some products are planned by the month (the usual), others only wait for their minimum. */
export const byMonth = (it) => it.monthly !== false;
/** What there is when the shelf is as it should be. */
export const target = (it) => (byMonth(it) ? it.need : full(it));
/** The minimum when nobody chose one: a quarter, about a week, or one step when that is less. */
export const quarter = (amount, step) => Math.max(inSteps(amount / 4, step), step <= amount / 3 + 1e-6 ? step : 0);
export const lowest = (it) => (it.min >= 0 ? it.min : quarter(target(it), it.step));
/** Whether this month's shopping was done for it: something was bought, or there was enough at some moment. */
function stocked(it, now) {
  const { from } = month(0, new Date(now)), some = entriesOf(it.id).filter((e) => e.at >= from && e.q);
  if (some.some((e) => e.t === 'buy')) return true;
  let have = left(it.id);
  for (let k = some.length; k >= 0; k -= 1) { if (have >= it.need * 0.95) return true; if (k) have += some[k - 1].t === 'use' ? some[k - 1].q : -some[k - 1].q; }
  return false;
}
/** Packs to buy, and why: 'low' when it is at its minimum, 'due' when the month began and there is not a month of it. */
export function toBuy(it, now = Date.now()) {
  const have = left(it.id), min = lowest(it), short = Math.round((Math.max(target(it), min + it.step) - have) / it.pack - 0.01);
  if (have <= min) return { n: Math.max(1, short, Math.floor((min - have) / it.pack + 1e-6) + 1), low: true, due: false };
  const due = byMonth(it) && short > 0 && !stocked(it, now);
  return { n: due ? short : 0, low: false, due };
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
  if (!EDITION.keeps || !(it.keeps > 0) || !left(it.id)) return null;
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
