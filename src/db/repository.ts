import { getSqliteDb } from './sqlite';
import { getPostgresPool, initPostgresSchema } from './postgres';
import {
  Product,
  ProductVariant,
  ShringarAddon,
  Order,
  OrderItem,
  CommissionRequest,
  CatalogFilter,
  PaymentStatus,
  OrderStatus,
} from './types';
import crypto from 'crypto';

function getDriver(): 'sqlite' | 'postgres' {
  const raw = (process.env.DB_DRIVER || '').trim().replace(/^['"]|['"]$/g, '').toLowerCase();
  if (raw === 'postgres' || raw === 'postgresql') return 'postgres';
  if (raw === 'sqlite') return 'sqlite';

  const dbUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
  if (dbUrl.startsWith('postgres://') || dbUrl.startsWith('postgresql://')) {
    return 'postgres';
  }
  return 'sqlite';
}

export class KalaVrindaRepository {
  private get driver(): 'sqlite' | 'postgres' {
    return getDriver();
  }

  /**
   * Health check for DB connectivity
   */
  async checkHealth(): Promise<{ status: string; driver: string; productCount: number }> {
    try {
      if (this.driver === 'sqlite') {
        const db = getSqliteDb();
        const row = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
        return { status: 'healthy', driver: 'sqlite', productCount: row ? Number(row.count) : 0 };
      } else {
        await initPostgresSchema();
        const pool = getPostgresPool();
        const res = await pool.query('SELECT COUNT(*) as count FROM products');
        return { status: 'healthy', driver: 'postgres', productCount: Number(res.rows[0]?.count || 0) };
      }
    } catch (err: any) {
      return { status: 'unhealthy: ' + err.message, driver: this.driver, productCount: 0 };
    }
  }

  /**
   * Fetch catalog products with optional category, subcategory, search and sort
   */
  async getProducts(filter: CatalogFilter = {}): Promise<Product[]> {
    const { category, subCategory, search, sort = 'featured' } = filter;

    let products: Product[] = [];

    if (this.driver === 'sqlite') {
      const db = getSqliteDb();
      let query = 'SELECT * FROM products WHERE is_active = 1';
      const params: any[] = [];

      if (category && category !== 'all') {
        query += ' AND category = ?';
        params.push(category);
      }
      if (subCategory && subCategory !== 'All') {
        query += ' AND sub_category = ?';
        params.push(subCategory);
      }
      if (search) {
        query += ' AND (LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(sub_category) LIKE ?)';
        const term = `%${search.toLowerCase()}%`;
        params.push(term, term, term);
      }

      if (sort === 'price-low') {
        query += ' ORDER BY base_price_inr ASC';
      } else if (sort === 'price-high') {
        query += ' ORDER BY base_price_inr DESC';
      } else {
        query += ' ORDER BY rowid ASC';
      }

      const rows = db.prepare(query).all(...params) as Product[];
      products = rows;
    } else {
      await initPostgresSchema();
      const pool = getPostgresPool();
      let query = 'SELECT * FROM products WHERE is_active = 1';
      const params: any[] = [];
      let idx = 1;

      if (category && category !== 'all') {
        query += ` AND category = $${idx++}`;
        params.push(category);
      }
      if (subCategory && subCategory !== 'All') {
        query += ` AND sub_category = $${idx++}`;
        params.push(subCategory);
      }
      if (search) {
        query += ` AND (LOWER(title) LIKE $${idx} OR LOWER(description) LIKE $${idx} OR LOWER(sub_category) LIKE $${idx})`;
        idx++;
        params.push(`%${search.toLowerCase()}%`);
      }

      if (sort === 'price-low') {
        query += ' ORDER BY base_price_inr ASC';
      } else if (sort === 'price-high') {
        query += ' ORDER BY base_price_inr DESC';
      } else {
        query += ' ORDER BY id ASC';
      }

      const res = await pool.query(query, params);
      products = res.rows;
    }

    // Attach variants and addons
    const allVariants = await this.getAllVariants();
    const allAddons = await this.getAddons();

    return products.map((p) => {
      const variants = allVariants
        .filter((v) => v.product_id === p.id)
        .map((v) => {
          let metadata = {};
          try {
            metadata = JSON.parse(v.metadata_json);
          } catch {
            metadata = {};
          }
          return { ...v, metadata };
        });

      const addons = allAddons.filter((a) => {
        const compat = a.compatible_category.split(',').map((c) => c.trim());
        return compat.includes(p.category);
      });

      return {
        ...p,
        variants,
        addons,
      };
    });
  }

  async getProductById(id: string): Promise<Product | null> {
    let p: Product | null = null;
    if (this.driver === 'sqlite') {
      const db = getSqliteDb();
      p = (db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Product) || null;
    } else {
      const pool = getPostgresPool();
      const res = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
      p = res.rows[0] || null;
    }
    if (!p) return null;

    const variants = await this.getVariantsForProduct(p.id);
    const addons = (await this.getAddons()).filter((a) => {
      const compat = a.compatible_category.split(',').map((c) => c.trim());
      return compat.includes(p!.category);
    });

    return {
      ...p,
      variants,
      addons,
    };
  }

  private async getAllVariants(): Promise<ProductVariant[]> {
    if (this.driver === 'sqlite') {
      const db = getSqliteDb();
      return db.prepare('SELECT * FROM product_variants ORDER BY rowid ASC').all() as ProductVariant[];
    } else {
      const pool = getPostgresPool();
      const res = await pool.query('SELECT * FROM product_variants ORDER BY id ASC');
      return res.rows;
    }
  }

  async getVariantsForProduct(productId: string): Promise<ProductVariant[]> {
    let variants: ProductVariant[] = [];
    if (this.driver === 'sqlite') {
      const db = getSqliteDb();
      variants = db.prepare('SELECT * FROM product_variants WHERE product_id = ?').all(productId) as ProductVariant[];
    } else {
      const pool = getPostgresPool();
      const res = await pool.query('SELECT * FROM product_variants WHERE product_id = $1', [productId]);
      variants = res.rows;
    }

    return variants.map((v) => {
      let metadata = {};
      try {
        metadata = JSON.parse(v.metadata_json);
      } catch {
        metadata = {};
      }
      return { ...v, metadata };
    });
  }

  async getVariantById(id: string): Promise<ProductVariant | null> {
    let v: ProductVariant | null = null;
    if (this.driver === 'sqlite') {
      const db = getSqliteDb();
      v = (db.prepare('SELECT * FROM product_variants WHERE id = ?').get(id) as ProductVariant) || null;
    } else {
      const pool = getPostgresPool();
      const res = await pool.query('SELECT * FROM product_variants WHERE id = $1', [id]);
      v = res.rows[0] || null;
    }
    if (!v) return null;
    let metadata = {};
    try {
      metadata = JSON.parse(v.metadata_json);
    } catch {
      metadata = {};
    }
    return { ...v, metadata };
  }

  async getAddons(): Promise<ShringarAddon[]> {
    if (this.driver === 'sqlite') {
      const db = getSqliteDb();
      return db.prepare('SELECT * FROM shringar_addons ORDER BY price_inr ASC').all() as ShringarAddon[];
    } else {
      const pool = getPostgresPool();
      const res = await pool.query('SELECT * FROM shringar_addons ORDER BY price_inr ASC');
      return res.rows;
    }
  }

  async getAddonById(idOrCode: string): Promise<ShringarAddon | null> {
    if (this.driver === 'sqlite') {
      const db = getSqliteDb();
      return (
        (db.prepare('SELECT * FROM shringar_addons WHERE id = ? OR code = ?').get(idOrCode, idOrCode) as ShringarAddon) ||
        null
      );
    } else {
      const pool = getPostgresPool();
      const res = await pool.query('SELECT * FROM shringar_addons WHERE id = $1 OR code = $2', [idOrCode, idOrCode]);
      return res.rows[0] || null;
    }
  }

  /**
   * Create an order with transactional item snapshot persistence
   */
  async createOrder(order: Partial<Order>, items: Partial<OrderItem>[]): Promise<Order> {
    const orderId = order.id || `ord_${crypto.randomUUID().slice(0, 12)}`;
    const orderNumber = order.order_number || `KV-${Math.floor(10000 + Math.random() * 90000)}`;
    const createdAt = order.created_at || new Date().toISOString();

    const orderRecord: Order = {
      id: orderId,
      order_number: orderNumber,
      customer_name: order.customer_name || 'Valued Devotee',
      customer_phone: order.customer_phone || '',
      customer_email: order.customer_email || null,
      shipping_address_json: order.shipping_address_json || JSON.stringify(order.shipping_address || {}),
      subtotal_inr: order.subtotal_inr || 0,
      shipping_inr: order.shipping_inr || 0,
      total_inr: order.total_inr || 0,
      payment_method: order.payment_method || 'magic_checkout',
      razorpay_order_id: order.razorpay_order_id || null,
      razorpay_payment_id: order.razorpay_payment_id || null,
      payment_status: order.payment_status || 'pending',
      order_status: order.order_status || 'created',
      shiprocket_order_id: order.shiprocket_order_id || null,
      shiprocket_shipment_id: order.shiprocket_shipment_id || null,
      awb_code: order.awb_code || null,
      created_at: createdAt,
    };

    if (this.driver === 'sqlite') {
      const db = getSqliteDb();
      const insertOrder = db.prepare(`
        INSERT INTO orders (
          id, order_number, customer_name, customer_phone, customer_email,
          shipping_address_json, subtotal_inr, shipping_inr, total_inr,
          payment_method, razorpay_order_id, razorpay_payment_id,
          payment_status, order_status, shiprocket_order_id, shiprocket_shipment_id,
          awb_code, created_at
        ) VALUES (
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?,
          ?, ?, ?,
          ?, ?, ?, ?,
          ?, ?
        )
      `);

      const insertItem = db.prepare(`
        INSERT INTO order_items (
          id, order_id, product_id, variant_id, title_snapshot,
          variant_label_snapshot, addons_json, unit_price_inr, quantity
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const transaction = db.transaction(() => {
        insertOrder.run(
          orderRecord.id,
          orderRecord.order_number,
          orderRecord.customer_name,
          orderRecord.customer_phone,
          orderRecord.customer_email,
          orderRecord.shipping_address_json,
          orderRecord.subtotal_inr,
          orderRecord.shipping_inr,
          orderRecord.total_inr,
          orderRecord.payment_method,
          orderRecord.razorpay_order_id,
          orderRecord.razorpay_payment_id,
          orderRecord.payment_status,
          orderRecord.order_status,
          orderRecord.shiprocket_order_id,
          orderRecord.shiprocket_shipment_id,
          orderRecord.awb_code,
          orderRecord.created_at
        );

        for (const item of items) {
          const itemId = item.id || `item_${crypto.randomUUID().slice(0, 12)}`;
          insertItem.run(
            itemId,
            orderRecord.id,
            item.product_id,
            item.variant_id || null,
            item.title_snapshot || 'Sacred Creation',
            item.variant_label_snapshot || null,
            item.addons_json || '[]',
            item.unit_price_inr || 0,
            item.quantity || 1
          );
        }
      });

      transaction();
    } else {
      const pool = getPostgresPool();
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query(
          `
          INSERT INTO orders (
            id, order_number, customer_name, customer_phone, customer_email,
            shipping_address_json, subtotal_inr, shipping_inr, total_inr,
            payment_method, razorpay_order_id, razorpay_payment_id,
            payment_status, order_status, shiprocket_order_id, shiprocket_shipment_id,
            awb_code, created_at
          ) VALUES (
            $1, $2, $3, $4, $5,
            $6, $7, $8, $9,
            $10, $11, $12,
            $13, $14, $15, $16,
            $17, $18
          )
        `,
          [
            orderRecord.id,
            orderRecord.order_number,
            orderRecord.customer_name,
            orderRecord.customer_phone,
            orderRecord.customer_email,
            orderRecord.shipping_address_json,
            orderRecord.subtotal_inr,
            orderRecord.shipping_inr,
            orderRecord.total_inr,
            orderRecord.payment_method,
            orderRecord.razorpay_order_id,
            orderRecord.razorpay_payment_id,
            orderRecord.payment_status,
            orderRecord.order_status,
            orderRecord.shiprocket_order_id,
            orderRecord.shiprocket_shipment_id,
            orderRecord.awb_code,
            orderRecord.created_at,
          ]
        );

        for (const item of items) {
          const itemId = item.id || `item_${crypto.randomUUID().slice(0, 12)}`;
          await client.query(
            `
            INSERT INTO order_items (
              id, order_id, product_id, variant_id, title_snapshot,
              variant_label_snapshot, addons_json, unit_price_inr, quantity
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          `,
            [
              itemId,
              orderRecord.id,
              item.product_id,
              item.variant_id || null,
              item.title_snapshot || 'Sacred Creation',
              item.variant_label_snapshot || null,
              item.addons_json || '[]',
              item.unit_price_inr || 0,
              item.quantity || 1,
            ]
          );
        }
        await client.query('COMMIT');
      } catch (e) {
        await client.query('ROLLBACK');
        throw e;
      } finally {
        client.release();
      }
    }

    return (await this.getOrderById(orderRecord.id))!;
  }

  async getOrderById(id: string): Promise<Order | null> {
    let order: Order | null = null;
    let items: OrderItem[] = [];

    if (this.driver === 'sqlite') {
      const db = getSqliteDb();
      order = (db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Order) || null;
      if (order) {
        items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id) as OrderItem[];
      }
    } else {
      const pool = getPostgresPool();
      const res = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);
      order = res.rows[0] || null;
      if (order) {
        const itemRes = await pool.query('SELECT * FROM order_items WHERE order_id = $1', [id]);
        items = itemRes.rows;
      }
    }

    if (!order) return null;
    return {
      ...order,
      items,
    };
  }

  async getOrderByRazorpayOrderId(razorpayOrderId: string): Promise<Order | null> {
    let order: Order | null = null;
    let items: OrderItem[] = [];

    if (this.driver === 'sqlite') {
      const db = getSqliteDb();
      order = (db.prepare('SELECT * FROM orders WHERE razorpay_order_id = ?').get(razorpayOrderId) as Order) || null;
      if (order) {
        items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id) as OrderItem[];
      }
    } else {
      const pool = getPostgresPool();
      const res = await pool.query('SELECT * FROM orders WHERE razorpay_order_id = $1', [razorpayOrderId]);
      order = res.rows[0] || null;
      if (order) {
        const itemRes = await pool.query('SELECT * FROM order_items WHERE order_id = $1', [order.id]);
        items = itemRes.rows;
      }
    }

    if (!order) return null;
    return {
      ...order,
      items,
    };
  }

  async updateOrderPayment(
    orderId: string,
    paymentStatus: PaymentStatus,
    orderStatus: OrderStatus,
    razorpayPaymentId?: string
  ): Promise<Order | null> {
    if (this.driver === 'sqlite') {
      const db = getSqliteDb();
      if (razorpayPaymentId) {
        db.prepare(
          'UPDATE orders SET payment_status = ?, order_status = ?, razorpay_payment_id = ? WHERE id = ?'
        ).run(paymentStatus, orderStatus, razorpayPaymentId, orderId);
      } else {
        db.prepare('UPDATE orders SET payment_status = ?, order_status = ? WHERE id = ?').run(
          paymentStatus,
          orderStatus,
          orderId
        );
      }
    } else {
      const pool = getPostgresPool();
      if (razorpayPaymentId) {
        await pool.query(
          'UPDATE orders SET payment_status = $1, order_status = $2, razorpay_payment_id = $3 WHERE id = $4',
          [paymentStatus, orderStatus, razorpayPaymentId, orderId]
        );
      } else {
        await pool.query('UPDATE orders SET payment_status = $1, order_status = $2 WHERE id = $3', [
          paymentStatus,
          orderStatus,
          orderId,
        ]);
      }
    }

    return this.getOrderById(orderId);
  }

  async updateOrderShipment(
    orderId: string,
    shipment: {
      shiprocket_order_id?: string;
      shiprocket_shipment_id?: string;
      awb_code?: string;
      order_status?: OrderStatus;
    }
  ): Promise<Order | null> {
    if (this.driver === 'sqlite') {
      const db = getSqliteDb();
      const updates: string[] = [];
      const values: any[] = [];
      if (shipment.shiprocket_order_id) {
        updates.push('shiprocket_order_id = ?');
        values.push(shipment.shiprocket_order_id);
      }
      if (shipment.shiprocket_shipment_id) {
        updates.push('shiprocket_shipment_id = ?');
        values.push(shipment.shiprocket_shipment_id);
      }
      if (shipment.awb_code) {
        updates.push('awb_code = ?');
        values.push(shipment.awb_code);
      }
      if (shipment.order_status) {
        updates.push('order_status = ?');
        values.push(shipment.order_status);
      }
      if (updates.length > 0) {
        values.push(orderId);
        db.prepare(`UPDATE orders SET ${updates.join(', ')} WHERE id = ?`).run(...values);
      }
    } else {
      const pool = getPostgresPool();
      const updates: string[] = [];
      const values: any[] = [];
      let idx = 1;
      if (shipment.shiprocket_order_id) {
        updates.push(`shiprocket_order_id = $${idx++}`);
        values.push(shipment.shiprocket_order_id);
      }
      if (shipment.shiprocket_shipment_id) {
        updates.push(`shiprocket_shipment_id = $${idx++}`);
        values.push(shipment.shiprocket_shipment_id);
      }
      if (shipment.awb_code) {
        updates.push(`awb_code = $${idx++}`);
        values.push(shipment.awb_code);
      }
      if (shipment.order_status) {
        updates.push(`order_status = $${idx++}`);
        values.push(shipment.order_status);
      }
      if (updates.length > 0) {
        values.push(orderId);
        await pool.query(`UPDATE orders SET ${updates.join(', ')} WHERE id = $${idx}`, values);
      }
    }

    return this.getOrderById(orderId);
  }

  async decrementStock(variantId: string, quantity: number): Promise<boolean> {
    if (this.driver === 'sqlite') {
      const db = getSqliteDb();
      const res = db
        .prepare('UPDATE product_variants SET stock_qty = MAX(0, stock_qty - ?) WHERE id = ?')
        .run(quantity, variantId);
      return res.changes > 0;
    } else {
      const pool = getPostgresPool();
      const res = await pool.query(
        'UPDATE product_variants SET stock_qty = GREATEST(0, stock_qty - $1) WHERE id = $2',
        [quantity, variantId]
      );
      return (res.rowCount ?? 0) > 0;
    }
  }

  async createCommissionRequest(req: Partial<CommissionRequest>): Promise<CommissionRequest> {
    const id = req.id || `com_${crypto.randomUUID().slice(0, 12)}`;
    const createdAt = new Date().toISOString();
    const record: CommissionRequest = {
      id,
      name: req.name || 'Anonymous Devotee',
      phone: req.phone || '',
      email: req.email || null,
      category: req.category || 'Custom Mandala Art',
      preferred_size: req.preferred_size || 'Standard',
      budget_inr: req.budget_inr || null,
      notes: req.notes || '',
      status: 'new',
      created_at: createdAt,
    };

    if (this.driver === 'sqlite') {
      const db = getSqliteDb();
      db.prepare(`
        INSERT INTO commission_requests (
          id, name, phone, email, category, preferred_size, budget_inr, notes, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        record.id,
        record.name,
        record.phone,
        record.email,
        record.category,
        record.preferred_size,
        record.budget_inr,
        record.notes,
        record.status,
        record.created_at
      );
    } else {
      const pool = getPostgresPool();
      await pool.query(
        `
        INSERT INTO commission_requests (
          id, name, phone, email, category, preferred_size, budget_inr, notes, status, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      `,
        [
          record.id,
          record.name,
          record.phone,
          record.email,
          record.category,
          record.preferred_size,
          record.budget_inr,
          record.notes,
          record.status,
          record.created_at,
        ]
      );
    }

    return record;
  }
}

// Singleton repository export
export const repository = new KalaVrindaRepository();
