// Flours for the dough: the list (data/flours.json), the picker in the Farina sheet, blends of two flours.
import FLOURS_SEED from '../flours-seed.js';
import { T } from '../i18n.js';
import { $, esc, fin, num, safeUrl } from '../format.js';
import { heart } from './motion.js';
import { last, save, state } from './state.js';
import { fill, renderSummary, update } from './view.js';

// ---------- flours ----------
export const norm = (x) => String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const VISIBLE = FLOURS_SEED.filter((f) => !f.hidden);
export const allFlours = () => VISIBLE.concat(state.myFlours || []);
// A W written by hand is a flour too ("manual:300"), so it can be mixed like any other.
export const manualFlour = (id) => { const w = Number(String(id).slice(7)); return w >= 80 && w <= 500 ? { id, m: T('Scritta a mano'), n: T('Farina W {w}', { w }), w: [w, w], manual: true, official: true } : null; };
export const flourById = (id) => (String(id).startsWith('manual:') ? manualFlour(id) : FLOURS_SEED.find((f) => f.id === id) || (state.myFlours || []).find((f) => f.id === id));
export const wTxt = (f) => { const a = fin(f.w && f.w[0]), b = fin(f.w && f.w[1]); return a === b ? `W ${a}` : `W ${a}-${b}`; };
// Same margins as the plan's warnings (engine.js): weak under W-20, too strong only over W+60 and under 12 hours.
export const okW = (w, r) => !!r && w >= r[0] - 20 && (w <= r[1] + 60 || (last && last.totalH >= 12));
export const fitsNow = (f, r) => okW(midW(f), r);   // status of the chosen flour
export const suits = (f, r) => r && f.w[1] >= r[0] - 10 && f.w[0] <= r[1] + 10;   // flours to suggest: close to the range
export let mixPicking = false;
export const midW = (f) => Math.round((f.w[0] + f.w[1]) / 2 / 5) * 5;
export function pickFlour(id) {
  const f = flourById(id); if (!f) return;
  if (mixPicking && state.flourId) { state.flourId2 = id; mixPicking = false; }
  else { state.flourId = id; state.w = midW(f); state.protein = ''; }
  $('flourQ').value = '';
  fill(); update(); renderFlours();
}
export function flourMix() {
  const a = state.flourId && flourById(state.flourId), b = state.flourId2 && flourById(state.flourId2);
  if (!a || !b) return null;
  const p2 = state.flourPct2 || 30;
  return [{ name: a.n, w: midW(a), type: a.t, pct: 100 - p2 }, { name: b.n, w: midW(b), type: b.t, pct: p2 }];
}
// Blend line: shares, average W and whether it suits this dough (refreshed while the slider moves).
export function mixInfo(f, f2) {
  // W of the blend computed here, not from the last plan: the plan may not have caught up yet.
  const p2 = fin(state.flourPct2, 30);
  const r = last && !last.error ? last.wRange : null, w = Math.round(midW(f) * (100 - p2) / 100 + midW(f2) * p2 / 100);
  return `${100 - p2}% ${esc(f.n)} + ${p2}% ${esc(f2.n)} → ${T('W medio')} ${w || ''}${r && w ? ' ' + (okW(w, r) ? T('✓ adatta a questo impasto') : T('⚠ per questo impasto serve W {a}-{b}', { a: r[0], b: r[1] })) : ''}`;
}
let favGo = false; // play the heart filling on the next draw
export function renderPick() {
  const f = state.flourId && flourById(state.flourId);
  if (!f) { $('flourPick').replaceChildren(); $('flourQ').hidden = false; return; }
  const f2 = state.flourId2 && flourById(state.flourId2);
  const fav = (state.favFlours || []).includes(f.id);
  const r = last && !last.error ? last.wRange : null;
  const bits = [f.est ? T('{w} stimato dalle proteine', { w: wTxt(f) }) : wTxt(f), f.pl ? `P/L ${f.pl}` : '', f.pr ? T('proteine {p}%', { p: num(f.pr[0]) + (f.pr[1] !== f.pr[0] ? '-' + num(f.pr[1]) : '') }) : f.p ? T('proteine {p}%', { p: num(f.p) }) : '', f.t ? T('tipo {t}', { t: f.t }) : ''].filter(Boolean).join(' · ');
  $('flourPick').innerHTML = `<div class="picked"><b>${esc(f.n)}${f.mine ? `<span class="tag mine">${T('mia')}</span>` : f.est ? `<span class="tag ind">${T('W stimato')}</span>` : !f.official ? `<span class="tag ind">${T('indicativo')}</span>` : ''}</b>
    <span>${esc(f.m)}${f.manual ? '' : ' · ' + esc(bits)}</span>${f.u ? `<br><span>${esc(f.u)}</span>` : ''}
    ${r && !f2 ? `<br><span>${fitsNow(f, r) ? T('✓ adatta a questo impasto') : T('⚠ per questo impasto serve W {a}-{b}', { a: r[0], b: r[1] })}</span>` : ''}
    <div class="row">${safeUrl(f.src) ? `<a href="${esc(safeUrl(f.src))}" target="_blank" rel="noopener">${f.official ? T('Scheda del molino') : T('Fonte')}</a>` : ''}<button type="button" id="flourChange">${T('Cambia')}</button>${f.manual ? '' : `<button type="button" id="flourFav" aria-pressed="${fav}">${heart(fav, favGo)}${T('Preferita')}</button>`}${f.mine ? `<button type="button" id="flourDel">${T('Elimina dalle mie')}</button>` : ''}</div></div>`
    + (f2 ? `<div class="picked mix"><b>${T('Mix con {x}', { x: esc(f2.n) })}</b><span>${esc(f2.m)} · ${wTxt(f2)}</span>
        <label class="mixrow">${T('Seconda farina:')} <output id="mixOut">${fin(state.flourPct2, 30)}%</output><input type="range" id="mixPct" min="10" max="90" step="5" value="${fin(state.flourPct2, 30)}"></label>
        <span id="mixInfo">${mixInfo(f, f2)}</span>
        <div class="row"><button type="button" id="mixOff">${T('Togli il mix')}</button></div></div>`
      : mixPicking ? `<p class="hint">${T('Cerca qui sotto la seconda farina del mix.')}</p>` : `<button type="button" class="link" id="mixOn">+ ${T('Mescola con un\'altra farina')}</button>`);
  $('flourQ').hidden = !mixPicking;
  favGo = false;
  if ($('flourFav')) $('flourFav').onclick = () => { favGo = true; const L = state.favFlours || []; state.favFlours = L.includes(f.id) ? L.filter((x) => x !== f.id) : L.concat(f.id); save(); renderPick(); };
  if ($('mixOn')) $('mixOn').onclick = () => { mixPicking = true; renderPick(); renderFlours(); $('flourQ').focus(); };
  if ($('mixOff')) $('mixOff').onclick = () => { state.flourId2 = null; update(); renderPick(); };
  if ($('mixPct')) $('mixPct').oninput = (e) => { state.flourPct2 = Number(e.target.value); $('mixOut').textContent = state.flourPct2 + '%'; update(); $('mixInfo').innerHTML = mixInfo(f, f2); };
  $('flourChange').onclick = () => { state.flourId = null; state.flourId2 = null; mixPicking = false; save(); renderPick(); renderFlours(); renderSummary(last, state.w); $('flourQ').focus(); };
  if (f.mine) $('flourDel').onclick = () => { state.myFlours = state.myFlours.filter((x) => x.id !== f.id); state.flourId = null; state.w = ''; fill(); update(); renderFlours(); };
}
export function renderFlours() {
  const box = $('flourList');
  $('addFlour').hidden = true;
  if (state.flourId && !mixPicking) { box.replaceChildren(); return; }
  const q = norm($('flourQ').value.trim());
  const r = last && !last.error ? last.wRange : null;
  let list, head = '';
  if (!q) {
    if (!r) { box.replaceChildren(); return; }
    const mid = (r[0] + r[1]) / 2;
    const favs = (state.favFlours || []).map(flourById).filter(Boolean);
    list = favs.concat(allFlours().filter((f) => suits(f, r) && !favs.includes(f)).sort((a, b) => Math.abs((a.w[0] + a.w[1]) / 2 - mid) - Math.abs((b.w[0] + b.w[1]) / 2 - mid)).slice(0, 6));
    head = T(favs.length ? 'Le tue preferite e le adatte (W {a}-{b})' : 'Adatte a questo impasto (W {a}-{b})', { a: r[0], b: r[1] });
  } else {
    const toks = q.split(/\s+/);
    list = allFlours().filter((f) => {
      const hay = norm(`${f.m} ${f.n} ${f.t ? 'tipo ' + f.t : ''} ${f.u || ''}`);
      return toks.every((t) => {
        const n = Number(t.replace(/^w/, ''));
        if (n >= 80 && n <= 500) return f.w[0] - 15 <= n && n <= f.w[1] + 15;
        return hay.includes(t);
      });
    });
    const score = (f) => { const nm = norm(`${f.m} ${f.n}`); return toks.filter((t) => new RegExp(`(^|[^a-z0-9])${t.replace(/[^a-z0-9]/g, '')}([^a-z0-9]|$)`).test(nm)).length; };
    list = list.sort((a, b) => (score(b) - score(a)) || (suits(b, r) - suits(a, r)) || a.m.localeCompare(b.m) || a.n.localeCompare(b.n)).slice(0, 30);
    head = list.length ? T(list.length === 1 ? '1 farina' : '{n} farine', { n: list.length }) : T('Nessuna farina trovata');
  }
  box.innerHTML = `<div class="fl-head">${esc(head)}</div>` + list.map((f) => `<button type="button" class="fitem" data-id="${esc(f.id)}"><b>${(state.favFlours || []).includes(f.id) ? '\u2665\uFE0E ' : ''}${esc(f.n)}${suits(f, r) ? `<span class="tag ok">${T('adatta')}</span>` : ''}${f.mine ? `<span class="tag mine">${T('mia')}</span>` : f.est ? `<span class="tag ind">${T('W stimato')}</span>` : !f.official ? `<span class="tag ind">${T('indicativo')}</span>` : ''}</b><span>${esc(f.m)} · ${wTxt(f)}${f.u ? ' · ' + esc(f.u) : ''}</span></button>`).join('')
    + (/^w?\s*\d{2,3}$/.test(q) && Number(q.replace(/\D/g, '')) >= 80 && Number(q.replace(/\D/g, '')) <= 500 ? `<button type="button" class="fitem" data-id="manual:${Number(q.replace(/\D/g, ''))}"><b>${T(mixPicking ? 'Mescola con una farina W {w} scritta a mano' : 'Usa una farina W {w} scritta a mano', { w: Number(q.replace(/\D/g, '')) })}</b><span>${T('Senza nome, non viene salvata nelle tue farine')}</span></button>` : '')
    + (q ? `<button type="button" class="fitem" id="flourAddOpen"><b>+ ${T('Aggiungi «{x}» alle mie farine', { x: esc($('flourQ').value.trim()) })}</b><span>${T('Inserisci tu il W, resta salvata su questo telefono')}</span></button>` : '');
  box.querySelectorAll('[data-id]').forEach((b) => b.addEventListener('click', () => pickFlour(b.dataset.id)));
  if (q) $('flourAddOpen').onclick = () => { $('addFlour').hidden = false; $('addName').value = $('flourQ').value.trim(); $('addW').focus(); };
}

export const setMixPicking = (v) => { mixPicking = v; };
