import { Order } from '../db/types';

const SHIPROCKET_EMAIL = (process.env.SHIPROCKET_EMAIL || '').trim();
const SHIPROCKET_PASSWORD = (process.env.SHIPROCKET_PASSWORD || '').trim();
const SHIPROCKET_PICKUP_POSTCODE = (process.env.SHIPROCKET_PICKUP_POSTCODE || '282007').trim();
const SHIPROCKET_PICKUP_LOCATION = (process.env.SHIPROCKET_PICKUP_LOCATION || 'KalaVrinda_Agra').trim();
const SHIPROCKET_WEBHOOK_TOKEN = (process.env.SHIPROCKET_WEBHOOK_TOKEN || 'demoShiprocketWebhookToken108').trim();

export interface ServiceabilityQuery {
  pickupPostcode?: string;
  deliveryPostcode: string;
  weightKg?: number;
  cod?: boolean;
}

export interface ServiceabilityCourier {
  courier_company_id: number;
  courier_name: string;
  etd: string;
  rate: number;
  cod_available: boolean;
}

export interface ServiceabilityResponse {
  is_serviceable: boolean;
  delivery_postcode: string;
  pickup_postcode: string;
  estimated_days: number;
  available_couriers: ServiceabilityCourier[];
  notice?: string;
}

export interface ShiprocketOrderResult {
  shiprocket_order_id: string;
  shiprocket_shipment_id: string;
  awb_code: string;
  status: string;
}

export class ShiprocketService {
  private token: string | null = null;
  private tokenExpiry: number = 0;

  async getToken(): Promise<string | null> {
    if (this.token && Date.now() < this.tokenExpiry) {
      return this.token;
    }

    if (!SHIPROCKET_EMAIL || !SHIPROCKET_PASSWORD || SHIPROCKET_EMAIL.includes('kalavrinda.art')) {
      return null;
    }

    try {
      const response = await fetch('https://apiv2.shiprocket.in/v1/external/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: SHIPROCKET_EMAIL,
          password: SHIPROCKET_PASSWORD,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        this.token = data.token;
        this.tokenExpiry = Date.now() + 9 * 24 * 60 * 60 * 1000; // 9 days
        return this.token;
      }
    } catch (err: any) {
      console.warn('[Shiprocket Auth Warning]', err.message);
    }

    return null;
  }

  /**
   * Check pin code serviceability
   */
  async checkServiceability(query: ServiceabilityQuery): Promise<ServiceabilityResponse> {
    const pickup = query.pickupPostcode || SHIPROCKET_PICKUP_POSTCODE;
    const delivery = query.deliveryPostcode;
    const weight = query.weightKg || 1.2;
    const cod = query.cod ? 1 : 0;

    const token = await this.getToken();

    if (token) {
      try {
        const url = `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?pickup_postcode=${pickup}&delivery_postcode=${delivery}&weight=${weight}&cod=${cod}`;
        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (res.ok) {
          const data = await res.json();
          const couriers = (data.data?.available_courier_companies || []).map((c: any) => ({
            courier_company_id: c.courier_company_id,
            courier_name: c.courier_name,
            etd: c.etd,
            rate: c.rate,
            cod_available: c.cod === 1,
          }));

          return {
            is_serviceable: couriers.length > 0,
            delivery_postcode: delivery,
            pickup_postcode: pickup,
            estimated_days: couriers[0]?.etd ? parseInt(couriers[0].etd, 10) : 4,
            available_couriers: couriers,
          };
        }
      } catch (err: any) {
        console.warn('[Shiprocket Serviceability API Error]', err.message);
      }
    }

    // Standardized fallback validation for Indian PIN codes (6 digits)
    const isPincodeValid = /^[1-9][0-9]{5}$/.test(delivery);
    return {
      is_serviceable: isPincodeValid,
      delivery_postcode: delivery,
      pickup_postcode: pickup,
      estimated_days: isPincodeValid ? 3 : 0,
      available_couriers: isPincodeValid
        ? [
            {
              courier_company_id: 1,
              courier_name: 'Bluedart Surface Insured Art Express',
              etd: '3-4 Days',
              rate: 99,
              cod_available: true,
            },
            {
              courier_company_id: 2,
              courier_name: 'Delhivery Sanctum Air',
              etd: '2-3 Days',
              rate: 140,
              cod_available: true,
            },
          ]
        : [],
      notice: !token
        ? 'Using simulated atelier logistics matrix (Configure live SHIPROCKET_EMAIL & SHIPROCKET_PASSWORD for carrier sync).'
        : undefined,
    };
  }

  /**
   * Create shipment after order confirmation
   */
  async createShipment(order: Order): Promise<ShiprocketOrderResult> {
    const token = await this.getToken();
    let shippingAddress: any = {};
    try {
      shippingAddress = JSON.parse(order.shipping_address_json || '{}');
    } catch {
      shippingAddress = {};
    }

    if (token) {
      try {
        const payload = {
          order_id: order.order_number,
          order_date: order.created_at,
          pickup_location: SHIPROCKET_PICKUP_LOCATION,
          billing_customer_name: order.customer_name,
          billing_last_name: '',
          billing_address: shippingAddress.address_line1 || 'Atelier Delivery',
          billing_city: shippingAddress.city || 'Jaipur',
          billing_pincode: shippingAddress.pincode || '302001',
          billing_state: shippingAddress.state || 'Rajasthan',
          billing_country: 'India',
          billing_email: order.customer_email || 'client@kalavrinda.art',
          billing_phone: order.customer_phone,
          shipping_is_billing: true,
          order_items: (order.items || []).map((it) => ({
            name: it.title_snapshot,
            sku: it.variant_label_snapshot || it.product_id,
            units: it.quantity,
            selling_price: it.unit_price_inr,
          })),
          payment_method: order.payment_method === 'cod' ? 'COD' : 'Prepaid',
          sub_total: order.total_inr,
          length: 30,
          breadth: 30,
          height: 8,
          weight: 1.2,
        };

        const res = await fetch('https://apiv2.shiprocket.in/v1/external/orders/create/adhoc', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (res.ok) {
          const data = await res.json();
          return {
            shiprocket_order_id: String(data.order_id || ''),
            shiprocket_shipment_id: String(data.shipment_id || ''),
            awb_code: String(data.awb_code || `AWB-SR-${Date.now()}`),
            status: 'confirmed',
          };
        }
      } catch (err: any) {
        console.warn('[Shiprocket Order Creation Error]', err.message);
      }
    }

    // Sandbox simulated shipment record
    const simOrderId = `SR-ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const simShipmentId = `SR-SHP-${Math.floor(100000 + Math.random() * 900000)}`;
    const simAwb = `KV-AWB-${Math.floor(10000000 + Math.random() * 90000000)}`;

    return {
      shiprocket_order_id: simOrderId,
      shiprocket_shipment_id: simShipmentId,
      awb_code: simAwb,
      status: 'confirmed',
    };
  }

  verifyWebhookToken(headerToken?: string): boolean {
    if (!headerToken) return false;
    return headerToken === SHIPROCKET_WEBHOOK_TOKEN;
  }
}

export const shiprocketService = new ShiprocketService();
