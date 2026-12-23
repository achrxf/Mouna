// The shopping list as a picture or a PDF, for people who do not use Mouna.
const INK = '#171b1a', QUIET = '#5b6461', GROUND = '#eef1f0', FIELD = '#ffffff', LINE = '#e3e7e5';
const load = (src) => new Promise((done) => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = src; });

/**
 * list: { title, who, when, face, tint, rows: [{ src, print, name, amount, price }], total, totalWord, foot, rtl, lang, font }
 * Draws one tall picture, or A4 pages when `pages` is true. Gives back canvases.
 */
export async function draw(list, pages) {
  const font = list.font, face = await load(list.face), pics = await Promise.all(list.rows.map((r) => load(r.src)));
  await Promise.all([400, 600].map((w) => document.fonts.load(`${w} 40px ${font}`, list.title + (list.rows[0]?.name || '')))).catch(() => {});
  const W = 1080, H = pages ? 1527 : 0, side = 56, gap = 20, rowH = 124, top = 292, end = 118;
  const two = list.rows.length > (pages ? 8 : 9), cols = two ? 2 : 1;
  const per = pages ? Math.floor((H - top - end - 40) / rowH) * cols : list.rows.length;
  const sheets = [];
  for (let at = 0; at === 0 || at < list.rows.length; at += Math.max(1, per)) {
    const rows = list.rows.slice(at, at + per), lines = Math.ceil(rows.length / cols), last = at + per >= list.rows.length;
    const high = pages ? H : top + 40 + lines * rowH + (list.total ? 118 : 0) + end;
    const c = Object.assign(document.createElement('canvas'), { width: W, height: high }), g = c.getContext('2d');
    c.lang = list.lang; g.direction = list.rtl ? 'rtl' : 'ltr';
    const X = (x, w = 0) => (list.rtl ? W - x - w : x), start = list.rtl ? 'right' : 'left', stop = list.rtl ? 'left' : 'right';
    const box = (x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(X(x, w), y, w, h, r); g.fill(); };
    const fit = (text, w) => { if (g.measureText(text).width <= w) return text; let s = [...text]; while (s.length > 1 && g.measureText(s.join('') + '…').width > w) s = s.slice(0, -1); return s.join('').trim() + '…'; };
    const write = (text, x, y, size, weight, colour, w, align = start) => { g.font = `${weight} ${size}px ${font}`; g.fillStyle = colour; g.textAlign = align; g.fillText(fit(text, w), X(x), y); };
    g.textBaseline = 'alphabetic'; g.fillStyle = GROUND; g.fillRect(0, 0, W, high);
    g.fillStyle = list.tint; g.beginPath(); g.arc(X(side + 76), 148, 76, 0, 7); g.fill();
    if (face) g.drawImage(face, X(side + 14, 124), 82, 124, 124);
    write(list.who, side + 184, 108, 32, 400, QUIET, W - 2 * side - 184);
    write(list.title, side + 184, 176, 62, 600, INK, W - 2 * side - 184);
    write(list.when, side + 184, 222, 30, 400, QUIET, W - 2 * side - 184);
    const panel = pages ? Math.ceil(rows.length / cols) * rowH + 24 : lines * rowH + 24;
    box(side, top - 12, W - 2 * side, panel, 44, FIELD);
    const cw = (W - 2 * side - (cols - 1) * gap) / cols;
    rows.forEach((r, k) => {
      const col = Math.floor(k / lines) , line = k % lines, x = side + col * (cw + gap), y = top + line * rowH, img = pics[at + k];
      if (line) { g.fillStyle = LINE; g.fillRect(X(x + 132, cw - 132 - 24), y - 1, cw - 132 - 24, 2); }
      if (img) g.drawImage(img, X(x + 20, 100), y + 12, 100, 100);
      if (img && r.print) { g.font = `600 ${Math.min(17, 62 / Math.max(2, [...r.name].length * 0.6))}px ${font}`; g.fillStyle = r.print.colour; g.textAlign = 'center'; g.fillText(r.name, X(x + 70), y + 12 + r.print.top + 5); }
      const room = cw - 132 - 76 - (r.price && !two ? 170 : 0);
      write(r.name, x + 136, y + (r.amount ? 58 : 74), two ? 32 : 36, 600, INK, room);
      g.font = `400 27px ${font}`; const tight = two && r.price, wide = tight ? g.measureText(r.price).width + 14 : 0;
      write(r.amount, x + 136, y + 98, two ? 27 : 30, 400, QUIET, tight ? cw - 136 - 27 - wide : room);
      if (tight) write(r.price, x + cw - 27, y + 98, 27, 400, QUIET, 170, stop);
      if (r.price && !two) write(r.price, x + cw - 84, y + 76, 30, 400, QUIET, 160, stop);
      g.strokeStyle = '#b9c1be'; g.lineWidth = 4; g.beginPath(); g.arc(X(x + cw - 46), y + (tight ? 46 : 62), 19, 0, 7); g.stroke();
    });
    if (last && list.total) { const y = top - 12 + panel + 20; box(side, y, W - 2 * side, 92, 32, FIELD); write(list.totalWord, side + 32, y + 59, 34, 600, INK, 500); write(list.total, W - side - 32, y + 59, 38, 600, INK, 420, stop); }
    write(list.foot, side, high - 50, 26, 600, QUIET, 400);
    const n = Math.ceil(list.rows.length / Math.max(1, per)); if (n > 1) write(`${at / per + 1} / ${n}`, W - side, high - 50, 26, 400, QUIET, 200, stop);
    sheets.push(c);
    if (!per) break;
  }
  return sheets;
}
export const toBlob = (c, type = 'image/png', q) => new Promise((done) => c.toBlob(done, type, q));

/** A small PDF: every page is one picture, A4. */
export async function toPdf(sheets) {
  const parts = [], at = [], enc = new TextEncoder(); let size = 0;
  const add = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); size += b.length; };
  const obj = (n, head, body) => { at[n] = size; add(`${n} 0 obj\n${head}`); if (body) { add('\nstream\n'); add(body); add('\nendstream'); } add('\nendobj\n'); };
  add('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n');
  const kids = sheets.map((_, k) => `${3 + k * 3} 0 R`).join(' ');
  obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${sheets.length}/Kids[${kids}]>>`);
  for (const [k, c] of sheets.entries()) {
    const n = 3 + k * 3, jpg = new Uint8Array(await (await toBlob(c, 'image/jpeg', 0.92)).arrayBuffer()), draw = enc.encode('q 595 0 0 842 0 0 cm /I Do Q');
    obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${n + 1} 0 R>>>>/Contents ${n + 2} 0 R>>`);
    obj(n + 1, `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>`, jpg);
    obj(n + 2, `<</Length ${draw.length}>>`, draw);
  }
  const x = size, count = 3 + sheets.length * 3;
  add(`xref\n0 ${count}\n0000000000 65535 f \n${Array.from({ length: count - 1 }, (_, i) => String(at[i + 1]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${count}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
