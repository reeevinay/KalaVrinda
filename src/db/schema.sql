-- KalaVrinda Universal Schema (SQLite & PostgreSQL Compatible)

CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(64) PRIMARY KEY,
  slug VARCHAR(128) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(32) NOT NULL,
  sub_category VARCHAR(64) NOT NULL,
  base_price_inr INTEGER NOT NULL,
  stock_qty INTEGER NOT NULL DEFAULT 10,
  description TEXT NOT NULL,
  craft_notes TEXT NOT NULL,
  artwork_key VARCHAR(64) NOT NULL,
  image_url TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at VARCHAR(64) NOT NULL
);

CREATE TABLE IF NOT EXISTS product_variants (
  id VARCHAR(64) PRIMARY KEY,
  product_id VARCHAR(64) NOT NULL,
  label VARCHAR(128) NOT NULL,
  sku VARCHAR(64) NOT NULL UNIQUE,
  price_delta_inr INTEGER NOT NULL DEFAULT 0,
  stock_qty INTEGER NOT NULL DEFAULT 10,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS shringar_addons (
  id VARCHAR(64) PRIMARY KEY,
  code VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(128) NOT NULL,
  price_inr INTEGER NOT NULL,
  compatible_category VARCHAR(64) NOT NULL DEFAULT 'poshak,combo'
);

CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(64) PRIMARY KEY,
  order_number VARCHAR(64) NOT NULL UNIQUE,
  customer_name VARCHAR(128) NOT NULL,
  customer_phone VARCHAR(32) NOT NULL,
  customer_email VARCHAR(128),
  shipping_address_json TEXT NOT NULL,
  subtotal_inr INTEGER NOT NULL,
  shipping_inr INTEGER NOT NULL DEFAULT 0,
  total_inr INTEGER NOT NULL,
  payment_method VARCHAR(32) NOT NULL DEFAULT 'magic_checkout',
  razorpay_order_id VARCHAR(128),
  razorpay_payment_id VARCHAR(128),
  payment_status VARCHAR(32) NOT NULL DEFAULT 'pending',
  order_status VARCHAR(32) NOT NULL DEFAULT 'created',
  shiprocket_order_id VARCHAR(128),
  shiprocket_shipment_id VARCHAR(128),
  awb_code VARCHAR(128),
  created_at VARCHAR(64) NOT NULL
);

CREATE TABLE IF NOT EXISTS order_items (
  id VARCHAR(64) PRIMARY KEY,
  order_id VARCHAR(64) NOT NULL,
  product_id VARCHAR(64) NOT NULL,
  variant_id VARCHAR(64),
  title_snapshot VARCHAR(255) NOT NULL,
  variant_label_snapshot VARCHAR(128),
  addons_json TEXT NOT NULL DEFAULT '[]',
  unit_price_inr INTEGER NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS commission_requests (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(128) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  email VARCHAR(128),
  category VARCHAR(64) NOT NULL,
  preferred_size VARCHAR(128) NOT NULL,
  budget_inr INTEGER,
  notes TEXT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'new',
  created_at VARCHAR(64) NOT NULL
);

-- Indices for rapid querying
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_variants_product_id ON product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_razorpay_order_id ON orders(razorpay_order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
