'use client';

import React from 'react';

export type InfoModalTopic = 'size' | 'shipping' | 'care' | 'exchange';

interface InfoModalProps {
  isOpen: boolean;
  topic: InfoModalTopic;
  onClose: () => void;
}

export function InfoModal({ isOpen, topic, onClose }: InfoModalProps) {
  if (!isOpen) return null;

  const contentMap: Record<InfoModalTopic, { eyebrow: string; title: string; content: React.ReactNode }> = {
    size: {
      eyebrow: 'Thakurji Sizing',
      title: 'Poshak Size & Ghera Chart',
      content: (
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-muted leading-relaxed">
            Poshak sizes correspond to the diameter (ghera) of the circular dress base. If your idol sits between two sizes, choose the larger size for comfortable layering.
          </p>
          <div className="overflow-x-auto rounded-xl border border-ink/12">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-sandstone text-ink">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Size</th>
                  <th className="py-2.5 px-3 font-semibold">Ghera Diameter</th>
                  <th className="py-2.5 px-3 font-semibold">Typical Idol Fit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10 bg-surface">
                <tr>
                  <td className="py-2 px-3 font-semibold">Size 0</td>
                  <td className="py-2 px-3">3.0"</td>
                  <td className="py-2 px-3 text-muted">~1.5" miniature</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold">Size 2</td>
                  <td className="py-2 px-3">6.0"</td>
                  <td className="py-2 px-3 text-muted">Small Laddu Gopal</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold">Size 3</td>
                  <td className="py-2 px-3">7.0"</td>
                  <td className="py-2 px-3 text-muted">Medium home altar idol</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold">Size 4</td>
                  <td className="py-2 px-3">8.5"</td>
                  <td className="py-2 px-3 text-muted">Medium-large idol</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold">Size 5</td>
                  <td className="py-2 px-3">10.0"</td>
                  <td className="py-2 px-3 text-muted">Large singhasan idol</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold">Size 6</td>
                  <td className="py-2 px-3">12.0"</td>
                  <td className="py-2 px-3 text-muted">Grand temple-scale idol</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ),
    },
    shipping: {
      eyebrow: 'Dispatch & Packaging',
      title: 'Insured Pan-India Shipping',
      content: (
        <div className="space-y-3 text-xs sm:text-sm text-muted leading-relaxed">
          <p>
            Mandalas are corner-protected, multi-layer bubble cushioned, and sealed in wooden frame boxes against transit impact. Poshaks ship folded in breathable unbleached cotton pouches with moisture-absorbent silica packs.
          </p>
          <div className="p-3 bg-sandstone rounded-xl text-ink font-medium">
            Orders of ₹1,499 or more qualify for <strong>free insured shipping</strong> pan-India. Standard orders carry a flat ₹99 carrier fee.
          </div>
        </div>
      ),
    },
    care: {
      eyebrow: 'Material Care',
      title: 'Caring for Mandalas & Zardozi Poshaks',
      content: (
        <div className="space-y-3 text-xs sm:text-sm text-muted leading-relaxed">
          <p>
            <strong>Mandalas:</strong> Dust lightly with a dry soft sable brush or microfiber cloth. Avoid wet wipes, chemical aerosols, and direct continuous sunlight to preserve the metallic pigments.
          </p>
          <p>
            <strong>Zardozi Poshaks:</strong> Do not machine wash dabka, gota-patti, or metallic zari. Spot-clean gently with mild cotton swab and air out in shade after wear. Store flat or rolled in clean cotton pouches.
          </p>
        </div>
      ),
    },
    exchange: {
      eyebrow: 'Fit Assistance',
      title: 'Size Exchange & Studio Support',
      content: (
        <div className="space-y-3 text-xs sm:text-sm text-muted leading-relaxed">
          <p>
            If a poshak ghera size needs adjustment on an unworn, unwashed piece, reach out within 7 days of delivery with your order reference ID (#KV-XXXXX) and deity measurements.
          </p>
          <p>
            Our Vrindavan &amp; Jaipur atelier will facilitate a size exchange or tailoring alteration. WhatsApp Desk: +91 98290 44108.
          </p>
        </div>
      ),
    },
  };

  const { eyebrow, title, content } = contentMap[topic] || contentMap.size;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="infoModalTitle"
      className="animate-backdrop-in fixed inset-0 z-50 bg-ink/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full sm:max-w-xl bg-surface rounded-t-3xl sm:rounded-2xl max-h-[88vh] overflow-y-auto p-5 sm:p-7 shadow-sheet border border-ink/12"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-ink/10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mayur">
              {eyebrow}
            </p>
            <h3 id="infoModalTitle" className="font-serif text-2xl font-bold text-ink mt-0.5">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reference dialog"
            className="w-9 h-9 rounded-full bg-khadi hover:bg-sandstone text-ink flex items-center justify-center text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-mayur"
          >
            ✕
          </button>
        </div>
        <div className="mt-4 text-sm text-ink">{content}</div>
      </div>
    </div>
  );
}
