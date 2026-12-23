// The tutorial. It walks through the real screens in a made-up house and points at one thing at a time.
// A step: [text in lang/, screen to show, what to point at, when it applies, is it new].
const CHAPTERS = [
  ['ch1', 'home', [['home1', 'home', '#view .shelf>button'], ['home2', 'home', '#view .shelf small.low'], ['home3', 'home', '.home-search']]],
  ['ch2', 'check', [['quick1', 'home', '.float .main', '', 1], ['quick2', 'quick', '.page .tap', '', 1], ['quick3', 'quick', '.again', '', 1], ['use1', 'use', '.count'], ['use2', 'use', '.day', '', 1], ['use3', 'use', '.pair [data-a=flip]'], ['use4', 'home', '#view .shelf>button', '', 1]]],
  ['ch3', 'buy', [['buy1', 'buy', '#view .rows'], ['buy2', 'buy', '#view .row .tick', '', 1], ['buy3', 'buy', '#view [data-a=extra]', '', 1], ['buy4', 'buy', '#view [data-a=copy]'], ['buy5', 'buy', '#view .bill h2'], ['bought1', 'bought', '.page .price']]],
  ['ch4', 'list', [['price1', 'prices', '.page .rows .row'], ['price2', 'buy', '.dock .bill']]],
  ['ch5', 'log', [['log1', 'log', '.totals'], ['log2', 'log', '.bars', '', 1], ['log3', 'log', '#view .end .low'], ['log4', 'history', '.sheet .months']]],
  ['ch6', 'plus', [['add1', 'add', '.page .shelf'], ['add2', 'own', '#own'], ['edit1', 'edit', '.sheet .fields:nth-of-type(3)'], ['edit2', 'edit', '.sheet .auto', '', 1], ['edit3', 'edit', '.sheet [data-f=keeps]', '', 1]]],
  ['ch7', 'share', [['share1', 'share', '.way', '', 1], ['share2', 'share', '.way:nth-child(2)', '', 1], ['share3', 'share', '.page [data-f=link]', '', 1]]],
  ['ch8', 'settings', [['set1', 'look', '.page .card'], ['set2', 'device', '.page .devices', 'wide'], ['set3', 'shopping', '.page [data-set=budget]', '', 1], ['set4', 'data', '.page [data-a=backup]'], ['set5', 'end', '', 'web']]],
];
const DONE = 'mouna.learnt';
const $ = (q, root = document) => root.querySelector(q);
let app, steps = [], at = 0, scene = '', whole = false;
let learnt = [];
try { learnt = JSON.parse(localStorage.getItem(DONE)) || []; } catch { /* it will ask again */ }

function list(from) {
  const some = from ? CHAPTERS.filter(([k]) => k === from) : CHAPTERS;
  const out = some.flatMap(([k, , all]) => all.filter(([, , , when]) => !when || app[when]()).map(([text, where, to]) => ({ k, text, where, to })));
  return from ? out : [...out, { k: '', text: 'tourEnd', where: 'end', to: '' }];
}
function step(to) {
  if (to >= steps.length) { finish(true); return; }
  if (to > at) learn(steps[at].k, steps[to].k);
  at = Math.max(0, to);
  const s = steps[at];
  if (s.where !== scene) { scene = s.where; app.scenes[scene](); }
  tour.show();
  $('#coach .go')?.focus({ preventScroll: true });
}
function learn(k, next) { if (k && k !== next && !learnt.includes(k)) { learnt.push(k); try { localStorage.setItem(DONE, JSON.stringify(learnt)); } catch { /* fine */ } } }
function finish(done) {
  if (done) learn(steps[at].k, '');
  tour.on = false; scene = ''; steps = [];
  document.documentElement.classList.remove('touring');
  $('#coach').hidden = true; $('#coach').innerHTML = '';
  $('#app').inert = $('#over').inert = false;
  app.end(whole && done);
}

