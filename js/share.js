// Sharing a Mouna, with no server of our own.
//
// Everything is locked on the phone (AES-GCM) before it leaves, then kept on several public relays (the Nostr
// network) that store small signed messages. The relays see only scrambled text. The link carries the keys:
//   #see-<public key><lock>    can read
//   #join-<secret key><lock>   can read and write, because only the secret key can sign
// Each part of a Mouna (the house, one log per month, one photo) is one message that replaces the one before.
// Every device joins what it receives with what it has, so two people writing at once lose nothing.
import { schnorr, utils } from './lib/secp256k1.js';

const RELAYS = globalThis.MOUNA_RELAYS || ['wss://nos.lol', 'wss://relay.damus.io', 'wss://relay.primal.net', 'wss://nostr.mom', 'wss://offchain.pub'];
const KIND = 30078; // "app data" that each new message replaces
const text = new TextEncoder(), untext = new TextDecoder();
const hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
const bytes = (h) => Uint8Array.from(h.match(/../g) || [], (x) => parseInt(x, 16));
const to64 = (b) => { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s); };
const from64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const sha = async (b) => new Uint8Array(await crypto.subtle.digest('SHA-256', b));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** The same content always gives the same text, whatever order it was written in. */
export function canon(v) {
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
  return JSON.stringify(v ?? null);
}

/* ---------- keys and links ---------- */
export function newKeys() {
  const sk = utils.randomSecretKey();
  return { sk: hex(sk), pk: hex(schnorr.getPublicKey(sk)), lock: hex(crypto.getRandomValues(new Uint8Array(32))) };
}
const url64 = (h) => to64(bytes(h)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function linkOf(keys, write) {
  const home = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : 'https://achrxf.github.io/Mouna/';
  return `${home}#${write ? 'join' : 'see'}-${url64((write ? keys.sk : keys.pk) + keys.lock)}`;
}
export function readLink(link) {
  const m = /#(see|join)-([\w-]{86})(?![\w-])/.exec(link || '');
  if (!m) return null;
  try {
    const all = hex(from64(m[2].replace(/-/g, '+').replace(/_/g, '/')));
    if (all.length !== 128) return null;
    const first = all.slice(0, 64), lock = all.slice(64);
    return m[1] === 'join' ? { sk: first, pk: hex(schnorr.getPublicKey(bytes(first))), lock } : { pk: first, lock };
  } catch { return null; }
}

/* ---------- locking ---------- */
async function squeeze(b, how) {
  const S = how ? DecompressionStream : CompressionStream;
  return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer());
}
const keyOf = (lock) => crypto.subtle.importKey('raw', bytes(lock), 'AES-GCM', false, ['encrypt', 'decrypt']);
async function lockUp(key, id, body) {
  let data = text.encode(JSON.stringify([id, body])), kind = 0;
  if (globalThis.CompressionStream) { data = await squeeze(data); kind = 1; }
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const shut = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data));
  const out = new Uint8Array(13 + shut.length);
  out[0] = kind; out.set(iv, 1); out.set(shut, 13);
  return to64(out);
}
async function unlock(key, content) {
  const all = from64(content);
  let data = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(1, 13) }, key, all.slice(13)));
  if (all[0]) data = await squeeze(data, true);
  return JSON.parse(untext.decode(data));
}

/* ---------- one shared Mouna ---------- */
/**
 * keys: { pk, lock, sk? }
 * host.parts()            what this device has, as { part: body }
 * host.receive(part, b)   join what came in
 * host.state(line)        called when line.live / line.busy / line.found change
 */
export class Line {
  constructor(keys, host) {
    Object.assign(this, { keys, host, sockets: new Map(), last: new Map(), known: new Map(), names: new Map(), ready: false, live: 0, busy: false, found: false, closed: false, queue: Promise.resolve() });
    this.key = keyOf(keys.lock);
    for (const url of RELAYS) this.dial(url, 0);
    // one relay may answer before the others have: only call it missing after a while
    setTimeout(() => { this.missing = !this.found; this.tell(); }, 9000);
    this.patience = setTimeout(() => this.begin(), 5000);
  }
  dial(url, tries) {
    if (this.closed) return;
    let ws;
    try { ws = new WebSocket(url); } catch { return; }
    const seen = new Map(), at = { ws, seen, open: false, asks: new Map() };
    this.sockets.set(url, at);
    ws.onopen = () => {
      at.open = true; tries = 0;
      this.live += 1; this.tell();
      ws.send(JSON.stringify(['REQ', 'm', { kinds: [KIND], authors: [this.keys.pk] }]));
    };
    ws.onmessage = (m) => {
      let msg; try { msg = JSON.parse(m.data); } catch { return; }
      if (msg[0] === 'EVENT' && msg[2]) { const e = msg[2]; seen.set(e.id, 1); this.queue = this.queue.then(() => this.take(e)).catch(() => {}); }
      if (msg[0] === 'OK') at.asks.get(msg[1])?.(!!msg[2]);
      // this relay has told all it knows: give it whatever it is missing
      if (msg[0] === 'EOSE') this.queue = this.queue.then(async () => { this.begin(); for (const e of this.last.values()) if (!seen.has(e.id)) { this.send(at, e); await wait(120); } }).catch(() => {});
    };
    ws.onclose = () => {
      if (at.open) { at.open = false; this.live -= 1; this.tell(); }
      at.asks.forEach((f) => f(false));
      if (!this.closed) setTimeout(() => { if (this.sockets.get(url) === at) this.dial(url, tries + 1); }, Math.min(60000, 2000 * 2 ** tries) + Math.random() * 1000);
    };
    ws.onerror = () => ws.close();
  }
  begin() { if (this.ready || this.closed) return; clearTimeout(this.patience); this.ready = true; this.tell(); this.sync(); }
  tell() { if (!this.closed) this.host.state?.(this); }

