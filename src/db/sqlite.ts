import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { PRODUCTS, ADDONS } = require('./seed-data');

let sqliteDbInstance: Database.Database | null = null;

export function getSqliteDb(): Database.Database {
  if (sqliteDbInstance) return sqliteDbInstance;

  const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
  const defaultPath = isServerless ? '/tmp/kalavrinda.sqlite' : './kalavrinda.sqlite';
  const dbUrl = process.env.DATABASE_URL && !isServerless
    ? process.env.DATABASE_URL
    : defaultPath;
  const resolvedPath = path.isAbsolute(dbUrl) ? dbUrl : path.resolve(process.cwd(), dbUrl);

  const dir = path.dirname(resolvedPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  sqliteDbInstance = new Database(resolvedPath);
  sqliteDbInstance.pragma('journal_mode = WAL');
  sqliteDbInstance.pragma('foreign_keys = ON');

  // Initialize schema and auto-seed if empty (ensures serverless cold starts work cleanly)
  initSqliteSchema(sqliteDbInstance);

  return sqliteDbInstance;
}

function initSqliteSchema(db: Database.Database) {
  const schemaPath = path.join(process.cwd(), 'src', 'db', 'schema.sql');
  if (fs.existsSync(schemaPath)) {
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    db.exec(schemaSql);
  }

  // Ensure image_url column exists on pre-existing databases
  const cols = db.prepare("PRAGMA table_info(products)").all() as { name: string }[];
  if (!cols.some((c) => c.name === 'image_url')) {
    db.exec('ALTER TABLE products ADD COLUMN image_url TEXT;');
  }

  const countRow = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
  if (countRow && countRow.count === 0) {
    const insertProduct = db.prepare(`
      INSERT OR REPLACE INTO products (
        id, slug, title, category, sub_category, base_price_inr, stock_qty,
        description, craft_notes, artwork_key, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertVariant = db.prepare(`
      INSERT OR REPLACE INTO product_variants (
        id, product_id, label, sku, price_delta_inr, stock_qty, metadata_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const insertAddon = db.prepare(`
      INSERT OR REPLACE INTO shringar_addons (
        id, code, name, price_inr, compatible_category
      ) VALUES (?, ?, ?, ?, ?)
    `);

    const now = new Date().toISOString();
    const tx = db.transaction(() => {
      for (const p of PRODUCTS) {
        insertProduct.run(
          p.id, p.slug, p.title, p.category, p.sub_category, p.base_price_inr, p.stock_qty,
          p.description, p.craft_notes, p.artwork_key, 1, now
        );
        for (const v of p.variants) {
          insertVariant.run(
            v.id, p.id, v.label, v.sku, v.price_delta_inr, v.stock_qty, JSON.stringify(v.metadata)
          );
        }
      }
      for (const a of ADDONS) {
        insertAddon.run(a.id, a.code, a.name, a.price_inr, a.compatible_category);
      }
    });
    tx();
  }
}
