'use client';

import React, { useState, useEffect } from 'react';
import { ArtworkRenderer } from './ArtworkRenderer';
import { TiltPlate } from './TiltPlate';

interface HeroProps {
  onSelectCategory: (cat: string) => void;
  onOpenProduct: (productId: string) => void;
  onOpenSizeGuide: () => void;
}

export function Hero({ onSelectCategory, onOpenProduct, onOpenSizeGuide }: HeroProps) {
  const [parallax, setParallax] = useState({ rx: 0, ry: 0, scrollY: 0 });
  const [motionEnabled, setMotionEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    setMotionEnabled(!reduced && finePointer);

    if (reduced) return;

    const handleScroll = () => {
      setParallax((prev) => ({ ...prev, scrollY: Math.min(window.scrollY * 0.14, 70) }));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!motionEnabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax((prev) => ({
      ...prev,
      rx: -py * 8,
      ry: px * 10,
    }));
  };

  const handleHeroMouseLeave = () => {
    if (!motionEnabled) return;
    setParallax((prev) => ({ ...prev, rx: 0, ry: 0 }));
  };

  return (
    <section
      id="top"
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
      className="relative overflow-hidden bg-mayur text-khadi border-b border-zari/25"
    >
      {/* Subtle Mayur & Sacred Geometry Linework with Light-3D Depth */}
      <div
        className="pointer-events-none absolute -right-24 sm:-right-10 top-1/2 opacity-15 sm:opacity-20 transition-transform duration-300 ease-out"
        style={{
          transform: `translateY(calc(-50% + ${parallax.scrollY}px)) perspective(1000px) rotateX(${parallax.rx.toFixed(
            2
          )}deg) rotateY(${parallax.ry.toFixed(2)}deg)`,
        }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 600 600" className="w-[420px] h-[420px] sm:w-[580px] sm:h-[580px] text-zari-light" fill="none">
          <g className="mandala-ring-cw">
            <circle cx="300" cy="300" r="275" stroke="currentColor" strokeWidth="1" strokeDasharray="3 6" />
            <circle cx="300" cy="300" r="245" stroke="currentColor" strokeWidth="1.2" />
            <g stroke="currentColor" strokeWidth="1">
              <path d="M300 32 Q318 76 300 118 Q282 76 300 32 Z" />
              <path d="M300 568 Q318 524 300 482 Q282 524 300 568 Z" />
              <path d="M32 300 Q76 282 118 300 Q76 318 32 300 Z" />
              <path d="M568 300 Q524 282 482 300 Q524 318 568 300 Z" />
              <g transform="rotate(45 300 300)">
                <path d="M300 32 Q318 76 300 118 Q282 76 300 32 Z" />
                <path d="M300 568 Q318 524 300 482 Q282 524 300 568 Z" />
                <path d="M32 300 Q76 282 118 300 Q76 318 32 300 Z" />
                <path d="M568 300 Q524 282 482 300 Q524 318 568 300 Z" />
              </g>
            </g>
          </g>
          <g className="mandala-ring-ccw">
            <circle cx="300" cy="300" r="180" stroke="currentColor" strokeWidth="1.2" />
            <polygon points="300,130 447,385 153,385" stroke="currentColor" strokeWidth="1" />
            <polygon points="300,470 447,215 153,215" stroke="currentColor" strokeWidth="1" />
            <circle cx="300" cy="300" r="85" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 4" />
          </g>
        </svg>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Editorial Copy with Staggered Reveal */}
          <div className="lg:col-span-7 text-left">
            <p
              className="animate-fade-up text-[11px] font-semibold uppercase tracking-[0.22em] text-zari-light mb-3"
              style={{ animationDelay: '0ms' }}
            >
              Hand-Dotted Mandalas &amp; Vrindavan Shringar
            </p>

            <h1
              className="animate-fade-up font-serif text-3xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.08] text-khadi"
              style={{ animationDelay: '70ms' }}
            >
              Sacred <span className="italic font-normal text-zari-light">Mandala</span> Art &amp; Hand-Stitched{' '}
              <span className="italic font-normal text-zari-light">Krishna</span> Poshak
            </h1>

            <p
              className="animate-fade-up mt-4 text-sm sm:text-base text-khadi/85 max-w-xl leading-relaxed"
              style={{ animationDelay: '140ms' }}
            >
              Each mandala is hand-dotted on archival surfaces with metallic zari and acrylic pigments, paired with cotton-lined silk and zardozi poshaks tailored from Size 0 to Size 6.
            </p>

            <div
              className="animate-fade-up mt-6 sm:mt-8 flex flex-wrap items-center gap-3"
              style={{ animationDelay: '210ms' }}
            >
              <button
                type="button"
                onClick={() => onSelectCategory('mandala')}
                className="px-6 py-3 rounded-full bg-zari text-ink font-semibold text-xs sm:text-sm hover:bg-zari-light active:scale-[0.97] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-khadi shadow-sm"
              >
                Browse Mandala Art
              </button>
              <button
                type="button"
                onClick={() => onSelectCategory('poshak')}
                className="px-6 py-3 rounded-full bg-mayur-dark/80 hover:bg-mayur-dark text-khadi border border-khadi/30 font-semibold text-xs sm:text-sm active:scale-[0.97] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-zari-light"
              >
                Shop Krishna Poshak
              </button>
              <button
                type="button"
                onClick={onOpenSizeGuide}
                className="px-4 py-3 rounded-full text-khadi/85 hover:text-zari-light text-xs font-medium underline underline-offset-4 transition-colors"
              >
                Thakurji Ghera Guide
              </button>
            </div>

            {/* Factual Craft Specifications */}
            <dl
              className="animate-fade-up mt-8 pt-6 border-t border-khadi/15 grid grid-cols-3 gap-3 sm:gap-6 max-w-lg"
              style={{ animationDelay: '280ms' }}
            >
              <div>
                <dt className="text-[11px] uppercase tracking-wider text-khadi/70">Mandala Surface</dt>
                <dd className="font-serif text-lg sm:text-xl font-bold text-zari-light mt-0.5">
                  Birch &amp; Cotton Rag
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-wider text-khadi/70">Poshak Sizing</dt>
                <dd className="font-serif text-lg sm:text-xl font-bold text-zari-light mt-0.5">
                  Size 0–6 (3&quot;–12&quot;)
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-wider text-khadi/70">Inner Lining</dt>
                <dd className="font-serif text-lg sm:text-xl font-bold text-zari-light mt-0.5">
                  Soft Mulmul Cotton
                </dd>
              </div>
            </dl>
          </div>

          {/* Right Featured Pair Frame with Tactile 3D Tilt */}
          <div className="lg:col-span-5 animate-fade-up" style={{ animationDelay: '160ms' }}>
            <TiltPlate maxTilt={5} scaleOnHover={1.01} className="max-w-md mx-auto lg:ml-auto rounded-2xl">
              <div className="bg-surface text-ink rounded-2xl p-3.5 sm:p-4 border border-zari/35 shadow-sheet">
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenProduct('mnd-01')}
                    className="group text-left rounded-xl overflow-hidden bg-sandstone border border-ink/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-mayur transition-transform duration-300 hover:-translate-y-0.5"
                  >
                    <div className="aspect-square overflow-hidden bg-sandstone">
                      <ArtworkRenderer
                        artType="mandala-peacock"
                        className="group-hover:scale-105"
                      />
                    </div>
                    <div className="p-2.5 bg-surface">
                      <p className="text-[10px] uppercase tracking-wider text-muted font-semibold">Mandala</p>
                      <p className="font-serif text-base font-bold text-ink leading-tight truncate">Mayur-Chakra</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenProduct('psk-01')}
                    className="group text-left rounded-xl overflow-hidden bg-sandstone border border-ink/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-mayur transition-transform duration-300 hover:-translate-y-0.5"
                  >
                    <div className="aspect-square overflow-hidden bg-sandstone">
                      <ArtworkRenderer
                        artType="poshak-morpankh"
                        className="group-hover:scale-105"
                      />
                    </div>
                    <div className="p-2.5 bg-surface">
                      <p className="text-[10px] uppercase tracking-wider text-muted font-semibold">Poshak</p>
                      <p className="font-serif text-base font-bold text-ink leading-tight truncate">Morpankh Zardozi</p>
                    </div>
                  </button>
                </div>
                <div className="mt-3 pt-3 border-t border-ink/10 flex items-center justify-between text-xs">
                  <span className="text-muted">Tap either creation to inspect craft details</span>
                  <button
                    type="button"
                    onClick={() => onSelectCategory('all')}
                    className="font-semibold text-mayur hover:underline"
                  >
                    View all 8 works →
                  </button>
                </div>
              </div>
            </TiltPlate>
          </div>
        </div>
      </div>
    </section>
  );
}
