import { NextRequest, NextResponse } from 'next/server';
import { shiprocketService } from '@/services/shiprocket';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const deliveryPostcode = searchParams.get('deliveryPostcode') || searchParams.get('pincode');
    const pickupPostcode = searchParams.get('pickupPostcode') || undefined;
    const weightKg = searchParams.get('weightKg') ? parseFloat(searchParams.get('weightKg')!) : 1.2;
    const cod = searchParams.get('cod') === 'true' || searchParams.get('cod') === '1';

    if (!deliveryPostcode) {
      return NextResponse.json(
        { error: 'deliveryPostcode query parameter is required (6-digit Indian PIN code)' },
        { status: 400 }
      );
    }

    if (!/^\d{6}$/.test(deliveryPostcode.trim())) {
      return NextResponse.json(
        {
          is_serviceable: false,
          error: 'Invalid postal code format. Please provide a 6-digit Indian PIN code.',
        },
        { status: 422 }
      );
    }

    const result = await shiprocketService.checkServiceability({
      pickupPostcode,
      deliveryPostcode: deliveryPostcode.trim(),
      weightKg,
      cod,
    });

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Shiprocket serviceability query failed', details: err.message },
      { status: 500 }
    );
  }
}