export const tour = {
  on: false,
  setup(a) {
    app = a;
    $('#coach').addEventListener('click', (e) => {
      if (e.target.closest('.stop')) finish(false);
      else if (e.target.closest('.prev')) step(at - 1);
      else if (e.target.closest('.go') || e.target.closest('.hole')) step(at + 1);
    });
    document.addEventListener('keydown', (e) => {
      if (!tour.on) return;
      const on = document.documentElement.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight', off = on === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === 'Escape') finish(false); else if (e.key === on) step(at + 1); else if (e.key === off && at) step(at - 1);
    });
  },
  chapters: () => CHAPTERS.map(([k, icon, all]) => ({ k, icon, done: learnt.includes(k), fresh: !learnt.includes(k) && all.some((s) => s[4]) })),
  /** One chapter, or everything from the start. */
  start(chapter) {
    whole = !chapter; tour.on = true; scene = ''; at = 0;
    document.documentElement.classList.add('touring');
    app.begin();
    steps = list(chapter);
    $('#coach').hidden = false;
    $('#coach').innerHTML = `<div class="hole"></div><div class="tip" role="dialog" aria-live="polite"><button class="stop">${app.icon('x')}</button><p></p><div><span></span><button class="prev"></button><button class="go"></button></div></div>`;
    step(0);
  },
  show() {
    if (!tour.on) return;
    const s = steps[at], c = $('#coach');
    $('.tip p', c).textContent = app.t(s.text);
    $('.tip span', c).textContent = steps.length > 1 ? `\u2066${at + 1} / ${steps.length}\u2069` : '';
    $('.prev', c).textContent = app.t('back'); $('.prev', c).hidden = !at;
    $('.go', c).textContent = at === steps.length - 1 ? app.t('doneTour') : app.t('nextStep');
    $('.stop', c).setAttribute('aria-label', app.t('close')); $('.stop', c).hidden = !s.to && at === steps.length - 1;
    $('#app').inert = $('#over').inert = true;
    const el = s.to ? $(s.to) : null;
    el?.scrollIntoView({ block: 'center', inline: 'nearest' });
    tour.place();
    requestAnimationFrame(() => tour.place()); setTimeout(() => tour.place(), 120);
  },
  /** Put the light on the thing and the words next to it. */
  place() {
    if (!tour.on || !steps[at]) return;
    const c = $('#coach'), hole = $('.hole', c), tip = $('.tip', c), box = c.getBoundingClientRect(), css = getComputedStyle(c), W = parseFloat(css.width), H = parseFloat(css.height), k = box.width / W || 1;
    const el = steps[at].to ? $(steps[at].to) : null, r = el?.getBoundingClientRect();
    const tall = tip.getBoundingClientRect().height / k;
    if (!r?.width) { Object.assign(hole.style, { left: W / 2 + 'px', top: H / 2 + 'px', width: 0, height: 0 }); tip.style.top = (H - tall) / 2 + 'px'; tip.style.left = (W - tip.getBoundingClientRect().width / k) / 2 + 'px'; return; }
    const pad = 8, x = Math.max(4, (r.left - box.left) / k - pad), y = Math.max(4, (r.top - box.top) / k - pad);
    const w = Math.min(W - 4 - x, r.width / k + (r.left - box.left) / k - x + pad), h = Math.min(H - 4 - y, r.height / k + (r.top - box.top) / k - y + pad);
    Object.assign(hole.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    const wide = tip.getBoundingClientRect().width / k;
    tip.style.left = (W > 480 ? Math.min(W - wide - 16, Math.max(16, x + w / 2 - wide / 2)) : 16) + 'px';
    const under = y + h + 14, over = y - tall - 14;
    tip.style.top = (y + h / 2 > H * 0.55 && over > 14 ? over : under + tall < H - 14 ? under : over > 14 ? over : H - tall - 18) + 'px';
  },
};
