import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config();

import assert from 'assert';
import crypto from 'crypto';
import { repository } from '../src/db/repository';
import { calculateCartServerSide } from '../src/services/pricing';
import { razorpayService } from '../src/services/razorpay';
import { shiprocketService } from '../src/services/shiprocket';
import { safeTimingEqual } from '../src/lib/security';

async function runTests() {
  console.log('====================================================');
  console.log('🧪 Starting KalaVrinda Verification & Test Suite');
  console.log('====================================================');

  // Test 1: Health & Database Connectivity
  console.log('\n[Test 1] Checking Database Health...');
  const health = await repository.checkHealth();
  console.log('Health result:', health);
  assert.strictEqual(health.status, 'healthy', 'Database must be healthy');
  assert.strictEqual(health.productCount >= 8, true, 'At least 8 products must exist in database');
  console.log('✅ Health check passed.');

  // Test 2: Catalog Products Query with Filters
  console.log('\n[Test 2] Querying Catalog Products & Variants...');
  const allProducts = await repository.getProducts();
  console.log(`Fetched ${allProducts.length} total products.`);
  assert.strictEqual(allProducts.length, 8, 'Expected exactly 8 initial creations');

  const mandalaProducts = await repository.getProducts({ category: 'mandala' });
  console.log(`Mandala category count: ${mandalaProducts.length}`);
  assert.strictEqual(mandalaProducts.length, 3, 'Expected 3 mandala products');

  const poshakProducts = await repository.getProducts({ category: 'poshak' });
  console.log(`Poshak category count: ${poshakProducts.length}`);
  assert.strictEqual(poshakProducts.length, 3, 'Expected 3 poshak products');

  const comboProducts = await repository.getProducts({ category: 'combo' });
  console.log(`Combo category count: ${comboProducts.length}`);
  assert.strictEqual(comboProducts.length, 2, 'Expected 2 altar combo products');

  // Check specific product variant and add-ons structure
  const morpankh = await repository.getProductById('psk-01');
  assert.ok(morpankh, 'psk-01 must exist');
  assert.strictEqual(morpankh.variants?.length, 6, 'Poshak must have 6 Thakurji size variants (Size 0 to 6)');
  assert.ok((morpankh.addons?.length || 0) >= 2, 'Poshak must have Shringar add-ons');
  console.log('✅ Catalog querying and variant structure passed.');

  // Test 3: Server-side Cart & Price Calculation (Never Trust Client)
  console.log('\n[Test 3] Verifying Server-Side Price Calculation & Free Shipping Threshold...');
  // Cart A: Below Free Shipping Threshold (e.g. 1 Poshak Size 0 = 899 - 150 = 749, + 99 shipping = 848)
  const cartA = await calculateCartServerSide([
    { productId: 'psk-01', variantId: 'v_psk_01_0', quantity: 1 },
  ]);
  console.log('Cart A (Below Threshold):', {
    subtotal: cartA.subtotalInr,
    shipping: cartA.shippingInr,
    total: cartA.totalInr,
    isFreeShipping: cartA.isFreeShipping,
  });
  assert.strictEqual(cartA.subtotalInr, 749);
  assert.strictEqual(cartA.shippingInr, 99);
  assert.strictEqual(cartA.totalInr, 848);
  assert.strictEqual(cartA.isFreeShipping, false);

  // Cart B: Above ₹1,499 Threshold (e.g. Mandala 12x12 = 1899 -> Free shipping)
  const cartB = await calculateCartServerSide([
    { productId: 'mnd-01', variantId: 'v_mnd_01_1', quantity: 1 },
  ]);
  console.log('Cart B (Above Threshold):', {
    subtotal: cartB.subtotalInr,
    shipping: cartB.shippingInr,
    total: cartB.totalInr,
    isFreeShipping: cartB.isFreeShipping,
  });
  assert.strictEqual(cartB.subtotalInr, 1899);
  assert.strictEqual(cartB.shippingInr, 0);
  assert.strictEqual(cartB.totalInr, 1899);
  assert.strictEqual(cartB.isFreeShipping, true);

  // Cart C: With Shringar Add-Ons (Poshak + Pagdi 199 + Bansuri 149)
  const cartC = await calculateCartServerSide([
    {
      productId: 'psk-01',
      variantId: 'v_psk_01_2', // base 899
      addonCodes: ['pagdi', 'bansuri'], // +199 + 149 = 1247
      quantity: 1,
    },
  ]);
  assert.strictEqual(cartC.subtotalInr, 899 + 199 + 149);
  console.log('✅ Server-side pricing verification passed.');

  // Test 4: Shiprocket Serviceability
  console.log('\n[Test 4] Testing Shiprocket Pincode Serviceability...');
  const validPincode = await shiprocketService.checkServiceability({ deliveryPostcode: '302001' });
  console.log('Pincode 302001 (Jaipur):', validPincode);
  assert.strictEqual(validPincode.is_serviceable, true);
  assert.ok(validPincode.available_couriers.length > 0);

  const invalidPincode = await shiprocketService.checkServiceability({ deliveryPostcode: '000000' });
  console.log('Pincode 000000:', invalidPincode);
  assert.strictEqual(invalidPincode.is_serviceable, false);
  console.log('✅ Shiprocket serviceability passed.');

  // Test 5: Razorpay Order Creation & Magic Checkout Options
  console.log('\n[Test 5] Creating Razorpay Order & Magic Checkout Options...');
  const rzpOrder = await razorpayService.createOrder({
    amountPaise: cartB.amountPaise,
    receipt: 'KV-TEST-108',
  });
  console.log('Razorpay Order:', rzpOrder);
  assert.ok(rzpOrder.id.startsWith('order_'));
  assert.strictEqual(rzpOrder.amount, cartB.amountPaise);

  // Test 6: Order Persistence & Transactional Items
  console.log('\n[Test 6] Creating Persistent Order in Database...');
  const uniqueOrderNumber = `KV-TEST-${Date.now()}`;
  const orderRecord = await repository.createOrder(
    {
      order_number: uniqueOrderNumber,
      customer_name: 'Ananya Devi',
      customer_phone: '9829044108',
      customer_email: 'ananya@example.com',
      shipping_address_json: JSON.stringify({
        name: 'Ananya Devi',
        phone: '9829044108',
        address_line1: 'Near Govind Dev Ji Temple',
        city: 'Jaipur',
        state: 'Rajasthan',
        pincode: '302002',
      }),
      subtotal_inr: cartB.subtotalInr,
      shipping_inr: cartB.shippingInr,
      total_inr: cartB.totalInr,
      payment_method: 'magic_checkout',
      razorpay_order_id: rzpOrder.id,
      payment_status: 'pending',
      order_status: 'created',
    },
    cartB.items.map((it) => ({
      product_id: it.productId,
      variant_id: it.variantId,
      title_snapshot: it.titleSnapshot,
      variant_label_snapshot: it.variantLabelSnapshot,
      addons_json: JSON.stringify(it.addons),
      unit_price_inr: it.unitPriceInr,
      quantity: it.quantity,
    }))
  );
  console.log('Created order record:', orderRecord.id, orderRecord.order_number);
  assert.strictEqual(orderRecord.order_number, uniqueOrderNumber);
  assert.strictEqual(orderRecord.payment_status, 'pending');

  // Test 7: Payment Verification & Shipment Triggering
  console.log('\n[Test 7] Testing Payment Signature Verification & Shiprocket Dispatch...');
  const testPaymentId = 'pay_test_payment_108';
  // Generate valid HMAC signature
  const expectedSig = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'demoSecretKeyReplaceInProduction')
    .update(`${rzpOrder.id}|${testPaymentId}`)
    .digest('hex');

  const isValidSig = razorpayService.verifyPaymentSignature(rzpOrder.id, testPaymentId, expectedSig);
  assert.strictEqual(isValidSig, true, 'HMAC signature should verify successfully');

  // Update order payment status
  const paidOrder = await repository.updateOrderPayment(orderRecord.id, 'paid', 'confirmed', testPaymentId);
  assert.ok(paidOrder);
  assert.strictEqual(paidOrder.payment_status, 'paid');
  assert.strictEqual(paidOrder.order_status, 'confirmed');

  // Create shipment
  const shipment = await shiprocketService.createShipment(paidOrder);
  console.log('Shipment created:', shipment);
  assert.ok(shipment.awb_code, 'Shipment must return an AWB code');

  await repository.updateOrderShipment(orderRecord.id, {
    shiprocket_order_id: shipment.shiprocket_order_id,
    shiprocket_shipment_id: shipment.shiprocket_shipment_id,
    awb_code: shipment.awb_code,
    order_status: 'packed',
  });

  const finalOrder = await repository.getOrderById(orderRecord.id);
  assert.ok(finalOrder);
  assert.strictEqual(finalOrder.order_status, 'packed');
  assert.ok(finalOrder.awb_code);
  console.log('✅ Payment & shipment lifecycle passed.');

  // Test 8: Bespoke Commission Creation
  console.log('\n[Test 8] Testing Bespoke Commission Request Submission...');
  const commission = await repository.createCommissionRequest({
    name: 'Radhika Sen',
    phone: '9829044108',
    category: 'Custom Mandala Art',
    preferred_size: '24x24" Birch Panel',
    notes: 'Teal and gold leaf radial geometry for home mandir wall.',
  });
  console.log('Created commission:', commission);
  assert.ok(commission.id.startsWith('com_'));
  assert.strictEqual(commission.name, 'Radhika Sen');
  console.log('✅ Bespoke commission persistence passed.');

  // Test 9: Signature Safety (Mismatched-Length HMAC must return false, not throw)
  console.log('\n[Test 9] Testing Malformed / Short Signature Safety...');
  assert.strictEqual(razorpayService.verifyPaymentSignature(rzpOrder.id, testPaymentId, 'short'), false);
  assert.strictEqual(razorpayService.verifyWebhookSignature('{"event":"order.paid"}', 'bad'), false);
  assert.strictEqual(safeTimingEqual('abc', 'abcd'), false);
  assert.strictEqual(safeTimingEqual('secret108', 'secret108'), true);
  console.log('✅ Constant-time signature & length-mismatch safety passed.');

  // Test 10: Pricing Tamper Resistance
  console.log('\n[Test 10] Testing Pricing Tamper Resistance (Invalid Qty, Mismatched Variant, Duplicate Addons)...');
  await assert.rejects(
    () => calculateCartServerSide([{ productId: 'mnd-01', quantity: -5 }]),
    /quantity/i
  );
  await assert.rejects(
    () => calculateCartServerSide([{ productId: 'mnd-01', quantity: Infinity }]),
    /quantity/i
  );
  await assert.rejects(
    () => calculateCartServerSide([{ productId: 'psk-01', variantId: 'v_mnd_01_1', quantity: 1 }]),
    /Invalid variant/i
  );
  const dedupedCart = await calculateCartServerSide([
    { productId: 'psk-01', variantId: 'v_psk_01_2', addonCodes: ['pagdi', 'pagdi'], quantity: 1 },
  ]);
  assert.strictEqual(dedupedCart.subtotalInr, 899 + 199, 'Duplicate addon codes must be deduplicated');
  console.log('✅ Pricing tamper resistance passed.');

  // Test 11: Order Tracking & Shiprocket Webhook Lookup
  console.log('\n[Test 11] Testing Order Tracking & Shiprocket Webhook Lookup...');
  const wrongPhoneTrack = await repository.getOrderByNumberOrAwb(uniqueOrderNumber, '0000000000');
  assert.strictEqual(wrongPhoneTrack, null, 'Wrong phone must not return order');
  const validTrack = await repository.getOrderByNumberOrAwb(uniqueOrderNumber, '9829044108');
  assert.ok(validTrack, 'Valid order_number + phone must return order');
  const webhookUpdated = await repository.updateOrderShipmentByAny(uniqueOrderNumber, {
    order_status: 'shipped',
  });
  assert.strictEqual(webhookUpdated?.order_status, 'shipped');
  console.log('✅ Order tracking & webhook lookup passed.');

  console.log('\n====================================================');
  console.log('🎉 ALL 11 QUALITY & SAFETY TESTS PASSED!');
  console.log('====================================================');
}

runTests().catch((err) => {
  console.error('❌ Test failed with error:', err);
  process.exit(1);
});
