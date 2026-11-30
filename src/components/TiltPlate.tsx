'use client';

import React, { useRef, useState, useEffect } from 'react';

interface TiltPlateProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  perspective?: number;
  glare?: boolean;
  scaleOnHover?: number;
  elevateShadow?: boolean;
  disabled?: boolean;
}

/**
 * High-FPS GPU-accelerated 3D tilt wrapper using requestAnimationFrame lerp
 * (zero React re-renders on mousemove) with dynamic floating 3D shadow and zari specular sheen.
 */
export function TiltPlate({
  children,
  className = '',
  maxTilt = 12,
  perspective = 800,
  glare = true,
  scaleOnHover = 1.035,
  elevateShadow = true,
  disabled = false,
}: TiltPlateProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const [canTilt, setCanTilt] = useState(false);

  const stateRef = useRef({
    targetRx: 0,
    targetRy: 0,
    targetScale: 1,
    targetGx: 50,
    targetGy: 50,
    targetOpacity: 0,
    rx: 0,
    ry: 0,
    scale: 1,
    gx: 50,
    gy: 50,
    opacity: 0,
    rafId: 0 as number,
    running: false,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setCanTilt(finePointer && !reducedMotion && !disabled);

    const st = stateRef.current;
    return () => {
      if (st.rafId) cancelAnimationFrame(st.rafId);
    };
  }, [disabled]);

  const startLoop = () => {
    const st = stateRef.current;
    if (st.running) return;
    st.running = true;

    const tick = () => {
      const lerp = 0.14;
      st.rx += (st.targetRx - st.rx) * lerp;
      st.ry += (st.targetRy - st.ry) * lerp;
      st.scale += (st.targetScale - st.scale) * lerp;
      st.gx += (st.targetGx - st.gx) * lerp;
      st.gy += (st.targetGy - st.gy) * lerp;
      st.opacity += (st.targetOpacity - st.opacity) * lerp;

      if (innerRef.current) {
        innerRef.current.style.transform = `perspective(${perspective}px) rotateX(${st.rx.toFixed(
          2
        )}deg) rotateY(${st.ry.toFixed(2)}deg) scale3d(${st.scale.toFixed(4)}, ${st.scale.toFixed(4)}, 1)`;

        if (elevateShadow) {
          const sx = (-st.ry * 1.6).toFixed(1);
          const sy = (st.rx * 1.6 + 14).toFixed(1);
          const activeAmt = Math.max(0, (st.scale - 1) / Math.max(0.001, scaleOnHover - 1));
          const alpha = (0.14 + activeAmt * 0.18).toFixed(2);
          innerRef.current.style.boxShadow = `${sx}px ${sy}px 34px -10px rgba(13, 79, 75, ${alpha}), 0 8px 16px -6px rgba(28, 25, 23, 0.12)`;
        }
      }

      if (glareRef.current) {
        glareRef.current.style.opacity = st.opacity.toFixed(3);
        glareRef.current.style.background = `radial-gradient(circle at ${st.gx.toFixed(
          1
        )}% ${st.gy.toFixed(
          1
        )}%, rgba(255, 245, 214, 0.55) 0%, rgba(212, 175, 99, 0.25) 32%, transparent 68%)`;
      }

      const settled =
        Math.abs(st.targetRx - st.rx) < 0.02 &&
        Math.abs(st.targetRy - st.ry) < 0.02 &&
        Math.abs(st.targetScale - st.scale) < 0.0005 &&
        Math.abs(st.targetOpacity - st.opacity) < 0.005;

      if (!settled) {
        st.rafId = requestAnimationFrame(tick);
      } else {
        st.running = false;
      }
    };

    st.rafId = requestAnimationFrame(tick);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canTilt || !outerRef.current) return;
    const rect = outerRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    const st = stateRef.current;
    st.targetRy = (px - 0.5) * 2 * maxTilt;
    st.targetRx = -(py - 0.5) * 2 * maxTilt;
    st.targetScale = scaleOnHover;
    st.targetGx = px * 100;
    st.targetGy = py * 100;
    st.targetOpacity = 0.65;
    startLoop();
  };

  const handleMouseLeave = () => {
    if (!canTilt) return;
    const st = stateRef.current;
    st.targetRx = 0;
    st.targetRy = 0;
    st.targetScale = 1;
    st.targetGx = 50;
    st.targetGy = 50;
    st.targetOpacity = 0;
    startLoop();
  };

  return (
    <div
      ref={outerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative ${className}`}
      style={{ perspective: `${perspective}px` }}
    >
      <div
        ref={innerRef}
        className="relative w-full h-full rounded-[inherit] preserve-3d"
        style={{
          willChange: canTilt ? 'transform, box-shadow' : undefined,
        }}
      >
        {children}

        {glare && canTilt && (
          <div
            ref={glareRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
            style={{
              opacity: 0,
              mixBlendMode: 'soft-light',
            }}
          />
        )}
      </div>
    </div>
  );
}
