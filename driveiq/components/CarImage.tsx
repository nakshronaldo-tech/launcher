'use client';

import React, { useState, useEffect, useRef } from 'react';
import type { BodyType } from '@/data/indianCars';

interface CarImageProps {
  src: string;
  alt: string;
  bodyType: BodyType;
  accentColor?: string;
  className?: string;
  priority?: boolean;
}

/**
 * Clean studio-gradient SVG car silhouette fallback tailored per body style.
 * Guarantees zero broken images even offline or when an external CDN times out.
 */
function CarSilhouetteFallback({
  bodyType,
  accentColor = '#06B6D4',
}: {
  bodyType: BodyType;
  accentColor?: string;
}) {
  const isBoxy = bodyType === 'Off-Roader' || bodyType === '7-Seater SUV/MPV';
  const isSuv =
    bodyType === 'Compact SUV' || bodyType === 'Mid-Size SUV' || bodyType === 'Micro-SUV';
  const isHatch = bodyType === 'Hatchback';

  const bodyPath = isBoxy
    ? 'M32 104 L42 64 L78 52 L192 52 L212 66 L220 104 Z'
    : isSuv
    ? 'M28 104 L40 74 L88 54 L178 54 L212 72 L224 104 Z'
    : isHatch
    ? 'M36 104 L52 72 L96 54 L172 54 L208 78 L216 104 Z'
    : 'M24 104 L48 76 L92 56 L168 56 L206 76 L230 104 Z';

  const gradId = `grad-${bodyType.replace(/[^a-z]/gi, '')}`;

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      style={{
        background: `radial-gradient(ellipse 75% 65% at 50% 60%, ${accentColor}30, rgba(10,13,20,0.96) 75%)`,
      }}
    >
      <div
        className="absolute bottom-0 inset-x-0 h-10 opacity-40"
        style={{
          background: `linear-gradient(to top, ${accentColor}28, transparent)`,
        }}
      />
      <svg
        viewBox="0 0 256 140"
        className="w-4/5 max-w-[230px] drop-shadow-[0_12px_20px_rgba(0,0,0,0.65)]"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.85" />
            <stop offset="100%" stopColor="#1E293B" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <ellipse cx="128" cy="118" rx="96" ry="8" fill="rgba(0,0,0,0.55)" />
        <path
          d={bodyPath}
          fill={`url(#${gradId})`}
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d={
            isBoxy
              ? 'M82 59 L186 59 L198 76 L72 76 Z'
              : 'M94 60 L166 60 L186 76 L68 76 Z'
          }
          fill="rgba(10,13,20,0.68)"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.2"
        />
        <rect x="208" y="84" width="12" height="5" rx="2.5" fill="#22D3EE" />
        <rect x="31" y="84" width="10" height="5" rx="2.5" fill="#F59E0B" />
        <circle cx="74" cy="106" r="17" fill="#0B0F19" stroke="#475569" strokeWidth="3" />
        <circle cx="74" cy="106" r="7" fill="#94A3B8" />
        <circle cx="182" cy="106" r="17" fill="#0B0F19" stroke="#475569" strokeWidth="3" />
        <circle cx="182" cy="106" r="7" fill="#94A3B8" />
      </svg>
    </div>
  );
}

export function CarImage({
  src,
  alt,
  bodyType,
  accentColor = '#06B6D4',
  className = '',
  priority = false,
}: CarImageProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  // Immediately detect already-cached images so onLoad miss never traps the shimmer skeleton
  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete) {
      if (el.naturalWidth > 0) {
        setLoaded(true);
        setErrored(false);
      } else {
        setErrored(true);
      }
      return;
    }
    setLoaded(false);
    setErrored(false);
  }, [src]);

  // Safety timeout: if an external image hangs > 6s without loading, show clean SVG fallback
  useEffect(() => {
    if (loaded || errored) return;
    const t = window.setTimeout(() => {
      const el = imgRef.current;
      if (el && el.complete && el.naturalWidth > 0) {
        setLoaded(true);
      } else {
        setErrored(true);
      }
    }, 6000);
    return () => window.clearTimeout(t);
  }, [src, loaded, errored]);

  return (
    <div className={`relative overflow-hidden bg-slate-900/90 ${className}`}>
      {/* Blur-up shimmer skeleton while fetching */}
      {!loaded && !errored && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-800/80 via-slate-900 to-slate-950">
          <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
        </div>
      )}

      {errored ? (
        <CarSilhouetteFallback bodyType={bodyType} accentColor={accentColor} />
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => {
            setLoaded(true);
            setErrored(false);
          }}
          onError={() => setErrored(true)}
          className={`h-full w-full object-cover object-center transition-all duration-300 ease-out will-change-transform ${
            loaded ? 'scale-100 opacity-100 blur-0' : 'scale-[1.02] opacity-0'
          }`}
        />
      )}

      {/* Subtle cockpit vignette for crisp text overlays */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0D14]/90 via-transparent to-[#0A0D14]/25" />
    </div>
  );
}
