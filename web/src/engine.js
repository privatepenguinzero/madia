// Dough engine: yeast from time and temperature, recipe from baker's percentages,
// schedule from start and bake times. Pure functions, usable from Node for tests.
//
// Yeast model (fresh compressed yeast, % on flour):
//   Y = 2 * (Teq / 2.5) ^ -1.4
// where Teq = "equivalent hours at 25 °C". Anchors: 2% ready in ~2.5 h, 1% in
// ~4.5 h, 0.35% in ~10 h at 25 °C (bread references). Pizza doughs are ripened further
// and use less yeast: for pizza styles a per-product factor (yeastK: [room, fridge])
// brings the curve towards Italian pizzeria practice (review 28/11/2026: without it the
// model was 1.5-3x higher between 5 and 12 h and 1.5-2.3x higher with 24-72 h of fridge).
// Temperature: activity doubles every 10 °C above 15 °C, triples every 10 °C
// below, flat from 32 to 36 °C and falling above. Dough temperature is simulated, so a fridge phase
// counts the hours the dough needs to cool down.

import { I18N, T } from './i18n.js';

// ---------- Model constants ----------
// Every tuning number of the model, with where it comes from. docs/fonti.md has the full references.

// Reference temperature of the yeast curve (°C): "equivalent hours" are hours at this temperature.
const REF_T = 25;
// A dough of a few hundred grams to a couple of kilos left in a cool kitchen reaches room temperature
// in one to two hours, not in the 3.5 h of a big mass in the fridge: warm water only buys the first hour.
const ROOM_TAU = 1.5;

// Room-temperature rises get 20% more fresh yeast than the bare curve. Calibrated on the user's own
// practice (08/12/2026): 500 g of teglia dough at 21 °C in about 4 h 30 min takes ~8 g of fresh yeast
// (1.6%); the bare curve gave 1.3% and the dough came out under-risen. It also sits the curve on the
// middle of the master's bands (1% for 4-5 h at 24-26 °C) instead of their lower edge. Fridge doses
// and starter doses keep the bare curve: they were already in band.
const ROOM_YEAST = 1.2;
// Autolysis rest before yeast and salt (h). Giorilli: 25-30 min; Mulino Marino: 20-30 min.
const AUTOLYSIS_H = 0.5;
// Heat from mixing (°C), for the water-temperature formula: by hand 3 and spiral 9 from Giorilli and
// Le 5 Stagioni; the stand mixer's 9 is a La Madia estimate.
const FRICTION = { mano: 3, planetaria: 9, spirale: 9 };

// Sourdough: % of solid starter (50% hydration) on total flour per % of fresh yeast
// in an equivalent direct dough. 20% madre ≈ 0.47% fresh ≈ 7 h at 25 °C.
const MADRE_PER_FRESH = 43;
// Poolish yeast (% fresh on the poolish flour) vs equivalent hours at 25 °C. Italian tables at ~20 °C
// (docs/fonti-2026-12-04/revisione_dosi_2026-12-04.md): Giorilli and Molino Moras 1-2 h 2.5-3%, 7-8 h 0.5%,
// 10-12 h 0.2%, 15-18 h 0.1%; Molino Rachello 12-16 h 0.2%, 16-20 h 0.1%; Pezzetta 18-20 h 0.1%.
// Clock hours at 20 °C × rate(20) ≈ 0.707: 2 h, 7.5 h, 12 h, 17.5 h. Log-log between points, last slope beyond.
const POOLISH_PTS = [[1.41, 2.75], [5.3, 0.5], [8.49, 0.2], [12.37, 0.1]];
// Biga: 1% fresh on biga flour for 16-18 h at 18-20 °C (≈ 11.2 equivalent hours); dose ∝ 1 / time.
const BIGA_TEQ = 11.2;
// With biga or poolish the final dough gets yeast only below this share of preferment (% of flour).
const PREF_NO_FINAL_YEAST = 60;
// ---------- end of model constants ----------
// Texts are translated by i18n.js; in Node it has no dictionary and returns the Italian text.
const DEC = () => I18N.dec;
// A temperature in a text: at most one decimal, with the comma of the language (21,5 °C).
const nT = (x) => String(Math.round(Number(x) * 10) / 10).replace('.', DEC());

function rate(t) {
  if (t >= 32) t = 32 - Math.max(0, t - 36) * 0.5; // above ~36 °C yeast suffers
  if (t >= 15) return Math.pow(2, (t - REF_T) / 10);
  const r15 = Math.pow(2, (15 - REF_T) / 10);
  return Math.max(0.02, r15 / Math.pow(3, (15 - t) / 10));
}

const YEAST = {
  fresco: { label: 'Lievito di birra fresco', f: 1 },
  secco: { label: 'Lievito secco attivo', f: 1 / 3 },   // Italian rule and packets (Paneangeli: 7 g for 25 g fresh): a third of the fresh
  istantaneo: { label: 'Lievito secco istantaneo', f: 1 / 3 },
};

function normalizeYeastType(type) {
  if (type === 'mastroFornaio') return 'istantaneo';
  return Object.hasOwn(YEAST, type) ? type : 'fresco';
}

// Pizza styles use less yeast than bread (yeastK), but only for long maturations: that factor was
// calibrated on 5-12 h and fridge plans. A same-day dough of 4-5 h needs the full bread dose
// (Giorilli-type anchor: 1% fresh in 4-5 h at 24-26 °C), so the factor fades in between 4.5 and 9
// equivalent hours.
function pizzaK(k, teq) {
  if (!k || k >= 1) return 1;
  const a = clamp((teq - 4.5) / 4.5, 0, 1);
  return 1 + (k - 1) * a;
}

function roomK(P, teq) { return ROOM_YEAST * pizzaK(P.yeastK && P.yeastK[0], teq); }

function yeastFromTeq(teq) {
  return 2 * Math.pow(teq / 2.5, -1.4);
}

// Simulate dough temperature through phases, 5-minute steps.
// phases: [{hours, env}] ; tau: cooling/warming time constant (h)
function equivalentHours(phases, startT, tauCool, tauWarm) {
  let T = startT, teq = 0;
  const dt = 5 / 60;
  for (const p of phases) {
    let left = p.hours;
    while (left > 1e-9) {
      const h = Math.min(dt, left);
      const tau = p.env < T ? (p.room ? Math.min(tauCool, ROOM_TAU) : tauCool) : tauWarm;
      T = p.env + (T - p.env) * Math.exp(-h / tau);
      teq += rate(T) * h;
      left -= h;
    }
  }
  return teq;
}

// Styles (pizza, focaccia, bread…) live in the database (tables style_categories, styles): numbers in
// `data`, texts per language in `texts`, sources in `sources`. The formulas stay here. The app passes
// the set it has (cached download, or the copy bundled in styles.js); setStyles() rebuilds PRODUCTS.
const PRODUCTS = {};
let CATEGORIES = [];
const TEXT_KEYS = ['label', 'pieceName', 'one', 'qtyLabel', 'wLabel', 'shape', 'fridgeShape', 'note', 'proofNote', 'fridgeHint', 'flourNote', 'mixText', 'bake', 'bakePro', 'short', 'desc', 'fillingNote', 'bakeTitle', 'preheatTitle', 'preheatText'];
const curLang = () => I18N.lang;
function buildProduct(s, lang) {
  const L = (s.texts && s.texts[lang]) || {}, I = (s.texts && s.texts.it) || {};
  const has = (v) => v != null && v !== '';
  const tx = (k) => (has(L[k]) ? L[k] : I[k]);
  const at = (k, i, f) => { const a = L[k] && L[k][i], b = I[k] && I[k][i]; const v = f ? (a && has(a[f]) ? a[f] : b && b[f]) : (has(a) ? a : b); return v == null ? '' : v; };
  const P = structuredClone(s.data || {});
  for (const k of TEXT_KEYS) { const v = tx(k); if (has(v)) P[k] = v; }
  if (!P.one) P.one = P.pieceName;
  if (s.data.tray) P.tray = { ...P.tray, thick: s.data.tray.thick.map((v, i) => [at('thick', i), v]) };
  if (s.data.flourMix) P.flourMix = s.data.flourMix.map((v, i) => [at('flourMix', i), v]);
  if (s.data.after) P.after = s.data.after.map((a, i) => ({ ...a, title: at('after', i, 'title'), text: at('after', i, 'text') }));
  if (s.data.before) P.before = s.data.before.map((a, i) => ({ ...a, title: at('before', i, 'title'), text: at('before', i, 'text') }));
  if (s.data.filling) P.filling = s.data.filling.map((v, i) => [at('filling', i), v]);
  // A variant may belong to a leaven (focaccia barese: the PAT sourdough recipe): it is used whenever that leaven is chosen.
  if (s.data.variants) P.variants = s.data.variants.map((v, i) => ({ key: v.key, set: v.set || {}, label: at('variants', i), ...(v.leaven ? { leaven: v.leaven } : {}) }));
  Object.assign(P, { id: s.id, category: s.category, sort: s.sort || 0, icon: s.icon || s.id, status: s.status || 'published', sources: s.sources || [] });
  return P;
}
// A style is kept only if it builds and a plain plan works with it (room and fridge): one bad row in the
// database must not break the app, and a set where nothing works leaves the current one in place.
function styleWorks(id) {
  const P = PRODUCTS[id], t = Date.UTC(2026, 0, 1, 8);
  if (!P.noYeast && !(Array.isArray(P.prefFinal) && P.prefFinal.length === 2 && P.prefFinal.every(Number.isFinite))) return false;   // biga/poolish need it
  try {
    for (const fridge of [false, true]) {
      const r = plan({ product: id, startMs: t, bakeMs: t + 24 * 3.6e6, nowMs: t, tRoom: 20, tFridge: 4, fridge,
        hyd: P.hyd, salt: P.salt, oil: P.oil, pieces: P.pieces, pieceW: P.pieceW, adds: P.adds || [] });
      if (r.error || !r.sections.every((s) => s.rows.every((x) => Number.isFinite(x.g)))) return false;
    }
    return true;
  } catch { return false; }
}
function setStyles(set, lang = curLang()) {
  if (!set || !Array.isArray(set.styles) || !set.styles.length) return false;
  const built = {};
  for (const st of set.styles.slice().sort((a, b) => (a.sort || 0) - (b.sort || 0))) {
    try { if (st && st.id && st.data) built[st.id] = buildProduct(st, lang); } catch { /* skipped below */ }
  }
  const old = Object.assign({}, PRODUCTS);
  for (const k of Object.keys(PRODUCTS)) delete PRODUCTS[k];
  Object.assign(PRODUCTS, built);
  for (const id of Object.keys(built)) if (!styleWorks(id)) delete PRODUCTS[id];
  if (!Object.keys(PRODUCTS).length) { Object.assign(PRODUCTS, old); return false; }
  const cats = (set.categories || []).slice().sort((a, b) => (a.sort || 0) - (b.sort || 0));
  CATEGORIES = cats.map((c) => ({ id: c.id, sort: c.sort || 0, icon: c.icon || '', name: (c.names && (c.names[lang] || c.names.it)) || c.id,
    styles: Object.values(PRODUCTS).filter((P) => P.category === c.id).map((P) => P.id) })).filter((c) => c.styles.length);
  return true;
}
// Checks a style before it is published (test/catalog.test.mjs).
const LIMITS = { hyd: [20, 110], salt: [0, 4], oil: [0, 20], pieces: [1, 60], pieceW: [5, 5000], split: [0.1, 0.9], outHours: [0.5, 12], preheat: [5, 180], tDough: [18, 30], bakeMin: [1, 180] };
function checkStyle(s) {
  const err = [], d = (s && s.data) || {}, it = (s && s.texts && s.texts.it) || {};
  if (!s || !/^[a-z][a-z0-9_]{1,30}$/.test(s.id || '')) err.push(T('Codice non valido: solo lettere minuscole, numeri e _ (2-31 caratteri).'));
  for (const [k, [lo, hi]] of Object.entries(LIMITS)) if (!(typeof d[k] === 'number' && d[k] >= lo && d[k] <= hi)) err.push(T('{k} deve essere un numero tra {a} e {b}.', { k, a: lo, b: hi }));
  for (const k of ['short', 'desc', 'label', 'pieceName', 'qtyLabel', 'wLabel', 'shape', 'bake']) if (!it[k]) err.push(T('Manca il testo italiano: {k}.', { k }));
  const pair = (k, lo, hi) => { const v = d[k]; if (v != null && !(Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === 'number' && x >= lo && x <= hi))) err.push(T('{k} deve essere una coppia di numeri tra {a} e {b}.', { k, a: lo, b: hi })); };
  pair('prefFinal', 0, 12); pair('yeastK', 0.2, 2); pair('wMin', 100, 450);
  if (d.folds != null && !(Array.isArray(d.folds) && d.folds.length === 3 && d.folds[0] >= 0 && d.folds[0] <= 8 && d.folds[1] >= 0 && d.folds[1] <= 90)) err.push(T('Pieghe: giri da 0 a 8, ogni 0-90 minuti.'));
  if (d.tray && !(Array.isArray(d.tray.thick) && d.tray.thick.length && d.tray.thick.every((x) => x > 0.1 && x < 2) && d.tray.def > 0.1 && d.tray.def < 2)) err.push(T('Teglia: gli spessori (e il predefinito) vanno tra 0,1 e 2 g/cm².'));
  if (d.tray && (!Array.isArray(it.thick) || it.thick.length !== d.tray.thick.length || it.thick.some((x) => !x))) err.push(T('Teglia: serve un nome per ogni spessore.'));
  if (d.flourMix && (!Array.isArray(it.flourMix) || it.flourMix.length !== d.flourMix.length || it.flourMix.some((x) => !x))) err.push(T('Farine: serve un nome per ogni farina.'));
  if (d.flourMix && !(d.flourMix.every((x) => x > 0) && d.flourMix.reduce((a, x) => a + x, 0) <= 100)) err.push(T('Farine: le percentuali devono essere positive e sommare al massimo 100.'));
  if (d.before && (!Array.isArray(it.before) || it.before.length !== d.before.length || it.before.some((x) => !x || !x.title || !x.text) || !d.before.every((a) => a.min > 0 && a.min <= 1440))) err.push(T('Passaggi prima della cottura: minuti prima dell\'infornata (fino a 1440), titolo e testo per ciascuno.'));
  if (d.after && (!Array.isArray(it.after) || it.after.length !== d.after.length || it.after.some((x) => !x || !x.title || !x.text))) err.push(T('Passaggi dopo la cottura: servono titolo e testo per ciascuno.'));
  if (d.filling && (!Array.isArray(d.filling) || !d.filling.every((x) => x > 0 && x <= 300) || !Array.isArray(it.filling) || it.filling.length !== d.filling.length || it.filling.some((x) => !x))) err.push(T('Ripieno: per ogni ingrediente un nome e una percentuale sul peso dell\'impasto (fino a 300).'));
  if (d.variants && !(Array.isArray(d.variants) && d.variants.length >= 2 && d.variants.every((v) => v && /^[a-z0-9_]{1,20}$/.test(v.key || '') && v.set && typeof v.set === 'object')
    && Array.isArray(it.variants) && it.variants.length === d.variants.length && it.variants.every(Boolean))) err.push(T('Varianti: almeno due, ognuna con un codice e un nome.'));
  if (d.madrePct != null && !(typeof d.madrePct === 'number' && d.madrePct >= 5 && d.madrePct <= 40)) err.push(T('Lievito madre fisso: da 5 a 40% sulla farina totale.'));
  if (d.variants && !d.variants.every((v) => !v || v.leaven == null || ['diretto', 'biga', 'poolish', 'madre'].includes(v.leaven))) err.push(T('Varianti: lievito sconosciuto.'));
  if (d.restMin != null && !(d.restMin >= 0 && d.restMin <= 240)) err.push(T('Riposo minimo: da 0 a 240 minuti.'));
  if (d.adds && !(Array.isArray(d.adds) && d.adds.every((a) => a && ADDS[a.id] && a.pct > 0 && a.pct <= 100))) err.push(T('Aggiunte: ingrediente sconosciuto o percentuale non valida.'));
  if (d.brine && !['water', 'oil', 'salt'].every((k) => typeof d.brine[k] === 'number' && d.brine[k] >= 0 && d.brine[k] <= 50)) err.push(T('Salamoia: acqua, olio e sale in % del peso, tra 0 e 50.'));
  return err;
}

