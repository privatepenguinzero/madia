import * as E from './engine.js';
import { fmtG } from './engine.js';
import { I18N, T } from './i18n.js';

import { $, esc, fmtPct, hm, num, safeUrl, Units, watchText } from './format.js';
import { openDialog } from './dialogs.js';
import { defineApi } from './boot.js';
import { catIcon, DESC, icon, LEAVEN_INFO, PCATS, setCats, SHORT, trayWeight } from './app/catalog.js';
import { allFlours, flourById, midW, pickFlour, renderFlours, renderPick, setMixPicking, wTxt } from './app/flours.js';
import { renderLibrary } from './app/library.js';
import { runView } from './app/run.js';
import { cleanSnap, importLink, SNAP_KEYS } from './app/share.js';
import { cleanCorrection, firstRun, initState, last, pp, productDefaults, save, state } from './app/state.js';
import { dayName, when } from './app/time.js';
import { build, fill, markSeen, pickProduct, showTab, update } from './app/view.js';
import * as inputs from './app/inputs.js';
import * as menu from './app/menu.js';
import * as view from './app/view.js';
import * as curve from './app/curve.js';
import * as dough from './app/dough.js';
import * as how from './app/how.js';
import * as motion from './app/motion.js';

// The calculator: state, screens and sheets live in app/; this module starts them in order and
// exposes the API the other modules use (guide, wizard, backup, flour sheet…).
export const ImpastiApp = {};

export function init() {
  inputs.initDecimal();
  I18N.applyAll();
  inputs.initClock();
  menu.init();
  setCats();
  initState();
  watchText(document.body);
  view.init();
  curve.init();
  dough.init();
  how.init();
  motion.init();
  // Tab bar: slims to its icons while scrolling down, comes back on the way up or near the top.
  let lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY, d = y - lastY;
    if (Math.abs(d) < 6) return;
    document.documentElement.classList.toggle('tb-min', d > 0 && y > 80);
    lastY = y;
  }, { passive: true });
  defineApi(ImpastiApp, { ready: true,
    markSeen,
    get last() { return last; },
    firstRun,
    state: () => state,
    units: Units,
    // Flours, for the flour sheet (flourinfo.js) and the guided setup.
    flourById: (id) => flourById(id),
    flours: () => allFlours().map((f) => (state.myFlours || []).includes(f) ? Object.assign({ mine: true }, f) : f),
    flourLabel: (f) => wTxt(f),
    isFav: (id) => (state.favFlours || []).includes(id),
    toggleFav: (id) => { const L = state.favFlours || []; state.favFlours = L.includes(id) ? L.filter((x) => x !== id) : L.concat(id); save(); if (state.tab === 'dispensa' && state.pantry === 'farine') renderLibrary(); renderPick(); },
    // Use a flour (and optionally a style) for the dough, then show the doses.
    useFlour: (id, product) => {
      if (product && E.PRODUCTS[product]) pickProduct(product);
      setMixPicking(false); state.flourId2 = null; pickFlour(id);
      state.tab = 'dosi'; showTab(); save(); window.scrollTo(0, 0);
    },
    // Pick a flour without leaving the page (guided setup); null clears it.
    setFlour: (id) => { setMixPicking(false); state.flourId2 = null; if (id) pickFlour(id); else { state.flourId = null; save(); fill(); update(); renderPick(); } },
    // Blend of two flours with the given share of the second one.
    useBlend: (a, b, pct2) => { state.flourId = a; state.flourId2 = b; state.flourPct2 = pct2; const f = flourById(a); if (f) state.w = midW(f); state.protein = ''; setMixPicking(false); fill(); update(); renderPick(); renderFlours(); },
    describe: () => `${E.PRODUCTS[state.product].label} · ${$('cWhat').textContent} · ${$('cLeaven').textContent.toLowerCase()}`,
    flourName: () => { const f = state.flourId && flourById(state.flourId); const f2 = state.flourId2 && flourById(state.flourId2); return f ? (f.manual ? '' : f.m + ' ') + f.n + (f2 ? ` + ${state.flourPct2}% ${f2.n}` : '') : state.w ? `W ${state.w}` : ''; },
    snapshot: () => { const o = {}; for (const k of SNAP_KEYS) o[k] = JSON.parse(JSON.stringify(state[k] ?? null)); o.pp = JSON.parse(JSON.stringify(pp())); return o; },
    apply: (raw) => {
      // Saved recipes and diary runs may come from a backup file: the same checks as a shared link.
      const snap = cleanSnap(raw);
      if (!snap) return;
      state.blank = false;
      for (const k of SNAP_KEYS) if (k in snap) state[k] = snap[k];
      if (snap.pp) { const q = state.perProduct[snap.product] = Object.assign(productDefaults(snap.product), snap.pp); q.adds = (q.adds || []).filter((a) => Object.hasOwn(E.ADDS, a.id)); }
      fill(); update();
    },
    setCorrection: (c) => { state.correction = cleanCorrection(c); fill(); update(); },
    goTab: (t) => { state.tab = t; save(); showTab(); },
    refresh: () => update(),
    runChanged: () => update(),
    setStart: (ms) => { state.start = ms; fill(); update(); },
    // For the guided setup (wizard.js): change the state, then refresh inputs and plan.
    change: (fn) => { const was = state.product; fn(state, pp()); if (state.product !== was) { state.blank = false; state.perProduct[state.product] = productDefaults(state.product); } fill(); update(); },
    // A style picked in the guided setup (also the one already named in the state while nothing is chosen).
    pickStyle: (p) => { if (E.PRODUCTS[p]) pickProduct(p); },
    get blank() { return !!state.blank; },
    pp: () => pp(),
    cats: () => PCATS, icon, catIcon, short: (p) => SHORT[p], desc: (p) => DESC[p], leavenInfo: LEAVEN_INFO,
    trayWeight,
    openSheet: (name) => { fill(); openDialog($('sheet-' + name)); },
    text: (id) => ($(id) ? $(id).textContent : ''),
    fmtH: E.fmtH,
    fmtG, fmtPct, hm, dayName, esc, safeUrl, num, when, T,
  });

  // ---------- go ----------
  build();
  fill();
  update();
  // "oggi / domani" and the "ora" mark depend on the clock, not only on the plan: recompute when the
  // app comes back to the screen, when the day changes, and every minute (the open schedule).
  let dayKey = new Date().toDateString();
  const refreshClock = () => {
    if (document.visibilityState !== 'visible') return;
    dayKey = new Date().toDateString();
    update();
    window.dispatchEvent(new Event('madia:clock'));
  };
  document.addEventListener('visibilitychange', refreshClock);
  window.addEventListener('pageshow', (e) => { if (e.persisted) refreshClock(); });
  setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    if (new Date().toDateString() !== dayKey) refreshClock();
    else if (state.tab === 'dosi' || runView()) update();   // moves the "ora" mark and the now line
  }, 60000);
  importLink();
}
