import assert from 'node:assert/strict';
import * as engine from '../web/src/engine.js';
import catalog from '../web/src/styles-seed.js';

const hour = 3600000;
const startMs = new Date(2026, 11, 5, 14, 25).getTime();
const schedule = (hours, extra = {}) => ({ startMs, bakeMs: startMs + hours * hour, ...extra });
const enabledMethods = ['diretto', 'biga', 'poolish', 'madre'];
const setpoints = [
  schedule(4, { tRoom: 21, w: 230, method: 'mano' }),
  schedule(305 / 60, { tRoom: 21, w: 330, autolysis: true, method: 'planetaria' }),
  schedule(8, { tRoom: 21, w: 280, method: 'mano' }),
  schedule(12, { tRoom: 21, w: 310, method: 'mano' }),
  schedule(8, { tRoom: 10, tFlour: 5, tDough: 30, w: 150, method: 'spirale' }),
  schedule(12, { tRoom: 35, tFlour: 35, tDough: 18, w: 260 }),
  schedule(24, { tRoom: 21, w: 240, hyd: 85, flourType: 'integrale' }),
  schedule(24, { tRoom: 21, w: 250, hydAuto: false, hyd: 85 }),
  schedule(24, { tRoom: 21, w: 270, fridge: true, tFridge: 0 }),
  schedule(48, { tRoom: 25, tNight: 17, w: 330, fridge: true, tFridge: 4, outHours: 3 }),
  schedule(24, { tRoom: 25, w: 310, fridge: true, tFridge: 10, outHours: 1 }),
  schedule(80, { tRoom: 20, w: 400, fridge: true, tFridge: 4 }),
  schedule(24, { tRoom: 21, w: 330, prefPct: 100, tPref: 18 }),
  schedule(36, { tRoom: 23, w: 320, prefPct: 10, tPref: 20, madreType: 'licoli' }),
  schedule(24, { tRoom: 21, w: 240, oven: 'ventilato' }),
  schedule(24, { tRoom: 21, w: 240, oven: 'legna' }),
  schedule(24, { tRoom: 21, pieceW: 35, w: 170, oven: 'fornetto' }),
];

function checkPlan(plan, options, style, message) {
  const validNumber = value => Number.isFinite(value) && value >= 0;
  assert.ok(Number.isFinite(plan.tDough) && Number.isFinite(plan.waterTemp), message);
  assert.ok(plan.wRange[0] <= plan.wRange[1], message);
  assert.ok(plan.timeline.every(step => Number.isFinite(step.t) && !/NaN|Infinity|\{\w+\}/.test(step.text)), message);
  assert.ok(plan.timeline.every((step, i) => i === 0 || step.t >= plan.timeline[i - 1].t), message);
  const bake = plan.timeline.find(step => step.k === 'bake');
  assert.equal(bake?.t, options.bakeMs, message);
  assert.ok(plan.timeline.every(step => step.t <= bake.t + 2 || style.data.after?.some(after => after.k === step.k)), message);
  const dough = plan.sections.find(section => ['main', 'final'].includes(section.k));
  assert.equal(dough.total, options.pieces * options.pieceW, message);
  for (const section of plan.sections) {
    for (const row of section.rows) {
      assert.ok(validNumber(row.g), message + ' ' + row.name);
      assert.ok(row.pct == null || validNumber(row.pct), message + ' ' + row.name);
    }
    if (section.total != null) {
      // Flour or water below half a gram can be left off the display.
      const total = section.rows.reduce((sum, row) => sum + row.g, 0);
      assert.ok(Math.abs(total - section.total) < 1.001, message + ' ' + section.k);
    }
  }
  assert.ok(plan.curve.every(point => validNumber(point.v) && point.v <= 1 && Number.isFinite(point.td)), message);
  assert.ok(Math.abs(plan.curve.at(-1).t - bake.t) < 2, message);
  const yeast = plan.sections.flatMap(section => section.rows.filter(row => row.k === 'yeast'));
  if (style.data.noYeast || options.leaven === 'madre') assert.equal(yeast.length, 0, message);
}

