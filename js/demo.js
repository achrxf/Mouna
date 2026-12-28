// A made-up house: a whole year of buying and using, always ending today. And two friends to follow.
import { EDITION } from './edition.js';
import { BY_ID } from './catalog.js';
import { inMeasure } from './units.js';
import { atHome } from './local.js';
import { measureOf, moneyOf, placeOf } from './places.js';

const DAY = 864e5;
// product, usual price of one pack (or of one kilo, litre or piece when sold loose), how much of the plan is really used, how it is logged: d(ay), w(eek), m(onth), a(uto)
const HOUSE = `tomato 2.4 1.1 d|potato 1.2 .9 d|onion 1.5 .8 d|carrot 1.3 .9 d|cucumber 1.9 .8 d|pepper 3.2 .9 d|lettuce 1.3 1 d|broccoli 1.8 .8 d|garlic .6 1 w|avocado 5.5 .7 d
apple 2.3 1 d|orange 2.1 .9 d|banana 1.8 1.1 d|lemon 2.6 .8 w|strawberry 6.5 .5 d
milk 1.2 1 d|eggs 2.9 1.1 d|butter 2.7 .9 w|cheese 3.6 1 d|yogurt 2.2 1 d|chicken 8.9 .9 d|fish 14 .7 d|slicedbread 2.1 1.2 d|juice 2.4 .8 d
flour 1.1 .7 w|rice 2.3 .8 w|pasta 1.2 1 w|lentils 2.2 .6 w|sugarjar 1.3 .8 w|salt .7 .9 m|tableoil 3.4 .8 w|olive 9.5 .9 w|tea 3.1 1 d|coffee 4.9 1.1 d|honey 6.2 .5 w|cereal 3.3 1 d|chocolate 1.6 1.2 d|water .6 .9 d
dish 2.4 .9 w|deterg 7.9 .8 m|sponge .8 1 m|trashbags 2.5 1 m|papertowel 1.4 1 w|rolls 4.2 .9 m|shampoo 3.9 .9 m|soap 1.1 .8 m|toothpaste 2.3 1 m`.split(/[|\n]/).map((l) => { const [pic, price, share, how] = l.split(' '); return [pic, +price, +share, how]; });
const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const r3 = (n) => Math.round(n * 1000) / 1000;

