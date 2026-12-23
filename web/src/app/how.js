// "Come calcola" sheet: written from the engine's own constants, so the explanation cannot drift
// from what the calculator does (it had: dry yeast 0.45, autolysis 45 min, spiral +11 °C).
import * as E from '../engine.js';
import { I18N, T } from '../i18n.js';
import { $ } from '../format.js';

const n = (x, d = 1) => String(Math.round(x * 10 ** d) / 10 ** d).replace('.', I18N.dec);
const band = (h, fridge) => E.suggestedW(h, fridge).join('-');

export function paragraphs() {
  const M = E.MODEL;
  const p = (title, ...texts) => ({ title: T(title), text: texts.join(' ') });
  const dry = E.YEAST.secco.f;
  const room = [[6, T('fino a 6 h')], [8, '8 h'], [12, '12 h'], [18, '18 h'], [24, '24 h']];
  const cold = [[8, T('fino a 8 h')], [12, '12 h'], [24, '24 h'], [48, '48 h']];
  const list = (rows, fridge) => rows.map(([h, label]) => `${label} W ${band(h, fridge)}`).join(', ');
  return [
    p('Lievito.', T('Il tempo viene convertito in "ore equivalenti a 25 °C": l\'attività del lievito raddoppia ogni 10 °C sopra i 15 °C e cala più in fretta sotto. In frigo conta anche il tempo che l\'impasto impiega a raffreddarsi. Poi: lievito fresco % = 2 × (ore ÷ 2,5)')
      + `<sup>−1${I18N.dec}4</sup>` + T('. A 25 °C: 2% → 2 ore e mezza, 1% → 4 ore e mezza, 0,3% → 10 ore.'),
      T('Per le lievitazioni fuori frigo la dose sale del {k}%: tarata su impasti veri (500 g di farina in teglia a 21 °C in 4 ore e mezza vogliono circa 8 g di fresco).', { k: Math.round((M.ROOM_YEAST - 1) * 100) })),
    p('Biga.', T('{h}% di acqua e 1% di lievito sulla sua farina per 16-18 ore a 18-20 °C; con più tempo o più caldo il lievito cala in proporzione. Con biga o poolish, nell\'impasto finale si aggiunge lievito solo se il prefermento è meno del {p}% della farina.', { h: E.LEAVEN.biga.hyd, p: M.PREF_NO_FINAL_YEAST })),
    p('Poolish.', T('Acqua uguale alla farina. Lievito sulla farina del poolish, dalle tabelle italiane a circa 20 °C: {a}% per 1-2 ore, {b}% per 7-8 ore, {c}% per 10-12 ore, {d}% per 15-18 ore.', { a: n(M.POOLISH_PTS[0][1]), b: n(M.POOLISH_PTS[1][1]), c: n(M.POOLISH_PTS[2][1]), d: n(M.POOLISH_PTS[3][1]) })),
    p('Lievito madre.', T('Circa {k} volte la dose di fresco, in madre solida (20% di madre ≈ 0,47% di fresco ≈ 7 ore a 25 °C). Il licoli pesa un terzo in più a parità di farina contenuta. Farina e acqua di lievito madre e prefermenti sono contate nel totale.', { k: M.MADRE_PER_FRESH })),
    p('Secco.', Math.abs(dry - 1 / 3) < 1e-9 && Math.abs(E.YEAST.istantaneo.f - 1 / 3) < 1e-9
      ? T('Attivo e istantaneo: un terzo del fresco (come le bustine: 7 g di secco al posto di un cubetto da 25 g).')
      : T('Attivo = {a} del fresco, istantaneo = {b}.', { a: n(dry, 2), b: n(E.YEAST.istantaneo.f, 2) })),
    p('Acqua.', T('Temperatura = 3 × temperatura voluta dell\'impasto − farina − cucina − riscaldamento dell\'impastatrice (mano {a} °C, planetaria {b}, spirale {c}). Con un prefermento o il lievito madre, al posto della farina conta la temperatura media di farina e prefermento, pesata sui grammi.', { a: M.FRICTION.mano, b: M.FRICTION.planetaria, c: M.FRICTION.spirale })),
    p('Mix di farine.', T('W medio pesato sulle percentuali; anche l\'acqua che il mix regge è la media delle due farine.')),
    p('Autolisi.', T('Farina e acqua (meno un 10% tenuto da parte) riposano {m} minuti prima di aggiungere lievito e sale; il lievito si calcola sul tempo che resta.', { m: Math.round(M.AUTOLYSIS_H * 60) })),
    p('Diario.', T('Prove e ricette restano su questo telefono: per non perderle salva ogni tanto un backup dal menu. Se a fine prova indichi che la lievitazione era indietro o troppo avanti, l\'app propone di cambiare la correzione personale del 10%.')),
    p('Banca dati farine.', T('W, P/L e proteine come pubblicati dai molini nelle schede tecniche (Caputo, Vigevano, Pasini, Grassi, Grandi Molini Italiani, Dallagiovanna, Rossetto, Bassini, Petra, Spadoni), controllati il 28/11/2026. Dove il molino non pubblica il W (Le 5 Stagioni, alcune Petra) il valore viene da archivi di altre app come PizzaPlan o Pandough, cercato farina per farina e usato solo se coerente con un secondo dato (la forza misurata all\'estensografo nel catalogo ufficiale, o le proteine): è segnato "indicativo" con il link alla fonte. Quando il molino pubblica solo le proteine, il W è stimato da quelle (segnato "W stimato"): sulle farine con W noto la stima sbaglia in media di ±25 per le 00 e 0, ±30 per le tipo 1 e 2, ma per circa una farina su sei l\'errore supera i 50 punti; per le integrali esce troppo alta e viene abbassata di 50. Le farine cambiano di raccolto in raccolto: in caso di dubbio vale il sacco.')),
    p('Farina.', T('Più lunga la lievitazione, più forte la farina, dalle tabelle dei molini. A temperatura ambiente: {room}. Con il frigo: {cold}. Ogni stile ha il suo minimo.', { room: list(room, false), cold: list(cold, true) })),
  ];
}

export function init() {
  const box = $('howBody');
  if (box) box.innerHTML = paragraphs().map((x) => `<p><b>${x.title}</b> ${x.text}</p>`).join('');
}
