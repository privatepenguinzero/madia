// Golden plans: the doses, water temperature and step times of a fixed set of plans, frozen in
// golden.json. A change in the engine that moves any of them fails here: if the change is meant,
// check the new numbers and run `UPDATE=1 npm test` to freeze them again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../web/src/engine.js';
import SET from '../web/src/styles-seed.js';

const FILE = new URL('./golden.json', import.meta.url);
const H = 3.6e6, start = new Date(2026, 11, 7, 15, 0).getTime();   // Monday 15:00 (Rome)
E.setStyles(SET, 'it');

// [name, style, hours, options]
const CASES = [
  // The user's own practice (08-09/12/2026): teglia at 21 °C, 4 h 30, ~8 g fresh for 500 g of flour (1.6%).
  ['teglia own 500 g', 'teglia', 4.5, { tRoom: 21, pieces: 1, pieceW: 500, method: 'mano', autolysis: false }],
  ['teglia own dry', 'teglia', 4.5, { tRoom: 21, pieces: 1, pieceW: 600, method: 'mano', autolysis: false, yeastType: 'secco' }],
  ['pizza 8 h', 'pizza', 8, { tRoom: 21 }],
  ['pizza 24 h fridge', 'pizza', 24, { tRoom: 21, fridge: true, tFridge: 4 }],
  ['napoletana 10 h', 'napoletana', 10, { tRoom: 22 }],
  ['napoletana 24 h madre', 'napoletana', 24, { tRoom: 20, leaven: 'madre' }],
  ['contemporanea biga', 'contemporanea', 24, { tRoom: 21, leaven: 'biga', tPref: 18 }],
  ['pala poolish', 'pala', 24, { tRoom: 21, leaven: 'poolish', tPref: 20 }],
  ['focaccia 6 h', 'focaccia', 6, { tRoom: 23 }],
  ['baguette poolish', 'baguette', 20, { tRoom: 20, leaven: 'poolish' }],
  ['pane licoli', 'pane', 30, { tRoom: 21, leaven: 'madre', madreType: 'licoli' }],
  ['panbrioche 12 h', 'panbrioche', 12, { tRoom: 21 }],
  ['grissini 4 h', 'grissini', 4, { tRoom: 22, yeastType: 'istantaneo' }],
  ['cold kitchen', 'teglia', 6, { tRoom: 15 }],
  ['hot kitchen', 'teglia', 8, { tRoom: 35, tFlour: 35, tDough: 18 }],
];

function summary(product, hours, o) {
  const r = E.plan({ ...E.PRODUCTS[product], product, startMs: start, bakeMs: start + hours * H, nowMs: start - H, ...o });
  if (r.error) return { error: r.constraint || r.error };
  const round = (x) => Math.round(x * 100) / 100;
  return {
    tDough: round(r.tDough), water: round(r.waterTemp),
    doses: r.sections.map((s) => `${s.k}: ` + s.rows.map((x) => `${x.k || x.name} ${round(x.g)}`).join(', ')),
    steps: r.timeline.map((x) => `${x.k} +${Math.round((x.t - start) / 60000)}′`),
  };
}

const now = Object.fromEntries(CASES.map(([name, p, h, o]) => [name, summary(p, h, o)]));

test('golden plans', () => {
  if (process.env.UPDATE || !fs.existsSync(FILE)) { fs.writeFileSync(FILE, JSON.stringify(now, null, 1) + '\n'); return; }
  const was = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  for (const [name] of CASES) assert.deepEqual(now[name], was[name], name);
});

test('the user\'s teglia stays at ~1.6% fresh yeast (8 g for 500 g of flour)', () => {
  const d = now['teglia own 500 g'].doses[0], g = (k) => Number(d.match(new RegExp(k + ' ([\\d.]+)'))[1]);
  const pct = g('yeast') / g('flour') * 100;
  assert.ok(pct >= 1.5 && pct <= 1.7, `${pct.toFixed(2)}% · ${d}`);
});
