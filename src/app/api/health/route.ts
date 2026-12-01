import { NextResponse } from 'next/server';
import { repository } from '@/db/repository';

export const dynamic = 'force-dynamic';

export async function GET() {
  const dbHealth = await repository.checkHealth();
  const uptime = process.uptime();

  const isHealthy = dbHealth.status === 'healthy';

  return NextResponse.json(
    {
      app: 'KalaVrinda Production Full-Stack Storefront',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(uptime),
      environment: process.env.NODE_ENV || 'development',
      database: dbHealth,
      integrations: {
        razorpay: {
          configured: Boolean(process.env.RAZORPAY_KEY_ID),
          keyId: process.env.RAZORPAY_KEY_ID ? `${process.env.RAZORPAY_KEY_ID.slice(0, 8)}...` : null,
          magicCheckoutEnabled: true,
        },
        shiprocket: {
          configured: Boolean(process.env.SHIPROCKET_EMAIL && !process.env.SHIPROCKET_EMAIL.includes('kalavrinda.art')),
          pickupPostcode: process.env.SHIPROCKET_PICKUP_POSTCODE || '282007',
          pickupLocation: process.env.SHIPROCKET_PICKUP_LOCATION || 'KalaVrinda_Agra',
        },
      },
      thresholds: {
        freeShippingInr: Number(process.env.FREE_SHIPPING_THRESHOLD || 1499),
        defaultShippingFeeInr: Number(process.env.DEFAULT_SHIPPING_FEE || 99),
      },
    },
    { status: isHealthy ? 200 : 503 }
  );
}
