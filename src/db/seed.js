require('dotenv').config({ path: '.env.local' });
require('dotenv').config();

const path = require('path');
const fs = require('fs');
const { PRODUCTS, ADDONS } = require('./seed-data');

const DB_DRIVER = (process.env.DB_DRIVER || 'sqlite').toLowerCase();
const DATABASE_URL = process.env.DATABASE_URL || './kalavrinda.sqlite';

async function seedSqlite() {
  const Database = require('better-sqlite3');
  const resolvedPath = path.isAbsolute(DATABASE_URL) ? DATABASE_URL : path.resolve(process.cwd(), DATABASE_URL);
  const dir = path.dirname(resolvedPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const db = new Database(resolvedPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  db.exec(schemaSql);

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
    // Insert products & variants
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

    // Insert addons
    for (const a of ADDONS) {
      insertAddon.run(a.id, a.code, a.name, a.price_inr, a.compatible_category);
    }
  });

  tx();
  console.log(`[Seed SQLite] Successfully seeded ${PRODUCTS.length} products with variants and ${ADDONS.length} addons into ${resolvedPath}`);
  db.close();
}

async function seedPostgres() {
  const { Pool } = require('pg');
  const pool = new Pool({ connectionString: DATABASE_URL });

  const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(schemaSql);

  const now = new Date().toISOString();

  for (const p of PRODUCTS) {
    await pool.query(`
      INSERT INTO products (
        id, slug, title, category, sub_category, base_price_inr, stock_qty,
        description, craft_notes, artwork_key, is_active, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 1, $11)
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        base_price_inr = EXCLUDED.base_price_inr,
        description = EXCLUDED.description,
        craft_notes = EXCLUDED.craft_notes,
        artwork_key = EXCLUDED.artwork_key
    `, [p.id, p.slug, p.title, p.category, p.sub_category, p.base_price_inr, p.stock_qty, p.description, p.craft_notes, p.artwork_key, now]);

    for (const v of p.variants) {
      await pool.query(`
        INSERT INTO product_variants (
          id, product_id, label, sku, price_delta_inr, stock_qty, metadata_json
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (id) DO UPDATE SET
          label = EXCLUDED.label,
          price_delta_inr = EXCLUDED.price_delta_inr,
          metadata_json = EXCLUDED.metadata_json
      `, [v.id, p.id, v.label, v.sku, v.price_delta_inr, v.stock_qty, JSON.stringify(v.metadata)]);
    }
  }

  for (const a of ADDONS) {
    await pool.query(`
      INSERT INTO shringar_addons (
        id, code, name, price_inr, compatible_category
      ) VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        price_inr = EXCLUDED.price_inr,
        compatible_category = EXCLUDED.compatible_category
    `, [a.id, a.code, a.name, a.price_inr, a.compatible_category]);
  }

  console.log(`[Seed Postgres] Successfully seeded ${PRODUCTS.length} products and ${ADDONS.length} addons into PostgreSQL.`);
  await pool.end();
}

async function main() {
  console.log(`[KalaVrinda Seed] Seeding using DB_DRIVER=${DB_DRIVER}`);
  if (DB_DRIVER === 'postgres') {
    await seedPostgres();
  } else {
    await seedSqlite();
  }
}

main().catch((err) => {
  console.error('[KalaVrinda Seed Error]', err);
  process.exit(1);
});
