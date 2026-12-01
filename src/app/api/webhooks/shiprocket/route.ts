import { NextRequest, NextResponse } from 'next/server';
import { shiprocketService } from '@/services/shiprocket';
import { repository } from '@/db/repository';
import { OrderStatus } from '@/db/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ status: 'ok', endpoint: 'KalaVrinda Logistics Webhook' });
}

export async function POST(request: NextRequest) {
  try {
    const tokenHeader =
      request.headers.get('x-api-key') ||
      request.headers.get('shiprocket-token') ||
      request.headers.get('authorization')?.replace('Bearer ', '');

    if (!shiprocketService.verifyWebhookToken(tokenHeader)) {
      return NextResponse.json({ error: 'Unauthorized webhook access token' }, { status: 401 });
    }

    const rawText = await request.text();
    let payload: any = {};
    try {
      payload = rawText ? JSON.parse(rawText) : {};
    } catch {
      payload = {};
    }
    const { order_id, awb, current_status, shipment_id } = payload;

    // Handle Shiprocket "Test Webhook" ping payloads that omit order_id and awb
    if (!order_id && !awb) {
      return NextResponse.json({ status: 'ok', test_ping: true });
    }

    // Map Shiprocket status string to internal OrderStatus
    let targetStatus: OrderStatus = 'shipped';
    const normalized = (current_status || '').toUpperCase();

    if (normalized.includes('DELIVERED')) {
      targetStatus = 'delivered';
    } else if (normalized.includes('CANCEL')) {
      targetStatus = 'cancelled';
    } else if (normalized.includes('OUT FOR DELIVERY') || normalized.includes('IN TRANSIT')) {
      targetStatus = 'shipped';
    } else if (normalized.includes('PICKED UP') || normalized.includes('MANIFEST')) {
      targetStatus = 'packed';
    }

    // Update in database (match by order_number, id, awb_code, or shiprocket_order_id)
    const lookupKey = order_id ? String(order_id) : String(awb);
    const updatedOrder = await repository.updateOrderShipmentByAny(lookupKey, {
      awb_code: awb,
      shiprocket_shipment_id: shipment_id ? String(shipment_id) : undefined,
      order_status: targetStatus,
    });

    return NextResponse.json({
      status: 'success',
      mapped_status: targetStatus,
      order_id,
      awb,
    });
  } catch (err: any) {
    console.error('[Shiprocket Webhook Error]', err);
    return NextResponse.json({ error: 'Webhook processing failed', details: err.message }, { status: 500 });
  }
}
