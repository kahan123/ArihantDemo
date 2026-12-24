import bcrypt from 'bcryptjs';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { bill, partById } from '../src/lib/catalog.js';
import { one, query, transaction } from './db.js';
import { fillDemo, openShop } from './shops.js';

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '60kb' }));
app.use((req, res, next) => {
  req.body ??= {};
  res.set('Cache-Control', 'no-store');
  next();
});

/** An error the visitor may read. */
const fail = (status, message, extra) => Object.assign(new Error(message), { status, extra });
const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const isId = (v) => typeof v === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
const slowly = rateLimit({ windowMs: 60_000, limit: 15, message: { message: 'Too many tries. Wait a minute, then try again.' } });
app.use('/api', rateLimit({ windowMs: 5 * 60_000, limit: 1500, message: { message: 'Too many requests. Wait a few minutes.' } }));

// ---------------------------------------------------------------- accounts
let key;
const secret = async () => (key ||= process.env.JWT_SECRET || (await one("SELECT value FROM secrets WHERE name = 'jwt'")).value);
const USER = 'SELECT u.*, s.is_demo, s.name AS shop FROM users u JOIN shops s ON s.id = u.shop_id';
const show = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, is_demo: u.is_demo, cart: u.cart, wishlist: u.wishlist, details: u.details });
const session = async (id) => {
  const user = await one(`${USER} WHERE u.id = $1`, [id]);
  return { token: jwt.sign({ id }, await secret(), { expiresIn: user.is_demo ? '2d' : '30d' }), user: show(user) };
};

/** The shop real accounts belong to. Made on first use. */
let mainShop;
const main = async () => (mainShop ||= (await one('SELECT id FROM shops WHERE NOT is_demo ORDER BY created_at LIMIT 1'))?.id || (await transaction((q) => openShop(q, 'Arihant Auto Mobiles'))).id);

