// Languages. The words live in lang/<code>.json; to add a language, add that file and one line here.
export const LANGS = { en: 'English', zh: '中文', hi: 'हिन्दी', es: 'Español', ar: 'العربية', ary: 'الدارجة', arl: 'Darija', fr: 'Français', pt: 'Português', de: 'Deutsch' };
const HOME = { ar: 'ar-MA', ary: 'ar-MA', arl: 'fr-MA', pt: 'pt-BR' }; // which country's month names to use when the phone does not say

let pack = { words: {}, shelves: {}, colours: [], units: {}, nouns: {}, names: {} };
let code = '', locale = 'en-GB';

const wanted = () => (navigator.languages?.length ? navigator.languages : [navigator.language || 'en']);
const pick = (choice) => (LANGS[choice] ? choice : wanted().map((l) => l.slice(0, 2).toLowerCase()).find((l) => LANGS[l]) || 'en');

/** Load a language: a code from LANGS, or 'auto' for the one the phone uses. */
export async function useLang(choice) {
  const next = pick(choice);
  if (next === code) return false;
  const get = async (c) => { const r = await fetch(`lang/${c}.json`); if (!r.ok) throw new Error(c); return r.json(); };
  let data, got = next;
  try { data = await get(next); } catch { if (code) return false; got = 'en'; data = await get('en'); }
  if (pick(choice) !== next) return false;
  pack = data; code = got;
  locale = wanted().find((l) => l.slice(0, 2).toLowerCase() === code && l.length > 3) || HOME[code] || (code === 'en' ? 'en-GB' : code);
  locale = new Intl.Locale(locale, { numberingSystem: 'latn' }).toString();
  document.documentElement.lang = code === 'arl' ? 'ary-Latn' : code;
  document.documentElement.dir = code.slice(0, 3) !== 'arl' && code.startsWith('ar') ? 'rtl' : 'ltr';
  return true;
}
export const lang = () => code;

/** One thing or many, by the habits of each language. */
const many = (n) => (code.startsWith('ar') ? n >= 3 && n <= 10 : code === 'fr' ? n >= 2 : !(n > 0 && n <= 1));

/** A sentence, with {holes} filled. "one || many" picks by `n`. */
export function t(key, holes = {}) {
  let s = pack.words[key] ?? key;
  if (s.includes('||')) s = s.split('||')[many(holes.n) ? 1 : 0].trim();
  return s.replace(/\{(\w+)\}/g, (_, k) => holes[k] ?? '');
}
export const shelfName = (s) => pack.shelves[s] || s;
export const colourName = (k) => pack.colours[k] || '';
export const deviceName = (k) => pack.devices?.[k] || k;
export const nameOf = (id) => pack.names[id];

/* ---------- units: stored in English, shown in the chosen language ---------- */
const single = (u) => (u === 'pcs' ? 'piece' : u === 'boxes' ? 'box' : u === 'bunches' ? 'bunch' : String(u).replace(/s$/, ''));
export const noun = (word, n = 1) => pack.nouns[word]?.[many(n) ? 1 : 0] || word;
export const unitName = (u, n) => pack.units[u] || (pack.nouns[single(u)] ? (n === undefined ? pack.nouns[single(u)][1] : noun(single(u), n)) : u);
/** What someone typed, back to the stored unit when we know it. */
export function unitFrom(text) {
  const s = text.trim(), low = s.toLowerCase();
  if (!s || /^pcs?$/.test(low)) return s ? 'pcs' : '';
  for (const k in pack.units) if (low === k.toLowerCase() || low === pack.units[k].toLowerCase()) return k;
  for (const k in pack.nouns) if (pack.nouns[k].some((w) => w.toLowerCase() === low)) return { piece: 'pcs', box: 'boxes', bunch: 'bunches' }[k] || k + 's';
  return s;
}

/* ---------- numbers and dates ---------- */
export const fmt = (n) => (Math.round(n * 100) / 100).toLocaleString(locale, { useGrouping: false });
/** Money: whole amounts stay short, the rest always shows two decimals. */
export const fmtMoney = (n) => { const v = Math.round(n * 100) / 100; return v.toLocaleString(locale, Number.isInteger(v) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
export const monthName = (d) => new Intl.DateTimeFormat(locale, { month: 'long' }).format(d);
/** A month in one letter, for the bars. Where one letter says nothing, its number. */
export const letter = (at, name) => { const d = new Date(at + 864e5 * 14); return /^(zh|hi|ar|ary)$/.test(code) ? String(d.getMonth() + 1) : cap(name).slice(0, 1); };
export const dayName = (at) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(at);
export const whenName = (at) => (new Date(at).toDateString() === new Date().toDateString() ? new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(at) : dayName(at));
export const clock = () => new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(new Date()).replace(/\s?[^\d:.\s]+$/u, '');
export const cap = (s) => s.charAt(0).toLocaleUpperCase(locale) + s.slice(1);
