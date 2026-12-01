import { Pool } from 'pg';
import path from 'path';
import fs from 'fs';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { PRODUCTS, ADDONS } = require('./seed-data');

let pgPoolInstance: Pool | null = null;
let schemaInitializedPromise: Promise<void> | null = null;

export function getPostgresPool(): Pool {
  if (pgPoolInstance) return pgPoolInstance;

  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL or POSTGRES_URL is required when DB_DRIVER=postgres');
  }

  pgPoolInstance = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    ssl: connectionString.includes('localhost') || connectionString.includes('127.0.0.1')
      ? false
      : { rejectUnauthorized: false },
  });

  return pgPoolInstance;
}

export async function initPostgresSchema(): Promise<void> {
  if (schemaInitializedPromise) return schemaInitializedPromise;

  schemaInitializedPromise = (async () => {
    const pool = getPostgresPool();
    const schemaPath = path.join(process.cwd(), 'src', 'db', 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      await pool.query(schemaSql);
    }

    // Ensure image_url column exists on pre-existing Postgres databases
    await pool.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT;');

    const res = await pool.query('SELECT COUNT(*) as count FROM products');
    const count = Number(res.rows[0]?.count || 0);
    if (count === 0) {
      const now = new Date().toISOString();
      for (const p of PRODUCTS) {
        await pool.query(
          `INSERT INTO products (
            id, slug, title, category, sub_category, base_price_inr, stock_qty,
            description, craft_notes, artwork_key, is_active, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 1, $11)
          ON CONFLICT (id) DO NOTHING`,
          [p.id, p.slug, p.title, p.category, p.sub_category, p.base_price_inr, p.stock_qty, p.description, p.craft_notes, p.artwork_key, now]
        );
        for (const v of p.variants) {
          await pool.query(
            `INSERT INTO product_variants (
              id, product_id, label, sku, price_delta_inr, stock_qty, metadata_json
            ) VALUES ($1, $2, $3, $4, $5, $6, $7)
            ON CONFLICT (id) DO NOTHING`,
            [v.id, p.id, v.label, v.sku, v.price_delta_inr, v.stock_qty, JSON.stringify(v.metadata)]
          );
        }
      }
      for (const a of ADDONS) {
        await pool.query(
          `INSERT INTO shringar_addons (
            id, code, name, price_inr, compatible_category
          ) VALUES ($1, $2, $3, $4, $5)
          ON CONFLICT (id) DO NOTHING`,
          [a.id, a.code, a.name, a.price_inr, a.compatible_category]
        );
      }
    }
  })();

  return schemaInitializedPromise;
}
