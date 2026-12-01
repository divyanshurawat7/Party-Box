'use client';

import React, { useEffect, useRef } from 'react';
import type { DeckId, DeckStatus } from '@/lib/types/dj';

interface JogWheelProps {
  deckId: DeckId;
  status: DeckStatus;
  currentTime: number;
  duration: number;
  title?: string;
  artworkUrl?: string;
}

const DEGREES_PER_SECOND = 120; // Smooth 3s per revolution (club vinyl pace)

export function JogWheel({
  deckId,
  status,
  currentTime,
  duration,
  title,
  artworkUrl,
}: JogWheelProps) {
  const platterRef = useRef<HTMLDivElement | null>(null);
  const outerRingRef = useRef<HTMLDivElement | null>(null);
  const angleRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);

  const isPlaying = status === 'playing';
  const isStoppedReset =
    status === 'empty' ||
    ((status === 'ready' || status === 'error') && currentTime <= 0.05);

  useEffect(() => {
    const platterEl = platterRef.current;
    if (!platterEl) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (isStoppedReset) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastTsRef.current = null;
      angleRef.current = 0;
      platterEl.style.transition = 'transform 260ms ease-out';
      platterEl.style.transform = 'rotate(0deg)';
      if (outerRingRef.current) {
        outerRingRef.current.dataset.rotationAngle = '0';
      }
      return;
    }

    if (!isPlaying || prefersReducedMotion) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastTsRef.current = null;
      return;
    }

    platterEl.style.transition = 'none';

    const tick = (now: number) => {
      if (lastTsRef.current !== null) {
        const dtSec = Math.min(0.1, (now - lastTsRef.current) / 1000);
        angleRef.current = (angleRef.current + dtSec * DEGREES_PER_SECOND) % 360;
        platterEl.style.transform = `rotate(${angleRef.current.toFixed(2)}deg)`;
        if (outerRingRef.current) {
          outerRingRef.current.dataset.rotationAngle = angleRef.current.toFixed(1);
        }
      }
      lastTsRef.current = now;
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastTsRef.current = null;
    };
  }, [isPlaying, isStoppedReset]);

  const progressRatio =
    duration > 0 ? Math.max(0, Math.min(1, currentTime / duration)) : 0;
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = ringCircumference * (1 - progressRatio);

  return (
    <div
      ref={outerRingRef}
      data-testid={`jog-wheel-${deckId}`}
      data-spinning={String(isPlaying)}
      data-rotation-angle="0"
      className="relative mx-auto flex items-center justify-center select-none w-[212px] h-[212px] sm:w-[236px] sm:h-[236px] rounded-full jog-outer-housing p-2.5"
      style={{ perspective: '900px' }}
    >
      {/* Subtle Active Playback Platter Ring */}
      <div
        className={`pointer-events-none absolute inset-1.5 rounded-full border transition-colors duration-200 ${
          isPlaying
            ? 'border-[#38bdf8]/65 shadow-[0_0_14px_rgba(56,189,248,0.18)]'
            : status === 'paused'
            ? 'border-white/20'
            : 'border-white/[0.06]'
        }`}
      />

      {/* Brushed Aluminium Metallic Outer Bezel */}
      <div className="relative w-full h-full rounded-full jog-aluminium-bezel p-2.5 flex items-center justify-center">
        {/* Precision Strobe Dots / Ticks on Metal Rim */}
        <svg
          viewBox="0 0 200 200"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
        >
          {Array.from({ length: 36 }).map((_, idx) => {
            const deg = idx * 10;
            const isMajor = idx % 3 === 0;
            return (
              <line
                key={deg}
                x1="100"
                y1={isMajor ? '3' : '4.5'}
                x2="100"
                y2={isMajor ? '8.5' : '7'}
                stroke={isMajor ? '#e2e8f0' : '#64748b'}
                strokeWidth={isMajor ? '1.3' : '0.8'}
                transform={`rotate(${deg} 100 100)`}
              />
            );
          })}
        </svg>

        {/* Rotating Dark Vinyl Platter Layer */}
        <div
          ref={platterRef}
          data-testid={`jog-platter-${deckId}`}
          className="relative w-full h-full rounded-full jog-vinyl-platter flex items-center justify-center will-change-transform"
        >
          {/* Metallic Inner Platter Rim */}
          <div className="pointer-events-none absolute inset-3 rounded-full border border-white/[0.07]" />
          <div className="pointer-events-none absolute inset-7 rounded-full border border-white/[0.04]" />

          {/* Physical Platter Position Marker (rotates smoothly with audio playback) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 flex flex-col items-center gap-0.5"
          >
            <div
              className={`w-1.5 h-4 rounded-full transition-colors ${
                isPlaying
                  ? 'bg-[#38bdf8] shadow-[0_0_6px_rgba(56,189,248,0.75)]'
                  : 'bg-[#cbd5e1]/80'
              }`}
            />
          </div>
        </div>

        {/* Stationary Recessed On-Jog Center Display (keeps artwork upright like CDJ-3000) */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="relative w-[104px] h-[104px] sm:w-[114px] sm:h-[114px] rounded-full jog-center-screen flex items-center justify-center overflow-hidden">
            {artworkUrl ? (
              <img
                src={artworkUrl}
                alt={title || `Deck ${deckId} artwork`}
                className="w-full h-full object-cover opacity-80"
              />
            ) : (
              <span className="absolute top-3 inset-x-3 text-center font-mono text-[9px] font-semibold tracking-[0.22em] text-[#94a3b8]">
                DECK {deckId}
              </span>
            )}

            {/* Center Display Dimming Vignette + Status Overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/65" />

            {/* Circular Playback Progress Arc around Center Display */}
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full -rotate-90"
            >
              <circle
                cx="50"
                cy="50"
                r={ringRadius}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="2.5"
              />
              {duration > 0 && (
                <circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  fill="none"
                  stroke={isPlaying ? '#38bdf8' : '#cbd5e1'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={strokeDashoffset}
                />
              )}
            </svg>

            {/* Centered Spindle Cap */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-5 h-5 rounded-full bg-[#1e242e] border border-white/25 shadow-[inset_0_1px_2px_rgba(255,255,255,0.4),0_2px_6px_rgba(0,0,0,0.9)] flex items-center justify-center">
              <div
                className={`w-1.5 h-1.5 rounded-full ${
                  isPlaying ? 'bg-[#38bdf8]' : 'bg-[#64748b]'
                }`}
              />
            </div>

            {title && (
              <span className="absolute bottom-3 inset-x-3 text-center font-mono text-[8px] font-bold tracking-widest uppercase text-[#e2e8f0]/90 truncate">
                {isPlaying ? 'PLAY' : status === 'paused' ? 'PAUSE' : 'READY'}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

