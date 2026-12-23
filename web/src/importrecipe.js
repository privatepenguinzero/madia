// "Importa una ricetta": paste a recipe written in grams (from a book, a site, a friend) and turn it
// into baker's percentages for the current style: water, salt, oil and dough weight. The yeast is
// not copied: La Madia works it out from your times and temperatures, as for every dough.
import { T } from './i18n.js';
import * as Engine from './engine.js';
import { openDialog } from './dialogs.js';
import { ImpastiApp } from './app.js';
import { defineApi } from './boot.js';

export const ImportRecipe = {};

export function init() {
  const A = ImpastiApp, E = Engine;
  if (!A || !E) return;
  const $ = (id) => document.getElementById(id);
  const esc = A.esc, num = A.num;
  // Keywords in the five languages of the app (lower case, no accents).
  const K = {
    flour: /\b(farin\w*|semol\w*|manitoba|flour|mehl\w*|farine\w*|harina\w*|semoule|grano duro|bread flour|00\b)/,
    water: /\b(acqua|water|wasser|eau|agua)\b/,
    milk: /\b(latte|milk|milch|lait|leche)\b/,
    salt: /\b(sale|salt|salz|sel|sal)\b/,
    oil: /\b(olio|oil|ol|huile|aceite|evo)\b/,
    madre: /\b(lievito madre|pasta madre|madre|licoli|li\.co\.li|sourdough|starter|levain|sauerteig|lievito naturale|masa madre)\b/,
    yeast: /\b(lievito|yeast|hefe|levure|levadura)\b/,
  };
  const norm = (x) => String(x).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  // A quantity in grams on a line: "500 g", "0,5 kg", "325ml", "1 l". Returns grams or null.
  function grams(line) {
    const m = line.match(/(\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d+)?)\s*(kg|g|gr|grammi|ml|cl|dl|l)\b/i);
    if (!m) return null;
    const u = m[2].toLowerCase();
    // "1.000 g" / "1,000 g": a thousands separator (nobody weighs grams to the thousandth); "1,500 kg" stays 1.5 kg.
    const grouped = /^\d{1,3}(?:[.,]\d{3})+$/.test(m[1]) && ['g', 'gr', 'grammi', 'ml'].includes(u);
    const v = grouped ? Number(m[1].replace(/[.,]/g, '')) : Number(m[1].replace(',', '.'));
    return v * ({ kg: 1000, g: 1, gr: 1, grammi: 1, ml: 1, cl: 10, dl: 100, l: 1000 }[u]);
  }
  function parse(text) {
    const r = { flour: 0, water: 0, salt: 0, oil: 0, yeast: 0, madre: 0, other: [], lines: 0 };
    for (const raw of text.split(/\n|;/)) {
      const line = norm(raw.trim()); if (!line) continue;
      const g = grams(line); if (g == null) continue;
      r.lines++;
      // Order matters: "lievito madre" before "lievito", "acqua" not inside "acqua di cottura"…
      if (K.madre.test(line)) { r.madre += g; r.madreLiquid = r.madreLiquid || /licoli|liquid|sourdough|starter|levain|masa madre/.test(line); }
      else if (K.yeast.test(line)) r.yeast += g;
      else if (K.flour.test(line)) r.flour += g;
      else if (K.water.test(line)) r.water += g;
      else if (K.milk.test(line)) { r.water += g * 0.87; r.other.push(raw.trim()); }
      else if (K.salt.test(line)) r.salt += g;
      else if (K.oil.test(line)) r.oil += g;
      else r.other.push(raw.trim());
    }
    // A starter brings its own flour and water (solid 50%, liquid 100% hydration).
    if (r.madre) { const h = r.madreLiquid ? 1 : 0.5; r.flour += r.madre / (1 + h); r.water += r.madre * h / (1 + h); }
    return r;
  }
  let dlg = null;
  function sheet() {
    if (dlg) return dlg;
    dlg = document.createElement('dialog'); dlg.className = 'sheet'; dlg.id = 'sheet-import';
    document.body.appendChild(dlg);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    return dlg;
  }
  function open() {
    const d = sheet();
    d.innerHTML = `<div class="sh-head"><h2>${esc(T('Importa una ricetta'))}</h2><button type="button" class="done">${esc(T('Chiudi'))}</button></div>
      <p class="hint">${esc(T('Incolla gli ingredienti con i grammi, uno per riga (es. "Farina 00 500 g", "acqua 325 ml"). Prendo acqua, sale, olio e peso dell\'impasto; il lievito lo ricalcolo dai tuoi orari.'))}</p>
      <textarea id="impText" rows="8" placeholder="${esc(T('Farina 1000 g\nAcqua 650 g\nSale 25 g\nOlio 20 g\nLievito di birra 3 g'))}"></textarea>
      <div id="impOut"></div>`;
    d.querySelector('.done').onclick = () => d.close();
    const t = $('impText');
    t.oninput = () => show(parse(t.value));
    openDialog(d);
  }
  function show(r) {
    const out = $('impOut');
    if (!r.lines) { out.replaceChildren(); return; }
    if (!r.flour) { out.innerHTML = `<div class="warn">${esc(T('Non trovo la farina: scrivila con i grammi (es. "Farina 500 g").'))}</div>`; return; }
    const pct = (x) => Math.round(x / r.flour * 1000) / 10;
    const hyd = pct(r.water), salt = pct(r.salt), oil = pct(r.oil);
    const dough = Math.round(r.flour + r.water + r.salt + r.oil + r.yeast);
    const P = E.PRODUCTS[A.state().product], p = A.pp();
    const pieces = p.pieces || 1, each = Math.round(dough / pieces);
    const L = E.LIMITS, ok = hyd >= L.hyd[0] && hyd <= L.hyd[1] && salt <= L.salt[1] && oil <= L.oil[1];
    out.innerHTML = `<table class="imp-tab"><tr><th>${esc(T('Farina'))}</th><td>${Math.round(r.flour)} g</td><td>100%</td></tr>
      <tr><th>${esc(T('Acqua'))}</th><td>${Math.round(r.water)} g</td><td>${num(hyd)}%</td></tr>
      <tr><th>${esc(T('Sale'))}</th><td>${Math.round(r.salt)} g</td><td>${num(salt)}%</td></tr>
      <tr><th>${esc(T('Olio'))}</th><td>${Math.round(r.oil)} g</td><td>${num(oil)}%</td></tr>
      <tr class="tot"><th>${esc(T('Impasto'))}</th><td>${dough} g</td><td></td></tr></table>
      ${r.madre ? `<p class="hint">${esc(T('Il lievito madre ({g} g) è contato come farina e acqua. Per usarlo nella ricetta scegli "Lievito madre" in Lievitazione.', { g: Math.round(r.madre) }))}</p>` : ''}
      ${r.other.length ? `<p class="hint">${esc(T('Non usati: {x}. Aggiungili da "Aggiunte" se servono.', { x: r.other.slice(0, 5).join(', ') }))}</p>` : ''}
      ${ok ? `<p class="hint">${esc(P.tray ? T('Applico acqua, sale e olio a {s}.', { s: P.label }) : T('Applico acqua, sale e olio a {s}: {n} × {g} g.', { s: P.label, n: pieces, g: each }))}</p>
        <button type="button" class="btn" id="impUse">${esc(T('Usa queste dosi'))}</button>` : `<div class="warn">${esc(T('Questi numeri sono fuori dai limiti dell\'app: controlla di aver scritto i grammi giusti.'))}</div>`}`;
    const b = $('impUse');
    if (b) b.onclick = () => {
      A.change((s, q) => { q.hyd = hyd; q.salt = salt; q.oil = oil; if (!P.tray && each >= L.pieceW[0] && each <= L.pieceW[1]) q.pieceW = each; s.hydAuto = false; });
      dlg.close(); A.goTab('dosi'); window.scrollTo(0, 0);
    };
  }
  defineApi(ImportRecipe, { ready: true, open, parse });
}