const OVENS = {
  casa: { label: 'forno di casa', pro: false },
  ventilato: { label: 'forno di casa ventilato', pro: false },
  fornetto: { label: 'fornetto per pizza', pro: true, preheat: 30 },
  legna: { label: 'forno a legna', pro: true, preheat: 120 },
};
for (const O of Object.values(OVENS)) O.label = T(O.label);
for (const Yv of Object.values(YEAST)) Yv.label = T(Yv.label);
// Some styles count trays or tins. A single tray uses one pizza dough ball, whereas
// a pan brioche tin can still require several balls.
const SINGLE_SHAPE = {
  pizza: ['Formatura', 'Forma il panetto a mano e tienilo coperto.', true],
  napoletana: ['Formatura', 'Forma a mano un panetto liscio e ben chiuso sotto. Mettilo in un contenitore coperto.', true],
  contemporanea: ['Formatura', 'Forma un panetto con tutto l’impasto, chiudilo sotto e tienilo coperto.', true],
  pala: ['Formatura', 'Forma un filone allungato e lascialo lievitare coperto.'],
  pinsa: ['Formatura', 'Forma un panetto con tutto l’impasto e lascialo lievitare coperto.', true],
  teglia: ['Formatura', 'Tieni l’impasto intero. Chiudilo con una piega di rinforzo e coprilo.', true],
  barese: ['Formatura', 'Forma il panetto, giralo sul piano unto e mettilo su un vassoio oliato.'],
  padellino: ['In padellino', 'Metti tutto l’impasto nel padellino oliato, lascia riposare almeno 10 min e completa la stesura.'],
  genovese: ['Formatura', 'Dai una piega all’impasto, forma un rettangolo e lascialo 30–40 minuti su un piano infarinato, con la chiusura sotto.'],
  voltri: ['Formatura', 'Fai la prima piega dopo 15 minuti. Aspetta altri 15 minuti e piega di nuovo l’impasto intero. Lascialo riposare 30 minuti sul piano infarinato, con la chiusura sotto.'],
  ciabatta: ['Formatura', 'Rovescia delicatamente l’impasto intero su un piano ben infarinato e dagli forma senza sgonfiarlo.'],
  piadina: ['Stesura', 'Stendi l’impasto intero col mattarello. Per la piada cotta punta a 15–25 cm di diametro e 4–8 mm di spessore.'],
  riminese: ['Stesura', 'Stendi l’impasto intero col mattarello a circa 30 cm di diametro e 2–3 mm di spessore.'],
  panini: ['Formatura', 'Ripiega l’impasto su se stesso, fai una pallina liscia e mettila in una pirofila imburrata.'],
};
const SINGLE_COLD_SHAPE = {
  barese: ['Formatura', 'Chiudi bene il panetto e riponilo in un contenitore unto e chiuso.', true],
  padellino: ['Formatura', 'Forma un solo panetto, coprilo e mettilo in frigo.', true],
  voltri: ['Formatura', 'Piega l’impasto intero e riponilo coperto.'],
};
const SINGLE_OUT_NOTE = {
  teglia: 'Lascia stemperare l’impasto per 30–60 min. Chiudi il panetto con una piega e lascialo lievitare coperto per 2–6 ore, o fino al raddoppio. Stendi subito prima di condire e infornare.',
  pinsa: 'Togli l’impasto dal frigo, forma un panetto e lascialo lievitare coperto per almeno 3 ore prima di stenderlo.',
};

function shapeInstructions(P, cold, pieces) {
  if (pieces === 1) {
    const single = (cold && P.fridgeShape ? SINGLE_COLD_SHAPE : SINGLE_SHAPE)[P.id];
    if (single) {
      const [title, text, panetto] = single;
      return { title: T(title), text: T(text), checks: panetto ? [T('Panetto liscio e chiuso sotto'), T('Impasto coperto')] : [] };
    }
  }
  const raw = (cold && P.fridgeShape) || P.shape;
  const colon = raw.indexOf(': ');
  const title = colon < 0 ? T('In teglia') : raw.slice(0, colon);
  const text = colon < 0 ? raw : raw.slice(colon + 2);
  return { title, text: text[0].toUpperCase() + text.slice(1) + '.' };
}

// Runs created before the instructions used the quantity keep their original timestamps and progress.
function refreshSinglePortion(st, P) {
  if (!P || !SINGLE_SHAPE[P.id]) return;
  for (const cold of P.fridgeShape ? [true, false] : [false]) {
    const original = shapeInstructions(P, cold, 2);
    if (st.title === original.title && st.text === original.text) {
      Object.assign(st, shapeInstructions(P, cold, 1));
      return;
    }
  }
  const note = SINGLE_OUT_NOTE[P.id];
  if (note && P.note && st.title === T('Fuori dal frigo') && st.text.startsWith(P.note + ' ')) {
    st.text = T(note) + st.text.slice(P.note.length);
    const option = st.timerOptions?.find((timer) => timer.label === 'Dividi e forma i panetti');
    if (option) option.label = 'Forma il panetto';
  }
}

const wait = (hours, timerLabel) => ({ timerMin: Math.max(0, Math.round(hours * 60)), timerLabel, timerWait: true });
const timerOption = (label, min) => ({ label, min });

// Timed actions inside a recipe step that also has a total or a separate planned duration.
function recipeTimers(st, ctx) {
  const { product, bakeMin, pro, fridge, variant, leaven, pieces } = ctx;
  const k = st.k;
  if (k === 'mix' && st.own && product === 'genovese') return [timerOption('Aggiungi il lievito', 5)];
  if (k === 'mix' && st.own && product === 'cassetta') return [timerOption('Dopo il burro o l’olio', 10)];
  if (k === 'mix' && st.own && product === 'taralli') return [timerOption('Riposo dopo l’impasto', 5)];
  if (k === 'shape' && product === 'altamura') return [timerOption('Forma di nuovo', 30), timerOption('Riposo dopo la formatura', 15)];
  if (k === 'shape' && product === 'genovese') return [timerOption('Riposo prima di stendere', 30)];
  if (k === 'shape' && product === 'voltri') return [timerOption(pieces === 1 ? 'Piega di nuovo' : 'Dividi e piega', 15), timerOption('Riposo prima di stendere', 30)];
  if (k === 'shape' && !fridge && product === 'baguette') return [timerOption('Riposo prima di stendere', 20)];
  if (k === 'shape' && product === 'pancarre') return [timerOption('Riposo prima della formatura', 50)];
  if (k === 'bulk' && product === 'altamura') return [timerOption('Controlla la lievitazione', 90)];
  if (k === 'bulk' && product === 'cassetta' && leaven === 'diretto') return [timerOption('Riposo prima della formatura', 40)];
  if (k === 'rest' && fridge && product === 'panbrioche' && variant === 'nanterre') return [timerOption('Sgonfia e forma una palla', 30)];
  if (k === 'shape' && product === 'padellino') return [timerOption('Completa la stesura', 10)];
  if (k === 'proof' && ['genovese', 'voltri'].includes(product)) return [
    timerOption('Completa la stesura', 30), timerOption('Fai le fossette', 60), timerOption('Riposo dopo le fossette', 60),
  ];
  if (k === 'proof' && product === 'focaccia' && leaven === 'diretto') return [timerOption('Completa la stesura', 30)];
  if (k === 'out' && product === 'focaccia') return [timerOption('Stendi nella teglia', 90), timerOption('Lievitazione in teglia', 90)];
  if (k === 'out' && product === 'altamura') return [timerOption('Riposo dopo la formatura', 15)];
  if (k === 'out' && product === 'baguette') return [timerOption('Forma le baguette', 60), timerOption('Controlla la lievitazione', 45)];
  if (k === 'out' && product === 'teglia') return [timerOption(pieces === 1 ? 'Forma il panetto' : 'Dividi e forma i panetti', 30), timerOption('Controlla la lievitazione', 120)];
  if (k === 'bake' && !pro && product === 'pane') return [
    timerOption('Abbassa la temperatura', 20), timerOption('Togli il coperchio', 20), timerOption('Cottura senza coperchio', 5),
  ];
  if (k === 'bake' && !pro && product === 'panepala') return [
    timerOption('Abbassa la temperatura e togli il vapore', 15), timerOption('Cottura senza vapore', 20),
  ];
  if (k === 'bake' && !pro && product === 'napoletana') return [timerOption('Sposta la teglia al centro', 6), timerOption('Cottura al centro', 7)];
  if (k === 'bake' && !pro && product === 'teglia') return [timerOption('Sposta la teglia al centro', 8), timerOption('Cottura al centro', 7)];
  if (k === 'bake' && product === 'grissini') return [timerOption('Cottura aggiuntiva se sono morbidi', 10)];
  if (k === 'bake' && !pro && product === 'panbrioche' && variant !== 'nanterre') return [
    timerOption('Togli il pane dallo stampo', 30), timerOption('Cottura fuori dallo stampo', 5),
  ];
  if (k === 'bake' && !pro && product === 'altamura') return [timerOption('Abbassa la temperatura', 15), timerOption('Cottura dopo aver abbassato la temperatura', 45)];
  if (k === 'bake' && !pro && product === 'cassetta' && bakeMin > 5) return [timerOption('Togli il pane dallo stampo', bakeMin - 5), timerOption('Cottura sulla griglia', 5)];
  if (k === 'bake' && product === 'riminese') return [timerOption('Gira la piada', 2), timerOption('Cottura del secondo lato', 2)];
  if (k === 'dry' && product === 'friselle') return [timerOption('Controlla la temperatura del forno', 5)];
  return [];
}

// Checks and timers shown by the step-by-step guide.
function decorate(st, ctx) {
  const k = st.k, dt = ctx.tDough;
  const C = (...a) => a.map((x) => T(x));
  if (k === 'autolysis') { st.timerMin = 30; st.checks = C('Nessun grumo di farina secca', 'Ciotola coperta'); }
  else if (k === 'mix' || k === 'mixFinal') {
    st.checks = C('Si stacca dalle pareti della ciotola', 'Superficie liscia', ctx.product === 'napoletana' ? 'Liscio, morbido e plastico, non appiccicoso: punto di pasta, senza incordare' : 'Prova del velo: un pezzetto si allarga in una membrana sottile senza strapparsi').concat(T('Temperatura dell\'impasto {a}-{b} °C', { a: dt - 1, b: dt + 1 }));
    st.measure = 'tDough';
  } else if (k === 'biga') {
    st.timerOptions = [{ label: 'Mescola la biga', min: 3 }];
    st.checks = C('Grumi, non liscia', 'Coperta, al fresco');
  }
  else if (k === 'poolish') { st.checks = C('Pastella liscia, senza grumi', 'Coperto'); }
  else if (k === 'refresh') { st.checks = C('Al caldo, 26-28 °C', 'Livello segnato sul barattolo'); }
  else if (k === 'soak') { st.checks = C('Semi coperti d\'acqua'); }
  else if (k === 'rest') { st.checks = C('Contenitore coperto'); }
  else if (k === 'fold') {
    st.checks = st.fold.i < st.fold.n ? C('Mani bagnate, senza strappare', 'Coperto di nuovo') : C('Impasto più liscio e teso: regge la forma', 'Coperto di nuovo');
  }
  // vol: the guide asks how far the dough has risen; the volume, not the clock, says when to move on.
  else if (k === 'bulk') { st.checks = C('Volume aumentato', 'Bolle visibili ai lati'); st.vol = 'bulk'; }
  else if (k === 'fridge') { st.checks = C('Contenitore chiuso', 'Ripiano basso del frigo'); }
  else if (k === 'out' || k === 'proof') { st.checks = C('Volume aumentato', 'Impasto più arioso'); st.vol = 'proof'; }
  else if (k === 'preheat') { st.checks = st.stovetop ? C('Piastra calda') : ctx.pro ? C('Platea in temperatura (termometro laser)') : C('Pietra, acciaio o teglia già dentro'); }
  else if (k === 'bake') { st.timerMin = ctx.bakeMin; st.checks = C('Colore e fondo come descritto'); }
  else if (k === 'boil') { st.checks = C('Acqua non salata, a bollore', 'Tolti appena vengono a galla', 'Ad asciugare su un canovaccio, distanziati'); }
  else if (k === 'cut') { st.checks = C('Ancora tiepide, non bollenti', 'Taglio a metà, in orizzontale'); }
  else if (k === 'dry') { st.timerMin = 40; st.checks = C('Taglio verso l\'alto', 'Asciutte e leggere: battute suonano vuote'); }
  else { st.checks ??= C('Panetti lisci e chiusi sotto', 'Coperti'); }
  const options = (st.timerOptions || recipeTimers(st, ctx)).filter((option) => option.label !== st.timerLabel || option.min !== st.timerMin);
  if (options.length) {
    if (st.timerMin) st.timerOptions = options;
    else {
      const [first, ...other] = options;
      st.timerMin = first.min;
      st.timerLabel = first.label;
      if (other.length) st.timerOptions = other;
    }
  }
  return st;
}