  async take(e) {
    if (this.closed || e?.kind !== KIND || e.pubkey !== this.keys.pk || typeof e.content !== 'string') return;
    const d = e.tags?.find((x) => x[0] === 'd')?.[1] || '', old = this.last.get(d);
    if (old?.id === e.id) return;
    const id = await sha(text.encode(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content])));
    if (hex(id) !== e.id || !(await schnorr.verifyAsync(bytes(e.sig), id, bytes(e.pubkey)))) return;
    const [part, body] = await unlock(await this.key, e.content);
    this.found = true; this.missing = false;
    if (!old || e.created_at > old.created_at || (e.created_at === old.created_at && e.id < old.id)) { this.last.set(d, e); this.known.set(part, canon(body)); }
    this.host.receive(part, body);
    this.tell();
    if (this.ready) this.sync();
  }

  /** Send every part that differs from what the relays have. Waits a moment so that quick taps go together. */
  sync() {
    if (!this.keys.sk || !this.ready || this.closed) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { this.queue = this.queue.then(() => this.flush()).catch(() => {}); }, 900);
  }
  async flush() {
    const parts = this.host.parts(), late = Object.keys(parts).filter((k) => this.known.get(k) !== canon(parts[k]));
    if (!late.length) { if (this.busy) { this.busy = false; this.tell(); } return; }
    this.busy = true; this.tell();
    let all = true;
    for (const part of late) {
      const done = await this.put(part, parts[part]);
      if (done) this.known.set(part, canon(parts[part])); else all = false;
      await wait(150);
    }
    this.busy = !all; this.tell();
    if (!all && !this.closed) this.timer = setTimeout(() => { this.queue = this.queue.then(() => this.flush()).catch(() => {}); }, 8000);
  }
  async put(part, body) {
    const d = hex((await sha(text.encode(this.keys.lock + part))).slice(0, 16));
    const created_at = Math.max(Math.floor(Date.now() / 1000), (this.last.get(d)?.created_at || 0) + 1);
    const tags = [['d', d]], content = await lockUp(await this.key, part, body);
    const id = await sha(text.encode(JSON.stringify([0, this.keys.pk, created_at, KIND, tags, content])));
    const e = { id: hex(id), pubkey: this.keys.pk, created_at, kind: KIND, tags, content, sig: hex(await schnorr.signAsync(id, bytes(this.keys.sk))) };
    const open = [...this.sockets.values()].filter((s) => s.open);
    const kept = await new Promise((done) => {
      let left = open.length; if (!left) { done(false); return; }
      for (const s of open) this.send(s, e).then((ok) => { left -= 1; if (ok) done(true); else if (!left) done(false); });
    });
    if (kept) { this.last.set(d, e); this.found = true; }
    return kept;
  }
  send(s, e) {
    return new Promise((done) => {
      const end = (ok) => { clearTimeout(late); s.asks.delete(e.id); done(ok); };
      const late = setTimeout(() => end(false), 7000);
      s.asks.set(e.id, end);
      try { s.ws.send(JSON.stringify(['EVENT', e])); s.seen.set(e.id, 1); } catch { end(false); }
    });
  }
  /** Come back at once after the phone slept. */
  wake() { for (const [url, s] of this.sockets) if (!s.open && s.ws.readyState > 1) this.dial(url, 0); }
  /** Empty every part, so that nobody can read it any more. */
  async wipe() {
    clearTimeout(this.timer);
    const parts = new Set([...this.known.keys(), 'house']);
    for (const p of parts) await this.put(p, { gone: 1 });
    this.close();
  }
  close() { this.closed = true; clearTimeout(this.timer); clearTimeout(this.patience); for (const s of this.sockets.values()) s.ws.close(); }
}
