// The calculator state (localStorage impasti.v1): defaults per style, loading older saved states, saving.
import * as E from '../engine.js';
import { T } from '../i18n.js';
import { fill, update } from './view.js';

export const KEY = 'impasti.v1';

// Own flours, favourites and the yeast correction also come from backup files and from older
// saved states: keep only well-formed values, so nothing stored can carry markup into the page.
export const FLOUR_ID = /^[\w.:-]{1,64}$/;
const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : undefined);
export function cleanFlour(f) {
  if (!f || typeof f !== 'object' || typeof f.id !== 'string' || !FLOUR_ID.test(f.id) || !Array.isArray(f.w)) return null;
  const w = [Number(f.w[0]), Number(f.w[1] ?? f.w[0])];
  if (!w.every((x) => Number.isFinite(x) && x >= 0 && x <= 1000)) return null;
  const o = { id: f.id, m: str(f.m, 120) || '', n: str(f.n, 120) || '', w, mine: true, official: f.official !== false };
  for (const k of ['t', 'u', 'src', 'pl']) if (typeof f[k] === 'string') o[k] = f[k].slice(0, 300);
  if (Number.isFinite(f.p)) o.p = f.p;
  if (Array.isArray(f.pr) && f.pr.length === 2 && f.pr.every(Number.isFinite)) o.pr = [f.pr[0], f.pr[1]];
  if (f.est) o.est = true;
  return o;
}
export const cleanFlours = (L) => (Array.isArray(L) ? L.map(cleanFlour).filter(Boolean).slice(0, 500) : []);
export const cleanFavs = (L) => (Array.isArray(L) ? L.filter((x) => typeof x === 'string' && FLOUR_ID.test(x)).slice(0, 500) : []);
export const cleanCorrection = (c) => { const n = Number(c); return Number.isFinite(n) ? Math.max(-50, Math.min(50, Math.round(n))) : 0; };

