// The calculator screen: style picker, settings rows and sheets, recipe, schedule, tabs.
import * as E from '../engine.js';
import { fmtG } from '../engine.js';
import { I18N, T } from '../i18n.js';

import { $, esc, fin, fmtPct, hm, num, safeUrl, Units } from '../format.js';
import { openDialog } from '../dialogs.js';
import { ImportRecipe } from '../importrecipe.js';
import { Lab } from '../lab.js';

import { Starter } from '../starter.js';
import { bindAdds, renderAdds } from './adds.js';
import { catIcon, catOf, DESC, icon, LEAVEN_INFO, PCATS, SHORT, trayWeight } from './catalog.js';
import { renderCurve } from './curve.js';
import { stepHtml } from './summary.js';
import { fitsNow, flourById, flourMix, midW, mixPicking, okW, pickFlour, renderFlours, renderPick, wTxt } from './flours.js';
import { bindSeg, readNum, setSeg, TEMP_IDS, tempInputs } from './inputs.js';
import { renderLibrary } from './library.js';
import { activeRunNow, paintRun, runView, setPlanNew } from './run.js';
import { exportIcs, shareRecipe, showQr, toast } from './share.js';
import { applyVariant, isPref, last, pp, productDefaults, resetAll, save, setLast, state } from './state.js';
import { dayName, toLocal, when } from './time.js';
import { enter, roll } from './motion.js';

// Three sections: the dough (recipe and schedule on one page), the diary, the pantry (starter and flours).
// Older names still work: 'madre' and 'farine' open the pantry.
export const SECTIONS = [
  ['dosi', 'tabDosi', 'viewImpasto'], ['marcia', 'tabMarcia', 'panelMarcia'], ['diario', 'tabDiario', 'panelDiario'], ['dispensa', 'tabDispensa', 'viewDispensa'],
];
export const PANTRY = ['madre', 'farine'];
export const desktopNav = window.matchMedia('(min-width: 1024px)');
export const trayKeys = ['trayL', 'trayW', 'trayD'];
export const stateNums = ['tRoom', 'tNight', 'tFridge', 'w', 'protein', 'tFlour', 'correction', 'madreKeep'];

// Choosing another style starts it from its own defaults: what was set for the previous one is not carried over.
export function pickProduct(p) {
  if (p === state.product && !state.blank) return;
  const first = state.blank;
  state.blank = false;
  state.product = p;
  state.perProduct[p] = productDefaults(p);
  fill(); update();
  // The first recipe should not open on a warning: when the default times are too long for the kitchen
  // (the engine would say "meglio attivare il frigo"), start with the fridge on. AVPN napoletana stays out.
  const r = last;
  if (first && r && !r.error && !state.fridge && !r.fridge && !isPref() && !E.PRODUCTS[p].noYeast) {
    const h = r.totalH, avpnRoom = p === 'napoletana' && h <= 24;
    if (!avpnRoom && (h > 20 || (h > 14 && (state.tRoom || 21) >= 22))) { state.fridge = true; fill(); update(); }
  }
}
// One-word names (Contemporanea, Neapolitanisch…) stay on one line: shrink the text to fit the tile.
// Names that do not fit: one-word names on one line, longer names wrap between words only.
// Hidden tiles (other categories) have no width: they are fitted when their category opens.
// First narrower letters (the body font has a width axis), then a smaller size. Runs again once the
// web fonts have loaded, since the fallback font has different widths.
export function fitNames() {
  $('prodStrip').querySelectorAll('.ptile:not([hidden]) .pn').forEach((el) => {   // multi-word names too: a word never breaks
    el.style.fontSize = ''; el.style.fontStretch = '';
    const over = () => el.scrollWidth > el.clientWidth + 0.5;
    let st = 100, fs = parseFloat(getComputedStyle(el).fontSize);
    while (over() && (st > 80 || fs > 10)) {   // a little of each, so neither gets extreme
      if (st > 80 && (st > 90 || fs <= 11)) el.style.fontStretch = (st -= 2) + '%';
      else el.style.fontSize = (fs -= 0.5) + 'px';
    }
  });
}
// ---------- row marks ----------
// A settings row gets a check once its sheet has been opened and closed (or the guided setup asked it),
// and an amber mark while something is missing (no flour and no W yet).
export const SEEN_ROWS = ['what', 'leaven', 'when', 'temp', 'oven', 'flour', 'recipe', 'work', 'add'];
export const SEEN_PER_STYLE = ['what', 'recipe', 'add'];
export const flourMissing = () => !state.flourId && !state.w && !state.protein;
export function paintMarks() {
  document.querySelectorAll('.settings .srow[data-sheet]').forEach((r) => {
    const k = r.dataset.sheet;
    const st = k === 'flour' && flourMissing() ? 'todo' : state.seen[k] ? 'ok' : '';
    if ((r.dataset.st || '') === st) return;
    if (st) r.dataset.st = st; else delete r.dataset.st;
  });
}
export function markSeen(list) {
  for (const k of list) if (SEEN_ROWS.includes(k)) state.seen[k] = true;
  save(); paintMarks();
}

