// Farine tab: mills, search, type chips, filters.
import * as E from '../engine.js';
import { T } from '../i18n.js';
import { $, esc } from '../format.js';
import { ImpastiApp } from '../app.js';
import { FlourInfo } from '../flourinfo.js';
import { PCATS, SHORT } from './catalog.js';
import { allFlours, norm, renderFlours, renderPick, wTxt } from './flours.js';
import { save, state } from './state.js';
import { flip } from './motion.js';

// ---------- flour library tab ----------
// No search: favourites, then one card per mill. Tap a mill to scroll its flours; search looks everywhere
// (or inside the open mill). At the bottom, how to add a missing flour.
// Farine tab: search, type chips, and a filter panel (W range, minimum protein, style it suits, order).
export const lib = { q: '', mill: '', type: '', wMin: '', wMax: '', prot: '', style: '', sort: '', open: false };
export const TYPES = [['', T('Tutte')], ['00', '00'], ['0', '0'], ['1', '1'], ['2', '2'], ['integrale', T('Integrale')], ['semola', T('Semola')]];
export const libFiltered = () => !!(lib.type || lib.wMin || lib.wMax || lib.prot || lib.style || lib.sort);
export const protOf = (f) => (f.pr ? f.pr[0] : f.p != null && f.p !== '' ? Number(f.p) : null);
export function libPass(f) {
  const m = (f.w[0] + f.w[1]) / 2;
  if (lib.type && (f.t || '') !== lib.type) return false;
  if (lib.wMin && f.w[1] < Number(lib.wMin)) return false;
  if (lib.wMax && f.w[0] > Number(lib.wMax)) return false;
  if (lib.prot && !(protOf(f) >= Number(lib.prot))) return false;
  if (lib.style && E.flourFit(f, lib.style).level < 2) return false;
  return m > 0;
}
export function libSort(list) {
  const fit = (f) => (lib.style ? E.flourFit(f, lib.style).level : 0);
  const by = {
    wa: (a, b) => a.w[0] - b.w[0], wd: (a, b) => b.w[1] - a.w[1],
    p: (a, b) => (protOf(b) ?? -1) - (protOf(a) ?? -1),
    n: (a, b) => a.m.localeCompare(b.m) || a.n.localeCompare(b.n),
  }[lib.sort];
  return by ? list.sort((a, b) => (fit(b) - fit(a)) || by(a, b)) : list;
}
export const millKey = (m) => norm(m.replace(/^(Molino|Mulino|Molini|Mulini|Molina) /i, ''));
export function fItem(f, favs) {
  return `<button type="button" class="fitem" data-id="${esc(f.id)}"><b>${favs.includes(f.id) ? '\u2665\uFE0E ' : ''}${esc(f.n)}${f.est ? `<span class="tag ind">${T('stimato')}</span>` : !f.official ? `<span class="tag ind">${T('indicativo')}</span>` : ''}${state.flourId === f.id ? `<span class="tag ok">${T('in uso')}</span>` : ''}${lib.style ? (() => { const x = E.flourFit(f, lib.style); return `<span class="fit fit-${['bad', 'meh', 'good', 'top'][x.level]}">${esc(x.label)}</span>`; })() : ''}</b><span class="wbadge">${wTxt(f).replace('W ', 'W<br>')}</span><span>${lib.mill ? '' : esc(f.m) + (f.t ? ' · ' : '')}${f.t ? T('tipo {t}', { t: esc(f.t) }) : ''}${f.u ? ' · ' + esc(f.u) : ''}</span></button>`;
}
export function renderLibrary() {
  const box = $('panelFarine');
  if (!box.dataset.built) {
    box.dataset.built = '1';
    box.innerHTML = `<h2 class="tab-title">${T('Farine')}</h2>
      <div class="lib-search">
        <input type="search" id="libQ" placeholder="${T('Cerca farina, molino o W (es. 300)')}" autocomplete="off" aria-label="${T('Cerca farina')}">
        <button type="button" id="libFilt" class="chip-f" aria-expanded="false" aria-controls="libFilters">${T('Filtri')}</button>
      </div>
      <div class="chips" id="libTypes">${TYPES.map(([k, l]) => `<button type="button" data-t="${k}" aria-pressed="${k === lib.type}">${l}</button>`).join('')}</div>
      <div class="lib-filt" id="libFilters" hidden>
        <div class="pair"><label>${T('W da')}<input type="number" id="libWMin" inputmode="numeric" step="10" min="80" max="500" placeholder="180"></label><label>${T('W fino a')}<input type="number" id="libWMax" inputmode="numeric" step="10" min="80" max="500" placeholder="400"></label></div>
        <label>${T('Proteine almeno')}<select id="libProt"><option value="">${T('Qualsiasi')}</option>${[10, 11, 12, 13, 14].map((p) => `<option value="${p}">${p}%</option>`).join('')}</select></label>
        <label>${T('Adatta a')}<select id="libStyle"></select></label>
        <label>${T('Ordina')}<select id="libSort"><option value="">${T('Per molino')}</option><option value="wa">${T('W dalla più debole')}</option><option value="wd">${T('W dalla più forte')}</option><option value="p">${T('Più proteine')}</option><option value="n">${T('Nome A-Z')}</option></select></label>
        <button type="button" class="linkbtn" id="libReset">${T('Azzera filtri')}</button>
      </div>
      <div id="libBody"></div>`;
    $('libQ').oninput = (e) => { lib.q = e.target.value; renderLibrary(); };
    $('libFilt').onclick = () => { lib.open = !lib.open; renderLibrary(); };
    $('libTypes').onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      lib.type = b.dataset.t; renderLibrary();
    };
    const fset = (k) => (e) => { lib[k] = e.target.value; renderLibrary(); };
    $('libWMin').oninput = fset('wMin'); $('libWMax').oninput = fset('wMax');
    $('libProt').onchange = fset('prot'); $('libStyle').onchange = fset('style'); $('libSort').onchange = (e) => { const glide = flip($('libBody'), '.fitem[data-id]', (x) => x.dataset.id); lib.sort = e.target.value; renderLibrary(); glide(); };
    $('libReset').onclick = () => { Object.assign(lib, { type: '', wMin: '', wMax: '', prot: '', style: '', sort: '' }); for (const id of ['libWMin', 'libWMax', 'libProt', 'libStyle', 'libSort']) $(id).value = ''; renderLibrary(); };
    $('libBody').addEventListener('click', (e) => {
      const m = e.target.closest('[data-mill]');
      if (m) { lib.mill = m.dataset.mill; lib.q = ''; $('libQ').value = ''; renderLibrary(); window.scrollTo(0, 0); return; }
      if (e.target.closest('#libBack')) { lib.mill = ''; renderLibrary(); return; }
      if (e.target.closest('#libAsk')) {   // the Farina sheet adds what is searched there to the user's own flours
        $('flourQ').value = lib.q.trim() || lib.mill;
        const was = { flourId: state.flourId, flourId2: state.flourId2 };
        Object.assign(state, { flourId: null, flourId2: null });
        ImpastiApp.openSheet('flour'); renderPick(); renderFlours(); $('flourQ').focus();
        // Closed without adding or choosing one: the flour in use stays.
        $('sheet-flour').addEventListener('close', () => { if (!state.flourId) { Object.assign(state, was); save(); renderPick(); } }, { once: true });
        return;
      }
      const b = e.target.closest('.fitem[data-id]');
      if (b) { if (FlourInfo.ready) FlourInfo.open(b.dataset.id); else ImpastiApp.useFlour(b.dataset.id); }
    });
  }
  for (const b of $('libTypes').querySelectorAll('[data-t]')) b.setAttribute('aria-pressed', String(b.dataset.t === lib.type));
  $('libFilters').hidden = !lib.open;
  $('libFilt').setAttribute('aria-expanded', String(lib.open));
  $('libFilt').classList.toggle('on', !!(lib.wMin || lib.wMax || lib.prot || lib.style || lib.sort));
  const sel = $('libStyle');
  if (!sel.options.length) sel.innerHTML = `<option value="">${T('Qualsiasi impasto')}</option>` + PCATS.map(([, name, list]) => `<optgroup label="${esc(name)}">${list.filter((p) => E.PRODUCTS[p]).map((p) => `<option value="${esc(p)}">${esc(SHORT[p] || E.PRODUCTS[p].label)}</option>`).join('')}</optgroup>`).join('');
  $('libQ').placeholder = lib.mill ? T('Cerca in {m}', { m: lib.mill }) : T('Cerca farina, molino o W (es. 300)');
  const toks = norm(lib.q.trim()).split(/\s+/).filter(Boolean);
  const favs = state.favFlours || [];
  const all = allFlours().map((f) => (state.myFlours || []).includes(f) ? Object.assign({ mine: true }, f) : f).filter(libPass);
  const byW = (a, b) => (favs.includes(b.id) - favs.includes(a.id)) || (a.w[0] - b.w[0]) || a.n.localeCompare(b.n);
  const foot = `<div class="lib-foot"><p>${T('Non trovi la tua farina?')}</p><button type="button" class="btn alt" id="libAsk">${T('Aggiungila alle tue')}</button></div>`;
  let html;
  if (!toks.length && !lib.mill && !libFiltered()) {
    const groups = new Map();
    for (const f of all) { if (!groups.has(f.m)) groups.set(f.m, []); groups.get(f.m).push(f); }
    const mills = [...groups.keys()].sort((a, b) => millKey(a).localeCompare(millKey(b)));
    const fav = all.filter((f) => favs.includes(f.id));
    html = (fav.length ? `<h3 class="lib-h">${T('Preferite')}</h3><div class="lib-list">${fav.map((f) => fItem(f, favs)).join('')}</div>` : '')
      + `<h3 class="lib-h">${T('Molini')}<span>${T('{n} molini · {f} farine', { n: mills.length, f: all.length })}</span></h3>`
      + `<div class="mill-list">${mills.map((m, i) => { const l = groups.get(m), ch = (millKey(m)[0] || '').toUpperCase(), prev = i ? (millKey(mills[i - 1])[0] || '').toUpperCase() : ''; const lo = Math.min(...l.map((f) => f.w[0])), hi = Math.max(...l.map((f) => f.w[1]));
        return `${ch !== prev ? `<div class="alpha" aria-hidden="true">${esc(ch)}</div>` : ''}<button type="button" class="mill" data-mill="${esc(m)}"><b>${esc(m)}</b><span>${l.length === 1 ? T('1 farina') : T('{n} farine', { n: l.length })} · W ${lo === hi ? lo : lo + '-' + hi}</span><svg class="chev"><use href="#i-chev"/></svg></button>`; }).join('')}</div>`;
  } else {
    const list = all.filter((f) => (!lib.mill || f.m === lib.mill) && toks.every((t) => {
      const n = Number(t.replace(/^w/, '')); if (n >= 80 && n <= 500) return f.w[0] - 15 <= n && n <= f.w[1] + 15;
      return norm(`${f.m} ${f.n} ${f.t ? 'tipo ' + f.t : ''} ${f.u || ''}`).includes(t);
    })).sort((a, b) => lib.mill ? byW(a, b) : (favs.includes(b.id) - favs.includes(a.id)) || millKey(a.m).localeCompare(millKey(b.m)) || (a.w[0] - b.w[0]));
    libSort(list);
    html = (lib.mill ? `<div class="lib-mill"><button type="button" class="linkbtn" id="libBack">‹ ${T('Tutti i molini')}</button><h3>${esc(lib.mill)}</h3></div>` : '')
      + `<p class="lib-count">${list.length === 1 ? T('1 farina') : T('{n} farine', { n: list.length })}</p>`
      + (list.length ? `<div class="lib-list">${list.slice(0, 150).map((f) => fItem(f, favs)).join('')}</div>` : `<p class="row empty">${T('Nessuna farina trovata')}</p>`)
      + (list.length > 150 ? `<p class="lib-count">${T('Affina la ricerca per vedere le altre.')}</p>` : '');
  }
  $('libBody').innerHTML = html + foot;
}
