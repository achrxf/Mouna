// The heavy work, away from the page so it stays smooth.
import { find } from './cutout.js';
onmessage = async (e) => { try { const m = await find(e.data); postMessage(m, [m.buffer]); } catch (err) { postMessage({ failed: String(err) }); } };
