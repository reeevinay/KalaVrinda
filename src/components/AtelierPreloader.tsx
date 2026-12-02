'use client';

import React, { useEffect, useState } from 'react';

const SESSION_KEY = 'kv_preloader_seen';

export function AtelierPreloader() {
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'done'>('visible');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const alreadySeen = sessionStorage.getItem(SESSION_KEY) === '1';

    if (reduced || alreadySeen) {
      setPhase('done');
      return;
    }

    sessionStorage.setItem(SESSION_KEY, '1');

    const start = performance.now();
    const duration = 1350;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed < duration) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    const exitTimer = setTimeout(() => {
      setPhase('exiting');
    }, 1400);

    const doneTimer = setTimeout(() => {
      setPhase('done');
    }, 2150);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] bg-mayur text-khadi flex flex-col items-center justify-center px-6 select-none transition-transform duration-700 silk-transition ${
        phase === 'exiting' ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
    >
      {/* Subtle architectural hairline border */}
      <div className="pointer-events-none absolute inset-4 sm:inset-8 border border-zari/20 rounded-2xl" />

      <div className="relative flex flex-col items-center">
        {/* Self-drawing Sacred Mandala */}
        <div className="w-36 h-36 sm:w-44 sm:h-44 relative flex items-center justify-center">
          <svg viewBox="0 0 200 200" className="w-full h-full text-zari-light" fill="none">
            <circle
              cx="100"
              cy="100"
              r="88"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="2 5"
              className="mandala-ring-cw"
              style={{ transformOrigin: '100px 100px' }}
            />
            <circle
              cx="100"
              cy="100"
              r="74"
              stroke="currentColor"
              strokeWidth="1.4"
              className="mandala-draw-ring"
            />
            <circle
              cx="100"
              cy="100"
              r="48"
              stroke="currentColor"
              strokeWidth="1.1"
              className="mandala-draw-ring"
              style={{ animationDelay: '180ms' }}
            />
            {/* 8 Lotus Petals drawing outward */}
            {Array.from({ length: 8 }).map((_, i) => (
              <path
                key={i}
                d="M100 26 Q110 48 100 68 Q90 48 100 26 Z"
                stroke="currentColor"
                strokeWidth="1.1"
                fill="currentColor"
                fillOpacity="0.12"
                transform={`rotate(${i * 45} 100 100)`}
                className="mandala-draw-ring"
                style={{ animationDelay: `${120 + i * 55}ms` }}
              />
            ))}
            {/* Central Bindu */}
            <circle
              cx="100"
              cy="100"
              r="7"
              fill="#D4AF63"
              className="bindu-bloom"
            />
          </svg>
        </div>

        {/* Brand Title & Progress */}
        <div className="mt-5 text-center animate-fade-up" style={{ animationDelay: '150ms' }}>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-khadi">
            KalaVrinda
          </h2>
          <p className="text-[10px] uppercase tracking-[0.26em] text-zari-light font-semibold mt-1">
            Mandala &amp; Shringar Atelier
          </p>
        </div>

        {/* Minimalist Zari Hairline Counter */}
        <div className="mt-7 w-44 sm:w-52 space-y-2">
          <div className="w-full h-[1.5px] bg-khadi/15 overflow-hidden rounded-full">
            <div
              className="h-full bg-zari-light transition-all duration-100 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] font-mono text-khadi/70">
            <span>SACRED CRAFT</span>
            <span>{String(progress).padStart(2, '0')}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
