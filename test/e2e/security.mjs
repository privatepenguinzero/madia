// Security regression test (audit of 11/12/2026): local state, backup files and links carrying
// markup or prototype keys must not run a script nor break the app. Run after the build: node test/e2e/security.mjs
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const { base: BASE, close } = await serve();
const X = '"><img src=x onerror="window.__pwned=(window.__pwned||0)+1">';
const b = await chromium.launch();
let fails = 0;
const check = async (name, setup, url = '', act) => {
  const ctx = await b.newContext(); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(BASE); await p.evaluate(setup); await p.goto(BASE + url);
  await p.waitForSelector('#catBar button', { timeout: 15000 });
  if (act) await act(p);
  await p.waitForTimeout(800);
  const pwned = await p.evaluate(() => window.__pwned || 0);
  const ok = !pwned && !errs.length;
  if (!ok) fails++;
  console.log(ok ? 'ok  ' : 'FAIL', name, pwned ? `pwned=${pwned}` : '', errs.join(' | '));
  await ctx.close();
};
const st = (o) => `localStorage.setItem('impasti.v1', ${JSON.stringify(JSON.stringify(o))})`;
await check('myFlours with markup in W (stored)', new Function(st({ product: 'pizza', flourId: 'x1', myFlours: [{ id: 'x1', n: 'a', m: 'b', w: [X, 300] }], favFlours: ['x1'], tab: 'dosi' })));
await check('flourPct2 and pieces with markup (stored)', new Function(st({ product: 'pizza', flourId: 'manual:300', flourId2: 'manual:200', flourPct2: X, perProduct: { pizza: { pieces: X, pieceW: X, adds: [{ id: 'malto_diastatico', pct: X, where: 'in' }] } } })));
await check('madreType __proto__ (stored)', new Function(st({ product: 'pizza', leaven: 'madre', madreType: '__proto__', method: 'constructor', oven: 'toString' })));
const snap = { product: 'pizza', leaven: 'madre', madreType: 'constructor', flourId: 'manual:300', flourId2: 'manual:200', flourPct2: X, pp: { pieces: X, adds: [{ id: 'malto_diastatico', pct: X }] } };
const run = { id: X, created: Date.now(), status: 'done', title: 't', steps: [], sections: [], measures: { tDough: X }, tDough: X, result: { rating: 3, ready: X }, snap };
await check('diary recipe and run with markup (stored), open + use', new Function(`localStorage.setItem('impasti.lab', ${JSON.stringify(JSON.stringify({ runs: [run, { ...run, id: 'r1' }], recipes: [{ id: X, name: 'n', snap }, { id: 'c1', name: 'n', snap }] }))})`), '', async (p) => {
  await p.evaluate(() => { const t = document.querySelector('[data-tab="diario"], .tabbar [data-t="diario"]'); if (t) t.click(); });
  await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelector('[data-run="r1"]')?.click(); });
  await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelector('#rRedo')?.click(); document.querySelector('[data-use="c1"]')?.click(); });
});
const b64u = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
await check('shared link ?r= with __proto__ and markup', () => {}, '?r=' + b64u({ s: { product: 'pizza', leaven: 'madre', madreType: '__proto__', flourPct2: X, pp: { pieces: X } }, h: 10 }));
const bad = { app: 'la-madia', v: 1, data: { recipes: [{ id: 'c1', name: X, desc: X, snap }, { id: X, snap }], runs: [{ ...run, id: 'r1', title: X }], flours: [{ id: 'f1', n: X, m: X, w: [300, 300], src: 'javascript:1' }], favs: [X, 'f1'],
  starter: { on: true, type: X, times: [X], fridgeTime: X, use: X, log: [{ t: 1, r: X }] }, settings: { 'madia.theme': X }, __proto__: { x: 1 } } };
await check('backup file with markup, import + every screen', () => localStorage.setItem('madia.wizard', '0'), '', async (p) => {
  await p.evaluate(() => { for (const d of document.querySelectorAll('dialog[open]')) d.close(); }); await p.waitForTimeout(200);
  await p.click('#menuBtn'); await p.click('#backupBtn');
  await p.setInputFiles('#bkFile', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(bad)) });
  await Promise.all([p.waitForEvent('load'), p.click('#sheet-backup [data-prefer="file"]')]);
  await p.waitForSelector('#catBar button', { state: 'attached' });
  await p.evaluate(() => { for (const d of document.querySelectorAll('dialog[open]')) d.close(); }); await p.waitForTimeout(200);
  await p.click('#tabDiario'); await p.click('[data-run="r1"]'); await p.waitForTimeout(200);
  await p.evaluate(() => document.querySelector('#sheet-run').close()); await p.waitForTimeout(200);
  await p.click('#tabDispensa'); await p.click('#pantrySwitch [data-v="madre"]'); await p.click('#pantrySwitch [data-v="farine"]');
});
// The CSP itself: markup injected straight into the page must not run either.
await check('CSP blocks an injected inline handler', () => {}, '', async (p) => {
  p.removeAllListeners('pageerror');
  await p.evaluate((x) => { const d = document.createElement('div'); d.innerHTML = x; document.body.appendChild(d); }, X);
});
await b.close(); close();
console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
