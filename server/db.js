/** PostgreSQL. With DATABASE_URL it is a real server; without it, the same Postgres runs inside this process (PGlite). */
const SCHEMA = `
CREATE TABLE secrets (name text PRIMARY KEY, value text NOT NULL);
INSERT INTO secrets VALUES ('jwt', gen_random_uuid()::text || gen_random_uuid()::text);

CREATE TABLE shops (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  is_demo    boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id    uuid NOT NULL REFERENCES shops ON DELETE CASCADE,
  name       text NOT NULL,
  email      text UNIQUE,
  password   text,
  role       text NOT NULL DEFAULT 'buyer' CHECK (role IN ('buyer', 'owner')),
  cart       jsonb NOT NULL DEFAULT '{}',
  wishlist   jsonb NOT NULL DEFAULT '[]',
  details    jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE stock (
  shop_id    uuid NOT NULL REFERENCES shops ON DELETE CASCADE,
  part_id    text NOT NULL,
  qty        int NOT NULL CHECK (qty >= 0),
  low        int NOT NULL DEFAULT 20,
  PRIMARY KEY (shop_id, part_id)
);

CREATE TABLE orders (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id    uuid NOT NULL REFERENCES shops ON DELETE CASCADE,
  user_id    uuid REFERENCES users ON DELETE SET NULL,
  number     serial,
  status     text NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Packed', 'Shipped', 'Delivered', 'Cancelled')),
  details    jsonb NOT NULL,
  net        int NOT NULL,
  tax        int NOT NULL,
  total      int NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON orders (shop_id, created_at);

CREATE TABLE order_lines (
  order_id   uuid NOT NULL REFERENCES orders ON DELETE CASCADE,
  part_id    text NOT NULL,
  part_no    text NOT NULL,
  kind       text NOT NULL,
  size       text NOT NULL,
  price      int NOT NULL,
  qty        int NOT NULL CHECK (qty > 0),
  PRIMARY KEY (order_id, part_id)
);

CREATE TABLE enquiries (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id    uuid NOT NULL REFERENCES shops ON DELETE CASCADE,
  name       text NOT NULL,
  contact    text NOT NULL,
  topic      text NOT NULL,
  message    text NOT NULL,
  answered   boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
`;

let ready;
const database = () => (ready ||= open());
export const query = async (sql, params) => (await database()).query(sql, params);
export const one = async (sql, params) => (await query(sql, params))[0] || null;
/** Either everything in `work` happens, or nothing does. */
export const transaction = async (work) => (await database()).transaction(work);

async function open() {
  const db = process.env.DATABASE_URL ? await openServer(process.env.DATABASE_URL) : await openInMemory();
  await db.transaction(async (q) => {
    await q('SELECT pg_advisory_xact_lock(20260102)');
    const [{ exists }] = await q("SELECT to_regclass('public.enquiries') IS NOT NULL AS exists");
    if (!exists) for (const statement of SCHEMA.split(/;\s*\n/)) if (statement.trim()) await q(statement);
  });
  return db;
}

async function openServer(connectionString) {
  const { default: pg } = await import('pg');
  const pool = new pg.Pool({ connectionString, max: 5, idleTimeoutMillis: 10_000 });
  return {
    query: async (sql, params) => (await pool.query(sql, params)).rows,
    async transaction(work) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await work(async (sql, params) => (await client.query(sql, params)).rows);
        await client.query('COMMIT');
        return result;
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },
  };
}

async function openInMemory() {
  const { PGlite } = await import('@electric-sql/pglite');
  const lite = await PGlite.create();
  return {
    query: async (sql, params) => (await lite.query(sql, params)).rows,
    transaction: (work) => lite.transaction((tx) => work(async (sql, params) => (await tx.query(sql, params)).rows)),
  };
}

/** Many rows in one query. `columns` maps each name to its Postgres type. */
export async function insertMany(q, table, columns, rows) {
  if (!rows.length) return [];
  const names = Object.keys(columns).join(', ');
  const types = Object.entries(columns).map(([name, type]) => `${name} ${type}`).join(', ');
  return q(`INSERT INTO ${table} (${names}) SELECT ${names} FROM jsonb_to_recordset($1::jsonb) AS row(${types}) RETURNING *`, [JSON.stringify(rows)]);
}
