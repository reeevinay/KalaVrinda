'use client';

import React, { useState, useEffect } from 'react';
import { Product, ProductVariant, ShringarAddon } from '@/db/types';
import { ArtworkRenderer, parseImageUrls } from './ArtworkRenderer';
import { TiltPlate } from './TiltPlate';

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (configuredItem: {
    productId: string;
    variantId?: string;
    variantLabel: string;
    addonCodes: string[];
    addonLabels: string[];
    unitPrice: number;
    title: string;
    artType: string;
  }) => void;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onOpenSizeGuide: () => void;
}

export function ProductDetailModal({
  product,
  isOpen,
  onClose,
  onAddToCart,
  isWishlisted,
  onToggleWishlist,
  onOpenSizeGuide,
}: ProductDetailModalProps) {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'artwork' | 'zoom' | 'scale'>('artwork');
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  useEffect(() => {
    if (product) {
      setSelectedVariantIdx(0);
      setSelectedAddons([]);
      setViewMode('artwork');
      setActivePhotoIdx(0);
    }
  }, [product]);

  if (!isOpen || !product) return null;

  const galleryUrls = parseImageUrls(product.image_url);
  const currentImageUrl = galleryUrls[activePhotoIdx] || galleryUrls[0] || null;

  const isMandala = product.category === 'mandala';
  const variants = product.variants || [];
  const currentVariant: ProductVariant | undefined = variants[selectedVariantIdx];
  const addons = product.addons || [];

  // Compute total price
  let currentPrice = product.base_price_inr;
  if (currentVariant) {
    currentPrice += currentVariant.price_delta_inr;
  }
  for (const addonCode of selectedAddons) {
    const addon = addons.find((a) => a.code === addonCode || a.id === addonCode);
    if (addon) {
      currentPrice += addon.price_inr;
    }
  }

  const toggleAddon = (code: string) => {
    setSelectedAddons((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleAdd = () => {
    const activeAddons = addons.filter(
      (a) => selectedAddons.includes(a.code) || selectedAddons.includes(a.id)
    );
    const addonLabels = activeAddons.map((a) => a.name);
    const addonCodes = activeAddons.map((a) => a.code);

    onAddToCart({
      productId: product.id,
      variantId: currentVariant?.id,
      variantLabel: currentVariant?.label || 'Standard Edition',
      addonCodes,
      addonLabels,
      unitPrice: currentPrice,
      title: product.title,
      artType: product.artwork_key,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="productModalTitle"
      className="animate-backdrop-in fixed inset-0 z-50 bg-ink/60 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full md:max-w-4xl bg-surface rounded-t-3xl md:rounded-2xl max-h-[92vh] overflow-y-auto shadow-sheet border border-ink/12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle */}
        <div className="md:hidden flex justify-center pt-3 pb-1 sticky top-0 bg-surface/95 z-20">
          <div className="w-10 h-1 rounded-full bg-ink/20" />
        </div>

        <div className="p-4 sm:p-7">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-ink/10">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mayur">
                {product.sub_category}
              </p>
              <h3 id="productModalTitle" className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-0.5">
                {product.title}
              </h3>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  isWishlisted
                    ? 'bg-vermilion-soft text-vermilion border-vermilion/30'
                    : 'bg-khadi text-ink border-ink/15 hover:border-mayur'
                }`}
              >
                {isWishlisted ? 'Saved' : 'Save'}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product details"
                className="w-9 h-9 rounded-full bg-khadi hover:bg-sandstone text-ink flex items-center justify-center text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-mayur"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 items-start">
            {/* Left: Artwork / Scale Inspector */}
            <div>
              <div
                onMouseMove={(e) => {
                  if (viewMode !== 'zoom') return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
                  const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
                  setZoomOrigin({ x, y });
                }}
                onMouseLeave={() => {
                  if (viewMode === 'zoom') setZoomOrigin({ x: 50, y: 50 });
                }}
                className={`aspect-square rounded-2xl border border-ink/12 bg-sandstone flex items-center justify-center relative ${
                  viewMode === 'zoom' ? 'overflow-hidden' : 'p-4'
                }`}
              >
                {viewMode === 'scale' ? (
                  isMandala ? (
                    <div className="w-full h-full bg-sandstone flex flex-col items-center justify-between p-3">
                      <span className="text-[11px] font-semibold text-muted uppercase tracking-wider">
                        Wall Proportion Reference
                      </span>
                      <TiltPlate maxTilt={15} perspective={800} scaleOnHover={1.05} glare className="w-44 h-44 rounded-xl my-auto">
                        <div className="w-full h-full rounded-xl overflow-hidden border-4 border-ink/85 shadow-lifted">
                          <ArtworkRenderer artType={product.artwork_key} />
                        </div>
                      </TiltPlate>
                      <div className="w-full pt-2 border-t border-ink/15 flex items-center justify-between text-[11px] text-muted">
                        <span>Eye-level hang: 57&quot;–60&quot;</span>
                        <span>12&quot; / 18&quot; / 24&quot;</span>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full bg-surface rounded-xl p-4 flex flex-col justify-between">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-mayur">
                          Ghera Reference
                        </p>
                        <h4 className="font-serif text-xl font-bold text-ink mt-0.5">
                          Measuring Thakurji Dress
                        </h4>
                      </div>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between p-2.5 rounded-xl bg-khadi border border-ink/8">
                          <span className="font-medium">Size 0 – 1</span>
                          <span className="font-semibold text-ink">3&quot; – 4.5&quot; diameter</span>
                        </div>
                        <div className="flex justify-between p-2.5 rounded-xl bg-khadi border border-ink/8">
                          <span className="font-medium">Size 2 – 3</span>
                          <span className="font-semibold text-ink">6&quot; – 7&quot; diameter</span>
                        </div>
                        <div className="flex justify-between p-2.5 rounded-xl bg-khadi border border-ink/8">
                          <span className="font-medium">Size 4 – 5</span>
                          <span className="font-semibold text-ink">8.5&quot; – 10&quot; diameter</span>
                        </div>
                        <div className="flex justify-between p-2.5 rounded-xl bg-khadi border border-ink/8">
                          <span className="font-medium">Size 6+</span>
                          <span className="font-semibold text-ink">12&quot;+ diameter</span>
                        </div>
                      </div>
                      <p className="text-[11px] text-muted">
                        Measure straight across the widest part of the dress or skirt base.
                      </p>
                    </div>
                  )
                ) : viewMode === 'zoom' ? (
                  <div
                    className="w-full h-full cursor-crosshair transition-transform duration-150 ease-out"
                    style={{
                      transform: 'scale(1.55)',
                      transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    }}
                  >
                    <ArtworkRenderer
                      artType={product.artwork_key}
                      imageUrl={currentImageUrl}
                      alt={product.title}
                    />
                  </div>
                ) : (
                  <TiltPlate maxTilt={15} perspective={850} glare scaleOnHover={1.03} className="w-full h-full rounded-xl">
                    <div className="w-full h-full rounded-xl overflow-hidden border border-ink/15 shadow-lifted">
                      <ArtworkRenderer
                        artType={product.artwork_key}
                        imageUrl={currentImageUrl}
                        alt={product.title}
                      />
                    </div>
                  </TiltPlate>
                )}
              </div>

              {/* Multi-photo gallery thumbnails if product has multiple photos */}
              {galleryUrls.length > 1 && (
                <div className="flex items-center gap-2 mt-3 overflow-x-auto no-scrollbar">
                  {galleryUrls.map((url, idx) => (
                    <button
                      key={url + idx}
                      type="button"
                      onClick={() => {
                        setActivePhotoIdx(idx);
                        setViewMode('artwork');
                      }}
                      className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                        activePhotoIdx === idx ? 'border-mayur scale-105' : 'border-ink/10 opacity-75 hover:opacity-100'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={`${product.title} view ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* View mode toggle pills */}
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => setViewMode('artwork')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    viewMode === 'artwork'
                      ? 'bg-ink text-khadi'
                      : 'bg-khadi text-ink border border-ink/12 hover:border-mayur'
                  }`}
                >
                  Full Plate
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('zoom')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    viewMode === 'zoom'
                      ? 'bg-ink text-khadi'
                      : 'bg-khadi text-ink border border-ink/12 hover:border-mayur'
                  }`}
                >
                  {isMandala ? 'Detail Zoom' : 'Border Detail'}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('scale')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    viewMode === 'scale'
                      ? 'bg-ink text-khadi'
                      : 'bg-khadi text-ink border border-ink/12 hover:border-mayur'
                  }`}
                >
                  {isMandala ? 'Wall Scale' : 'Ghera Sizing'}
                </button>
              </div>
            </div>

            {/* Right: Product Details, Variants, Addons */}
            <div className="space-y-4">
              <div className="flex items-baseline justify-between pb-3 border-b border-ink/10">
                <div>
                  <span className="text-2xl font-bold text-ink">
                    ₹{currentPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-muted ml-1.5">Taxes included</span>
                </div>
                <span className="text-xs font-medium text-muted">
                  Stock: {currentVariant ? currentVariant.stock_qty : product.stock_qty} available
                </span>
              </div>

              <p className="text-xs sm:text-sm text-muted leading-relaxed">{product.description}</p>

              {/* Variants Selector */}
              {variants.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-ink">
                      {isMandala ? 'Format & Framing' : 'Thakurji Idol Size'}
                    </span>
                    {!isMandala && (
                      <button
                        type="button"
                        onClick={onOpenSizeGuide}
                        className="text-[11px] font-semibold text-mayur underline underline-offset-2"
                      >
                        Full size chart
                      </button>
                    )}
                  </div>

                  <div className={isMandala ? 'space-y-2' : 'grid grid-cols-2 sm:grid-cols-3 gap-2'}>
                    {variants.map((v, idx) => {
                      const active = selectedVariantIdx === idx;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVariantIdx(idx)}
                          className={`text-left p-3 rounded-xl border transition-colors flex items-center justify-between ${
                            active
                              ? 'bg-mayur text-khadi border-mayur'
                              : 'bg-khadi text-ink border-ink/12 hover:border-mayur'
                          }`}
                        >
                          <div>
                            <p className="text-xs font-semibold">{v.label}</p>
                            {v.metadata?.note && (
                              <p className={`text-[11px] ${active ? 'text-khadi/80' : 'text-muted'}`}>
                                {v.metadata.note}
                              </p>
                            )}
                          </div>
                          <span className="text-xs font-semibold shrink-0 ml-2">
                            {v.price_delta_inr === 0
                              ? 'Base'
                              : `+₹${v.price_delta_inr.toLocaleString('en-IN')}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {!isMandala && currentVariant?.metadata?.fits && (
                    <p className="mt-2 p-2.5 rounded-xl bg-sandstone text-xs text-ink">
                      <strong className="font-semibold">Fit note:</strong> {currentVariant.metadata.fits} (
                      {currentVariant.metadata.diameter_inches}" ghera base)
                    </p>
                  )}
                </div>
              )}

              {/* Shringar Add-Ons */}
              {addons.length > 0 && (
                <div>
                  <span className="block text-xs font-semibold text-ink mb-2">
                    Optional Shringar Add-Ons
                  </span>
                  <div className="space-y-2">
                    {addons.map((addon) => {
                      const checked =
                        selectedAddons.includes(addon.code) || selectedAddons.includes(addon.id);
                      return (
                        <label
                          key={addon.id}
                          className={`flex items-center justify-between p-3 rounded-xl bg-khadi border ${
                            checked ? 'border-mayur' : 'border-ink/12'
                          } cursor-pointer`}
                        >
                          <div className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleAddon(addon.code)}
                              className="w-4 h-4 accent-mayur rounded"
                            />
                            <span className="text-xs font-medium text-ink">{addon.name}</span>
                          </div>
                          <span className="text-xs font-semibold text-ink">+₹{addon.price_inr}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Craft & Medium Note */}
              <p className="text-[11px] text-muted bg-khadi p-3 rounded-xl border border-ink/8 leading-relaxed">
                {product.craft_notes}
              </p>

              {/* Add to Bag CTA */}
              <button
                type="button"
                onClick={handleAdd}
                className="w-full py-3.5 px-6 rounded-full bg-mayur hover:bg-mayur-dark text-khadi font-semibold text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zari shadow-atelier"
              >
                Add to Bag — ₹{currentPrice.toLocaleString('en-IN')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