// ---------- build static parts ----------
// Product picker (category tabs and strip): rebuilt when the style set changes.
export let browseCat = null;   // category open while no style is chosen
export function buildProducts() {
  $('prodStrip').replaceChildren(); $('catBar').replaceChildren();
  const strip = $('prodStrip'), bar = $('catBar');
  for (const [c, label, list] of PCATS) {
    const t = document.createElement('button');
    t.type = 'button'; t.setAttribute('role', 'tab'); t.dataset.v = c;
    t.innerHTML = catIcon(c); t.append(label);
    t.addEventListener('click', () => {
      if (state.blank) { browseCat = c; fill(); strip.scrollLeft = 0; return; }   // nothing chosen yet: only show the styles
      if (catOf(state.product) === c) return;
      const last = state.catLast[c];
      pickProduct(list.includes(last) ? last : list[0]);
      strip.scrollLeft = 0;
    });
    bar.appendChild(t);
    for (const p of list) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ptile'; b.setAttribute('role', 'radio'); b.dataset.v = p; b.dataset.cat = c;
      b.innerHTML = `${icon(p)}<span class="pn${/[\s-]/.test(SHORT[p]) ? '' : ' one'}">${SHORT[p]}</span>`;
      b.addEventListener('click', () => pickProduct(p));
      strip.appendChild(b);
    }
  }
}
export function build() {
  $('resetAll').onclick = resetAll;
  buildProducts();
  if (document.fonts) document.fonts.ready.then(fitNames);
  window.addEventListener('resize', fitNames);
  const list = $('leavenList');
  for (const l of Object.keys(LEAVEN_INFO)) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'opt'; b.setAttribute('role', 'radio'); b.dataset.v = l;
    b.innerHTML = `<b>${LEAVEN_INFO[l][0]}</b><span>${LEAVEN_INFO[l][1]}</span>`;
    b.addEventListener('click', () => { state.leaven = l; fill(); update(); });
    list.appendChild(b);
  }
  bindSeg('yeastType', (v) => { state.yeastType = v; });
  bindSeg('madreType', (v) => { state.madreType = v; });
  bindSeg('method', (v) => { state.method = v; });
  for (const b of $('ovenList').children) { b.setAttribute('role', 'radio'); b.addEventListener('click', () => { state.oven = b.dataset.v; fill(); update(); }); }
  bindSeg('trayShape', (v) => { pp().trayShape = v; });
  $('thick').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    pp().thick = Number(b.dataset.v); fill(); update();
  });

  // Sheets
  document.querySelectorAll('[data-sheet]').forEach((el) => {
    const open = () => { if (runView() && el.classList.contains('when-card')) return Lab.openGuide(); fill(); openDialog($('sheet-' + el.dataset.sheet)); };
    el.addEventListener('click', open);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  document.querySelectorAll('dialog.sheet').forEach((d) => {
    const done = d.querySelector('.done'); if (done) done.addEventListener('click', () => d.close());
    const k = d.id.replace(/^sheet-/, '');
    if (SEEN_ROWS.includes(k)) d.addEventListener('close', () => markSeen([k]));
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  });
  // Keep the page behind an open sheet still (iOS ignores overflow: hidden while touching).
  let lockY = null;
  const syncLock = () => {
    const open = !!document.querySelector('dialog[open]');
    const b = document.body.style;
    if (open && lockY === null) {
      lockY = window.scrollY;
      Object.assign(b, { position: 'fixed', top: -lockY + 'px', left: '0', right: '0', width: '100%' });
    } else if (!open && lockY !== null) {
      Object.assign(b, { position: '', top: '', left: '', right: '', width: '' });
      window.scrollTo(0, lockY); lockY = null;
    }
  };
  new MutationObserver(syncLock).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });

  // Inputs
  document.querySelectorAll('dialog input').forEach((el) => el.addEventListener('input', () => { read(); update(); }));
  document.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
    const inp = $(b.dataset.step);
    const v = (Number(inp.value.replace(',', '.')) || 0) + (TEMP_IDS.includes(b.dataset.step) ? Units.step(Number(b.dataset.d)) : Number(b.dataset.d));
    inp.value = Math.round(Math.max(Number(inp.min) || 0, Math.min(Number(inp.max) || 999, v)) * 10) / 10;   // 20,2 + 0,5 = 20,7, never 20.700000000000003
    read(); update();
  }));
  $('startNow').addEventListener('click', () => {
    const n = new Date(); n.setSeconds(0, 0); n.setMinutes(Math.ceil(n.getMinutes() / 5) * 5);
    state.start = n.getTime(); fill(); update();
  });
  $('importRecipe').addEventListener('click', () => { $('sheet-recipe').close(); if (ImportRecipe.ready) ImportRecipe.open(); });
  $('resetRecipe').addEventListener('click', () => {
    const d = productDefaults(state.product);
    Object.assign(pp(), { hyd: d.hyd, salt: d.salt, oil: d.oil });
    fill(); update();
  });
  $('flourQ').addEventListener('input', renderFlours);
  bindAdds();
  $('protein').addEventListener('input', () => { if (state.flourId) { state.flourId = null; state.flourId2 = null; renderPick(); renderFlours(); } });
  let wTimer = 0;
  $('w').addEventListener('input', () => {
    clearTimeout(wTimer);
    wTimer = setTimeout(() => {
      const w = Number($('w').value);
      if (!(w >= 80 && w <= 500)) return;
      if (mixPicking && state.flourId) { $('w').value = ''; state.w = midW(flourById(state.flourId)); }
      pickFlour('manual:' + w);
    }, 700);
  });
  $('addSave').addEventListener('click', () => {
    const n = $('addName').value.trim(), w = Number($('addW').value);
    if (!n || !(w >= 80 && w <= 500)) { $('addW').focus(); return; }
    const f = { id: 'mia-' + Date.now(), m: T('Le mie farine'), n, w: [w, w], mine: true, official: true };
    state.myFlours = (state.myFlours || []).concat(f);
    $('addName').value = ''; $('addW').value = '';
    pickFlour(f.id);
  });
  const tabs = document.querySelector('.tabbar');
  const activate = (tab) => { state.tab = tab; showTab(); save(); };
  $('homeBtn').addEventListener('click', () => { activate('dosi'); window.scrollTo(0, 0); });
  $('pantrySwitch').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) activate(b.dataset.v); });
  SECTIONS.forEach(([key, id]) => $(id).addEventListener('click', () => activate(key)));
  const orient = () => tabs.setAttribute('aria-orientation', desktopNav.matches ? 'vertical' : 'horizontal');
  desktopNav.addEventListener('change', orient);
  if (desktopNav.matches) $('dosiAcc').open = true;   // wide screens have room for the full doses beside the choices
  orient();
  tabs.addEventListener('keydown', (event) => {
    const current = SECTIONS.findIndex(([, id]) => id === event.target.id);
    if (current < 0) return;
    const prev = desktopNav.matches ? 'ArrowUp' : 'ArrowLeft', next = desktopNav.matches ? 'ArrowDown' : 'ArrowRight';
    const last = SECTIONS.length - 1;
    const index = event.key === prev ? (current + last) % SECTIONS.length
      : event.key === next ? (current + 1) % SECTIONS.length
      : event.key === 'Home' ? 0 : event.key === 'End' ? last : null;
    if (index === null) return;
    event.preventDefault();
    const [key, id] = SECTIONS[index];
    activate(key);
    $(id).focus();
  });
}

