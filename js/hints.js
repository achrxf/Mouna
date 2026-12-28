// Small bubbles that say what to do, the first time only. Each points at the real thing, one at a time,
// and goes away when that thing is used, or when the bubble is tapped. The screen behind stays usable.
// A hint: [words in lang/, what to point at, what else counts as having understood it, which one comes first].
const HINTS = [
  ['tipPick', '.page .pick'],
  ['tipHave', '.page .stock [data-a=more]', '.page .stock .round, .page .stock input'],
  ['tipShelf', '#view .shelf>button'],
  ['tipUse', '.sheet .plan [data-a=less]', '.sheet .plan .round, .sheet .plan input'],
  ['tipMin', '.sheet .plan[data-row=min]', '', 'tipUse'],
  ['tipTab', '.tabs [data-k=buy]', '', 'tipShelf'],
  ['tipQty', '#view .take:not([data-on=true]) .qty', '#view .qty'],
  ['tipTick', '#view .take:not([data-on=true]) .tick', '#view .take [data-a=tick]', 'tipQty'],
  ['tipGot', '#view #got [data-a=bought]'],
  ['tipCheck', '#view #got [data-a=shop]', '', 'tipTick'],
];
const KEY = 'mouna.hints';
const $ = (q) => document.querySelector(q);
let app, box, seen = [], trial = [], now = null, since = 0, timer = 0;
try { seen = JSON.parse(localStorage.getItem(KEY)) || []; } catch { /* they come once more */ }
const known = () => (app.trial() ? trial : seen);

function learn(id) {
  if (!known().includes(id)) known().push(id);
  if (!app.trial()) try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch { /* fine */ }
}
function hide() { now = null; box.className = ''; box.hidden = true; }
/** The thing itself, when it can really be seen and touched. */
function target(q) {
  // on the shelf, something there is still some of
  const all = [...document.querySelectorAll(q)], el = (q.includes('.shelf') && all.find((x) => app.some(x.dataset.id))) || all[0], r = el?.getBoundingClientRect();
  if (!r?.width) return null;
  const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return at && (el.contains(at) || box.contains(at)) ? el : null;
}
function place(el) {
  const s = box.offsetParent, b = s.getBoundingClientRect(), k = b.width / s.offsetWidth || 1, r = el.getBoundingClientRect();
  const x = (r.left + r.width / 2 - b.left) / k, top = (r.top - b.top) / k, end = (r.bottom - b.top) / k, w = box.offsetWidth, h = box.offsetHeight;
  const left = Math.min(s.offsetWidth - w - 12, Math.max(12, x - w / 2)), over = top - h - 12, under = end + 12, up = over > 56 && (under + h > s.offsetHeight - 96 || top > s.offsetHeight * 0.6);
  box.classList.toggle('up', up);
  box.style.left = left + 'px'; box.style.top = (up ? over : under) + 'px';
  box.style.setProperty('--at', Math.min(w - 22, Math.max(22, x - left)) + 'px');
}
/** After every change on the screen: keep pointing, stop, or find the next one. */
function look() {
  clearTimeout(timer);
  if (now) {
    const el = app.quiet() ? null : target(now[1]);
    if (el) { place(el); return; }
    if (Date.now() - since > 5000) learn(now[0]); // it was there long enough to read
    hide();
  }
  timer = setTimeout(() => {
    if (now || app.quiet() || app.busy()) return;
    const next = HINTS.find(([id, q, , after]) => !known().includes(id) && (!after || known().includes(after)) && target(q));
    if (!next) return;
    now = next; since = Date.now();
    box.innerHTML = `<span></span>${app.icon('x')}`; box.firstChild.textContent = app.t(next[0]);
    box.hidden = false; place(target(next[1])); box.className += ' on';
  }, 650);
}
export const hints = {
  setup(a) {
    app = a; box = $('#hint');
    box.addEventListener('click', () => { if (now) learn(now[0]); hide(); look(); });
    // using the thing is understanding it, whether or not its bubble had come
    document.addEventListener('click', (e) => {
      if (app.quiet(true)) return;
      for (const [id, q, also] of HINTS) if (e.target.closest?.(also || q) && !(id === 'tipMin')) { learn(id); if (now?.[0] === id) hide(); }
      look();
    }, true);
    new MutationObserver((all) => { if (all.some((m) => !box.contains(m.target))) look(); }).observe($('#screen'), { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'data-on'] });
    document.addEventListener('scroll', () => { if (now) look(); }, { capture: true, passive: true });
    addEventListener('resize', look);
    look();
  },
  /** From the beginning, as for someone who never saw Mouna. */
  forget() { if (app.trial()) trial = []; else { seen = []; try { localStorage.removeItem(KEY); } catch { /* fine */ } } if (box) hide(); look(); },
};
