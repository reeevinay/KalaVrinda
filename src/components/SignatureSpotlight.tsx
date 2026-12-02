'use client';

import React, { useState } from 'react';
import { Product } from '@/db/types';
import { ArtworkRenderer } from './ArtworkRenderer';
import { TiltPlate } from './TiltPlate';
import { useInView } from '@/hooks/useInView';

interface SignatureSpotlightProps {
  products: Product[];
  onOpenProduct: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export function SignatureSpotlight({
  products,
  onOpenProduct,
  onQuickAdd,
}: SignatureSpotlightProps) {
  const { ref, isVisible } = useInView<HTMLElement>({ threshold: 0.12 });
  const mandala = products.find((p) => p.id === 'mnd-01') || products[0];
  const poshak = products.find((p) => p.id === 'psk-01') || products[1];

  const [selectedKey, setSelectedKey] = useState<'mandala' | 'poshak'>('mandala');

  if (!mandala) return null;
  const activeProduct = selectedKey === 'poshak' && poshak ? poshak : mandala;

  const specs =
    activeProduct.category === 'mandala'
      ? [
          { label: 'Surface', value: 'Seasoned Birch Ply / Archival Panel' },
          { label: 'Pigment', value: 'Hand-Placed Acrylic & Metallic Zari' },
          { label: 'Formats', value: '12" · 18" Framed · 24" Collector' },
        ]
      : [
          { label: 'Textile', value: 'Peacock Raw Silk & Mulmul Lining' },
          { label: 'Embroidery', value: 'Hand-Worked Dabka Zardozi Trim' },
          { label: 'Ghera Fit', value: 'Size 0 (3") through Size 6 (12")' },
        ];

  return (
    <section
      ref={ref}
      aria-labelledby="spotlightHeading"
      className="border-b border-ink/10 bg-surface py-14 sm:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-ink/10 ${
            isVisible ? 'reveal-visible' : 'reveal-hidden'
          }`}
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-vermilion">
              02 — Signature Edition
            </p>
            <h2
              id="spotlightHeading"
              className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-1"
            >
              Atelier Monograph
            </h2>
          </div>

          {poshak && (
            <div className="inline-flex items-center p-1 rounded-full bg-khadi border border-ink/12 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setSelectedKey('mandala')}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 silk-transition ${
                  selectedKey === 'mandala'
                    ? 'bg-mayur text-khadi shadow-sm'
                    : 'text-muted hover:text-ink'
                }`}
              >
                01 · Mandala
              </button>
              <button
                type="button"
                onClick={() => setSelectedKey('poshak')}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 silk-transition ${
                  selectedKey === 'poshak'
                    ? 'bg-mayur text-khadi shadow-sm'
                    : 'text-muted hover:text-ink'
                }`}
              >
                02 · Poshak
              </button>
            </div>
          )}
        </div>

        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-10 ${
            isVisible ? 'reveal-visible' : 'reveal-hidden'
          }`}
        >
          {/* Left: Interactive 3D Plate */}
          <div className="lg:col-span-6">
            <div className="bg-sandstone rounded-3xl p-6 sm:p-10 border border-ink/10 flex items-center justify-center">
              <TiltPlate
                maxTilt={14}
                perspective={850}
                scaleOnHover={1.03}
                glare
                className="w-full max-w-sm aspect-square rounded-2xl"
              >
                <div className="w-full h-full rounded-2xl overflow-hidden border border-ink/15 shadow-lifted">
                  <ArtworkRenderer
                    artType={activeProduct.artwork_key}
                    imageUrl={activeProduct.image_url}
                    alt={activeProduct.title}
                  />
                </div>
              </TiltPlate>
            </div>
          </div>

          {/* Right: Editorial Details & Numbered Specs */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mayur">
                {activeProduct.sub_category}
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-1.5 leading-tight">
                {activeProduct.title}
              </h3>
              <p className="mt-3 text-sm sm:text-base text-muted leading-relaxed">
                {activeProduct.description}
              </p>
            </div>

            <dl className="divide-y divide-ink/10 border-y border-ink/10">
              {specs.map((spec) => (
                <div key={spec.label} className="py-3 flex items-center justify-between gap-4 text-xs sm:text-sm">
                  <dt className="text-muted font-medium">{spec.label}</dt>
                  <dd className="text-ink font-semibold text-right">{spec.value}</dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-muted block">
                  Starting From
                </span>
                <span className="font-serif text-3xl font-bold text-ink">
                  ₹{activeProduct.base_price_inr.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onQuickAdd(activeProduct)}
                  className="px-5 py-3 rounded-full bg-khadi hover:bg-sandstone text-ink border border-ink/15 text-xs sm:text-sm font-semibold active:scale-[0.97] transition-all"
                >
                  Quick Add
                </button>
                <button
                  type="button"
                  onClick={() => onOpenProduct(activeProduct.id)}
                  className="px-6 py-3 rounded-full bg-mayur hover:bg-mayur-dark text-khadi text-xs sm:text-sm font-semibold active:scale-[0.97] transition-all shadow-atelier"
                >
                  Inspect Craft &amp; Sizes →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