// Additions: malt, enrichments, aromatics, seeds. pct on flour; water = share of the weight that is water
// (counted in the hydration); when = 'farina' (with the flour), 'acqua' (dissolved in water),
// 'fine' (once the dough is developed). Seeds may need soaking (soak = water per gram of seed).
const ADDS = {
  malto_diastatico: { cat: 'malto', name: 'Malto diastatico in polvere', def: 0.5, max: 1, when: 'farina', yeastF: 0.95, note: 'crosta più dorata e lievitazione più vivace; oltre l\'1% la mollica diventa appiccicosa' },
  malto_tostato: { cat: 'malto', name: 'Malto d\'orzo tostato in polvere', def: 2, max: 4, when: 'farina', note: 'non diastatico: dà colore scuro e sapore tostato, non cambia la lievitazione' },
  malto_liquido: { cat: 'malto', name: 'Malto d\'orzo liquido', def: 1.5, max: 3, water: 0.2, when: 'acqua', yeastF: 0.95, note: 'scioglilo nell\'acqua: colore e un leggero dolce' },
  latte: { cat: 'ricco', name: 'Latte intero', def: 30, water: 0.87, when: 'acqua', note: 'al posto di parte dell\'acqua (già tolta dalla dose)' },
  burro: { cat: 'ricco', name: 'Burro morbido', def: 6, water: 0.16, when: 'fine', yeastPer: 0.006 },
  strutto: { cat: 'ricco', name: 'Strutto', def: 4, when: 'fine', yeastPer: 0.006 },
  zucchero: { cat: 'ricco', name: 'Zucchero', def: 3, when: 'farina', yeastPer: 0.02 },
  miele: { cat: 'ricco', name: 'Miele', def: 3, water: 0.18, when: 'acqua', yeastPer: 0.015 },
  vino: { cat: 'ricco', name: 'Vino bianco secco', def: 30, water: 0.88, when: 'acqua', note: 'al posto dell\'acqua (taralli): già tolta dalla dose' },
  uova: { cat: 'ricco', name: 'Uova intere', def: 10, water: 0.75, when: 'acqua' },
  patate: { cat: 'ricco', name: 'Patate lesse schiacciate', def: 20, water: 0.75, when: 'farina', note: 'mollica più soffice e umida' },
  rosmarino: { cat: 'aroma', name: 'Rosmarino fresco tritato', def: 1, when: 'fine', top: 0.4 },
  salvia: { cat: 'aroma', name: 'Salvia fresca tritata', def: 1, when: 'fine', top: 0.4 },
  basilico: { cat: 'aroma', name: 'Basilico fresco', def: 1, when: 'fine', top: 0.4 },
  origano: { cat: 'aroma', name: 'Origano secco', def: 0.5, when: 'farina', top: 0.2 },
  erbe: { cat: 'aroma', name: 'Erbe di Provenza', def: 0.8, when: 'farina', top: 0.2 },
  aglio: { cat: 'aroma', name: 'Aglio in polvere', def: 0.3, when: 'farina', top: 0.1 },
  cipolla_secca: { cat: 'aroma', name: 'Cipolla essiccata', def: 1.5, when: 'farina', top: 0.5 },
  pepe: { cat: 'aroma', name: 'Pepe nero macinato', def: 0.3, when: 'farina', top: 0.1 },
  peperoncino: { cat: 'aroma', name: 'Peperoncino', def: 0.2, when: 'farina', top: 0.1 },
  curcuma: { cat: 'aroma', name: 'Curcuma', def: 1, when: 'farina' },
  paprika: { cat: 'aroma', name: 'Paprika affumicata', def: 1, when: 'farina' },
  curry: { cat: 'aroma', name: 'Curry', def: 0.8, when: 'farina' },
  carbone: { cat: 'aroma', name: 'Carbone vegetale', def: 1.5, when: 'farina', note: 'impasto nero' },
  pomodori: { cat: 'aroma', name: 'Pomodori secchi a pezzetti', def: 8, when: 'fine', top: 6 },
  olive: { cat: 'aroma', name: 'Olive denocciolate a pezzi', def: 15, when: 'fine', top: 12, salty: true },
  cipolla: { cat: 'aroma', name: 'Cipolla stufata', def: 12, when: 'fine', top: 20 },
  formaggio: { cat: 'aroma', name: 'Formaggio grattugiato', def: 6, when: 'fine', top: 6, salty: true },
  noci: { cat: 'aroma', name: 'Noci a pezzi', def: 12, when: 'fine' },
  uvetta: { cat: 'aroma', name: 'Uvetta ammollata', def: 15, when: 'fine' },
  sesamo: { cat: 'seme', name: 'Sesamo', def: 8, when: 'fine' },
  girasole: { cat: 'seme', name: 'Semi di girasole', def: 10, when: 'fine' },
  zucca: { cat: 'seme', name: 'Semi di zucca', def: 10, when: 'fine' },
  lino: { cat: 'seme', name: 'Semi di lino', def: 8, when: 'fine', soak: 1.5 },
  chia: { cat: 'seme', name: 'Semi di chia', def: 4, when: 'fine', soak: 3 },
  papavero: { cat: 'seme', name: 'Semi di papavero', def: 5, when: 'fine' },
  finocchio: { cat: 'seme', name: 'Semi di finocchio', def: 1, when: 'farina' },
  cumino: { cat: 'seme', name: 'Cumino (kümmel)', def: 1, when: 'farina' },
  misto: { cat: 'seme', name: 'Mix di semi', def: 10, when: 'fine', soak: 1 },
};

for (const A of Object.values(ADDS)) { A.name = T(A.name); if (A.note) A.note = T(A.note); }

// How many hours a flour of strength W holds, from the mills' published tables (docs/fonti.md,
// "Rebalancing rules"): room temperature ~20 °C = Molino Grassi rising series (W 220 4-6 h, 270 8-10,
// 290 12-14, 350 16-18, 380 18-24) with Petra 5046 (W 180-220 up to 6 h) and Cosma PrimaStella
// (W 300-320 8-14 h); fridge 4 °C = Petra (W 180-220 up to 12 h, 320-340 over 48), Cosma (200-220
// 12-18, 300-320 18-36, 380-400 24-48, 400-420 36-72) and Garofalo (W 260 24 h, 350 48 h).
// Below W 180 no mill gives a figure: 4 h / 8 h are La Madia estimates.
const W_HOURS = {
  room: [[170, 4], [180, 6], [220, 6], [270, 10], [290, 14], [350, 18], [380, 24]],
  fridge: [[170, 8], [210, 12], [220, 18], [260, 24], [310, 36], [330, 48], [400, 48], [420, 72]],
};
function maxHoursForW(w, fridge) {
  const a = W_HOURS[fridge ? 'fridge' : 'room'];
  if (w <= a[0][0]) return a[0][1];
  for (let i = 1; i < a.length; i++) {
    const [w1, h1] = a[i];
    if (w <= w1) { const [w0, h0] = a[i - 1]; return Math.round(h0 + (h1 - h0) * (w - w0) / (w1 - w0)); }
  }
  return a[a.length - 1][1];
}
// Suggested flour strength for a given total time (clock hours): the weakest W the tables above
// give for those hours, with a 40-point window.
function suggestedW(totalH, fridge) {
  for (let w = 180; w <= 420; w += 10) if (maxHoursForW(w, fridge) >= totalH) return [w, w + 40];
  return [420, 460];
}

// Weakest W that holds this much water (inverse of maxHydrationForW).
function wForHyd(hyd, type) { for (let w = 180; w <= 400; w += 10) if (hydCap(w, type) >= hyd) return w; return null; }
// Comfortable water by W: La Madia estimate (no mill gives a W-to-water table, see docs/fonti.md).
function maxHydrationForW(w) {
  if (w < 200) return 62;
  if (w < 250) return 66;
  if (w < 290) return 70;
  if (w < 330) return 75;
  return 80;
}

// Extra water a flour takes over a white flour of the same strength. Mulino Marino's bread starting
// ranges: type 0 60-65%, 1 65-70%, 2 70-75%, whole wheat 75-80%, semola rimacinata 65-70%.
const TYPE_WATER = { '1': 5, '2': 10, integrale: 15, semola: 5 };
function hydCap(w, type) {
  return maxHydrationForW(w) + (TYPE_WATER[type] || 0);
}

// ---------- flour profile (Farine tab, flour sheet, guided setup) ----------
// Water a flour takes comfortably: from 10 points under its ceiling up to the ceiling the plan uses
// (hydCap), so the sheet and the recipe never disagree.
function absorption(w, type) { const hi = hydCap(w, type); return [hi - 10, hi]; }
// W window of a style: its own (wMin) or a broad one for everyday doughs; doughs without yeast
// only need a minimum.
function styleW(P) {
  if (P.wMin) return P.wMin;
  if (P.noYeast) return [150, 999];
  return P.hyd >= 75 ? [280, 350] : [220, 320];
}
// How well a flour suits a style: 3 ideal, 2 good, 1 workable with care, 0 not advised, with the
// reason when it is not ideal. f = { w: [min, max], t: type }.
const FIT = ['Poco adatta', 'Con accortezze', 'Buona', 'Ideale'];
function flourFit(f, key) {
  const P = PRODUCTS[key];
  if (!P || !f || !f.w) return null;
  const w = (f.w[0] + f.w[1]) / 2, [lo, hi] = styleW(P), cap = hydCap(w, f.t);
  const off = w < lo ? lo - w : w > hi ? w - hi : 0;
  const wS = off === 0 ? 3 : off <= 30 ? 2 : off <= 60 ? 1 : 0;
  const over = P.hyd - cap, hS = over <= 0 ? 3 : over <= 4 ? 2 : over <= 8 ? 1 : 0;
  const level = Math.min(wS, hS);
  let why = '';
  if (level < 3) {
    if (wS <= hS) why = w < lo ? T('W bassa per questo stile: serve {a}-{b}.', { a: lo, b: hi }) : T('W alta per questo stile: serve {a}-{b}.', { a: lo, b: hi === 999 ? '' : hi }).replace('-.', '.');
    else why = T('Assorbe fino al {c}% di acqua, questo stile ne vuole {h}%.', { c: cap, h: P.hyd });
  }
  return { level, label: T(FIT[level]), why, w: [lo, hi], cap };
}
// Share of flour b (10-90%, steps of 5) for a blend of a and b with the given W; null if out of reach.
function blendFor(wa, wb, target) {
  if (wa === wb || target < Math.min(wa, wb) || target > Math.max(wa, wb)) return null;
  const p = Math.round(((target - wa) / (wb - wa)) * 100 / 5) * 5;
  return p >= 10 && p <= 90 ? p : null;
}

function wFromProtein(p) {
  const pts = [[9.5, 150], [10.5, 190], [11.5, 240], [12.5, 280], [13.5, 320], [14.5, 360], [15.5, 400]];
  if (p <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (p <= pts[i][0]) {
      const [a, wa] = pts[i - 1], [b, wb] = pts[i];
      return Math.round(wa + (wb - wa) * (p - a) / (b - a));
    }
  }
  return 400;
}

// Mass-weighted temperature of what goes into the bowl: [[grams, °C], ...].
function mixT(parts) { const m = parts.reduce((a, [g]) => a + Math.max(0, g), 0); return m > 0 ? parts.reduce((a, [g, t]) => a + Math.max(0, g) * t, 0) / m : parts[0][1]; }
function waterTemp(tDough, tRoom, tFlour, friction) {
  return 3 * tDough - tRoom - tFlour - friction;
}

const MIX_H = 20 / 60, COLD_SHAPE_H = 15 / 60, PRE_FRIDGE_H = 1;
// Bench rests and sequential operations that must fit in the planned phase.
const ROOM_SHAPE_MIN = { genovese: 30, voltri: 60, baguette: 20, pancarre: 50, altamura: 30 };
const PROOF_MIN = { genovese: 150, voltri: 150, focaccia: 30, altamura: 15, padellino: 60 };
const OUT_OF_FRIDGE_MIN = { focaccia: 180, teglia: 150, baguette: 105, pinsa: 180 };