let verified = 0, rejected = 0;
const rejections = new Map();
for (const language of ['it', 'en', 'fr', 'es', 'de']) {
  assert.ok(engine.setStyles(catalog, language));
  assert.equal(Object.keys(engine.PRODUCTS).length, catalog.styles.length, language);
  for (const style of catalog.styles) {
    assert.ok(style.sources?.length > 0, style.id);
    for (const variant of [{ key: undefined, set: {} }, ...(style.data.variants || [])]) {
      for (const leaven of variant.leaven ? [variant.leaven] : enabledMethods) {
        const types = leaven === 'diretto' ? Object.keys(engine.YEAST) : ['fresco'];
        for (const yeastType of types) {
          let count = 0;
          for (const setpoint of setpoints) {
            const options = { ...style.data, ...variant.set, ...setpoint, product: style.id, variant: variant.key, leaven, yeastType };
            const message = [language, style.id, variant.key || 'default', leaven, yeastType, (options.bakeMs - startMs) / hour, options.tRoom, options.w, options.oven].join(' ');
            const plan = engine.plan(options);
            if (plan.error) {
              assert.ok(plan.constraint || (options.bakeMs - startMs) / hour <= 12, message + ' ' + plan.error);
              assert.equal(plan.sections, undefined, message);
              assert.equal(plan.timeline, undefined, message);
              const category = plan.constraint || 'short-schedule';
              rejections.set(category, (rejections.get(category) || 0) + 1);
              rejected++;
              continue;
            }
            checkPlan(plan, options, style, message);
            verified++;
            count++;
          }
          assert.ok(count > 0, style.id + ' ' + leaven);
        }
      }
    }
  }
}

