import { NextRequest, NextResponse } from 'next/server';
import { repository } from '@/db/repository';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orderNumber = searchParams.get('orderNumber') || searchParams.get('q') || '';
    const phone = searchParams.get('phone') || undefined;

    if (!orderNumber.trim()) {
      return NextResponse.json(
        { error: 'Please provide an Order Reference (e.g. KV-10482) or AWB number.' },
        { status: 400 }
      );
    }

    const order = await repository.getOrderByNumberOrAwb(orderNumber, phone);
    if (!order) {
      return NextResponse.json(
        { error: 'No matching order found. Please check your Order Reference and mobile number.' },
        { status: 404 }
      );
    }

    let shippingSummary: { city?: string; state?: string; pincode?: string } = {};
    try {
      const parsed = JSON.parse(order.shipping_address_json || '{}');
      shippingSummary = {
        city: parsed.city || '',
        state: parsed.state || '',
        pincode: parsed.pincode || '',
      };
    } catch {
      shippingSummary = {};
    }

    return NextResponse.json({
      order: {
        order_number: order.order_number,
        customer_name: order.customer_name,
        subtotal_inr: order.subtotal_inr,
        shipping_inr: order.shipping_inr,
        total_inr: order.total_inr,
        payment_method: order.payment_method,
        payment_status: order.payment_status,
        order_status: order.order_status,
        shiprocket_order_id: order.shiprocket_order_id,
        shiprocket_shipment_id: order.shiprocket_shipment_id,
        awb_code: order.awb_code,
        created_at: order.created_at,
        shipping: shippingSummary,
        items: order.items || [],
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Order tracking lookup failed', details: err.message },
      { status: 500 }
    );
  }
}
