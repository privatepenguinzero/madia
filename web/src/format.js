// Display formatting shared by every screen: temperature unit, line breaks, small formatters.
import { I18N } from './i18n.js';

// ---------- temperature unit ----------
// Everything is stored and computed in °C. The conversion happens only on the screen (watchText below)
// and in temperature inputs (app/inputs.js), never in the data: saved runs, diary entries and recipe
// links keep °C, so switching unit later shows them right.
export const Units = (() => {
  let u = 'C'; try { u = localStorage.getItem('madia.units') === 'F' ? 'F' : 'C'; } catch {}
  const r1 = (x) => Math.round(x * 10) / 10;
  return {
    get f() { return u === 'F'; },
    set(v) {
      u = v === 'F' ? 'F' : 'C'; try { localStorage.setItem('madia.units', u); } catch {}
      location.reload();
    },
    out: (c) => (u === 'F' ? Math.round(c * 9 / 5 + 32) : c),
    in: (x) => (u === 'F' ? r1((x - 32) * 5 / 9) : x),
    step: (d) => (u === 'F' ? Math.sign(d) * Math.max(1, Math.round(Math.abs(d) * 1.8)) : d),
    // "27 °C", "250-280 °C", "4,5 °C" → °F; a lone "°C" label → "°F". Idempotent.
    // "°C" followed by U+2060 marks a difference ("lower by 15-20 °C"): ×1.8, no +32.
    text: (t) => (u !== 'F' || t.indexOf('°C') < 0 ? t : t
      .replace(/(-?\d+(?:[.,]\d+)?)(?:(\s*[-–]\s*)(-?\d+(?:[.,]\d+)?))?([\s ]*)°C(⁠?)/g, (m, a, sep, b, sp, d) => {
        const f = (x) => Math.round(Number(x.replace(',', '.')) * 9 / 5 + (d ? 0 : 32));
        return b != null ? `${f(a)}${sep}${f(b)}${sp}°F` : `${f(a)}${sp}°F`;
      })
      .replace(/°C/g, '°F')),
  };
})();

// ---------- line breaks ----------
// No odd line breaks: keep a number with its unit (65 %, 27 °C, 250 g, 10 h), a short word with the
// number after it (sale 2,5 %, W 240), "4 × 250" together, and "·" with the word before it. Idempotent.
const NB = ' ';
export const glue = (t) => t
  .replace(/(\d)[ \t](?=(?:%|°|g\b|kg\b|h\b|min\b|ml\b|l\b))/gu, '$1' + NB)
  .replace(/[ \t]×[ \t]/g, NB + '×' + NB)
  .replace(/((?:^|[\s(])\p{L}{1,6})[ \t](?=\d)/gu, '$1' + NB)
  .replace(/[ \t]·[ \t]/g, NB + '· ');

// The screen pass: every text node under root (now and whenever it changes) gets the unit and the
// line-break rules. It works on the DOM on purpose: it is the one place where text is only shown,
// so stored data stays in °C. Form fields (textarea, inputs) are never touched.
export function watchText(root) {
  const node = (n) => { const t = n.nodeValue, g = glue(Units.text(t)); if (g !== t) n.nodeValue = g; };
  const tree = (r) => {
    if (r.nodeType === 3) { if (!r.parentElement || !r.parentElement.closest('script,style,textarea')) node(r); return; }
    if (r.nodeType !== 1 || r.closest('script,style,textarea')) return;
    const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) if (!n.parentElement.closest('script,style,textarea')) node(n);
  };
  tree(root);
  new MutationObserver((ms) => { for (const m of ms) { if (m.type === 'characterData') tree(m.target); else m.addedNodes.forEach(tree); } })
    .observe(root, { subtree: true, childList: true, characterData: true });
}

// ---------- small formatters ----------
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Links from data/ and backup files (sources, flour sheets) open only if they are http(s): never javascript: or data:.
export const safeUrl = (u) => (/^https?:\/\/[^\s]+$/i.test(String(u || '').trim()) ? String(u).trim() : '');
// A number from stored or imported data, or the fallback: never a string that could carry markup.
export const fin = (x, d = 0) => { const n = typeof x === 'string' && x.trim() === '' ? NaN : Number(x); return Number.isFinite(n) ? n : d; };
export const num = (x) => String(x).replace('.', I18N.dec);
export const fmtPct = (p) => num(p < 1 ? p.toFixed(2) : p.toFixed(1)).replace(/[.,]0+$/, '') + '%';
export const hm = (ms) => I18N.time(ms);
export const $ = (id) => document.getElementById(id);
