import { NextRequest, NextResponse } from 'next/server';
import { razorpayService } from '@/services/razorpay';
import { repository } from '@/db/repository';
import { shiprocketService } from '@/services/shiprocket';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature') || '';

    if (!signature) {
      return NextResponse.json({ error: 'Missing X-Razorpay-Signature header' }, { status: 400 });
    }

    const isValid = razorpayService.verifyWebhookSignature(rawBody, signature);
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 403 });
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event;
    const paymentEntity = payload.payload?.payment?.entity;
    const orderEntity = payload.payload?.order?.entity;

    const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id;
    const razorpayPaymentId = paymentEntity?.id;

    if (razorpayOrderId) {
      const order = await repository.getOrderByRazorpayOrderId(razorpayOrderId);
      if (order) {
        if (event === 'order.paid' || event === 'payment.captured') {
          if (order.payment_status !== 'paid') {
            const updated = await repository.updateOrderPayment(
              order.id,
              'paid',
              'confirmed',
              razorpayPaymentId
            );

            // Trigger shipment
            try {
              const shipment = await shiprocketService.createShipment(updated || order);
              if (shipment) {
                await repository.updateOrderShipment(order.id, {
                  shiprocket_order_id: shipment.shiprocket_order_id,
                  shiprocket_shipment_id: shipment.shiprocket_shipment_id,
                  awb_code: shipment.awb_code,
                  order_status: 'packed',
                });
              }
            } catch (err: any) {
              console.warn('[Webhook Shiprocket Warning]', err.message);
            }
          }
        } else if (event === 'payment.failed') {
          await repository.updateOrderPayment(order.id, 'failed', 'cancelled', razorpayPaymentId);
        }
      }
    }

    return NextResponse.json({ status: 'ok', received_event: event });
  } catch (err: any) {
    console.error('[Razorpay Webhook Error]', err);
    return NextResponse.json({ error: 'Webhook processing failed', details: err.message }, { status: 500 });
  }
}