// Start shortcuts after "Adesso": the usual times of today and tomorrow that still leave at least
// 2 hours before the bake, plus "Tra 1 ora"; at most 4.
export function startPresets() {
  const box = $('startQuick'), now = new Date(), out = [];
  box.querySelectorAll('button[data-t]').forEach((b) => b.remove());
  const ok = (t) => t - now > 30 * 60000 && state.bake - t >= 2 * 3.6e6;
  const soon = new Date(now); soon.setSeconds(0, 0); soon.setMinutes(Math.ceil(soon.getMinutes() / 5) * 5 + 60);
  if (ok(soon)) out.push([T('Tra 1 ora'), soon.getTime()]);
  for (const day of [0, 1, 2]) for (const h of [8, 12, 15, 18, 21]) {
    const d = new Date(now); d.setDate(d.getDate() + day); d.setHours(h, 0, 0, 0);
    if (!ok(d) || Math.abs(d - soon) < 30 * 60000) continue;
    const hh = I18N.time(d.getTime());
    out.push([day === 0 ? T(h >= 18 ? 'Stasera {h}' : 'Oggi {h}', { h: hh }) : T(day === 1 ? 'Domani {h}' : 'Dopodomani {h}', { h: hh }), d.getTime()]);
  }
  for (const [label, t] of out.slice(0, 4)) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label; b.dataset.t = t;
    b.addEventListener('click', () => { state.start = t; fill(); update(); });
    box.appendChild(b);
  }
}
export function bakePresets() {
  const now = new Date(), out = [];
  const mk = (dayOff, h, m, label) => {
    const d = new Date(now); d.setDate(d.getDate() + dayOff); d.setHours(h, m, 0, 0);
    if (d - now > 2 * 3.6e6) out.push([T(label, { h: I18N.time(d.getTime()) }), d.getTime()]);
  };
  mk(0, 20, 0, 'Stasera {h}');
  mk(1, 12, 30, 'Domani {h}');
  mk(1, 20, 0, 'Domani {h}');
  mk(2, 20, 0, 'Dopodomani {h}');
  $('bakeQuick').replaceChildren();
  for (const [label, t] of out) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label;
    b.addEventListener('click', () => { state.bake = t; fill(); update(); });
    $('bakeQuick').appendChild(b);
  }
}

export function showSources(P, mk) {
  let d = $('sheet-src');
  if (!d) { d = document.createElement('dialog'); d.className = 'sheet info-sheet'; d.id = 'sheet-src'; document.body.appendChild(d); d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); }
  d.innerHTML = `<div class="sh-head"><h2>${esc(T('Fonti'))}</h2><button type="button" class="done">${esc(T('Ho capito'))}</button></div>
    <p class="info-text">${esc(T('Dosi, tempi e passaggi di {x} vengono da queste fonti. Le formule (lievito, temperature, tempi) sono quelle dell\'app.', { x: P.label }))}</p>
    ${mk ? `<p class="info-text"><span class="pmark pm-${esc(P.mark)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V8M12 12c-3 0-5-2-5-5 3 0 5 2 5 5zm0 0c3 0 5-2 5-5-3 0-5 2-5 5zm0 5c-3 0-5-2-5-5 3 0 5 2 5 5zm0 0c3 0 5-2 5-5-3 0-5 2-5 5z"/></svg>${esc(mk[0])}</span> ${esc(mk[1])}</p>` : ''}
    <ul class="src-list">${P.sources.map((x) => `<li>${x.short ? `<b>${esc(T(x.short))}</b><br>` : ''}<span>${esc(x.title)}</span>${safeUrl(x.url) ? `<br><a href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener">${esc(x.url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0])}</a>` : ''}</li>`).join('')}</ul>`;
  d.querySelector('.done').onclick = () => d.close();
  if (!d.open) openDialog(d);
}