// Preferment / sourdough parameters.
const LEAVEN = {
  diretto: { label: 'Diretto' },
  biga: { label: 'Biga', hyd: 44, minH: 12, maxH: 30, defPct: 50, defT: 18 },
  poolish: { label: 'Poolish', hyd: 100, minH: 2, maxH: 20, defPct: 30, defT: 21 },
  madre: { label: 'Lievito madre' },
};
for (const L of Object.values(LEAVEN)) L.label = T(L.label);
const MADRE = {
  solido: { label: 'Lievito madre solido', hyd: 50, f: 1, ratio: [1, 1, 0.5], refreshH: 4,
    refresh: 'Rinfresco 1:1:0,5 (madre, farina, acqua): impasta fino a una pasta liscia, fai un taglio a croce, in un barattolo a 26-28 °C (forno spento con la luce accesa). Pronto quando ha triplicato, circa 4 ore.' },
  licoli: { label: 'Licoli (lievito liquido)', hyd: 100, f: 4 / 3, ratio: [1, 1, 1], refreshH: 4,
    refresh: 'Rinfresco 1:1:1 (licoli, farina, acqua): mescola bene, segna il livello sul barattolo, a 26-28 °C. Pronto quando ha raddoppiato o triplicato e la superficie è piena di bolle, circa 4 ore.' },
};

for (const M of Object.values(MADRE)) { M.label = T(M.label); M.refresh = T(M.refresh); }

function poolishYeast(teq) {
  const pts = POOLISH_PTS;
  let i = 0;
  while (i < pts.length - 2 && teq > pts[i + 1][0]) i++;
  const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
  const b = Math.log(y1 / y0) / Math.log(x1 / x0);
  return y0 * Math.pow(teq / x0, b);
}
function bigaYeast(teq) { return BIGA_TEQ / teq; }

const PREF_MIX_H = 10 / 60;

