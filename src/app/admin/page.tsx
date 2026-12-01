'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const [passcode, setPasscode] = useState('');
  const [authorized, setAuthorized] = useState(false);
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<'orders' | 'catalog' | 'commissions'>('orders');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [commissions, setCommissions] = useState<any[]>([]);

  // New Product Form
  const [newProd, setNewProd] = useState({
    title: '',
    category: 'mandala',
    sub_category: 'Dot & Zari',
    base_price_inr: '',
    stock_qty: '10',
    image_url: '',
    description: '',
  });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const loadOverview = async (pwd: string) => {
    setLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { 'x-admin-password': pwd },
      });
      if (res.status === 401) {
        setAuthorized(false);
        setAuthError('Invalid studio passcode.');
        return;
      }
      const data = await res.json();
      setProducts(data.products || []);
      setOrders(data.orders || []);
      setCommissions(data.commissions || []);
      setAuthorized(true);
      sessionStorage.setItem('kv_admin_pass', pwd);
    } catch {
      setAuthError('Failed to connect to admin API.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const saved = sessionStorage.getItem('kv_admin_pass');
    if (saved) {
      setPasscode(saved);
      loadOverview(saved);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loadOverview(passcode);
  };

  const handleUpdateOrder = async (orderId: string, payload: Record<string, any>) => {
    const res = await fetch('/api/admin/orders', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': passcode,
      },
      body: JSON.stringify({ orderId, ...payload }),
    });
    if (res.ok) {
      notify('Order updated');
      loadOverview(passcode);
    }
  };

  const handleUpdateProduct = async (id: string, fields: Record<string, any>) => {
    const res = await fetch('/api/admin/products', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': passcode,
      },
      body: JSON.stringify({ id, ...fields }),
    });
    if (res.ok) {
      notify('Creation saved');
      loadOverview(passcode);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProd.title || !newProd.base_price_inr) return;
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': passcode,
      },
      body: JSON.stringify(newProd),
    });
    if (res.ok) {
      notify('New creation added to catalog');
      setNewProd({
        title: '',
        category: 'mandala',
        sub_category: 'Dot & Zari',
        base_price_inr: '',
        stock_qty: '10',
        image_url: '',
        description: '',
      });
      loadOverview(passcode);
    }
  };

  const handleUpdateCommission = async (id: string, status: string) => {
    const res = await fetch('/api/admin/commissions', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': passcode,
      },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      notify('Commission status updated');
      loadOverview(passcode);
    }
  };

  if (!authorized) {
    return (
      <div className="min-h-screen bg-khadi flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm bg-surface rounded-2xl border border-ink/12 p-6 shadow-sheet space-y-4"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mayur">
              KalaVrinda Studio
            </p>
            <h1 className="font-serif text-3xl font-bold text-ink mt-1">Atelier Admin</h1>
            <p className="text-xs text-muted mt-1">
              Enter your studio passcode (`ADMIN_PASSWORD`) to manage catalog, stock, orders, and commissions.
            </p>
          </div>
          <input
            type="password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="Studio passcode"
            className="w-full rounded-xl bg-khadi border border-ink/15 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-mayur"
          />
          {authError && (
            <p className="text-xs font-medium text-vermilion bg-vermilion-soft rounded-xl px-3 py-2">
              {authError}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-mayur hover:bg-mayur-dark text-khadi text-sm font-semibold transition-colors"
          >
            {loading ? 'Verifying...' : 'Unlock Studio'}
          </button>
          <div className="text-center">
            <Link href="/" className="text-xs text-muted hover:text-mayur underline">
              ← Return to Storefront
            </Link>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-khadi text-ink pb-16">
      <header className="sticky top-0 z-40 bg-khadi/95 glass-bar border-b border-ink/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="font-serif text-2xl font-bold text-mayur">
              KalaVrinda
            </Link>
            <span className="px-2.5 py-0.5 rounded-full bg-mayur-soft text-mayur text-[11px] font-semibold">
              Studio Admin
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <button
              type="button"
              onClick={() => loadOverview(passcode)}
              className="px-3 py-1.5 rounded-full bg-surface border border-ink/15 hover:border-mayur"
            >
              Refresh
            </button>
            <Link href="/" className="text-muted hover:text-mayur">
              View Storefront →
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-surface rounded-2xl border border-ink/10 p-4 shadow-atelier">
            <p className="text-[11px] uppercase tracking-wider text-muted font-semibold">Orders</p>
            <p className="font-serif text-3xl font-bold text-ink mt-1">{orders.length}</p>
          </div>
          <div className="bg-surface rounded-2xl border border-ink/10 p-4 shadow-atelier">
            <p className="text-[11px] uppercase tracking-wider text-muted font-semibold">Creations</p>
            <p className="font-serif text-3xl font-bold text-ink mt-1">{products.length}</p>
          </div>
          <div className="bg-surface rounded-2xl border border-ink/10 p-4 shadow-atelier">
            <p className="text-[11px] uppercase tracking-wider text-muted font-semibold">Commissions</p>
            <p className="font-serif text-3xl font-bold text-ink mt-1">{commissions.length}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-ink/10 pb-3">
          {(['orders', 'catalog', 'commissions'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-full text-xs font-semibold capitalize transition-colors ${
                activeTab === tab
                  ? 'bg-mayur text-khadi'
                  : 'bg-surface text-ink border border-ink/12 hover:border-mayur'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* TAB 1: ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <p className="text-sm text-muted bg-surface p-8 rounded-2xl border border-ink/10 text-center">
                No orders recorded yet.
              </p>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-surface rounded-2xl border border-ink/10 p-5 shadow-atelier space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold text-mayur">#{order.order_number}</p>
                      <h3 className="font-serif text-xl font-bold text-ink">
                        {order.customer_name} · +91 {order.customer_phone}
                      </h3>
                      <p className="text-xs text-muted">
                        Total: <strong className="text-ink">₹{order.total_inr}</strong> · Payment:{' '}
                        <span className="uppercase font-semibold">{order.payment_status}</span> ({order.payment_method})
                      </p>
                      {order.awb_code && (
                        <p className="text-xs text-muted mt-0.5">
                          AWB: <strong className="text-ink">{order.awb_code}</strong>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={order.order_status}
                        onChange={(e) => handleUpdateOrder(order.id, { order_status: e.target.value })}
                        className="rounded-full bg-khadi border border-ink/15 px-3 py-1.5 text-xs font-semibold"
                      >
                        <option value="created">Created</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="packed">Packed</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>

                      {!order.awb_code && (
                        <button
                          type="button"
                          onClick={() => handleUpdateOrder(order.id, { triggerShipment: true })}
                          className="px-3.5 py-1.5 rounded-full bg-zari text-ink text-xs font-semibold hover:bg-zari-light"
                        >
                          Dispatch Shiprocket
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: CATALOG & PHOTOS */}
        {activeTab === 'catalog' && (
          <div className="space-y-8">
            <form
              onSubmit={handleCreateProduct}
              className="bg-surface rounded-2xl border border-ink/10 p-5 shadow-atelier space-y-4"
            >
              <h2 className="font-serif text-2xl font-bold text-ink">+ Add New Creation</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Title (e.g. Govardhan Peacock Mandala)"
                  value={newProd.title}
                  onChange={(e) => setNewProd({ ...newProd, title: e.target.value })}
                  className="rounded-xl bg-khadi border border-ink/15 px-3.5 py-2 text-sm"
                />
                <select
                  value={newProd.category}
                  onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                  className="rounded-xl bg-khadi border border-ink/15 px-3.5 py-2 text-sm"
                >
                  <option value="mandala">Mandala Art</option>
                  <option value="poshak">Krishna Poshak</option>
                  <option value="combo">Altar Set</option>
                </select>
                <input
                  type="number"
                  required
                  placeholder="Base Price (INR)"
                  value={newProd.base_price_inr}
                  onChange={(e) => setNewProd({ ...newProd, base_price_inr: e.target.value })}
                  className="rounded-xl bg-khadi border border-ink/15 px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Sub-category (e.g. Dot & Zari)"
                  value={newProd.sub_category}
                  onChange={(e) => setNewProd({ ...newProd, sub_category: e.target.value })}
                  className="rounded-xl bg-khadi border border-ink/15 px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder='Photo URL or JSON array ["https://..."]'
                  value={newProd.image_url}
                  onChange={(e) => setNewProd({ ...newProd, image_url: e.target.value })}
                  className="rounded-xl bg-khadi border border-ink/15 px-3.5 py-2 text-sm"
                />
              </div>
              <textarea
                placeholder="Description..."
                value={newProd.description}
                onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                className="w-full rounded-xl bg-khadi border border-ink/15 px-3.5 py-2 text-sm"
                rows={2}
              />
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-mayur text-khadi text-xs font-semibold hover:bg-mayur-dark"
              >
                Create Product
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {products.map((prod) => (
                <ProductAdminCard
                  key={prod.id}
                  product={prod}
                  onSave={(fields) => handleUpdateProduct(prod.id, fields)}
                />
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: COMMISSIONS */}
        {activeTab === 'commissions' && (
          <div className="space-y-4">
            {commissions.length === 0 ? (
              <p className="text-sm text-muted bg-surface p-8 rounded-2xl border border-ink/10 text-center">
                No bespoke commission requests yet.
              </p>
            ) : (
              commissions.map((c) => (
                <div
                  key={c.id}
                  className="bg-surface rounded-2xl border border-ink/10 p-5 shadow-atelier flex flex-wrap items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-bold text-vermilion">{c.category}</p>
                    <h3 className="font-serif text-xl font-bold text-ink">
                      {c.name} · +91 {c.phone}
                    </h3>
                    <p className="text-xs text-muted mt-1">
                      Size: <strong className="text-ink">{c.preferred_size}</strong>
                      {c.budget_inr ? ` · Budget: ₹${c.budget_inr}` : ''}
                    </p>
                    <p className="text-xs text-ink mt-1.5 bg-khadi p-2.5 rounded-xl border border-ink/8">
                      {c.notes}
                    </p>
                  </div>
                  <select
                    value={c.status}
                    onChange={(e) => handleUpdateCommission(c.id, e.target.value)}
                    className="rounded-full bg-khadi border border-ink/15 px-3 py-1.5 text-xs font-semibold"
                  >
                    <option value="new">New</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="contacted">Contacted</option>
                    <option value="commissioned">Commissioned</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-ink text-khadi text-xs font-semibold shadow-sheet">
          {toast}
        </div>
      )}
    </div>
  );
}

function ProductAdminCard({
  product,
  onSave,
}: {
  product: any;
  onSave: (fields: Record<string, any>) => void;
}) {
  const [price, setPrice] = useState(String(product.base_price_inr));
  const [stock, setStock] = useState(String(product.stock_qty));
  const [imageUrl, setImageUrl] = useState(product.image_url || '');

  return (
    <div className="bg-surface rounded-2xl border border-ink/10 p-4 shadow-atelier space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-mayur">
            {product.category} · {product.sub_category}
          </span>
          <h3 className="font-serif text-lg font-bold text-ink">{product.title}</h3>
        </div>
        <span className="text-[11px] text-muted font-mono">{product.id}</span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[11px] font-semibold text-muted mb-1">Price (₹)</label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full rounded-xl bg-khadi border border-ink/15 px-3 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-muted mb-1">Stock Qty</label>
          <input
            type="number"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="w-full rounded-xl bg-khadi border border-ink/15 px-3 py-1.5 text-xs"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-semibold text-muted mb-1">
          Photo URL (Cloudinary / Image URL or JSON array)
        </label>
        <input
          type="text"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://res.cloudinary.com/.../mandala.jpg"
          className="w-full rounded-xl bg-khadi border border-ink/15 px-3 py-1.5 text-xs"
        />
      </div>

      <button
        type="button"
        onClick={() =>
          onSave({
            base_price_inr: Number(price),
            stock_qty: Number(stock),
            image_url: imageUrl.trim() || null,
          })
        }
        className="px-4 py-2 rounded-full bg-mayur text-khadi text-xs font-semibold hover:bg-mayur-dark"
      >
        Save Changes
      </button>
    </div>
  );
}