// ---------- state <-> inputs ----------
export function fill() {
  const yeastType = state.yeastType;
  state.yeastType = E.normalizeYeastType(yeastType);
  if (yeastType === 'mastroFornaio') toast(T('Il tipo di lievito è passato a Istantaneo. Ricontrolla le dosi prima di impastare.'));
  syncLeavenVariant();
  const P = E.PRODUCTS[state.product], p = pp();
  // Quantity, hydration and add-ins belong to the style: a new style has to be checked again.
  if (state.seenProduct !== state.product) { for (const k of SEEN_PER_STYLE) delete state.seen[k]; state.seenProduct = state.product; }
  setSeg('prodStrip', state.blank ? null : state.product);
  const cat = state.blank ? (browseCat && PCATS.some((x) => x[0] === browseCat) ? browseCat : (PCATS[0] || [])[0]) : catOf(state.product);
  if (!state.blank) state.catLast[cat] = state.product;
  $('viewImpasto').classList.toggle('is-blank', !!state.blank);
  for (const t of $('catBar').children) t.setAttribute('aria-selected', String(t.dataset.v === cat));
  for (const b of $('prodStrip').children) b.hidden = b.dataset.cat !== cat;
  fitNames();
  const pd = $('pDesc');
  if (state.blank) pd.textContent = T('Scegli cosa vuoi preparare: tocca uno stile qui sopra.');
  else pd.replaceChildren(Object.assign(document.createElement('b'), { textContent: SHORT[state.product] }), ' ' + DESC[state.product]);
  // Variants of the style (e.g. piadina with lard or with olive oil): a small switch under the description.
  const pv = $('pVar'), V = P.variants || [];
  pv.hidden = !V.length || !!state.blank;
  pv.innerHTML = V.map((v) => `<button type="button" role="radio" data-v="${esc(v.key)}" aria-checked="${(p.variant || V[0].key) === v.key}">${esc(v.label)}</button>`).join('');
  pv.onclick = (e) => {
    const b = e.target.closest('button'); const v = b && V.find((x) => x.key === b.dataset.v); if (!v) return;
    applyVariant(pp(), v);
    if (v.leaven) state.leaven = v.leaven;
    else if (V.some((x) => x.leaven === state.leaven)) state.leaven = 'diretto';
    fill(); update();
  };
  document.body.classList.toggle('no-yeast', !!P.noYeast);
  // Where the recipe comes from: an official mark (IGP, PAT, AVPN) and the short names of the sources.
  const ps = $('pSrc'), srcs = (P.sources || []).filter((x) => x.short);
  const MARKS = { dop: [T('DOP'), T('Denominazione di origine protetta: le regole ufficiali del disciplinare')], igp: [T('IGP'), T('Indicazione geografica protetta: le regole ufficiali del disciplinare')], pat: [T('PAT'), T('Prodotto agroalimentare tradizionale riconosciuto dalla Regione')], avpn: [T('AVPN'), T('Disciplinare dell\'Associazione Verace Pizza Napoletana')] };
  const mk = MARKS[P.mark];
  ps.hidden = (!srcs.length && !mk) || !!state.blank;
  ps.innerHTML = (mk ? `<span class="pmark pm-${esc(P.mark)}" title="${esc(mk[1])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V8M12 12c-3 0-5-2-5-5 3 0 5 2 5 5zm0 0c3 0 5-2 5-5-3 0-5 2-5 5zm0 5c-3 0-5-2-5-5 3 0 5 2 5 5zm0 0c3 0 5-2 5-5-3 0-5 2-5 5z"/></svg>${esc(mk[0])}</span>` : '')
    + (srcs.length ? `<span class="psrc-t">${T('Dosi da')}: ${[...new Set(srcs.map((x) => T(x.short)))].map(esc).join(' · ')}</span>` : '')
    + (P.sources && P.sources.length ? ` <button type="button" class="link psrc-b">${T('Fonti')}</button>` : '');
  const sb = ps.querySelector('.psrc-b'); if (sb) sb.onclick = () => showSources(P, mk);
  setSeg('leavenList', state.leaven);
  setSeg('yeastType', state.yeastType);
  setSeg('madreType', state.madreType);
  setSeg('method', state.method);
  $('qtyLabel').textContent = P.qtyLabel;
  $('wLabel').textContent = P.wLabel;
  $('pieces').value = p.pieces;
  $('trayBox').hidden = !P.tray;
  $('weightBox').hidden = !!P.tray;
  if (P.tray) {
    p.pieceW = trayWeight(p);
    setSeg('trayShape', p.trayShape);
    $('rectDims').hidden = p.trayShape === 'tonda';
    $('roundDims').hidden = p.trayShape !== 'tonda';
    for (const k of trayKeys) $(k).value = p[k];
    $('thick').innerHTML = P.tray.thick.map(([l, v]) => `<button type="button" role="radio" data-v="${v}">${l}</button>`).join('');
    setSeg('thick', p.thick);
    $('trayHint').textContent = T('{a} g di impasto per cm²: {b} g per teglia.', { a: num(p.thick), b: p.pieceW });
  } else {
    $('pieceW').value = p.pieceW;
  }
  // leaven
  $('yeastBox').hidden = state.leaven !== 'diretto';
  $('prefBox').hidden = !isPref();
  $('madreBox').hidden = state.leaven !== 'madre';
  // The details of the chosen leavening open right under its option (yeast type only under brewer's yeast,
  // preferment settings under biga and poolish, jar settings under lievito madre).
  const chosen = $('leavenList').querySelector(`[data-v="${state.leaven}"]`);
  if (chosen && chosen.nextElementSibling !== $('yeastBox')) chosen.after($('yeastBox'), $('prefBox'), $('madreBox'));
  if (isPref()) {
    const biga = state.leaven === 'biga';
    $('prefPct').value = state.prefPct[state.leaven];
    $('tPref').value = state.tPref[state.leaven];
    $('prefPctLabel').textContent = T(biga ? 'Quota di biga' : 'Quota di poolish');
    $('tPrefLabel').textContent = T('Dove matura');
    $('prefHint').textContent = biga
      ? T('Quota = parte della farina che va nella biga (30-100%). Matura bene a 16-20 °C per 16-24 ore: stanza fresca o cantina.')
      : T('Quota = parte della farina che va nel poolish (20-50%). Più tempo gli dai, meno lievito serve.');
  }
  // when
  $('start').value = toLocal(state.start);
  $('bake').value = toLocal(state.bake);
  bakePresets();
  $('fridgeArea').hidden = isPref();
  $('fridgeOff').hidden = !isPref();
  $('fridge').checked = state.fridge;
  $('fridgeBox').hidden = !state.fridge;
  $('tFridge').value = state.tFridge;
  $('madreKeep').value = state.madreKeep === '' || state.madreKeep == null ? '' : state.madreKeep;
  $('outHours').value = p.outHours;
  // temp & recipe
  $('tRoom').value = state.tRoom;
  for (const k of ['hyd', 'salt', 'oil']) $(k).value = p[k];
  for (const k of ['w', 'protein', 'tFlour', 'correction', 'tNight']) $(k).value = state[k] ?? '';
  $('corrOut').textContent = (state.correction > 0 ? '+' : '') + (state.correction || 0) + '%';
  setSeg('ovenList', state.oven || 'casa');
  $('autolysis').checked = !!state.autolysis;
  $('autolysis').disabled = isPref();
  $('autoHint').textContent = isPref() ? T('Con biga e poolish non serve: il prefermento fa già questo lavoro.') : T('Impasto più estensibile e facile da lavorare.');
  $('tDough').value = state.tDough || '';
  $('tDough').placeholder = T('{t} (stile)', { t: Units.out(E.PRODUCTS[state.product].tDough) });
  renderPick(); renderFlours(); renderAdds();
  tempInputs();
}

export function read() {
  const P = E.PRODUCTS[state.product], p = pp();
  const st = new Date($('start').value).getTime(), bk = new Date($('bake').value).getTime();
  if (st) state.start = st;
  if (bk) state.bake = bk;
  for (const k of stateNums) { const v = readNum(k); if (v !== undefined) state[k] = v; }
  for (const k of ['hyd', 'salt', 'oil', 'pieces', 'outHours']) { const v = readNum(k); if (v !== '' && v !== undefined) p[k] = v; }
  if (P.tray) {
    for (const k of trayKeys) { const v = readNum(k); if (v > 0) p[k] = v; }
    p.pieceW = trayWeight(p);
    $('trayHint').textContent = T('{a} g di impasto per cm²: {b} g per teglia.', { a: num(p.thick), b: p.pieceW });
  } else {
    const v = readNum('pieceW'); if (v > 0) p.pieceW = v;
  }
  if (isPref()) {
    const a = readNum('prefPct'), b = readNum('tPref');
    if (a) state.prefPct[state.leaven] = a;
    if (b) state.tPref[state.leaven] = b;
  }
  state.fridge = $('fridge').checked;
  state.autolysis = $('autolysis').checked;
  { const v = readNum('tDough'); if (v !== undefined) state.tDough = v; }
  $('fridgeBox').hidden = !state.fridge;
  $('corrOut').textContent = (state.correction > 0 ? '+' : '') + (state.correction || 0) + '%';
}

