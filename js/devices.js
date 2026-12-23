// The phones and tablets the app can sit in on a computer. Invented shapes, with everyday screen sizes.
// w, h: the screen. side, end: the black edge beside and above/below it. r: outer corner. cam: where the camera is.
export const DEVICES = {
  everyday: { w: 390, h: 844, side: 12, end: 12, r: 60, cam: 'dot' },
  pill: { w: 393, h: 852, side: 10, end: 10, r: 62, cam: 'pill' },
  notch: { w: 390, h: 844, side: 13, end: 13, r: 56, cam: 'notch' },
  corner: { w: 412, h: 915, side: 8, end: 8, r: 38, cam: 'corner' },
  square: { w: 412, h: 892, side: 8, end: 9, r: 13, cam: 'dot' },
  small: { w: 360, h: 740, side: 10, end: 10, r: 46, cam: 'dot' },
  big: { w: 440, h: 956, side: 10, end: 10, r: 66, cam: 'pill' },
  button: { w: 375, h: 667, side: 12, end: 82, r: 54, cam: 'bezel', extra: 'button', flat: 1 },
  tough: { w: 393, h: 830, side: 21, end: 27, r: 40, cam: 'dot', extra: 'tough' },
  fold: { w: 700, h: 790, side: 11, end: 11, r: 34, cam: 'corner', extra: 'fold' },
  flip: { w: 376, h: 930, side: 10, end: 10, r: 44, cam: 'dot', extra: 'flip' },
  tabsmall: { w: 744, h: 1133, side: 26, end: 26, r: 42, cam: 'bezel', tablet: 1 },
  tab: { w: 820, h: 1180, side: 26, end: 26, r: 42, cam: 'bezel', tablet: 1 },
  tablarge: { w: 1024, h: 1366, side: 22, end: 22, r: 38, cam: 'bezel', tablet: 1 },
  tabwide: { w: 800, h: 1280, side: 24, end: 24, r: 30, cam: 'bezel', tablet: 1 },
  tabbutton: { w: 768, h: 1024, side: 22, end: 78, r: 40, cam: 'bezel', extra: 'button', tablet: 1, flat: 1 },
  kitchen: { w: 800, h: 1180, side: 30, end: 30, r: 30, cam: 'bezel', extra: 'stand', tablet: 1, lying: 1 },
};
export const FRAMES = { black: '#23282a', silver: '#c9cecc', gold: '#d8b77c', blue: '#44749b', green: '#557d5c', red: '#b8423a' };
export const BACKDROPS = { green: '#c3d2ca', grey: '#d5d8d7', blue: '#bcd0de', gold: '#e7d3a4', red: '#dba197', black: '#1d2220' };

/** Work out one device: its size on the page, no bigger than `high` by `wide`. */
export function measure(id, turned, high, wide, most = 1.05) {
  const d = DEVICES[id] || DEVICES.everyday;
  const over = !!(d.tablet && (turned || d.lying));
  let [w, h] = over ? [d.h, d.w] : [d.w, d.h];
  const [side, end] = over ? [d.end, d.side] : [d.side, d.end];
  const stand = d.extra === 'stand' ? 58 : 0;
  const scale = () => Math.min(most, high / (h + 2 * end + stand), wide / (w + 2 * side));
  // a tablet shrunk to fit a laptop would be unreadable: keep its shape, give it a smaller screen instead
  const k = Math.max(scale() / 0.8, 540 / Math.min(w, h));
  if (w > 560 && k < 1) { w = Math.round(w * k); h = Math.round(h * k); }
  const zoom = scale();
  return { d, over, w, h, side, end, stand, zoom, width: (w + 2 * side) * zoom, height: (h + 2 * end + stand) * zoom };
}
export const styleOf = (m, frame) => `--w:${m.w}px;--h:${m.h}px;--side:${m.side}px;--end:${m.end}px;--r:${m.d.r}px;--rs:${m.d.flat ? 3 : Math.max(4, m.d.r - Math.min(m.side, m.end))}px;--stand:${m.stand}px;--zoom:${m.zoom};--body:${FRAMES[frame] || FRAMES.black}`;
export const marksOf = (m) => `data-cam="${m.d.cam}" data-extra="${m.d.extra || ''}" ${m.over ? 'data-over' : ''}`;
