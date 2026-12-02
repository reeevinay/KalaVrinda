'use client';

import React from 'react';
import { useInView } from '@/hooks/useInView';

const PILLARS = [
  {
    num: '01',
    title: 'Birch Ply & Metallic Zari',
    subtitle: 'Hand-Dotted Sacred Geometry',
    body: 'Every mandala begins at a central bindu and radiates outward dot by dot on seasoned birch ply or 300 GSM archival cotton rag, finished with a UV-matte protective seal.',
  },
  {
    num: '02',
    title: 'Mulmul Cotton & Raw Silk',
    subtitle: 'Vrindavan Poshak Tailoring',
    body: 'Crafted with breathable mulmul cotton inner linings so zardozi and gota-patti borders sit softly against Thakurji, sized accurately from Size 0 (3") to Size 6 (12").',
  },
  {
    num: '03',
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
      className="border-b border-ink/10 bg-khadi py-14 sm:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pb-10 sm:pb-12 border-b border-ink/10 ${
            isVisible ? 'reveal-visible' : 'reveal-hidden'
          }`}
        >
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-mayur mb-3">
              01 — Atelier Philosophy
            </p>
            <h2
              id="philosophyHeading"
              className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-ink leading-[1.08]"
            >
              Crafted for quiet altars,{' '}
              <span className="italic font-normal text-mayur">not mass shelves.</span>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-muted leading-relaxed">
              Rooted in Braj devotion and disciplined geometry, each KalaVrinda piece balances visual stillness with enduring tactile materials meant to live in your home sanctuary for years.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-ink/10 pt-8 sm:pt-10">
          {PILLARS.map((pillar, idx) => (
            <div
              key={pillar.num}
              style={{ transitionDelay: `${idx * 100}ms` }}
              className={`py-6 md:py-0 md:px-8 first:md:pl-0 last:md:pr-0 ${
                isVisible ? 'reveal-visible' : 'reveal-hidden'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-serif text-2xl font-bold text-zari-dark">{pillar.num}</span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                  {pillar.subtitle}
                </span>
              </div>
              <h3 className="font-serif text-2xl font-bold text-ink">{pillar.title}</h3>
              <p className="mt-2.5 text-xs sm:text-sm text-muted leading-relaxed">{pillar.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