// Styles with a variant tied to a leaven (focaccia barese: the PAT sourdough recipe) follow the chosen leaven.
export function syncLeavenVariant() {
  const V = E.PRODUCTS[state.product].variants || [];
  if (!V.some((v) => v.leaven)) return;
  const want = V.find((v) => v.leaven === state.leaven) || V.find((v) => !v.leaven);
  const p = pp();
  if (want && (p.variant || V[0].key) !== want.key) applyVariant(p, want);
}
const emptyMarcia = (msg) => { $('panelMarcia').innerHTML = `<h2 class="tab-title">${T('Tabella di marcia')}</h2><p class="empty">${esc(msg)}</p>`; };

export function update() {
  syncLeavenVariant();
  save();
  $('planSummary').hidden = true; $('needs').hidden = true;
  if (state.blank) {
    setLast(null);
    $('alerts').replaceChildren(); $('panelDosi').replaceChildren();
    emptyMarcia(T('Scegli cosa preparare nella scheda Impasto: qui compaiono gli orari, passo per passo.'));
    paintRun(); showTab();
    return;
  }
  const p = pp();
  const w = state.w || (state.protein ? E.wFromProtein(state.protein) : 0);
  const res = E.plan({
    product: state.product, leaven: E.PRODUCTS[state.product].noYeast ? 'diretto' : state.leaven, madreType: state.madreType, madreKeep: state.madreKeep === '' ? 0 : state.madreKeep,
    prefPct: isPref() ? state.prefPct[state.leaven] : 0, tPref: isPref() ? state.tPref[state.leaven] : 0,
    startMs: state.start, bakeMs: state.bake,
    tRoom: state.tRoom || 21, tNight: state.tNight === '' || state.tNight == null ? null : state.tNight, tFridge: state.tFridge === '' ? 4 : state.tFridge, fridge: !isPref() && state.fridge && !E.PRODUCTS[state.product].noYeast,
    outHours: p.outHours, hyd: p.hyd, salt: p.salt, oil: p.oil, variant: p.variant, bakeMin: p.variant ? p.bakeMin : undefined,
    madrePct: p.variant ? p.madrePct : undefined, flourMix: p.variant ? p.flourMix : undefined,
    pieces: p.pieces || 1, pieceW: p.pieceW || 250, yeastType: state.leaven === 'diretto' ? state.yeastType : 'fresco',
    w, flourType: (state.flourId && flourById(state.flourId) || {}).t, hydAuto: state.hydAuto !== false,
    method: state.method, tFlour: state.tFlour === '' ? undefined : state.tFlour,
    correction: state.correction || 0,
    flours: flourMix(), adds: (p.adds || []).map((a) => ({ id: a.id, pct: a.where === 'top' ? 1 : a.pct, where: a.where === 'top' ? 'top' : 'in' })), oven: state.oven, autolysis: !!state.autolysis, tDough: state.tDough || undefined,
  });
  setLast(res);
  startPresets();
  renderSummary(res, w);
  const alerts = $('alerts');
  if (res.error) {
    alerts.innerHTML = `<div class="warn err">${esc(res.error)}</div>`;
    if (res.timeFix) {   // the style needs more hours: one tap moves the start (or the bake) to fit them
      const f = res.timeFix, b = document.createElement('button');
      b.type = 'button'; b.className = 'fixbtn';
      b.textContent = f.startMs ? T('Inizia {w} (stessa infornata)', { w: when(f.startMs) }) : T('Inforna {w}', { w: when(f.bakeMs) });
      b.onclick = () => { if (f.startMs) state.start = f.startMs; else state.bake = f.bakeMs; fill(); update(); };
      alerts.firstElementChild.appendChild(b);
    }
    $('panelDosi').replaceChildren(); emptyMarcia(T('Con questi orari la ricetta non torna: nella scheda Impasto trovi come sistemarli.'));
    paintRun();
    return;
  }
  alerts.innerHTML = [res.waterNote, ...res.warnings].filter(Boolean).map((t) => `<div class="warn"${res.timeFix && t === res.timeFix.warning ? ' data-weak="1"' : ''}${res.avpnFix && t === res.avpnFix.warning ? ' data-avpn="1"' : ''}${res.madreFix && t === res.madreFix.warning ? ' data-madre="1"' : ''}${res.strongFix && t === res.strongFix.warning ? ' data-strong="1"' : ''}>${esc(t)}</div>`).join('');
  if (res.madreFix) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'fixbtn'; b.textContent = T('Usa il lievito madre');
    b.onclick = () => { state.leaven = 'madre'; fill(); update(); };
    const host = alerts.querySelector('[data-madre]'); if (host) host.appendChild(b);
  }
  if (res.avpnFix) {
    const f = res.avpnFix, b = document.createElement('button');
    b.type = 'button'; b.className = 'fixbtn';
    b.textContent = f.fridgeOff ? T('Togli il frigo') : f.startMs ? T('Inizia {w} (stessa infornata)', { w: when(f.startMs) }) : T('Inforna {w}', { w: when(f.bakeMs) });
    b.onclick = () => { if (f.fridgeOff) state.fridge = false; else if (f.startMs) state.start = f.startMs; else state.bake = f.bakeMs; fill(); update(); };
    const host = alerts.querySelector('[data-avpn]'); if (host) host.appendChild(b);
  }
  // Weak flour: the fridge (mill tables give it many more hours at 4 °C) or a blend with a stronger
  // flour the user already has (favourites and own flours; linear W blend, as Italian mills teach).
  const weakHost = res.weakWarning && [...alerts.children].find((x) => x.textContent.startsWith(res.weakWarning));
  if (res.fridgeFix && weakHost) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'fixbtn'; b.textContent = T('Usa il frigo');
    b.onclick = () => { state.fridge = true; state.tFridge = 4; fill(); update(); };
    weakHost.appendChild(b);
  }
  if (weakHost && res.w && res.wRange && !state.flourId2) {
    const a = state.flourId && flourById(state.flourId);
    // Linear blend only between white soft-wheat flours (00 and 0): bran and semola change more than W.
    const white = (f) => f && (f.t === '00' || f.t === '0');
    const mine = white(a) ? [...(state.favFlours || []).map(flourById), ...(state.myFlours || [])].filter((f) => white(f) && f !== a && f.w && midW(f) >= res.wRange[0] + 20) : [];
    const best = mine.map((f) => [f, E.blendFor(midW(a), midW(f), res.wRange[0])]).filter((x) => x[1]).sort((x, y) => x[1] - y[1])[0];
    if (best) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fixbtn'; b.textContent = T('Mescola con {n} ({p}%)', { n: best[0].n, p: best[1] });
      b.onclick = () => { state.flourId2 = best[0].id; state.flourPct2 = best[1]; fill(); update(); };
      weakHost.appendChild(b);
    }
  }
  if (res.strongFix) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'fixbtn'; b.textContent = T('Fai l\'autolisi');
    b.onclick = () => { state.autolysis = true; fill(); update(); };
    const host = alerts.querySelector('[data-strong]'); if (host) host.appendChild(b);
  }
  if (res.timeFix) {
    const f = res.timeFix;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'fixbtn';
    b.textContent = f.startMs ? T('Inizia {w} (stessa infornata)', { w: when(f.startMs) }) : T('Inforna {w}', { w: when(f.bakeMs) });
    b.onclick = () => { if (f.startMs) state.start = f.startMs; else state.bake = f.bakeMs; fill(); update(); };
    const host = alerts.querySelector('[data-weak]'); if (host) host.appendChild(b);
  }
  renderDosi(res, w);
  renderMarcia(res);
  paintRun();
  showTab();
}

