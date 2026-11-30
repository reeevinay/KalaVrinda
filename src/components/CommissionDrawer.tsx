'use client';

import React, { useState } from 'react';

interface CommissionDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommissionDrawer({ isOpen, onClose }: CommissionDrawerProps) {
  const [category, setCategory] = useState<'Custom Mandala Art' | 'Bespoke Krishna Poshak'>('Custom Mandala Art');
  const [sizePreference, setSizePreference] = useState('18x18" Stretched Canvas (₹2,800 – ₹4,200)');
  const [notes, setNotes] = useState('');
  const [occasionDate, setOccasionDate] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [budgetInr, setBudgetInr] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [successDetails, setSuccessDetails] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (customerName.trim().length < 2) {
      setErrorMsg('Please enter your name so our studio karigars can address you.');
      return;
    }
    const cleanPhone = customerPhone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile or WhatsApp number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/commissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: customerName.trim(),
          phone: cleanPhone.slice(-10),
          category,
          preferred_size: sizePreference,
          budget_inr: budgetInr ? parseInt(budgetInr, 10) : undefined,
          notes: `${notes} | Needed by: ${occasionDate || 'Flexible'}`,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit commission request');
      }

      setSuccessDetails(
        `Thank you, ${customerName}. Your ${category} inquiry for +91 ${cleanPhone.slice(-10)} has been logged into the studio commission queue. Our karigars will message you with layout sketches or fabric swatches within 24 hours.`
      );
      setIsSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setIsSuccess(false);
    setCustomerName('');
    setCustomerPhone('');
    setNotes('');
    setOccasionDate('');
    setBudgetInr('');
    setErrorMsg('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="customDrawerTitle"
      className="animate-backdrop-in fixed inset-0 z-50 bg-ink/60 backdrop-blur-sm flex justify-end"
      onClick={onClose}
    >
      <div
        className="animate-drawer-in w-full max-w-md bg-surface h-full overflow-y-auto p-5 sm:p-6 shadow-sheet border-l border-ink/12 flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          {/* Header */}
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-ink/10">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-vermilion">
                Bespoke Studio
              </p>
              <h3 id="customDrawerTitle" className="font-serif text-2xl font-bold text-ink mt-0.5">
                Custom Order Inquiry
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close bespoke commission drawer"
              className="w-9 h-9 rounded-full bg-khadi hover:bg-sandstone text-ink flex items-center justify-center text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-mayur"
            >
              ✕
            </button>
          </div>

          {!isSuccess ? (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <span className="block text-xs font-semibold text-ink mb-1.5">
                  Commission Category
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="cursor-pointer">
                    <input
                      type="radio"
                      name="customType"
                      checked={category === 'Custom Mandala Art'}
                      onChange={() => {
                        setCategory('Custom Mandala Art');
                        setSizePreference('18x18" Stretched Canvas (₹2,800 – ₹4,200)');
                      }}
                      className="peer sr-only"
                    />
                    <div className="p-3 rounded-xl border border-ink/15 bg-khadi peer-checked:bg-mayur peer-checked:text-khadi peer-checked:border-mayur text-xs font-semibold text-center transition-colors">
                      Mandala Artwork
                    </div>
                  </label>
                  <label className="cursor-pointer">
                    <input
                      type="radio"
                      name="customType"
                      checked={category === 'Bespoke Krishna Poshak'}
                      onChange={() => {
                        setCategory('Bespoke Krishna Poshak');
                        setSizePreference('Laddu Gopal — Size 0 to 2 (3" to 6" Ghera)');
                      }}
                      className="peer sr-only"
                    />
                    <div className="p-3 rounded-xl border border-ink/15 bg-khadi peer-checked:bg-mayur peer-checked:text-khadi peer-checked:border-mayur text-xs font-semibold text-center transition-colors">
                      Krishna Poshak
                    </div>
                  </label>
                </div>
              </div>

              {category === 'Custom Mandala Art' ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Size &amp; Surface
                    </label>
                    <select
                      value={sizePreference}
                      onChange={(e) => setSizePreference(e.target.value)}
                      className="w-full rounded-xl bg-khadi border border-ink/15 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-mayur"
                    >
                      <option value="18x18&quot; Stretched Canvas (₹2,800 – ₹4,200)">
                        18x18" Stretched Canvas (₹2,800 – ₹4,200)
                      </option>
                      <option value="24x24&quot; Birch &amp; Gold-Leaf Panel (₹4,500 – ₹6,800)">
                        24x24" Birch &amp; Gold-Leaf Panel (₹4,500 – ₹6,800)
                      </option>
                      <option value="36x36&quot; Altar / Wall Centerpiece (₹8,500+)">
                        36x36" Altar / Wall Centerpiece (₹8,500+)
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Color Palette &amp; Sacred Motifs
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Peacock teal, antique gold, raw ivory, lotus bindu..."
                      className="w-full rounded-xl bg-khadi border border-ink/15 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:border-mayur"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Deity Size &amp; Ghera Diameter
                    </label>
                    <select
                      value={sizePreference}
                      onChange={(e) => setSizePreference(e.target.value)}
                      className="w-full rounded-xl bg-khadi border border-ink/15 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-mayur"
                    >
                      <option value="Laddu Gopal — Size 0 to 2 (3&quot; to 6&quot; Ghera)">
                        Laddu Gopal — Size 0 to 2 (3" to 6" Ghera)
                      </option>
                      <option value="Laddu Gopal — Size 3 to 5 (7&quot; to 10&quot; Ghera)">
                        Laddu Gopal — Size 3 to 5 (7" to 10" Ghera)
                      </option>
                      <option value="Laddu Gopal Size 6+ or Radha-Krishna Jodi">
                        Laddu Gopal Size 6+ or Radha-Krishna Jodi
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Fabric &amp; Shringar Preferences
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Crimson raw silk with dabka zardozi border, matching mukut..."
                      className="w-full rounded-xl bg-khadi border border-ink/15 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:border-mayur"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Occasion / Target Date
                  </label>
                  <input
                    type="text"
                    value={occasionDate}
                    onChange={(e) => setOccasionDate(e.target.value)}
                    placeholder="Janmashtami / Diwali"
                    className="w-full rounded-xl bg-khadi border border-ink/15 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:border-mayur"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Target Budget (₹ INR)
                  </label>
                  <input
                    type="number"
                    value={budgetInr}
                    onChange={(e) => setBudgetInr(e.target.value)}
                    placeholder="3500"
                    className="w-full rounded-xl bg-khadi border border-ink/15 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:border-mayur"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ananya Sharma"
                    className="w-full rounded-xl bg-khadi border border-ink/15 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:border-mayur"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Mobile / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="9829044108"
                    className="w-full rounded-xl bg-khadi border border-ink/15 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:border-mayur"
                  />
                </div>
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="text-xs font-medium text-vermilion bg-vermilion-soft border border-vermilion/25 rounded-xl px-3.5 py-2.5"
                >
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-full bg-mayur hover:bg-mayur-dark text-khadi font-semibold text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zari disabled:opacity-50 shadow-atelier"
              >
                {isSubmitting ? 'Transmitting to Atelier...' : 'Submit Commission Request'}
              </button>
            </form>
          ) : (
            <div className="mt-6 p-5 rounded-2xl bg-mayur-soft border border-mayur/25 text-ink">
              <p className="text-[11px] font-bold uppercase tracking-wider text-mayur">Inquiry Logged</p>
              <h4 className="font-serif text-xl font-bold text-ink mt-1">We have received your request</h4>
              <p className="text-xs text-muted mt-2 leading-relaxed">{successDetails}</p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-4 px-4 py-2 rounded-full bg-mayur text-khadi text-xs font-semibold hover:bg-mayur-dark transition-colors"
              >
                Send Another Inquiry
              </button>
            </div>
          )}
        </div>

        <p className="text-[11px] text-muted mt-6 pt-4 border-t border-ink/10 leading-relaxed">
          Custom pieces are confirmed with you before production begins. Typical turnaround is 6–10 business days.
        </p>
      </div>
    </div>
  );
}
