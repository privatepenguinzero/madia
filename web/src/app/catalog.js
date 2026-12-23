// The style catalogue as the screens use it: categories, pictograms, short names, descriptions.
import * as E from '../engine.js';
import { T } from '../i18n.js';
import { ICONS } from '../icons.js';

export const icon = (p) => `<svg class="pic" viewBox="0 0 32 32" aria-hidden="true">${ICONS[(E.PRODUCTS[p] || {}).icon] || ICONS[p] || ICONS.generic}</svg>`;
// Short name, one-line description and category of each style come from the style set (database).
export const SHORT = new Proxy({}, { get: (o, p) => (E.PRODUCTS[p] || {}).short || p });
// Categories: a row of tabs above the strip; the strip shows only the styles of the open one.
export let PCATS = [];
export const setCats = () => { PCATS = E.CATEGORIES.map((c) => [c.id, c.name, c.styles, c.icon]); };
// Category symbol: the one named in data/style_categories.json, else the pictogram named like the category, else its first style's.
export const catIcon = (c) => {
  const [id, , list, name] = PCATS.find((x) => x[0] === c) || [];
  const body = ICONS[name] || ICONS[id] || ICONS[((list && E.PRODUCTS[list[0]]) || {}).icon] || ICONS.generic;
  return `<svg class="cpic" viewBox="0 0 32 32" aria-hidden="true">${body}</svg>`;
};
export const catOf = (p) => ((E.PRODUCTS[p] && E.PRODUCTS[p].category) || (PCATS[0] || [])[0]);
export const DESC = new Proxy({}, { get: (o, p) => (E.PRODUCTS[p] || {}).desc || '' });
export const LEAVEN_INFO = {
  diretto: [T('Lievito di birra'), T('Il più semplice: tutto in un impasto, fresco o secco.')],
  biga: [T('Biga'), T('Prefermento asciutto preparato il giorno prima: più sapore, profumo e struttura.')],
  poolish: [T('Poolish'), T('Prefermento liquido: impasto più estensibile, crosta sottile e croccante.')],
  madre: [T('Lievito madre'), T('Il tuo lievito naturale, solido o licoli: più aroma e conservazione.')],
};

// ---------- tray ----------
export function trayWeight(p) {
  const area = p.trayShape === 'tonda' ? Math.PI * (p.trayD / 2) ** 2 : p.trayL * p.trayW;
  return Math.round(area * p.thick / 10) * 10;
}