export function renderSummary(res, w) {
  const p = pp(), P = E.PRODUCTS[state.product];
  const n = p.pieces || 1;
  $('cWhat').textContent = P.tray ? `${n} × ${p.trayShape === 'tonda' ? 'Ø ' + p.trayD : p.trayL + '×' + p.trayW} cm` : `${n} × ${p.pieceW} g`;
  const Y = { fresco: T('lievito di birra fresco'), secco: T('lievito secco attivo'), istantaneo: T('lievito secco istantaneo') };
  $('cLeaven').textContent = state.leaven === 'diretto' ? Y[state.yeastType]
    : state.leaven === 'madre' ? (state.madreType === 'licoli' ? T('licoli') : T('lievito madre'))
    : T(state.leaven === 'biga' ? 'biga al {p}%' : 'poolish al {p}%', { p: state.prefPct[state.leaven] });
  $('cFridgeWrap').hidden = isPref();
  $('cFridge').textContent = res.fridge ? T('{h} h a {t} °C', { h: Math.round(res.fridgeH), t: num(state.tFridge === '' ? 4 : state.tFridge) }) : T('no');
  $('cStart').textContent = hm(state.start); $('cStartDay').textContent = dayName(state.start);
  $('cStartLbl').textContent = T('Inizio');
  $('heroTitle').innerHTML = `${esc(P.label)} <span class="h2n">${P.tray ? $('cWhat').textContent : `${fin(n)} × ${fin(p.pieceW || 250)} g`}</span>`;
  $('cBake').textContent = hm(state.bake); $('cBakeDay').textContent = dayName(state.bake);
  $('cTemp').textContent = `${num(state.tRoom || 21)} °C${state.tNight !== '' && state.tNight != null && state.tNight < (state.tRoom || 21) ? ' · ' + T('notte {t} °C', { t: num(state.tNight) }) : ''}`;
  const ad = (p.adds || []).filter((a) => E.ADDS[a.id]);
  $('addSum').textContent = ad.length ? ad.map((a) => E.ADDS[a.id].name.replace(' in polvere', '').toLowerCase() + (a.where === 'top' ? ' ' + (E.ADDS[a.id].cat === 'seme' ? T('in crosta') : T('sopra')) : '')).join(' · ') : T('nessuno');
  $('cOven').textContent = (E.OVENS[state.oven] || E.OVENS.casa).label;
  const tot = (state.bake - state.start) / 3.6e6;
  $('span').textContent = tot > 0 ? E.fmtH(tot) : '—';
  const fl = state.flourId && flourById(state.flourId), fl2 = state.flourId2 && flourById(state.flourId2);
  $('cFlour').textContent = fl ? (fl2 ? `${fl.n} + ${fl2.n}` : `${fl.n} · ${wTxt(fl)}`) : state.w ? `W ${state.w}` : state.protein ? `W ~${w}` : T('da scegliere');
  $('recipeSum').textContent = T('acqua {a}%', { a: num(res && res.hyd != null ? Math.round(res.hyd * 10) / 10 : p.hyd) }) + (res && res.hydInfo && res.hydInfo.lowered ? ' ' + T('(adattata)') : '') + ' · ' + T('sale {s}%', { s: num(p.salt) }) + (p.oil ? ' · ' + T('olio {o}%', { o: num(p.oil) }) : '');
  const M = { mano: T('a mano'), planetaria: T('planetaria'), spirale: T('spirale') };
  $('workSum').textContent = [M[state.method] || M.mano, !isPref() && state.autolysis ? T('autolisi') : '', state.correction ? T('lievito {c}%', { c: (state.correction > 0 ? '+' : '') + state.correction }) : ''].filter(Boolean).join(' · ');
  const noFlour = flourMissing();
  $('setSum').textContent = [$('cWhat').textContent, $('cLeaven').textContent, noFlour ? T('farina da scegliere') : ''].filter(Boolean).join(' · ');
  $('setSum').classList.toggle('warn-t', noFlour);
  renderCurve(res);
  paintMarks();
}

