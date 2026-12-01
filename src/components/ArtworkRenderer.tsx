'use client';

import React, { useState } from 'react';

interface ArtworkRendererProps {
  artType: string;
  imageUrl?: string | null;
  alt?: string;
  isZoomed?: boolean;
  className?: string;
}

export function parseImageUrls(imageUrl?: string | null): string[] {
  if (!imageUrl) return [];
  const trimmed = imageUrl.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.filter((u): u is string => typeof u === 'string' && u.trim().length > 0);
      }
    } catch {
      return [];
    }
  }
  return [trimmed];
}

export function ArtworkRenderer({
  artType,
  imageUrl,
  alt = 'KalaVrinda sacred creation',
  isZoomed = false,
  className = '',
}: ArtworkRendererProps) {
  const [imgError, setImgError] = useState(false);
  const scaleClass = isZoomed ? 'scale-125' : 'scale-100';
  const svgClass = `w-full h-full transition-transform duration-500 ${scaleClass} ${className}`;

  const urls = parseImageUrls(imageUrl);
  const activeUrl = !imgError && urls.length > 0 ? urls[0] : null;

  if (activeUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={activeUrl}
        alt={alt}
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover transition-transform duration-500 ${scaleClass} ${className}`}
      />
    );
  }

  switch (artType) {
    case 'mandala-peacock':
      return (
        <svg viewBox="0 0 320 320" className={svgClass} fill="none" aria-hidden="true">
          <rect width="320" height="320" fill="#0D4F4B" />
          <circle cx="160" cy="160" r="138" stroke="#D4AF63" strokeWidth="1" strokeDasharray="2 5" />
          <circle cx="160" cy="160" r="122" stroke="#D4AF63" strokeWidth="1.4" />
          {Array.from({ length: 24 }).map((_, i) => (
            <g key={i} transform={`rotate(${i * 15} 160 160)`}>
              <circle cx="160" cy="44" r="2.6" fill="#D4AF63" />
              <circle cx="160" cy="56" r="1.8" fill="#8CD6CF" />
              <path
                d="M160 64 Q167 83 160 98 Q153 83 160 64 Z"
                stroke="#D4AF63"
                strokeWidth="1"
                fill="#164E63"
                fillOpacity="0.45"
              />
            </g>
          ))}
          {Array.from({ length: 12 }).map((_, i) => (
            <g key={i} transform={`rotate(${i * 30} 160 160)`}>
              <path
                d="M160 98 C172 115, 172 131, 160 142 C148 131, 148 115, 160 98 Z"
                stroke="#D4AF63"
                strokeWidth="1.1"
                fill="#8CD6CF"
                fillOpacity="0.16"
              />
              <circle cx="160" cy="118" r="3" fill="#D4AF63" />
            </g>
          ))}
          <circle cx="160" cy="160" r="32" fill="#083633" stroke="#D4AF63" strokeWidth="1.5" />
          <circle cx="160" cy="160" r="18" stroke="#8CD6CF" strokeWidth="1.2" strokeDasharray="2 3" />
          <circle cx="160" cy="160" r="7" fill="#D4AF63" />
        </svg>
      );

    case 'mandala-surya':
      return (
        <svg viewBox="0 0 320 320" className={svgClass} fill="none" aria-hidden="true">
          <rect width="320" height="320" fill="#7A1E1F" />
          <circle cx="160" cy="160" r="136" stroke="#D4AF63" strokeWidth="1.4" />
          <circle cx="160" cy="160" r="126" stroke="#F8F4EC" strokeWidth="0.9" strokeDasharray="3 4" />
          {Array.from({ length: 16 }).map((_, i) => (
            <g key={i} transform={`rotate(${i * 22.5} 160 160)`}>
              <polygon points="160,38 166,64 154,64" fill="#D4AF63" />
              <circle cx="160" cy="75" r="2.6" fill="#F8F4EC" />
              <path
                d="M160 83 Q171 104 160 122 Q149 104 160 83 Z"
                stroke="#D4AF63"
                strokeWidth="1.1"
                fill="#B68938"
                fillOpacity="0.22"
              />
            </g>
          ))}
          <circle cx="160" cy="160" r="44" stroke="#F8F4EC" strokeWidth="1.1" strokeDasharray="2 4" />
          <circle cx="160" cy="160" r="26" fill="#9E2A2B" stroke="#D4AF63" strokeWidth="1.5" />
          <circle cx="160" cy="160" r="8" fill="#F8F4EC" />
        </svg>
      );

    case 'mandala-lotus':
      return (
        <svg viewBox="0 0 320 320" className={svgClass} fill="none" aria-hidden="true">
          <rect width="320" height="320" fill="#EFE8DA" />
          <circle cx="160" cy="160" r="136" stroke="#164E63" strokeWidth="1.4" />
          <circle cx="160" cy="160" r="126" stroke="#B68938" strokeWidth="1.1" strokeDasharray="2 4" />
          {Array.from({ length: 16 }).map((_, i) => (
            <g key={i} transform={`rotate(${i * 22.5} 160 160)`}>
              <path
                d="M160 40 C171 66, 171 86, 160 104 C149 86, 149 66, 160 40 Z"
                stroke="#164E63"
                strokeWidth="1.1"
                fill="#164E63"
                fillOpacity="0.08"
              />
              <circle cx="160" cy="58" r="2.2" fill="#9E2A2B" />
              <circle cx="160" cy="112" r="2" fill="#B68938" />
            </g>
          ))}
          {Array.from({ length: 8 }).map((_, i) => (
            <g key={i} transform={`rotate(${i * 45} 160 160)`}>
              <path
                d="M160 116 C171 130, 171 144, 160 154 C149 144, 149 130, 160 116 Z"
                fill="#9E2A2B"
                fillOpacity="0.16"
                stroke="#9E2A2B"
                strokeWidth="1.1"
              />
            </g>
          ))}
          <circle cx="160" cy="160" r="20" fill="#164E63" stroke="#B68938" strokeWidth="1.8" />
          <circle cx="160" cy="160" r="6" fill="#D4AF63" />
        </svg>
      );

    case 'poshak-morpankh':
      return (
        <svg viewBox="0 0 320 320" className={svgClass} fill="none" aria-hidden="true">
          <rect width="320" height="320" fill="#EFE8DA" />
          <circle cx="160" cy="174" r="114" fill="#164E63" stroke="#B68938" strokeWidth="4" />
          <circle cx="160" cy="174" r="102" stroke="#D4AF63" strokeWidth="1.3" strokeDasharray="4 4" />
          {Array.from({ length: 14 }).map((_, i) => (
            <g key={i} transform={`rotate(${i * (360 / 14)} 160 174)`}>
              <line x1="160" y1="140" x2="160" y2="280" stroke="#D4AF63" strokeWidth="0.85" opacity="0.6" />
              <ellipse cx="160" cy="254" rx="7.5" ry="11" fill="#0D4F4B" stroke="#D4AF63" strokeWidth="1.1" />
              <circle cx="160" cy="254" r="3.2" fill="#083633" />
              <circle cx="160" cy="253" r="1.3" fill="#D4AF63" />
            </g>
          ))}
          <path
            d="M134 110 L148 142 L172 142 L186 110 L170 104 L160 118 L150 104 Z"
            fill="#9E2A2B"
            stroke="#D4AF63"
            strokeWidth="1.8"
          />
          <circle cx="160" cy="174" r="32" fill="#EFE8DA" stroke="#B68938" strokeWidth="3" />
          <path d="M144 74 Q160 46 176 74 Z" fill="#9E2A2B" stroke="#D4AF63" strokeWidth="1.6" />
          <ellipse cx="160" cy="54" rx="5.5" ry="8" fill="#0D4F4B" stroke="#D4AF63" strokeWidth="1.1" />
        </svg>
      );

    case 'poshak-radharani':
      return (
        <svg viewBox="0 0 320 320" className={svgClass} fill="none" aria-hidden="true">
          <rect width="320" height="320" fill="#F8F4EC" />
          <circle cx="160" cy="174" r="114" fill="#9E2A2B" stroke="#B68938" strokeWidth="4" />
          <circle cx="160" cy="174" r="102" stroke="#F8F4EC" strokeWidth="1.1" strokeDasharray="3 5" />
          {Array.from({ length: 16 }).map((_, i) => (
            <g key={i} transform={`rotate(${i * 22.5} 160 174)`}>
              <line x1="160" y1="140" x2="160" y2="280" stroke="#D4AF63" strokeWidth="0.85" opacity="0.65" />
              <path d="M160 244 Q168 258 160 272 Q152 258 160 244 Z" fill="#D4AF63" />
              <circle cx="160" cy="233" r="2.2" fill="#F8F4EC" />
            </g>
          ))}
          <path
            d="M134 110 L148 142 L172 142 L186 110 L170 104 L160 118 L150 104 Z"
            fill="#0D4F4B"
            stroke="#D4AF63"
            strokeWidth="1.8"
          />
          <circle cx="160" cy="174" r="32" fill="#F8F4EC" stroke="#B68938" strokeWidth="3" />
          <line x1="118" y1="66" x2="202" y2="55" stroke="#B68938" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="146" cy="62" r="1.4" fill="#7A1E1F" />
          <circle cx="160" cy="60" r="1.4" fill="#7A1E1F" />
          <circle cx="174" cy="58" r="1.4" fill="#7A1E1F" />
        </svg>
      );

    case 'poshak-velvet':
      return (
        <svg viewBox="0 0 320 320" className={svgClass} fill="none" aria-hidden="true">
          <rect width="320" height="320" fill="#EFE8DA" />
          <circle cx="160" cy="174" r="114" fill="#B68938" stroke="#7A1E1F" strokeWidth="4" />
          <circle cx="160" cy="174" r="105" stroke="#F8F4EC" strokeWidth="1.6" strokeDasharray="6 4" />
          {Array.from({ length: 12 }).map((_, i) => (
            <g key={i} transform={`rotate(${i * 30} 160 174)`}>
              <line x1="160" y1="140" x2="160" y2="280" stroke="#7A1E1F" strokeWidth="0.9" opacity="0.55" />
              <circle cx="160" cy="254" r="7.5" fill="#7A1E1F" stroke="#F8F4EC" strokeWidth="1.4" />
              <circle cx="160" cy="254" r="2.8" fill="#D4AF63" />
            </g>
          ))}
          <path
            d="M134 110 L148 142 L172 142 L186 110 L170 104 L160 118 L150 104 Z"
            fill="#7A1E1F"
            stroke="#F8F4EC"
            strokeWidth="1.6"
          />
          <circle cx="160" cy="174" r="32" fill="#EFE8DA" stroke="#7A1E1F" strokeWidth="3" />
        </svg>
      );

    case 'combo-utsav':
      return (
        <svg viewBox="0 0 320 320" className={svgClass} fill="none" aria-hidden="true">
          <rect width="320" height="320" fill="#0D4F4B" />
          <circle cx="160" cy="160" r="140" stroke="#D4AF63" strokeWidth="2" strokeDasharray="4 6" />
          <circle cx="160" cy="110" r="70" stroke="#D4AF63" strokeWidth="1.6" />
          {Array.from({ length: 16 }).map((_, i) => (
            <g key={i} transform={`rotate(${i * 22.5} 160 110)`}>
              <circle cx="160" cy="50" r="2.5" fill="#D4AF63" />
              <path d="M160 58 Q166 74 160 88 Q154 74 160 58 Z" fill="#164E63" stroke="#D4AF63" strokeWidth="1" />
            </g>
          ))}
          {/* Poshak element below */}
          <circle cx="160" cy="225" r="75" fill="#9E2A2B" stroke="#D4AF63" strokeWidth="3.5" />
          <circle cx="160" cy="225" r="62" stroke="#F8F4EC" strokeWidth="1.2" strokeDasharray="3 4" />
          <circle cx="160" cy="225" r="22" fill="#0D4F4B" stroke="#D4AF63" strokeWidth="2" />
          {/* Flute/Bansuri accent */}
          <line x1="90" y1="210" x2="230" y2="175" stroke="#D4AF63" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="130" cy="200" r="2" fill="#7A1E1F" />
          <circle cx="160" cy="192" r="2" fill="#7A1E1F" />
          <circle cx="190" cy="185" r="2" fill="#7A1E1F" />
        </svg>
      );

    case 'combo-janmashtami':
    default:
      return (
        <svg viewBox="0 0 320 320" className={svgClass} fill="none" aria-hidden="true">
          <rect width="320" height="320" fill="#0D4F4B" />
          <circle cx="160" cy="126" r="88" stroke="#D4AF63" strokeWidth="1.3" />
          <circle cx="160" cy="126" r="74" stroke="#F8F4EC" strokeWidth="0.9" strokeDasharray="3 4" />
          {Array.from({ length: 16 }).map((_, i) => (
            <g key={i} transform={`rotate(${i * 22.5} 160 126)`}>
              <path
                d="M160 48 Q167 65 160 80 Q153 65 160 48 Z"
                fill="#D4AF63"
                fillOpacity="0.28"
                stroke="#D4AF63"
                strokeWidth="1"
              />
            </g>
          ))}
          <circle cx="160" cy="218" r="72" fill="#9E2A2B" stroke="#D4AF63" strokeWidth="3.5" />
          <circle cx="160" cy="218" r="61" stroke="#F8F4EC" strokeWidth="1.1" strokeDasharray="3 3" />
          <circle cx="160" cy="218" r="20" fill="#0D4F4B" stroke="#D4AF63" strokeWidth="2" />
        </svg>
      );
  }
}
