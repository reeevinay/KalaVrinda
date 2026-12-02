'use client';

import React from 'react';
import { useInView } from '@/hooks/useInView';
import { TiltPlate } from './TiltPlate';

function MaterialMacroPlate({ type }: { type: 'dots' | 'weave' | 'dispatch' }) {
  if (type === 'dots') {
    return (
      <svg viewBox="0 0 360 200" className="w-full h-full" fill="none" aria-hidden="true">
        <rect width="360" height="200" fill="#0D4F4B" />
        {/* Concentric radial dot-work macro close-up */}
        <circle cx="180" cy="180" r="150" stroke="#D4AF63" strokeWidth="0.9" strokeDasharray="2 5" opacity="0.7" />
        <circle cx="180" cy="180" r="118" stroke="#8CD6CF" strokeWidth="0.9" strokeDasharray="3 4" opacity="0.55" />
        {Array.from({ length: 18 }).map((_, i) => (
          <g key={i} transform={`rotate(${(i - 9) * 9} 180 180)`}>
            <circle cx="180" cy="42" r="4" fill="#D4AF63" />
            <circle cx="180" cy="58" r="2.6" fill="#F8F4EC" opacity="0.9" />
            <circle cx="180" cy="74" r="2.2" fill="#8CD6CF" opacity="0.85" />
            <path d="M180 86 Q186 105 180 120 Q174 105 180 86 Z" fill="#164E63" stroke="#D4AF63" strokeWidth="0.9" />
          </g>
        ))}
        <circle cx="180" cy="180" r="46" fill="#083633" stroke="#D4AF63" strokeWidth="1.5" />
        <circle cx="180" cy="180" r="18" fill="#D4AF63" />
      </svg>
    );
  }

  if (type === 'weave') {
    return (
      <svg viewBox="0 0 360 200" className="w-full h-full" fill="none" aria-hidden="true">
        <rect width="360" height="200" fill="#EFE8DA" />
        {/* Subtle raw mulmul & silk cross-weave */}
        {Array.from({ length: 18 }).map((_, i) => (
          <line key={`h-${i}`} x1="0" y1={i * 12} x2="360" y2={i * 12} stroke="#1C1917" strokeOpacity="0.06" strokeWidth="1" />
        ))}
        {Array.from({ length: 30 }).map((_, i) => (
          <line key={`v-${i}`} x1={i * 12} y1="0" x2={i * 12} y2="200" stroke="#1C1917" strokeOpacity="0.05" strokeWidth="1" />
        ))}
        {/* Crimson silk & dabka zardozi border */}
        <path d="M0 120 Q90 95 180 120 T360 120 L360 200 L0 200 Z" fill="#9E2A2B" />
        <path d="M0 120 Q90 95 180 120 T360 120" stroke="#D4AF63" strokeWidth="3.5" />
        <path d="M0 132 Q90 107 180 132 T360 132" stroke="#F8F4EC" strokeWidth="1" strokeDasharray="3 4" />
        {Array.from({ length: 9 }).map((_, i) => (
          <g key={`z-${i}`} transform={`translate(${24 + i * 40}, 158)`}>
            <circle cx="0" cy="0" r="8" fill="#0D4F4B" stroke="#D4AF63" strokeWidth="1.2" />
            <circle cx="0" cy="0" r="2.5" fill="#D4AF63" />
          </g>
        ))}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 200" className="w-full h-full" fill="none" aria-hidden="true">
      <rect width="360" height="200" fill="#F8F4EC" />
      {/* Architectural kraft & cotton parcel lines */}
      <rect x="44" y="28" width="272" height="144" rx="10" fill="#FFFDF9" stroke="#1C1917" strokeOpacity="0.14" strokeWidth="1.2" />
      <line x1="44" y1="100" x2="316" y2="100" stroke="#B68938" strokeWidth="1.5" strokeDasharray="4 4" />
      <line x1="180" y1="28" x2="180" y2="172" stroke="#B68938" strokeWidth="1.5" strokeDasharray="4 4" />
      {/* Atelier Wax Seal */}
      <circle cx="180" cy="100" r="28" fill="#9E2A2B" stroke="#D4AF63" strokeWidth="1.8" />
      <circle cx="180" cy="100" r="21" stroke="#F8F4EC" strokeOpacity="0.55" strokeWidth="1" strokeDasharray="2 3" />
      <text x="180" y="105" textAnchor="middle" fill="#F8F4EC" fontSize="14" fontFamily="Georgia, serif" fontWeight="bold">
        KV
      </text>
    </svg>
  );
}

const PILLARS = [
  {
    num: '01',
    macro: 'dots' as const,
    title: 'Birch Ply & Metallic Zari',
    subtitle: 'Hand-Dotted Sacred Geometry',
    body: 'Every mandala begins at a central bindu and radiates outward dot by dot on seasoned birch ply or 300 GSM archival cotton rag, finished with a UV-matte protective seal.',
  },
  {
    num: '02',
    macro: 'weave' as const,
    title: 'Mulmul Cotton & Raw Silk',
    subtitle: 'Vrindavan Poshak Tailoring',
    body: 'Crafted with breathable mulmul cotton inner linings so zardozi and gota-patti borders sit softly against Thakurji, sized accurately from Size 0 (3") to Size 6 (12").',
  },
  {
    num: '03',
    macro: 'dispatch' as const,
    title: 'Small-Batch Atelier Dispatch',
    subtitle: 'Agra & Vrindavan Karigars',
    body: 'Made in quiet studio batches rather than factory runs. Mandalas ship corner-cushioned in rigid frames; poshaks travel folded in unbleached cotton pouches.',
  },
];

export function AtelierPhilosophy() {
  const { ref, isVisible } = useInView<HTMLElement>({ threshold: 0.12 });

  return (
    <section
      ref={ref}
      aria-labelledby="philosophyHeading"
      className="relative border-b border-ink/10 bg-khadi py-8 sm:py-20 overflow-hidden"
    >
      {/* Subtle Kitamura-style vertical atelier margin caption on large screens */}
      <div
        aria-hidden="true"
        className="hidden xl:flex items-center gap-3 absolute left-6 top-24 origin-top-left -rotate-90 text-[10px] font-semibold uppercase tracking-[0.28em] text-muted/60 select-none"
      >
        <span className="w-8 h-[1px] bg-ink/20" />
        <span>Vrindavan &amp; Agra Monograph</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-12 items-end pb-6 sm:pb-12 border-b border-ink/10 ${
            isVisible ? 'reveal-visible' : 'reveal-hidden'
          }`}
        >
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-mayur mb-1.5 sm:mb-3">
              01 — Atelier Philosophy
            </p>
            <h2
              id="philosophyHeading"
              className="font-serif text-2xl sm:text-5xl font-bold tracking-tight text-ink leading-[1.1]"
            >
              Crafted for quiet altars,{' '}
              <span className="italic font-normal text-mayur">not mass shelves.</span>
            </h2>
          </div>

          <div className="hidden sm:block lg:col-span-5">
            <p className="text-sm sm:text-base text-muted leading-relaxed">
              Rooted in Braj devotion and disciplined geometry, each KalaVrinda piece balances visual stillness with enduring tactile materials meant to live in your home sanctuary for years.
            </p>
          </div>
        </div>

        {/* Horizontal swipe strip on mobile; 3-column monograph on desktop */}
        <div className="flex md:grid md:grid-cols-3 overflow-x-auto md:overflow-visible snap-x snap-mandatory gap-4 md:gap-0 no-scrollbar md:divide-x divide-ink/10 pt-6 sm:pt-10 pb-2">
          {PILLARS.map((pillar, idx) => (
            <div
              key={pillar.num}
              style={{ transitionDelay: `${idx * 110}ms` }}
              className={`w-[76vw] sm:w-[60vw] md:w-auto shrink-0 snap-start bg-surface md:bg-transparent p-4 md:p-0 md:px-8 first:md:pl-0 last:md:pr-0 rounded-2xl md:rounded-none border border-ink/8 md:border-0 ${
                isVisible ? 'reveal-visible' : 'reveal-hidden'
              }`}
            >
              <TiltPlate maxTilt={8} perspective={850} scaleOnHover={1.02} glare className="rounded-xl mb-3.5 sm:mb-5">
                <div className="aspect-[16/9] rounded-xl overflow-hidden border border-ink/10 shadow-atelier">
                  <MaterialMacroPlate type={pillar.macro} />
                </div>
              </TiltPlate>

              <div className="flex items-center justify-between mb-1.5">
                <span className="font-serif text-xl sm:text-2xl font-bold text-zari-dark">{pillar.num}</span>
                <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                  {pillar.subtitle}
                </span>
              </div>
              <h3 className="font-serif text-lg sm:text-2xl font-bold text-ink">{pillar.title}</h3>
              <p className="mt-1.5 sm:mt-2.5 text-xs sm:text-sm text-muted leading-relaxed line-clamp-3 md:line-clamp-none">
                {pillar.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
