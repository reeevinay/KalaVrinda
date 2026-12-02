'use client';

import React, { useRef, useEffect } from 'react';
import { ArtworkRenderer } from './ArtworkRenderer';
import { TiltPlate } from './TiltPlate';

interface HeroProps {
  onSelectCategory: (cat: string) => void;
  onOpenProduct: (productId: string) => void;
  onOpenSizeGuide: () => void;
}

export function Hero({ onSelectCategory, onOpenProduct, onOpenSizeGuide }: HeroProps) {
  const mandalaWrapRef = useRef<HTMLDivElement | null>(null);
  const ringOuterRef = useRef<HTMLDivElement | null>(null);
  const ringInnerRef = useRef<HTMLDivElement | null>(null);
  const motionRef = useRef({
    enabled: false,
    targetRx: 0,
    targetRy: 0,
    rx: 0,
    ry: 0,
    scrollY: 0,
    rafId: 0 as number,
    running: false,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const m = motionRef.current;
    m.enabled = !reduced && finePointer;

    if (reduced) return;

    const handleScroll = () => {
      m.scrollY = Math.min(window.scrollY * 0.14, 70);
      if (mandalaWrapRef.current) {
        mandalaWrapRef.current.style.transform = `translateY(calc(-50% + ${m.scrollY}px))`;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (m.rafId) cancelAnimationFrame(m.rafId);
    };
  }, []);

  const startParallaxLoop = () => {
    const m = motionRef.current;
    if (m.running) return;
    m.running = true;

    const tick = () => {
      const lerp = 0.1;
      m.rx += (m.targetRx - m.rx) * lerp;
      m.ry += (m.targetRy - m.ry) * lerp;

      if (ringOuterRef.current) {
        ringOuterRef.current.style.transform = `perspective(1000px) rotateX(${m.rx.toFixed(
          2
        )}deg) rotateY(${m.ry.toFixed(2)}deg) translateZ(10px)`;
      }
      if (ringInnerRef.current) {
        ringInnerRef.current.style.transform = `perspective(1000px) rotateX(${(m.rx * 1.45).toFixed(
          2
        )}deg) rotateY(${(m.ry * 1.45).toFixed(2)}deg) translateZ(65px)`;
      }

      if (Math.abs(m.targetRx - m.rx) > 0.03 || Math.abs(m.targetRy - m.ry) > 0.03) {
        m.rafId = requestAnimationFrame(tick);
      } else {
        m.running = false;
      }
    };

    m.rafId = requestAnimationFrame(tick);
  };

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const m = motionRef.current;
    if (!m.enabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    m.targetRx = -py * 14;
    m.targetRy = px * 16;
    startParallaxLoop();
  };

  const handleHeroMouseLeave = () => {
    const m = motionRef.current;
    if (!m.enabled) return;
    m.targetRx = 0;
    m.targetRy = 0;
    startParallaxLoop();
  };

  return (
    <section
      id="top"
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
      className="relative overflow-hidden bg-mayur text-khadi border-b border-zari/25"
    >
      {/* Multi-Layer 3D Sacred Geometry Linework */}
      <div
        ref={mandalaWrapRef}
        className="pointer-events-none absolute -right-24 sm:-right-10 top-1/2 -translate-y-1/2 opacity-20 sm:opacity-25 preserve-3d"
        aria-hidden="true"
      >
        <div className="relative w-[420px] h-[420px] sm:w-[580px] sm:h-[580px] preserve-3d">
          {/* Outer Depth Plane */}
          <div ref={ringOuterRef} className="absolute inset-0 preserve-3d">
            <svg viewBox="0 0 600 600" className="w-full h-full text-zari-light" fill="none">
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
            </svg>
          </div>

          {/* Inner Elevated Depth Plane */}
          <div ref={ringInnerRef} className="absolute inset-0 preserve-3d">
            <svg viewBox="0 0 600 600" className="w-full h-full text-zari-light" fill="none">
              <g className="mandala-ring-ccw">
                <circle cx="300" cy="300" r="180" stroke="currentColor" strokeWidth="1.3" />
                <polygon points="300,130 447,385 153,385" stroke="currentColor" strokeWidth="1.1" />
                <polygon points="300,470 447,215 153,215" stroke="currentColor" strokeWidth="1.1" />
                <circle cx="300" cy="300" r="85" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2 4" />
              </g>
            </svg>
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-14 lg:py-16">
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
              className="animate-fade-up mt-3 sm:mt-4 text-xs sm:text-base text-khadi/85 max-w-xl leading-relaxed line-clamp-2 sm:line-clamp-none"
              style={{ animationDelay: '140ms' }}
            >
              Each mandala is hand-dotted on archival surfaces with metallic zari and acrylic pigments, paired with cotton-lined silk and zardozi poshaks tailored from Size 0 to Size 6.
            </p>

            <div
              className="animate-fade-up mt-5 sm:mt-8 flex flex-wrap items-center gap-2.5 sm:gap-3"
              style={{ animationDelay: '210ms' }}
            >
              <button
                type="button"
                onClick={() => onSelectCategory('mandala')}
                className="px-5 py-2.5 sm:px-6 sm:py-3 rounded-full bg-zari text-ink font-semibold text-xs sm:text-sm hover:bg-zari-light active:scale-[0.97] transition-all duration-300 silk-transition focus:outline-none focus-visible:ring-2 focus-visible:ring-khadi shadow-sm"
              >
                Browse Mandalas
              </button>
              <button
                type="button"
                onClick={() => onSelectCategory('poshak')}
                className="px-5 py-2.5 sm:px-6 sm:py-3 rounded-full bg-mayur-dark/80 hover:bg-mayur-dark text-khadi border border-khadi/30 font-semibold text-xs sm:text-sm active:scale-[0.97] transition-all duration-300 silk-transition focus:outline-none focus-visible:ring-2 focus-visible:ring-zari-light"
              >
                Shop Poshak
              </button>
              <button
                type="button"
                onClick={onOpenSizeGuide}
                className="hidden sm:inline-flex px-4 py-3 rounded-full text-khadi/85 hover:text-zari-light text-xs font-medium underline underline-offset-4 transition-colors"
              >
                Thakurji Ghera Guide
              </button>
            </div>

            {/* Factual Craft Specifications (Desktop/Tablet) */}
            <dl
              className="animate-fade-up hidden sm:grid mt-8 pt-6 border-t border-khadi/15 grid-cols-3 gap-6 max-w-lg"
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

          {/* Right Featured Pair Frame with Tactile 3D Tilt (Desktop) */}
          <div className="hidden lg:block lg:col-span-5 animate-fade-up" style={{ animationDelay: '160ms' }}>
            <TiltPlate maxTilt={10} perspective={900} scaleOnHover={1.025} className="max-w-md mx-auto lg:ml-auto rounded-2xl">
              <div className="bg-surface text-ink rounded-2xl p-3.5 sm:p-4 border border-zari/40 shadow-sheet preserve-3d">
                <div className="grid grid-cols-2 gap-3 preserve-3d">
                  <button
                    type="button"
                    onClick={() => onOpenProduct('mnd-01')}
                    className="group text-left rounded-xl overflow-hidden bg-sandstone border border-ink/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-mayur transition-all duration-300 silk-transition hover:-translate-y-1 hover:shadow-lifted"
                    style={{ transform: 'translateZ(18px)' }}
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
                    className="group text-left rounded-xl overflow-hidden bg-sandstone border border-ink/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-mayur transition-all duration-300 silk-transition hover:-translate-y-1 hover:shadow-lifted"
                    style={{ transform: 'translateZ(18px)' }}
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