export function renderDosi(res, w) {
  const yeastRows = res.sections.flatMap((s) => s.rows.filter((x) => x.yeast && x.g > 0));
  const minY = yeastRows.length ? Math.min(...yeastRows.map((x) => x.g)) : 99;
  let tip = '';
  if (minY < 1.5) tip = T('Per pesare {g} di lievito usa una bilancia di precisione.', { g: fmtG(minY) });
  const wFor = res.product && res.product.noYeast ? '' : res.leaven === 'biga' ? T('per la biga') : T('per {h} di lievitazione', { h: E.fmtH(res.totalH) });
  // The W range alone means nothing to most people: say how strong that flour is.
  const wMid = (res.wRange[0] + res.wRange[1]) / 2;
  const wClass = wMid < 170 ? T('farina debole') : wMid < 260 ? T('farina media') : wMid < 330 ? T('farina forte') : T('farina molto forte');
  const fl = state.flourId && flourById(state.flourId);
  const mixOn = state.flourId2 && flourById(state.flourId2);
  const flourNote = fl && mixOn ? ' · ' + T('il tuo mix: W {w}', { w: res.w }) + ` ${okW(res.w, res.wRange) ? '✓' : '⚠'}` : fl ? ' · ' + T('la tua: {n}, {w}', { n: esc(fl.n), w: wTxt(fl) }) + ` ${fitsNow(fl, res.wRange) ? '✓' : '⚠'}` : !state.w && state.protein ? ' ' + T('(la tua ~W {w})', { w }) : '';
  const cards = res.sections.map((s, i) => `
    <div class="card">
      ${s.title ? `<h3>${esc(s.title)}</h3>` : ''}
      <table data-s="${esc(s.k || i)}">
        ${s.rows.map((x) => `<tr><td>${esc(Units.text(x.name))}</td><td class="p">${x.pct != null ? fmtPct(x.pct) : ''}</td><td class="g">${fmtG(x.g)}</td></tr>`).join('')}
        ${s.total ? `<tr class="tot"><td>${T('Totale')}</td><td class="p"></td><td class="g">${fmtG(s.total)}</td></tr>` : ''}
      </table>
      ${s.pctNote ? `<p class="small">${esc(s.pctNote)}</p>` : ''}
      ${s.note ? `<p class="small">${esc(s.note)}</p>` : ''}
      ${i === res.sections.length - 1 && tip ? `<p class="small">${esc(tip)}</p>` : ''}
    </div>`).join('');
  const h = res.hydInfo;
  let hydNote = '';
  if (h && h.lowered) hydNote = `<div class="note-hyd">${T('Acqua abbassata al {u}% (lo stile dice {a}%): la tua farina W {w} non regge di più.', { u: num(h.used), a: num(h.asked), w: res.w })} <button type="button" class="link" id="hydOff">${T('Usa comunque {a}%', { a: num(h.asked) })}</button></div>`;
  else if (h && state.hydAuto === false && h.asked > h.cap) hydNote = `<div class="note-hyd">${T('Stai usando il {a}% d\'acqua, oltre il {c}% che questa farina regge.', { a: num(h.asked), c: num(h.cap) })} <button type="button" class="link" id="hydOn">${T('Adatta alla farina')}</button></div>`;
  else if (h && h.cap - h.asked >= 5) hydNote = `<div class="note-hyd">${T('La tua farina regge fino al {c}% d\'acqua: se vuoi un impasto più leggero e alveolato puoi alzarla in "Idratazione".', { c: num(h.cap) })}</div>`;
  const allRows = res.sections.filter((s) => s.k !== 'top' && !s.extra && s.k !== 'refresh').flatMap((s) => s.rows);
  const sumK = (k) => allRows.filter((x) => x.k === k).reduce((a, x) => a + x.g, 0);
  const flourG = sumK('flour'), waterG = sumK('water'), yeastG = sumK('yeast'), madreG = sumK('madre');
  const P0 = res.product, pp0 = pp();
  const prevStats = new Map([...$('needs').querySelectorAll('.stat')].map((s) => [s.classList[1], s.firstElementChild.textContent]));
  $('planSummary').innerHTML = `<div class="actbar-in"><button type="button" class="btn" id="summaryGuide">${T('Avvia guida')}</button>
    <button type="button" class="ab" id="summaryWhen">${T('Orari')}</button><button type="button" class="ab" id="summaryDoses">${T('Dosi')}</button></div>`;
  $('needs').innerHTML = `<div class="stats" role="group" aria-label="${esc(T('Cosa ti serve'))}"><div class="stat flour"><b>${fmtG(flourG)}</b><span>${T('farina')}</span></div>${waterG >= 0.5 ? `<div class="stat water"><b>${fmtG(waterG)}</b><span>${res.leaven === 'biga' || res.leaven === 'poolish' ? T('acqua') : T('acqua a {t} °C', { t: Math.round(Math.min(35, Math.max(4, res.waterTemp))) })}</span></div>` : ''}
    ${P0.noYeast ? '' : `<div class="stat yeast"><b>${madreG ? fmtG(madreG) : fmtG(yeastG)}</b><span>${madreG ? T('lievito madre') : T('lievito')}</span></div>`}</div>`;
  $('planSummary').hidden = false; $('needs').hidden = false;
  // A number that changed rolls into place, so the eye catches what the last choice moved.
  for (const s of $('needs').querySelectorAll('.stat')) roll(s.firstElementChild, prevStats.get(s.classList[1]));
  $('summaryWhen').onclick = () => document.querySelector('#hero .when-card').click();
  const run = activeRunNow();
  if (run) $('summaryGuide').textContent = T('Riprendi la guida');
  $('summaryGuide').onclick = () => Lab.ready && Lab.openGuide();
  $('summaryDoses').onclick = focusDoses;
  const doseKey = (td) => td.closest('table').dataset.s + '|' + td.parentElement.firstElementChild.textContent;
  const prevDoses = new Map([...$('panelDosi').querySelectorAll('td.g')].map((td) => [doseKey(td), td.textContent]));
  $('panelDosi').innerHTML = hydNote + `
    ${P0.noYeast ? '' : `<button type="button" class="linkbtn why-y" id="whyYeast">${T('Perché questa dose di lievito?')}</button>`}
    <div class="wline"><b>${wClass} · W ${res.wRange[0]}-${res.wRange[1]}</b> <span>${wFor}${flourNote}</span> · <span>${T('impasto finito a {t} °C', { t: res.tDough })}</span></div>
    ${cards}
    <div class="actions"><button type="button" class="btn alt" id="shareRecipe">${T('Condividi ricetta')}</button></div>
    <div class="actions"><button type="button" class="btn alt" id="saveRecipe">${T('Salva tra le mie ricette')}</button><button type="button" class="btn alt" id="pdfBtn">${T('Scarica PDF')}</button></div>`;
  for (const td of $('panelDosi').querySelectorAll('td.g')) roll(td, prevDoses.get(doseKey(td)));
  $('shareRecipe').onclick = () => shareRecipe('shareRecipe');
  $('saveRecipe').onclick = () => Lab.ready && Lab.saveRecipe();
  $('pdfBtn').onclick = () => Lab.ready && Lab.pdfPlan();
  if ($('whyYeast')) $('whyYeast').onclick = () => whyYeast(res);
  if ($('hydOff')) $('hydOff').onclick = () => { state.hydAuto = false; update(); };
  if ($('hydOn')) $('hydOn').onclick = () => { state.hydAuto = true; update(); };
}

export function focusDoses() {
  const doses = $('panelDosi');
  $('dosiAcc').open = true;
  doses.focus({ preventScroll: true });
  doses.scrollIntoView({ block: 'start' });
}

