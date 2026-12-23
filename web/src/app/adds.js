// Additions sheet: malt, enrichments, aromatics, seeds.
import * as E from '../engine.js';
import { T } from '../i18n.js';
import { $, fin } from '../format.js';
import { pp } from './state.js';
import { update } from './view.js';

// ---------- additions (malt, enrichments, aromatics, seeds) ----------
export const CATS = [['malto', T('Malto')], ['ricco', T('Latte, burro, zucchero…')], ['aroma', T('Aromi ed erbe')], ['seme', T('Semi')]];
export const TOPL = { aroma: [T('Nell\'impasto'), T('In superficie')], seme: [T('Nell\'impasto'), T('In crosta')] };
export function renderAdds() {
  const p = pp(), adds = p.adds || [];
  const has = (id) => adds.find((a) => a.id === id);
  let html = '';
  for (const [cat, label] of CATS) {
    const items = Object.entries(E.ADDS).filter(([, A]) => A.cat === cat);
    html += `<span class="lbl">${label}</span>`;
    if (cat === 'malto') {
      const cur = adds.find((a) => E.ADDS[a.id].cat === 'malto');
      html += `<div class="seg2 wrap" data-malt="1"><button type="button" data-v="" aria-checked="${!cur}">${T('Nessuno')}</button>${items.map(([id, A]) => `<button type="button" data-v="${id}" aria-checked="${cur && cur.id === id}">${{ malto_diastatico: T('Diastatico'), malto_tostato: T('Tostato'), malto_liquido: T('Liquido') }[id] || A.name}</button>`).join('')}</div>`;
      if (cur) html += addRow(cur, E.ADDS[cur.id], cat);
      continue;
    }
    html += adds.filter((a) => E.ADDS[a.id] && E.ADDS[a.id].cat === cat).map((a) => addRow(a, E.ADDS[a.id], cat)).join('');
    html += `<div class="pills">${items.filter(([id]) => !has(id)).map(([id, A]) => `<button type="button" class="pill" data-add="${id}">+ ${A.name}</button>`).join('')}</div>`;
  }
  html += `<p class="hint">${T('Le percentuali sono sulla farina. Latte, uova, miele e malto liquido contengono acqua: l\'app la toglie da quella da aggiungere. Le aggiunte nell\'impasto fanno parte del peso indicato per pezzo.')}</p>`;
  $('addBody').innerHTML = html;
}
export function addRow(a, A, cat) {
  const top = a.where === 'top';
  return `<div class="addrow" data-id="${a.id}">
    <div class="addname"><b>${A.name}</b>${A.note ? `<span>${A.note}</span>` : ''}</div>
    ${TOPL[cat] ? `<div class="seg2 mini" data-where="${a.id}"><button type="button" data-v="in" aria-checked="${!top}">${TOPL[cat][0]}</button><button type="button" data-v="top" aria-checked="${top}">${TOPL[cat][1]}</button></div>` : ''}
    <div class="addctl">${top ? `<span class="muted">${T('quantità automatica')}</span>` : `<span class="unit"><input type="number" inputmode="decimal" step="0.1" min="0" data-pct="${a.id}" value="${fin(a.pct)}">%</span>`}
    ${cat === 'malto' ? '' : `<button type="button" class="x" data-del="${a.id}" aria-label="${T('Togli')}">✕</button>`}</div></div>`;
}
export function bindAdds() {
  const body = $('addBody');
  body.addEventListener('click', (e) => {
    const p = pp(); p.adds = p.adds || [];
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.add) { const A = E.ADDS[b.dataset.add]; p.adds.push({ id: b.dataset.add, pct: A.def, where: 'in' }); }
    else if (b.dataset.del) p.adds = p.adds.filter((a) => a.id !== b.dataset.del);
    else if (b.parentElement.dataset.malt) {
      p.adds = p.adds.filter((a) => E.ADDS[a.id].cat !== 'malto');
      if (b.dataset.v) p.adds.push({ id: b.dataset.v, pct: E.ADDS[b.dataset.v].def, where: 'in' });
    } else if (b.parentElement.dataset.where) { const a = p.adds.find((x) => x.id === b.parentElement.dataset.where); a.where = b.dataset.v; }
    else return;
    renderAdds(); update();
  });
  body.addEventListener('input', (e) => {
    const id = e.target.dataset.pct; if (!id) return;
    const a = pp().adds.find((x) => x.id === id); a.pct = Number(e.target.value.replace(',', '.')) || 0; update();
  });
}
