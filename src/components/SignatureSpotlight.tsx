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

const ANATOMY_LAYERS = {
  mandala: [
    {
      num: '01',
      label: 'Central Bindu & Inner Lotus',
      value: '24-point hand-spaced radial anchor',
      ringStyle: 'inset-[36%] rounded-full border-2 border-zari-light bg-zari/15',
    },
    {
      num: '02',
      label: 'Metallic Zari Dot Rings',
      value: 'Layered acrylic & antique gold pigment',
      ringStyle: 'inset-[14%] rounded-full border-2 border-dashed border-zari-light bg-zari/10',
    },
    {
      num: '03',
      label: 'Seasoned Birch & UV Seal',
      value: 'Matte archival finish · 12" / 18" / 24"',
      ringStyle: 'inset-2 rounded-2xl border-2 border-zari-light/90',
    },
  ],
  poshak: [
    {
      num: '01',
      label: 'Choli & Pagdi Crest',
      value: 'Adjustable waist tie & matching mukut',
      ringStyle: 'top-[14%] left-[34%] right-[34%] bottom-[52%] rounded-xl border-2 border-zari-light bg-zari/15',
    },
    {
      num: '02',
      label: 'Dabka Zardozi Ghera',
      value: 'Peacock raw silk · Size 0 (3") to Size 6 (12")',
      ringStyle: 'inset-[18%] top-[24%] rounded-full border-2 border-dashed border-zari-light bg-zari/10',
    },
    {
      num: '03',
      label: 'Soft Mulmul Cotton Core',
      value: 'Breathable inner lining gentle on Thakurji',
      ringStyle: 'inset-[38%] top-[42%] rounded-full border-2 border-zari-light',
    },
  ],
};

export function SignatureSpotlight({
  products,
  onOpenProduct,
  onQuickAdd,
}: SignatureSpotlightProps) {
  const { ref, isVisible } = useInView<HTMLElement>({ threshold: 0.12 });
  const mandala = products.find((p) => p.id === 'mnd-01') || products[0];
  const poshak = products.find((p) => p.id === 'psk-01') || products[1];

  const [selectedKey, setSelectedKey] = useState<'mandala' | 'poshak'>('mandala');
  const [activeLayerIdx, setActiveLayerIdx] = useState<number | null>(0);

  if (!mandala) return null;
  const activeProduct = selectedKey === 'poshak' && poshak ? poshak : mandala;
  const layers = ANATOMY_LAYERS[selectedKey];
  const activeLayer = activeLayerIdx !== null ? layers[activeLayerIdx] : null;

  return (
    <section
      ref={ref}
      aria-labelledby="spotlightHeading"
      className="hidden md:block border-b border-ink/10 bg-surface py-16 sm:py-24"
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
              Craft Anatomy &amp; Monograph
            </h2>
          </div>

          {poshak && (
            <div className="inline-flex items-center p-1 rounded-full bg-khadi border border-ink/12 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => {
                  setSelectedKey('mandala');
                  setActiveLayerIdx(0);
                }}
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
                onClick={() => {
                  setSelectedKey('poshak');
                  setActiveLayerIdx(0);
                }}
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
          {/* Left: Interactive 3D Plate with Anatomy Layer Highlight */}
          <div className="lg:col-span-6">
            <div className="bg-sandstone rounded-3xl p-6 sm:p-10 border border-ink/10 flex flex-col items-center justify-center relative">
              <TiltPlate
                maxTilt={14}
                perspective={850}
                scaleOnHover={1.03}
                glare
                className="w-full max-w-sm aspect-square rounded-2xl"
              >
                <div className="relative w-full h-full rounded-2xl overflow-hidden border border-ink/15 shadow-lifted">
                  <ArtworkRenderer
                    artType={activeProduct.artwork_key}
                    imageUrl={activeProduct.image_url}
                    alt={activeProduct.title}
                  />

                  {/* Highlight overlay for selected Craft Anatomy layer */}
                  {activeLayer && (
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute transition-all duration-500 silk-transition ${activeLayer.ringStyle}`}
                      style={{
                        boxShadow: '0 0 0 9999px rgba(28, 25, 23, 0.22)',
                      }}
                    />
                  )}
                </div>

                {activeLayer && (
                  <div
                    className="pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-ink text-khadi text-[11px] font-semibold shadow-sheet whitespace-nowrap border border-zari/40"
                    style={{ transform: 'translateX(-50%) translateZ(28px)' }}
                  >
                    <span className="text-zari-light mr-1.5">{activeLayer.num}</span>
                    {activeLayer.label}
                  </div>
                )}
              </TiltPlate>
            </div>
          </div>

          {/* Right: Editorial Details & Interactive Craft Anatomy */}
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

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted mb-2">
                Select Layer to Inspect Anatomy
              </p>
              <div className="divide-y divide-ink/10 border-y border-ink/10">
                {layers.map((layer, idx) => {
                  const isActive = activeLayerIdx === idx;
                  return (
                    <button
                      key={layer.num}
                      type="button"
                      onMouseEnter={() => setActiveLayerIdx(idx)}
                      onClick={() => setActiveLayerIdx(idx)}
                      className={`w-full text-left py-3.5 px-3 -mx-3 rounded-xl flex items-center justify-between gap-4 transition-colors duration-200 ${
                        isActive ? 'bg-khadi' : 'hover:bg-khadi/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`font-serif text-lg font-bold ${
                            isActive ? 'text-vermilion' : 'text-zari-dark'
                          }`}
                        >
                          {layer.num}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold text-ink">
                          {layer.label}
                        </span>
                      </div>
                      <span className="text-xs text-muted text-right">{layer.value}</span>
                    </button>
                  );
                })}
              </div>
            </div>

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
