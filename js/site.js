// What belongs to the website and not to the app: made-up homes to try, and starting again.
// On a wide screen it is a card beside the phone; elsewhere a thin bar above the app. An installed Mouna does not have it.
import { DEMOS } from './demo.js';

const $ = (s, e = document) => e.querySelector(s), root = document.documentElement;
let app, box, shown = '', sure = false, down = false;
export const BAR = 48;
export const site = {
  on: !window.MounaAndroid && !matchMedia('(display-mode:standalone)').matches && !navigator.standalone,
  setup(a) {
    if (!site.on) return;
    app = a;
    box = document.createElement('aside');
    box.id = 'site';
    document.body.prepend(box);
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const { k, v } = b.dataset;
      if (k === 'open') { down = !down; sure = false; site.show(); return; }
      if (k === 'reset') {
        if (!app.now() && !app.empty() && !sure) { sure = true; site.show(); return; }
        app.now() ? app.demo(app.now()) : app.reset();
      } else app.demo(v);
      sure = down = false; site.show();
    });
    document.addEventListener('pointerdown', (e) => { if ((down || sure) && !box.contains(e.target)) { down = sure = false; site.show(); } });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && down) { down = false; site.show(); $('[data-k=open]', box)?.focus(); e.stopImmediatePropagation(); } }, true);
  },
  /** Beside the phone when there is room, or as a bar. */
  place(side) { if (site.on) { root.classList.toggle('site-side', side); root.classList.toggle('site-bar', !side); } },
  show() {
    if (!site.on || !box) return;
    const { t, icon } = app, now = app.now(), open = down || root.classList.contains('site-side');
    const row = (k, name, note) => `<button data-k="demo" data-v="${k}" ${k === now ? 'aria-current="true"' : ''}><b>${name}</b><small>${note}</small></button>`;
    const key = (k) => 'demo' + k[0].toUpperCase() + k.slice(1);
    const html = `<div class="line"><button data-k="open" aria-expanded="${open}">${icon('home')}<span>${now ? t(key(now)) : t('siteMine')}</span>${icon('next')}</button><button data-k="reset">${icon('undo')}<span>${t(now ? 'siteAgain' : 'siteReset')}</span></button></div>
<div class="list" ${open ? '' : 'hidden'}>${row('', t('siteMine'), t('siteMineNote'))}<h2>${t('siteDemos')}</h2><p>${t('siteNote')}</p>${Object.keys(DEMOS).map((k) => row(k, t(key(k)), t(key(k) + 'Note'))).join('')}
<button class="again${sure ? ' low' : ''}" data-k="reset">${icon(sure ? 'bin' : 'undo')}${t(sure ? 'tapErase' : now ? 'siteAgain' : 'siteReset')}</button><p>${t(now ? 'siteAgainNote' : 'siteResetNote')}</p></div>
${sure && !open ? `<div class="list"><p>${t('siteResetNote')}</p><button class="again low" data-k="reset">${icon('bin')}${t('tapErase')}</button></div>` : ''}`;
    if (html === shown) return;
    const at = document.activeElement, back = box.contains(at) && `[data-k="${at.dataset.k}"]${at.dataset.v !== undefined ? `[data-v="${at.dataset.v}"]` : ''}`, y = $('.list', box)?.scrollTop || 0;
    box.innerHTML = shown = html; box.setAttribute('aria-label', t('siteDemos'));
    if (y) $('.list', box).scrollTop = y;
    if (back) [...box.querySelectorAll(back)].find((x) => x.offsetParent)?.focus({ preventScroll: true });
  },
};
