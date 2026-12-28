// Languages. The words live in lang/<code>.json; to add a language, add that file and one line here.
import { GB, British } from './local.js';
// in the order of their own names: Latin letters first, then the others
export const LANGS = { id: 'Bahasa Indonesia', arl: 'Darija', de: 'Deutsch', en: 'English', es: 'Español', fr: 'Français', it: 'Italiano', nl: 'Nederlands', pt: 'Português', tr: 'Türkçe', ru: 'Русский', ar: 'العربية', ary: 'الدارجة', hi: 'हिन्दी', zh: '中文', ja: '日本語' };
const HOME = { ary: 'ar-MA', arl: 'fr-MA', pt: 'pt-BR' }; // which country's month names to use when the phone does not say

let pack = { words: {}, shelves: {}, colours: [], units: {}, nouns: {}, names: {} };
let code = '', locale = 'en-GB';

const wanted = () => (navigator.languages?.length ? navigator.languages : [navigator.language || 'en']);
const pick = (choice) => (LANGS[choice] ? choice : wanted().map((l) => l.slice(0, 2).toLowerCase()).find((l) => LANGS[l]) || 'en');

let base = null, region = '';
/** English has two sets of words: the one of the country is used. */
export function wordsOf(country) {
  const next = code === 'en' && British(country) ? 'gb' : '';
  if (!base || next === region) return false;
  region = next;
  pack = next ? { ...base, names: { ...base.names, ...GB.names }, words: { ...base.words, ...GB.words }, nouns: { ...base.nouns, ...GB.nouns } } : base;
  return true;
}
/** Load a language: a code from LANGS, or 'auto' for the one the phone uses. */
export async function useLang(choice) {
  const next = pick(choice);
  if (next === code) return false;
  const get = async (c) => { const r = await fetch(`lang/${c}.json`); if (!r.ok) throw new Error(c); return r.json(); };
  let data, got = next;
  try { data = await get(next); } catch { if (code) return false; got = 'en'; data = await get('en'); }
  if (pick(choice) !== next) return false;
  pack = data; base = data; region = ''; code = got;
  locale = wanted().find((l) => l.slice(0, 2).toLowerCase() === code && l.length > 3) || HOME[code] || (code === 'en' ? 'en-GB' : code);
  if (code === 'ary') locale = 'ar-MA'; // the everyday month names of Morocco
  locale = new Intl.Locale(locale, { numberingSystem: 'latn' }).toString();
  document.documentElement.lang = code === 'arl' ? 'ary-Latn' : code;
  document.documentElement.dir = code.slice(0, 3) !== 'arl' && code.startsWith('ar') ? 'rtl' : 'ltr';
  return true;
}
export const lang = () => code;
/** What a language is called in the present one. Nothing when it would say the same twice. */
export function langName(k) {
  if (k === code) return '';
  const say = (c) => new Intl.DisplayNames([locale], { type: 'language' }).of(c);
  try { let n = say({ arl: 'ary' }[k] || k); if (/^ary$/i.test(n)) n = `${say('ar')} (${countryName('MA')})`; return n === k || n === LANGS[k] ? '' : cap(n) + (k === 'arl' ? ', abc' : ''); } catch { return ''; }
}

/** Which form of a word goes with a number, by the habits of each language: one, some, and in Russian many. */
const form = (n) => {
  if (code === 'ru') { if (!Number.isInteger(n)) return 1; const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? 0 : d >= 2 && d <= 4 && (h < 12 || h > 14) ? 1 : 2; }
  return Number(code.startsWith('ar') ? n >= 3 && n <= 10 : code === 'fr' ? n >= 2 : !(n > 0 && n <= 1));
};
const shape = (words, n) => words[Math.min(form(n), words.length - 1)];

/** A sentence, with {holes} filled. "one || many" picks by `n`. */
export function t(key, holes = {}) {
  let s = pack.words[key] ?? key;
  if (s.includes('||')) s = shape(s.split('||'), holes.n).trim();
  return s.replace(/\{(\w+)\}/g, (_, k) => holes[k] ?? '');
}
export const shelfName = (s) => pack.shelves[s] || s;
export const colourName = (k) => pack.colours[k] || '';
export const deviceName = (k) => pack.devices?.[k] || k;
export const nameOf = (id) => pack.names[id];

/* ---------- units: stored in English, shown in the chosen language ---------- */
const single = (u) => (u === 'pcs' ? 'piece' : u === 'boxes' ? 'box' : u === 'bunches' ? 'bunch' : String(u).replace(/s$/, ''));
export const noun = (word, n = 1) => (pack.nouns[word] ? shape(pack.nouns[word], n) : word);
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
// making a formatter is slow, so each one is made once
const made = new Map();
const maker = (key, make) => { const k = `${locale}|${key}`; if (!made.has(k)) made.set(k, make()); return made.get(k); };
export const fmt = (n) => maker('n', () => new Intl.NumberFormat(locale, { useGrouping: false })).format(Math.round(n * 100) / 100);
/** Money: whole amounts stay short, the rest always shows two decimals. */
export const fmtMoney = (n, sign = '') => { const v = Math.round(n * 100) / 100; const whole = Number.isInteger(v) && (v >= 1000 || !/[$£€]/.test(sign)); return maker(whole ? 'm' : 'm2', () => new Intl.NumberFormat(locale, whole ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })).format(v); };
/** With its sign where people of this language write it: £5, $5, 5 €, 5 DH. */
export const withSign = (n, sign) => (/^\p{L}+$/u.test(sign) || !(sign.includes('$') || /^(en|zh|ja|hi|pt)$/.test(code)) ? `${fmtMoney(n, sign)} ${sign}` : `${/\p{L}$/u.test(sign) ? sign + ' ' : sign}${fmtMoney(n, sign)}`);
export const monthName = (d) => maker('month' + d.getMonth(), () => new Intl.DateTimeFormat(locale, { month: 'long' }).format(d));
/** A month in a few letters. */
export const monthShort = (at, name) => { if (/^(zh|ja|hi|ar|ary)$/.test(code)) return letter(at, name) + (/zh|ja/.test(code) ? '月' : ''); return cap(name).length <= 5 ? cap(name) : cap(name).slice(0, 3); };
/** A month in one letter, for the bars. Where one letter says nothing, its number. */
export const letter = (at, name) => { const d = new Date(at + 864e5 * 14); return /^(zh|ja|hi|ar|ary)$/.test(code) ? String(d.getMonth() + 1) : cap(name).slice(0, 1); };
export const dayName = (at) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(at);
export const whenName = (at) => (new Date(at).toDateString() === new Date().toDateString() ? new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(at) : dayName(at));
export const clock = () => new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(new Date()).replace(/\s?[^\d:.\s]+$/u, '');
export const cap = (s) => s.charAt(0).toLocaleUpperCase(locale) + s.slice(1);
/** A country in the chosen language. */
export const countryName = (c) => { try { return new Intl.DisplayNames([locale], { type: 'region' }).of(c) || c; } catch { return c; } };
export const longDate = (at) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(at);
export const dayAt = (at) => { const d = Math.round((new Date(new Date().toDateString()) - new Date(new Date(at).toDateString())) / 864e5); return d === 0 ? t('today') : d === 1 ? t('yesterday') : dayName(at); };
