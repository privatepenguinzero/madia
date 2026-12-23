// Backup file, pure (no DOM): what it looks like, checking one that comes in, merging it with what is on
// the device. The old lamadia.app exports the same format: keep reading version 1.
export const VERSION = 1;
const SETTINGS = { 'madia.theme': /^(light|dark|oled)$/, 'madia.oled': /^1$/, 'madia.units': /^[CF]$/, 'madia.clock': /^(12|24)$/, 'madia.wizard': /^[01]$/ };
export const SETTING_KEYS = Object.keys(SETTINGS);

export const makeBackup = (data, now = Date.now()) => ({ app: 'la-madia', v: VERSION, at: new Date(now).toISOString(), data });

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const list = (x) => (Array.isArray(x) ? x : []);

// clean: { item(kind, x), flours, favs, correction }, the checks the app already applies to its own data.
// Returns { data, skipped }; throws Error('bad') or Error('newer').
export function readBackup(text, clean) {
  let f; try { f = JSON.parse(text); } catch { throw new Error('bad'); }
  if (!isObj(f) || f.app !== 'la-madia' || !isObj(f.data) || !Number.isInteger(f.v) || f.v < 1) throw new Error('bad');
  if (f.v > VERSION) throw new Error('newer');
  const d = f.data, items = (kind) => list(d[kind]).map((x) => clean.item(kind, x)).filter(Boolean);
  const data = {
    recipes: items('recipes'), runs: items('runs'), activeId: typeof d.activeId === 'string' ? d.activeId : null,
    starter: cleanStarter(d.starter), flours: clean.flours(d.flours), favs: clean.favs(d.favs), correction: clean.correction(d.correction),
    settings: Object.fromEntries(Object.entries(isObj(d.settings) ? d.settings : {}).filter(([k, v]) => Object.hasOwn(SETTINGS, k) && typeof v === 'string' && SETTINGS[k].test(v))),
  };
  const skipped = ['recipes', 'runs', 'flours'].reduce((n, k) => n + list(d[k]).length - data[k].length, 0);
  return { data, skipped };
}

// The starter's page writes these values straight into its fields: only well-formed ones pass.
export function cleanStarter(s) {
  if (!isObj(s)) return null;
  const n = (v, lo, hi, d = null) => (typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? v : d);
  const T_MAX = 8.64e15, HM = /^([01]\d|2[0-3]):[0-5]\d$/;
  const type = (v) => (v === 'licoli' ? 'licoli' : 'solido'), where = (v) => (v === 'frigo' ? 'frigo' : 'stanza');
  const times = list(s.times).filter((x) => typeof x === 'string' && HM.test(x)).slice(0, 4);
  const o = {
    on: s.on === true, type: type(s.type), where: where(s.where), use: n(s.use, 10, 2000, 100), r: n(s.r, 0.1, 20, 1), times,
    fridgeDays: n(s.fridgeDays, 2, 14, 7), fridgeTime: typeof s.fridgeTime === 'string' && HM.test(s.fridgeTime) ? s.fridgeTime : '10:00',
    k: n(s.k, 0.3, 3, 1), temp: n(s.temp, 4, 35), create: null,
    obs: list(s.obs).filter(isObj).map((x) => ({ t: n(x.t, 1, T_MAX), k: n(x.k, 0.25, 4), h: n(x.h, 0, 1000), r: n(x.r, 0.1, 20, 1), temp: n(x.temp, 0, 45) })).filter((x) => x.t && x.k && x.h != null).slice(0, 30),
    log: list(s.log).filter(isObj).map((x) => {
      const e = { t: n(x.t, 1, T_MAX), r: n(x.r, 0.1, 20), use: n(x.use, 1, 2000), temp: n(x.temp, 0, 45), where: where(x.where), k: n(x.k, 0.3, 3) };
      if (x.peakSeen === true) e.peakSeen = true;
      if (n(x.peakH, 0, 1000) != null) e.peakH = x.peakH;
      return e;
    }).filter((x) => x.t).slice(0, 80),
  };
  if (isObj(s.create) && n(s.create.start, 1, T_MAX)) o.create = { type: type(s.create.type), start: s.create.start,
    done: Object.fromEntries(Object.entries(isObj(s.create.done) ? s.create.done : {}).filter(([i, v]) => /^\d{1,2}$/.test(i) && v === true)) };
  return o.on || o.create ? o : null;
}

const canon = (v) => (Array.isArray(v) ? '[' + v.map(canon).join() + ']' : isObj(v) ? '{' + Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => JSON.stringify(k) + ':' + canon(v[k])).join() + '}' : JSON.stringify(v ?? null));
const differ = (a, b) => canon(a) !== canon(b);

// The same thing changed on both sides: the person has to say which copy wins.
export function conflicts(dev, file) {
  const same = (k) => file[k].some((x) => { const m = dev[k].find((y) => y.id === x.id); return m && differ(m, x); });
  return same('recipes') || same('runs') || same('flours')
    || !!(dev.starter && file.starter && differ(dev.starter, file.starter))
    || !!(dev.correction && file.correction && dev.correction !== file.correction);
}

export function mergeById(mine, theirs, prefer) {
  const out = new Map(mine.map((x) => [x.id, x]));
  for (const x of theirs) if (prefer === 'file' || !out.has(x.id)) out.set(x.id, x);
  return [...out.values()];
}

// Nothing on the device is ever dropped; prefer ('mine' | 'file') decides only what is on both sides.
export function mergeBackup(dev, file, prefer = 'file') {
  const active = dev.runs.find((r) => r.id === dev.activeId && r.status === 'running');
  let runs = mergeById(dev.runs, file.runs, prefer);
  if (active) runs = runs.map((r) => (r.id === active.id ? active : r));   // a guide in progress here is never touched
  const next = active || runs.find((r) => r.id === file.activeId && r.status === 'running');
  // Only one guide runs at a time: another one still open in the file is kept in the diary as stopped.
  runs = runs.map((r) => (r.status === 'running' && r !== next ? { ...r, status: 'stopped' } : r)).sort((a, b) => (b.created || 0) - (a.created || 0));
  const pick = (a, b) => (a && b ? (prefer === 'file' ? b : a) : a || b);
  return {
    recipes: mergeById(dev.recipes, file.recipes, prefer).sort((a, b) => String(b.id).localeCompare(String(a.id))),
    runs, activeId: next ? next.id : null,
    starter: pick(dev.starter, file.starter), flours: mergeById(dev.flours, file.flours, prefer),
    favs: [...new Set([...dev.favs, ...file.favs])], correction: pick(dev.correction, file.correction) || 0,
    settings: prefer === 'file' ? { ...dev.settings, ...file.settings } : { ...file.settings, ...dev.settings },
  };
}

// All or nothing: if one write fails (storage full), everything goes back as it was.
export function writeAll(store, entries) {
  const old = entries.map(([k]) => [k, store.getItem(k)]);
  const put = ([k, v]) => (v == null ? store.removeItem(k) : store.setItem(k, v));
  try { entries.forEach(put); } catch (e) {
    for (const [k] of old) store.removeItem(k);
    old.forEach(put);
    throw e;
  }
}
