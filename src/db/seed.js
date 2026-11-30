require('dotenv').config({ path: '.env.local' });
require('dotenv').config();

const path = require('path');
const fs = require('fs');

const DB_DRIVER = (process.env.DB_DRIVER || 'sqlite').toLowerCase();
const DATABASE_URL = process.env.DATABASE_URL || './kalavrinda.sqlite';

const PRODUCTS = [
  {
    id: 'mnd-01',
    slug: 'mayur-chakra-sacred-dot-mandala',
    title: 'Mayur-Chakra Sacred Dot Mandala',
    category: 'mandala',
    sub_category: 'Dot & Zari',
    base_price_inr: 1899,
    stock_qty: 15,
    description: 'Built outward from a peacock-teal bindu using layered dot spacing and fine zari rings. Sized for pooja room walls, entry niches, or quiet study corners.',
    craft_notes: 'Hand-placed acrylic dots & metallic gold pigment on birch ply with UV matte seal; wipe gently with a dry soft cloth.',
    artwork_key: 'mandala-peacock',
    variants: [
      { id: 'v_mnd_01_1', label: '12x12" Birch Board', sku: 'MND-01-12B', price_delta_inr: 0, stock_qty: 10, metadata: { size: '12x12"', surface: 'Birch Board', note: 'Keyhole wall mount on back' } },
      { id: 'v_mnd_01_2', label: '18x18" Framed Canvas', sku: 'MND-01-18F', price_delta_inr: 1100, stock_qty: 5, metadata: { size: '18x18"', surface: 'Framed Canvas', note: 'Teak-toned frame with brass accent' } },
      { id: 'v_mnd_01_3', label: '24x24" Collector Edition', sku: 'MND-01-24C', price_delta_inr: 2600, stock_qty: 3, metadata: { size: '24x24"', surface: 'Archival Panel', note: 'Signed archival panel with care card' } },
    ],
  },
  {
    id: 'psk-01',
    slug: 'vrindavan-morpankh-zardozi-poshak',
    title: 'Vrindavan Morpankh Zardozi Poshak',
    category: 'poshak',
    sub_category: 'Zardozi Silk',
    base_price_inr: 899,
    stock_qty: 30,
    description: 'Tailored by Vrindavan karigars with a circular ghera skirt, peacock-feather zardozi trim, and soft inner cotton that sits comfortably against Thakurji.',
    craft_notes: 'Soft cotton mulmul inner lining with adjustable waist tie and matching choli.',
    artwork_key: 'poshak-morpankh',
    variants: [
      { id: 'v_psk_01_0', label: 'Size 0 (3")', sku: 'PSK-01-S0', price_delta_inr: -150, stock_qty: 10, metadata: { size: 0, diameter_inches: 3, fits: 'Miniature ~1.5" Thakurji' } },
      { id: 'v_psk_01_2', label: 'Size 2 (6")', sku: 'PSK-01-S2', price_delta_inr: 0, stock_qty: 15, metadata: { size: 2, diameter_inches: 6, fits: 'Standard small Laddu Gopal' } },
      { id: 'v_psk_01_3', label: 'Size 3 (7")', sku: 'PSK-01-S3', price_delta_inr: 100, stock_qty: 15, metadata: { size: 3, diameter_inches: 7, fits: 'Medium home altar idol' } },
      { id: 'v_psk_01_4', label: 'Size 4 (8.5")', sku: 'PSK-01-S4', price_delta_inr: 220, stock_qty: 12, metadata: { size: 4, diameter_inches: 8.5, fits: 'Medium-large idol' } },
      { id: 'v_psk_01_5', label: 'Size 5 (10")', sku: 'PSK-01-S5', price_delta_inr: 350, stock_qty: 8, metadata: { size: 5, diameter_inches: 10, fits: 'Large singhasan idol' } },
      { id: 'v_psk_01_6', label: 'Size 6 (12")', sku: 'PSK-01-S6', price_delta_inr: 500, stock_qty: 6, metadata: { size: 6, diameter_inches: 12, fits: 'Grand temple-scale idol' } },
    ],
  },
  {
    id: 'mnd-02',
    slug: 'surya-bindu-vermilion-gold-mandala',
    title: 'Surya-Bindu Vermilion & Gold Mandala',
    category: 'mandala',
    sub_category: 'Sacred Geometry',
    base_price_inr: 1599,
    stock_qty: 12,
    description: 'Centered around concentric solar petals and fine gold pin-dots. Brings warm contrast against neutral plaster or wooden altar backdrops.',
    craft_notes: 'Sealed with water-resistant varnish; avoid direct prolonged sunlight.',
    artwork_key: 'mandala-surya',
    variants: [
      { id: 'v_mnd_02_1', label: '12x12" Birch Board', sku: 'MND-02-12B', price_delta_inr: 0, stock_qty: 10, metadata: { size: '12x12"', surface: 'Birch Board', note: 'Ready to hang or rest on ledge' } },
      { id: 'v_mnd_02_2', label: '18x18" Framed Canvas', sku: 'MND-02-18F', price_delta_inr: 950, stock_qty: 6, metadata: { size: '18x18"', surface: 'Framed Canvas', note: 'Walnut finish outer frame' } },
      { id: 'v_mnd_02_3', label: '24x24" Collector Edition', sku: 'MND-02-24C', price_delta_inr: 2300, stock_qty: 4, metadata: { size: '24x24"', surface: 'Collector Panel', note: 'Raised gold-leaf ring detailing' } },
    ],
  },
  {
    id: 'psk-02',
    slug: 'radha-rani-crimson-gota-patti-poshak',
    title: 'Radha-Rani Crimson Gota-Patti Poshak',
    category: 'poshak',
    sub_category: 'Brocade & Gota',
    base_price_inr: 749,
    stock_qty: 25,
    description: 'Designed with clean pleat fall and metallic gota edging suited for festival days, ekadashi shringar, and family gatherings.',
    craft_notes: 'Lightweight brocade with soft cotton backing and easy touch-fastener choli.',
    artwork_key: 'poshak-radharani',
    variants: [
      { id: 'v_psk_02_0', label: 'Size 0 (3")', sku: 'PSK-02-S0', price_delta_inr: -100, stock_qty: 10, metadata: { size: 0, diameter_inches: 3, fits: 'Miniature ~1.5" Thakurji' } },
      { id: 'v_psk_02_2', label: 'Size 2 (6")', sku: 'PSK-02-S2', price_delta_inr: 0, stock_qty: 14, metadata: { size: 2, diameter_inches: 6, fits: 'Standard small Laddu Gopal' } },
      { id: 'v_psk_02_3', label: 'Size 3 (7")', sku: 'PSK-02-S3', price_delta_inr: 90, stock_qty: 12, metadata: { size: 3, diameter_inches: 7, fits: 'Medium home altar idol' } },
      { id: 'v_psk_02_4', label: 'Size 4 (8.5")', sku: 'PSK-02-S4', price_delta_inr: 180, stock_qty: 10, metadata: { size: 4, diameter_inches: 8.5, fits: 'Medium-large idol' } },
      { id: 'v_psk_02_5', label: 'Size 5 (10")', sku: 'PSK-02-S5', price_delta_inr: 290, stock_qty: 8, metadata: { size: 5, diameter_inches: 10, fits: 'Large singhasan idol' } },
      { id: 'v_psk_02_6', label: 'Size 6 (12")', sku: 'PSK-02-S6', price_delta_inr: 420, stock_qty: 5, metadata: { size: 6, diameter_inches: 12, fits: 'Grand temple-scale idol' } },
    ],
  },
  {
    id: 'cmb-01',
    slug: 'altar-backdrop-mandala-poshak-set',
    title: 'Altar Backdrop Mandala & Poshak Set',
    category: 'combo',
    sub_category: 'Altar Sets',
    base_price_inr: 2199,
    stock_qty: 10,
    description: 'Pairs a 14-inch hand-finished peacock-gold mandala backdrop with a matching poshak so your home altar reads as one cohesive composition.',
    craft_notes: 'Coordinated palette across wall plaque and deity dress; saves Rs. 499 vs separate.',
    artwork_key: 'combo-janmashtami',
    variants: [
      { id: 'v_cmb_01_2', label: 'Size 2 (6")', sku: 'CMB-01-S2', price_delta_inr: 0, stock_qty: 8, metadata: { size: 2, diameter_inches: 6, composition: '14" Mandala + 6" Ghera Poshak' } },
      { id: 'v_cmb_01_3', label: 'Size 3 (7")', sku: 'CMB-01-S3', price_delta_inr: 120, stock_qty: 6, metadata: { size: 3, diameter_inches: 7, composition: '14" Mandala + 7" Ghera Poshak' } },
      { id: 'v_cmb_01_4', label: 'Size 4 (8.5")', sku: 'CMB-01-S4', price_delta_inr: 250, stock_qty: 5, metadata: { size: 4, diameter_inches: 8.5, composition: '14" Mandala + 8.5" Ghera Poshak' } },
      { id: 'v_cmb_01_5', label: 'Size 5 (10")', sku: 'CMB-01-S5', price_delta_inr: 380, stock_qty: 4, metadata: { size: 5, diameter_inches: 10, composition: '14" Mandala + 10" Ghera Poshak' } },
    ],
  },
  {
    id: 'psk-03',
    slug: 'saffron-maroon-velvet-winter-poshak',
    title: 'Saffron & Maroon Velvet Winter Poshak',
    category: 'poshak',
    sub_category: 'Winter Velvet',
    base_price_inr: 549,
    stock_qty: 20,
    description: 'A warm winter poshak in saffron-amber and maroon velvet with a clean zari border and secure tie closure.',
    craft_notes: 'Brushed soft inner lining tailored for winter months and cooler evenings.',
    artwork_key: 'poshak-velvet',
    variants: [
      { id: 'v_psk_03_0', label: 'Size 0 (3")', sku: 'PSK-03-S0', price_delta_inr: -80, stock_qty: 8, metadata: { size: 0, diameter_inches: 3, fits: 'Miniature ~1.5" Thakurji' } },
      { id: 'v_psk_03_2', label: 'Size 2 (6")', sku: 'PSK-03-S2', price_delta_inr: 0, stock_qty: 12, metadata: { size: 2, diameter_inches: 6, fits: 'Standard small Laddu Gopal' } },
      { id: 'v_psk_03_3', label: 'Size 3 (7")', sku: 'PSK-03-S3', price_delta_inr: 70, stock_qty: 10, metadata: { size: 3, diameter_inches: 7, fits: 'Medium home altar idol' } },
      { id: 'v_psk_03_4', label: 'Size 4 (8.5")', sku: 'PSK-03-S4', price_delta_inr: 140, stock_qty: 8, metadata: { size: 4, diameter_inches: 8.5, fits: 'Medium-large idol' } },
      { id: 'v_psk_03_5', label: 'Size 5 (10")', sku: 'PSK-03-S5', price_delta_inr: 220, stock_qty: 6, metadata: { size: 5, diameter_inches: 10, fits: 'Large singhasan idol' } },
      { id: 'v_psk_03_6', label: 'Size 6 (12")', sku: 'PSK-03-S6', price_delta_inr: 320, stock_qty: 5, metadata: { size: 6, diameter_inches: 12, fits: 'Grand temple-scale idol' } },
    ],
  },
  {
    id: 'mnd-03',
    slug: 'padma-shanti-khadi-indigo-lotus-mandala',
    title: 'Padma-Shanti Khadi & Indigo Lotus Mandala',
    category: 'mandala',
    sub_category: 'Lotus & Ink',
    base_price_inr: 1399,
    stock_qty: 18,
    description: 'Sixteen-petal lotus geometry drawn with fine archival ink in indigo, vermilion, and antique gold for calm bedrooms and reading spaces.',
    craft_notes: 'Archival pigment ink on acid-free cotton paper; frame behind glass or acrylic.',
    artwork_key: 'mandala-lotus',
    variants: [
      { id: 'v_mnd_03_1', label: '12x12" Mounted Rag', sku: 'MND-03-12R', price_delta_inr: 0, stock_qty: 10, metadata: { size: '12x12"', surface: 'Mounted Archival Rag', note: 'Mounted on rigid archival backing' } },
      { id: 'v_mnd_03_2', label: '18x18" Framed Edition', sku: 'MND-03-18F', price_delta_inr: 899, stock_qty: 6, metadata: { size: '18x18"', surface: 'Framed Edition', note: 'Natural wood frame with clear acrylic' } },
      { id: 'v_mnd_03_3', label: '24x24" Gold-Accented Original', sku: 'MND-03-24G', price_delta_inr: 2100, stock_qty: 3, metadata: { size: '24x24"', surface: 'Collector Original', note: 'Hand-highlighted with gold pigment' } },
    ],
  },
  {
    id: 'cmb-02',
    slug: 'vrindavan-raas-grand-utsav-altar-set',
    title: 'Vrindavan Raas Grand Utsav Festive Altar Set',
    category: 'combo',
    sub_category: 'Altar Sets',
    base_price_inr: 2799,
    stock_qty: 8,
    description: 'A grand devotional altar celebration ensemble featuring an archival 16-inch radial Mayur-Chakra sanctum plaque paired with a heavy zardozi poshak, matching mukut, and handcrafted bansuri set.',
    craft_notes: 'Includes certificate of temple authenticity, archival mounting brackets, and brass singhasan accents.',
    artwork_key: 'combo-utsav',
    variants: [
      { id: 'v_cmb_02_2', label: 'Size 2 (6")', sku: 'CMB-02-S2', price_delta_inr: 0, stock_qty: 6, metadata: { size: 2, diameter_inches: 6, composition: '16" Plaque + 6" Ghera Poshak + Full Mukut Set' } },
      { id: 'v_cmb_02_3', label: 'Size 3 (7")', sku: 'CMB-02-S3', price_delta_inr: 150, stock_qty: 5, metadata: { size: 3, diameter_inches: 7, composition: '16" Plaque + 7" Ghera Poshak + Full Mukut Set' } },
      { id: 'v_cmb_02_4', label: 'Size 4 (8.5")', sku: 'CMB-02-S4', price_delta_inr: 300, stock_qty: 4, metadata: { size: 4, diameter_inches: 8.5, composition: '16" Plaque + 8.5" Ghera Poshak + Full Mukut Set' } },
      { id: 'v_cmb_02_5', label: 'Size 5 (10")', sku: 'CMB-02-S5', price_delta_inr: 450, stock_qty: 3, metadata: { size: 5, diameter_inches: 10, composition: '16" Plaque + 10" Ghera Poshak + Full Mukut Set' } },
    ],
  },
];

const ADDONS = [
  { id: 'addon-pagdi', code: 'pagdi', name: 'Matching Zardozi Pagdi / Mukut', price_inr: 199, compatible_category: 'poshak,combo' },
  { id: 'addon-bansuri', code: 'bansuri', name: 'Bansuri & Pearl Mala Pair', price_inr: 149, compatible_category: 'poshak,combo' },
  { id: 'addon-patka', code: 'kamal_patka', name: 'Hand-Embroidered Lotus Patka / Stole', price_inr: 179, compatible_category: 'poshak,combo' },
  { id: 'addon-varnish', code: 'zari_varnish_card', name: 'Archival UV Care & Display Easel Stand', price_inr: 129, compatible_category: 'mandala,combo' },
];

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
