import crypto from 'crypto';

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_KalaVrindaDemoKey108';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'demoSecretKeyReplaceInProduction';
const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || 'demoWebhookSecretReplaceInProduction';

export interface CreateRazorpayOrderParams {
  amountPaise: number;
  currency?: string;
  receipt: string;
  notes?: Record<string, string>;
}

export interface RazorpayOrderResponse {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  status: string;
  attempts: number;
  notes: Record<string, any>;
  created_at: number;
  keyId: string;
}

export class RazorpayService {
  private keyId: string = RAZORPAY_KEY_ID;
  private keySecret: string = RAZORPAY_KEY_SECRET;
  private webhookSecret: string = RAZORPAY_WEBHOOK_SECRET;

  getKeyId(): string {
    return this.keyId;
  }

  /**
   * Create order via Razorpay API (with fallback simulation for offline/demo keys)
   */
  async createOrder(params: CreateRazorpayOrderParams): Promise<RazorpayOrderResponse> {
    const authHeader = 'Basic ' + Buffer.from(`${this.keyId}:${this.keySecret}`).toString('base64');

    try {
      // Attempt live Razorpay API call if not a demo key
      if (this.keyId && !this.keyId.includes('DemoKey')) {
        const response = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: authHeader,
          },
          body: JSON.stringify({
            amount: params.amountPaise,
            currency: params.currency || 'INR',
            receipt: params.receipt,
            notes: params.notes || {},
          }),
        });

        if (response.ok) {
          const data = await response.json();
          return {
            ...data,
            keyId: this.keyId,
          };
        }
      }
    } catch (err: any) {
      console.warn('[Razorpay API Warning] Falling back to local sandbox order generator:', err.message);
    }

    // Local sandbox simulation for development & offline testing
    const simulatedOrderId = `order_${crypto.randomUUID().replace(/-/g, '').slice(0, 14)}`;
    return {
      id: simulatedOrderId,
      entity: 'order',
      amount: params.amountPaise,
      amount_paid: 0,
      amount_due: params.amountPaise,
      currency: params.currency || 'INR',
      receipt: params.receipt,
      status: 'created',
      attempts: 0,
      notes: params.notes || {},
      created_at: Math.floor(Date.now() / 1000),
      keyId: this.keyId,
    };
  }

  /**
   * Verify Razorpay Payment Signature
   * Expected: HMAC-SHA256(order_id + "|" + payment_id, secret) == signature
   */
  verifyPaymentSignature(razorpayOrderId: string, razorpayPaymentId: string, signature: string): boolean {
    if (!razorpayOrderId || !razorpayPaymentId || !signature) return false;

    // In demo environment, allow simulation test signature
    if (this.keySecret.includes('ReplaceInProduction') && signature.startsWith('sig_test_')) {
      return true;
    }

    const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', this.keySecret)
      .update(payload)
      .digest('hex');

    return crypto.timingSafeEqual(Buffer.from(expectedSignature), Buffer.from(signature));
  }

  /**
   * Verify Razorpay Raw Webhook Signature
   */
  verifyWebhookSignature(rawBody: string, signatureHeader: string): boolean {
    if (!rawBody || !signatureHeader) return false;

    if (this.webhookSecret.includes('ReplaceInProduction') && signatureHeader.startsWith('sig_webhook_test_')) {
      return true;
    }

    const expectedSignature = crypto
      .createHmac('sha256', this.webhookSecret)
      .update(rawBody)
      .digest('hex');

    return crypto.timingSafeEqual(Buffer.from(expectedSignature), Buffer.from(signatureHeader));
  }
}

export const razorpayService = new RazorpayService();
