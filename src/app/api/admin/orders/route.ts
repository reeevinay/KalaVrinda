import { NextRequest, NextResponse } from 'next/server';
import { repository } from '@/db/repository';
import { shiprocketService } from '@/services/shiprocket';
import { isAdminAuthorized, isAdminEnabled } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function PATCH(request: NextRequest) {
  if (!isAdminEnabled()) {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { orderId, order_status, awb_code, triggerShipment } = body;

    if (!orderId) {
      return NextResponse.json({ error: 'orderId is required' }, { status: 400 });
    }

    if (triggerShipment) {
      const order = await repository.getOrderById(orderId);
      if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
      const shipment = await shiprocketService.createShipment(order);
      const updated = await repository.updateOrderShipment(orderId, {
        shiprocket_order_id: shipment.shiprocket_order_id,
        shiprocket_shipment_id: shipment.shiprocket_shipment_id,
        awb_code: shipment.awb_code,
        order_status: 'packed',
      });
      return NextResponse.json({ success: true, order: updated, shipment });
    }

    const updated = await repository.updateOrderShipment(orderId, {
      order_status,
      awb_code,
    });

    return NextResponse.json({ success: true, order: updated });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update order', details: err.message }, { status: 500 });
  }
}
