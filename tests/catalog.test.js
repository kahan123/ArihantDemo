import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { bill, clampsFor, diameter, KINDS, PARTS, partById, readList, search } from '../src/lib/catalog.js';

test('every part has a number, a size, a price and its own id', () => {
  assert.equal(KINDS.length, 18);
  assert.equal(new Set(PARTS.map((p) => p.id)).size, PARTS.length);
  for (const p of PARTS) assert.ok(p.no && p.size && p.paise > 0, JSON.stringify(p));
});

test('every kind has its pictures and its place on the car', () => {
  const car = JSON.parse(readFileSync(new URL('../src/data/car.json', import.meta.url)));
  for (const k of KINDS) {
    assert.ok(car.sold[k.slug], `${k.slug} has no place on the car`);
    for (const end of ['', '-s']) assert.ok(existsSync(new URL(`../public/parts/${k.slug}${end}.webp`, import.meta.url)), `${k.slug}${end}`);
  }
  for (const p of car.pieces) assert.ok(existsSync(new URL(`../public/car/${p.name}.webp`, import.meta.url)), p.name);
});

test('diameters are read out of clamp numbers', () => {
  assert.equal(diameter('TX M05 B06 62 WH'), 62);
  assert.equal(diameter('TV M03 B06 79'), 79);
  assert.equal(diameter('HB-M8-25'), null);
});

test('a measured hose gets the closest clamp of each kind', () => {
  const fits = clampsFor(62);
  assert.equal(fits.length, 3);
  assert.equal(fits[0].part.mm, 62);
  for (const f of clampsFor(1000)) assert.ok(PARTS.filter((p) => p.kind === f.kind.slug).every((p) => p.mm <= f.part.mm));
});

test('search looks at numbers, sizes and names, in any order', () => {
  assert.ok(search('hbm825').some((p) => p.no === 'HB-M8-25'));
  assert.ok(search('swift air').every((p) => p.kind === 'air'));
  assert.ok(search('62 t-bolt').length > 0);
  assert.equal(search('banana').length, 0);
});

test('a pasted list is understood the way people write it', () => {
  const rows = readList('TX M05 B06 62 WH x 10\n25 x HB-M8-25\nOF-8001, 4\nhb-m6-20 3 pcs\nHB-M8-26 x 5');
  assert.deepEqual(rows.map((r) => r.qty), [10, 25, 4, 3, 5]);
  assert.deepEqual(rows.map((r) => !!r.part), [true, true, true, true, false]);
  assert.ok(rows[4].maybe.some((p) => p.no === 'HB-M8-25'));
});

test('bills are exact to the paisa', () => {
  const part = partById('mswdc:J000') || PARTS.find((p) => p.paise % 100);
  const { net, tax, total } = bill([{ part, qty: 3 }]);
  assert.equal(net, part.paise * 3);
  assert.equal(tax, Math.round(net * 0.18));
  assert.equal(total, net + tax);
});