function build(list, months, now, measure, about, seed, home = null) {
  const docs = { about: { ...about, u: 1 } }, d0 = new Date(now), any = dice(seed);
  let n = 0;
  const add = (e) => { const d = new Date(e.at), m = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), id = e.id || 'demo' + (n += 1); (docs['log.' + m] ||= { m, e: {} }).e[id] = { ...e, id }; };
  const start = new Date(d0.getFullYear(), d0.getMonth() - months, 1);
  list.forEach(([pic, price0, share, how], k) => {
    const c = inMeasure(home ? atHome(BY_ID[pic], home.country, home.people) : BY_ID[pic], measure), id = 'demo-' + pic, rate = (c.need * share) / 30;
    // the price in this measure: a pound costs less than a kilo
    let price = price0 * (measure === 'us' && !c.word ? (c.unit === 'lb' ? 0.45 : 1) : 1), have = 0;
    docs['item.' + id] = { id, pic, name: c.name, unit: c.unit, need: c.need, pack: c.pack, step: c.step, word: c.word, made: +start + k, ...(how === 'a' ? { auto: +start } : {}), ...(c.keeps ? { keeps: c.keeps } : { strawberry: { keeps: 4 }, fish: { keeps: 2 }, lettuce: { keeps: 6 } }[pic] || {}) };
    const every = { d: Math.max(1, Math.round(c.step / rate)), w: 7, m: 30, a: 1 }[how];
    for (let day = new Date(start), i = 0; +day <= now; day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1), i += 1) {
      const shop = +day + (17.5 + (k % 3) * 0.02) * 36e5, eve = +day + (20 + any() * 1.5) * 36e5, ahead = (now - +day) / DAY;
      if (day.getDate() === 1 && i) price = Math.round(price * (1 + (any() < 0.3 ? (any() < 0.75 ? 0.05 : -0.04) : 0)) * 100) / 100;
      // the big shop on the 2nd, a small one every Saturday; nothing is bought in the last days, so the list has something on it
      const big = day.getDate() === 2, small = day.getDay() === 6 && have < rate * 7;
      if (shop < now && (i === 0 || big || small) && !(ahead < 6 && k % 3 === 0) && ahead >= (home?.dry || 0)) {
        const want = rate * (big || i === 0 ? (c.shelf === 'Vegetables' || c.shelf === 'Fruit' || c.shelf === 'Fresh' ? 9 : 34) : 8) - have, packs = Math.ceil(want / c.pack - 0.05);
        if (packs > 0) { add({ i: id, t: 'buy', q: r3(packs * c.pack), at: shop, p: price, b: 'shop' + +day }); have = r3(have + packs * c.pack); }
      }
      if (eve > now || !have) continue;
      const due = how === 'a' ? true : i % every === (how === 'd' ? k % every : every - 1);
      if (!due || (how === 'd' && any() < 0.12)) continue;
      const q = r3(Math.min(have, how === 'a' ? c.need / 30 : Math.max(c.step, Math.round((rate * every) / c.step) * c.step)));
      const stamp = `${day.getFullYear()}${String(day.getMonth() + 1).padStart(2, '0')}${String(day.getDate()).padStart(2, '0')}`;
      add({ ...(how === 'a' ? { id: `a-${id}-${stamp}` } : { b: how + +day }), i: id, t: 'use', q, at: how === 'a' ? +day + 20 * 36e5 : eve });
      have = r3(have - q);
    }
  });
  return { docs, add };
}
export function demoHouse(name, now0, now = Date.now()) {
  const { docs, add } = build(HOUSE, 11, now, now0.measure, { name, face: 'croissant', start: 1 }, 7);
  const own = { id: 'demo-granola', name: 'Granola', unit: 'g', need: 400, pack: 400, step: 50, word: '', made: now - 40 * DAY, shape: 'jar', colour: 'C4473A' };
  docs['item.' + own.id] = own;
  add({ i: own.id, t: 'buy', q: 400, at: now - 9 * DAY, p: 11 }); add({ i: own.id, t: 'use', q: 150, at: now - 2 * 36e5 });
  docs.settings = { prices: false, auto: false, autoAsked: 1 };
  docs.list = { e: { demoextra: { id: 'demoextra', i: 'demo-chocolate', n: 2, at: now - DAY, u: 1 } } };
  return docs;
}
/** Two people to follow in the demo: one to look at, one kept together. */
export function demoFriends(now0, now = Date.now()) {
  if (!EDITION.share) return {};
  const some = (all) => HOUSE.filter(([p]) => all.includes(p));
  return {
    'demo-emma': { name: 'Emma', write: 0, at: now - 11 * 6e4, news: 1, docs: build(some(['tomato', 'milk', 'eggs', 'banana', 'cheese', 'coffee', 'pasta', 'rolls', 'soap', 'chocolate']), 2, now, now0.measure, { name: 'Emma', face: 'strawberry', start: 1 }, 21).docs },
    'demo-noah': { name: 'Noah', write: 1, at: now - 3 * 36e5, news: 0, docs: build(some(['potato', 'apple', 'yogurt', 'chicken', 'rice', 'olive', 'tea', 'slicedbread', 'dish', 'shampoo']), 2, now, now0.measure, { name: 'Noah', face: 'pineapple', start: 1 }, 33).docs },
  };
}

