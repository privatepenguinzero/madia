// i18n: Italian source strings are the keys; other languages live in lang/<code>.js
// (export default { 'testo italiano {x}': 'translation {x}', ... }), loaded on demand by loadLang().
// Language: saved choice, else the phone's language, else Italian. Changing it reloads the app.

export const LANGS = [['it', 'Italiano'], ['en', 'English'], ['fr', 'Français'], ['de', 'Deutsch'], ['es', 'Español']];
const LOCALE = { it: 'it-IT', en: 'en-GB', fr: 'fr-FR', de: 'de-DE', es: 'es-ES' };
const KEY = 'madia.lang';
const browser = typeof document !== 'undefined';
let lang = null;
try { lang = localStorage.getItem(KEY); } catch {}
if (!lang && browser) {
  const nav = (navigator.languages || [navigator.language || 'it']).map((l) => String(l).slice(0, 2).toLowerCase());
  lang = nav.find((l) => LOCALE[l]) || 'it';
}
if (!LOCALE[lang]) lang = 'it';

let dict = null;
// The dictionary of the chosen language, fetched as its own small file (only that one is downloaded).
export async function loadLang() {
  if (lang === 'it' || dict) return;
  try {
    // Its own unhashed file next to the bundle (assets/lang/<code>.js), outside the bundle on purpose.
    const m = await import(new URL(`assets/lang/${lang}.js`, document.baseURI).href);
    dict = m.default;
  } catch { /* offline on a first visit in another language: Italian until the next start */ }
}

const fill = (s, p) => (p ? s.replace(/\{(\w+)\}/g, (m, k) => (p[k] != null ? p[k] : m)) : s);
// Tooling (scripts/i18n.mjs): sees every string the code asks to translate.
let recorder = null;
export function record(fn) { recorder = fn; }
export function t(s, p) {
  if (recorder) recorder(s);
  return fill((dict && dict[s]) || s, p);
}
function setLang(l) {
  try { localStorage.setItem(KEY, l); } catch {}
  location.reload();
}
// Static HTML: every text node and placeholder/aria-label/title whose Italian text is in the dictionary.
function applyAll() {
  document.documentElement.lang = lang;
  const d = dict; if (!d) return;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentNode && /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) {
    const v = n.nodeValue, k = v.replace(/\s+/g, ' ').trim();
    if (k && d[k]) n.nodeValue = v.replace(/^(\s*)[\s\S]*?(\s*)$/, (m, a, b) => a + d[k] + b);
  }
  for (const el of document.querySelectorAll('[placeholder],[aria-label],[title]')) {
    for (const at of ['placeholder', 'aria-label', 'title']) { const v = el.getAttribute(at); if (v && d[v.trim()]) el.setAttribute(at, d[v.trim()]); }
  }
  const tt = document.querySelector('title'); if (tt && d[tt.textContent.trim()]) tt.textContent = d[tt.textContent.trim()];
}
// Clock: 24 h or 12 h (AM/PM). Saved choice, else what the phone uses.
const CKEY = 'madia.clock';
let clock = null;
try { clock = localStorage.getItem(CKEY); } catch {}
const devH12 = (() => { try { return /^h1[12]$/.test(new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hourCycle || ''); } catch { return false; } })();
const h12 = () => (clock === '12' ? true : clock === '24' ? false : devH12);
function time(ms) {
  if (!h12()) return new Date(ms).toLocaleTimeString(LOCALE[lang], { hour: '2-digit', minute: '2-digit', hour12: false });
  return new Date(ms).toLocaleTimeString(LOCALE[lang], { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/^0(\d)/, '$1');   // some locales pad: 8:00 AM, not 08:00 AM
}
function setClock(v) {
  v = v === '12' ? '12' : '24';
  if (v === (h12() ? '12' : '24') && clock) return;
  try { localStorage.setItem(CKEY, v); } catch {}
  location.reload();
}

export const I18N = {
  t, setLang, applyAll, LANGS, time, setClock,
  get hour12() { return h12(); },
  get deviceHour12() { return devH12; },
  get lang() { return lang; },
  get locale() { return LOCALE[lang]; },
  get dec() { return lang === 'en' ? '.' : ','; },
};
export { t as T };
