import { NextRequest, NextResponse } from 'next/server';
import { razorpayService } from '@/services/razorpay';
import { shiprocketService } from '@/services/shiprocket';
import { repository } from '@/db/repository';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      orderId,
    } = body;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json(
        { error: 'Missing required Razorpay payment signature attributes.' },
        { status: 400 }
      );
    }

    // 1. Verify HMAC-SHA256 Signature
    const isValid = razorpayService.verifyPaymentSignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );

    if (!isValid) {
      return NextResponse.json(
        { error: 'Payment signature verification failed. Invalid HMAC signature.' },
        { status: 403 }
      );
    }

    // 2. Fetch Order
    const order = orderId
      ? await repository.getOrderById(orderId)
      : await repository.getOrderByRazorpayOrderId(razorpayOrderId);

    if (!order) {
      return NextResponse.json(
        { error: `Order matching Razorpay order ID ${razorpayOrderId} not found.` },
        { status: 404 }
      );
    }

    // Idempotency guard: prevent double stock decrement or duplicate Shiprocket dispatch
    if (order.payment_status === 'paid') {
      return NextResponse.json({
        success: true,
        message: 'Order already verified.',
        order,
      });
    }

    // 3. Update order payment status to 'paid' and order_status to 'confirmed'
    const updatedOrder = await repository.updateOrderPayment(
      order.id,
      'paid',
      'confirmed',
      razorpayPaymentId
    );

    // 4. Decrement variant stock atomically
    if (order.items && order.items.length > 0) {
      for (const item of order.items) {
        if (item.variant_id) {
          await repository.decrementStock(item.variant_id, item.quantity);
        }
      }
    }

    // 5. Trigger Shiprocket shipment creation
    let shipmentResult = null;
    try {
      shipmentResult = await shiprocketService.createShipment(updatedOrder || order);
      if (shipmentResult) {
        await repository.updateOrderShipment(order.id, {
          shiprocket_order_id: shipmentResult.shiprocket_order_id,
          shiprocket_shipment_id: shipmentResult.shiprocket_shipment_id,
          awb_code: shipmentResult.awb_code,
          order_status: 'packed',
        });
      }
    } catch (shipErr: any) {
      console.warn('[Shiprocket Auto-Dispatch Warning]', shipErr.message);
    }

    const finalOrder = await repository.getOrderById(order.id);

    return NextResponse.json({
      success: true,
      message: 'Payment verified and sacred order confirmed.',
      order: finalOrder,
      shipment: shipmentResult,
    });
  } catch (err: any) {
    console.error('[Verify Payment Error]', err);
    return NextResponse.json(
      { error: 'Payment verification failed', details: err.message },
      { status: 500 }
    );
  }
}
