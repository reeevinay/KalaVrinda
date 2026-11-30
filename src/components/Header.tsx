'use client';

import React, { useState } from 'react';
import { ProductCategory } from '@/db/types';

interface HeaderProps {
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  wishlistCount: number;
  isWishlistActive: boolean;
  onToggleWishlistFilter: () => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenCustomDrawer: () => void;
  onOpenSizeGuide: () => void;
  onResetHome: () => void;
}

export function Header({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  wishlistCount,
  isWishlistActive,
  onToggleWishlistFilter,
  cartCount,
  onOpenCart,
  onOpenCustomDrawer,
  onOpenSizeGuide,
  onResetHome,
}: HeaderProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <>
      {/* Top Dispatch & Atelier Strip */}
      <div className="bg-mayur text-khadi text-[11px] sm:text-xs py-2 px-3 sm:px-6 text-center tracking-wide border-b border-zari/30">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 flex-wrap">
          <span className="uppercase tracking-[0.16em] text-zari-light font-semibold">
            Vrindavan &amp; Jaipur Atelier
          </span>
          <span className="text-khadi/50" aria-hidden="true">|</span>
          <span>
            Insured pan-India shipping on orders above{' '}
            <strong className="font-semibold text-zari-light">₹1,499</strong>
          </span>
        </div>
      </div>

      {/* Sticky Navigation Header */}
      <header className="sticky top-0 z-40 glass-bar border-b border-ink/10 transition-shadow duration-200">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-2">
            {/* Brand Mark */}
            <button
              type="button"
              onClick={onResetHome}
              className="flex items-center gap-2.5 min-w-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-mayur rounded-full pr-1 text-left"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-mayur text-zari-light flex items-center justify-center shrink-0 border border-zari/50 transition-transform duration-300 group-hover:scale-[1.03]">
                <svg
                  viewBox="0 0 48 48"
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <circle cx="24" cy="24" r="19" strokeDasharray="2 2.5" />
                  <circle cx="24" cy="24" r="13" />
                  <path
                    d="M24 6 C27.5 13.5, 27.5 18, 24 24 C20.5 18, 20.5 13.5, 24 6 Z"
                    fill="currentColor"
                    fillOpacity="0.18"
                  />
                  <path
                    d="M24 42 C27.5 34.5, 27.5 30, 24 24 C20.5 30, 20.5 34.5, 24 42 Z"
                    fill="currentColor"
                    fillOpacity="0.18"
                  />
                  <path
                    d="M6 24 C13.5 20.5, 18 20.5, 24 24 C18 27.5, 13.5 27.5, 6 24 Z"
                    fill="currentColor"
                    fillOpacity="0.18"
                  />
                  <path
                    d="M42 24 C34.5 20.5, 30 20.5, 24 24 C30 27.5, 34.5 27.5, 42 24 Z"
                    fill="currentColor"
                    fillOpacity="0.18"
                  />
                  <circle cx="24" cy="24" r="3" fill="currentColor" />
                </svg>
              </div>
              <div className="truncate">
                <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-mayur block leading-none truncate">
                  KalaVrinda
                </span>
                <span className="text-[10px] uppercase tracking-[0.18em] text-muted font-medium block mt-0.5 truncate">
                  Mandala &amp; Shringar
                </span>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            <nav aria-label="Primary categories" className="hidden lg:flex items-center gap-6 text-sm font-medium text-ink/80">
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className={`py-1 transition-colors hover:text-mayur ${activeCategory === 'all' ? 'text-mayur font-semibold' : ''}`}
              >
                All Works
              </button>
              <button
                type="button"
                onClick={() => onSelectCategory('mandala')}
                className={`py-1 transition-colors hover:text-mayur ${activeCategory === 'mandala' ? 'text-mayur font-semibold' : ''}`}
              >
                Mandala Art
              </button>
              <button
                type="button"
                onClick={() => onSelectCategory('poshak')}
                className={`py-1 transition-colors hover:text-mayur ${activeCategory === 'poshak' ? 'text-mayur font-semibold' : ''}`}
              >
                Krishna Poshak
              </button>
              <button
                type="button"
                onClick={() => onSelectCategory('combo')}
                className={`py-1 transition-colors hover:text-mayur ${activeCategory === 'combo' ? 'text-mayur font-semibold' : ''}`}
              >
                Altar Sets
              </button>
              <button
                type="button"
                onClick={onOpenSizeGuide}
                className="py-1 transition-colors hover:text-mayur"
              >
                Ghera Guide
              </button>
            </nav>

            {/* Right Utility Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsSearchOpen((prev) => !prev)}
                aria-expanded={isSearchOpen}
                aria-label="Toggle catalog search"
                className="p-2.5 rounded-full text-ink hover:bg-sandstone transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-mayur"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
                  <circle cx="11" cy="11" r="7" />
                  <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
                </svg>
              </button>

              <button
                type="button"
                onClick={onToggleWishlistFilter}
                aria-pressed={isWishlistActive}
                aria-label="Filter saved items"
                className={`relative p-2.5 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-mayur ${
                  isWishlistActive ? 'bg-vermilion-soft text-vermilion' : 'text-ink hover:bg-sandstone'
                }`}
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill={isWishlistActive ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 20.5l-1.45-1.32C5.4 14.5 2 11.4 2 7.6 2 4.5 4.42 2 7.5 2c1.74 0 3.41.81 4.5 2.09C13.09 2.81 14.76 2 16.5 2 19.58 2 22 4.5 22 7.6c0 3.8-3.4 6.9-8.55 11.58L12 20.5z"
                  />
                </svg>
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-vermilion text-white text-[10px] font-bold flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenCustomDrawer}
                className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-full text-xs font-semibold border border-ink/15 bg-surface text-ink hover:border-mayur hover:text-mayur transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-mayur"
              >
                Bespoke Order
              </button>

              <button
                type="button"
                onClick={onOpenCart}
                aria-label="Open shopping bag"
                className="relative inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-full bg-mayur text-khadi hover:bg-mayur-dark transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zari shadow-sm"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 7h12l1 13H5L6 7z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 7V5a3 3 0 016 0v2" />
                </svg>
                <span className="hidden md:inline text-xs font-semibold">Bag</span>
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-zari text-ink text-[11px] font-bold inline-flex items-center justify-center">
                  {cartCount}
                </span>
              </button>
            </div>
          </div>

          {/* Expandable Search Bar */}
          {isSearchOpen && (
            <div className="pb-3">
              <div className="relative max-w-xl mx-auto">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search Mayur mandala, zardozi poshak, Laddu Gopal, gota-patti..."
                  className="w-full pl-10 pr-16 py-2.5 rounded-full bg-surface border border-ink/15 text-sm text-ink placeholder:text-muted focus:outline-none focus:border-mayur"
                  autoFocus
                />
                <svg
                  className="w-4 h-4 text-muted absolute left-3.5 top-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  viewBox="0 0 24 24"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
                </svg>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    className="absolute right-3 top-2 px-2 py-0.5 text-xs font-medium text-muted hover:text-ink rounded-full"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Horizontal Category Filter Strip */}
          <div
            className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2.5 border-t border-ink/5"
            role="group"
            aria-label="Product categories"
          >
            {[
              { id: 'all', label: 'All Works' },
              { id: 'mandala', label: 'Mandala Art' },
              { id: 'poshak', label: 'Krishna Poshak' },
              { id: 'combo', label: 'Altar & Poshak Sets' },
            ].map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-mayur text-khadi'
                      : 'bg-surface text-ink border border-ink/12 hover:border-mayur'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={onOpenCustomDrawer}
              className="shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors bg-vermilion-soft text-vermilion border border-vermilion/20 hover:bg-vermilion hover:text-white"
            >
              Custom Request
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