// ---------- state ----------
export function defaultTimes() {
  const now = new Date();
  // Round up to the next quarter hour; a started minute counts, so the start is never in the past.
  now.setMinutes(Math.ceil((now.getMinutes() + (now.getSeconds() || now.getMilliseconds() ? 1 : 0)) / 15) * 15, 0, 0);
  const bake = new Date(now);
  bake.setHours(19, 30, 0, 0);
  if (bake - now < 8 * 3.6e6) bake.setDate(bake.getDate() + 1);
  return { start: now.getTime(), bake: bake.getTime() };
}
export function productDefaults(p) {
  const P = E.PRODUCTS[p];
  const d = { hyd: P.hyd, salt: P.salt, oil: P.oil, pieces: P.pieces, pieceW: P.pieceW, outHours: P.outHours };
  if (P.tray) Object.assign(d, { trayShape: P.tray.round ? 'tonda' : 'rett', trayL: 40, trayW: 30, trayD: P.tray.round || 32, thick: P.tray.def });
  d.adds = (P.adds || []).map((a) => ({ id: a.id, pct: a.pct, where: 'in' }));
  if (P.variants) applyVariant(d, P.variants[0]);   // variants (piadina: lard or oil): the first is the default
  return d;
}
export function applyVariant(q, v) {
  const set = structuredClone(v.set || {});
  if (set.adds) set.adds = set.adds.map((a) => ({ id: a.id, pct: a.pct, where: 'in' }));
  Object.assign(q, set, { variant: v.key });
}
// When a style changes in data/styles.json, its new defaults reach the user unless they changed that value
// themselves: ppBase keeps the defaults each saved value started from.
export function syncDefaults(s) {
  if (!s.ppBase || typeof s.ppBase !== 'object') s.ppBase = {};
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  for (const p of Object.keys(E.PRODUCTS)) {
    const def = productDefaults(p), base = s.ppBase[p], q = s.perProduct[p];
    if (base && q) for (const k of Object.keys(def)) if (same(q[k], base[k]) && !same(def[k], base[k])) q[k] = def[k];
    s.ppBase[p] = def;
  }
}
export function load() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch {}
  const t = defaultTimes();
  // First visit (or after "Azzera tutte le scelte"): no style chosen yet, so no recipe and no messages
  // until the user picks one. state.product still names a valid style so the rest of the code never breaks.
  const fresh = !(s && typeof s === 'object');
  s = Object.assign({ blank: fresh,
    product: 'pizza', leaven: 'diretto', madreType: 'solido', madreKeep: 50, tRoom: 21, tFridge: 4, fridge: false,
    yeastType: 'fresco', method: 'mano', w: '', protein: '', tFlour: '', correction: 0,
    perProduct: {}, catLast: {}, start: t.start, bake: t.bake, tab: 'dosi', flourId: null, myFlours: [], flourId2: null, flourPct2: 30, favFlours: [], oven: 'casa', autolysis: false, tDough: '', seen: {}, seenProduct: '',
  }, s && typeof s === 'object' ? s : {});
  // State saved by older versions may lack fields or name things that no longer exist.
  if (!Object.hasOwn(E.PRODUCTS, s.product)) s.product = E.PRODUCTS.pizza ? 'pizza' : Object.keys(E.PRODUCTS)[0];
  if (!Object.hasOwn(E.LEAVEN, s.leaven)) s.leaven = 'diretto';
  if (!Object.hasOwn(E.MADRE, s.madreType)) s.madreType = 'solido';
  if (!Object.hasOwn(E.FRICTION, s.method)) s.method = 'mano';
  if (!Object.hasOwn(E.OVENS, s.oven)) s.oven = 'casa';
  if (!(Number.isFinite(s.flourPct2) && s.flourPct2 >= 0 && s.flourPct2 <= 100)) s.flourPct2 = 30;
  for (const k of ['flourId', 'flourId2']) if (s[k] != null && !(typeof s[k] === 'string' && FLOUR_ID.test(s[k]))) s[k] = null;
  s.correction = cleanCorrection(s.correction);
  for (const k of ['perProduct', 'prefPct', 'tPref', 'catLast', 'seen']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
  s.myFlours = cleanFlours(s.myFlours);
  s.favFlours = cleanFavs(s.favFlours);
  s.prefPct = Object.assign({ biga: 50, poolish: 30 }, s.prefPct);
  s.tPref = Object.assign({ biga: 18, poolish: 21 }, s.tPref);
  if (!(s.start > 0) || !(s.bake > 0) || s.start < Date.now() - 6 * 3.6e6) { s.start = t.start; s.bake = t.bake; }
  syncDefaults(s);
  for (const p of Object.keys(E.PRODUCTS)) {
    const q = s.perProduct[p] = Object.assign(productDefaults(p), s.perProduct[p] || {});
    q.adds = (Array.isArray(q.adds) ? q.adds : []).filter((a) => a && Object.hasOwn(E.ADDS, a.id) && Number.isFinite(Number(a.pct))).map((a) => ({ ...a, pct: Number(a.pct) }));
    const d = productDefaults(p);
    for (const k of Object.keys(d)) if (k !== 'adds' && typeof d[k] === 'number' && !Number.isFinite(q[k])) q[k] = Number.isFinite(Number(q[k])) && q[k] !== '' ? Number(q[k]) : d[k];
  }
  return s;
}
export const pp = () => state.perProduct[state.product];
// Back to the first-run choices (times, temperatures, leaven, flour, oven, every style), keeping the chosen
// style, own flours, favourites and the yeast correction.
export function resetAll() {
  if (!confirm(T('Riportare tutte le scelte ai valori iniziali?'))) return;
  const keep = { product: state.product, myFlours: state.myFlours, favFlours: state.favFlours, correction: state.correction, tab: state.tab };
  try { localStorage.removeItem(KEY); } catch {}
  state = Object.assign(load(), keep);
  save(); fill(); update();
}
export const isPref = () => state.leaven === 'biga' || state.leaven === 'poolish';
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

// ---------- compute & render ----------
export let last = null;
// First visit on this device (nothing saved yet), and the state itself, read once modules are ready.
export let firstRun = true;
export let state = null;
export function initState() {
  try { firstRun = !localStorage.getItem(KEY); } catch {}
  state = load();
}
export const setLast = (r) => { last = r; };
