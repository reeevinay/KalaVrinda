import { NextRequest, NextResponse } from 'next/server';
import { repository } from '@/db/repository';
import { isAdminAuthorized } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized admin passcode' }, { status: 401 });
  }

  try {
    const [products, orders, commissions] = await Promise.all([
      repository.getProducts(),
      repository.getAllOrders(50),
      repository.getAllCommissions(50),
    ]);

    return NextResponse.json({
      products,
      orders,
      commissions,
    });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to load admin overview', details: err.message }, { status: 500 });
  }
}
