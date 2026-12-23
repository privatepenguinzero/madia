// Lab: step-by-step guide with timers and checks, dough diary, saved recipes, PDF export.
// Runs and recipes live in localStorage (backup.js saves them to a file and brings them back).
import { I18N } from './i18n.js';
import * as Engine from './engine.js';
import { openDialog } from './dialogs.js';
import { Inbox } from './inbox.js';
import { PDF } from './pdf.js';
import { collapse, expand, hold } from './app/motion.js';
import { toast } from './app/share.js';
import { ImpastiApp } from './app.js';
import { defineApi } from './boot.js';

export const Lab = {};

export function init() {
  const A = ImpastiApp;
  const U = (A && A.units) || { out: (x) => x, in: (x) => x };
  const $ = (id) => document.getElementById(id);
  const { esc, fmtG, hm, num, when } = A;
  const T = A.T;
  const KEY = 'impasti.lab';

  // Recipes and runs come back from backup files and from older saved states. They are this
  // app's own objects, so the checks are simple: ids made of safe characters, and every field that is
  // a number in a real run is a number (or null) here, whatever was stored. Text fields are escaped
  // where they are shown.
  const ITEM_ID = /^[\w-]{1,64}$/;
  const NUM_KEYS = new Set(['t', 'g', 'pct', 'total', 'created', 'finished', 'tDough', 'waterTemp', 'idx', 'paused', 'shifted', 'v', 'td', 'env', 'rating', 'timerMin', 'd', 'j', 'heldWater']);
  const NUM_MAPS = new Set(['done', 'timerEnd', 'timerNotified', 'measures']);
  const toNum = (v) => (v == null || v === '' ? v : Number.isFinite(Number(v)) ? Number(v) : null);
  function cleanDeep(v, key, depth) {
    if (depth > 8) return null;
    if (Array.isArray(v)) return v.slice(0, 2000).map((x) => cleanDeep(x, key, depth + 1));
    if (v && typeof v === 'object') {
      const o = {};
      for (const [k, x] of Object.entries(v)) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
        o[k] = NUM_MAPS.has(k) && x && typeof x === 'object' && !Array.isArray(x)
          ? Object.fromEntries(Object.entries(x).filter(([i]) => /^\w{1,40}$/.test(i)).map(([i, y]) => [i, toNum(y)]))
          : cleanDeep(x, k, depth + 1);
      }
      return o;
    }
    if (NUM_KEYS.has(key)) return toNum(v);
    return v;
  }
  function cleanItem(kind, x) {
    if (!x || typeof x !== 'object' || Array.isArray(x) || typeof x.id !== 'string' || !ITEM_ID.test(x.id)) return null;
    const o = cleanDeep(x, '', 0);
    if (kind === 'runs') {
      if (!Array.isArray(o.steps)) return null;
      if (!['running', 'done', 'stopped'].includes(o.status)) o.status = 'done';
      if (o.result && typeof o.result === 'object') {
        o.result.rating = Math.max(0, Math.min(5, Math.round(Number(o.result.rating) || 0)));
        if (!['poca', 'giusta', 'troppa'].includes(o.result.ready)) delete o.result.ready;
      } else o.result = null;
      for (const k of ['checked']) if (!o[k] || typeof o[k] !== 'object' || Array.isArray(o[k])) o[k] = {};
      for (const k of NUM_MAPS) if (k !== 'timerNotified' && (!o[k] || typeof o[k] !== 'object' || Array.isArray(o[k]))) o[k] = {};
      if (!Array.isArray(o.sections)) o.sections = [];
      o.sections = o.sections.filter((s) => s && typeof s === 'object').map((s) => ({ ...s, rows: Array.isArray(s.rows) ? s.rows.filter((r) => r && typeof r === 'object') : [] }));
      o.steps = o.steps.filter((st) => st && typeof st === 'object').map((st) => ({ ...st, checks: Array.isArray(st.checks) ? st.checks.filter((c) => typeof c === 'string') : [] }));
    } else if (!o.snap || typeof o.snap !== 'object') return null;
    for (const k of ['title', 'name', 'desc', 'flour']) if (o[k] != null && typeof o[k] !== 'string') o[k] = String(o[k]);
    return o;
  }

  let db = load();
  function load() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch {}
    d = Object.assign({ runs: [], recipes: [], activeId: null }, d && typeof d === 'object' ? d : {});
    if (!Array.isArray(d.runs)) d.runs = [];
    if (!Array.isArray(d.recipes)) d.recipes = [];
    // Runs saved by older versions may miss some fields.
    d.runs = d.runs.filter((r) => r && r.id && Array.isArray(r.steps)).map((r) => cleanItem('runs', Object.assign({ sections: [], idx: 0, done: {}, checked: {}, timerEnd: {}, measures: {}, result: null, title: '', created: Date.now() }, r))).filter(Boolean);
    for (const r of d.runs) delete r.photos;   // photos were dropped on 1/12/2026
    for (const r of d.runs) r.steps = r.steps.map((st) => Object.assign({ checks: [], timerMin: 0, measure: '', title: '', text: '' }, st));
    d.recipes = d.recipes.map((c) => cleanItem('recipes', c)).filter(Boolean);
    if (d.activeId != null && !d.runs.some((r) => r.id === d.activeId)) d.activeId = null;
    return d;
  }
  const saveQuiet = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {} };
  const save = () => { saveQuiet(); if (A.runChanged) A.runChanged(); if (Inbox.ready) Inbox.refresh(); };
  const runById = (id) => db.runs.find((r) => r.id === id);
  const activeRun = () => { const r = db.activeId && runById(db.activeId); return r && r.status === 'running' ? r : null; };

  // Photos were dropped on 1/12/2026: free the space they took on this device.
  try { if (window.indexedDB) indexedDB.deleteDatabase('impasti'); } catch {}

  // ---------- PDF ----------
  const pdfFmt = () => ({ g: A.fmtG, pct: A.fmtPct, total: T('Totale'), schedule: T('Tabella di marcia'), notes: T('Note') });
  const relTime = (t, t0) => { const m = Math.round((t - t0) / 60000), h = Math.floor(m / 60); return '+' + (h ? h + ' h' + (m % 60 ? ' ' + (m % 60) + "'" : '') : (m % 60) + "'"); };
  // The dough on screen right now (Dosi / Marcia), with its real dates and times.
  function planDough(title) {
    const L = A.last;
    return {
      title: title || A.describe(), sub: [A.flourName(), T('Impasto finito a {t} °C', { t: L.tDough }) + ' · ' + T('Acqua a {t} °C', { t: Math.round(Math.min(35, Math.max(4, L.waterTemp))) })],
      sections: L.sections, steps: L.timeline.map((s) => ({ when: dayShort(s.t) + ' ' + hm(s.t), title: s.title, text: s.text })),
    };
  }
  const dayShort = (t) => new Date(t).toLocaleDateString(I18N.locale, { weekday: 'short', day: 'numeric', month: 'short' });
  function runDough(r) {
    const res = r.result;
    return {
      title: r.title, sub: [when(r.created) + (r.flour ? ' · ' + r.flour : ''), res ? `${T('Voto')}: ${res.rating || 0}/5${res.ready ? ' · ' + READY[res.ready] : ''}` : r.status === 'stopped' ? T('interrotta') : ''],
      sections: r.sections, steps: r.steps.map((s, i) => ({ when: dayShort(s.t) + ' ' + hm(s.t), title: s.title, text: r.done[i] ? T('fatto alle {h}', { h: hm(r.done[i]) }) : '' })),
      notes: res && res.notes,
    };
  }
  async function pdfPlan() {
    if (!A.last || A.last.error || !PDF.ready) return;
    const D = PDF.doc(); PDF.dough(D, planDough(), pdfFmt());
    await PDF.save(D.blob(), PDF.fileName(A.last.product.label));
  }
  async function pdfRun(r) {
    const D = PDF.doc(); PDF.dough(D, runDough(r), pdfFmt());
    await PDF.save(D.blob(), PDF.fileName(r.title));
  }
  // All saved recipes and the whole diary in one file (readable even without the app).
  // Every finished or stopped bake as a spreadsheet .
  function csvRuns() {
    const q = (v) => { let x = String(v ?? ''); if (typeof v !== 'number') x = x.replace(/^(\s*[=+\-@\t\r])/, "'$1"); return /[";\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };   // no spreadsheet formulas from text
    const head = [T('Data'), T('Ricetta'), T('Farina'), T('Stato'), T('Voto'), T('Lievitazione'), T('Note')];
    const rows = db.runs.filter((r) => r.status !== 'running').map((r) => [
      new Date(r.created).toISOString().slice(0, 16).replace('T', ' '), r.title, r.flour || '',
      r.status === 'stopped' ? T('interrotta') : T('finita'), r.result ? r.result.rating || '' : '', r.result && r.result.ready ? READY[r.result.ready] : '', r.result ? r.result.notes || '' : '']);
    const csv = '\ufeff' + [head, ...rows].map((r) => r.map(q).join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'la-madia-prove.csv'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  async function pdfAll() {
    const D = PDF.doc(), f = pdfFmt(), back = A.snapshot(), perProduct = structuredClone(A.state().perProduct || {});
    D.title(T('Le mie ricette')).text('La Madia · ' + new Date().toLocaleDateString(I18N.locale), { size: 10, color: 'muted' });
    if (!db.recipes.length) D.text(T('Nessuna ricetta salvata.'), { color: 'muted' });
    let n = 0;
    try {
      for (const c of db.recipes) {
        A.apply(c.snap);
        const L = A.last; if (!L || L.error) continue;
        if (n++) D.newPage(); else D.space(16);
        PDF.dough(D, { title: c.name, sub: [c.desc, c.flour], sections: L.sections, steps: L.timeline.map((s) => ({ when: relTime(s.t, L.timeline[0].t), title: s.title, text: s.text })) }, f);
      }
    } finally { A.state().perProduct = perProduct; A.apply(back); }
    const runs = db.runs.filter((r) => r.status !== 'running');
    if (runs.length) {
      D.newPage().title(T('Diario'));
      runs.forEach((r, i) => { if (i) D.newPage(); PDF.dough(D, runDough(r), f); });
    }
    await PDF.save(D.blob(), 'la-madia.pdf');
  }

  // ---------- runs ----------
  const timerFields = (st) => ({
    k: st.k || '',
    heldWater: st.heldWater,
    guideText: st.guideText,
    timerMin: st.timerMin || 0,
    timerLabel: st.timerLabel || '',
    timerOptions: st.timerOptions || [],
    timerWait: !!st.timerWait,
    vol: st.vol || '',
  });
  const timerInfo = (r, i, choice = r.timerChoice?.[i]) => {
    const st = r.steps[i];
    return st.timerOptions?.[choice - 1] || { min: st.timerMin, label: st.timerLabel };
  };
  const cancelTimer = (r, i) => {
    delete r.timerEnd[i];
    if (r.timerNotified) delete r.timerNotified[i];
  };

  // Older runs saved titles and times, but did not save step kinds or the original start and bake dates.
  // Refresh timer metadata only when the current recipe reproduces the saved sequence, without changing progress.
  function refreshRunTimers(r) {
    if (!r.steps.some((st) => !st.k)) return;
    const snap = r.snap, E = Engine;
    const product = snap && E.PRODUCTS[snap.product];
    if (!product) return;
    const prep = [T('Rinfresca il lievito madre'), T('Ammollo dei semi')];
    const start = r.steps.find((st) => !prep.includes(st.title));
    const bake = r.steps.find((st) => st.title === (product.bakeTitle || T('Infornata')));
    if (!start || !bake) return;
    const { leaven } = snap;
    const plan = E.plan({
      ...snap, ...snap.pp, startMs: start.t, bakeMs: bake.t,
      prefPct: snap.prefPct?.[leaven], tPref: snap.tPref?.[leaven],
    });
    const steps = plan.timeline;
    if (!steps || steps.length !== r.steps.length || steps.some((st, i) => st.title !== r.steps[i].title)) return;
    r.steps.forEach((st, i) => {
      if (st.timerWait === undefined && !r.timerEnd[i]) Object.assign(st, timerFields(steps[i]));
      else {
        st.k = steps[i].k;
        st.heldWater ??= steps[i].heldWater;
        st.guideText ??= steps[i].guideText;
        st.vol ??= steps[i].vol || '';
      }
    });
  }

  function newRun(firstStep) {
    const L = A.last;
    if (!L || L.error) return null;
    const r = {
      id: 'r' + Date.now(), created: Date.now(), status: 'running',
      title: A.describe(), flour: A.flourName(), snap: A.snapshot(),
      sections: L.sections.map((s) => ({ k: s.k, title: s.title, rows: s.rows.map((x) => ({ k: x.k, name: x.name, g: x.g, pct: x.pct })), total: s.total })),
      steps: L.timeline.slice(firstStep).map((s) => ({ t: s.t, title: s.title, text: s.text, checks: s.checks || [], ...timerFields(s), measure: s.measure || '' })),
      tDough: L.tDough, waterTemp: L.waterTemp,
      idx: 0, done: {}, checked: {}, timerEnd: {}, measures: {}, result: null,
      curve: (L.curve || []).map((p) => ({ t: p.t, v: p.v, cold: !!p.cold, env: p.env, td: p.td, tag: p.tag || '' })), paused: null, shifted: 0,
    };
    db.runs.unshift(r); db.activeId = r.id; saveQuiet();
    return r;
  }
  // Move the steps not done yet (from time `from` on) by `delta` ms, and the rise curve with them:
  // the curve stays flat over the gap (a pause, a late start) and continues as planned after it.
  function shiftRun(r, from, delta) {
    if (!delta) return;
    r.steps.forEach((st, i) => { if (!r.done[i] && st.t >= from) st.t += delta; });
    for (const k of Object.keys(r.timerEnd)) if (!r.timerNotified?.[k] && r.timerEnd[k] >= from) r.timerEnd[k] += delta;
    const c = r.curve || [];
    if (c.length > 1) {
      const vAt = (t) => { const k = c.findIndex((p) => p.t >= t); if (k <= 0) return k === 0 ? c[0].v : c[c.length - 1].v; const a = c[k - 1], b = c[k]; return a.v + (b.v - a.v) * ((t - a.t) / (b.t - a.t || 1)); };
      if (from <= c[0].t) r.curve = c.map((p) => ({ ...p, t: p.t + delta }));
      else {
        const v = vAt(from), before = c.filter((p) => p.t < from), after = c.filter((p) => p.t >= from).map((p) => ({ ...p, t: p.t + delta }));
        const ref = before[before.length - 1] || c[0];   // the paused stretch keeps the phase it was in
        r.curve = before.concat([{ ...ref, t: from, v }, { ...ref, t: from + delta, v }], after);
      }
    }
    r.shifted = (r.shifted || 0) + delta;
  }

  // ---------- guide ----------
  let tick = null, wake = null, cur = null;
  const E_dur = (ms) => { const m = Math.max(1, Math.round(ms / 60000)), h = Math.floor(m / 60), r = m % 60; return h ? `${h} h${r ? ' ' + r + ' min' : ''}` : `${m} min`; };
  function rel(ms) {
    const d = Math.round((ms - Date.now()) / 60000);
    if (Math.abs(d) < 2) return T('adesso');
    const a = Math.abs(d), h = Math.floor(a / 60), m = a % 60;
    const t = h ? `${h} h${m ? ' ' + m + ' min' : ''}` : `${m} min`;
    return d > 0 ? T('tra {t}', { t }) : T('{t} fa', { t });
  }
  function clockText(ms) {
    const seconds = Math.max(0, Math.ceil(ms / 1000));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor(seconds / 60) % 60;
    const two = (n) => String(n).padStart(2, '0');
    return hours ? `${hours}:${two(minutes)}:${two(seconds % 60)}` : `${minutes}:${two(seconds % 60)}`;
  }
  function beep() {
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.35, 0.7].forEach((d) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(ac.destination);
        g.gain.setValueAtTime(0.25, ac.currentTime + d); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d + 0.25);
        o.start(ac.currentTime + d); o.stop(ac.currentTime + d + 0.3);
      });
    } catch {}
    if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 300]);
  }

  function openGuide() {
    const r = activeRun();
    if (r) showRun(r); else startFlow();
  }
  // Starting: if the planned start is more than 10 minutes away from now, ask how to line it up.
  function startFlow(firstStep) {
    const L = A.last;
    if (!L || L.error) return;
    // A refresh and a soak precede the start shown in the calculator. Only
    // include the preparations the baker still needs to do.
    const mix = L.timeline.findIndex(st => st.k !== 'refresh' && st.k !== 'soak');
    if (mix > 0 && firstStep === undefined) {
      const dialog = $('guide');
      if (!dialog.open) openDialog(dialog);
      dialog.innerHTML = `<div class="g-top"><button type="button" class="g-x" id="gClose" aria-label="${T('Chiudi la guida')}">✕</button><span>${T('Avvio')}</span><span></span></div>
        <div class="g-body"><h2>${T('Da quale passaggio inizi?')}</h2>
          <p class="g-text">${T('Scegli il primo passaggio ancora da fare.')}${L.timeline[0].k === 'refresh' ? ' ' + T('Salta il rinfresco solo se il lievito è già pronto.') : ''}</p>
          <div class="options g-start">${L.timeline.slice(0, mix + 1).map((st, i) =>
            `<button type="button" class="opt" data-first="${i}"><b>${esc(st.title)}</b><span>${esc(when(st.t))}</span></button>`).join('')}</div></div>`;
      $('gClose').onclick = () => dialog.close();
      for (const button of dialog.querySelectorAll('[data-first]')) button.onclick = () => startFlow(Number(button.dataset.first));
      return;
    }
    firstStep ??= 0;
    const planned = L.timeline[firstStep].t, bakeEv = L.timeline.find((x) => x.k === 'bake'), bakeT = (bakeEv || L.timeline[L.timeline.length - 1]).t, diff = Math.round((Date.now() - planned) / 60000) * 60000;
    if (Math.abs(diff) < 10 * 60000) return beginRun(firstStep);
    const d = $('guide');
    if (!d.open) openDialog(d);
    const late = diff > 0;
    d.innerHTML = `<div class="g-top"><button type="button" class="g-x" id="gClose" aria-label="${T('Chiudi la guida')}">✕</button><span>${T('Avvio')}</span><span></span></div>
      <div class="g-body"><h2>${T('Quando inizi?')}</h2>
        <p class="g-text">${esc(T(late ? 'L\'inizio previsto era {w}.' : 'L\'inizio previsto è {w}.', { w: when(planned) }))}</p>
        ${firstStep < mix ? `<p class="g-text">${esc(L.timeline[firstStep].title)} · ${esc(when(planned + diff))}<br>${esc(L.timeline[mix].title)} · ${esc(when(L.timeline[mix].t + diff))}</p>` : ''}
        <div class="options g-start">
          <button type="button" class="opt" id="sShift"><b>${T('Inizio adesso e sposto tutti gli orari')}</b><span>${esc(T('Infornata {w}', { w: when(bakeT + diff) }))}</span></button>
          <button type="button" class="opt" id="sKeep"><b>${T('Inizio adesso e tengo l\'infornata')}</b><span>${esc(T('Infornata {w}: ricalcolo il lievito sul tempo che resta', { w: when(bakeT) }))}</span></button>
          ${late ? '' : `<button type="button" class="opt" id="sPlan"><b>${T('Inizio all\'orario previsto')}</b><span>${esc(when(planned))}</span></button>`}
        </div><p class="err" id="sErr"></p></div>`;
    $('gClose').onclick = () => d.close();
    const reviewStart = (shiftBake) => {
      // A scheduled refresh or soak can precede the mixing time.
      const { start, bake } = A.state();
      A.change(s => { s.start = start + diff; if (shiftBake) s.bake = bake + diff; });
      const L2 = A.last;
      if (!L2 || L2.error) {
        A.change(s => { s.start = start; s.bake = bake; });
        $('sErr').textContent = (L2 && L2.error) || '';
        return;
      }
      const doses = L2.sections.flatMap(section => section.rows)
        .filter(row => row.k === 'yeast' || row.k === 'madre')
        .map(row => row.name + ' ' + fmtG(row.g)).join(' · ');
      const advice = [...L2.warnings, L2.waterNote].filter(Boolean).map(note => '<p>' + esc(U.text(note)) + '</p>').join('');
      d.innerHTML = `<div class="g-top"><button type="button" class="g-x" id="gClose" aria-label="${T('Chiudi la guida')}">✕</button><span>${T('Avvio')}</span><span></span></div>
        <div class="g-body"><h2>${T('Dosi aggiornate')}</h2>
          ${doses ? '<p class="g-text">' + esc(doses) + '</p>' : ''}
          <p>${esc(T('Controlla le nuove dosi prima di impastare.'))}</p>${advice}
          <div class="rec-btns"><button type="button" class="btn" id="sReview">${T('Vedi tutte le dosi')}</button>
          <button type="button" class="btn alt" id="sConfirm">${T('Avvia guida')}</button></div>
        </div>`;
      $('gClose').onclick = () => d.close();
      $('sReview').onclick = () => { d.close(); $('summaryDoses')?.click(); };
      $('sConfirm').onclick = () => beginRun(firstStep);
    };
    $('sShift').onclick = () => reviewStart(true);
    $('sKeep').onclick = () => reviewStart(false);
    if ($('sPlan')) $('sPlan').onclick = () => beginRun(firstStep);
  }
  function beginRun(firstStep) {
    const r = newRun(firstStep);
    if (!r) { if ($('guide').open) $('guide').close(); return; }
    save();
    showRun(r);
  }
  function showRun(r) {
    cur = r;
    if (Number(r.snap?.pp?.pieces) === 1) {
      const E = Engine;
      const product = E.PRODUCTS[r.snap.product];
      for (const st of r.steps) E.refreshSinglePortion(st, product);
    }
    refreshRunTimers(r);
    const firstOpen = r.steps.findIndex((_, i) => !r.done[i]);
    r.idx = firstOpen < 0 ? r.steps.length : firstOpen;
    save();
    const d = $('guide');
    if (!d.open) openDialog(d);
    if ('wakeLock' in navigator) navigator.wakeLock.request('screen').then((w) => { wake = w; }).catch(() => {});
    renderGuide();
    clearInterval(tick);
    tick = setInterval(updateClock, 1000);
  }
  function closeGuide() {
    clearInterval(tick); tick = null;
    if (wake) { wake.release().catch(() => {}); wake = null; }
    $('guide').close();
    render();
  }

  const foldTimers = ['Prossima piega', 'Controlla l’impasto dopo il riposo'];
  const isFold = (st) => st?.k === 'fold' || foldTimers.includes(st?.timerLabel);
  function timerBeforeFold(r, index) {
    for (let i = index - 1; i >= 0; i--) {
      const label = r.steps[i].timerLabel;
      if (label === 'Prima piega' || label === 'Prossima piega') return i;
      if (isFold(r.steps[i])) break;
    }
    return -1;
  }
  function foldForTimer(r, index) {
    const label = r.steps[index]?.timerLabel;
    if (label !== 'Prima piega' && label !== 'Prossima piega') return -1;
    return r.steps.findIndex((st, i) => i > index && isFold(st));
  }
  const foldReminder = (r, i) => isFold(r.steps[i]) && !!r.timerEnd[timerBeforeFold(r, i)];
  function nextAction(r) {
    const index = r.steps.findIndex((_, i) => !r.done[i]);
    if (index < 0) return null;
    const step = r.steps[index];
    const now = r.paused || Date.now();
    const active = Object.entries(r.timerEnd)
      .filter(([, end]) => end > now)
      .sort((a, b) => a[1] - b[1])[0];
    if (active && (active[1] <= step.t || Number(active[0]) === index || Number(active[0]) === (isFold(step) ? timerBeforeFold(r, index) : -1))) {
      const i = Number(active[0]), label = timerInfo(r, i).label;
      return { title: label ? T(label) : r.steps[i].title, t: active[1] };
    }
    return step;
  }
  function stepDoses(r, st) {
    const k = st.k || (st.measure === 'tDough' ? 'mix' : '');
    if (k !== 'mix' && k !== 'mixFinal') return '';
    const sec = r.sections.find(s => s.k === (k === 'mix' ? 'main' : 'final'))
      || r.sections.findLast(s => s.rows.some(x => x.k === 'water' || x.k === 'flour'));
    if (!sec) return '';
    const afterAutolysis = r.steps.some(s => s.k === 'autolysis' || s.title === T('Autolisi'));
    if (afterAutolysis && st.heldWater == null) return '';
    const rows = sec.rows.filter(x => x.g > 0 && x.k !== 'soak' && !(afterAutolysis && x.k === 'flour'));
    if (!rows.length) return '';
    return `<details class="g-doses" id="gDoses"><summary>${T('Dosi per questo passaggio')}</summary><dl>${rows.map(x => {
      const water = x.k === 'water';
      const name = water && afterAutolysis ? T('Acqua tenuta da parte') : water && Number.isFinite(r.waterTemp)
        ? U.text(T('Acqua a {t} °C', { t: Math.round(Math.min(35, Math.max(4, r.waterTemp))) })) : x.name;
      return `<div><dt>${esc(name)}</dt><dd>${fmtG(water && afterAutolysis ? st.heldWater : x.g)}</dd></div>`;
    }).join('')}</dl></details>`;
  }

  function renderGuide() {
    const r = cur, n = r.steps.length;
    if (r.idx >= n) return renderResult();
    const i = r.idx, st = r.steps[i];
    const checked = r.checked[i] || [];
    const fold = isFold(st);
    const timers = renderTimers(r, i);
    const dosesOpen = $('gDoses')?.open && $('gDoses')?.closest('.g-body')?.dataset.step === String(i);
    let measure = '';
    if (st.measure === 'tDough') {
      const v = r.measures.tDough;
      let fb = '';
      if (v) {
        const diff = v - r.tDough;
        if (Math.abs(diff) <= 1) fb = `<p class="ok">${T('✓ Temperatura giusta.')}</p>`;
        else if (diff > 0) fb = `<p class="bad">${T('Più caldo di {d}: la lievitazione andrà più veloce, controlla l\'impasto prima degli orari. La prossima volta usa l\'acqua circa {w} più fredda.', { d: num(diff.toFixed(1)) + ' °C\u2060', w: Math.round(diff * 3) + ' °C\u2060' })}</p>`;
        else fb = `<p class="bad">${T('Più freddo di {d}: la lievitazione sarà più lenta, lascia lievitare un po\' di più o in un posto più caldo. La prossima volta usa l\'acqua circa {w} più calda.', { d: num((-diff).toFixed(1)) + ' °C\u2060', w: Math.round(-diff * 3) + ' °C\u2060' })}</p>`;
      }
      measure = `<label class="measure">${T('Temperatura dell\'impasto misurata')}<span class="unit"><input type="number" id="gMeasure" inputmode="decimal" step="0.1" value="${v ? U.out(v) : ''}" placeholder="${U.out(r.tDough)}">°C</span></label>${fb}`;
    }
    const volume = st.vol ? volumeBlock(r, i, st) : '';
    $('guide').innerHTML = `
      <div class="g-top">
        <button type="button" class="g-x" id="gClose" aria-label="${T('Chiudi la guida')}">✕</button>
        <span>${T('Passo {i} di {n}', { i: i + 1, n })}</span>
        <button type="button" class="g-more" id="gMore" aria-label="${T('Altre azioni')}" aria-expanded="false">⋯</button>
      </div>
      <div class="g-menu" id="gMenu" hidden>
        <button type="button" id="gPause">${r.paused ? T('Riprendi') : T('Metti in pausa')}</button>
        <button type="button" id="gRestart">${T('Ricomincia da capo')}</button>
        <button type="button" id="gStop">${T('Interrompi (resta nel diario)')}</button>
        <button type="button" id="gDelete" class="danger">${T('Elimina questa prova')}</button>
      </div>
      <div class="g-bar"><i style="width:${(i / n) * 100}%"></i></div>
      <div class="g-body" data-step="${i}">
        ${r.paused ? `<div class="g-paused"><b>${T('In pausa da {m}', { m: E_dur(Date.now() - r.paused) })}</b><p>${T('Avvisi sospesi. L\'impasto però continua a lievitare: per una pausa lunga mettilo in frigo.')}</p><button type="button" class="btn" id="gResume">${T('Riprendi')}</button></div>` : ''}
        ${r.lateAsk && r.lateAsk.j === i && !r.paused ? `<div class="g-late"><p>${esc(T('Sei indietro di {m} rispetto alla tabella. Sposto i prossimi passaggi? L\'infornata passa {w}.', { m: E_dur(r.lateAsk.d), w: when(r.steps[n - 1].t + r.lateAsk.d) }))}</p>
          <div class="rec-btns"><button type="button" class="btn" id="gShift">${esc(T('Sposta di {m}', { m: E_dur(r.lateAsk.d) }))}</button><button type="button" class="btn alt" id="gKeep">${T('Tengo gli orari')}</button></div></div>` : ''}
        <h2 id="gTitle" tabindex="-1">${esc(st.title)}</h2>
        ${timers.active}
        <span class="guide-status" role="status" id="gTimerStatus"></span>
        <p class="g-when"><span id="gWhen">${T('Previsto {w}', { w: esc(when(st.t)) })}</span><span id="gRel" ${timers.active ? 'hidden' : ''}> · ${rel(st.t)}</span></p>
        <p class="g-text">${esc(U.text(st.guideText || st.text))}</p>
        ${stepDoses(r, st)}
        ${timers.ready}
        ${timers.ready || timers.active ? `<p class="hint">${T('Il timer suona solo con La Madia aperta. Per un avviso ad app chiusa c\'è «Promemoria nel calendario», negli Orari.')}</p>` : ''}
        ${measure}
        ${volume}
        ${st.checks.length ? `<div class="g-checks"><span class="lbl">${T('Controlli')}</span>${st.checks.map((c, k) => `<label class="g-check"><span class="ck"><input type="checkbox" data-k="${k}" ${checked.includes(k) ? 'checked' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M7.5 12.4l3.1 3.1 6-6.4"/></svg></span><span>${esc(c)}</span></label>`).join('')}</div>` : ''}
      </div>
      <div class="g-foot">
        <button type="button" class="btn alt" id="gPrev" ${i === 0 ? 'disabled' : ''}>‹ ${T('Indietro')}</button>
        <button type="button" class="btn" id="gDone">${r.done[i] ? T('Avanti') + ' ›' : (fold ? T('Piega fatta') : T('Fatto')) + ' ✓'}</button>
      </div>`;
    if (dosesOpen && $('gDoses')) $('gDoses').open = true;
    $('gClose').onclick = closeGuide;
    $('gMore').onclick = () => { const m = $('gMenu'); m.hidden = !m.hidden; $('gMore').setAttribute('aria-expanded', String(!m.hidden)); };
    const stop = () => { r.status = 'stopped'; r.finished = Date.now(); db.activeId = null; save(); };
    $('gStop').onclick = () => { if (confirm(T('Interrompere questa prova? Resta nel diario come interrotta.'))) { stop(); closeGuide(); } };
    hold($('gDelete'), T('Eliminare questa prova? Non resta nel diario.'), () => {
      db.runs = db.runs.filter((x) => x.id !== r.id); db.activeId = null; save(); closeGuide();
    });
    $('gRestart').onclick = () => {
      if (!confirm(T('Ricominciare da capo? Questa prova resta nel diario come interrotta.'))) return;
      stop(); A.apply(r.snap); startFlow();
    };
    // Resume: everything not done yet moves by the length of the pause, including the step you stopped on.
    const resume = () => { const d = Date.now() - r.paused, cur0 = r.steps[r.idx]; shiftRun(r, Math.min(r.paused, cur0 ? cur0.t : r.paused), d); r.paused = null; save(); renderGuide(); };
    $('gPause').onclick = () => { if (r.paused) resume(); else { r.paused = Date.now(); delete r.lateAsk; save(); renderGuide(); } };
    if ($('gResume')) $('gResume').onclick = resume;
    if ($('gShift')) $('gShift').onclick = () => { const a = r.lateAsk; delete r.lateAsk; shiftRun(r, r.steps[a.j].t, a.d); save(); renderGuide(); };
    if ($('gKeep')) $('gKeep').onclick = () => { delete r.lateAsk; save(); renderGuide(); };
    $('gPrev').onclick = () => { r.idx = Math.max(0, i - 1); save(); renderGuide(); $('gTitle')?.focus(); };
    $('gDone').onclick = () => {
      if (!r.done[i]) {
        const now = Date.now();
        r.done[i] = now;
        // A wait started here (for example until the next fold) can run on the next step.
        const waiting = st.timerWait && !r.timerChoice?.[i] && r.timerEnd[i] > now;
        if (!waiting) cancelTimer(r, i);
        if (fold && !r.paused) {
          const previous = timerBeforeFold(r, i);
          if (r.timerEnd[previous] > now) cancelTimer(r, previous);
          if (!waiting && st.timerMin > 0) r.timerEnd[i] = now + st.timerMin * 60000;
        }
      }
      r.idx = i + 1;
      // More than 15 minutes behind the next step: offer to move the rest of the schedule.
      const nx = r.steps[i + 1], late = nx ? Date.now() - nx.t : 0;
      if (nx && !r.paused && late > 15 * 60000) r.lateAsk = { j: i + 1, d: Math.round(late / 300000) * 300000 }; else delete r.lateAsk;
      save(); renderGuide(); $('gTitle')?.focus();
    };
    const guide = $('guide');
    const select = $('gTimerChoice');
    if (select) select.onchange = () => {
      (r.timerChoice ||= {})[i] = Number(select.value);
      saveQuiet(); renderGuide();
      $('gTimerChoice')?.focus();
    };
    guide.querySelectorAll('[data-timer-button]').forEach((button) => {
      button.onclick = () => {
        const step = Number(button.dataset.timerButton);
        if (r.timerEnd[step]) cancelTimer(r, step);
        else if (!r.paused) r.timerEnd[step] = Date.now() + timerInfo(r, step).min * 60000;
        save(); renderGuide();
        $('guide').querySelector(`[data-timer-button="${step}"]`)?.focus({ preventScroll: true });
      };
    });
    bindVolume(r, i);
    if ($('gMeasure')) $('gMeasure').onchange = (e) => { r.measures.tDough = U.in(Number(e.target.value.replace(',', '.'))) || null; save(); renderGuide(); };
    $('guide').querySelectorAll('.g-check input').forEach((c) => c.onchange = () => {
      const k = Number(c.dataset.k), L = r.checked[i] || [];
      r.checked[i] = c.checked ? L.concat(k) : L.filter((x) => x !== k); save();
    });
  }
  // Volume check (bulk, proof, out of the fridge): the dough's growth, not the clock, says when to move on.
  // "Ancora poco" offers to wait 30 more minutes, "Troppo avanti" to move on now; both shift the steps still to do.
  const VOL_WAIT = 30 * 60000;
  function volumeBlock(r, i, st) {
    const v = (r.vol || {})[i] || '', n = r.steps.length, next = r.steps[i + 1];
    const opt = (k, label) => `<button type="button" data-v="${k}" aria-checked="${v === k}">${label}</button>`;
    let fb = '';
    if (v === 'poca') {
      fb = `<p class="bad">${esc(T('Aspetta ancora: lascialo coperto, al caldo, e ricontrolla tra 30 minuti.'))}</p>`
        + (next && !r.done[i] && !r.paused ? `<div class="rec-btns"><button type="button" class="btn" id="gVolWait">${esc(T('Aspetta 30 minuti'))}</button></div><p class="small">${esc(T('Sposta di 30 minuti i passaggi successivi: l\'infornata passa {w}.', { w: when(r.steps[n - 1].t + VOL_WAIT) }))}</p>` : '');
    } else if (v === 'giusta') fb = `<p class="ok">${esc(T('✓ Pronto: vai al passaggio successivo, anche se non è ancora l\'orario.'))}</p>`;
    else if (v === 'troppa') {
      fb = `<p class="bad">${esc(T(st.vol === 'bulk' ? 'Non aspettare: passa subito allo staglio.' : 'Non aspettare: accendi il forno e inforna appena è caldo. Se cala, la prossima volta usa meno lievito.'))}</p>`;
      const ahead = next && !r.done[i] && !r.paused && next.t - Date.now() > 10 * 60000;
      if (ahead) fb += `<div class="rec-btns"><button type="button" class="btn" id="gVolNow">${esc(T('Anticipa i prossimi passaggi'))}</button></div><p class="small">${esc(T('Il prossimo passaggio parte adesso: l\'infornata passa {w}.', { w: when(r.steps[n - 1].t - (next.t - Date.now())) }))}</p>`;
    }
    return `<div class="g-vol"><span class="lbl">${T('Com\'è il volume?')}</span>
      ${v ? '' : `<p class="small">${esc(T('Per giudicarlo, all\'inizio segna il livello dell\'impasto: contenitore trasparente con un elastico o un segno di pennarello. Il segnale da cercare è nel testo qui sopra.'))}</p>`}
      <div class="seg2" id="gVol">${opt('poca', T('Ancora poco'))}${opt('giusta', T('Giusto'))}${opt('troppa', T('Troppo avanti'))}</div>${fb}</div>`;
  }
  function bindVolume(r, i) {
    const box = $('gVol');
    if (!box) return;
    box.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; (r.vol ||= {})[i] = b.dataset.v; save(); renderGuide(); };
    if ($('gVolWait')) $('gVolWait').onclick = () => {
      shiftRun(r, r.steps[i + 1].t, VOL_WAIT);
      if (r.timerEnd[i]) r.timerEnd[i] = Math.max(r.timerEnd[i], Date.now()) + VOL_WAIT;
      else if (!r.paused) r.timerEnd[i] = Date.now() + VOL_WAIT;
      delete r.vol[i]; save(); renderGuide();
    };
    if ($('gVolNow')) $('gVolNow').onclick = () => {
      const d = r.steps[i + 1].t - Date.now();
      if (d > 0) shiftRun(r, r.steps[i + 1].t, -Math.round(d / 60000) * 60000);
      cancelTimer(r, i); save(); renderGuide();
    };
  }
  function renderTimers(r, current) {
    const now = r.paused || Date.now(), st = r.steps[current];
    const fold = isFold(st), previous = fold ? timerBeforeFold(r, current) : -1;
    const running = Object.entries(r.timerEnd).map(([i, end]) => [Number(i), end])
      .filter(([i, end]) => i === current || end > now || i === previous)
      .sort((a, b) => a[1] - b[1]);
    const renderTimer = (i, end, compact) => {
      const { min, label } = timerInfo(r, i);
      const left = end ? end - now : min * 60000, options = r.steps[i].timerOptions || [];
      const caption = !end && options.length ? `<select id="gTimerChoice" aria-label="${esc(T('Timer'))}">
        ${[timerInfo(r, i, 0), ...options].map((option, j) => `<option value="${j}" ${j === (r.timerChoice?.[i] || 0) ? 'selected' : ''}>${esc(T(option.label || 'Timer'))} · ${clockText(option.min * 60000)}</option>`).join('')}
      </select>` : `<p>${esc(label ? T(label) : (i !== current ? r.steps[i].title : T('Timer')))}</p>`;
      return `<div class="g-timer${compact ? ' compact' : ''}">${caption}<div class="g-timer-controls">
        <span data-timer-clock="${i}" class="${end && left <= 0 ? 'over' : ''}">${end && left <= 0 ? T('Tempo!') : clockText(left)}</span>
        <button type="button" class="btn ${end ? 'alt' : ''}" data-timer-button="${i}" ${!end && r.paused ? 'disabled' : ''}>${end ? T(left <= 0 ? 'Chiudi timer' : 'Ferma') : T('Avvia timer')}</button>
      </div></div>`;
    };
    const active = running.map(([i, end], j) => renderTimer(i, end, j > 0)).join('');
    if (!st.timerMin || r.timerEnd[current]) return { active, ready: '' };
    if (fold && !r.done[current]) {
      const ready = r.paused ? '' : `<p class="g-timer-note">${esc(T('Dopo la piega parte il timer di {m} min.', { m: num(st.timerMin) }))}</p>`;
      return { active, ready };
    }
    if (active) {
      return { active, ready: `<details class="g-doses"><summary>${T('Timer di questo passaggio')}</summary>${renderTimer(current, 0, true)}</details>` };
    }
    return { active, ready: renderTimer(current, 0, false) };
  }

  function updateClock() {
    const r = cur; if (!r || r.status !== 'running' || r.idx >= r.steps.length) return;
    const st = r.steps[r.idx];
    if ($('gRel')) $('gRel').textContent = ' · ' + rel(st.t);
    if ($('gWhen')) $('gWhen').textContent = T('Previsto {w}', { w: when(st.t) });
    if (r.paused) return;
    const now = Date.now();
    $('guide').querySelectorAll('[data-timer-clock]').forEach((clock) => {
      const end = r.timerEnd[clock.dataset.timerClock];
      if (!end) return;
      const left = end - now;
      clock.textContent = left > 0 ? clockText(left) : T('Tempo!');
      clock.classList.toggle('over', left <= 0);
      if (left <= 0) clock.nextElementSibling.textContent = T('Chiudi timer');
    });
    const expired = [];
    for (const [i, end] of Object.entries(r.timerEnd)) {
      if (end > now || r.timerNotified?.[i]) continue;
      (r.timerNotified ||= {})[i] = true;
      const label = timerInfo(r, Number(i)).label;
      expired.push(T('Tempo! {s}', { s: label ? T(label) : r.steps[i].title }));
    }
    if (expired.length) {
      const status = $('gTimerStatus');
      if (status) status.textContent = expired.join(' · ');
      save(); beep();
    }
  }

  // What the volume checks said during the run, as a reminder when rating the rise.
  function volNote(r) {
    const said = Object.entries(r.vol || {}).filter(([, v]) => v === 'poca' || v === 'troppa');
    if (!said.length) return '';
    const last = said[said.length - 1];
    return `<p class="small">${esc(T(last[1] === 'poca' ? 'Durante la prova avevi segnato «ancora poco» a «{s}».' : 'Durante la prova avevi segnato «troppo avanti» a «{s}».', { s: r.steps[Number(last[0])]?.title || '' }))}</p>`;
  }
  function renderResult() {
    const r = cur;
    const res = r.result || { rating: 0, ready: '', notes: '' };
    $('guide').innerHTML = `
      <div class="g-top"><button type="button" class="g-x" id="gClose" aria-label="${T('Chiudi')}">✕</button><span>${T('Com\'è venuta?')}</span><span></span></div>
      <div class="g-body">
        <h2>${esc(r.title)}</h2>
        <span class="lbl">${T('Voto')}</span>
        <div class="stars" id="gStars">${[1, 2, 3, 4, 5].map((k) => `<button type="button" data-k="${k}" aria-label="${T('{k} stelle', { k })}">${k <= res.rating ? '★' : '☆'}</button>`).join('')}</div>
        ${volNote(r)}
        <span class="lbl">${T('La lievitazione all\'infornata era')}</span>
        <div class="seg2" id="gReady">
          <button type="button" data-v="poca" aria-checked="${res.ready === 'poca'}">${T('Poca')}</button>
          <button type="button" data-v="giusta" aria-checked="${res.ready === 'giusta'}">${T('Giusta')}</button>
          <button type="button" data-v="troppa" aria-checked="${res.ready === 'troppa'}">${T('Troppo avanti')}</button>
        </div>
        <label>${T('Note')}<textarea id="gNotes" rows="4" placeholder="${T('Cosa cambieresti la prossima volta?')}">${esc(res.notes)}</textarea></label>
        <div id="gAdvice"></div>
      </div>
      <div class="g-foot"><button type="button" class="btn alt" id="gBack">‹ ${T('Passi')}</button><button type="button" class="btn" id="gSave">${T('Salva nel diario')}</button></div>`;
    const advise = () => {
      const c = A.state().correction || 0;
      const map = { poca: 10, troppa: -10 };
      const d = map[res.ready];
      $('gAdvice').innerHTML = d ? `<div class="note-hyd">${T(d > 0 ? 'Per la prossima volta: più lievito. Correzione personale da {a}% a {b}%.' : 'Per la prossima volta: meno lievito. Correzione personale da {a}% a {b}%.', { a: (c > 0 ? '+' : '') + c, b: (c + d > 0 ? '+' : '') + (c + d) })} <button type="button" class="link" id="gApply">${T('Applica')}</button></div>` : '';
      if ($('gApply')) $('gApply').onclick = () => { A.setCorrection(c + d); $('gAdvice').innerHTML = `<div class="note-hyd">${T('✓ Correzione applicata a tutte le ricette.')}</div>`; };
    };
    advise();
    $('gClose').onclick = closeGuide;
    $('gBack').onclick = () => { r.idx = r.steps.length - 1; save(); renderGuide(); };
    $('gStars').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; res.rating = Number(b.dataset.k); r.result = res; save(); renderResult(); };
    $('gReady').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; res.ready = b.dataset.v; r.result = res; save(); renderResult(); };
    $('gNotes').oninput = (e) => { res.notes = e.target.value; r.result = res; save(); };
    $('gSave').onclick = () => { r.result = res; r.status = 'done'; r.finished = Date.now(); db.activeId = null; save(); closeGuide(); A.goTab('diario'); };
  }

  // ---------- saved recipes ----------
  function saveRecipe() {
    const name = prompt(T('Nome della ricetta'), A.describe());
    if (!name) return;
    db.recipes.unshift({ id: 'c' + Date.now(), name, desc: A.describe(), flour: A.flourName(), snap: A.snapshot() });
    save();
    A.goTab('diario');
  }

  // ---------- diary tab ----------
  const READY = { poca: T('lievitazione indietro'), giusta: T('lievitazione giusta'), troppa: T('lievitazione troppo avanti') };
  // Day labels in the diary ("iniziata ieri alle…") follow the clock too (event sent by app.js).
  window.addEventListener('madia:clock', () => { if (!$('guide').open) render(); });
  function render() {
    const p = $('panelDiario'); if (!p) return;
    const act = activeRun();
    const done = db.runs.filter((r) => r.status !== 'running');
    const next = act && nextAction(act);
    const chev = '<svg class="chev" aria-hidden="true"><use href="#i-chev"/></svg>';
    const ic = (id) => `<span class="ri" aria-hidden="true"><svg><use href="#${id}"/></svg></span>`;
    const day = (ms) => new Date(ms).toLocaleDateString(I18N.locale, { day: 'numeric', month: 'short' }).split(' ');
    p.innerHTML = `<h2 class="tab-title">${T('Diario')}</h2>
      ${act ? `<div class="row run-live"><span class="ri live" aria-hidden="true"><i></i></span><span class="rt"><b>${esc(act.title)}</b>
        <small>${T(act.paused ? 'In pausa' : 'In corso')} · ${next ? `${esc(next.title)} · ${esc(when(next.t))}` : T('Tutti i passaggi fatti: manca solo com\'è venuta.')}</small></span>
        <span class="rx"><button type="button" class="btn sm" id="dResume">${T('Riprendi la guida')}</button><button type="button" class="link" id="dEnd">${T('Termina')}</button></span></div>` : ''}
      <div class="sec-h"><span>${T('Le mie ricette')}</span><span>${db.recipes.length || ''}</span></div>
      ${db.recipes.length ? db.recipes.map((c) => `<div class="row rec">${ic('i-book')}<span class="rt"><b>${esc(c.name)}</b><small>${esc(c.desc)}${c.flour ? ' · ' + esc(c.flour) : ''}</small></span>
        <span class="rx"><button type="button" class="btn sm" data-use="${esc(c.id)}">${T('Usa')}</button><button type="button" class="link" data-delrec="${esc(c.id)}">${T('Elimina')}</button></span></div>`).join('')
        : `<p class="empty">${T('Nessuna ricetta salvata. Nella scheda Impasto tocca "Salva tra le mie ricette" per ritrovarla qui con tutte le impostazioni.')}</p><button type="button" class="link empty-go" data-go="dosi">${T('Vai all\'impasto')}</button>`}
      <div class="sec-h"><span>${T('Le prove')}</span><span>${done.length || ''}</span></div>
      ${done.length ? done.map((r) => { const [dd, mm] = day(r.created); return `<button type="button" class="row run" data-run="${esc(r.id)}">
          <span class="ri date" aria-hidden="true"><b>${esc(dd)}</b><small>${esc(mm || '')}</small></span>
          <span class="rt"><b>${esc(r.title)}</b><small>${r.result && r.result.rating ? `<span class="stars">${'★'.repeat(r.result.rating)}</span> ` : ''}${[r.flour ? esc(r.flour) : '', r.status === 'stopped' ? T('interrotta') : r.result && r.result.ready ? READY[r.result.ready] : ''].filter(Boolean).join(' · ')}</small></span>${chev}
          </button>`; }).join('')
        : `<p class="empty">${T('Ancora nessuna prova. Nella scheda Impasto avvia la guida passo passo: alla fine la prova finisce qui con voto e note.')}</p><button type="button" class="link empty-go" data-go="marcia">${T('Vai alla tabella di marcia')}</button>`}
      ${db.recipes.length || done.length ? `<div class="actions"><button type="button" class="btn alt" id="dAll">${T('Scarica tutto in PDF')}</button>${done.length ? `<button type="button" class="btn alt" id="dCsv">${T('Esporta le prove (CSV)')}</button>` : ''}</div>` : ''}`;
    p.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => { A.goTab(b.dataset.go); window.scrollTo(0, 0); });
    if ($('dAll')) $('dAll').onclick = pdfAll;
    if ($('dCsv')) $('dCsv').onclick = csvRuns;
    if ($('dResume')) $('dResume').onclick = openGuide;
    if ($('dEnd')) $('dEnd').onclick = endRunSheet;
    p.querySelectorAll('[data-use]').forEach((b) => b.onclick = () => { const c = db.recipes.find((x) => x.id === b.dataset.use); A.apply(c.snap); A.goTab('dosi'); window.scrollTo(0, 0); });
    p.querySelectorAll('[data-delrec]').forEach((b) => b.onclick = () => collapse(b.closest('.rec'), () => {
      const i = db.recipes.findIndex((x) => x.id === b.dataset.delrec);
      if (i < 0) return;
      const [gone] = db.recipes.splice(i, 1); save(); render();
      toast(T('Ricetta eliminata'), { label: T('Ripristina'), fn: () => {
        if (db.recipes.some((x) => x.id === gone.id)) return;
        db.recipes.splice(Math.min(i, db.recipes.length), 0, gone); save(); render();
        expand([...document.querySelectorAll('[data-delrec]')].find((x) => x.dataset.delrec === gone.id)?.closest('.rec'));
      } });
    }));
    p.querySelectorAll('[data-run]').forEach((b) => b.onclick = () => openRun(b.dataset.run));
  }

  function openRun(id) {
    const r = runById(id); if (!r) return;
    const delta = (i) => {
      if (!r.done[i]) return '';
      const d = Math.round((r.done[i] - r.steps[i].t) / 60000);
      return Math.abs(d) < 5 ? `<span class="tag ok">${T('in orario')}</span>` : `<span class="tag ind">${d > 0 ? '+' : '−'}${Math.abs(d) >= 60 ? (Math.abs(d) / 60).toFixed(1).replace('.', I18N.dec) + ' h' : Math.abs(d) + ' min'}</span>`;
    };
    $('runBody').innerHTML = `
      <div class="sh-head"><h2>${esc(r.title)}</h2><button type="button" class="done" id="rClose">${T('Chiudi')}</button></div>
      <p class="small">${esc(when(r.created))}${r.flour ? ' · ' + esc(r.flour) : ''}</p>
      ${r.result ? `<p class="stars-ro">${'★'.repeat(r.result.rating || 0)}${'☆'.repeat(5 - (r.result.rating || 0))}${r.result.ready ? ' · ' + READY[r.result.ready] : ''}</p>${r.result.notes ? `<p>${esc(r.result.notes)}</p>` : ''}` : ''}
      ${r.measures.tDough ? `<p class="small">${T('Impasto misurato {a} °C (obiettivo {b} °C)', { a: num(Number(r.measures.tDough) || 0), b: num(Number(r.tDough) || 0) })}</p>` : ''}
      ${r.sections.map((s) => `${s.title ? `<h3>${esc(s.title)}</h3>` : ''}<table>${s.rows.map((x) => `<tr><td>${esc(x.name)}</td><td class="g">${fmtG(x.g)}</td></tr>`).join('')}</table>`).join('')}
      <h3>${T('Passaggi: previsti e reali')}</h3>
      ${r.steps.map((s, i) => `<div class="rstep"><b>${hm(s.t)}</b> ${esc(s.title)} ${r.done[i] ? '· ' + T('fatto alle {h}', { h: hm(r.done[i]) }) + ' ' + delta(i) : ''}</div>`).join('')}
      <div class="actions"><button type="button" class="btn" id="rRedo">${T('Rifai questa ricetta')}</button><button type="button" class="btn alt" id="rPdf">${T('Scarica PDF')}</button><button type="button" class="btn alt" id="rDel">${T('Elimina')}</button></div>`;
    const d = $('sheet-run');
    if (!d.open) openDialog(d);
    $('rClose').onclick = () => d.close();
    $('rPdf').onclick = () => pdfRun(r);
    $('rRedo').onclick = () => { A.apply(r.snap); d.close(); A.goTab('dosi'); window.scrollTo(0, 0); };
    hold($('rDel'), T('Eliminare questa prova?'), () => {
      db.runs = db.runs.filter((x) => x.id !== r.id); save(); d.close(); render();
    });
  }
  $('sheet-run').addEventListener('click', (e) => { if (e.target === $('sheet-run')) $('sheet-run').close(); });

  // End the run in progress from outside the guide (main screen, banner, diary): stop it (kept in the
  // diary) or delete it. 
  function endRunSheet() {
    const r = activeRun(); if (!r) return;
    let d = $('sheet-endrun');
    if (!d) {
      d = document.createElement('dialog'); d.className = 'sheet'; d.id = 'sheet-endrun';
      document.body.appendChild(d);
      d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    }
    d.innerHTML = `<div class="sh-head"><h2>${T('Termina la ricetta in corso')}</h2><button type="button" class="done">${T('Chiudi')}</button></div>
      <p class="hint">${esc(r.title)} · ${T('Passo {i} di {n}', { i: Math.min(r.idx + 1, r.steps.length), n: r.steps.length })}</p>
      <div class="options">
        <button type="button" class="opt" id="erStop"><b>${T('Interrompi')}</b><span>${T('Resta nel diario come interrotta. Gli avvisi si fermano.')}</span></button>
        <button type="button" class="opt" id="erDel"><b>${T('Elimina')}</b><span>${T('Sparisce anche dal diario. Gli avvisi si fermano.')}</span></button>
      </div>`;
    d.querySelector('.done').onclick = () => d.close();
    $('erStop').onclick = () => { r.status = 'stopped'; r.finished = Date.now(); db.activeId = null; save(); d.close(); render(); };
    hold($('erDel'), T('Eliminare questa prova? Non resta nel diario.'), () => {
      db.runs = db.runs.filter((x) => x.id !== r.id); db.activeId = null; save(); d.close(); render();
    });
    if (!d.open) openDialog(d);
  }
  defineApi(Lab, { ready: true, clockText, beep, timerInfo, foldForTimer, foldReminder, nextAction, openGuide, saveRecipe, render, activeRun, pdfPlan, endRun: endRunSheet, runs: () => db.runs, data: () => db, cleanItem });
  render();
  A.refresh();   // the main screen can now show a run in progress
}
