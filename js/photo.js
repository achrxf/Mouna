// A photo someone took becomes a picture like the others: cut out of its background, standing on the shelf with a soft shadow.
// Or the whole photo, as a neat tile that can be moved and made bigger.
const N = 288, SIZE = 440, FLOOR = 0.925; // where every picture stands, as in img/
const sheet = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const pen = (c) => { const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; return g; };

/** Read a file, the right way up and not too big. */
export async function read(file) {
  let img;
  try { img = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { img = await createImageBitmap(file); }
  const k = Math.min(1, 1100 / Math.max(img.width, img.height)), c = sheet(Math.round(img.width * k), Math.round(img.height * k));
  pen(c).drawImage(img, 0, 0, c.width, c.height); img.close?.();
  return c;
}
function ask(rgba) {
  const here = async () => (await import('./cutout.js')).find(rgba, () => new Promise((r) => { setTimeout(r); }));
  return new Promise((done, fail) => {
    let w;
    const other = () => { w?.terminate(); here().then(done, fail); };
    try { w = new Worker(new URL('./cutworker.js', import.meta.url), { type: 'module' }); } catch { other(); return; }
    w.onerror = (e) => { e.preventDefault?.(); other(); };
    w.onmessage = (e) => { if (e.data.failed) { other(); return; } w.terminate(); done(e.data); };
    w.postMessage(rgba);
  });
}
/** Only the biggest thing, and what is nearly as big: no crumbs from the background. */
function tidy(m) {
  const id = new Int32Array(m.length), size = [0], stack = [];
  for (let s = 0; s < m.length; s += 1) {
    if (id[s] || m[s] < 0.5) continue;
    const n = size.length; let k = 0; stack.push(s); id[s] = n;
    while (stack.length) {
      const i = stack.pop(), x = i % N; k += 1;
      for (const j of [x ? i - 1 : -1, x < N - 1 ? i + 1 : -1, i - N, i + N]) if (j >= 0 && j < m.length && !id[j] && m[j] >= 0.5) { id[j] = n; stack.push(j); }
    }
    size.push(k);
  }
  const most = Math.max(...size), keep = size.map((n) => n >= most * 0.12);
  // clear glass between a lid and what is in the jar belongs to it: small gaps between two parts, one above the other, are closed
  for (let x = 0; x < N; x += 1) for (let y = 0, last = -1; y < N; y += 1) {
    const i = y * N + x; if (!id[i] || !keep[id[i]]) continue;
    if (last >= 0 && y - last > 1 && y - last < N * 0.16 && id[last * N + x] !== id[i]) for (let g = Math.max(0, last - 3); g < Math.min(N, y + 4); g += 1) { m[g * N + x] = 1; id[g * N + x] ||= id[i]; }
    last = y;
  }
  // a soft edge belongs to the thing it touches
  const near = new Uint8Array(m.length);
  for (let i = 0; i < m.length; i += 1) if (id[i] && keep[id[i]]) { const x = i % N, y = (i / N) | 0; for (let b = -3; b <= 3; b += 1) for (let a = -3; a <= 3; a += 1) if (x + a >= 0 && x + a < N && y + b >= 0 && y + b < N) near[(y + b) * N + x + a] = 1; }
  let sure = 0, half = 0;
  for (let i = 0; i < m.length; i += 1) { if (!near[i]) m[i] = 0; if (m[i] > 0.85) sure += 1; else if (m[i] > 0.15) half += 1; }
  return { part: most / m.length, clear: sure / (sure + half + 1) };
}
/** The shadow under it, the same one the drawn pictures have. */
function shadow(g, x0, x1, y, size) {
  const w = (x1 - x0) / 2, h = size * 0.026;
  g.save(); g.translate((x0 + x1) / 2, y); g.scale(1, h / w);
  const s = g.createRadialGradient(0, 0, w * 0.5, 0, 0, w * 1.04); s.addColorStop(0, 'rgba(24,28,30,.42)'); s.addColorStop(0.75, 'rgba(24,28,30,.2)'); s.addColorStop(1, 'rgba(24,28,30,0)');
  g.fillStyle = s; g.beginPath(); g.arc(0, 0, w * 1.05, 0, 7); g.fill(); g.restore();
}
/** Cut it out. `good` is false when it is not sure what the thing is. */
export async function cut(photo) {
  const small = sheet(N, N), W = photo.width, H = photo.height;
  const look = async (x, y, w, h, before) => { const g = pen(small); g.clearRect(0, 0, N, N); g.drawImage(photo, x, y, w, h, 0, 0, N, N); const m = await ask(g.getImageData(0, 0, N, N).data);
    // what the first look was sure of stays, like a small cap of another colour
    if (before) for (let i = 0; i < m.length; i += 1) { const a = Math.min(N - 1.01, (x / W + ((i % N) / N) * (w / W)) * N), b = Math.min(N - 1.01, (y / H + (((i / N) | 0) / N) * (h / H)) * N), c = a | 0, d = b | 0, k = d * N + c, v = (before[k] * (1 - a + c) + before[k + 1] * (a - c)) * (1 - b + d) + (before[k + N] * (1 - a + c) + before[k + N + 1] * (a - c)) * (b - d); if (v > 0.8) m[i] = Math.max(m[i], (v - 0.8) * 5); }
    return { m, ...tidy(m) }; };
  // first where it is, then a closer look at just that part: the edges come out much finer
  let at = [0, 0, W, H], seen = await look(...at);
  let l = N, r = 0, u = N, d0 = 0; seen.m.forEach((v, i) => { if (v > 0.5) { const x = i % N, y = (i / N) | 0; l = Math.min(l, x); r = Math.max(r, x); u = Math.min(u, y); d0 = Math.max(d0, y); } });
  if (r > l && d0 > u && Math.max((r - l) / N, (d0 - u) / N) < 0.72) {
    const px = Math.max((r - l) * 0.16, 9), py = Math.max((d0 - u) * 0.16, 9), x = Math.max(0, l - px) / N * W, y = Math.max(0, u - py) / N * H, near = [x, y, Math.min(N, r + px) / N * W - x, Math.min(N, d0 + py) / N * H - y], again = await look(...near, seen.m).catch(() => null);
    const share = again && (again.part * near[2] * near[3]) / (W * H); // about as much as before, or it lost the thing
    if (again && share > seen.part * 0.75 && share < seen.part * 1.4 && again.clear > 0.55) { seen = { ...again, part: seen.part }; at = near; }
  }
  const { m, part, clear } = seen;
  const mask = pen(small).createImageData(N, N);
  for (let i = 0; i < m.length; i += 1) mask.data[i * 4 + 3] = Math.round(m[i] * 255);
  pen(small).putImageData(mask, 0, 0);
  const big = sheet(W, H), g = pen(big); g.drawImage(small, ...at);
  const a = g.getImageData(0, 0, W, H).data, src = pen(photo).getImageData(0, 0, W, H), d = src.data, light = new Uint32Array(256);
  let x0 = W, x1 = 0, y0 = H, y1 = 0, all = 0;
  for (let i = 0, k = 0; k < d.length; i += 1, k += 4) {
    const e = Math.min(1, Math.max(0, (a[k + 3] / 255 - 0.46) / 0.34)), v = e * e * (3 - 2 * e);
    d[k + 3] = Math.round(v * 255);
    if (v > 0.5) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; light[Math.max(d[k], d[k + 1], d[k + 2])] += 1; all += 1; }
  }
  if (all < W * H * 0.01) return { good: false };
  // photos are taken in dim kitchens, the shelf is bright: a little more light, never burnt out
  let bright = 255; for (let n = 0; bright > 1 && n < all * 0.03; bright -= 1) n += light[bright];
  const lift = Math.min(1.3, Math.max(1, 244 / bright));
  for (let k = 0; k < d.length; k += 4) if (d[k + 3]) for (let c = 0; c < 3; c += 1) d[k + c] = Math.min(255, d[k + c] * lift);
  g.clearRect(0, 0, W, H); g.putImageData(src, 0, 0);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, z = Math.min((SIZE * 0.86) / w, (SIZE * 0.86) / h), out = sheet(SIZE, SIZE), o = pen(out), dw = w * z, dh = h * z, top = SIZE * FLOOR - dh, left = (SIZE - dw) / 2;
  // it is wide at the foot or not: the shadow is as wide as what stands
  let f0 = x1, f1 = x0; for (let y = Math.max(y0, y1 - Math.round(h * 0.13)); y <= y1; y += 1) for (let x = x0; x <= x1; x += 1) if (d[(y * W + x) * 4 + 3] > 128) { if (x < f0) f0 = x; if (x > f1) f1 = x; }
  shadow(o, left + (f0 - x0) * z, left + (f1 - x0) * z, SIZE * FLOOR - 2, SIZE);
  o.drawImage(big, x0, y0, w, h, left, top, dw, dh);
  return { canvas: out, box: [Math.round((top / SIZE) * 100), Math.round(FLOOR * 100)], good: part > 0.03 && part < 0.93 && clear > 0.6 };
}
/** The part of the photo that is looked at: `at` is the middle, `zoom` 1 shows as much as fits in the square. */
export const around = (photo, at) => { const s = Math.min(photo.width, photo.height) / at.zoom, x = Math.min(photo.width - s, Math.max(0, at.x * photo.width - s / 2)), y = Math.min(photo.height - s, Math.max(0, at.y * photo.height - s / 2)); at.x = (x + s / 2) / photo.width; at.y = (y + s / 2) / photo.height; return [x, y, s, s]; };
/** The whole photo as a tile that stands on the shelf. */
export function tile(photo, at) {
  const out = sheet(SIZE, SIZE), o = pen(out), s = SIZE * 0.76, x = (SIZE - s) / 2, y = SIZE * FLOOR - s;
  shadow(o, x + 14, x + s - 14, SIZE * FLOOR - 2, SIZE);
  o.beginPath(); o.roundRect(x, y, s, s, s * 0.17); o.clip(); o.drawImage(photo, ...around(photo, at), x, y, s, s);
  return { canvas: out, box: [Math.round((y / SIZE) * 100), Math.round(FLOOR * 100)] };
}
export function square(photo, at, size = 256) { const out = sheet(size, size); pen(out).drawImage(photo, ...around(photo, at), 0, 0, size, size); return { canvas: out }; }
/** Small enough to keep on the phone: some browsers cannot write webp, their pictures are a little smaller instead. */
export async function pack(canvas, see = true) {
  const write = (c, type, q) => new Promise((r) => { c.toBlob(r, type, q); });
  let blob = await write(canvas, 'image/webp', 0.86);
  if (blob?.type !== 'image/webp') { if (!see) blob = await write(canvas, 'image/jpeg', 0.84); else { const c = sheet(300, 300); pen(c).drawImage(canvas, 0, 0, 300, 300); blob = await write(c, 'image/png'); } }
  const url = await new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); });
  return { blob, url };
}
