// Orari: each step shows one short line; the full text opens on tap.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stepSummary } from '../web/src/app/summary.js';

test('first sentence of the step text', () => {
  assert.equal(stepSummary('Coperto, 3 h 50 min. Volume +50-80%, bolle ai lati.'), 'Coperto, 3 h 50 min.');
});
test('a text with no full stop stays whole', () => {
  assert.equal(stepSummary('Forma i panetti a mano'), 'Forma i panetti a mano');
});
test('a long sentence is cut at a space with an ellipsis', () => {
  const long = 'Punta a quindici diciotto ore di lievitazione complessiva tra puntata e appretto con i tempi indicativi che La Madia calcola per la tua cucina e per la farina che usi oggi';
  const s = stepSummary(long);
  assert.ok(s.length <= 91, s.length);
  assert.ok(s.endsWith('…'));
  assert.ok(long.startsWith(s.slice(0, -1)));
  assert.ok(!s.slice(0, -1).endsWith(' '));
});
test('empty text', () => {
  assert.equal(stepSummary(''), '');
  assert.equal(stepSummary(undefined), '');
});
test('a decimal number does not end the sentence', () => {
  assert.equal(stepSummary('Aggiungi 2.5 g di sale. Poi impasta.'), 'Aggiungi 2.5 g di sale.');
});
