// Flour sheet: everything about one flour (strength, protein, P/L, the water it takes, how long it
// holds, how well it suits each style), comparison with a second flour with a blend for a target W,
// and "Impasta con questa farina". Opened from the Farine tab and the guided setup.
// Hours by W come from the mills' tables (engine.js W_HOURS); water range and fit are La Madia's estimates from W and type (engine.js absorption/flourFit), the
// same rules the recipe uses, so the sheet and the doses never disagree.
import { T } from './i18n.js';
import * as Engine from './engine.js';
import { openDialog } from './dialogs.js';
import { ImpastiApp } from './app.js';
import { defineApi } from './boot.js';
import { heart } from './app/motion.js';

let favGo = false; // play the heart filling on the next draw

export const FlourInfo = {};

export function init() {
  const A = ImpastiApp, E = Engine;
  if (!A || !E) return;
  const $ = (id) => document.getElementById(id);
  const esc = A.esc, num = A.num;
  const norm = (x) => String(x).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const midW = (f) => Math.round((f.w[0] + f.w[1]) / 2);
  const range = (a, b, unit = '') => (a === b ? `${num(a)}${unit}` : `${num(a)}-${num(b)}${unit}`);
  const prot = (f) => (f.pr ? range(f.pr[0], f.pr[1], '%') : f.p != null && f.p !== '' ? `${num(f.p)}%` : '—');
  const LEVEL = ['bad', 'meh', 'good', 'top'];
  let dlg = null, cur = null, other = null, picking = false, q = '';

  function sheet() {
    if (dlg) return dlg;
    dlg = document.createElement('dialog');
    dlg.className = 'sheet fi-sheet'; dlg.id = 'sheet-flourinfo';
    document.body.appendChild(dlg);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    return dlg;
  }
  const tag = (f) => (f.mine ? `<span class="tag mine">${esc(T('mia'))}</span>` : f.est ? `<span class="tag ind">${esc(T('W stimato'))}</span>` : !f.official ? `<span class="tag ind">${esc(T('indicativo'))}</span>` : '');
  const fitBadge = (fit) => `<span class="fit fit-${LEVEL[fit.level]}">${esc(fit.label)}</span>`;

  // Water bar on a 45-100% scale: the comfortable range, and a mark for the current style.
  function absBar(f) {
    const [a, b] = E.absorption(midW(f), f.t), x = (v) => Math.max(0, Math.min(100, (v - 45) / 55 * 100));
    const P = E.PRODUCTS[A.state().product];
    return `<div class="fi-abs" aria-hidden="true"><div class="fi-bar"><i style="left:${x(a)}%;width:${x(b) - x(a)}%"></i>${P ? `<em style="left:${x(P.hyd)}%" title="${esc(A.short(A.state().product))}"></em>` : ''}</div>
      <div class="fi-scale"><span>45%</span><span>60%</span><span>75%</span><span>90%</span></div></div>
      <p class="fi-p">${esc(T('Tra il {a}% e il {b}% di acqua l\'impasto resta facile da lavorare.', { a, b }))}${P ? ' ' + esc(T('La tacca è {s}: {h}% di acqua.', { s: A.short(A.state().product), h: num(P.hyd) })) : ''}</p>`;
  }

  function fitList(f) {
    const curCat = (A.cats().find(([, , l]) => l.includes(A.state().product)) || [])[0];
    return A.cats().map(([c, name, list]) => {
      const rows = list.filter((p) => E.PRODUCTS[p]).map((p) => {
        const fit = E.flourFit(f, p);
        return `<button type="button" class="fi-fit" data-use="${esc(p)}"><span class="fi-pn">${A.icon(p)}<b>${esc(A.short(p))}</b>${fit.why ? `<small>${esc(fit.why)}</small>` : ''}</span>${fitBadge(fit)}</button>`;
      }).join('');
      return `<details class="fi-cat"${c === curCat ? ' open' : ''}><summary>${A.catIcon(c)}${esc(name)}</summary>${rows}</details>`;
    }).join('');
  }

  function renderOne() {
    const f = cur, fav = A.isFav(f.id), hours = E.maxHoursForW(midW(f)), hoursF = E.maxHoursForW(midW(f), true);
    const P = E.PRODUCTS[A.state().product], fit = E.flourFit(f, A.state().product);
    return `<div class="sh-head with-back"><button type="button" class="sh-back" id="fiClose" aria-label="${esc(T('Torna alle farine'))}"><svg aria-hidden="true"><use href="#i-chev"/></svg></button><h2>${esc(f.n)}</h2></div>
      <p class="fi-mill">${esc(f.m)}${f.t ? ' · ' + esc(T('tipo {t}', { t: f.t })) : ''} ${tag(f)}</p>
      <div class="fi-stats"><div><span>${esc(T('Forza'))}</span><b>${esc(A.flourLabel(f))}</b></div><div><span>${esc(T('Proteine'))}</span><b>${esc(prot(f))}</b></div><div><span>P/L</span><b>${esc(f.pl || '—')}</b></div></div>
      ${f.u ? `<p class="fi-use"><span>${esc(T('Secondo il molino'))}</span>${esc(f.u)}</p>` : ''}
      ${P ? `<div class="fi-now">${fitBadge(fit)}<span>${esc(T('Per {s}', { s: A.short(A.state().product) }))}${fit.why ? ': ' + esc(fit.why) : ''}</span></div>` : ''}
      <div class="fi-act"><button type="button" class="btn" id="fiUse">${esc(T('Impasta con questa farina'))}</button>
        <div class="fi-row"><button type="button" class="btn alt" id="fiCmp">${esc(T('Confronta'))}</button><button type="button" class="btn alt" id="fiFav" aria-pressed="${fav}">${heart(fav, favGo)}${esc(T('Preferita'))}</button></div></div>
      <h3 class="fi-h">${esc(T('Acqua che assorbe'))}</h3>${absBar(f)}
      <h3 class="fi-h">${esc(T('Quanto regge'))}</h3>
      <p class="fi-p">${esc(T('Con W {w} l\'impasto regge circa {h} ore a temperatura ambiente (20 °C) e circa {f} ore in frigo (4 °C), secondo le tabelle dei mulini.', { w: midW(f), h: hours, f: hoursF }))}</p>
      <h3 class="fi-h">${esc(T('Per quale impasto'))}</h3>
      <p class="fi-p">${esc(T('Tocca uno stile per impastarlo con questa farina.'))}</p>
      <div class="fi-fits">${fitList(f)}</div>
      ${A.safeUrl(f.src) ? `<p class="fi-p"><a href="${esc(A.safeUrl(f.src))}" target="_blank" rel="noopener">${esc(f.official ? T('Scheda del molino') : T('Fonte'))} ↗</a></p>` : ''}
      <p class="fi-note">${esc(T('W, proteine e P/L sono quelli dichiarati dal molino. Acqua, durata e giudizi sono stime di La Madia dal W e dal tipo di farina: le stesse regole che usa per le dosi.'))}</p>`;
  }

  function renderPickOther() {
    const toks = norm(q.trim()).split(/\s+/).filter(Boolean);
    const list = A.flours().filter((f) => f.id !== cur.id && toks.every((t) => {
      const n = Number(t.replace(/^w/, '')); if (n >= 80 && n <= 500) return f.w[0] - 15 <= n && n <= f.w[1] + 15;
      return norm(`${f.m} ${f.n} ${f.t ? 'tipo ' + f.t : ''}`).includes(t);
    }));
    const favs = list.filter((f) => A.isFav(f.id));
    const shown = (toks.length ? list : favs.concat(list.filter((f) => !favs.includes(f)).sort((a, b) => Math.abs(midW(a) - midW(cur)) - Math.abs(midW(b) - midW(cur))))).slice(0, 30);
    return `<div class="sh-head with-back"><button type="button" class="sh-back" id="fiBack" aria-label="${esc(T('Indietro'))}"><svg aria-hidden="true"><use href="#i-chev"/></svg></button><h2>${esc(T('Confronta con…'))}</h2></div>
      <input type="search" id="fiQ" value="${esc(q)}" placeholder="${esc(T('Cerca farina, molino o W (es. 300)'))}" autocomplete="off">
      <div class="fi-pick">${shown.map((f) => `<button type="button" class="fitem" data-other="${esc(f.id)}"><b>${A.isFav(f.id) ? '\u2665\uFE0E ' : ''}${esc(f.n)}</b><span>${esc(f.m)} · ${esc(A.flourLabel(f))}${f.t ? ' · ' + esc(T('tipo {t}', { t: f.t })) : ''}</span></button>`).join('') || `<p class="hint">${esc(T('Nessuna farina trovata'))}</p>`}</div>`;
  }

  function renderCompare() {
    const a = cur, b = other, wa = midW(a), wb = midW(b);
    const rows = [
      [T('Molino'), a.m, b.m],
      [T('Tipo'), a.t || '—', b.t || '—'],
      [T('Forza'), A.flourLabel(a), A.flourLabel(b)],
      [T('Proteine'), prot(a), prot(b)],
      ['P/L', a.pl || '—', b.pl || '—'],
      [T('Acqua'), range(...E.absorption(wa, a.t), '%'), range(...E.absorption(wb, b.t), '%')],
      [T('Regge fino a'), T('{h} ore', { h: E.maxHoursForW(wa) }) + ' · ' + T('frigo {h} ore', { h: E.maxHoursForW(wa, true) }), T('{h} ore', { h: E.maxHoursForW(wb) }) + ' · ' + T('frigo {h} ore', { h: E.maxHoursForW(wb, true) })],
    ];
    const cat = A.cats().find(([, , l]) => l.includes(A.state().product)) || A.cats()[0];
    const fits = cat[2].filter((p) => E.PRODUCTS[p]).map((p) => [A.short(p), E.flourFit(a, p), E.flourFit(b, p)]);
    const lo = Math.min(wa, wb), hi = Math.max(wa, wb), canMix = hi - lo >= 20;
    const target = canMix ? Math.round((lo + hi) / 2 / 10) * 10 : 0;
    return `<div class="sh-head with-back"><button type="button" class="sh-back" id="fiBack" aria-label="${esc(T('Indietro'))}"><svg aria-hidden="true"><use href="#i-chev"/></svg></button><h2>${esc(T('Confronto'))}</h2></div>
      <table class="fi-cmp"><thead><tr><th></th><th>${esc(a.n)}</th><th>${esc(b.n)}</th></tr></thead><tbody>
        ${rows.map(([l, x, y]) => `<tr><th>${esc(l)}</th><td>${esc(x)}</td><td>${esc(y)}</td></tr>`).join('')}
        <tr class="fi-cmp-sep"><th colspan="3">${esc(cat[1])}</th></tr>
        ${fits.map(([n, x, y]) => `<tr><th>${esc(n)}</th><td>${fitBadge(x)}</td><td>${fitBadge(y)}</td></tr>`).join('')}
      </tbody></table>
      <div class="fi-act"><div class="fi-row"><button type="button" class="btn alt" data-usef="${esc(a.id)}">${esc(T('Usa {n}', { n: a.n }))}</button><button type="button" class="btn alt" data-usef="${esc(b.id)}">${esc(T('Usa {n}', { n: b.n }))}</button></div></div>
      ${canMix ? `<h3 class="fi-h">${esc(T('Mescolale'))}</h3>
        <p class="fi-p">${esc(T('Scegli la forza che vuoi: ti dico in che proporzione mescolarle (da W {a} a W {b}).', { a: lo, b: hi }))}</p>
        <div class="fi-blend"><label>${esc(T('W che vuoi'))}<span class="unit"><input type="number" id="fiW" inputmode="numeric" min="${lo}" max="${hi}" step="10" value="${target}"></span></label><output id="fiMix"></output></div>
        <button type="button" class="btn" id="fiMixUse">${esc(T('Impasta con questo mix'))}</button>` : ''}`;
  }

  function render() {
    const d = sheet();
    d.innerHTML = picking ? renderPickOther() : other ? renderCompare() : renderOne();
    if ($('fiClose')) $('fiClose').onclick = () => d.close();
    if ($('fiBack')) $('fiBack').onclick = () => { picking = false; other = null; render(); };
    if ($('fiUse')) $('fiUse').onclick = () => { d.close(); A.useFlour(cur.id); };
    favGo = false;
    if ($('fiFav')) $('fiFav').onclick = () => { favGo = true; A.toggleFav(cur.id); render(); };
    if ($('fiCmp')) $('fiCmp').onclick = () => { picking = true; q = ''; render(); const i = $('fiQ'); if (i) i.focus(); };
    if ($('fiQ')) $('fiQ').oninput = (e) => { q = e.target.value; const pos = e.target.selectionStart; render(); const i = $('fiQ'); i.focus(); i.setSelectionRange(pos, pos); };
    d.querySelectorAll('[data-other]').forEach((b) => b.onclick = () => { other = A.flourById(b.dataset.other); picking = false; render(); d.scrollTop = 0; });
    d.querySelectorAll('[data-use]').forEach((b) => b.onclick = () => { d.close(); A.useFlour(cur.id, b.dataset.use); });
    d.querySelectorAll('[data-usef]').forEach((b) => b.onclick = () => { d.close(); A.useFlour(b.dataset.usef); });
    const w = $('fiW');
    if (w) {
      const calc = () => {
        const p = E.blendFor(midW(cur), midW(other), Number(w.value));
        $('fiMix').textContent = p == null ? T('Fuori portata: scegli un W tra le due farine.') : T('{a}% {x} + {b}% {y}', { a: 100 - p, x: cur.n, b: p, y: other.n });
        $('fiMixUse').disabled = p == null;
        return p;
      };
      w.oninput = calc; calc();
      $('fiMixUse').onclick = () => { const p = calc(); if (p == null) return; d.close(); A.useBlend(cur.id, other.id, p); A.goTab('dosi'); window.scrollTo(0, 0); };
    }
  }

  function open(id) {
    const f = A.flourById(id); if (!f) return;
    cur = f; other = null; picking = false; q = '';
    render();
    const d = sheet(); if (!d.open) openDialog(d);
    d.scrollTop = 0;
  }
  defineApi(FlourInfo, { ready: true, open });
}
