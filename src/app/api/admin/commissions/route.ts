import { NextRequest, NextResponse } from 'next/server';
import { repository } from '@/db/repository';
import { isAdminAuthorized } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function PATCH(request: NextRequest) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, status } = body;
    if (!id || !status) {
      return NextResponse.json({ error: 'id and status are required' }, { status: 400 });
    }

    const ok = await repository.updateCommissionStatus(id, status);
    return NextResponse.json({ success: ok });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update commission', details: err.message }, { status: 500 });
  }
}
