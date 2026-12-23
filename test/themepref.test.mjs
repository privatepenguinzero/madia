// Theme preference: "Nero OLED" is a switch of the dark look, not a fourth theme. The old value
// ('oled') keeps the user on black.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readLocal, effective } from '../web/src/themepref.js';

test('local: the old oled theme becomes dark with the switch on', () => {
  assert.deepEqual(readLocal('oled', null), { theme: 'dark', oled: true });
  assert.deepEqual(readLocal('light', '1'), { theme: 'light', oled: true });
  assert.deepEqual(readLocal('weird', null), { theme: 'auto', oled: false });
  assert.deepEqual(readLocal(null, null), { theme: 'auto', oled: false });
});

test('effective look follows the device in auto, the switch only when dark', () => {
  assert.equal(effective('auto', true, true), 'oled');
  assert.equal(effective('auto', true, false), 'light');
  assert.equal(effective('dark', false, false), 'dark');
  assert.equal(effective('light', true, true), 'light');
});
