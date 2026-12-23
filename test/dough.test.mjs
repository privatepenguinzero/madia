// The hero dough grows with the rise: 0.62 at the start, 1.14 when the curve is full, never outside.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { doughScale } from '../web/src/app/dough.js';

test('dough scale follows the rise and stays in range', () => {
  assert.equal(doughScale(0), 0.62);
  assert.equal(doughScale(1), 1.14);
  assert.equal(doughScale(2), 1.14);
  assert.equal(doughScale(-1), 0.62);
  assert.equal(doughScale(null), 0.62);
});
