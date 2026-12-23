// End-to-end smoke test of the built site (dist/): every screen and the main interactive flows, in
// Chromium (Android) and WebKit (iPhone), with the network outside the site blocked.
// Usage: npm run build && npm run test:e2e        Fails on any page error or missing element.
import { chromium, webkit, devices } from 'playwright';
import fs from 'node:fs';
import { serve } from './serve.mjs';

const { base: BASE, close } = await serve();

const failures = [];
const check = (ok, what) => { if (!ok) failures.push(what); console.log((ok ? '  ok   ' : '  FAIL ') + what); };

async function run(browserType, device, label) {
  console.log(`\n${label}`);
  const browser = await browserType.launch();
  const ctx = await browser.newContext({ ...devices[device], locale: 'it-IT', timezoneId: 'Europe/Rome', serviceWorkers: 'block' });
  const errors = [], outside = [];
  await ctx.route((u) => !u.href.startsWith(BASE) && /^http/.test(u.protocol), (r) => { outside.push(r.request().url()); return r.abort(); });
  const page = async (url, storage = {}, { clock = false } = {}) => {
    const p = await ctx.newPage();
    if (clock) await p.clock.install();
    p.on('pageerror', (e) => errors.push(`${url}: ${e}`));
    p.on('console', (m) => { if (/Content Security Policy|Content-Security-Policy/i.test(m.text())) errors.push(`${url}: CSP: ${m.text()}`); });
    await p.addInitScript((s) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); } }, storage);
    await p.goto(BASE + url); await p.waitForSelector('#catBar button', { state: 'attached', timeout: 15000 }); await p.waitForTimeout(300);
    return p;
  };
  const shut = (p) => p.evaluate(() => { for (const d of document.querySelectorAll('dialog[open]')) d.close(); });

  // First visit: the guided setup opens by itself; the calculator works once a style is picked.
  let p = await page('');
  await p.waitForSelector('#wizard[open]', { timeout: 3000 }).catch(() => {});
  check(await p.locator('#wizard[open]').count() === 1, 'first visit opens the guided setup');
  await shut(p);
  await p.locator('#catBar button').first().click();
  await p.locator('#prodStrip > :visible').first().click();
  check(await p.locator('#panelDosi table').count() > 0, 'a style shows the recipe');
  check(/\d/.test(await p.locator('#cStart').innerText()), 'start time shown');
  // Home hero: the dough, the times and the curve together, the main action in the bar under them.
  check(await p.locator('#hero #curve svg').count() === 1 && await p.locator('#hero #heroDough').count() === 1 && await p.locator('#hero #summaryGuide').count() === 1, 'hero holds dough, curve and the guide button');
  const sAt = () => p.evaluate(() => getComputedStyle(document.getElementById('heroDough')).getPropertyValue('--s').trim());
  // To the middle of the screen: lower down the tab bar covers the curve and takes the pointer.
  await p.evaluate(() => document.querySelector('#curve svg').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await p.waitForTimeout(300);
  const bb = await p.locator('#curve svg').boundingBox();
  await p.mouse.move(bb.x + bb.width * 0.9, bb.y + bb.height * 0.4);
  const sEnd = await sAt();
  await p.mouse.move(bb.x + 4, bb.y + bb.height * 0.4);
  check(parseFloat(sEnd) > parseFloat(await sAt()), 'dough grows along the curve');
  await p.mouse.move(0, 0);
  // Flat look: folded sections are rows on the page, not boxes.
  const acc = await p.evaluate(() => { const c = getComputedStyle(document.querySelector('#setAcc > summary')); return { sh: c.boxShadow, bb: parseFloat(c.borderBottomWidth), bg: c.backgroundColor }; });
  check(acc.sh === 'none' && acc.bb > 0 && acc.bg === 'rgba(0, 0, 0, 0)', 'folded sections are flat rows');
  // Sheets open, and the phone's back closes the sheet instead of leaving the page.
  // Choices and full doses sit in folded sections on the home: open both.
  await p.click('#setAcc > summary'); await p.click('#dosiAcc > summary');
  await p.locator('.settings [data-sheet="temp"]').click();
  check(await p.locator('#sheet-temp[open]').count() === 1, 'settings sheet opens');
  await p.goBack(); await p.waitForTimeout(300);
  check(await p.locator('#sheet-temp[open]').count() === 0 && p.url().startsWith(BASE), 'back closes the sheet and stays in the app');
  // Changing a value recomputes.
  const before = await p.locator('#panelDosi').innerText();
  await p.locator('.settings [data-sheet="temp"]').click();
  await p.locator('#sheet-temp [data-step="tRoom"][data-d="0.5"]').click();
  await p.locator('#sheet-temp [data-step="tRoom"][data-d="0.5"]').click();
  await shut(p);
  check((await p.locator('#panelDosi').innerText()) !== before, 'warmer kitchen changes the doses');
  check(await p.locator('#hero [data-info="when"] .info-btn').count() === 1, 'the times info button survives a recalculation');
  check(await p.evaluate(() => getComputedStyle(document.querySelector('#panelMarcia details.step .one') || document.body).whiteSpace) === 'nowrap' || await p.locator('#panelMarcia details.step').count() === 0, 'schedule summary stays on one line');
  // Tabs.
  // Four sections: the schedule has its own tab, starter and flours sit in the pantry.
  await p.click('#tabMarcia'); await p.waitForTimeout(200);
  check((await p.locator('#panelMarcia .step').count()) > 2, 'schedule tab shows the steps');
  check(await p.locator('#panelMarcia details.step').count() > 2 && await p.locator('#panelMarcia details.step[open]').count() === 0, 'schedule: one line per step, details folded');
  await p.click('#tabDiario'); await p.waitForTimeout(200);
  check((await p.locator('#panelDiario').innerText()).length > 20, 'diary has content');
  await p.click('#tabDispensa'); await p.waitForTimeout(200);
  for (const v of ['madre', 'farine']) {
    await p.click(`#pantrySwitch [data-v="${v}"]`); await p.waitForTimeout(200);
    const id = v === 'madre' ? '#panelMadre' : '#panelFarine';
    check(await p.locator(id).isVisible() && (await p.locator(id).innerText()).length > 20, `pantry: ${v} has content`);
  }
  await p.click('#tabMarcia');
  // QR code (library loaded on demand).
  await p.click('#qrBtn'); await p.waitForSelector('#sheet-qr[open] svg', { timeout: 5000 }).catch(() => {});
  check(await p.locator('#sheet-qr[open] svg').count() === 1, 'QR code of the recipe');
  await shut(p);
  await p.click('#tabDosi');
  await p.click('#summaryGuide'); await p.waitForTimeout(300);
  check(await p.locator('#guide[open]').count() === 1, 'the guide starts, no account asked');
  await shut(p);
  // Bell and menu.
  await p.click('#bellBtn'); await p.waitForTimeout(200);
  check(await p.locator('#sheet-inbox[open]').count() === 1, 'notifications open');
  await shut(p);
  await p.click('#menuBtn'); await p.waitForTimeout(200);
  check(/2\.\d+|\d+\.\d+/.test(await p.locator('#appVersion').innerText()), 'menu shows the version');
  await shut(p);
  await p.close();

  // Recipe link from another phone.
  const snap = { v: 1, s: { product: 'focaccia', leaven: 'diretto', tRoom: 22 }, h: 8 };
  const r = Buffer.from(JSON.stringify(snap)).toString('base64url');
  p = await page('?r=' + r, { 'impasti.v1': JSON.stringify({ blank: false }) });
  await p.waitForTimeout(500);
  check(/focaccia/i.test(await p.locator('#heroTitle, #pDesc').first().innerText()), 'recipe link opens the recipe');
  await p.close();

  // A style with no yeast: no rise to show, the dough stays at rest.
  p = await page('', { 'impasti.v1': JSON.stringify({ blank: false, product: 'piadina' }) });
  await p.waitForTimeout(400);
  check(await p.evaluate(() => getComputedStyle(document.getElementById('heroDough')).getPropertyValue('--s').trim()) === '0.62', 'no-yeast style: dough at rest');
  await p.close();

  // English and °F.
  p = await page('', { 'madia.lang': 'en', 'madia.units': 'F', 'impasti.v1': JSON.stringify({ blank: false, product: 'pizza' }) });
  await p.waitForTimeout(400);
  const txt = await p.locator('body').innerText();
  check(/Dough|Bake/i.test(txt), 'English loads');
  check(!/\d\s?°C/.test(txt) && /°F/.test(txt), 'no °C left with °F chosen');
  await p.evaluate(() => document.querySelector('[data-info-open="yeast"]').click());
  check(/third of the fresh/.test(await p.locator('#sheet-info').innerText()), 'info sheet in English');
  await p.close();

  // Times that do not fit the style: the hero keeps the right title and leaves no empty curve box.
  p = await page('', { 'impasti.v1': JSON.stringify({ blank: false, product: 'pizza', start: Date.now() + 3.6e6, bake: Date.now() + 2 * 3.6e6 }) });
  check(await p.locator('#alerts .warn.err').count() === 1, 'impossible times show the error');
  check(/pizza/i.test(await p.locator('#heroTitle').innerText()) && (await p.locator('#curve').boundingBox() || { height: 0 }).height === 0, 'error: hero title set, no empty curve box');
  await p.close();
  // OLED: the first paint, before style.css, is already black.
  p = await page('', { 'madia.theme': 'dark', 'madia.oled': '1', 'impasti.v1': JSON.stringify({ blank: false, product: 'pizza' }) });
  check(await p.evaluate(() => [...document.querySelectorAll('head style')].some((st) => /\[data-oled\]/.test(st.textContent))), 'OLED first paint rule in the page head');
  await p.close();

  // The mixer is ready at 23:05, four hours after the optional starter feed.
  const mixAt = Date.parse('2026-12-18T23:05:00+01:00');
  const bakeAt = Date.parse('2026-12-19T19:30:00+01:00');
  // Its own context: a fixed clock would stay on for every later page.
  const mixCtx = await browser.newContext({ ...devices[device], locale: 'it-IT', timezoneId: 'Europe/Rome', serviceWorkers: 'block' });
  const mixPage = async () => {
    const p = await mixCtx.newPage();
    p.on('pageerror', (e) => errors.push(`mix: ${e}`));
    await p.clock.setFixedTime(new Date(mixAt));
    await p.addInitScript(s => { localStorage.clear(); localStorage.setItem('impasti.v1', JSON.stringify(s)); }, {
      blank: false, product: 'teglia', leaven: 'madre', madreType: 'licoli', fridge: true,
      tRoom: 20, start: mixAt, bake: bakeAt, autolysis: true,
    });
    await p.goto(BASE);
    await p.waitForSelector('#summaryGuide', { timeout: 5000 });
    await shut(p);
    return p;
  };
  p = await mixPage();
  const flourG = (q) => q.evaluate(() => [...document.querySelectorAll('#panelDosi tr')].map((x) => x.textContent.replace(/\s+/g, ' ')).filter((x) => /Farina|Licoli/i.test(x)).join('|'));
  const doses = await flourG(p);
  await p.click('#summaryGuide');
  check(/19:05/.test(await p.innerText('[data-first="0"]')) && /23:05/.test(await p.innerText('[data-first="1"]')), 'feed and dough start are distinct');
  await p.click('[data-first="1"]');
  check(await p.locator('#guide[open]').count() === 1 && await p.innerText('#cStart') === '23:05' && await p.innerText('#cBake') === '19:30' && !!doses && await flourG(p) === doses, 'ready licoli keeps the times and doses');
  await p.close();
  p = await mixPage();
  await p.click('#summaryGuide');
  await p.click('[data-first="0"]');
  check(/03:05/.test(await p.innerText('#guide')), 'starting with the refresh previews the later dough start');
  await p.click('#sKeep');
  check(await p.innerText('#cStart') === '03:05' && await p.innerText('#cBake') === '19:30', 'only a new refresh adds four hours');
  await mixCtx.close();

  // A guide in progress: the hero follows it. Seeded in storage.
  const H = 3.6e6, t = Date.now();
  const mkRun = (o) => JSON.stringify({ activeId: 'r1', runs: [{ id: 'r1', created: t - 2 * H, status: 'running', title: 'Pizza classica', snap: null,
    sections: [{ k: 'main', title: '', rows: [{ k: 'flour', name: 'Farina', g: 500, pct: 100 }], total: 500 }],
    steps: [{ t: t - 2 * H, title: 'Impasto', text: 'Impasta.' }, { t: t + H, title: 'Staglio', text: 'Forma i panetti.' }, { t: t + 3 * H, title: 'Inforna', text: 'Cuoci.', k: 'bake' }],
    idx: 1, done: { 0: t - 2 * H + 6e5 }, curve: [{ t: t - 2 * H, v: 0, env: 21 }, { t: t + H, v: 0.6, env: 21 }, { t: t + 3 * H, v: 1, env: 21 }], paused: null, shifted: 0, ...o }] });
  const runPage = (o = {}, opt) => page('', { 'impasti.v1': JSON.stringify({ blank: false, product: 'pizza' }), 'impasti.lab': mkRun(o) }, opt);
  const barText = (q) => q.evaluate(() => [...document.querySelectorAll('#hero .actbar button')].map((b) => b.textContent.trim()));
  p = await runPage();
  let bt = await barText(p);
  check(bt.some((x) => x.startsWith('Prossimo')) && bt.includes('Dosi'), 'guide in progress: next step and doses in the hero bar');
  check(await p.locator('#runCard .run-card').count() === 0 && /Prepara un'altra ricetta/.test(await p.locator('#hero').innerText()) && /Termina la ricetta/.test(await p.locator('#hero').innerText()), 'guide in progress: no separate card, rows under the bar');
  await p.waitForTimeout(300);
  check(parseFloat(await p.evaluate(() => getComputedStyle(document.getElementById('heroDough')).getPropertyValue('--s'))) > 0.62, 'guide in progress: the dough has grown with the clock');
  check(await p.evaluate(() => { const o = [...document.querySelectorAll('#panelMarcia details.step')].map((d) => d.open); return o.length === 3 && !o[0] && o[1] && o[2]; }), 'guide in progress: current and next step open, done step folded');
  await p.close();
  p = await runPage({}, { clock: true });
  const sp0 = await p.locator('#span').innerText(), nx0 = await p.locator('#runOpen small').innerText();
  await p.clock.runFor(2 * 60 * 60000 + 5000);
  check(sp0 !== await p.locator('#span').innerText() && nx0 !== await p.locator('#runOpen small').innerText(), 'guide in progress: time left follows the clock');
  await p.close();
  p = await runPage({ paused: t });
  bt = await barText(p);
  check(bt[0] === 'Riprendi la guida' && !bt.some((x) => x.startsWith('Prossimo')), 'paused guide: resume button');
  await p.close();
  p = await runPage({ idx: 3, done: { 0: t - 2 * H, 1: t - H, 2: t - 6e5 } });
  bt = await barText(p);
  check(bt[0] === "Com'è venuta?" && !bt.some((x) => x.startsWith('Prossimo')), 'all steps done: how did it go');
  await p.close();

  // Diario: saved recipes and finished tries as flat lists with section headers.
  const lab = JSON.stringify({ activeId: null, recipes: [{ id: 'c1', name: 'La mia pizza', desc: 'Pizza classica · 4 × 250 g', flour: 'Caputo Pizzeria', snap: { v: 1, s: { product: 'pizza' } } }],
    runs: [{ id: 'r2', created: t - 48 * H, status: 'done', title: 'Pizza classica', steps: [{ t: t - 48 * H, title: 'Impasto', text: '' }], result: { rating: 4, ready: 'giusta' } }] });
  p = await page('', { 'impasti.v1': JSON.stringify({ blank: false, product: 'pizza' }), 'impasti.lab': lab });
  await p.click('#tabDiario');
  check(await p.locator('#panelDiario .sec-h').count() >= 2 && await p.locator('#panelDiario .row').count() >= 2, 'diary: section headers and rows');
  check(/★★★★/.test(await p.locator('#panelDiario [data-run]').innerText()), 'diary: a try shows its stars');
  await p.close();
  p = await page('', { 'impasti.v1': JSON.stringify({ blank: false, product: 'pizza' }) });
  await p.click('#tabDiario');
  check(await p.locator('#panelDiario .empty-go').count() === 2 && await p.locator('#panelDiario .btn.empty-go').count() === 0, 'empty diary: plain links, no big buttons');
  await p.close();

  // Dispensa · Farine: molini grouped by letter; a search with no match says so, with no letter left.
  p = await page('', { 'impasti.v1': JSON.stringify({ blank: false, product: 'pizza' }) });
  await p.click('#tabDispensa');
  await p.evaluate(() => document.querySelector('#pantrySwitch [data-v="farine"]').click());
  await p.waitForTimeout(300);
  check(await p.locator('#panelFarine .alpha').count() >= 2 && await p.locator('#pantrySwitch.tabs-u').count() === 1, 'flours: underline tabs, molini by letter');
  await p.fill('#libQ', 'zzqqxx'); await p.waitForTimeout(200);
  check(await p.locator('#panelFarine .alpha').count() === 0 && await p.locator('#panelFarine .row.empty').count() === 1, 'flours: no match, a clear line and no letters');
  await p.close();

  // 3.5.x "Nero OLED" look: still black, now as Scuro + the OLED switch.
  p = await page('', { 'madia.theme': 'oled', 'impasti.v1': JSON.stringify({ blank: false, product: 'pizza' }) });
  const th = await p.evaluate(() => ({ t: document.documentElement.dataset.theme, o: 'oled' in document.documentElement.dataset, s: localStorage.getItem('madia.theme'), bg: getComputedStyle(document.body).backgroundColor }));
  check(th.t === 'dark' && th.o && th.s === 'dark' && th.bg === 'rgb(0, 0, 0)', 'old OLED choice becomes Scuro + OLED, page black');
  await p.evaluate(() => document.getElementById('oledSwitch').click());
  check(await p.evaluate(() => !('oled' in document.documentElement.dataset) && localStorage.getItem('madia.oled') === null), 'OLED switch turns black off');
  await p.close();
  p = await page('', { 'madia.theme': 'light', 'madia.oled': '1', 'impasti.v1': JSON.stringify({ blank: false, product: 'pizza' }) });
  check(await p.evaluate(() => !('oled' in document.documentElement.dataset) && !document.getElementById('oledHint').hidden), 'OLED in Chiaro: no black, hint shown');
  await p.close();

  // Backup: save on one phone, bring it back on an empty one; what is already there is never lost.
  p = await page('', { 'impasti.v1': JSON.stringify({ blank: false, product: 'pizza', favFlours: ['caputo-pizzeria'], correction: -10 }), 'impasti.lab': lab, 'madia.units': 'F', 'madia.starter': JSON.stringify({ on: true, type: 'licoli', times: ['08:00'], log: [{ t: t - H, r: 1 }] }) });
  const openBackup = async (q) => { await q.click('#menuBtn'); await q.click('#backupBtn'); await q.waitForSelector('#sheet-backup[open]'); };
  await openBackup(p);
  await p.evaluate(() => { navigator.canShare = undefined; });
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#bkSave')]);
  check(/^la-madia-backup-\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()), 'backup file saved');
  const saved = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
  await p.close();
  const load = (q, body) => q.setInputFiles('#bkFile', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(typeof body === 'string' ? body : JSON.stringify(body)) });
  p = await page('');
  await shut(p); await p.waitForTimeout(200);
  await openBackup(p); await load(p, saved);
  await Promise.all([p.waitForEvent('load'), p.click('#sheet-backup [data-prefer="file"]')]);
  await p.waitForSelector('.toast');
  const got = await p.evaluate(() => ({ lab: JSON.parse(localStorage.getItem('impasti.lab')), s: JSON.parse(localStorage.getItem('impasti.v1')), m: JSON.parse(localStorage.getItem('madia.starter')), u: localStorage.getItem('madia.units') }));
  check(got.lab.recipes[0].id === 'c1' && got.lab.runs[0].id === 'r2' && got.s.correction === -10 && got.s.favFlours[0] === 'caputo-pizzeria' && got.m.type === 'licoli' && got.u === 'F', 'backup restored on an empty phone');
  await shut(p); await p.waitForTimeout(200);
  await p.click('#tabDiario');
  check(/La mia pizza/.test(await p.locator('#panelDiario').innerText()), 'the restored recipe is in the diary');
  const was = await p.evaluate(() => localStorage.getItem('impasti.lab'));
  await openBackup(p); await load(p, '{"nope":1}'); await p.waitForFunction(() => document.querySelector('#sheet-backup .acc-msg')?.textContent);
  check(await p.evaluate(() => localStorage.getItem('impasti.lab')) === was, 'a wrong file says so and changes nothing');
  saved.data.recipes[0].name = 'Altro nome'; await load(p, saved);
  await p.waitForSelector('#sheet-backup [data-prefer="mine"]');
  await Promise.all([p.waitForEvent('load'), p.click('#sheet-backup [data-prefer="mine"]')]);
  check(/La mia pizza/.test(await p.evaluate(() => localStorage.getItem('impasti.lab'))), 'same recipe on both sides: asks, and keeps the chosen one');
  await p.close();

  // Saving a recipe, a flour of your own, and the starter's calendar file.
  p = await page('', { 'impasti.v1': JSON.stringify({ blank: false, product: 'pizza', tab: 'dosi' }) });
  p.on('dialog', (d) => d.accept('Prova salvata'));
  await p.click('#dosiAcc > summary'); await p.click('#saveRecipe');
  check(/Prova salvata/.test(await p.locator('#panelDiario').innerText()), 'saving a recipe is free');
  await p.click('#tabDispensa'); await p.click('#pantrySwitch [data-v="farine"]');
  check((await p.locator('#panelFarine .lib-h').last().innerText()).includes('1115'), 'all 1115 flours are listed');
  await p.fill('#libQ', 'Farina del nonno'); await p.click('#libAsk'); await p.click('#flourAddOpen'); await p.fill('#addW', '260'); await p.click('#addSave');
  check(await p.evaluate(() => JSON.parse(localStorage.getItem('impasti.v1')).myFlours[0].n) === 'Farina del nonno', 'a missing flour is added to your own');
  await p.close();
  p = await page('', { 'impasti.v1': JSON.stringify({ blank: false, product: 'pizza' }), 'madia.starter': JSON.stringify({ on: true, type: 'licoli', times: ['08:00'], log: [{ t: Date.now(), r: 1 }] }) });
  await p.evaluate(() => { navigator.canShare = undefined; });
  await p.click('#tabDispensa'); await p.click('#pantrySwitch [data-v="madre"]');
  const [ics] = await Promise.all([p.waitForEvent('download'), p.click('#mdIcs')]);
  check((fs.readFileSync(await ics.path(), 'utf8').match(/BEGIN:VALARM/g) || []).length === 2, 'starter: calendar reminders');
  await p.close();

  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  check(outside.length === 0, 'nothing asked outside the site' + (outside.length ? ': ' + outside.join(' ') : ''));
  await ctx.close();

  // Offline: after one visit the app starts with no network, flours and styles included.
  if (browserType === chromium) {
    const c2 = await browser.newContext({ ...devices[device], locale: 'it-IT' });
    const q = await c2.newPage();
    await q.goto(BASE); await q.evaluate(() => navigator.serviceWorker.ready); await q.waitForTimeout(500);
    await c2.setOffline(true); await q.reload();
    await q.waitForSelector('#catBar button', { state: 'attached', timeout: 10000 }).catch(() => {});
    check(await q.locator('#prodStrip > *').count() > 0, 'starts offline after one visit');
    await c2.close();
  }
  await browser.close();
}

// One engine only: npm run test:e2e -- chromium (or webkit).
const only = process.argv[2];
if (only !== 'webkit') await run(chromium, 'Pixel 7', 'Chromium · Android');
// WebKit needs system libraries that only some Linux distributions have (CI: ubuntu-latest has them).
try { if (only !== 'chromium') await run(webkit, 'iPhone 13', 'WebKit · iPhone'); }
catch (e) { if (/missing dependencies|Executable doesn't exist/.test(e.message)) console.log('\nWebKit · iPhone: skipped, browser not runnable here'); else throw e; }
close();
console.log(failures.length ? `\n${failures.length} failed` : '\nall passed');
process.exit(failures.length ? 1 : 0);