export function renderMarcia(res) {
  const now = Date.now();
  const tl = res.timeline;
  const live = now >= tl[0].t - 30 * 60000 && now <= tl[tl.length - 1].t + 3600000;
  const nextIdx = live ? tl.findIndex((s, i) => (tl[i + 1] ? tl[i + 1].t > now : true)) : -1;
  const run = activeRunNow();
  let html = `<h2 class="tab-title">${T(run ? 'Orari della nuova ricetta' : 'Tabella di marcia')}</h2>${run ? `<div class="actions top"><button type="button" class="btn" id="guideBtn">${T('Mostra la ricetta in corso')}</button></div>` : ''}`, curDay = '';
  tl.forEach((s, i) => {
    const d = dayName(s.t);
    if (d !== curDay) { html += `<div class="day">${esc(d)}</div>`; curDay = d; }
    const cls = i === nextIdx ? ' next' : live && i < nextIdx ? ' past' : '';
    html += stepHtml({ time: hm(s.t), title: s.title, text: s.text, how: T('Come si fa'), cls, badge: i === nextIdx ? `<span class="badge">${T('ora')}</span>` : '' });
  });
  const chev = '<svg class="chev" aria-hidden="true"><use href="#i-chev"/></svg>';
  html += `<div class="marcia-more"><button type="button" class="row" id="icsBtn"><span class="rt"><b>${T('Promemoria nel calendario')}</b></span>${chev}</button><button type="button" class="row" id="qrBtn"><span class="rt"><b>${T('Mostra il codice QR')}</b></span>${chev}</button></div>`;
  $('panelMarcia').innerHTML = html;
  $('icsBtn').onclick = () => exportIcs();
  if (run) $('guideBtn').onclick = () => { setPlanNew(false); update(); window.scrollTo(0, 0); };
  $('qrBtn').onclick = showQr;
}

let shown = null, shownSub = null;
export function showTab() {
  let t = state.tab;
  if (PANTRY.includes(t)) { state.pantry = t; t = 'dispensa'; }
  if (!SECTIONS.some(([key]) => key === t)) t = 'dosi';
  state.tab = t;
  const sub = PANTRY.includes(state.pantry) ? state.pantry : 'farine';
  state.pantry = sub;
  for (const [k, tab, panel] of SECTIONS) {
    $(tab).setAttribute('aria-selected', String(k === t));
    $(tab).tabIndex = k === t ? 0 : -1;
    $(panel).hidden = k !== t;
  }
  for (const b of $('pantrySwitch').children) b.setAttribute('aria-selected', String(b.dataset.v === sub));
  $('panelMadre').hidden = sub !== 'madre'; $('panelFarine').hidden = sub !== 'farine';
  // The section you open rises into view, sliding in from the side of the one you left.
  const at = (k) => SECTIONS.findIndex(([key]) => key === k);
  if (t !== shown) enter($(SECTIONS[at(t)][2]), shown ? at(t) - at(shown) : 0);
  else if (t === 'dispensa' && sub !== shownSub) enter($(sub === 'madre' ? 'panelMadre' : 'panelFarine'), PANTRY.indexOf(sub) - PANTRY.indexOf(shownSub));
  shown = t; shownSub = sub;
  if (t === 'dispensa' && sub === 'farine') renderLibrary();
  if (t === 'dispensa' && sub === 'madre' && Starter.ready) Starter.mount($('panelMadre'));
  if (t === 'diario' && Lab.ready) Lab.render();
}

// How the yeast was worked out: time and temperatures turned into equivalent hours at 25 °C, then
// the dose for those hours, the personal correction, and what to do if the dough runs early or late.
export function whyYeast(res) {
  let d = $('sheet-why');
  if (!d) { d = document.createElement('dialog'); d.className = 'sheet info-sheet'; d.id = 'sheet-why'; document.body.appendChild(d); d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); }
  const teq = Math.round(res.teq * 10) / 10, c = state.correction || 0;
  const env = [T('cucina a {t} °C', { t: num(state.tRoom || 21) })];
  if (res.fridge) env.push(T('frigo a {t} °C per {h}', { t: num(state.tFridge === '' ? 4 : state.tFridge ?? 4), h: E.fmtH(res.fridgeH) }));
  const pref = res.leaven === 'biga' || res.leaven === 'poolish', madre = res.leaven === 'madre';
  d.innerHTML = `<div class="sh-head"><h2>${T('Come ho calcolato il lievito')}</h2><button type="button" class="done">${T('Ho capito')}</button></div>
    <ol class="why-list">
      <li><b>${T('Il tempo')}</b><span>${esc(T('{h} dall\'impasto all\'infornata, con {e}.', { h: E.fmtH(res.totalH), e: env.join(', ') }))}</span></li>
      <li><b>${T('Il tempo "equivalente"')}</b><span>${esc(T('Il lievito lavora più in fretta al caldo e quasi si ferma al freddo: quelle ore valgono come {t} ore a 25 °C. Ogni 10 °C in più la velocità raddoppia.', { t: num(teq) }))}</span></li>
      <li><b>${T('La dose')}</b><span>${esc(madre ? T('Il lievito madre si calcola come il lievito di birra fresco per quelle ore, moltiplicato per 43 (il licoli un terzo in più): lavora molto più lentamente.') : pref ? T('Il prefermento ha il suo lievito, calcolato sulle sue ore e sulla sua temperatura; nell\'impasto finale se ne aggiunge solo se la quota di prefermento è bassa.') : T('Più ore equivalenti, meno lievito: con 2,5 ore a 25 °C serve circa il 2% di lievito fresco sulla farina, con 10 ore lo 0,3%. Il lievito secco, attivo o istantaneo, è circa un terzo del fresco.'))}</span></li>
      <li><b>${T('La tua correzione')}</b><span>${esc(c ? T('Hai impostato {c}% sul lievito: è già compreso.', { c: (c > 0 ? '+' : '') + c }) : T('Nessuna: se le tue prove arrivano sempre in anticipo o in ritardo, alla fine della guida ti propongo una correzione.'))}</span></li>
    </ol>
    <p class="hint">${esc(T('È una stima: farina, lievito e cucina cambiano da casa a casa. Se l\'impasto è indietro allunga i tempi, non aggiungere lievito a impasto fatto. Se la prossima volta vuoi correggere, cambia il lievito del 10-15% per volta.'))}</p>`;
  d.querySelector('.done').onclick = () => d.close();
  openDialog(d);
}

export function init() {
  if (document.fonts) { document.fonts.ready.then(() => fitNames()); document.fonts.addEventListener('loadingdone', () => fitNames()); }

}
