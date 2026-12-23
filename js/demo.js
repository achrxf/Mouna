// A made-up house: three months and a bit of buying and using, always ending today.
import { BY_ID } from './catalog.js';
import { month } from './plan.js';

const DAY = 864e5;
// product, price of one pack (or of one unit when sold loose), change of price each month, how much of the plan is really used
const HOUSE = [
  ['tomato', 5, [0, 1, 1], 1.1], ['potato', 4, [0, 0, 1], 0.9], ['onion', 6, [1, 0, -1], 0.8], ['mint', 2, [0, 0, 0], 1], ['orange', 5, [0, -1, 0], 0.9], ['banana', 13, [0, 1, 0], 1],
  ['milk', 7, [0, 0.5, 0], 1], ['eggs', 39, [0, 3, -2], 1], ['chicken', 62, [2, 0, 4], 0.9], ['bread', 1.5, [0, 0, 0], 1],
  ['flour', 58, [0, 0, 2], 0.8], ['couscous', 14, [0, -1, 0], 0.7], ['sugar', 12, [0, 0, 0], 1], ['olive', 80, [0, 5, 5], 1], ['tea', 24, [0, 0, 1], 0.9], ['coffee', 32, [0, 2, 0], 1.1],
  ['gas', 40, [0, 0, 0], 1], ['dish', 16, [0, 0, 1], 0.9], ['deterg', 75, [0, -5, 0], 0.8], ['rolls', 34, [0, 0, 2], 0.9], ['toothpaste', 18, [0, 0, 0], 1],
];
export function demoHouse(now = Date.now()) {
  const docs = {}, first = month(3).from;
  let n = 0;
  const add = (i, t, q, at, p) => {
    const d = new Date(at), m = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), id = 'demo' + (n += 1);
    (docs['log.' + m] ||= { m, e: {} }).e[id] = { id, i, t, q, at, ...(p ? { p } : {}) };
  };
  HOUSE.forEach(([pic, price, steps, share], k) => {
    const c = BY_ID[pic], id = 'demo-' + pic;
    docs['item.' + id] = { id, pic, name: c.name, unit: c.unit, need: c.need, pack: c.pack, step: c.step, word: c.word, made: first + k };
    let left = 0, cost = price;
    for (let back = 3; back >= 0; back -= 1) {
      const p = month(back), last = Math.min(p.to, now), want = c.need * share;
      if (back < 3) cost += steps[2 - back];
      const packs = Math.max(0, Math.ceil((want - left) / c.pack));
      if (packs) { add(id, 'buy', packs * c.pack, Math.min(p.from + (9 + (k % 5)) * 36e5, now - 1000), cost); left += packs * c.pack; }
      const times = Math.max(1, Math.min(9, Math.round(want / c.step))), each = Math.max(c.step, Math.round(want / times / c.step) * c.step);
      for (let u = 0; u < times; u += 1) {
        const at = p.from + ((u + 0.4 + ((k * 7 + u * 3) % 5) / 10) / times) * (p.to - p.from);
        const q = Math.round(Math.min(each, left) * 1000) / 1000;
        if (at < last && q > 0) { add(id, 'use', q, at); left = Math.round((left - q) * 1000) / 1000; }
      }
    }
  });
  const own = { id: 'demo-harissa', name: 'Harissa', unit: 'g', need: 200, pack: 200, step: 25, word: '', made: first + 90, shape: 'can', colour: 'C4473A' };
  docs['item.' + own.id] = own;
  add(own.id, 'buy', 200, Math.max(month().from + 36e5, now - 9 * DAY), 0.06); add(own.id, 'use', 75, now - 3600e3);
  return docs;
}