// Main entry. opts: { product, leaven, prefPct, tPref, madreType, startMs, bakeMs, nowMs,
//   tRoom, tFridge, fridge, outHours, hyd, hydAuto, salt, oil, pieces, pieceW, yeastType,
//   w, flourType, flours: [{name, w, type, pct}], adds: [{id, pct, where}], method, tFlour,
//   tDough, oven, autolysis, correction }
function plan(o) {
  const input = o;   // as given: a cold or hot kitchen re-plans from here with the dough temperature it can reach
  const P = Object.hasOwn(PRODUCTS, o.product) ? PRODUCTS[o.product] : null;
  if (!P) return { error: T('Stile sconosciuto.') };
  if (!Number.isFinite(o.startMs) || !Number.isFinite(o.bakeMs)) return { error: T('Scegli l\'orario di inizio e quello di infornata.') };
  // Every number from the screen, a shared link or an old saved state is brought into a sane range here,
  // so a stray value (empty field, negative pieces, °F typed as °C) can never give NaN or negative grams.
  const num = (v, d) => (v === '' || v == null || !Number.isFinite(Number(v)) ? d : Number(v));
  const nul = (v) => (v === '' || v == null || !Number.isFinite(Number(v)) ? null : Number(v));
  o = Object.assign({}, o, {
    tRoom: clamp(num(o.tRoom, 21), 5, 40), tFridge: clamp(num(o.tFridge, 4), 0, 12), tNight: nul(o.tNight) == null ? null : clamp(Number(o.tNight), 5, 40),
    hyd: clamp(num(o.hyd, P.hyd), 20, 130), salt: clamp(num(o.salt, P.salt), 0, 6), oil: clamp(num(o.oil, P.oil), 0, 40),
    pieces: clamp(Math.round(num(o.pieces, P.pieces)), 1, 200), pieceW: clamp(num(o.pieceW, P.pieceW), 5, 10000),
    correction: clamp(num(o.correction, 0), -50, 50), madreKeep: num(o.madreKeep, 50),
    tDough: nul(o.tDough) == null ? null : clamp(Number(o.tDough), 15, 32), tFlour: nul(o.tFlour) == null ? undefined : clamp(Number(o.tFlour), 0, 40),
    outHours: nul(o.outHours) == null ? undefined : clamp(Number(o.outHours), 0.25, 12), w: Number(o.w) > 0 ? clamp(Number(o.w), 80, 500) : 0,   // 0 / empty = no flour chosen
    adds: (Array.isArray(o.adds) ? o.adds : []).filter((a) => a && Number.isFinite(Number(a.pct))).map((a) => ({ ...a, pct: clamp(Number(a.pct), 0, 300) })),
    flours: Array.isArray(o.flours) ? o.flours.filter((f) => f && Number.isFinite(f.w) && f.pct > 0) : null,
  });
  const leaven = Object.hasOwn(LEAVEN, o.leaven) ? o.leaven : 'diretto';
  const warnings = [];
  const reject = (constraint, error) => ({ constraint, error });
  // Blend of two flours: weighted W and water capacity.
  let mixCap = null;
  if (o.flours && o.flours.length > 1) {
    const tot = o.flours.reduce((a, f) => a + f.pct, 0);
    const w = Math.round(o.flours.reduce((a, f) => a + f.w * f.pct, 0) / tot);
    mixCap = Math.round(o.flours.reduce((a, f) => a + hydCap(f.w, f.type) * f.pct, 0) / tot);
    o = Object.assign({}, o, { w });
  }
  // Water follows the flour: lowered to what this flour holds unless the user opts out.
  let hydInfo = null;
  if (o.w) {
    const cap = mixCap || hydCap(o.w, o.flourType);
    hydInfo = { asked: o.hyd, cap, lowered: false };
    if (o.hydAuto !== false && o.hyd > cap) {
      hydInfo.lowered = true;
      o = Object.assign({}, o, { hyd: cap });
    }
    hydInfo.used = o.hyd;
  }
  // Additions in the dough: extra mass, water they bring, effect on yeast.
  const adds = (o.adds || []).filter((a) => ADDS[a.id] && a.pct > 0);
  const inDough = adds.filter((a) => a.where !== 'top');
  const onTop = adds.filter((a) => a.where === 'top');
  let addWater = 0, addMass = 0, soakMass = 0, addYeastF = 1;
  for (const a of inDough) {
    const A = ADDS[a.id];
    addMass += a.pct; addWater += a.pct * (A.water || 0);
    if (A.soak) soakMass += a.pct * A.soak;
    if (A.yeastF) addYeastF *= A.yeastF;
    if (A.yeastPer) addYeastF *= 1 + A.yeastPer * a.pct; // sugar and fat slow the yeast down
  }
  const adj = addMass - addWater + soakMass; // extra mass beyond flour, water, salt, oil and yeast
  const roomShapeH = (ROOM_SHAPE_MIN[P.id] || 15) / 60;
  const minProofH = P.id === 'barese' && leaven === 'madre' ? (o.tRoom > 20 ? 8 : 12) : (PROOF_MIN[P.id] || 0) / 60;
  const minBulkH = P.id === 'altamura' && leaven === 'madre' ? 1.5 : 0;
  const finalPhasesFor = (room) => {
    const k = clamp(rate(24) / rate(room), 0.75, 1.6);
    return [P.prefFinal[0] * k, Math.max(minProofH, P.prefFinal[1] * k)];
  };
  const totalH = (o.bakeMs - o.startMs) / 3.6e6;
  if (!(totalH > 0)) return { error: T('L\'orario di infornata deve venire dopo quello di inizio.') };
  const hasNight = o.tNight != null && o.tNight < o.tRoom;
  const roomAt = (ms) => {
    const hour = new Date(ms).getHours();
    return hasNight && (hour >= 23 || hour < 7) ? o.tNight : o.tRoom;
  };
  const room = (hours, extra = {}) => ({ hours, env: o.tRoom, room: true, ...extra });
  const withRoomSchedule = (phases, from = o.startMs) => {
    if (!hasNight) return phases;
    const result = [];
    let clock = from;
    for (const phase of phases) {
      const finish = clock + phase.hours * 3.6e6;
      if (!phase.room) { result.push(phase); clock = finish; continue; }
      while (finish - clock > 0.01) {
        const time = new Date(Math.round(clock));
        const hour = time.getHours();
        if (hour >= 23) time.setDate(time.getDate() + 1);
        time.setHours(hour >= 23 || hour < 7 ? 7 : 23, 0, 0, 0);
        const end = Math.min(finish, time.getTime());
        result.push({ ...phase, hours: (end - clock) / 3.6e6, env: roomAt(Math.round(clock)) });
        clock = end;
      }
      clock = finish;
    }
    return result;
  };
  const corr = (1 + (o.correction || 0) / 100) * addYeastF;
  const tFlour = o.tFlour ?? roomAt(o.startMs);
  const fric = Object.hasOwn(FRICTION, o.method) ? FRICTION[o.method] : 9;
  const tDough = o.tDough || P.tDough;
  const OV = Object.hasOwn(OVENS, o.oven) ? OVENS[o.oven] : OVENS.casa;
  const styleMixText = (params) => {
    let text = P.mixText.replace(/\{(\w+)\}/g, (match, key) => params[key] ?? match);
    if (tDough !== P.tDough) {
      const defaultTemperature = new RegExp(`[^.!?]*\\b${P.tDough}\\s*°C[^.!?]*[.!?]?`);
      text = text.replace(defaultTemperature, '').trim();
      text += ' ' + T('Temperatura finale {a}-{b} °C.', params);
    }
    return text;
  };
  // Autolysis needs plain water to mix with the flour: not with milk-only doughs (panini, pan brioche).
  const autolysis = !!o.autolysis && leaven !== 'biga' && leaven !== 'poolish' && !P.noYeast && o.hyd - addWater >= 20;
  if (o.autolysis && !autolysis && leaven === 'diretto' && !P.noYeast && o.hyd - addWater < 20) warnings.push(T('Niente autolisi: in questa ricetta i liquidi sono quasi tutti latte, uova o burro, non c\'è abbastanza acqua da mescolare da sola con la farina.'));
  const AUTO_H = autolysis ? AUTOLYSIS_H : 0;
  const yeastType = normalizeYeastType(o.yeastType);
  const Y = YEAST[yeastType];
  const dryDirect = yeastType === 'istantaneo';
  const t0 = o.startMs;
  const at = (h) => t0 + h * 3.6e6;
  // Folds (stretch and fold) during the first rise: strength for wet doughs without more kneading.
  // Rounds and spacing per style (sources: King Arthur / M. Leo 2-4 sets ~30 min for breads; Roman
  // pala, teglia, pinsa 3 rounds every 15-20 min; AVPN Neapolitan: none). A preferment already gives
  // structure: one round less (Hamelman poolish baguette; Lioniello biga+poolish teglia: 2 folds).
  // Only rounds that fit in the time available (window, hours) are planned.
  const foldPlan = (window, pref) => {
    let [n, every, style] = P.folds || (o.hyd >= 70 && o.product !== 'napoletana' ? [2, 20, 'bowl'] : [0, 0, '']);
    if (pref && n > 1) n -= 1;
    const room = window * 60 - 10;   // minutes available, the last round at least 10 min before the next step
    if (n * every > room) every = Math.max(15, Math.floor(room / n / 5) * 5);   // tighter rounds first (wet doughs take 15 min)
    n = Math.min(n, Math.floor(room / every));
    return n > 0 ? { n, every, style } : null;
  };
  const FOLD_HOW = {
    bowl: 'Con le mani bagnate prendi un lembo di impasto, tiralo verso l\'alto senza strapparlo e ripiegalo sopra; gira la ciotola di un quarto e ripeti 4 volte. Copri di nuovo.',
    coil: 'Con le mani bagnate solleva l\'impasto dal centro finché si stacca dal fondo e lascia che le estremità si ripieghino sotto; gira il contenitore di un quarto e ripeti. Copri di nuovo.',
    tre: 'Sul piano appena unto allarga l\'impasto a rettangolo, ripiegalo in tre come una lettera, poi ancora in tre nell\'altro senso. Rimettilo nel contenitore coperto.',
  };
  const pushFolds = (from, window, pref) => {
    const f = foldPlan(window, pref); if (!f) return 0;
    const host = tl[tl.length - 1];   // the rise step the folds belong to
    Object.assign(host, wait(f.every / 60, 'Prima piega'));
    host.text += ' ' + T('Nel frattempo, {n} giri di pieghe: sono i passaggi qui sotto.', { n: f.n });
    for (let i = 1; i <= f.n; i++) {
      const more = i < f.n, guideText = T(FOLD_HOW[f.style]);
      tl.push({ t: at(from + i * f.every / 60), k: 'fold', fold: { i, n: f.n },
        ...wait(more ? f.every / 60 : window - i * f.every / 60, more ? 'Prossima piega' : 'Controlla l’impasto dopo il riposo'),
        title: T('Pieghe ({i} di {n})', { i, n: f.n }),
        guideText,
        text: guideText + ' ' + (more ? T('Prossimo giro tra {m} minuti.', { m: f.every }) : T('Ultimo giro: ora lascialo riposare coperto fino al passaggio successivo.')) });
    }
    return f.n;
  };
  const tl = [];
  let teq = 0, fridge = false, steps, sections, wRange, tw, waterNote = '', timeFix = null, fridgeFix = null, strongFix = null, weakWarning = null;
  let flourAll = 0, prefShare = 0; // total flour of the recipe, preferment and sourdough included
  // Water already in the preferment, sourdough or additions: when it exceeds the recipe's,
  // the hydration rises to it, so the weights still add up to the dough asked for.
  const raiseHyd = (min, msg) => {
    if (o.hyd >= min - 1e-9) return;
    warnings.push(msg || T('Gli ingredienti liquidi portano già più acqua di quella della ricetta: l\'idratazione sale al {h}%.', { h: Math.round(min) }));
    o = Object.assign({}, o, { hyd: min });
  };
  const prepend = []; // steps before the start time (sourdough refresh)
  let segs = []; // [{hours, env, yeast}] from the start time, for the rise curve

  if (P.noYeast) {
    // Doughs without yeast (focaccia di Recco): knead, rest so the gluten relaxes, stretch, bake.
    // No rise to compute: the time between start and bake is rest (with advice when it is long).
    raiseHyd(addWater);
    const dough = o.pieces * o.pieceW;
    const flour = dough / (1 + (o.hyd + o.salt + o.oil + adj) / 100);
    flourAll = flour;
    const g = (pct) => flour * pct / 100;
    sections = [{ k: 'main', title: null, rows: [
      { k: 'flour', name: T('Farina'), g: flour, pct: 100 },
      { k: 'water', name: T('Acqua'), g: g(o.hyd - addWater), pct: o.hyd - addWater },
      { k: 'salt', name: T('Sale'), g: g(o.salt), pct: o.salt },
      ...(o.oil ? [{ k: 'oil', name: T('Olio extravergine'), g: g(o.oil), pct: o.oil }] : []),
    ], total: dough }];
    tw = waterTemp(tDough, roomAt(o.startMs), tFlour, fric);
    const mp = { tw: clamp(tw, 4, 35).toFixed(0), a: nT(tDough - 1), b: nT(tDough + 1) };
    const restMin = P.restMin || 30, shapeH = (P.shapeMin || 20) / 60;
    const beforeH = Math.max(0, ...(P.before || []).map((a) => a.min / 60));   // taralli: boil and dry before baking
    const needH = MIX_H + restMin / 60 + shapeH + beforeH;
    if (totalH < needH - 1e-9) return { error: T('Servono almeno {h} tra inizio e infornata: impasto, riposo, formatura e i passaggi prima della cottura.', { h: fmtH(Math.ceil(needH * 4) / 4) }) };
    const restH = Math.max(0, totalH - MIX_H - shapeH - beforeH);
    if (restH < restMin / 60) warnings.push(T('Senza lievito serve comunque un riposo di almeno {m} minuti prima di stendere, sennò la sfoglia si strappa: sposta l\'infornata più avanti.', { m: restMin }));
    else if (restH > 3) warnings.push(T('Senza lievito non servono tante ore: dopo un paio d\'ore metti l\'impasto in frigo, coperto, e tiralo fuori mezz\'ora prima di stendere.'));
    tl.push({ t: at(0), k: 'mix', own: !!P.mixText, title: T('Impasto'), text: P.mixText ? styleMixText(mp)
      : T('Acqua a {tw} °C. Impasta farina, acqua, olio e sale, senza lievito, finché è liscio e morbido. Temperatura finale {a}-{b} °C.', mp) });
    tl.push({ t: at(MIX_H), k: 'rest', ...wait(restH, 'Fine riposo'), title: T('Riposo'), text: T('Coperto, {h}: il glutine si rilassa e l\'impasto si stende sottile senza strapparsi.', { h: fmtH(restH) }) });
    tl.push(shapeStep(at(MIX_H + restH), false));
    segs = [room(totalH, { still: true })];
    wRange = P.wMin ? P.wMin.slice() : [150, 400];   // same as the Farine rating (flourFit): any common flour works
  } else if (leaven === 'biga' || leaven === 'poolish') {
    const L = LEAVEN[leaven];
    const pct = prefShare = clamp(o.prefPct || L.defPct, 10, 100);
    const tPref = num(o.tPref, L.defT);
    if (tPref < 10 || tPref > 30) return reject('preferment-temperature', T('La temperatura del prefermento deve essere tra 10 e 30 °C per usare il calcolatore.'));
    if (leaven === 'biga' && (tPref < 16 || tPref > 20)) return reject('preferment-temperature', T('Il modello della biga supporta una maturazione tra 16 e 20 °C.'));
    // Final dough window, longer when the kitchen is cold.
    const [bulk, proof] = finalPhasesFor(o.tRoom);
    const finalH = MIX_H + bulk + roomShapeH + proof;
    const prefH = totalH - PREF_MIX_H - finalH;
    if (prefH < L.minH) {
      const need = Math.ceil(L.minH + PREF_MIX_H + finalH);
      return reject('preferment-duration', T(leaven === 'biga' ? 'Con la biga servono almeno {n} ore tra inizio e infornata: {a} di maturazione più {b} per impasto finale e lievitazioni.' : 'Con il poolish servono almeno {n} ore tra inizio e infornata: {a} di maturazione più {b} per impasto finale e lievitazioni.', { n: need, a: fmtH(L.minH), b: fmtH(finalH) }));
    }
    if (prefH > L.maxH) return reject('preferment-duration', T('{x} oltre il limite di {h} ore del modello. Accorcia la maturazione del prefermento.', { x: L.label, h: L.maxH }));
    const teqPref = equivalentHours([{ hours: prefH, env: tPref }], tPref, 3.5, 1.5);
    const yPref = (leaven === 'biga' ? bigaYeast(teqPref) : poolishYeast(teqPref)) * corr;
    const maxPrefDose = leaven === 'biga' ? 2 : 3;
    if (yPref > maxPrefDose || yPref < 0.05) return reject('preferment-dose', T('La dose richiesta per il prefermento esce dall’intervallo del modello. Modifica durata o temperatura e ricalcola.'));

    // Yeast added in the final dough: like a direct dough for the final window,
    // reduced by how much preferment there is (none from ~60% upwards).
    const finPhases = [room(bulk), room(roomShapeH), room(proof)];
    segs = [{ hours: PREF_MIX_H + prefH, env: tPref, tag: leaven }, room(MIX_H, { still: true })].concat(finPhases);
    teq = equivalentHours(withRoomSchedule(finPhases, at(PREF_MIX_H + prefH + MIX_H)), tDough, 3.5, 1.5);
    let yFin = yeastFromTeq(teq) * Math.max(0, 1 - pct / PREF_NO_FINAL_YEAST) * corr * roomK(P, teq);
    if (yFin < 0.05) yFin = 0;

    // Recipe on total flour.
    const fr = pct / 100;
    raiseHyd(fr * L.hyd + addWater, fr * L.hyd > o.hyd
      ? T('Con il {p}% di {x} l\'acqua del prefermento supera già quella della ricetta: abbassa la quota o alza l\'idratazione.', { p: pct, x: L.label.toLowerCase() }) : '');
    const yTot = yPref * fr + yFin;
    const dough = o.pieces * o.pieceW;
    const flour = dough / (1 + (o.hyd + o.salt + o.oil + yTot * Y.f + adj) / 100);
    flourAll = flour;
    const pf = flour * fr, pw = pf * L.hyd / 100, py = pf * yPref * Y.f / 100;
    const water = Math.max(0, flour * (o.hyd - addWater) / 100 - pw);
    const yeastLbl = Y.label;
    const pct2 = (g) => g / flour * 100;
    sections = [
      { k: 'pref', title: T('{x} ({p}% della farina)', { x: L.label, p: pct }), rows: [
        { k: 'flour', name: T('Farina'), g: pf, pct: 100 },
        { k: 'water', name: T('Acqua'), g: pw, pct: L.hyd },
        { k: 'yeast', name: yeastLbl, g: py, pct: yPref * Y.f, yeast: true },
      ], total: pf + pw + py, pctNote: T(leaven === 'biga' ? 'Percentuali sulla farina della biga.' : 'Percentuali sulla farina del poolish.') },
      { k: 'final', title: T('Impasto finale'), rows: [
        { k: 'pref', name: T('{x} (tutta)', { x: L.label }), g: pf + pw + py },
        { k: 'flour', name: T('Farina'), g: flour - pf, pct: pct2(flour - pf) },
        { k: 'water', name: T('Acqua'), g: water, pct: pct2(water) },
        { k: 'salt', name: T('Sale'), g: flour * o.salt / 100, pct: o.salt },
        ...(o.oil ? [{ k: 'oil', name: T('Olio extravergine'), g: flour * o.oil / 100, pct: o.oil }] : []),
        ...(yFin ? [{ k: 'yeast', name: yeastLbl, g: flour * yFin * Y.f / 100, pct: yFin * Y.f, yeast: true }] : []),
      ], total: dough },
    ];

    // Water temperatures.
    const r0 = roomAt(o.startMs), r1 = roomAt(o.startMs + (PREF_MIX_H + prefH) * 3.6e6), tF1 = o.tFlour ?? r1;
    const twPref = leaven === 'biga' ? 3 * 19 - tFlour - r0 - 2 : 3 * 21 - tFlour - r0 - 1;
    sections[0].rows.find(row => row.k === 'water').name = T('Acqua a {t} °C', { t: Math.round(clamp(twPref, 4, 30)) });
    // Italian rule (Molino Pagani, Simona Lauri): the usual 3× formula, with the temperature of what goes in
    // as the mass-weighted mean of the preferment (at tPref) and the flour added now.
    tw = waterTemp(tDough, r1, mixT([[pf + pw + py, tPref], [flour - pf, tF1]]), fric);
    if (water < 0.5) tw = clamp(twPref, 4, 30);   // 100% preferment: all the water goes into it, as its step says
    wRange = suggestedW(totalH, false);
    if (leaven === 'biga') wRange = [Math.max(300, wRange[0]), Math.max(350, wRange[1])];
    if (o.w && leaven === 'biga' && o.w < 290) warnings.push(T('La biga vuole farina forte (W 300 o più): con W {w} rischia di non reggere {h} ore. Usa una manitoba almeno per la biga.', { w: o.w, h: Math.round(prefH) }));

    // Timeline.
    const pp = { f: fmtG(pf), w: fmtG(pw), tw: clamp(twPref, 4, 30).toFixed(0), y: yeastLbl.toLowerCase(), yg: fmtG(py), h: fmtH(prefH), t: nT(tPref) };
    const prefText = leaven === 'biga'
      ? T('Farina {f}, acqua {w} a {tw} °C, {y} {yg} sciolto nell\'acqua. Mescola 2-3 minuti solo finché l\'acqua è assorbita: deve restare a grumi, non liscia. Coperta, {h} a {t} °C (cantina o stanza fresca).', pp)
      : T('Farina {f}, acqua {w} a {tw} °C, {y} {yg} sciolto nell\'acqua. Mescola con un cucchiaio finché è una pastella liscia. Coperto, {h} a {t} °C.', pp);
    tl.push({ t: at(0), k: leaven, ...wait(prefH, 'Controlla il prefermento'), title: L.label, text: prefText });
    let h = PREF_MIX_H + prefH;
    const ready = leaven === 'biga'
      ? T('La biga è pronta quando profuma leggermente di alcol e di frutta e dentro ha una trama a ragnatela.')
      : T('Il poolish è pronto quando è bombato e pieno di bolle e inizia appena a cedere al centro.');
    const fin = { tw: clamp(tw, 4, 35).toFixed(0), a: nT(tDough - 1), b: nT(tDough + 1) };
    tl.push({ t: at(h), k: 'mixFinal', title: T('Impasto finale'), text: [ready,
      // With (almost) all the flour or water already in the preferment, say only what is really added.
      water >= 0.5 ? T(leaven === 'biga' ? 'Spezzettala nella ciotola con l\'acqua (a {tw} °C) poco alla volta.' : 'Versalo nella ciotola con l\'acqua (a {tw} °C) poco alla volta.', fin)
        : T(leaven === 'biga' ? 'Spezzettala nella ciotola.' : 'Versalo nella ciotola.'),
      flour - pf >= 0.5 ? T(yFin ? 'Aggiungi la farina e il lievito, poi il sale.' : 'Aggiungi la farina, poi il sale.')
        : T(yFin ? 'Aggiungi il lievito, poi il sale.' : 'Aggiungi il sale.'),
      o.oil ? T('Alla fine l\'olio, a filo.') : '',
      T('Pronto quando è liscio e incordato. Temperatura finale {a}-{b} °C.', fin)].filter(Boolean).join(' ') });
    h += MIX_H;
    tl.push({ t: at(h), k: 'bulk', ...wait(bulk, 'Controlla la lievitazione'), title: T('Prima lievitazione (puntata)'), text: T('Coperto, {h}. Segnale: impasto più gonfio e rilassato, bolle sui lati.', { h: fmtH(bulk) }) });
    pushFolds(h, bulk, true);
    h += bulk;
    tl.push(shapeStep(at(h), false));
    h += roomShapeH;
    tl.push(proofStep(at(h), proof));
  } else {
    const avail = totalH - MIX_H - roomShapeH - AUTO_H;
    const madre = leaven === 'madre';
    fridge = !!o.fridge;
    const outH = o.outHours ?? P.outHours;
    let phases;
    if (fridge) {
      const fridgeH = totalH - MIX_H - COLD_SHAPE_H - AUTO_H - PRE_FRIDGE_H - outH;
      const minOut = (OUT_OF_FRIDGE_MIN[P.id] || 0) / 60;
      if (outH < minOut) return reject('out-of-fridge-duration', T('Servono almeno {h} fuori frigo per completare i passaggi di questo stile.', { h: fmtH(minOut) }));
      if (fridgeH < 4) return reject('fridge-duration', T('Il piano con frigo richiede almeno 4 ore effettive al freddo. Sposta l’infornata o scegli la lievitazione a temperatura ambiente.'));
      if (o.tFridge > 5 && inDough.some(a => a.id === 'latte' || a.id === 'uova')) {
        return reject('enriched-fridge-temperature', T('Per maturare in frigo con latte o uova, La Madia supporta temperature fino a 5 °C. Usa un frigo più freddo o scegli un altro piano.'));
      }
      phases = [room(PRE_FRIDGE_H), room(COLD_SHAPE_H), { hours: fridgeH, env: o.tFridge }, room(outH)];
      steps = { pre: PRE_FRIDGE_H, fridgeH, outH };
    }
    if (!fridge) {
      const minRiseH = Math.max(1.5, minProofH + Math.max(0.25, minBulkH));
      if (avail < minRiseH - 1e-9) {
        const min = Math.ceil((MIX_H + roomShapeH + AUTO_H + minRiseH) * 12) / 12;
        return { error: T('Servono almeno {h} per impastare, formare e lasciare lievitare questo stile.', { h: fmtH(min) }) };
      }
      // Shortest rise, two rules.
      // 1. Napoletana: the AVPN disciplinare fixes the hours (prefFinal, stretched in a cold kitchen).
      // 2. Every other style: the hours a sane yeast dose needs at this temperature. A direct pizza or
      //    focaccia dough stays within 2% fresh yeast (Italian practice: 2% is ready in 2-3 h at 24-26 °C;
      //    above it the dough tastes of yeast and does not mature), bread and enriched doughs within 3%.
      //    A shorter plan is refused instead of being "solved" with more yeast.
      const splitRise = (a) => { const pr = Math.min(a - minBulkH, Math.max(minProofH, a * (1 - P.split))); return [a - pr, pr]; };
      const yeastFor = (a) => {
        const [bu, pr] = splitRise(a);
        const t = equivalentHours(withRoomSchedule([room(bu), room(roomShapeH), room(pr)], at(AUTO_H + MIX_H)), tDough, 3.5, 1.5);
        return yeastFromTeq(t) * corr * roomK(P, t);
      };
      const cap = P.category === 'pizza' || P.category === 'focaccia' ? 2 : 3;
      let needRise = 0;
      if (P.id === 'napoletana' && P.prefFinal) needRise = (P.prefFinal[0] + P.prefFinal[1]) * Math.max(0.75, rate(24) / rate(o.tRoom));
      else if (!madre && yeastFor(avail) > cap) {
        let x = avail;
        while (x < 48 && yeastFor(x) > cap) x += 5 / 60;
        needRise = x;
      }
      if (avail < needRise - 1e-9) {
        const tot = Math.ceil((MIX_H + roomShapeH + AUTO_H + needRise) * 4) / 4;
        const q = 15 * 6e4, start = Math.floor((o.bakeMs - tot * 3.6e6) / q) * q;
        const fix = start > (o.nowMs || Date.now()) ? { startMs: start } : { bakeMs: Math.ceil((o.startMs + tot * 3.6e6) / q) * q };
        return Object.assign(reject('style-rise', T('Con la cucina a {t} °C questo stile ha bisogno di almeno {h} di lievitazione, cioè {tot} tra inizio e infornata. Con meno tempo servirebbe troppo lievito e l\'impasto non matura. Sposta l\'infornata, oppure fai lievitare in un posto più caldo (forno spento con la luce accesa, 26-28 °C) e scrivi quella temperatura.', { t: nT(o.tRoom), h: fmtH(needRise), tot: fmtH(tot) })), { timeFix: fix });
      }
      const proof = Math.min(avail - minBulkH, Math.max(minProofH, avail * (1 - P.split)));
      const bulk = avail - proof;
      phases = [room(bulk), room(roomShapeH), room(proof)];
      steps = { bulk, proof };
    }
    segs = [room(AUTO_H, { still: true }), room(MIX_H, { still: true })].concat(phases);
    teq = equivalentHours(withRoomSchedule(phases, at(AUTO_H + MIX_H)), tDough, 3.5, 1.5);
    let yFresh = yeastFromTeq(teq) * corr * (fridge ? (P.yeastK ? P.yeastK[1] : 1) : roomK(P, teq));
    const dough = o.pieces * o.pieceW;

    if (madre) {
      const M = Object.hasOwn(MADRE, o.madreType) ? MADRE[o.madreType] : MADRE.solido;
      let solid = yFresh * MADRE_PER_FRESH / (fridge ? 1 : ROOM_YEAST);
      const madrePct = o.madrePct || P.madrePct;
      if (madrePct) {
        // The style fixes the starter (Altamura DOP: 20% on the semola = P.madrePct on total flour, as solid
        // starter): the hours have to suit it, not the other way round. Only too many hours are flagged: the
        // disciplinare's own rests (90 + 30 + 15 min) are shorter than the generic model would ask.
        const ratio = solid / madrePct;
        if (ratio < 0.6) warnings.push(T('Il disciplinare fissa la dose di lievito madre: con così tante ore l\'impasto lieviterebbe troppo. Avvicina inizio e infornata, oppure usa il frigo.'));
        solid = madrePct;
      } else if (solid > 40) return reject('starter-dose', T('Per questo piano il modello richiede più del 40% di lievito madre. Allunga la lievitazione o cambia la temperatura.'));
      if (o.product === 'napoletana' && solid > 10) warnings.push(T('Per il disciplinare AVPN il lievito madre deve restare sotto il 10% della farina.'));
      if (!madrePct && solid < 8) { warnings.push(T('Meno dell\'8% di lievito madre: lievitazione molto lenta e sapore acido. Usa il frigo o accorcia i tempi.')); solid = Math.max(solid, 5); }
      const mPct = solid * M.f;                    // starter weight, % of total flour
      const mFlourPct = mPct / (1 + M.hyd / 100);   // flour inside the starter
      const mWaterPct = mPct - mFlourPct;
      raiseHyd(mWaterPct + addWater);
      const flour = dough / (1 + (o.hyd + o.salt + o.oil + adj) / 100);
      flourAll = flour;
      const mg = flour * mPct / 100;
      const water = Math.max(0, flour * (o.hyd - mWaterPct - addWater) / 100);
      const [r1, r2, r3] = M.ratio;
      // Refresh enough for the dough plus the reserve the user keeps in the jar (default 50 g).
      const keep = Math.max(0, Math.min(1000, Number.isFinite(o.madreKeep) ? o.madreKeep : 50));
      const base = Math.ceil((mg + keep) / (r1 + r2 + r3));
      const made = base * (r1 + r2 + r3);
      sections = [
        { k: 'refresh', title: T('Rinfresco ({h} ore prima)', { h: M.refreshH }), rows: [
          { k: 'madre', name: M.label.split(' (')[0], g: base * r1 },
          { k: 'flour', name: T('Farina'), g: base * r2 },
          { k: 'water', name: T('Acqua'), g: base * r3 },
        ], note: keep >= 5 ? T('Prendi {m} del tuo lievito madre (se ne hai di più, il resto non serve). Ne ottieni {t}: {g} vanno nell\'impasto, {k} tornano nel barattolo per la prossima volta.', { m: fmtG(base * r1), t: fmtG(made), g: fmtG(mg), k: fmtG(made - mg) })
          : T('Prendi {m} del tuo lievito madre: dopo il rinfresco va tutto nell\'impasto ({g}).', { m: fmtG(base * r1), g: fmtG(mg) }) },
        { k: 'main', title: T('Impasto'), rows: [
          { k: 'madre', name: M.label, g: mg, pct: mPct },
          { k: 'flour', name: T('Farina'), g: flour - flour * mFlourPct / 100, pct: 100 - mFlourPct },
          { k: 'water', name: T('Acqua'), g: water, pct: water / flour * 100 },
          { k: 'salt', name: T('Sale'), g: flour * o.salt / 100, pct: o.salt },
          ...(o.oil ? [{ k: 'oil', name: T('Olio extravergine'), g: flour * o.oil / 100, pct: o.oil }] : []),
        ], total: dough },
      ];
      prepend.push({ t: o.startMs - M.refreshH * 3.6e6, k: 'refresh', ...wait(M.refreshH, 'Controlla il lievito madre'), title: T('Rinfresca il lievito madre'), text: M.refresh });
      // Same rule; the starter comes from its refresh at 26-28 °C.
      tw = waterTemp(tDough, roomAt(o.startMs), mixT([[mg, 27], [flour - flour * mFlourPct / 100, tFlour]]), fric);
    } else {
      if (yFresh > 3) return reject('yeast-dose', T('Per questo piano il modello richiede più del 3% di lievito fresco equivalente. Allunga la lievitazione o cambia la temperatura.'));

      const yPct = yFresh * Y.f;
      raiseHyd(addWater);
      const flour = dough / (1 + (o.hyd + o.salt + o.oil + yPct + adj) / 100);
      flourAll = flour;
      const g = (pct) => flour * pct / 100;
      sections = [{ k: 'main', title: null, rows: [
        { k: 'flour', name: T('Farina'), g: flour, pct: 100 },
        { k: 'water', name: T('Acqua'), g: g(o.hyd - addWater), pct: o.hyd - addWater },
        { k: 'salt', name: T('Sale'), g: g(o.salt), pct: o.salt },
        ...(o.oil ? [{ k: 'oil', name: T('Olio extravergine'), g: g(o.oil), pct: o.oil }] : []),
        { k: 'yeast', name: Y.label, g: g(yPct), pct: yPct, yeast: true },
      ], total: dough }];
      tw = waterTemp(tDough, roomAt(o.startMs), tFlour, fric);
    }
    const avpnRoom = o.product === 'napoletana' && !fridge && totalH <= 24;   // AVPN: 12-24 h at room temperature, W 250-320
    if (!fridge && !avpnRoom && (totalH > 20 || (totalH > 14 && o.tRoom >= 22))) warnings.push(T('Tante ore a temperatura ambiente: l\'impasto rischia di inacidire e di cedere. Meglio attivare il frigo.'));
    if (!fridge && o.tRoom >= 28) warnings.push(T('Cucina molto calda: controlla l\'impasto prima dell\'orario previsto.'));   // the mixing step gives the water temperature
    wRange = avpnRoom && P.wMin ? P.wMin.slice() : suggestedW(totalH, fridge);

    const mp = { tw: clamp(tw, 4, 35).toFixed(0), a: nT(tDough - 1), b: nT(tDough + 1) };
    const oilT = o.oil ? ' ' + T('Alla fine l\'olio, a filo.') : '';
    const useStyleMix = P.mixText && !madre && !(dryDirect && (P.id === 'cassetta' || P.id === 'napoletana'));
    const mixText = useStyleMix ? styleMixText(mp)
      : madre
      ? T('Acqua a {tw} °C. Sciogli il lievito madre a pezzetti in parte dell\'acqua, aggiungi la farina e il resto dell\'acqua poco alla volta, poi il sale.', mp) + oilT + ' ' + T('Pronto quando è liscio e incordato. Temperatura finale {a}-{b} °C.', mp)
      : T(dryDirect ? 'Acqua a {tw} °C. Mescola lievito e farina, aggiungi l’acqua e impasta. Unisci il sale dopo qualche minuto.'
        : 'Acqua a {tw} °C. Sciogli il lievito nell\'acqua, aggiungi la farina e impasta; il sale dopo qualche minuto.', mp) + oilT + ' ' + T('Pronto quando è liscio e si stacca dalle pareti. Temperatura finale {a}-{b} °C.', mp);
    let h = 0;
    if (autolysis) {
      const sec = sections[sections.length - 1];
      const fl = sec.rows.find((x) => x.k === 'flour').g, wa = sec.rows.find((x) => x.k === 'water').g;
      const held = Math.min(Math.max(10, Math.round(wa * 0.1)), Math.floor(wa / 2));
      tl.push({ t: at(0), k: 'autolysis', title: T('Autolisi'), text: T('Acqua a {tw} °C.', mp) + ' ' + T('Mescola solo farina ({f}) e acqua ({w}, tieni da parte {h} g) finché non resta farina secca. Copri e lascia riposare 30 minuti: il glutine si forma da solo e l\'impasto diventa più estensibile.', { f: fmtG(fl), w: fmtG(wa - held), h: held }) });
      h = AUTO_H;
      tl.push({ t: at(h), k: 'mix', heldWater: held, title: T('Impasto'), text: T(madre ? 'Aggiungi il lievito madre a pezzetti con i {h} g d\'acqua tenuti da parte, impasta, poi il sale.' : dryDirect ? 'Distribuisci il lievito sull’impasto, incorpora i {h} g d’acqua tenuti da parte e poi unisci il sale.' : 'Aggiungi il lievito sciolto nei {h} g d\'acqua tenuti da parte, impasta, poi il sale.', { h: held }) + oilT + ' ' + T('Pronto quando è liscio e incordato. Temperatura finale {a}-{b} °C.', mp) });
    } else tl.push({ t: at(0), k: 'mix', own: !!useStyleMix, title: T('Impasto'), text: mixText });
    h += MIX_H;
    if (fridge) {
      tl.push({ t: at(h), k: 'rest', ...wait(steps.pre, 'Fine riposo'), title: T('Riposo a temperatura ambiente'), text: T('Coperto, {h}, prima di formare e mettere in frigo.', { h: fmtH(steps.pre) }) });
      pushFolds(h, steps.pre, false);
      h += steps.pre;
      tl.push(shapeStep(at(h), true));
      h += COLD_SHAPE_H;
      tl.push({ t: at(h), k: 'fridge', ...wait(steps.fridgeH, 'Togli dal frigo'), title: T('In frigo'), text: T('Ripiano basso, contenitore chiuso, {h} ore a {t} °C.', { h: Math.round(steps.fridgeH), t: nT(o.tFridge) }) });
      h += steps.fridgeH;
      const note = o.pieces === 1 && SINGLE_OUT_NOTE[P.id] ? T(SINGLE_OUT_NOTE[P.id]) : P.note;
      tl.push({ t: at(h), k: 'out', ...wait(steps.outH, 'Controlla la lievitazione'), title: T('Fuori dal frigo'), text: (note ? note + ' ' : '') + T('Lascia {h} a temperatura ambiente, coperto. Segnale: volume quasi raddoppiato, impasto morbido; premendo con un dito l\'impronta torna su lentamente.', { h: fmtH(steps.outH) }) });
    } else {
      tl.push({ t: at(h), k: 'bulk', ...wait(steps.bulk, 'Controlla la lievitazione'), title: T('Prima lievitazione (puntata)'), text: T('In un contenitore coperto, {h}. Segnale: volume aumentato del {v}%, bolle visibili ai lati.', { h: fmtH(steps.bulk), v: madre ? '30-50' : '50-80' }) });
      pushFolds(h, steps.bulk, false);
      h += steps.bulk;
      tl.push(shapeStep(at(h), false));
      h += roomShapeH;
      tl.push(proofStep(at(h), steps.proof));
    }
  }

  if (o.hyd > 130) return reject('hydration-composition', T('L’acqua presente negli ingredienti porta l’idratazione oltre il 130% supportato. Riduci gli ingredienti liquidi.'));

  // Styles whose rules allow only lievito madre (Pane di Altamura DOP): say so and offer the switch.
  let madreFix = null;
  if (P.madreOnly && leaven !== 'madre') {
    warnings.push(T('Il disciplinare del {p} vuole solo lievito madre: con il lievito di birra viene un buon pane di semola, ma non è quello DOP.', { p: P.label }));
    madreFix = { warning: warnings[warnings.length - 1] };
  }
  // AVPN: 12-24 h at room temperature, no fridge. Say what to change and offer the change (button in the app).
  let avpnFix = null;
  if (o.product === 'napoletana' && (leaven === 'biga' || leaven === 'poolish')) {
    warnings.push(T('Disciplinare AVPN: la napoletana «verace» si fa con impasto diretto (lievito di birra o lievito madre), senza biga né poolish. Con il prefermento la pizza riesce lo stesso, ma non è «verace».'));
  } else if (o.product === 'napoletana' && (totalH < 12 || totalH > 24 || fridge)) {
    const q = 15 * 60000;
    if (fridge) {
      warnings.push(T('Disciplinare AVPN: la napoletana «verace» lievita 12-24 ore a temperatura ambiente, senza frigo. Con il frigo la pizza riesce lo stesso, ma non è «verace»: per esserlo togli il frigo.'));
      avpnFix = { fridgeOff: true };
    } else {
      const hh = totalH < 12 ? 12 : 24;
      warnings.push(T('Disciplinare AVPN: la napoletana «verace» lievita 12-24 ore a temperatura ambiente. Ora sono {h}: la pizza riesce lo stesso, ma per essere «verace» servono tra 12 e 24 ore tra inizio e infornata.', { h: fmtH(totalH) }));
      const start = (totalH < 12 ? Math.floor : Math.ceil)((o.bakeMs - hh * 3.6e6) / q) * q;
      avpnFix = start > (o.nowMs || Date.now()) ? { startMs: start } : { bakeMs: Math.ceil((o.startMs + hh * 3.6e6) / q) * q };
    }
    avpnFix.warning = warnings[warnings.length - 1];
  }
  const wTime = wRange.slice();
  if (P.wMin) wRange = [Math.max(wRange[0], P.wMin[0]), Math.max(wRange[1], P.wMin[1])];
  // The water asks for strength too, whatever the hours: a 75% tray pizza needs a flour that holds 75%
  // (same table as the water ceiling, maxHydrationForW), so such a flour is never "too strong".
  if (!P.noYeast) {
    const targetHyd = Math.max(hydInfo?.asked || 0, o.hyd);
    const wHyd = wForHyd(targetHyd, o.flourType);
    if (wHyd != null) wRange = [Math.max(wRange[0], wHyd), Math.max(wRange[1], wHyd + 40)];
    else warnings.push(T('Idratazione al {h}% oltre i riferimenti di assorbimento usati da La Madia. Controlla la scheda della farina.', { h: Math.round(targetHyd) }));
    if (totalH > maxHoursForW(420, fridge)) warnings.push(T('Questa durata supera i riferimenti da cui La Madia stima la tenuta della farina.'));
    if (fridge && Math.abs(o.tFridge - 4) > 1) warnings.push(T('La tenuta della farina in frigo è stimata con riferimenti a circa 4 °C. La dose di lievito usa i {t} °C impostati.', { t: nT(o.tFridge) }));
  }
  if (o.w) {
    if (!P.noYeast && o.w < wTime[0] - 20) {
      const maxH = maxHoursForW(o.w + 20, fridge), fridgeMax = maxHoursForW(o.w + 20, true);
      warnings.push(T(leaven === 'biga' || leaven === 'poolish' ? 'La tua farina (W {w}) è debole per {h} ore: rischi un impasto che si affloscia. Con questa farina conviene stare entro circa {m} ore e usare il lievito di birra, oppure usare una farina W {a}-{b}.' : 'La tua farina (W {w}) è debole per {h} ore: rischi un impasto che si affloscia. Con questa farina conviene stare entro circa {m} ore, oppure usare una farina W {a}-{b}.', { w: o.w, h: Math.round(totalH), m: maxH, a: wRange[0], b: wRange[1] }));
      if (maxH < totalH && !(P.wMin && o.w < P.wMin[0] - 20) && leaven !== 'biga' && leaven !== 'poolish') {
        const q = 15 * 60000;
        const start = Math.ceil((o.bakeMs - maxH * 3.6e6) / q) * q;
        timeFix = start > (o.nowMs || Date.now())
          ? { hours: maxH, startMs: start }
          : { hours: maxH, bakeMs: Math.round((o.startMs + maxH * 3.6e6) / q) * q };
        timeFix.warning = warnings[warnings.length - 1]; // the warning the fix button belongs to
      }
      // The same flour holds much longer at 4 °C (mill tables): offer the fridge when it covers the hours.
      if (!fridge && leaven === 'diretto' && o.product !== 'napoletana' && fridgeMax >= totalH && totalH - MIX_H - COLD_SHAPE_H - AUTO_H - PRE_FRIDGE_H - (o.outHours ?? P.outHours) >= 4) {
        fridgeFix = { hours: fridgeMax };
        warnings[warnings.length - 1] += ' ' + T('In frigo a 4 °C la stessa farina regge fino a circa {f} ore: puoi usare il frigo.', { f: fridgeMax });
        fridgeFix.warning = warnings[warnings.length - 1];
        if (timeFix) timeFix.warning = fridgeFix.warning;
      }
      weakWarning = warnings[warnings.length - 1];
    } else if (P.wMin && o.w < P.wMin[0] - 20) {
      warnings.push(T('{x} vuole una farina forte (W {m} o più) anche con tempi brevi: con W {w} l\'impasto regge poca acqua e si strappa in stesura.', { x: P.label, m: P.wMin[0], w: o.w }));
    } else if (o.w > wRange[1] + 60 && totalH < 12) {   // only short times: with long or cold maturations a strong flour is what you want
      // Giorilli (ANTIM lesson): 25-30 min of autolysis makes a tenacious strong flour extensible.
      warnings.push(T('Farina molto forte (W {w}) per tempi così brevi: verrà gommosa e difficile da stendere. Va bene una W {a}-{b}.', { w: o.w, a: wRange[0], b: wRange[1] }) + (o.autolysis || leaven === 'biga' || leaven === 'poolish' ? '' : ' ' + T('Se usi questa, mezz\'ora di autolisi la rende più estensibile.')));
      if (!o.autolysis && leaven !== 'biga' && leaven !== 'poolish' && !P.noYeast) strongFix = { warning: warnings[warnings.length - 1] };
    }
    if (o.hyd > hydInfo.cap + 3) warnings.push(T('Acqua al {h}%: alta per una W {w}, questa farina regge circa il {c}%. Se la usi comunque, aggiungi l\'acqua in più a fine impasto, poca per volta.', { h: Math.round(o.hyd), w: o.w, c: hydInfo.cap }));
  }
  // Lauri, Pizza e Pasta Italiana, Casucci: ice cubes cool unevenly and can harm the mixer; chilled water
  // and flour kept in the fridge (its temperature measured and entered) do the job.
  const doughSection = sections.find(s => s.k === (leaven === 'biga' || leaven === 'poolish' ? 'final' : 'main'));
  const hasMixWater = doughSection?.rows.some(row => row.k === 'water' && row.g >= 0.5);
  if (hasMixWater) doughSection.rows.find(row => row.k === 'water').name = T('Acqua a {t} °C', { t: Math.round(clamp(tw, 4, 35)) });
  if (hasMixWater && tw < 4) waterNote = T('Con acqua a 4 °C potresti superare la temperatura prevista dell’impasto. Raffredda la farina, misurala e inserisci la sua temperatura per ricalcolare.');
  else if (hasMixWater && tw > 35) waterNote = T('Con acqua a 35 °C potresti restare sotto la temperatura prevista dell’impasto. Lascia acclimatare la farina in un posto più tiepido, misurala e inserisci la sua temperatura per ricalcolare.');
  if (waterNote && !P.noYeast) {
    // The water cannot go past 4-35 °C (above 35 °C it harms the yeast dissolved in it), so the dough ends
    // colder (cold kitchen) or warmer (hot kitchen) than the style's target: T dough = (water + flour + room
    // + friction) / 3. Plan again from that temperature, so yeast and times match what the dough really does.
    const reach = (tw > 35 ? Math.floor : Math.ceil)((tDough - (tw - clamp(tw, 4, 35)) / 3) * 10 - (tw > 35 ? 1e-9 : -1e-9)) / 10;   // rounded inwards, so the new water stays within 4-35 °C
    if (!input._waterCapped && reach >= 15 && reach <= 32) {
      const again = plan(Object.assign({}, input, { tDough: reach, _waterCapped: true }));
      if (!again.error) {
        again.warnings.unshift(tw > 35
          ? T('Cucina fredda: anche con l’acqua a 35 °C l’impasto arriva a circa {t} °C invece di {d} °C. Lievito e tempi sono già calcolati per questa temperatura.', { t: nT(reach), d: nT(tDough) })
          : T('Cucina calda: anche con l’acqua a 4 °C l’impasto arriva a circa {t} °C invece di {d} °C. Lievito e tempi sono già calcolati per questa temperatura; se puoi, tieni la farina in frigo e scrivi la sua temperatura.', { t: nT(reach), d: nT(tDough) }));
        return again;
      }
      return again;
    }
    return reject('water-temperature', T('Con questi dati, l’acqua calcolata per raggiungere la temperatura dell’impasto è fuori dall’intervallo 4–35 °C del modello.') + ' ' + waterNote);
  }
  if (P.id === 'panbrioche' && tDough > 26) warnings.push(T('Per la brioche, il riferimento dello stile è al massimo 26 °C a fine impasto.'));
  if (o.product === 'teglia' && leaven === 'diretto' && !fridge && totalH < 8) warnings.push(T('Teglia in giornata · Gli orari sono stimati. Inforna quando l’impasto è più gonfio e presenta bollicine. Se l’orario è fisso, tieni un margine per la lievitazione.'));

  const addTexts = []; let topText = '';
  if (adds.length) {
    const last = sections[sections.length - 1];
    const ins = last.rows.findIndex((x) => x.k === 'salt');
    const rows = [];
    for (const a of inDough) {
      const A = ADDS[a.id], gr = flourAll * a.pct / 100;
      rows.push({ k: 'add', name: A.name, g: gr, pct: a.pct, add: true });
      addTexts.push({ id: a.id, when: A.when, txt: `${A.name.toLowerCase()} ${fmtG(gr)}` });
      if (A.soak) rows.push({ k: 'soak', name: T('Acqua per l\'ammollo ({x})', { x: A.name.toLowerCase() }), g: gr * A.soak, add: true });
    }
    last.rows.splice(ins < 0 ? last.rows.length : ins + 1, 0, ...rows);
    if (addWater > 0) last.note = [last.note, T('L\'acqua in tabella è quella da aggiungere: contando anche l\'acqua degli altri ingredienti (latte, uova, miele, malto liquido, patate) l\'idratazione è il {h}%.', { h: Math.round(o.hyd) })].filter(Boolean).join(' ');
    if (onTop.length) {
      const per = (a) => Math.max(1, (ADDS[a.id].cat === 'seme' ? 1.5 : ADDS[a.id].top || 0.3) * o.pieceW / 100);
      sections.push({ k: 'top', title: T('In superficie'), rows: onTop.map((a) => ({ k: 'add', name: ADDS[a.id].name, g: per(a) * o.pieces, add: true })),
        note: T('Circa {list} per {one}.', { list: onTop.map((a) => T('{g} di {x}', { g: fmtG(per(a)), x: ADDS[a.id].name.toLowerCase() })).join(', '), one: P.one }) });
      const seeds = onTop.filter((a) => ADDS[a.id].cat === 'seme'), arom = onTop.filter((a) => ADDS[a.id].cat !== 'seme');
      topText = (seeds.length ? T('Prima di infornare spennella la superficie con acqua e passala nei semi ({x}).', { x: seeds.map((a) => ADDS[a.id].name.toLowerCase()).join(', ') }) + ' ' : '')
        + (arom.length ? T('In superficie: {x}, con un filo d\'olio.', { x: arom.map((a) => ADDS[a.id].name.toLowerCase()).join(', ') }) + ' ' : '');
    }
    if (inDough.some((a) => ADDS[a.id].salty)) warnings.push(T('Olive e formaggio sono già salati: puoi togliere un po\' di sale (circa 0,3-0,5%).'));
    for (const a of inDough) { const A = ADDS[a.id]; if (A.max && a.pct > A.max) warnings.push(T('{x}: {p}% è tanto, di solito non si va oltre il {m}%.', { x: A.name, p: a.pct, m: A.max }) + (A.note ? ' (' + A.note + ')' : '')); }
    const soaks = inDough.filter((a) => ADDS[a.id].soak);
    if (soaks.length) prepend.push({ t: o.startMs - 3.6e6, k: 'soak', ...wait(1 + AUTO_H, 'Fine ammollo'), title: T('Ammollo dei semi'), text: T('Metti in ammollo {x} nell\'acqua indicata nelle dosi: assorbono acqua e così non la rubano all\'impasto.', { x: soaks.map((a) => ADDS[a.id].name.toLowerCase()).join(' + ') }) });
  }
  // Where each addition goes. A style's own mixing text already names the style's own additions: there
  // only the ones the user added are listed (biga, poolish, madre and autolysis use the generic text).
  const addLine = (list) => {
    const by = (w) => list.filter((x) => x.when === w).map((x) => x.txt).join(', ');
    return [by('farina') ? T('Con la farina: {x}.', { x: by('farina') }) : '', by('acqua') ? T('Sciolti nell\'acqua: {x}.', { x: by('acqua') }) : '', by('fine') ? T('A impasto incordato, in ultimo: {x}.', { x: by('fine') }) : ''].filter(Boolean).join(' ');
  };
  const styleAdds = new Set((P.adds || []).map((a) => a.id));
  for (const st of tl) if (st.k === 'mix' || st.k === 'mixFinal') {
    const line = addLine(st.own ? addTexts.filter((x) => !styleAdds.has(x.id)) : addTexts);
    if (line) st.text += ' ' + line;
  }

  // Filling (focaccia di Recco: the cheese), in proportion to the dough of each piece.
  if (P.filling && P.filling.length) {
    const per = o.pieceW, n = o.pieces;
    sections.push({ k: 'filling', extra: true, title: T('Ripieno'), rows: P.filling.map(([name, pct]) => ({ k: 'add', name, g: per * pct / 100 * n, add: true })),
      note: [T('Per {one}: {list}.', { one: P.one, list: P.filling.map(([name, pct]) => fmtG(per * pct / 100) + ' ' + name.toLowerCase()).join(', ') }), P.fillingNote].filter(Boolean).join(' ') });
  }
  // Salamoia (focaccia genovese): water, oil and salt in proportion to the dough of each tray.
  if (P.brine) {
    const per = o.pieceW, B = P.brine, n = o.pieces;
    sections.push({ k: 'brine', extra: true, title: T('Salamoia'), rows: [
      { k: 'add', name: T('Acqua'), g: per * B.water / 100 * n, add: true },
      { k: 'add', name: T('Olio extravergine'), g: per * B.oil / 100 * n, add: true },
      { k: 'add', name: T('Sale fino'), g: per * B.salt / 100 * n, add: true },
    ], note: T('Per {one}: {w} d\'acqua, {o} d\'olio e {s} di sale, sbattuti insieme. A temperatura ambiente: fredda rallenta la lievitazione.', { one: P.one, w: fmtG(per * B.water / 100), o: fmtG(per * B.oil / 100), s: fmtG(per * B.salt / 100) }) });
  }
  for (const sec of sections) {
    const n = sec.rows.length;
    sec.rows = sec.rows.filter((x) => !(x.k === 'water' && x.g < 0.5 && !sec.extra));
    // Append, so the note about the water in milk, eggs… (or the refresh note) is kept.
    if (sec.rows.length < n) sec.note = [sec.note, T('Niente acqua da aggiungere: bastano i liquidi degli altri ingredienti.')].filter(Boolean).join(' ');
  }
  const flourMix = P.flourMix && Array.isArray(o.flourMix) && o.flourMix.length === P.flourMix.length ? P.flourMix.map(([n], i) => [n, o.flourMix[i]]) : P.flourMix;
  if (flourMix && flourMix.reduce((a, [, p]) => a + p, 0) >= 100) {
    // All the flour is the style's own (semola for Altamura and friselle): the preferment, the starter
    // refresh and the final dough all use it, so every flour row takes its name.
    const name = flourMix[0][0];
    for (const sec of sections) if (!sec.extra && sec.k !== 'top') for (const r of sec.rows) if (r.k === 'flour' && !r.sub) r.name = name;
    const last = sections.filter((x) => x.k !== 'top' && !x.extra).pop();
    last.note = [last.note, P.flourNote].filter(Boolean).join(' ');
  } else if (flourMix) {
    const last = sections.filter((x) => x.k !== 'top' && !x.extra).pop();
    const i = last.rows.findIndex((x) => x.k === 'flour');
    const avail = last.rows[i].g, mixPct = flourMix.reduce((a, [, p]) => a + p, 0);
    // The other flours (rice and soy, semola…) go in the final dough: with a very large preferment there is not enough of it left.
    const k = Math.min(1, avail / (flourAll * mixPct / 100));
    if (k < 1) warnings.push(T('Con il {p}% di {x} non resta abbastanza farina nell\'impasto finale per {f}: abbassa la quota (massimo {m}%).', { p: prefShare, x: LEAVEN[leaven].label.toLowerCase(), f: flourMix.map(([n]) => n.toLowerCase()).join(', '), m: 100 - mixPct }));
    const extra = flourMix.map(([name, pct]) => ({ k: 'flour', sub: true, name, g: flourAll * pct * k / 100, pct: pct * k }));
    const wheat = Math.max(0, avail - extra.reduce((a, x) => a + x.g, 0));
    last.rows.splice(i, 1, ...(wheat > 0.5 ? [{ k: 'flour', name: T('Farina di frumento'), g: wheat, pct: wheat / flourAll * 100 }] : []), ...extra.map((x) => (wheat > 0.5 ? x : { ...x, sub: false })));
    last.note = [last.note, P.flourNote].filter(Boolean).join(' ');
  }
  if (o.flours && o.flours.length > 1) {
    const tot = o.flours.reduce((a, f) => a + f.pct, 0);
    for (const sec of sections) {
      if (sec.k === 'refresh') continue;
      const i = sec.rows.findIndex((x) => x.k === 'flour' && !x.sub);
      if (i < 0) continue;
      const r = sec.rows[i];
      sec.rows.splice(i, 1, ...o.flours.map((f) => ({ k: 'flour', name: f.name, g: r.g * f.pct / tot, pct: r.pct != null ? r.pct * f.pct / tot : undefined })));
    }
  }
  // Flag the actual quantities on the scale, including small batches and preferments.
  if (sections.some(sec => sec.rows.some(row => row.k === 'yeast' && row.g > 0 && row.g < 0.1))) {
    warnings.push(T('Una dose di lievito è sotto 0,10 g. Serve una bilancia di precisione, oppure aumenta la quantità d’impasto o accorcia il riposo e ricalcola.'));
  }
  // Final dough with all the flour already in the preferment: no "Farina 0 g" row.
  for (const sec of sections) if (sec.k === 'final') sec.rows = sec.rows.filter((x) => !(x.k === 'flour' && x.g < 0.5));
  if (P.fridgeHint && !fridge && leaven !== 'biga' && leaven !== 'poolish') warnings.push(P.fridgeHint + ' ' + T('Attiva il frigo e sposta l\'infornata di due o tre giorni.'));
  function shapeStep(t, cold) { return { t, k: 'shape', ...shapeInstructions(P, cold, o.pieces) }; }
  function proofStep(t, hours) {
    const covered = P.id === 'barese' && leaven === 'madre' ? '' : T('Tieni l’impasto coperto.') + ' ';
    const note = P.proofNote ? P.proofNote + ' ' : '';
    return { t, k: 'proof', ...wait(hours, 'Controlla la lievitazione'), title: T('Seconda lievitazione (appretto)'),
      text: note + covered + T('Controlla la lievitazione dopo {h} nel tuo piano. Cerca un aumento di volume e una consistenza più ariosa.', { h: fmtH(hours) }) };
  }
  // A variant may bake for a different time (pan brioche: Italian loaf or Nanterre): the app passes it as o.bakeMin.
  let bakeText = P.bake, bakeMin = o.bakeMin || P.bakeMin || 10;
  const onStove = P.id === 'piadina' || P.id === 'riminese';
  const proBake = !onStove && OV.pro && !!P.bakePro;
  const nanterre = P.id === 'panbrioche' && o.variant === 'nanterre';
  if (proBake) { bakeText = P.bakePro; bakeMin = P.bakeProMin || 2; }
  else if (!onStove && OV.pro) warnings.push(T('Per la cottura di questo stile usa le istruzioni per il forno di casa.'));
  if (!onStove && o.oven === 'ventilato' && P.id !== 'panbrioche') bakeText += ' ' + T('Forno ventilato: abbassa di {d} le temperature indicate.', { d: '15-20 °C\u2060' });
  if (P.id === 'panbrioche' && o.oven === 'ventilato' && !nanterre) bakeText += ' ' + T('Per la brioche italiana in ventilato, riduci di 15–20 °C\u2060 le temperature di quella variante.');
  const preMin = proBake ? OV.preheat : P.preheat;
  const pre = o.bakeMs - preMin * 60000;
  if (pre > t0) tl.push({
    t: pre, k: 'preheat', ...wait(preMin / 60, onStove ? 'Controlla la piastra' : 'Controlla la temperatura del forno'),
    title: onStove ? T('Scalda la piastra') : P.preheatTitle || T('Accendi il forno'),
    text: onStove ? T('Scalda il testo o una padella adatta prima di cuocere le piade.')
      : P.preheatText ? P.preheatText.replace('{m}', preMin)
      : proBake && o.oven === 'legna' ? T('Accendi il fuoco circa 2 ore prima: la platea deve arrivare in temperatura e la volta diventare bianca.')
      : T(proBake ? '{m} minuti prima di infornare.' : '{m} minuti prima di infornare, con la pietra o l\'acciaio già dentro se li usi.', { m: preMin }),
    ...(onStove ? { stovetop: true } : {}),
  });
  tl.push({ t: o.bakeMs, k: 'bake', title: P.bakeTitle || T('Infornata'), text: topText + bakeText });
  for (const a of P.before || []) tl.push({ t: o.bakeMs - a.min * 60000, k: a.k, title: a.title, text: a.text,
    ...(o.product === 'taralli' && a.k === 'boil' ? wait(2, 'Controlla l’asciugatura dopo la bollitura') : {}) });   // taralli: boil, dry
  for (const a of P.after || []) tl.push({ t: o.bakeMs + a.min * 60000, k: a.k, title: a.title, text: a.text });   // friselle: cut and second bake
  // Rise curve: cumulative fermentation (0..1) sampled every 10 minutes, with cold stretches marked.
  const curve = [];
  { let T = segs[0]?.tag ? segs[0].env : tDough, acc = 0, t = 0; const dt = 1 / 6;
    segs = withRoomSchedule(segs);
    curve.push({ t: t0, v: 0, cold: false, env: segs[0] ? segs[0].env : o.tRoom, td: Math.round(T * 10) / 10, tag: segs[0] && segs[0].tag || '' });
    let inFinalDough = false;
    for (const sg of segs) {
      if (!inFinalDough && !sg.still && !sg.tag) { T = tDough; inFinalDough = true; }
      let left = sg.hours;
      while (left > 1e-9) {
        const h = Math.min(dt, left);
        const tau = sg.env < T ? (sg.room ? ROOM_TAU : 3.5) : 1.5;
        T = sg.env + (T - sg.env) * Math.exp(-h / tau);
        if (!sg.still) acc += rate(T) * h;
        t += h; left -= h;
        curve.push({ t: t0 + t * 3.6e6, v: acc, cold: sg.env < 10, env: sg.env, td: Math.round(T * 10) / 10, tag: sg.tag || (sg.still ? 'rest' : '') });
      }
    }
    const max = acc || 1;
    for (const pt of curve) pt.v /= max;
  }
  if (yeastType === 'secco') {
    const prep = T('Attiva il lievito secco come dice la bustina. Di solito: scioglilo in una parte dell’acqua prevista, tiepida (35-38 °C), con un pizzico di zucchero (1-2 g), e aspetta 10 minuti. Deve fare schiuma: se non la fa, il lievito è esaurito e l’impasto non lieviterà, quindi non usarlo.');
    const ingredients = { mix: 'main', mixFinal: 'final', biga: 'pref', poolish: 'pref' };
    for (const step of tl) {
      const section = sections.find(s => s.k === ingredients[step.k]);
      if (section?.rows.some(row => row.k === 'yeast' && row.g > 0) &&
          section.rows.some(row => row.k === 'water' && row.g > 0)) {
        step.text = prep + ' ' + step.text;
      }
    }
  }
  const ctx = { product: o.product, pieces: o.pieces, tDough, fridge, variant: o.variant, leaven, pro: proBake, bakeMin };
  // Times people read and set alarms on: the steps between the start and the bake fall on 5 minutes
  // (06:50, not 06:51). Rounding keeps the order, never goes before the start nor past the bake.
  const FIVE = 5 * 60000;
  const tidy = (t) => (t > t0 && t < o.bakeMs ? Math.min(o.bakeMs, Math.max(t0, Math.round(t / FIVE) * FIVE)) : t);
  const timeline = prepend.concat(tl).sort((a, b) => a.t - b.t).map((st) => {
    st.t = tidy(st.t);
    decorate(st, ctx);
    delete st.own;
    return st;
  });

  if (hydInfo) { hydInfo.used = o.hyd; if (o.hyd > hydInfo.cap + 1e-9) hydInfo.lowered = false; }   // liquids raised it again
  return { sections, timeline, warnings, waterTemp: tw, waterNote, wRange, teq, fridge, fridgeH: fridge ? steps.fridgeH : 0, totalH, product: P, leaven, hydInfo, hyd: o.hyd, timeFix, fridgeFix, strongFix, weakWarning, avpnFix, madreFix, tDough, w: o.w, curve };
}