engine.setStyles(catalog, 'it');
const plan = (product, hours, extra = {}) => engine.plan({ ...engine.PRODUCTS[product], ...schedule(hours), product, tRoom: 21, ...extra });
for (const style of catalog.styles) {
  for (const leaven of enabledMethods) {
    const tooShort = plan(style.id, 5 / 60, { pieces: 1, pieceW: 500, leaven });
    assert.ok(tooShort.error, style.id + ' ' + leaven + ' accepted 5 minutes');
    assert.equal(tooShort.sections, undefined);
    assert.equal(tooShort.timeline, undefined);
  }
}
const outOfRange = [
  [2.15, { tRoom: 5 }, 'style-rise'],
  [2.15, { tRoom: 5, leaven: 'madre' }, 'starter-dose'],
  [3.5, { tRoom: 17, yeastType: 'secco' }, 'style-rise'],   // more than 2% fresh yeast would be needed
  [2.5, { fridge: true }, 'fridge-duration'],
  [24, { fridge: true, outHours: 0.25 }, 'out-of-fridge-duration'],
  [24, { leaven: 'biga', tPref: 5 }, 'preferment-temperature'],
  [24, { leaven: 'biga', tPref: 30 }, 'preferment-temperature'],
  [40, { leaven: 'poolish' }, 'preferment-duration'],
  [24, { adds: [{ id: 'uova', pct: 300 }] }, 'hydration-composition'],
  [24, { fridge: true, tFridge: 10, adds: [{ id: 'latte', pct: 10 }] }, 'enriched-fridge-temperature'],
];
for (const [hours, options, constraint] of outOfRange) {
  const result = plan('teglia', hours, options);
  assert.equal(result.constraint, constraint, JSON.stringify(options));
  assert.equal(result.sections, undefined);
  assert.equal(result.timeline, undefined);
}
// Same-day teglia, the user's own practice (08/12/2026): 500 g of Petra Pizza HP, about 8 g of fresh yeast
// (1.6%) at 21 °C for this schedule. Dry yeast is a third of the fresh.
// Water outside 4-35 °C: the plan is made again from the dough temperature that water can reach.
const hot = plan('teglia', 8, { tRoom: 35, tFlour: 35, tDough: 18 });
assert.ok(!hot.error && hot.tDough > 25 && hot.warnings[0].startsWith('Cucina calda'));
const cold = plan('teglia', 6, { tRoom: 15, method: 'mano' });
assert.ok(!cold.error && cold.tDough < 24 && cold.warnings[0].startsWith('Cucina fredda'));
assert.ok(cold.sections[0].rows.find(row => row.k === 'water').name.includes('35'));
const teglia = plan('teglia', 4.5, { pieces: 1, pieceW: 820, method: 'planetaria', autolysis: true, yeastType: 'secco' });
const tegliaYeast = teglia.sections[0].rows.find(row => row.k === 'yeast');
assert.ok(tegliaYeast.pct * 3 > 1.5 && tegliaYeast.pct * 3 < 2, 'teglia 4.5 h at 21 °C fresh-equivalent ' + tegliaYeast.pct * 3);
// The user's exact setup (09/12 plan): by hand, no autolysis, 600 g, 15:00 -> 19:30 at 21 °C: ~1.6% fresh.
const own = plan('teglia', 4.5, { pieces: 1, pieceW: 600, method: 'mano', autolysis: false, yeastType: 'secco' });
const ownYeast = own.sections[0].rows.find(row => row.k === 'yeast');
assert.ok(ownYeast.pct * 3 > 1.5 && ownYeast.pct * 3 < 1.7, 'teglia by hand 4.5 h at 21 °C fresh-equivalent ' + ownYeast.pct * 3);
assert.ok(teglia.warnings.some(warning => warning.includes('Teglia in giornata')));
assert.deepEqual(Object.keys(engine.YEAST), ['fresco', 'secco', 'istantaneo']);
const legacy = { pieces: 1, pieceW: 600, method: 'planetaria', autolysis: true, yeastType: 'mastroFornaio' };
assert.deepEqual(plan('teglia', 305 / 60, legacy), plan('teglia', 305 / 60, { ...legacy, yeastType: 'istantaneo' }));
assert.ok(plan('teglia', 8, { w: 170 }).hyd < plan('teglia', 8, { w: 330 }).hyd);
assert.ok(plan('teglia', 24, { fridge: true, tFridge: 0 }).teq < plan('teglia', 24, { fridge: true, tFridge: 4 }).teq);
assert.ok(plan('teglia', 8, { tRoom: 18 }).teq < plan('teglia', 8, { tRoom: 26 }).teq);
assert.ok(engine.suggestedW(80, true)[0] >= engine.suggestedW(72, true)[0]);
const night = plan('teglia', 16, { tNight: 15 });
const constant = plan('teglia', 16);
assert.ok(night.curve.some(point => point.env === 15) && night.curve.some(point => point.env === 21));
assert.ok(night.teq < constant.teq);
assert.match(plan('pane', 12, { tDough: 28 }).timeline.find(step => step.k === 'mix').text, /27-29 °C/);
assert.doesNotMatch(plan('pane', 12, { tDough: 28 }).timeline.find(step => step.k === 'mix').text, /24 °C/);
assert.ok(plan('barese', 6, { leaven: 'madre' }).error);
assert.ok(plan('voltri', 4).error);
const genovese = plan('genovese', 5);
assert.ok(genovese.timeline.find(step => step.k === 'proof').timerMin >= 150);
assert.equal(genovese.timeline.find(step => step.k === 'mix').timerLabel, 'Aggiungi il lievito');
assert.match(plan('pala', 24, { leaven: 'poolish' }).sections[0].rows.find(row => row.k === 'water').name, /°C/);
assert.match(plan('pala', 24, { leaven: 'poolish' }).sections[1].rows.find(row => row.k === 'water').name, /°C/);
assert.equal(plan('piadina', 4).timeline.find(step => step.k === 'preheat').title, 'Scalda la piastra');
assert.doesNotMatch(plan('panbrioche', 24, { variant: 'nanterre', oven: 'ventilato' }).timeline.find(step => step.k === 'bake').text, /abbassa di|riduci di/);
console.log(`${catalog.styles.length} styles, 5 languages, ${verified} valid plans and ${rejected} blocked scenarios.`);
console.log(Object.fromEntries(rejections));