const emailOf = (value) => {
  const email = text(value, 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw fail(400, 'That email address doesn’t look right.');
  return email;
};

app.post('/api/auth/signup', slowly, async (req, res) => {
  const name = text(req.body.name, 80);
  const email = emailOf(req.body.email);
  const { password } = req.body;
  if (!name) throw fail(400, 'Tell us your name.');
  if (typeof password !== 'string' || password.length < 8 || password.length > 72) throw fail(400, 'Use 8 to 72 characters for the password.');
  if (await one('SELECT 1 FROM users WHERE email = $1', [email])) throw fail(409, 'There is already an account with this email. Sign in instead.');
  const user = await one('INSERT INTO users (shop_id, name, email, password) VALUES ($1, $2, $3, $4) RETURNING id', [await main(), name, email, await bcrypt.hash(password, 10)]);
  res.status(201).json(await session(user.id));
});

const nobody = bcrypt.hashSync('nobody', 10); // so a wrong email takes as long as a wrong password
app.post('/api/auth/login', slowly, async (req, res) => {
  const user = await one('SELECT id, password FROM users WHERE email = $1', [emailOf(req.body.email)]);
  const right = await bcrypt.compare(String(req.body.password || ''), user?.password || nobody);
  if (!user || !right) throw fail(401, 'That email and password don’t match.');
  res.json(await session(user.id));
});

/** A shop of your own to try things in, as its owner or as a customer. Gone after two days. */
app.post('/api/auth/demo', slowly, async (req, res) => {
  await query("DELETE FROM shops WHERE is_demo AND created_at < now() - interval '2 days'");
  const id = await transaction(async (q) => {
    const shop = await openShop(q, 'Demo shop', true);
    await fillDemo(q, shop.id);
    const [owner] = await q("INSERT INTO users (shop_id, name, role) VALUES ($1, 'Demo owner', 'owner') RETURNING id", [shop.id]);
    const [buyer] = await q("INSERT INTO users (shop_id, name) VALUES ($1, 'Demo customer') RETURNING id", [shop.id]);
    return (req.body.role === 'owner' ? owner : buyer).id;
  });
  res.status(201).json(await session(id));
});

async function signedIn(req, res, next) {
  let id;
  try {
    ({ id } = jwt.verify((req.headers.authorization || '').replace(/^Bearer /, ''), await secret(), { algorithms: ['HS256'] }));
  } catch {
    throw fail(401, 'Sign in to continue.');
  }
  req.user = await one(`${USER} WHERE u.id = $1`, [id]);
  if (!req.user) throw fail(401, 'That account no longer exists.');
  next();
}
const owner = (req, res, next) => {
  if (req.user.role !== 'owner') throw fail(403, 'Only the shop owner can do that.');
  next();
};

app.get('/api/me', signedIn, (req, res) => res.json(show(req.user)));
/** In the demo: step to the other side of the counter. */
app.post('/api/auth/switch', signedIn, async (req, res) => {
  if (!req.user.is_demo) throw fail(403, 'Only the demo can switch sides.');
  const other = await one('SELECT id FROM users WHERE shop_id = $1 AND role <> $2 LIMIT 1', [req.user.shop_id, req.user.role]);
  res.json(await session(other.id));
});
/** The cart and the wish list follow the account, so a list made on the phone is there on the computer. */
app.put('/api/me/lists', signedIn, async (req, res) => {
  const cart = Object.fromEntries(Object.entries(req.body.cart || {}).filter(([id, n]) => partById(id) && Number.isInteger(n) && n > 0 && n < 100_000).slice(0, 400));
  const wishlist = (Array.isArray(req.body.wishlist) ? req.body.wishlist : []).filter((id) => partById(id)).slice(0, 400);
  await query('UPDATE users SET cart = $2, wishlist = $3 WHERE id = $1', [req.user.id, JSON.stringify(cart), JSON.stringify(wishlist)]);
  res.json({ ok: true });
});

// ---------------------------------------------------------------- shopping
app.get('/api/health', async (req, res) => {
  await one('SELECT 1');
  res.json({ ok: true });
});

/** How many of each part are left. Visitors without an account see the main shop. */
app.get('/api/stock', async (req, res) => {
  let shop;
  if (req.headers.authorization) await signedIn(req, res, () => { shop = req.user.shop_id; });
  const rows = await query('SELECT part_id, qty FROM stock WHERE shop_id = $1', [shop || (await main())]);
  res.json(Object.fromEntries(rows.map((r) => [r.part_id, r.qty])));
});

app.post('/api/orders', signedIn, async (req, res) => {
  const { user, body } = req;
  const wanted = new Map();
  for (const l of Array.isArray(body.lines) ? body.lines.slice(0, 200) : []) {
    const part = partById(l?.id);
    const qty = Number(l?.qty);
    if (!part || !Number.isInteger(qty) || qty < 1 || qty > 99_999) throw fail(400, 'One of the parts in the order isn’t right. Refresh and try again.');
    wanted.set(part.id, { part, qty: qty + (wanted.get(part.id)?.qty || 0) });
  }
  if (!wanted.size) throw fail(400, 'The order is empty.');
  const details = { name: text(body.name, 80), phone: text(body.phone, 20), address: text(body.address, 200), city: text(body.city, 60), pin: text(body.pin, 10), gstin: text(body.gstin, 20).toUpperCase(), job: text(body.job, 120) };
  if (!details.name || !details.address || !details.city) throw fail(400, 'Fill in a name, an address and a city.');

  const items = [...wanted.values()].sort((a, b) => a.part.id.localeCompare(b.part.id)); // always the same order, so two buyers can't wait for each other
  const { net, tax, total } = bill(items); // the prices come from our own catalogue, never from the browser
  const order = await transaction(async (q) => {
    for (const { part, qty } of items) {
      const [taken] = await q('UPDATE stock SET qty = qty - $3 WHERE shop_id = $1 AND part_id = $2 AND qty >= $3 RETURNING qty', [user.shop_id, part.id, qty]);
      if (taken) continue;
      const [left] = await q('SELECT qty FROM stock WHERE shop_id = $1 AND part_id = $2', [user.shop_id, part.id]);
      throw fail(409, left?.qty ? `Only ${left.qty} of ${part.no} left.` : `${part.no} is sold out.`, { part: part.id, left: left?.qty || 0 });
    }
    const [row] = await q('INSERT INTO orders (shop_id, user_id, details, net, tax, total) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *', [user.shop_id, user.id, JSON.stringify(details), net, tax, total]);
    for (const { part, qty } of items) await q('INSERT INTO order_lines VALUES ($1, $2, $3, $4, $5, $6, $7)', [row.id, part.id, part.no, part.kind, part.size, part.paise, qty]);
    await q("UPDATE users SET cart = '{}', details = $2 WHERE id = $1", [user.id, JSON.stringify(details)]);
    return row;
  });
  res.status(201).json(order);
});

const withLines = (where) => `SELECT o.*, (SELECT json_agg(l ORDER BY l.part_no) FROM order_lines l WHERE l.order_id = o.id) AS lines FROM orders o WHERE ${where} ORDER BY o.created_at DESC LIMIT 100`;
app.get('/api/orders', signedIn, async (req, res) => res.json(await query(withLines('o.user_id = $1'), [req.user.id])));

app.post('/api/enquiries', slowly, async (req, res) => {
  let shop;
  if (req.headers.authorization) await signedIn(req, res, () => { shop = req.user.shop_id; });
  const e = { name: text(req.body.name, 80), contact: text(req.body.contact, 120), topic: text(req.body.topic, 60) || 'Question', message: text(req.body.message, 1000) };
  if (!e.name || !e.contact || !e.message) throw fail(400, 'Fill in your name, how to reach you, and your question.');
  await query('INSERT INTO enquiries (shop_id, name, contact, topic, message) VALUES ($1, $2, $3, $4, $5)', [shop || (await main()), e.name, e.contact, e.topic, e.message]);
  res.status(201).json({ ok: true });
});

// ---------------------------------------------------------------- behind the counter
const admin = express.Router();
app.use('/api/admin', signedIn, owner, admin);

admin.get('/overview', async (req, res) => {
  const shop = [req.user.shop_id];
  const [totals, daily, kinds, top, low] = await Promise.all([
    one(`SELECT COALESCE(sum(total) FILTER (WHERE created_at > now() - interval '30 days' AND status <> 'Cancelled'), 0)::int AS sales,
                COALESCE(sum(total) FILTER (WHERE created_at BETWEEN now() - interval '60 days' AND now() - interval '30 days' AND status <> 'Cancelled'), 0)::int AS before,
                count(*) FILTER (WHERE status IN ('New', 'Packed'))::int AS open,
                count(DISTINCT details->>'name') FILTER (WHERE created_at > now() - interval '30 days')::int AS buyers
         FROM orders WHERE shop_id = $1`, shop),
    query(`SELECT to_char(d, 'YYYY-MM-DD') AS day, COALESCE(sum(o.total), 0)::int AS total
           FROM generate_series(current_date - 29, current_date, interval '1 day') AS d
           LEFT JOIN orders o ON o.shop_id = $1 AND o.created_at::date = d::date AND o.status <> 'Cancelled' GROUP BY d ORDER BY d`, shop),
    query(`SELECT l.kind, sum(l.price * l.qty)::int AS total FROM order_lines l JOIN orders o ON o.id = l.order_id
           WHERE o.shop_id = $1 AND o.status <> 'Cancelled' GROUP BY l.kind ORDER BY total DESC`, shop),
    query(`SELECT l.part_id, l.part_no, l.kind, sum(l.qty)::int AS qty FROM order_lines l JOIN orders o ON o.id = l.order_id
           WHERE o.shop_id = $1 AND o.status <> 'Cancelled' GROUP BY 1, 2, 3 ORDER BY qty DESC LIMIT 6`, shop),
    one('SELECT count(*)::int AS count FROM stock WHERE shop_id = $1 AND qty < low', shop),
  ]);
  res.json({ totals: { ...totals, low: low.count }, daily, kinds, top });
});

admin.get('/orders', async (req, res) => res.json(await query(withLines('o.shop_id = $1'), [req.user.shop_id])));

const NEXT = { New: ['Packed', 'Cancelled'], Packed: ['Shipped', 'Cancelled'], Shipped: ['Delivered'], Delivered: [], Cancelled: [] };
admin.patch('/orders/:id', async (req, res) => {
  const { status } = req.body;
  const changed = await transaction(async (q) => {
    const [order] = isId(req.params.id) ? await q('SELECT * FROM orders WHERE id = $1 AND shop_id = $2 FOR UPDATE', [req.params.id, req.user.shop_id]) : [];
    if (!order) throw fail(404, 'That order no longer exists.');
    if (!NEXT[order.status].includes(status)) throw fail(409, `An order that is ${order.status.toLowerCase()} can’t become ${text(status, 20).toLowerCase() || 'that'}.`);
    if (status === 'Cancelled') await q('UPDATE stock s SET qty = s.qty + l.qty FROM order_lines l WHERE l.order_id = $1 AND s.shop_id = $2 AND s.part_id = l.part_id', [order.id, order.shop_id]);
    return (await q('UPDATE orders SET status = $2 WHERE id = $1 RETURNING *', [order.id, status]))[0];
  });
  res.json(changed);
});

admin.get('/stock', async (req, res) => res.json(await query('SELECT part_id, qty, low FROM stock WHERE shop_id = $1 ORDER BY (qty < low) DESC, qty', [req.user.shop_id])));
admin.patch('/stock', async (req, res) => {
  const add = Number(req.body.add);
  if (!partById(req.body.id) || !Number.isInteger(add) || Math.abs(add) > 100_000) throw fail(400, 'That amount isn’t right.');
  const row = await one('UPDATE stock SET qty = GREATEST(0, qty + $3) WHERE shop_id = $1 AND part_id = $2 RETURNING part_id, qty, low', [req.user.shop_id, req.body.id, add]);
  res.json(row);
});

admin.get('/enquiries', async (req, res) => res.json(await query('SELECT * FROM enquiries WHERE shop_id = $1 ORDER BY answered, created_at DESC LIMIT 100', [req.user.shop_id])));
admin.patch('/enquiries/:id', async (req, res) => {
  const row = isId(req.params.id) && (await one('UPDATE enquiries SET answered = $3 WHERE id = $1 AND shop_id = $2 RETURNING *', [req.params.id, req.user.shop_id, req.body.answered !== false]));
  if (!row) throw fail(404, 'That question no longer exists.');
  res.json(row);
});

app.use('/api', (req, res) => res.status(404).json({ message: 'There is nothing at this address.' }));
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ message: status >= 500 ? 'Something broke on our side. Try again.' : error.message, ...error.extra });
});

export default app;
