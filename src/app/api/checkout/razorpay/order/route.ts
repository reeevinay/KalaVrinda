import { NextRequest, NextResponse } from 'next/server';
import { calculateCartServerSide } from '@/services/pricing';
import { razorpayService } from '@/services/razorpay';
import { repository } from '@/db/repository';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { items, customer, paymentMethod = 'magic_checkout' } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Cart items are required.' }, { status: 400 });
    }

    if (!customer || !customer.name || !customer.phone) {
      return NextResponse.json(
        { error: 'Customer name and phone number are required for order initiation.' },
        { status: 400 }
      );
    }

    // 1. Calculate price securely on server side
    const pricing = await calculateCartServerSide(items);

    const orderNumber = `KV-${Math.floor(10000 + Math.random() * 90000)}`;

    // 2. Create Razorpay order
    const rzpOrder = await razorpayService.createOrder({
      amountPaise: pricing.amountPaise,
      receipt: orderNumber,
      notes: {
        customer_name: customer.name,
        customer_phone: customer.phone,
        items_count: String(pricing.items.length),
      },
    });

    // 3. Persist order in database with 'pending' status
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

    // 4. Build Razorpay Magic Checkout config
    const magicCheckoutOptions = {
      key: rzpOrder.keyId,
      order_id: rzpOrder.id,
      amount: pricing.amountPaise,
      currency: 'INR',
      name: 'KalaVrinda Atelier',
      description: `Sacred Art Order ${orderNumber}`,
      image: 'https://cdn-icons-png.flaticon.com/512/3247/3247295.png',
      prefill: {
        name: customer.name,
        contact: customer.phone,
        email: customer.email || 'bhakt@kalavrinda.art',
      },
      theme: {
        color: '#0D4F4B',
        backdrop_color: '#F8F4EC',
      },
      modal: {
        confirm_close: true,
      },
      notes: {
        order_id: orderRecord.id,
        order_number: orderRecord.order_number,
      },
    };

    return NextResponse.json({
      success: true,
      orderId: orderRecord.id,
      orderNumber: orderRecord.order_number,
      razorpayOrderId: rzpOrder.id,
      keyId: rzpOrder.keyId,
      amountPaise: pricing.amountPaise,
      subtotalInr: pricing.subtotalInr,
      shippingInr: pricing.shippingInr,
      totalInr: pricing.totalInr,
      magicCheckoutOptions,
    });
  } catch (err: any) {
    console.error('[Create Order Error]', err);
    return NextResponse.json(
      { error: 'Checkout initialization failed', message: err.message },
      { status: 400 }
    );
  }
}
