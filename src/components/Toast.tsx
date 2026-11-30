'use client';

import React from 'react';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none transition-all duration-200"
    >
      <div className="px-4 py-2.5 rounded-full bg-ink text-khadi text-xs font-medium shadow-sheet flex items-center gap-2 whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-zari-light" />
        <span>{message}</span>
      </div>
    </div>
  );
}
