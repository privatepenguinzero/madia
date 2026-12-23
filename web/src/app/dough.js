// The dough in the home hero: it grows with the rise curve. Planning, it follows the finger on the
// curve (event madia:curve from curve.js); during a guide it follows the clock (run.js).
// No imports, so node tests can load doughScale.

export const doughScale = (v) => Math.round((0.62 + Math.min(Math.max(+v || 0, 0), 1) * 0.52) * 1000) / 1000;

// v: rise 0..1, or null for the dough at rest. cold: the fridge tint on the hero.
export function paintDough(v, { cold = false } = {}) {
  const svg = document.getElementById('heroDough');
  if (!svg) return;
  svg.style.setProperty('--s', String(doughScale(v)));
  document.getElementById('hero')?.classList.toggle('cold', cold);
}

export function init() {
  window.addEventListener('madia:curve', (e) => { if (!document.body.classList.contains('run-view')) paintDough(e.detail ? e.detail.v : null); });
}

// During a guide: follow the clock, once a minute, while the page is visible. at() returns
// { v, k } for now (curve.js vNow) or null; k 'fridge' cools the hero.
let liveT = null, liveAt = null;
const tick = () => { const n = liveAt && liveAt(); paintDough(n ? n.v : null, { cold: !!n && n.k === 'fridge' }); };
export function startLive(at, { frozen = false } = {}) {
  liveAt = at; tick();
  clearInterval(liveT); liveT = frozen ? null : setInterval(() => { if (!document.hidden) tick(); }, 60000);
}
export function stopLive() {
  if (!liveAt) return;
  clearInterval(liveT); liveT = null; liveAt = null;
  paintDough(null);
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden && liveT) tick(); });
