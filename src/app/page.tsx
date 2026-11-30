import React from 'react';
import { repository } from '@/db/repository';
import { StorefrontClient } from '@/components/StorefrontClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const products = await repository.getProducts();

  return <StorefrontClient initialProducts={products} />;
}
