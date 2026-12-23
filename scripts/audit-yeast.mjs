// Independent check of La Madia yeast doses against the mastro-pasticcere references.
// Run: TZ=Europe/Rome node scripts/audit-yeast.mjs  — prints a sample table and the cases outside the reference bands.
import * as E from '../web/src/engine.js';
import SET from '../web/src/styles-seed.js';
E.setStyles(SET);
const st = Date.UTC(2026, 11, 7, 8, 0);   // Monday 09:00 Rome, daytime (no night window)
const H = 3.6e6;
const plan = (o) => E.plan({ startMs: st, bakeMs: st + o.h * H, nowMs: st - H, w: 300, ...o });
const rows = (r) => r.sections.flatMap((s) => s.rows.map((x) => ({ ...x, sec: s.k })));
const flourTot = (r) => { const s = r.sections.find((x) => x.k === 'main' || x.k === 'final'); return s; };
const issues = []; const note = (cat, msg) => issues.push([cat, msg]);
// Reference: fresh yeast at 24-26 °C — 2% ready in 2-3 h, 1% in 4-5 h, 0.3-0.5% in 8-12 h (log-log).
const ANCH = [[2.5, 2], [4.5, 1], [10, 0.4]];
function refFresh(h25) { let i = h25 > ANCH[1][0] ? 1 : 0; const [x0, y0] = ANCH[i], [x1, y1] = ANCH[i + 1]; const b = Math.log(y1 / y0) / Math.log(x1 / x0); return y0 * Math.pow(h25 / x0, b); }
const q10 = (T) => Math.pow(2, (T - 25) / 10);
const freshOf = (r, yt) => { const y = rows(r).find((x) => x.k === 'yeast' && x.sec === 'main'); return y ? y.pct / E.YEAST[yt].f : null; };

