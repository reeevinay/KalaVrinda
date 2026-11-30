import { NextRequest, NextResponse } from 'next/server';
import { repository } from '@/db/repository';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id) {
      const product = await repository.getProductById(id);
      if (!product) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 });
      }
      return NextResponse.json({ product });
    }

    const category = searchParams.get('category') || undefined;
    const subCategory = searchParams.get('subCategory') || undefined;
    const search = searchParams.get('search') || undefined;
    const sort = (searchParams.get('sort') as any) || 'featured';

    const products = await repository.getProducts({
      category,
      subCategory,
      search,
      sort,
    });

    const allAddons = await repository.getAddons();

    return NextResponse.json({
      count: products.length,
      products,
      addons: allAddons,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Failed to fetch catalog', details: err.message },
      { status: 500 }
    );
  }
}
