// Texts that quote the engine's numbers must match them, and every string has its translations.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import * as E from '../web/src/engine.js';

test('guide autolysis step matches the model', () => {
  const src = fs.readFileSync(new URL('../web/src/engine.js', import.meta.url), 'utf8');
  const min = Math.round(E.MODEL.AUTOLYSIS_H * 60);
  assert.match(src, new RegExp(`lascia riposare ${min} minuti`));
  assert.match(src, new RegExp(`'autolysis'\\) \\{ st\\.timerMin = ${min};`));
});

test('dry yeast is a third of the fresh (Italian rule, packets 7 g for 25 g)', () => {
  assert.equal(E.YEAST.secco.f, 1 / 3);
  assert.equal(E.YEAST.istantaneo.f, 1 / 3);
});

test('no hard-coded explanation left in index.html', () => {
  const html = fs.readFileSync(new URL('../web/index.html', import.meta.url), 'utf8');
  assert.match(html, /<div class="prose" id="howBody"><\/div>/);
});

test('translations complete', () => {
  const out = execFileSync('node', [new URL('../scripts/i18n.mjs', import.meta.url).pathname, 'check'], { encoding: 'utf8' });
  for (const line of out.trim().split('\n')) assert.match(line, /0 missing, 0 unused, 0 placeholder mismatches/, line);
});
