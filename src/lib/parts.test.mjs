import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_MM, MIN_MM, PARTS, SIZED, around, diameter, find, readOrder, totals } from './parts.js';

test('every part has its own id, a number and a price', () => { assert.equal(new Set(PARTS.map((p) => p.id)).size, PARTS.length); for (const p of PARTS) { assert.ok(p.price > 0 && Number.isFinite(p.price), p.id); assert.ok(p.no && p.no !== 'N/A', p.id); } });
test('diameters come out of part numbers', () => { assert.equal(diameter('TX M05 B06 62 WH'), 62); assert.equal(diameter('TV M03 B10 120.66'), 120.66); assert.equal(diameter('HB-M6-20'), null); assert.equal(SIZED.length, PARTS.filter((p) => ['tbolt', 'sltb', 'vtb'].includes(p.family)).length); assert.ok(MIN_MM >= 20 && MAX_MM <= 350); });
test('the closest size is really the closest', () => { for (const mm of [24, 61.3, 100, 144, 250, 316]) for (const a of around(mm)) for (const p of SIZED.filter((x) => x.family === a.family.id)) assert.ok(Math.abs(p.mm - mm) >= Math.abs(a.part.mm - mm) - 1e-9); });
test('reads orders the way people write them', () => {
  const r = readOrder('TX M05 B06 62 WH x 10\n25 x HB-M8-25\ntx-m05-b06 100, 4\nFB-M8-35 12 pcs\nHB-M6-20\n\nWP M01 B01 J11 × 3');
  assert.deepEqual(r.map((x) => [x.part?.no, x.qty]), [['TX M05 B06 62 WH', 10], ['HB-M8-25', 25], ['TX M05 B06 100 WH', 4], ['FB-M8-35', 12], ['HB-M6-20', 1], ['WP M01 B01 J11 WH', 3]]);
});
test('an unknown number gets suggestions, never a guess', () => { const [r] = readOrder('HB-M8-26 x 5'); assert.equal(r.part, null); assert.equal(r.qty, 5); assert.ok(r.maybe.some((p) => p.no === 'HB-M8-25')); assert.equal(readOrder('????')[0].part, null); });
test('search finds by number, size and name', () => { assert.ok(find('m8 25').length); assert.ok(find('62 mm').every((p) => p.size.includes('62'))); assert.ok(find('stainless').filter((p) => p.family === 'sswd').length > 50); assert.equal(find('zzzz').length, 0); });
test('money is counted in paise', () => { const t = totals([{ part: { price: 0.1 }, qty: 3 }, { part: { price: 279.4 }, qty: 7 }]); assert.equal(t.net, 1956.1); assert.equal(t.tax, 352.1); assert.equal(t.all, 2308.2); });
