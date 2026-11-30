'use client';

import React, { useRef, useState, useEffect } from 'react';

interface TiltPlateProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  perspective?: number;
  glare?: boolean;
  scaleOnHover?: number;
  disabled?: boolean;
}

/**
 * Lightweight GPU-accelerated CSS 3D tilt wrapper with subtle antique-zari specular sheen.
 * Automatically disables pointer tilt on touch devices and when prefers-reduced-motion is set.
 */
export function TiltPlate({
  children,
  className = '',
  maxTilt = 6,
  perspective = 900,
  glare = true,
  scaleOnHover = 1.015,
  disabled = false,
}: TiltPlateProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [canTilt, setCanTilt] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setCanTilt(finePointer && !reducedMotion && !disabled);
  }, [disabled]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canTilt || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const ry = (px - 0.5) * 2 * maxTilt;
    const rx = -(py - 0.5) * 2 * maxTilt;

    setTilt({
      rx,
      ry,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    if (!canTilt) return;
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const transformStyle = canTilt
    ? `perspective(${perspective}px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale3d(${
        tilt.active ? scaleOnHover : 1
      }, ${tilt.active ? scaleOnHover : 1}, 1)`
    : undefined;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative preserve-3d ${className}`}
      style={{
        transform: transformStyle,
        transition: tilt.active
          ? 'transform 0.08s ease-out'
          : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
        willChange: canTilt ? 'transform' : undefined,
      }}
    >
      {children}

      {/* Subtle antique zari gold specular sheen */}
      {glare && canTilt && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 0.32 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(212, 175, 99, 0.38) 0%, rgba(212, 175, 99, 0.08) 38%, transparent 70%)`,
            mixBlendMode: 'soft-light',
          }}
        />
      )}
    </div>
  );
}
