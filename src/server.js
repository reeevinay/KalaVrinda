require('dotenv').config({ path: '.env.local' });
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { repository } = require('./db/repository');
const { calculateCartServerSide } = require('./services/pricing');
const { razorpayService } = require('./services/razorpay');
const { shiprocketService } = require('./services/shiprocket');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
// Raw body for webhooks, JSON for other routes
app.use(express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf.toString('utf8');
  }
}));

// 1. Health check
app.get('/api/health', async (req, res) => {
  const dbHealth = await repository.checkHealth();
  res.json({
    app: 'KalaVrinda Standalone Backend API',
    status: dbHealth.status,
    database: dbHealth,
    timestamp: new Date().toISOString(),
  });
});

// 2. Catalog
app.get('/api/products', async (req, res) => {
  try {
    const { category, subCategory, search, sort, id } = req.query;
    if (id) {
      const product = await repository.getProductById(id);
      if (!product) return res.status(404).json({ error: 'Product not found' });
      return res.json({ product });
    }
    const products = await repository.getProducts({ category, subCategory, search, sort });
    const addons = await repository.getAddons();
    res.json({ count: products.length, products, addons });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Shiprocket Serviceability
app.get('/api/shipping/serviceability', async (req, res) => {
  try {
    const { deliveryPostcode, pickupPostcode, weightKg, cod } = req.query;
    if (!deliveryPostcode) {
      return res.status(400).json({ error: 'deliveryPostcode is required' });
    }
    const result = await shiprocketService.checkServiceability({
      deliveryPostcode,
      pickupPostcode,
      weightKg: weightKg ? parseFloat(weightKg) : 1.2,
      cod: cod === 'true',
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Razorpay Order Creation
app.post('/api/checkout/razorpay/order', async (req, res) => {
  try {
    const { items, customer, paymentMethod } = req.body;
    const pricing = await calculateCartServerSide(items);
    const orderNumber = `KV-${Math.floor(10000 + Math.random() * 90000)}`;

    const rzpOrder = await razorpayService.createOrder({
      amountPaise: pricing.amountPaise,
      receipt: orderNumber,
      notes: { customer_name: customer.name, customer_phone: customer.phone },
    });

    const orderRecord = await repository.createOrder(
      {
        order_number: orderNumber,
        customer_name: customer.name,
        customer_phone: customer.phone,
        customer_email: customer.email || null,
        shipping_address_json: JSON.stringify({
          name: customer.name,
          phone: customer.phone,
          address_line1: customer.address || '',
          city: customer.city || '',
          state: customer.state || '',
          pincode: customer.pincode || '',
          country: 'India',
        }),
        subtotal_inr: pricing.subtotalInr,
        shipping_inr: pricing.shippingInr,
        total_inr: pricing.totalInr,
        payment_method: paymentMethod === 'cod' ? 'cod' : 'magic_checkout',
        razorpay_order_id: rzpOrder.id,
        payment_status: paymentMethod === 'cod' ? 'cod_pending' : 'pending',
        order_status: 'created',
      },
      pricing.items.map((it) => ({
        product_id: it.productId,
        variant_id: it.variantId,
        title_snapshot: it.titleSnapshot,
        variant_label_snapshot: it.variantLabelSnapshot,
        addons_json: JSON.stringify(it.addons),
        unit_price_inr: it.unitPriceInr,
        quantity: it.quantity,
      }))
    );

    res.json({
      success: true,
      orderId: orderRecord.id,
      orderNumber: orderRecord.order_number,
      razorpayOrderId: rzpOrder.id,
      keyId: rzpOrder.keyId,
      amountPaise: pricing.amountPaise,
      totalInr: pricing.totalInr,
      magicCheckoutOptions: {
        key: rzpOrder.keyId,
        order_id: rzpOrder.id,
        amount: pricing.amountPaise,
        currency: 'INR',
        name: 'KalaVrinda Atelier',
      },
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 5. Razorpay Verify
app.post('/api/checkout/razorpay/verify', async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;
    const isValid = razorpayService.verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
    if (!isValid) return res.status(403).json({ error: 'Signature verification failed' });

    const order = orderId
      ? await repository.getOrderById(orderId)
      : await repository.getOrderByRazorpayOrderId(razorpayOrderId);

    if (!order) return res.status(404).json({ error: 'Order not found' });

    const updated = await repository.updateOrderPayment(order.id, 'paid', 'confirmed', razorpayPaymentId);
    const shipment = await shiprocketService.createShipment(updated || order);
    if (shipment) {
      await repository.updateOrderShipment(order.id, {
        shiprocket_order_id: shipment.shiprocket_order_id,
        shiprocket_shipment_id: shipment.shiprocket_shipment_id,
        awb_code: shipment.awb_code,
        order_status: 'packed',
      });
    }

    const finalOrder = await repository.getOrderById(order.id);
    res.json({ success: true, order: finalOrder, shipment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Razorpay Webhook
app.post('/api/webhooks/razorpay', async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const rawBody = req.rawBody || JSON.stringify(req.body);
  if (!razorpayService.verifyWebhookSignature(rawBody, signature)) {
    return res.status(403).json({ error: 'Invalid webhook signature' });
  }
  res.json({ status: 'ok' });
});

// 7. Commissions
app.post('/api/commissions', async (req, res) => {
  try {
    const commission = await repository.createCommissionRequest(req.body);
    res.json({ success: true, commission });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[KalaVrinda Backend API] Listening at http://localhost:${PORT}`);
  });
}

module.exports = app;
