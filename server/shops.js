/** Makes a shop: its stock, and for a demo also two months of orders. */
import { PARTS, bill } from '../src/lib/catalog.js';
import { insertMany } from './db.js';

const DAY = 86_400_000;

/** Numbers that look random but are the same every time. */
function dice(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export async function openShop(q, name, isDemo = false) {
  const [shop] = await q('INSERT INTO shops (name, is_demo) VALUES ($1, $2) RETURNING *', [name, isDemo]);
  const roll = dice(7);
  await insertMany(q, 'stock', { shop_id: 'uuid', part_id: 'text', qty: 'int', low: 'int' },
    PARTS.map((p) => ({ shop_id: shop.id, part_id: p.id, qty: roll() < 0.05 ? Math.floor(roll() * 15) : 40 + Math.floor(roll() * 400), low: 20 })));
  return shop;
}

const BUYERS = [
  ['Sharma Garage', 'Rajkot'], ['Patel Motors', 'Ahmedabad'], ['Highway Truck Care', 'Surat'], ['City Car Clinic', 'Vadodara'], ['Turbo Works', 'Pune'],
  ['Joshi Auto Repair', 'Jamnagar'], ['Metro Fleet Services', 'Mumbai'], ['Green Valley Tractors', 'Nashik'],
];
const NOTES = [
  ['Bulk price', 'Can you do a better price for 500 T-bolt clamps, 62 mm?'],
  ['Custom part', 'We need name badges in stainless steel for 40 vans. How long does that take?'],
  ['Delivery', 'Is it possible to collect the order in Rajkot on Saturday?'],
];

export async function fillDemo(q, shopId, now = Date.now()) {
  const roll = dice(42);
  const orders = [];
  const lines = [];
  for (let d = 59; d >= 0; d--) {
    const day = now - d * DAY;
    const busy = new Date(day).getDay() === 0 ? 0 : 1 + Math.floor(roll() * 2.4);
    for (let n = 0; n < busy; n++) {
      const [name, city] = BUYERS[Math.floor(roll() * BUYERS.length)];
      const picked = new Map();
      for (let i = 0; i < 1 + Math.floor(roll() * 4); i++) picked.set(PARTS[Math.floor(roll() ** 1.4 * PARTS.length)], [2, 5, 10, 10, 20, 25, 50][Math.floor(roll() * 7)]);
      const items = [...picked].map(([part, qty]) => ({ part, qty }));
      const status = d > 5 ? (roll() < 0.04 ? 'Cancelled' : 'Delivered') : d > 2 ? 'Shipped' : d > 0 ? 'Packed' : 'New';
      const { net, tax, total } = bill(items);
      orders.push({ shop_id: shopId, status, details: { name, city, phone: '', address: 'Workshop address', pin: '', job: '' }, net, tax, total, created_at: new Date(Math.min(now - 20 * 60_000, day - roll() * DAY * 0.4)).toISOString() });
      lines.push(items);
    }
  }
  const saved = await insertMany(q, 'orders', { shop_id: 'uuid', status: 'text', details: 'jsonb', net: 'int', tax: 'int', total: 'int', created_at: 'timestamptz' }, orders);
  // Postgres gives the rows back in the order they went in, so the two lists line up.
  await insertMany(q, 'order_lines', { order_id: 'uuid', part_id: 'text', part_no: 'text', kind: 'text', size: 'text', price: 'int', qty: 'int' },
    saved.flatMap((o, i) => lines[i].map(({ part, qty }) => ({ order_id: o.id, part_id: part.id, part_no: part.no, kind: part.kind, size: part.size, price: part.paise, qty }))));
  await insertMany(q, 'enquiries', { shop_id: 'uuid', name: 'text', contact: 'text', topic: 'text', message: 'text', created_at: 'timestamptz' },
    NOTES.map(([topic, message], i) => ({ shop_id: shopId, name: BUYERS[i * 2][0], contact: 'by phone', topic, message, created_at: new Date(now - (i + 0.3) * DAY).toISOString() })));
}
