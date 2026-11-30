import { NextRequest, NextResponse } from 'next/server';
import { repository } from '@/db/repository';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, email, category, preferred_size, budget_inr, notes } = body;

    if (!name || name.trim().length < 2) {
      return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 });
    }

    const cleanedPhone = (phone || '').replace(/\D/g, '');
    if (cleanedPhone.length < 10) {
      return NextResponse.json(
        { error: 'Please provide a valid 10-digit Indian phone or WhatsApp number.' },
        { status: 400 }
      );
    }

    const commission = await repository.createCommissionRequest({
      name: name.trim(),
      phone: cleanedPhone.slice(-10),
      email: email ? email.trim() : null,
      category: category || 'Custom Mandala Art',
      preferred_size: preferred_size || 'Standard',
      budget_inr: budget_inr ? parseInt(budget_inr, 10) : null,
      notes: notes ? notes.trim() : 'Bespoke inquiry submitted from storefront.',
    });

    return NextResponse.json({
      success: true,
      message: 'Sacred commission request recorded. Our studio karigars will contact you on WhatsApp.',
      commission,
    });
  } catch (err: any) {
    console.error('[Commission API Error]', err);
    return NextResponse.json(
      { error: 'Failed to record commission request', details: err.message },
      { status: 500 }
    );
  }
}
