// Rise curve on the times card.
import * as E from '../engine.js';
import { I18N, T } from '../i18n.js';
import { $, esc, hm, num } from '../format.js';
import { state } from './state.js';
import { when } from './time.js';


// Rise curve, drawn at the real pixel size (round dots on any screen): fermentation progress from
// start to bake, the area and line coloured by where the dough is (room, warm, cool, preferment,
// fridge), a phase strip with symbols underneath, the oven at the end, faint midnight lines.
// Pointer or finger on the chart: a cursor with time, phase, dough temperature and the next step.
export const PH = {
  fridge: { c: '#7DB2DE', ic: 'M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9', name: T('Frigo') },
  pref: { c: '#9CC79A', ic: 'M8 4h8M9 4v3l-3 3v9a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-9l-3-3V4M6 13h12', name: '' },
  cool: { c: '#8CC6C0', ic: 'M10 14V5a2 2 0 1 1 4 0v9a4 4 0 1 1-4 0zM12 17v-4', name: T('Ambiente fresco') },
  room: { c: '#E3A857', ic: 'M4 11l8-7 8 7M6 9.5V20h12V9.5', name: T('Ambiente') },
  warm: { c: '#F08A4B', ic: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4', name: T('Al caldo') },
  oven: { c: '#E8553A', ic: 'M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 0 2 1 3 2 3 0-3-1-5.5.5-8z', name: T('Forno') },
};
export const phaseOf = (pt) => {
  if (pt.env == null) return pt.cold ? 'fridge' : 'room';   // runs saved before 1.49
  if (pt.env < 10) return 'fridge';
  if (pt.tag === 'biga' || pt.tag === 'poolish') return 'pref';
  return pt.env < 19 ? 'cool' : pt.env >= 25 ? 'warm' : 'room';
};
export const prefName = (tag) => (tag === 'biga' ? T('Biga') : T('Poolish'));
export const phaseText = (k, pt) => {
  const t = pt.env != null ? num(Math.round(pt.env * 10) / 10) : null;
  if (k === 'fridge') return t ? T('In frigo a {t} °C', { t }) : T('In frigo');
  if (k === 'pref') return T('{x} a {t} °C', { x: prefName(pt.tag), t });
  if (pt.tag === 'rest') return T('Riposo a {t} °C', { t });
  if (k === 'warm') return T('Al caldo, {t} °C', { t });
  if (k === 'cool') return T('Ambiente fresco, {t} °C', { t });
  return t ? T('A temperatura ambiente, {t} °C', { t }) : T('A temperatura ambiente');
};
export const svgIc = (k, x, y, s) => `<g transform="translate(${x - s / 2} ${y - s / 2}) scale(${s / 24})"><path d="${PH[k].ic}" fill="none" stroke="currentColor" stroke-width="${24 / s * 1.25}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
export let curveArgs = null;
// Rise and phase at this moment (the live hero dough), null outside the curve.
let nowAt = () => null;
export const vNow = () => nowAt();
const emit = (d) => window.dispatchEvent(new CustomEvent('madia:curve', { detail: d }));
let lastShape = '';
export function renderCurve(res, run) {
  const box = $('curve'), leg = $('curveLegend'); if (!box) return;
  curveArgs = [res, run];
  const c = res && !res.error && res.curve;
  if (!c || c.length < 2) { box.replaceChildren(); leg.replaceChildren(); nowAt = () => null; emit(null); return; }
  const W = Math.max(200, Math.round(box.clientWidth || 320)), H = 122;
  const L = 2, R = W - 30, TOP = 10, BASE = 84, TY = 94, TH = 20;
  const t0 = c[0].t, t1 = c[c.length - 1].t;
  const x = (t) => L + ((t - t0) / (t1 - t0)) * (R - L), y = (v) => BASE - v * (BASE - TOP);
  const flat = !c.some((pt) => pt.v > 0);
  const f1 = (n) => n.toFixed(1);
  let d = ''; c.forEach((pt, i) => { d += `${i ? 'L' : 'M'}${f1(x(pt.t))} ${f1(y(pt.v))}`; });
  const area = `${d}L${f1(R)} ${BASE}L${L} ${BASE}Z`;
  // phases: consecutive points with the same kind and temperature
  const groups = [];
  c.forEach((pt, i) => {
    const k = phaseOf(pt), g = groups[groups.length - 1], env = pt.env == null ? null : Math.round(pt.env * 2) / 2;
    if (g && g.k === k && g.env === env && g.tag === pt.tag) g.b = pt.t;
    else { if (g) g.b = pt.t; groups.push({ k, env, tag: pt.tag, a: g ? g.b : pt.t, b: pt.t, pt }); }
  });
  const uid = 'cv' + Math.random().toString(36).slice(2, 7);
  let defs = '', fills = '', lines = '', track = '';
  groups.forEach((g, i) => {
    const xa = x(g.a), xb = x(g.b), w = Math.max(0, xb - xa), col = PH[g.k].c;
    defs += `<clipPath id="${uid}c${i}"><rect x="${f1(xa)}" y="0" width="${f1(w + 0.5)}" height="${BASE + 1}"/></clipPath>
      <linearGradient id="${uid}g${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".5"/><stop offset="1" stop-color="${col}" stop-opacity=".06"/></linearGradient>`;
    fills += `<path d="${area}" fill="url(#${uid}g${i})" clip-path="url(#${uid}c${i})"/>`;
    lines += `<path d="${d}" fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" clip-path="url(#${uid}c${i})"/>`;
    const gap = i ? 1.5 : 0, rw = w - gap;
    if (rw > 1) {
      track += `<rect x="${f1(xa + gap)}" y="${TY}" width="${f1(rw)}" height="${TH}" rx="6" fill="${col}" opacity=".9"/>`;
      const label = g.k === 'pref' ? `${prefName(g.tag)} ${num(g.env)}°` : g.env != null ? `${num(g.env)}°` : '';
      const cx = xa + gap + rw / 2, cy = TY + TH / 2, lw = label.length * 6.2;
      if (rw >= lw + 26) track += `<g color="#21180F">${svgIc(g.k, cx - lw / 2 - 2, cy, 13)}<text x="${f1(cx - lw / 2 + 7)}" y="${cy + 4}" font-size="11.5" font-weight="700" fill="#21180F">${esc(label)}</text></g>`;
      else if (rw >= 18) track += `<g color="#21180F">${svgIc(g.k, cx, cy, 13)}</g>`;
    }
  });
  // oven at the end
  track += `<rect x="${R + 6}" y="${TY}" width="22" height="${TH}" rx="6" fill="${PH.oven.c}"/><g color="#FFF6EE">${svgIc('oven', R + 17, TY + TH / 2, 14)}</g>
    <line x1="${f1(R)}" x2="${f1(R)}" y1="${TOP - 4}" y2="${TY - 3}" stroke="${PH.oven.c}" stroke-width="1.5" stroke-dasharray="2 3" opacity=".8"/>`;
  // midnights with the day name
  let nights = '';
  const m = new Date(t0); m.setHours(24, 0, 0, 0);
  for (let t = m.getTime(), n = 0; t < t1 && n < 8; n++) {
    const xm = x(t), day = new Date(t).toLocaleDateString(I18N.locale, { weekday: 'short' }).replace('.', '');
    nights += `<line x1="${f1(xm)}" x2="${f1(xm)}" y1="0" y2="${TY + TH}" stroke="currentColor" stroke-opacity=".18" stroke-dasharray="1 3"/><text x="${f1(xm + 4)}" y="8" font-size="10" fill="currentColor" fill-opacity=".55">${esc(day)}</text>`;
    const nx = new Date(t); nx.setDate(nx.getDate() + 1); t = nx.getTime();
  }
  const vAt = (t) => { let k = c.findIndex((pt) => pt.t >= t); if (k <= 0) return k === 0 ? c[0].v : c[c.length - 1].v; const a = c[k - 1], b = c[k]; return a.v + (b.v - a.v) * ((t - a.t) / (b.t - a.t || 1)); };
  const ptAt = (t) => { let k = c.findIndex((pt) => pt.t >= t); return c[k < 0 ? c.length - 1 : k]; };
  nowAt = () => { const t = Date.now(); return t > t0 && t < t1 ? { v: vAt(t), k: phaseOf(ptAt(t)) } : null; };
  const steps = (res.timeline || []).map((st, k) => [st, k]).filter(([st]) => st.t >= t0 && st.t <= t1);
  const dots = steps.map(([st, k]) => {
    const done = run && run.done && run.done[k], here = run && k === run.idx, col = PH[phaseOf(ptAt(st.t))].c;
    return `<circle cx="${f1(x(st.t))}" cy="${f1(y(vAt(st.t)))}" r="${here ? 5.5 : 4}" fill="${done ? col : 'currentColor'}" stroke="${here ? 'var(--accent)' : col}" stroke-width="${here ? 2.5 : 2}"/>`;
  }).join('');
  const now = Date.now();
  const nowM = now > t0 && now < t1 ? `<line x1="${f1(x(now))}" x2="${f1(x(now))}" y1="${TOP - 6}" y2="${TY + TH}" stroke="${run && run.paused ? 'var(--muted)' : 'var(--accent)'}" stroke-width="2" stroke-dasharray="3 3"/>` : '';
  const future = run && now > t0 && now < t1 ? `<rect x="${f1(x(now))}" y="0" width="${f1(R - x(now))}" height="${BASE}" class="cv-dim"/>` : '';
  box.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>${defs}</defs>
    ${nights}${fills}${future}${lines}${track}${nowM}${dots}
    <g class="cv-cur" visibility="hidden"><line y1="${TOP - 6}" y2="${TY + TH}" stroke="currentColor" stroke-width="1.5"/><circle r="6" fill="none" stroke="currentColor" stroke-width="2.5"/></g></svg>
    <div class="cv-tip" hidden></div>`;
  // The curve draws itself left to right when the plan's shape changes (not on resize or a small tweak).
  const shape = `${groups.map((g) => g.k).join()}|${c.length}|${t1 - t0}`;
  if (shape !== lastShape) { lastShape = shape; box.classList.remove('draw'); void box.offsetWidth; box.classList.add('draw'); }
  // legend: only the phases that appear, then the steps and a hint
  const kinds = [...new Set(groups.map((g) => g.k + (g.k === 'pref' ? ':' + g.tag : '')))];
  const ico = (k, col) => `<svg viewBox="0 0 24 24" aria-hidden="true" style="color:${col}"><path d="${PH[k].ic}"/></svg>`;
  leg.innerHTML = kinds.map((kk) => { const [k, tag] = kk.split(':'); return `<span>${ico(k, PH[k].c)}${esc(k === 'pref' ? prefName(tag) : PH[k].name)}</span>`; }).join('')
    + `<span>${ico('oven', PH.oven.c)}${esc(PH.oven.name)}</span><span><i class="lg-dot"></i>${esc(T('passaggi'))}</span>`;
  // pointer / finger: cursor and details
  const svg = box.querySelector('svg'), cur = svg.querySelector('.cv-cur'), tip = box.querySelector('.cv-tip');
  const cl = cur.querySelector('line'), cc = cur.querySelector('circle');
  const ovenLbl = (E.OVENS[state.oven] || E.OVENS.casa).label;
  // Velocity tilt: the bubble swings with how fast you drag, then rights itself.
  let lastX = null, lastT = 0, tiltT = 0;
  function tilt(px) {
    const now = performance.now();
    if (lastX !== null && now - lastT < 120) tip.style.rotate = Math.max(-9, Math.min(9, -(px - lastX) / Math.max(8, now - lastT) * 7)).toFixed(1) + 'deg';
    lastX = px; lastT = now;
    clearTimeout(tiltT); tiltT = setTimeout(() => { tip.style.rotate = '0deg'; }, 90);
  }
  function show(px) {
    let html, cxp;
    if (px > R + 2) {   // on the oven
      cxp = R; cur.setAttribute('visibility', 'hidden');
      html = `<b>${esc(when(t1))}</b><span class="cv-ph">${ico('oven', PH.oven.c)}${esc(T('Infornata'))} · ${esc(ovenLbl)}</span>`;
      emit({ v: vAt(t1), t: t1, k: 'oven' });
    } else {
      let t = t0 + (Math.max(L, Math.min(R, px)) - L) / (R - L) * (t1 - t0), snap = null;
      for (const [st] of steps) if (Math.abs(x(st.t) - px) < 12 && (!snap || Math.abs(x(st.t) - px) < Math.abs(x(snap.t) - px))) snap = st;
      if (snap) t = snap.t;
      const pt = ptAt(t), k = phaseOf(pt), v = vAt(t);
      emit({ v, t, k });
      cxp = x(t);
      cl.setAttribute('x1', f1(cxp)); cl.setAttribute('x2', f1(cxp));
      cc.setAttribute('cx', f1(cxp)); cc.setAttribute('cy', f1(y(v)));
      cur.setAttribute('visibility', 'visible');
      const nextSt = steps.map(([st]) => st).find((st) => st.t > t + 60000);
      html = `<b>${esc(when(t))}</b><span class="cv-ph">${ico(k, PH[k].c)}${esc(phaseText(k, pt))}</span>`
        + (flat || pt.td == null ? '' : `<span>${esc(T('Impasto circa {t} °C', { t: num(Math.round(pt.td)) }))}</span>`)
        + (snap ? `<span class="cv-st">● ${esc(snap.title)}</span>` : nextSt ? `<span class="cv-nx">${esc(T('Poi: {x} alle {h}', { x: nextSt.title, h: hm(nextSt.t) }))}</span>` : '');
    }
    tip.innerHTML = html; tip.hidden = false; tilt(px);
    const tw = tip.offsetWidth;
    tip.style.left = Math.max(0, Math.min(W - tw, cxp - tw / 2)) + 'px';
  }
  const hide = () => { tip.hidden = true; cur.setAttribute('visibility', 'hidden'); emit(null); };
  let hideT = null;
  const pos = (e) => e.clientX - svg.getBoundingClientRect().left;
  box.onpointerdown = (e) => { clearTimeout(hideT); if (e.pointerType !== 'mouse') box.setPointerCapture(e.pointerId); show(pos(e)); };
  box.onpointermove = (e) => { if (e.pointerType === 'mouse' || box.hasPointerCapture(e.pointerId)) show(pos(e)); };
  box.onpointerup = box.onpointercancel = (e) => { if (e.pointerType !== 'mouse') { clearTimeout(hideT); hideT = setTimeout(hide, 2500); } };
  box.onpointerleave = (e) => { if (e.pointerType === 'mouse') hide(); };
  // a tap on the chart shows details instead of opening the times sheet
  box.onclick = (e) => { e.stopPropagation(); e.preventDefault(); };
}

export function init() {
  if (window.ResizeObserver) {
    let rw = 0;
    new ResizeObserver((en) => { const w = Math.round(en[0].contentRect.width); if (w && w !== rw) { rw = w; if (curveArgs) renderCurve(...curveArgs); } }).observe($('curve'));
  }

}
