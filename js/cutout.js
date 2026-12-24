// Finds the thing in a photo, on the phone itself: no photo is ever sent anywhere.
// ml/cut.bin is U²-Net (the small one, github.com/xuebinqin/U-2-Net, Apache 2.0) and ml/cut.wasm a tiny program that runs it.
const N = 288, MEAN = [0.485, 0.456, 0.406], DEV = [0.229, 0.224, 0.225];
/** `rgba`: 288 × 288 pixels. Gives how sure it is, for each of them, that it belongs to the thing: 0 to 1. */
export async function find(rgba, breathe) {
  const at = (f) => fetch(new URL('../ml/' + f, import.meta.url)).then((r) => { if (!r.ok) throw new Error(f); return r.arrayBuffer(); });
  const [code, bin] = await Promise.all([at('cut.wasm'), at('cut.bin')]);
  const memory = new WebAssembly.Memory({ initial: 200, maximum: 8192 }), { instance } = await WebAssembly.instantiate(code, { env: { memory } }), x = instance.exports;
  const base = (x.base() + 15) & ~15, need = (n) => { const more = base + n - memory.buffer.byteLength; if (more > 0) memory.grow(Math.ceil(more / 65536)); };
  need(bin.byteLength + 64); new Uint8Array(memory.buffer).set(new Uint8Array(bin), base);
  need(bin.byteLength + x.room(base) + 1024);
  const input = new Float32Array(memory.buffer, x.start(base), 3 * N * N);
  let top = 1;
  for (let i = 0; i < rgba.length; i += 1) if (i % 4 !== 3 && rgba[i] > top) top = rgba[i];
  for (let c = 0; c < 3; c += 1) for (let i = 0; i < N * N; i += 1) input[c * N * N + i] = (rgba[i * 4 + c] / top - MEAN[c]) / DEV[c];
  for (let last = Date.now(); x.step();) if (breathe && Date.now() - last > 40) { await breathe(); last = Date.now(); }
  return new Float32Array(memory.buffer, x.result(), N * N).slice();
}
