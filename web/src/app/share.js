// Calendar file, recipe links (the whole recipe in the URL), QR code, toasts.
import * as E from '../engine.js';
import { T } from '../i18n.js';
import { $, esc } from '../format.js';
import { openDialog } from '../dialogs.js';
import { ImpastiApp } from '../app.js';

import { defaultTimes, last, productDefaults, save, state } from './state.js';

import { showTab } from './view.js';

// ---------- calendar & share ----------
export const icsDate = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
export const icsEsc = (s) => s.replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
export function fold(line) {
  const out = []; let s = line;
  while (s.length > 72) { out.push(s.slice(0, 72)); s = ' ' + s.slice(72); }
  out.push(s); return out.join('\r\n');
}
// events: [{ t, title, text }]; name goes in front of every title.
export function buildIcs(events, name) {
  const stamp = icsDate(Date.now());
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//impasti//IT', 'CALSCALE:GREGORIAN'];
  events.forEach((s, i) => {
    lines.push('BEGIN:VEVENT', `UID:${s.t}-${i}@impasti`, `DTSTAMP:${stamp}`,
      `DTSTART:${icsDate(s.t)}`, `DTEND:${icsDate(s.t + 15 * 60000)}`,
      fold(`SUMMARY:${icsEsc(name + ' · ' + s.title)}`), fold(`DESCRIPTION:${icsEsc(s.text)}`),
      'BEGIN:VALARM', 'ACTION:DISPLAY', fold(`DESCRIPTION:${icsEsc(s.title)}`), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
export async function exportIcs(events = last.timeline, name = last.product.label) {
  const blob = new Blob([buildIcs(events, name)], { type: 'text/calendar' });
  const file = new File([blob], 'impasto.ics', { type: 'text/calendar' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'La Madia' }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'impasto.ics';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// ---------- recipe link: the whole recipe travels in the URL (?r=), no server ----------
export const b64u = (str) => { const b = new TextEncoder().encode(str); let x = ''; for (const c of b) x += String.fromCharCode(c); return btoa(x).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const unb64u = (s) => { const x = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return new TextDecoder().decode(Uint8Array.from(x, (c) => c.charCodeAt(0))); };
export function recipeLink() {
  const snap = ImpastiApp.snapshot();
  const payload = { v: 1, s: snap, h: Math.round(((state.bake - state.start) / 3.6e6) * 4) / 4 };
  return location.origin + location.pathname + '?r=' + b64u(JSON.stringify(payload));
}
export async function shareRecipe(btnId) {
  const url = recipeLink();
  const txt = T('Ti mando la mia ricetta su La Madia: {d}. Aprila e trovi dosi e tabella di marcia già pronte.', { d: ImpastiApp.describe() });
  if (navigator.share) { try { await navigator.share({ title: 'La Madia', text: txt, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(txt + '\n' + url); if ($(btnId)) $(btnId).textContent = T('Link copiato'); } catch {}
}
// QR code of the recipe link, for a phone next to you (the library loads only when asked).
export function loadQr() {
  return import('../vendor/qrcode.cjs').then((m) => m.default);
}
export async function showQr() {
  let d = $('sheet-qr');
  if (!d) { d = document.createElement('dialog'); d.className = 'sheet'; d.id = 'sheet-qr'; document.body.appendChild(d); d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); }
  let qrcode; try { qrcode = await loadQr(); } catch { return; }
  const q = qrcode(0, 'L'); q.addData(recipeLink(), 'Byte'); q.make();
  d.innerHTML = `<div class="sh-head"><h2>${T('Codice QR')}</h2><button type="button" class="done">${T('Chiudi')}</button></div>
    <div class="qr-box">${q.createSvgTag({ cellSize: 4, margin: 4, scalable: true })}</div>
    <p class="hint">${esc(T('Inquadralo con la fotocamera di un altro telefono: si apre La Madia con questa ricetta, dosi e tabella di marcia comprese.'))}</p>`;
  d.querySelector('.done').onclick = () => d.close();
  openDialog(d);
}
// A link may carry anything: keep only known keys with sane values.
export const SAFE = /^[\w.:-]{0,40}$/;   // ':' for flours written by hand (manual:300); never markup characters
export const okVal = (v) => v === null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v) && v >= -50 && v <= 5000) || (typeof v === 'string' && SAFE.test(v));
export function cleanSnap(x) {
  if (!x || typeof x !== 'object' || typeof x.product !== 'string' || !Object.hasOwn(E.PRODUCTS, x.product)) return null;
  const o = { product: x.product };
  for (const k of SNAP_KEYS) {
    if (k === 'product' || !(k in x)) continue;
    const v = x[k];
    if (k === 'prefPct' || k === 'tPref') {
      if (v && typeof v === 'object') { o[k] = Object.assign({}, state[k]); for (const m of ['biga', 'poolish']) if (Number.isFinite(v[m]) && v[m] >= 0 && v[m] <= 100) o[k][m] = v[m]; }
      continue;
    }
    if (k === 'leaven' && !Object.hasOwn(E.LEAVEN, v)) continue;
    if (k === 'madreType' && !Object.hasOwn(E.MADRE, v)) continue;
    if (k === 'method' && !Object.hasOwn(E.FRICTION, v)) continue;
    if (k === 'oven' && !Object.hasOwn(E.OVENS, v)) continue;
    if (k === 'flourPct2' && !(Number.isFinite(v) && v >= 0 && v <= 100)) continue;
    if (okVal(v)) o[k] = v;
  }
  if (x.pp && typeof x.pp === 'object') {
    const d = productDefaults(x.product), q = {};
    for (const k of Object.keys(d)) if (k !== 'adds' && okVal(x.pp[k]) && typeof x.pp[k] === typeof d[k]) q[k] = x.pp[k];
    if (Array.isArray(x.pp.adds)) q.adds = x.pp.adds.filter((a) => a && typeof a.id === 'string' && Object.hasOwn(E.ADDS, a.id) && Number.isFinite(a.pct) && a.pct >= 0 && a.pct <= 500).slice(0, 30).map((a) => ({ id: a.id, pct: a.pct, where: a.where === 'top' ? 'top' : 'in' }));
    o.pp = q;
  }
  return o;
}
export function importLink() {
  const q = new URLSearchParams(location.search), r = q.get('r');
  if (!r) return;
  history.replaceState(null, '', location.pathname);
  let snap = null, h = 0;
  try { const p = JSON.parse(unb64u(r)); snap = cleanSnap(p && p.s); h = Number(p && p.h); } catch {}
  if (!snap) { toast(T('Questo link ricetta non è valido.')); return; }
  const t = defaultTimes();
  state.start = t.start;
  state.bake = h > 0 && h < 24 * 7 ? t.start + h * 3.6e6 : t.bake;
  ImpastiApp.apply(snap);
  state.tab = 'dosi'; save(); showTab();
  toast(T('Ricetta ricevuta: {d}. Orari calcolati partendo da adesso.', { d: ImpastiApp.describe() }));
}
// action: optional { label, fn }, a button next to the message (e.g. undo); it closes the toast.
export function toast(msg, action) {
  const el = document.createElement('div');
  el.className = 'toast'; el.setAttribute('role', 'status');
  el.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button" class="toast-act">${esc(action.label)}</button>` : ''}<button type="button" class="toast-x" aria-label="${T('Chiudi')}">✕</button>`;
  document.body.appendChild(el);
  const bye = () => {
    if (el.classList.contains('bye')) return;
    el.classList.add('bye');
    el.addEventListener('animationend', () => el.remove(), { once: true });
    setTimeout(() => el.remove(), 400); // with reduced motion there is no animation to end
  };
  el.querySelector('.toast-x').onclick = bye;
  if (action) el.querySelector('.toast-act').onclick = () => { bye(); action.fn(); };
  setTimeout(bye, 9000);
}

// ---------- API for lab.js (guide, diary, saved recipes) ----------
export const SNAP_KEYS = ['product', 'leaven', 'madreType', 'madreKeep', 'prefPct', 'tPref', 'tRoom', 'tNight', 'tFridge', 'fridge', 'yeastType', 'method', 'w', 'protein', 'tFlour', 'flourId', 'flourId2', 'flourPct2', 'oven', 'autolysis', 'tDough', 'hydAuto'];
