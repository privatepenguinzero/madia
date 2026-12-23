import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanStarter, conflicts, makeBackup, mergeBackup, readBackup, writeAll } from '../web/src/backupfile.js';

const clean = { item: (k, x) => (x && typeof x.id === 'string' ? x : null), flours: (l) => (Array.isArray(l) ? l.filter((f) => f && f.id) : []), favs: (l) => (Array.isArray(l) ? l : []), correction: (c) => Number(c) || 0 };
const data = (o = {}) => ({ recipes: [], runs: [], activeId: null, starter: null, flours: [], favs: [], correction: 0, settings: {}, ...o });
const read = (d) => readBackup(JSON.stringify(makeBackup(d, 0)), clean);

test('a backup comes back the same', () => {
  const d = data({ recipes: [{ id: 'c1', name: 'Pizza' }], runs: [{ id: 'r1', status: 'done', created: 1 }], activeId: null, flours: [{ id: 'mia-1' }], favs: ['x'], correction: -10, settings: { 'madia.units': 'F' } });
  assert.deepEqual(read(d), { data: d, skipped: 0 });
  assert.equal(conflicts(d, read(d).data), false);
  assert.deepEqual(mergeBackup(d, read(d).data, 'file'), d);
});

test('other files are refused', () => {
  for (const t of ['', '<html>', 'null', '[]', '{}', '{"app":"altro","v":1,"data":{}}', '{"app":"la-madia","v":1}']) assert.throws(() => readBackup(t, clean), /bad/, t);
  assert.throws(() => readBackup('{"app":"la-madia","v":2,"data":{}}', clean), /newer/);
});

test('broken items are skipped and counted, the good ones stay', () => {
  const r = read({ recipes: [{ id: 'c1' }, null, { name: 'no id' }], runs: 'x', flours: [{ id: 'f' }, 3], settings: { 'madia.theme': '"><img>', 'madia.session': 'x', 'madia.clock': '12' } });
  assert.deepEqual(r.data.recipes, [{ id: 'c1' }]);
  assert.equal(r.skipped, 3);
  assert.deepEqual(r.data.settings, { 'madia.clock': '12' });
});

test('merge never drops what is on the device; prefer decides the shared ones', () => {
  const dev = data({ recipes: [{ id: 'c1', name: 'mia' }, { id: 'c2' }], correction: 5 }), file = data({ recipes: [{ id: 'c1', name: 'file' }, { id: 'c3' }], correction: 10 });
  assert.equal(conflicts(dev, file), true);
  const name = (p) => mergeBackup(dev, file, p).recipes.find((x) => x.id === 'c1').name;
  assert.equal(name('mine'), 'mia'); assert.equal(name('file'), 'file');
  assert.deepEqual(mergeBackup(dev, file, 'mine').recipes.map((x) => x.id), ['c3', 'c2', 'c1']);
  assert.equal(mergeBackup(dev, data(), 'file').correction, 5);
});

test('a guide in progress here is kept, another one in the file is stopped', () => {
  const dev = data({ runs: [{ id: 'r1', status: 'running', created: 2, idx: 3 }], activeId: 'r1' });
  const file = data({ runs: [{ id: 'r1', status: 'running', created: 2, idx: 0 }, { id: 'r0', status: 'running', created: 1 }], activeId: 'r0' });
  const m = mergeBackup(dev, file, 'file');
  assert.equal(m.activeId, 'r1');
  assert.equal(m.runs[0].idx, 3);
  assert.equal(m.runs[1].status, 'stopped');
  assert.equal(mergeBackup(data(), file, 'file').activeId, 'r0');
});

test('starter: only well-formed values', () => {
  const x = '"><img src=x onerror=alert(1)>';
  const s = cleanStarter({ on: true, type: x, use: x, times: [x, '08:00', '99:99'], fridgeTime: x, fridgeDays: x, temp: x, log: [{ t: 5, r: x }, { t: x }], obs: [{ t: 1, k: 1, h: x }], create: { start: 5, type: 'licoli', done: { 0: true, [x]: true }, timer: { label: x } } });
  assert.ok(!JSON.stringify(s).includes('<img'));
  assert.deepEqual(s.times, ['08:00']);
  assert.equal(s.log.length, 1);
  assert.deepEqual(s.create.done, { 0: true });
  assert.equal(cleanStarter({ on: false }), null);
});

test('storage full: everything goes back as it was', () => {
  const m = new Map([['a', '1']]);
  const store = { getItem: (k) => m.get(k) ?? null, removeItem: (k) => m.delete(k), setItem: (k, v) => { if (v === 'big') throw new Error('quota'); m.set(k, v); } };
  assert.throws(() => writeAll(store, [['a', '2'], ['b', '3'], ['c', 'big']]));
  assert.deepEqual([...m], [['a', '1']]);
});
