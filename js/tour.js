// The tutorial. It walks through the real screens in a made-up house and points at one thing at a time.
// A step: [text in lang/, screen to show, what to point at, when it applies, is it new].
const CHAPTERS = [
  ['ch1', 'home', [['home1', 'home', '#view .shelf>button'], ['home2', 'home', '#view .shelf small.low'], ['home3', 'home', '.home-search'], ['hold1', 'hold', '.sheet', '', 1]]],
  ['ch2', 'check', [['quick1', 'home', '.float .main'], ['quick2', 'quick', '.page .tap'], ['span1', 'quick', '.page .seg', '', 1], ['left1', 'left', '.page .rows .row', '', 1], ['use1', 'use', '.count'], ['use2', 'use', '.day'], ['use3', 'use', '.pair [data-a=flip]']]],
  ['ch3', 'undo', [['undo1', 'diary', '.did .pill', '', 1], ['undo2', 'diary', '.did', '', 1], ['del1', 'use', '.acts [data-a=remove]', '', 1]]],
  ['ch4', 'buy', [['buy1', 'buy', '#view .rows .row'], ['buy2', 'buy', '#view .got', '', 1], ['buy5', 'far', '#view .seg', '', 1], ['buy3', 'buy', '#view [data-a=extra]'], ['buy4', 'card', '#card', 'card', 1], ['buy6', 'card', '.page .words', 'words', 1], ['bought1', 'bought', '.page .price', 'prices'], ['bought2', 'bought', '.page .lots', 'free'], ['price2', 'buy', '.dock .bill', 'prices'], ['price1', 'prices', '.page .rows .row', 'prices']]],
  ['ch5', 'log', [['log1', 'log', '.totals', 'log'], ['log2', 'log', '.bars', 'log'], ['log3', 'log', '#view .end .low,#view .end .good', 'log'], ['log4', 'history', '.sheet .months', 'log']]],
  ['ch6', 'plus', [['add1', 'add', '.page .shelf'], ['place1', 'places', '.page .cells', '', 1], ['add2', 'own', '#own'], ['edit1', 'edit', '.sheet .fields:nth-of-type(3)', '', 1], ['edit2', 'edit', '.sheet .auto'], ['edit3', 'edit', '.sheet [data-f=keeps]']]],
  ['ch7', 'share', [['prof1', 'home', '.me', '', 1], ['prof2', 'people', '.page .cells', 'homes', 1], ['prof3', 'people', '.page .head+.cells', '', 1], ['share1', 'share', '.page .way', '', 1], ['share2', 'share', '.page .way .seg', 'free', 1], ['share3', 'share', '.page [data-a=follow]', '', 1]]],
  ['ch8', 'settings', [['unit1', 'units', '.page .card', '', 1], ['set3', 'shopping', '.page [data-set=budget]', 'prices'], ['set1', 'look', '.page .card'], ['set4', 'data', '.page .card'], ['set5', 'end', '', 'web']]],
];
const DONE = 'mouna.learnt2';
const $ = (q, root = document) => root.querySelector(q);
let clockwork = 0, alone = false;
let app, steps = [], at = 0, scene = '', whole = false;
let learnt = [];
try { learnt = JSON.parse(localStorage.getItem(DONE)) || []; } catch { /* it will ask again */ }

function list(from) {
  if (from === 'short') { const by = Object.fromEntries(CHAPTERS.flatMap(([, , all]) => all.map(([text, where, to]) => [text, { k: '', text, where, to }]))); return [...['home1', 'quick1', 'quick2', 'left1', 'buy1', 'buy2', 'undo1', 'prof1', 'share1'].map((x) => by[x]), { k: '', text: 'tourMore', where: 'end', to: '' }]; }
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
  play();
}
/** Going on by itself: long enough to read every step. */
function play() {
  clearTimeout(clockwork);
  if (!tour.on) return;
  $('#coach').classList.toggle('alone', alone);
  if (alone && at < steps.length - 1) clockwork = setTimeout(() => step(at + 1), 2200 + [...app.t(steps[at].text)].length * 55);
}
function learn(k, next) { if (k && k !== next && !learnt.includes(k)) { learnt.push(k); try { localStorage.setItem(DONE, JSON.stringify(learnt)); } catch { /* fine */ } } }
function finish(done) {
  if (done) learn(steps[at].k, '');
  tour.on = false; scene = ''; steps = []; alone = false; clearTimeout(clockwork);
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
      else if (alone && !e.target.closest('.prev,.go')) { alone = false; play(); } // a tap stops it here
      else if (e.target.closest('.prev')) step(at - 1);
      else if (e.target.closest('.go') || e.target.closest('.hole')) step(at + 1);
    });
    document.addEventListener('keydown', (e) => {
      if (!tour.on) return;
      const on = document.documentElement.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight', off = on === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === 'Escape') finish(false); else if (e.key === on) step(at + 1); else if (e.key === off && at) step(at - 1);
    });
  },
  chapters: () => CHAPTERS.filter(([, , all]) => all.some(([, , , when]) => !when || app[when]())).map(([k, icon, all]) => ({ k, icon, done: learnt.includes(k), fresh: !learnt.includes(k) && all.some((s) => s[4]) })),
  forget() { learnt.length = 0; try { localStorage.removeItem(DONE); } catch { /* fine */ } },
  /** One chapter, or everything from the start. */
  start(chapter, byItself = false) {
    whole = !chapter || chapter === 'short'; alone = byItself; tour.on = true; scene = ''; at = 0;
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
