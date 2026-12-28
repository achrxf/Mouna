// The arithmetic: months, pace, what to buy, what it cost.
import { settings, left, counted, rhythm, entriesOf, pricesOf, items, everything } from './store.js';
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

/** What this home keeps when it is well stocked. Nobody is asked: it is the most there was, the last three times it was filled. */
export function full(it) {
  const some = entriesOf(it.id).filter((e) => e.q).slice(-150), up = (e) => (e.t === 'use' ? -e.q : e.t === 'price' ? 0 : e.q);
  let have = counted(it.id) - some.reduce((a, e) => a + up(e), 0), rising = true;
  const tops = [];
  for (const e of some) { const d = up(e); if (d < 0 && rising && have > 0) tops.push(have); if (d) rising = d > 0; have += d; }
  if (rising && have > 0) tops.push(have);
  return Math.max(it.pack, ...tops.slice(-3));
}
const inSteps = (n, step) => Math.round(Math.floor(n / step + 1e-6) * step * 1000) / 1000;
/** The minimum when nobody chose one: a quarter of a full shelf, or one step when that is less. */
export const quarter = (full, step) => Math.max(inSteps(full / 4, step), step <= full / 3 + 1e-6 ? step : 0);
export const lowest = (it) => (it.min >= 0 ? it.min : quarter(full(it), it.step));
/** Packs to buy. Nothing until it is at its minimum, then enough to be full again. */
export function toBuy(it) {
  const have = left(it.id), min = lowest(it);
  if (have > min) return { n: 0, low: false };
  return { n: Math.max(1, Math.round((Math.max(full(it), min + it.step) - have) / it.pack - 0.01), Math.floor((min - have) / it.pack + 1e-6) + 1), low: true };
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
export function daysLeft(it, now = Date.now()) { const p = rhythm(it.id) || pace(it, now); return p > 0 ? left(it.id) / p : Infinity; }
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
    if (!inside(e, p) || e.id.startsWith('g-') || (e.t !== 'price' && !e.q)) continue; // what went by itself is no one's doing
    const auto = e.id.startsWith('a-'), key = auto ? 'a' + new Date(e.at).toDateString() : e.b || e.id;
    if (!groups.has(key)) groups.set(key, { key, at: e.at, auto, t: e.t, s: e.s || 1, list: [] });
    const g = groups.get(key); g.list.push({ it, e }); if (e.t !== 'price') g.t = e.t;
  }
  return [...groups.values()].sort((a, b) => b.at - a.at);
}

/** What was bought this month: the total, week by week, and each product. Only what someone wrote is in it. */
export function spending(p = month(0)) {
  const weeks = [], list = [];
  for (let from = p.from; from < p.to; from += 7 * DAY) weeks.push({ from, to: Math.min(from + 7 * DAY, p.to), worth: 0 });
  // what was bought before anyone kept prices is not missing one
  const first = Math.min(...everything().flatMap((it) => entriesOf(it.id).filter((e) => e.p > 0 && e.t === 'buy').map((e) => e.at)));
  let sum = 0, none = 0;
  for (const it of everything()) {
    let worth = 0, n = 0;
    for (const e of entriesOf(it.id)) {
      if (e.t !== 'buy' || !inside(e, p)) continue;
      if (!e.p) { if (e.at > first) none += 1; continue; }
      const c = (e.q / per(it)) * e.p;
      worth += c; n += 1; weeks[Math.min(weeks.length - 1, Math.floor((e.at - p.from) / (7 * DAY)))].worth += c;
    }
    if (n) list.push({ it, n, worth: cents(worth) });
    sum += worth;
  }
  return { sum: cents(sum), weeks, none, list: list.sort((a, b) => b.worth - a.worth) };
}
/** The months with a price in them, up to now, oldest first. No more than fit side by side. */
export function spent(most = 6) {
  const all = Array.from({ length: most }, (_, back) => { const p = month(back); return { back, p, worth: spending(p).sum }; });
  return all.slice(0, all.findLastIndex((m) => m.worth) + 1).reverse();
}
/** Each time something was bought with a price, newest first. */
export const paidFor = (it) => entriesOf(it.id).filter((e) => e.p > 0 && e.t === 'buy').reverse();
/** What is worth a question before shopping, the most likely to be wrong first. `on` is what is on the list already. */
export function askable(on, now = Date.now()) {
  return items().filter((it) => !on.has(it.id) && left(it.id) > 0).map((it) => {
    const seen = Math.max(it.seen || 0, entriesOf(it.id).findLast((e) => e.q && !/^[ag]-/.test(e.id))?.at || 0), r = it.still ? 0 : rhythm(it.id), days = (now - seen) / DAY, lasts = r ? left(it.id) / r : Infinity;
    return { it, days, lasts, ask: r ? (lasts <= 4 && days >= 1) || days >= 21 : days >= 3 };
  }).filter((x) => x.ask).sort((a, b) => (b.lasts <= 4) - (a.lasts <= 4) || (a.lasts <= 4 && a.lasts - b.lasts) || b.days - a.days).slice(0, 8).map((x) => x.it);
}