/* ---------- the homes to try on the website ---------- */
const ALL = HOUSE.map(([p]) => p).join(' ');
export const DEMOS = {
  new: null,
  me: { country: 'DE', people: 1, every: 'week', months: 3, face: 'coffee', items: 'tomato potato onion banana apple milk eggs cheese yogurt ryebread bratwurst pasta coffee chocolate water rolls dish toothpaste' },
  two: { country: 'GB', people: 2, every: 'day', months: 11, face: 'croissant', items: ALL + ' teabags crumpets bacon bakedbeans', own: 'biscuits honeyjar' },
  five: { country: 'US', people: 5, every: 'day', months: 3, face: 'pineapple', items: ALL + ' corn sweetpotato grapes watermelon kefta bagels peanutbutter macncheese maplesyrup salsa ketchup chips cookies soda icecream tuna spaghetti tomatopaste diapers wipes softener conditioner deodorant facecream batteries catfood foil bleach' },
  india: { country: 'IN', people: 4, every: 'day', months: 3, face: 'lemon', items: 'tomato potato onion eggplant chili garlic coriander banana mango lemon milk yogurt paneer eggs chicken atta rice toordal lentils chickpeas ghee mustardoil garammasala cardamom turmeric cumin mangopickle tea sugarjar salt soap deterg toothpaste matches' },
  low: { country: 'FR', people: 4, every: 'day', months: 2, face: 'strawberry', dry: 13, items: ALL + ' baguette camembert' },
  photos: { country: 'FR', people: 2, every: 'week', months: 3, face: 'lemon', items: 'pasta tomato lemon milk eggs olive banana water dish rolls soap', own: 'biscuits coffeebag honeyjar lemonade' },
  look: { friend: 'demo-emma' },
};
if (!EDITION.share) delete DEMOS.look;
const HOW = { Vegetables: 'd', Fruit: 'd', Fresh: 'd', Pantry: 'w', Home: 'm' };
// products someone took a photo of, cut out by the app itself: name, unit, most, step, what is left, where the picture begins and ends
const OWN = {
  biscuits: ['Biscotti Nonna Pia', 'g', 350, 50, 250, [7, 93]], coffeebag: ['Café Atlas', 'g', 250, 25, 150, [7, 93]], honeyjar: ['Miel du Vallon', 'g', 500, 50, 300, [7, 93]], lemonade: ['Limonata Solara', 'bottles', 3, 1, 1, [7, 93]],
};
const known = Object.fromEntries(HOUSE.map((x) => [x[0], x]));
/** One of them, with its people to follow. */
export function makeDemo(id, name, now0, now = Date.now()) {
  const d = DEMOS[id];
  if (!d) return { docs: { settings: { prices: true, money: '', auto: false, autoAsked: 0 } }, friends: {} };
  if (d.friend) return { docs: demoHouse(name, now0, now), friends: demoFriends(now0, now), open: d.friend };
  const { country, people, every, face } = d, measure = measureOf(country);
  const list = d.items.split(' ').map((p) => { const [, price, share, how] = known[p] || [p, 2, 0.9, HOW[BY_ID[p].shelf] || 'w']; return [p, price, share, every === 'week' && how === 'd' ? 'w' : how]; });
  const { docs } = build(list, d.months, now, measure, { name, face, country, start: 1, money: moneyOf(country) }, 11, d);
  (d.own || '').split(' ').filter(Boolean).forEach((k, i) => {
    const [title, unit, pack, step, left, cut] = OWN[k], id2 = 'demo-' + k, at = now - (20 - i) * DAY, m = (a) => { const x = new Date(a); return 'log.' + x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'); };
    const log = (t, q, when) => { const key = m(when), id = `${id2}-${t}`; (docs[key] ||= { m: key.slice(4), e: {} }).e[id] = { id, i: id2, t, q, at: when, ...(t === 'buy' ? { p: 4 } : {}) }; };
    docs['item.' + id2] = { id: id2, name: title, unit, need: pack, pack: unit === 'bottles' ? 1 : pack, step, word: '', made: i + 1, photo: `img/demo/${k}.webp`, cut };
    log('buy', pack, at); log('use', pack - left, now - (i + 1) * 5 * 36e5);
  });
  docs.settings = { chosen: 1, prices: true, auto: /^(two|five|india)$/.test(id), autoFrom: 0, autoAsked: id === 'me' ? 0 : 1, country, people, every, measure, money: moneyOf(country), places: [placeOf(country)] };
  return { docs, friends: id === 'two' ? demoFriends({ measure }, now) : {} };
}
