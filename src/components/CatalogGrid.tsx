'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Product } from '@/db/types';
import { ArtworkRenderer } from './ArtworkRenderer';
import { TiltPlate } from './TiltPlate';
import { useInView } from '@/hooks/useInView';

interface CatalogGridProps {
  products: Product[];
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  searchQuery: string;
  isWishlistActive: boolean;
  wishlist: string[];
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
  onOpenCustomDrawer: () => void;
  onOpenSizeGuide: () => void;
  onResetFilters: () => void;
}

const SUB_FILTERS_MAP: Record<string, string[]> = {
  all: ['All', 'Dot & Zari', 'Sacred Geometry', 'Lotus & Ink', 'Zardozi Silk', 'Brocade & Gota', 'Winter Velvet', 'Altar Sets'],
  mandala: ['All', 'Dot & Zari', 'Sacred Geometry', 'Lotus & Ink'],
  poshak: ['All', 'Zardozi Silk', 'Brocade & Gota', 'Winter Velvet'],
  combo: ['All', 'Altar Sets'],
};

export function CatalogGrid({
  products,
  activeCategory,
  onSelectCategory,
  searchQuery,
  isWishlistActive,
  wishlist,
  onToggleWishlist,
  onOpenProduct,
  onQuickAdd,
  onOpenCustomDrawer,
  onOpenSizeGuide,
  onResetFilters,
}: CatalogGridProps) {
  const [activeSubFilter, setActiveSubFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high'>('featured');
  const { ref: bespokeRef, isVisible: bespokeVisible } = useInView<HTMLElement>({ threshold: 0.12 });

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });

  const categories = useMemo(
    () => [
      { id: 'all', label: 'All', count: products.length },
      { id: 'mandala', label: 'Mandalas', count: products.filter((p) => p.category === 'mandala').length },
      { id: 'poshak', label: 'Poshak', count: products.filter((p) => p.category === 'poshak').length },
      { id: 'combo', label: 'Altar Sets', count: products.filter((p) => p.category === 'combo').length },
    ],
    [products]
  );

  useEffect(() => {
    setActiveSubFilter('All');
  }, [activeCategory]);

  useEffect(() => {
    const updateIndicator = () => {
      const btn = tabRefs.current[activeCategory];
      if (btn) {
        setIndicator({ left: btn.offsetLeft, width: btn.offsetWidth });
      }
    };
    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeCategory, categories]);

  // Filter & sort
  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => {
      const matchCat = activeCategory === 'all' || p.category === activeCategory;
      const matchSub = activeSubFilter === 'All' || p.sub_category === activeSubFilter;
      const matchWish = !isWishlistActive || wishlist.includes(p.id);
      const matchSearch =
        !searchQuery ||
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.sub_category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSub && matchWish && matchSearch;
    });

    if (sortBy === 'price-low') {
      list = [...list].sort((a, b) => a.base_price_inr - b.base_price_inr);
    } else if (sortBy === 'price-high') {
      list = [...list].sort((a, b) => b.base_price_inr - a.base_price_inr);
    }

    return list;
  }, [products, activeCategory, activeSubFilter, isWishlistActive, wishlist, searchQuery, sortBy]);

  const headingMap: Record<string, [string, string]> = {
    all: ['03 — Atelier Collection', 'All Sacred Creations'],
    mandala: ['03 — Sacred Geometry', 'Hand-Dotted Mandala Art'],
    poshak: ['03 — Vrindavan Shringar', 'Krishna & Laddu Gopal Poshak'],
    combo: ['03 — Coordinated Sets', 'Altar Backdrop & Poshak Sets'],
  };
  const [eyebrow, title] = headingMap[activeCategory] || headingMap.all;

  const subFilters = SUB_FILTERS_MAP[activeCategory] || ['All'];

  return (
    <main id="catalogSection" className="relative z-0 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-8 sm:pt-16">
      {/* Section Heading & Sorting */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-ink/10">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-vermilion">
            {isWishlistActive ? 'Saved Favourites' : eyebrow}
          </p>
          <div className="flex items-baseline gap-3 mt-1">
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-ink">
              {isWishlistActive ? 'Saved Creations' : title}
            </h2>
            <span className="text-xs font-medium text-muted">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'creation' : 'creations'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <label htmlFor="sortSelect" className="text-xs font-medium text-muted">
            Sort by
          </label>
          <select
            id="sortSelect"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-surface border border-ink/15 rounded-full px-3.5 py-2 text-xs font-semibold text-ink focus:outline-none focus:border-mayur"
          >
            <option value="featured">Curated Order</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Architectural Sliding-Underline Category Tabs (Zero Pills) */}
      <div className="relative border-b border-ink/10 mt-1" role="tablist" aria-label="Product categories">
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex items-center gap-5 sm:gap-8">
            {categories.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  ref={(el) => {
                    tabRefs.current[cat.id] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectCategory(cat.id)}
                  className={`relative py-3.5 text-xs sm:text-sm tracking-wide transition-colors duration-200 ${
                    active ? 'text-mayur font-semibold' : 'text-muted hover:text-ink font-medium'
                  }`}
                >
                  <span>{cat.label}</span>
                  <sup className={`ml-1 text-[10px] ${active ? 'text-zari-dark font-bold' : 'text-muted/70'}`}>
                    {cat.count}
                  </sup>
                </button>
              );
            })}

            {/* Animated Sliding Underline */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 h-[2px] bg-mayur transition-all duration-300 silk-transition"
              style={{
                left: `${indicator.left}px`,
                width: `${indicator.width}px`,
              }}
            >
              <span className="absolute right-0 -top-[1.5px] w-1 h-1 rounded-full bg-zari" />
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenCustomDrawer}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-vermilion hover:text-vermilion-dark transition-colors py-2"
          >
            <span>+ Bespoke</span>
          </button>
        </div>
      </div>

      {/* Minimalist Editorial Text Sub-Filters */}
      <div
        className="flex items-center gap-4 overflow-x-auto no-scrollbar py-3.5 mb-2"
        role="group"
        aria-label="Sub-collections"
      >
        {subFilters.map((sub) => {
          const active = activeSubFilter === sub;
          return (
            <button
              key={sub}
              type="button"
              onClick={() => setActiveSubFilter(sub)}
              className={`shrink-0 pb-0.5 text-xs transition-all duration-200 border-b ${
                active
                  ? 'border-ink text-ink font-semibold'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {sub}
            </button>
          );
        })}
      </div>

      {/* Products Grid or Empty State */}
      {filteredProducts.length === 0 ? (
        <div className="my-8 text-center py-14 px-5 bg-surface rounded-2xl border border-ink/10 shadow-atelier">
          <h3 className="font-serif text-2xl font-bold text-ink">No matching pieces found</h3>
          <p className="text-sm text-muted mt-1.5 max-w-md mx-auto">
            {isWishlistActive
              ? 'No saved creations match this active filter. Reset filters to view all works.'
              : 'Try a different search keyword or reset category filters.'}
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 px-5 py-2.5 rounded-full bg-mayur text-khadi text-xs font-semibold hover:bg-mayur-dark transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          {filteredProducts.map((product, idx) => {
            const isPoshak = product.category === 'poshak' || (product.variants && product.variants.some((v) => v.label.includes('Size')));
            const isSaved = wishlist.includes(product.id);

            return (
              <article
                key={product.id}
                onClick={() => onOpenProduct(product.id)}
                style={{ animationDelay: `${Math.min(idx * 55, 330)}ms` }}
                className="animate-fade-up atelier-card group cursor-pointer bg-surface rounded-2xl border border-ink/8 hover:border-mayur/40 shadow-atelier hover:shadow-lifted flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-square bg-sandstone/85 p-2.5 sm:p-5 rounded-t-2xl preserve-3d border-b border-ink/6">
                    <TiltPlate maxTilt={12} perspective={800} scaleOnHover={1.04} glare className="w-full h-full rounded-xl">
                      <div className="w-full h-full rounded-xl overflow-hidden border border-ink/10">
                        <ArtworkRenderer
                          artType={product.artwork_key}
                          imageUrl={product.image_url}
                          alt={product.title}
                          className="group-hover:scale-[1.04]"
                        />
                      </div>

                      <span
                        className="hidden sm:inline-block pointer-events-none absolute top-2 left-2 z-10 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-surface/95 text-ink border border-ink/10 shadow-sm"
                        style={{ transform: 'translateZ(26px)' }}
                      >
                        {product.sub_category}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWishlist(product.id);
                        }}
                        aria-pressed={isSaved}
                        aria-label={isSaved ? `Remove ${product.title} from saved` : `Save ${product.title}`}
                        style={{ transform: 'translateZ(26px)' }}
                        className={`absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all duration-200 active:scale-90 border shadow-sm ${
                          isSaved
                            ? 'bg-vermilion text-white border-vermilion scale-105'
                            : 'bg-surface/95 text-ink border-ink/10 hover:border-mayur'
                        }`}
                      >
                        <svg
                          className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                          fill={isSaved ? 'currentColor' : 'none'}
                          stroke="currentColor"
                          strokeWidth="1.9"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 20.5l-1.45-1.32C5.4 14.5 2 11.4 2 7.6 2 4.5 4.42 2 7.5 2c1.74 0 3.41.81 4.5 2.09C13.09 2.81 14.76 2 16.5 2 19.58 2 22 4.5 22 7.6c0 3.8-3.4 6.9-8.55 11.58L12 20.5z"
                          />
                        </svg>
                      </button>
                    </TiltPlate>
                  </div>

                  <div className="p-3 sm:p-5 pb-1.5 sm:pb-2">
                    <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-medium text-muted">
                      <span className="truncate">{product.sub_category}</span>
                      <span className="hidden sm:inline">Handmade Atelier</span>
                    </div>
                    <h3 className="font-serif text-base sm:text-2xl font-bold text-ink mt-0.5 sm:mt-1 leading-snug line-clamp-2">
                      {product.title}
                    </h3>
                    <p className="hidden sm:line-clamp-2 text-xs text-muted mt-1.5 leading-relaxed">
                      {product.description}
                    </p>
                  </div>
                </div>

                <div className="px-3 sm:px-5 pb-3 sm:pb-5 pt-2 sm:pt-3 mt-1 sm:mt-2 border-t border-ink/8 flex items-center justify-between gap-1.5 sm:gap-2">
                  <div>
                    <span className="hidden sm:block text-[11px] text-muted">From</span>
                    <span className="text-sm sm:text-lg font-bold text-ink">
                      ₹{product.base_price_inr.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickAdd(product);
                      }}
                      className="px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-full bg-khadi hover:bg-sandstone text-ink border border-ink/12 text-[11px] sm:text-xs font-semibold transition-colors"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenProduct(product.id);
                      }}
                      className="hidden sm:inline-flex px-3.5 py-2 rounded-full bg-mayur hover:bg-mayur-dark text-khadi text-xs font-semibold transition-colors"
                    >
                      {isPoshak ? 'Choose Size' : 'Options'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Bespoke Commission Strip */}
      <section
        ref={bespokeRef}
        aria-labelledby="bespokeHeading"
        className={`mt-16 rounded-2xl bg-surface border border-ink/10 p-6 sm:p-10 shadow-atelier ${
          bespokeVisible ? 'reveal-visible' : 'reveal-hidden'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mayur">
              04 — Made-to-Order Studio
            </p>
            <h3 id="bespokeHeading" className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
              Commission a Custom Mandala or Festival Poshak
            </h3>
            <p className="text-sm text-muted mt-2 leading-relaxed">
              Specify wall dimensions, pigment tones, or exact Laddu Gopal and Radha-Krishna measurements. Our studio shares layout sketches or fabric swatches on WhatsApp before beginning work.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCustomDrawer}
              className="px-6 py-3 rounded-full bg-mayur text-khadi font-semibold text-xs sm:text-sm hover:bg-mayur-dark transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zari shadow-sm"
            >
              Start Commission Request
            </button>
            <button
              type="button"
              onClick={onOpenSizeGuide}
              className="px-5 py-3 rounded-full bg-khadi text-ink border border-ink/15 font-semibold text-xs sm:text-sm hover:border-mayur transition-colors"
            >
              View Size Chart
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
