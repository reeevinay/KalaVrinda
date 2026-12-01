import { NextRequest, NextResponse } from 'next/server';
import { repository } from '@/db/repository';
import { isAdminAuthorized, isAdminEnabled } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  if (!isAdminEnabled()) {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!body.title || !body.category || !body.base_price_inr) {
      return NextResponse.json(
        { error: 'title, category, and base_price_inr are required' },
        { status: 400 }
      );
    }

    const product = await repository.createProduct({
      title: String(body.title).trim(),
      category: body.category,
      sub_category: String(body.sub_category || 'Atelier Special').trim(),
      base_price_inr: Number(body.base_price_inr),
      stock_qty: Number(body.stock_qty ?? 10),
      description: String(body.description || 'Handcrafted KalaVrinda studio creation.').trim(),
      craft_notes: String(body.craft_notes || 'Handcrafted in small batches.').trim(),
      artwork_key: body.artwork_key || undefined,
      image_url: body.image_url ? String(body.image_url).trim() : null,
      variantLabel: body.variantLabel ? String(body.variantLabel).trim() : undefined,
    });

    return NextResponse.json({ success: true, product });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to create product', details: err.message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!isAdminEnabled()) {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, variantId, variantStockQty, ...fields } = body;

    if (variantId && variantStockQty !== undefined) {
      const ok = await repository.updateVariantStock(variantId, Number(variantStockQty));
      return NextResponse.json({ success: ok });
    }

    if (!id) {
      return NextResponse.json({ error: 'Product id is required' }, { status: 400 });
    }

    const updated = await repository.updateProduct(id, {
      title: fields.title,
      base_price_inr: fields.base_price_inr !== undefined ? Number(fields.base_price_inr) : undefined,
      stock_qty: fields.stock_qty !== undefined ? Number(fields.stock_qty) : undefined,
      image_url: fields.image_url !== undefined ? fields.image_url : undefined,
      description: fields.description,
      craft_notes: fields.craft_notes,
      is_active: fields.is_active !== undefined ? Number(fields.is_active) : undefined,
    });

    return NextResponse.json({ success: true, product: updated });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update product', details: err.message }, { status: 500 });
  }
}
