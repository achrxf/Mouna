// Weights and volumes. An item is kept in one unit; what was logged in another one is converted when it is read.
const G = { kg: 1000, g: 1, lb: 453.592, oz: 28.3495 }, M = { L: 1000, ml: 1, gal: 3785.41, floz: 29.5735 };
export const WEIGHT = ['kg', 'g', 'lb', 'oz'], VOLUME = ['L', 'ml', 'gal', 'floz'];
export const COUNT = ['pcs', 'bottles', 'packs', 'bags', 'boxes', 'cans', 'jars', 'rolls', 'tubes', 'bars', 'bunches', 'heads'];
/** How many `to` there are in one `from`. Nothing when they do not compare. */
export const factor = (from, to) => (from === to ? 1 : G[from] && G[to] ? G[from] / G[to] : M[from] && M[to] ? M[from] / M[to] : 0);

/** What a price is for when something is sold loose. */
const BIG = { g: 'kg', gr: 'kg', ml: 'L', oz: 'lb', floz: 'gal' };
export const soldBy = (u) => BIG[u] || BIG[String(u).toLowerCase()] || u;
export const inOne = (u) => ({ g: 1000, gr: 1000, ml: 1000, oz: 16, floz: 128 }[String(u).toLowerCase()] || 1);

/** A number a person would choose. */
export function nice(n) {
  const to = n >= 20 ? 1 : n >= 10 ? 0.5 : n >= 1 ? 0.5 : n >= 0.1 ? 0.05 : 0.01;
  return Math.max(0.01, Math.round(Math.round(n / to) * to * 1000) / 1000);
}
// shops do not sell 1.1 pounds: a 500 g pack becomes a 16 oz one
const SHOP = { 'kg>lb': 2, 'lb>kg': 0.5, 'g>oz': 0.032, 'oz>g': 31.25, 'L>gal': 0.25, 'gal>L': 4, 'L>floz': 32, 'floz>L': 1 / 32, 'ml>floz': 0.032, 'floz>ml': 31.25 };
const OTHER = { metric: { lb: 'kg', oz: 'g', gal: 'L', floz: 'L' }, us: { kg: 'lb', g: 'oz', L: 'floz', ml: 'floz' } };
/** The same item in another unit. What was logged before is read in the unit it had then. */
export function inUnit(it, to) {
  const f = SHOP[`${it.unit}>${to}`] || factor(it.unit, to);
  if (!f || it.unit === to) return { ...it, unit: to };
  return { ...it, unit: to, need: nice(it.need * f), pack: nice(it.pack * f), step: nice(it.step * f), ...(it.min > 0 ? { min: nice(it.min * f) } : {}), was: it.was || it.unit };
}
/** An item, or a product from the catalogue, in kilos and litres or in pounds and gallons. */
export function inMeasure(it, measure) {
  let to = OTHER[measure]?.[it.unit];
  if (!to) return it;
  if (to === 'floz' && it.unit === 'L' && it.need >= 4) to = 'gal';
  return inUnit(it, to);
}