const styles = SET.styles.map((s) => s.id);
const P = (id) => E.PRODUCTS[id];
const noYeast = (id) => !!P(id).noYeast;
let n = 0, ok = 0;
const table = [];
// 1. Direct dough at room temperature vs reference band.
for (const id of styles) {
  if (noYeast(id)) continue;
  for (const T of [16, 18, 21, 24, 27]) for (const h of [3, 4, 5, 6, 8, 10, 12, 16]) {
    const r = plan({ product: id, h, tRoom: T, leaven: 'diretto', yeastType: 'fresco' }); n++;
    if (r.error) continue;
    const f = freshOf(r, 'fresco'); const rise = h - 0.6;
    const Teff = T + ((P(id).tDough || 24) - T) * Math.min(1, 1.5 / rise) * 0.6;
    const ref = refFresh(rise * q10(Teff)) * (P(id).yeastK && rise * q10(Teff) > 6 ? 0.85 : 1);
    const ratio = f / ref; ok++;
    if (h === 5 && (T === 18 || T === 24) || h === 10 && T === 21) table.push([id, T, h, f.toFixed(2), ref.toFixed(2), ratio.toFixed(2)]);
    if (ratio < 0.55 || ratio > 1.8) note('A dose-vs-riferimento', `${id} ${T}°C ${h}h: fresco ${f.toFixed(2)}% vs rif ${ref.toFixed(2)}% (x${ratio.toFixed(2)})`);
    if (f > 3.01) note('A dose-oltre-3%', `${id} ${T}°C ${h}h: ${f.toFixed(2)}%`);
  }
}
// 2. Monotonicity: more hours → less yeast; warmer → less yeast.
for (const id of styles) {
  if (noYeast(id)) continue;
  for (const T of [16, 21, 27]) { let prev = Infinity;
    for (const h of [3, 4, 5, 6, 7, 8, 10, 12, 16, 20]) { const r = plan({ product: id, h, tRoom: T }); if (r.error) continue; const f = freshOf(r, 'fresco');
      if (f > prev * 1.001) note('B monotonia-ore', `${id} ${T}°C: ${h}h dà più lievito (${f.toFixed(3)}) di meno ore (${prev.toFixed(3)})`); prev = f; } }
  for (const h of [6, 10]) { let prev = Infinity;
    for (const T of [16, 18, 20, 22, 24, 26, 28]) { const r = plan({ product: id, h, tRoom: T }); if (r.error) continue; const f = freshOf(r, 'fresco');
      if (f > prev * 1.001) note('B monotonia-temperatura', `${id} ${h}h: a ${T}°C più lievito (${f.toFixed(3)}) che più freddo (${prev.toFixed(3)})`); prev = f; } }
}
// 3. Yeast type conversions and scaling invariance.
for (const id of styles) {
  if (noYeast(id)) continue;
  const base = plan({ product: id, h: 8, tRoom: 21, yeastType: 'fresco' }); if (base.error) { note('Z', id + ' 8h 21°C errore: ' + base.error.slice(0, 80)); continue; }
  const f = freshOf(base, 'fresco');
  for (const yt of ['secco', 'istantaneo']) { const r = plan({ product: id, h: 8, tRoom: 21, yeastType: yt }); const y = rows(r).find((x) => x.k === 'yeast');
    if (Math.abs(y.pct - f / 3) > 0.002) note('C conversione-secco', `${id} ${yt}: ${y.pct.toFixed(3)}% invece di ${(f / 3).toFixed(3)}%`); }
  const big = plan({ product: id, h: 8, tRoom: 21, pieces: (P(id).pieces || 1) * 3 });
  if (Math.abs(freshOf(big, 'fresco') - f) > 1e-6) note('C scala-pezzi', `${id}: la % di lievito cambia triplicando i pezzi`);
  const yb = rows(big).find((x) => x.k === 'yeast').g, y0 = rows(base).find((x) => x.k === 'yeast').g;
  if (Math.abs(yb / y0 - 3) > 0.01) note('C scala-grammi', `${id}: grammi lievito x${(yb / y0).toFixed(3)} invece di x3`);
  const tot = rows(base).filter((x) => x.sec === 'main').reduce((a, x) => a + x.g, 0), want = base.sections[0].total;
  if (Math.abs(tot - want) > 0.6) note('C somma-pesi', `${id}: somma ${tot.toFixed(1)} vs totale ${want}`);
  for (const hyd of [P(id).hyd - 8, P(id).hyd + 8]) { const r = plan({ product: id, h: 8, tRoom: 21, hyd, hydAuto: false }); if (r.error) continue;
    if (Math.abs(freshOf(r, 'fresco') - f) > 1e-6) note('C idratazione', `${id}: idratazione ${hyd} cambia il lievito`); }
  for (const w of [200, 380]) { const r = plan({ product: id, h: 8, tRoom: 21, w }); if (r.error) continue;
    if (Math.abs(freshOf(r, 'fresco') - f) > 1e-6) note('C forza', `${id}: W ${w} cambia il lievito (${freshOf(r, 'fresco').toFixed(3)} vs ${f.toFixed(3)})`); }
}
// 4. Fridge: 24-72 h at 4 °C → 0.1-0.5% fresh (mastro).
for (const id of styles) {
  if (noYeast(id)) continue;
  for (const h of [24, 48, 72]) { const r = plan({ product: id, h, tRoom: 21, fridge: true, tFridge: 4 }); if (r.error) { continue; }
    const f = freshOf(r, 'fresco'); if (f < 0.05 || f > 0.6) note('D frigo', `${id} ${h}h frigo: ${f.toFixed(3)}% fresco (rif 0,1-0,5)`);
    if (h === 48) table.push([id + ' frigo', 4, h, f.toFixed(2), '0.1-0.5', '']); }
}
// 5. Starter: solid 20-30% for bread in ~6-10 h at 24-26 °C; licoli carries the same flour as the solid.
for (const id of styles) {
  if (noYeast(id)) continue;
  const res = {};
  for (const mt of ['solido', 'licoli']) { const r = plan({ product: id, h: 10, tRoom: 24, leaven: 'madre', madreType: mt }); if (r.error) { res[mt] = r.error; continue; }
    const m = rows(r).find((x) => x.k === 'madre' && x.sec === 'main'); res[mt] = m; }
  if (typeof res.solido === 'string') { note('E madre', `${id} 10h 24°C: ${res.solido.slice(0, 90)}`); continue; }
  const sf = res.solido.pct / 1.5, lf = res.licoli && res.licoli.pct ? res.licoli.pct / 2 : null;
  if (lf != null && Math.abs(sf - lf) > 0.05) note('E licoli-farina', `${id}: farina nel solido ${sf.toFixed(2)}% vs licoli ${lf.toFixed(2)}%`);
  table.push([id + ' madre', 24, 10, res.solido.pct.toFixed(1) + '% solido', '20-30', '']);
  if (!P(id).madrePct && (res.solido.pct < 12 || res.solido.pct > 35)) note('E madre-range', `${id} 10h 24°C: madre solido ${res.solido.pct.toFixed(1)}% (rif 20-30% per ~6-10 h)`);
}
// 6. Biga 16-18 h at 18-20 °C → ~1% on its flour; poolish 1.5%/2-3h, 0.7%/6-8h, 0.1%/12-16h at 20-22 °C.
for (const id of ['pane', 'pala', 'ciabatta', 'contemporanea', 'baguette']) {
  for (const [tPref, prefH] of [[18, 17], [20, 16]]) {
    let r = null; for (let h = prefH + 2; h < prefH + 14; h += 0.25) { const x = plan({ product: id, h, tRoom: 21, leaven: 'biga', tPref: { biga: tPref, poolish: 21 } }); if (!x.error) { r = x; const pr = x.timeline.find((s) => s.k === 'biga' || s.k === 'pref'); break; } }
    if (!r) { note('F biga', `${id}: nessun piano biga`); continue; }
    const y = rows(r).find((x) => x.k === 'yeast' && x.sec === 'pref');
    if (y.pct < 0.6 || y.pct > 1.5) note('F biga', `${id} biga a ${tPref}°C: ${y.pct.toFixed(2)}% (rif ~1%)`);
  }
}
for (const [hrs, ref] of [[2.5, 1.5], [7, 0.7], [14, 0.1]]) {
  const teq = hrs * q10(21); const y = E.poolishYeast(teq);
  if (y / ref < 0.6 || y / ref > 1.7) note('F poolish', `poolish ${hrs}h a 21°C: ${y.toFixed(2)}% vs rif ${ref}%`);
}
// 7. Enriched doughs: sugar/fat must raise the yeast.
{ const a = plan({ product: 'pane', h: 6, tRoom: 22 }), b = plan({ product: 'pane', h: 6, tRoom: 22, adds: [{ id: 'zucchero', pct: 10 }, { id: 'burro', pct: 10 }] });
  if (!(freshOf(b, 'fresco') > freshOf(a, 'fresco'))) note('G arricchiti', 'zucchero e burro non aumentano il lievito'); }
console.log('piani provati', n, 'validi', ok);
console.log('\nCAMPIONE (stile, °C, ore, fresco %, riferimento %, rapporto)'); for (const t of table) console.log(t.join(' | '));
const by = {}; for (const [c, m] of issues) (by[c] = by[c] || []).push(m);
console.log('\nPROBLEMI'); for (const c of Object.keys(by).sort()) { console.log(`\n[${c}] ${by[c].length}`); by[c].slice(0, 12).forEach((m) => console.log('  ' + m)); }