function fmtG(g) {
  if (g === 0) return '0 g';
  if (g > 0 && g < 0.1) return g.toFixed(2).replace('.', DEC()) + ' g';
  if (g < 10) return g.toFixed(1).replace('.', DEC()) + ' g';
  return Math.round(g) + ' g';
}

function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
function fmtH(h) {
  const m = Math.round(h * 60 / 5) * 5;
  const hh = Math.floor(m / 60), mm = m % 60;
  if (!hh) return `${mm} min`;
  return mm ? `${hh} h ${mm} min` : T(hh === 1 ? '1 ora' : '{n} ore', { n: hh });
}

export const MODEL = { REF_T, ROOM_TAU, ROOM_YEAST, AUTOLYSIS_H, FRICTION, MADRE_PER_FRESH, POOLISH_PTS, BIGA_TEQ, PREF_NO_FINAL_YEAST };
export { setStyles, checkStyle, buildProduct, CATEGORIES, LIMITS, plan, refreshSinglePortion, ADDS, OVENS, LEAVEN, MADRE, FRICTION, fmtG, poolishYeast, bigaYeast, rate, yeastFromTeq, equivalentHours, PRODUCTS, YEAST, normalizeYeastType, suggestedW, wFromProtein, maxHydrationForW, hydCap, maxHoursForW, waterTemp, fmtH, absorption, styleW, flourFit, blendFor };
