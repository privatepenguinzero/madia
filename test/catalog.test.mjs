// The catalogue in data/ is the only copy of flours and styles: it must be whole and usable.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import FLOURS from '../web/src/flours-seed.js';
import SET from '../web/src/styles-seed.js';
import * as E from '../web/src/engine.js';

test('flours: none lost, unique ids, sane W, safe links', () => {
  assert.ok(FLOURS.length >= 1115, `${FLOURS.length} flours`);
  assert.equal(new Set(FLOURS.map((f) => f.id)).size, FLOURS.length);
  for (const f of FLOURS) {
    assert.match(f.id, /^[\w.:-]+$/);
    assert.ok(f.m && f.n, f.id);
    assert.ok(f.w[0] >= 50 && f.w[0] <= f.w[1] && f.w[1] <= 500, `${f.id}: W ${f.w}`);
    assert.equal(typeof f.official, 'boolean', f.id);
    if (f.src) assert.match(f.src, /^https?:\/\//, f.id);
  }
});

test('styles: all published ones, accepted by the engine', () => {
  assert.ok(SET.styles.length >= 27);
  assert.equal(SET.categories.length, 4);
  for (const s of SET.styles) assert.equal(s.status, 'published', s.id);
  assert.ok(E.setStyles(SET));
  assert.equal(Object.keys(E.PRODUCTS).length, SET.styles.length);
});
