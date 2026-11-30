'use client';

import React from 'react';

interface MobileDockProps {
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  onResetHome: () => void;
  onOpenCustomDrawer: () => void;
  onOpenCart: () => void;
  cartCount: number;
}

export function MobileDock({
  activeCategory,
  onSelectCategory,
  onResetHome,
  onOpenCustomDrawer,
  onOpenCart,
  cartCount,
}: MobileDockProps) {
  return (
    <nav
      aria-label="Mobile quick navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-khadi/95 glass-bar border-t border-ink/12 px-1 py-1.5 shadow-sheet"
    >
      <div className="grid grid-cols-5 items-center text-center">
        <button
          type="button"
          onClick={onResetHome}
          className={`flex flex-col items-center justify-center py-1 rounded-xl transition-colors ${
            activeCategory === 'all' ? 'text-mayur font-semibold' : 'text-muted'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1v-9.5z" />
          </svg>
          <span className="text-[10px] mt-0.5">Home</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectCategory('mandala')}
          className={`flex flex-col items-center justify-center py-1 rounded-xl transition-colors ${
            activeCategory === 'mandala' ? 'text-mayur font-semibold' : 'text-muted'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="8.5" />
            <circle cx="12" cy="12" r="3.5" />
            <path d="M12 3.5v2.5M12 18v2.5M3.5 12H6M18 12h2.5" />
          </svg>
          <span className="text-[10px] mt-0.5">Mandalas</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectCategory('poshak')}
          className={`flex flex-col items-center justify-center py-1 rounded-xl transition-colors ${
            activeCategory === 'poshak' ? 'text-mayur font-semibold' : 'text-muted'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5c2.2 0 3.8 1.8 4.2 3.8L19.5 19h-15L7.8 8.3c.4-2 2-3.8 4.2-3.8z" />
            <path strokeLinecap="round" d="M8.5 14h7" />
          </svg>
          <span className="text-[10px] mt-0.5">Poshak</span>
        </button>

        <button
          type="button"
          onClick={onOpenCustomDrawer}
          className="flex flex-col items-center justify-center py-1 text-muted rounded-xl transition-colors hover:text-mayur"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
          <span className="text-[10px] mt-0.5">Custom</span>
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          className="relative flex flex-col items-center justify-center py-1 text-muted rounded-xl transition-colors hover:text-mayur"
        >
          <div className="relative">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 7h12l1 13H5L6 7z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 7V5a3 3 0 016 0v2" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-vermilion text-white text-[9px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-0.5">Bag</span>
        </button>
      </div>
    </nav>
  );
}
