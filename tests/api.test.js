import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import app from '../server/app.js';
import { bill, partById } from '../src/lib/catalog.js';

let server;
let base;
const people = {};
const OIL = 'oil:OF-8001';
const BOLT = 'hex:HB-M8-25';
const ADDRESS = { name: 'Test Garage', address: '1 Workshop Lane', city: 'Rajkot' };

async function call(who, method, path, body) {
  const r = await fetch(base + path, { method, headers: { 'content-type': 'application/json', ...(who && { authorization: `Bearer ${people[who].token}` }) }, body: body && JSON.stringify(body) });
  return { status: r.status, data: await r.json() };
}
const order = (who, lines, more) => call(who, 'POST', '/orders', { ...ADDRESS, ...more, lines: Object.entries(lines).map(([id, qty]) => ({ id, qty })) });
const left = async (who, id) => (await call(who, 'GET', '/stock')).data[id];

before(async () => {
  server = app.listen(0);
  base = `http://localhost:${server.address().port}/api`;
  people.buyer = (await call(null, 'POST', '/auth/demo', { role: 'buyer' })).data;
  people.owner = (await call('buyer', 'POST', '/auth/switch')).data;
});
after(() => { server.close(); setTimeout(() => process.exit(), 200).unref(); });

test('accounts: sign up, sign in, and nobody signs up as the owner', async () => {
  const made = await call(null, 'POST', '/auth/signup', { name: 'Asha', email: 'Asha@shop.test', password: 'long enough', role: 'owner' });
  assert.equal(made.status, 201);
  assert.equal(made.data.user.role, 'buyer');
  assert.equal((await call(null, 'POST', '/auth/signup', { name: 'B', email: 'asha@shop.test', password: 'long enough' })).status, 409);
  assert.equal((await call(null, 'POST', '/auth/signup', { name: 'B', email: 'b@shop.test', password: 'short' })).status, 400);
  assert.equal((await call(null, 'POST', '/auth/login', { email: 'asha@shop.test', password: 'wrong' })).status, 401);
  people.asha = (await call(null, 'POST', '/auth/login', { email: 'asha@shop.test', password: 'long enough' })).data;
  assert.equal('password' in people.asha.user, false);
  assert.equal((await call('asha', 'GET', '/admin/overview')).status, 403);
  assert.equal((await call(null, 'GET', '/orders')).status, 401);
});

test('the server prices the order itself, and takes the parts off the shelf', async () => {
  const had = await left('buyer', OIL);
  const made = await call('buyer', 'POST', '/orders', { ...ADDRESS, total: 1, lines: [{ id: OIL, qty: 3, price: 1 }, { id: BOLT, qty: 10 }] });
  assert.equal(made.status, 201);
  const expected = bill([{ part: partById(OIL), qty: 3 }, { part: partById(BOLT), qty: 10 }]);
  assert.equal(made.data.total, expected.total);
  assert.equal(await left('buyer', OIL), had - 3);
  const [mine] = (await call('buyer', 'GET', '/orders')).data;
  assert.equal(mine.lines.length, 2);
  assert.equal((await call('asha', 'GET', '/orders')).data.length, 0, 'orders are private');
});

test('an order that can’t be filled changes nothing', async () => {
  const had = [await left('buyer', BOLT), await left('buyer', OIL)];
  const answer = await order('buyer', { [BOLT]: 1, [OIL]: 90_000 });
  assert.equal(answer.status, 409);
  assert.equal(answer.data.left, had[1]);
  assert.deepEqual([await left('buyer', BOLT), await left('buyer', OIL)], had, 'the bolt went back too');
  assert.equal((await order('buyer', {})).status, 400);
  assert.equal((await order('buyer', { [OIL]: 1.5 })).status, 400);
  assert.equal((await order('buyer', { 'made:up': 1 })).status, 400);
  assert.equal((await order('buyer', { [OIL]: 1 }, { city: '' })).status, 400);
});

test('thirty people want the last ten: ten get one', async () => {
  const id = 'fuel:FF-PET-SM';
  const stock = await left('buyer', id);
  await call('owner', 'PATCH', '/admin/stock', { id, add: 10 - stock });
  assert.equal(await left('buyer', id), 10);
  const answers = await Promise.all(Array.from({ length: 30 }, () => order('buyer', { [id]: 1 })));
  assert.equal(answers.filter((a) => a.status === 201).length, 10);
  assert.equal(await left('buyer', id), 0);
});

test('orders move one step at a time, and cancelling refills the shelf', async () => {
  const made = (await order('buyer', { [BOLT]: 4 })).data;
  const had = await left('buyer', BOLT);
  const step = (status) => call('owner', 'PATCH', `/admin/orders/${made.id}`, { status });
  assert.equal((await step('Delivered')).status, 409);
  assert.equal((await step('Packed')).data.status, 'Packed');
  assert.equal((await step('Cancelled')).data.status, 'Cancelled');
  assert.equal(await left('buyer', BOLT), had + 4);
  assert.equal((await step('Cancelled')).status, 409, 'not twice');
  assert.equal(await left('buyer', BOLT), had + 4);
  assert.equal((await call('buyer', 'PATCH', `/admin/orders/${made.id}`, { status: 'Packed' })).status, 403);
});

test('the cart follows the account', async () => {
  await call('asha', 'PUT', '/me/lists', { cart: { [OIL]: 2, 'made:up': 4, [BOLT]: -1 }, wishlist: [BOLT, 'nonsense'] });
  const { data } = await call('asha', 'GET', '/me');
  assert.deepEqual(data.cart, { [OIL]: 2 });
  assert.deepEqual(data.wishlist, [BOLT]);
});

test('questions reach the owner of that shop only', async () => {
  await call('buyer', 'POST', '/enquiries', { name: 'Asha', contact: '123', topic: 'Bulk price', message: 'For 500 clamps?' });
  assert.equal((await call(null, 'POST', '/enquiries', { name: 'x', contact: '', message: 'y' })).status, 400);
  const list = (await call('owner', 'GET', '/admin/enquiries')).data;
  const mine = list.find((e) => e.message === 'For 500 clamps?');
  assert.equal((await call('owner', 'PATCH', `/admin/enquiries/${mine.id}`, { answered: true })).data.answered, true);
  people.other = (await call(null, 'POST', '/auth/demo', { role: 'owner' })).data;
  assert.equal((await call('other', 'PATCH', `/admin/enquiries/${mine.id}`, {})).status, 404);
  assert.ok(!(await call('other', 'GET', '/admin/orders')).data.some((o) => o.details.name === 'Test Garage'), 'demo shops are separate');
});

test('the owner’s numbers come from the orders', async () => {
  const { data } = await call('owner', 'GET', '/admin/overview');
  assert.equal(data.daily.length, 30);
  assert.ok(data.totals.sales > 0 && data.kinds.length > 5 && data.top.length === 6);
  const made = (await order('buyer', { [BOLT]: 1 })).data;
  const later = (await call('owner', 'GET', '/admin/overview')).data;
  assert.equal(later.totals.sales - data.totals.sales, made.total);
  assert.equal(later.totals.open, data.totals.open + 1);
});
