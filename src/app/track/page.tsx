'use client';

import React, { useState } from 'react';
import Link from 'next/link';

const STATUS_STEPS = [
  { key: 'created', label: 'Order Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'packed', label: 'Packed at Atelier' },
  { key: 'shipped', label: 'In Transit' },
  { key: 'delivered', label: 'Delivered' },
];

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<any>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOrder(null);

    if (!orderNumber.trim()) {
      setError('Please enter your Order Reference (e.g. KV-10482) or AWB number.');
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams({ orderNumber: orderNumber.trim() });
      if (phone.trim()) params.set('phone', phone.trim());

      const res = await fetch(`/api/orders/track?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Order not found');
      }
      setOrder(data.order);
    } catch (err: any) {
      setError(err.message || 'Could not locate order.');
    } finally {
      setLoading(false);
    }
  };

  const currentStepIdx = order
    ? Math.max(
        0,
        STATUS_STEPS.findIndex((s) => s.key === order.order_status)
      )
    : -1;

  return (
    <div className="min-h-screen bg-khadi text-ink flex flex-col">
      <header className="sticky top-0 z-40 bg-khadi/95 glass-bar border-b border-ink/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-serif text-2xl font-bold text-mayur tracking-tight">
            KalaVrinda
          </Link>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link href="/" className="text-muted hover:text-mayur transition-colors">
              ← Back to Storefront
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="text-center mb-8 animate-fade-up">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-vermilion">
            Dispatch &amp; Logistics
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ink mt-1">
            Track Your Sacred Order
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-2 max-w-md mx-auto">
            Enter your KalaVrinda reference ID (e.g., <code className="font-semibold text-ink">KV-10482</code>) or Shiprocket AWB code to check live dispatch status.
          </p>
        </div>

        <form
          onSubmit={handleTrack}
          className="bg-surface rounded-2xl border border-ink/10 p-5 sm:p-6 shadow-atelier space-y-4 animate-fade-up"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="trackOrderNum" className="block text-xs font-semibold text-ink mb-1">
                Order Reference or AWB *
              </label>
              <input
                id="trackOrderNum"
                type="text"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="KV-10482 or KV-AWB-..."
                className="w-full rounded-xl bg-khadi border border-ink/15 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-mayur"
              />
            </div>
            <div>
              <label htmlFor="trackPhone" className="block text-xs font-semibold text-ink mb-1">
                10-Digit Mobile (Optional)
              </label>
              <input
                id="trackPhone"
                type="tel"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="9829044108"
                className="w-full rounded-xl bg-khadi border border-ink/15 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-mayur"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-vermilion bg-vermilion-soft border border-vermilion/25 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-7 py-3 rounded-full bg-mayur hover:bg-mayur-dark text-khadi text-sm font-semibold transition-colors disabled:opacity-50"
          >
            {loading ? 'Searching Atelier Records...' : 'Check Order Status'}
          </button>
        </form>

        {order && (
          <section className="mt-8 bg-surface rounded-2xl border border-ink/10 p-5 sm:p-7 shadow-atelier space-y-6 animate-fade-up">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-ink/10">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-mayur">
                  Order #{order.order_number}
                </p>
                <h2 className="font-serif text-2xl font-bold text-ink mt-0.5">
                  {order.customer_name}
                </h2>
                {order.shipping?.city && (
                  <p className="text-xs text-muted mt-0.5">
                    Destination: {order.shipping.city} {order.shipping.pincode ? `(${order.shipping.pincode})` : ''}
                  </p>
                )}
              </div>
              <div className="text-left sm:text-right text-xs space-y-1">
                <span className="inline-block px-3 py-1 rounded-full bg-mayur-soft text-mayur font-semibold capitalize">
                  {order.order_status}
                </span>
                <p className="text-muted">
                  Payment: <strong className="text-ink uppercase">{order.payment_status}</strong>
                </p>
                {order.awb_code && (
                  <p className="text-muted">
                    AWB: <strong className="text-ink">{order.awb_code}</strong>
                  </p>
                )}
              </div>
            </div>

            {order.order_status === 'cancelled' ? (
              <div className="p-4 rounded-xl bg-vermilion-soft border border-vermilion/20 text-xs text-vermilion font-medium">
                This order has been cancelled. Contact our studio desk (+91 98290 44108) for assistance.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {STATUS_STEPS.map((st, idx) => {
                  const completed = idx <= currentStepIdx;
                  return (
                    <div
                      key={st.key}
                      className={`p-3 rounded-xl border text-center transition-colors ${
                        completed
                          ? 'bg-mayur text-khadi border-mayur'
                          : 'bg-khadi text-muted border-ink/10'
                      }`}
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider block">
                        Step {idx + 1}
                      </span>
                      <span className="text-xs font-semibold mt-0.5 block">{st.label}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted mb-2.5">
                Items in Dispatch
              </h3>
              <div className="space-y-2">
                {order.items?.map((item: any) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-khadi border border-ink/8 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-ink">{item.title_snapshot}</p>
                      <p className="text-muted">
                        {item.variant_label_snapshot || 'Standard'} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-bold text-ink">
                      ₹{(item.unit_price_inr * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-ink/10 flex justify-between text-sm font-bold text-ink">
                <span>Total Paid / Payable</span>
                <span>₹{Number(order.total_inr).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
