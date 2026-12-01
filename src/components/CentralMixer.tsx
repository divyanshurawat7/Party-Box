'use client';

import React from 'react';
import { Volume2 } from 'lucide-react';

interface CentralMixerProps {
  deckAVolume: number;
  deckBVolume: number;
  crossfader: number;
  masterVolume: number;
  deckAPercent: number;
  deckBPercent: number;
  onDeckAVolumeChange: (vol: number) => void;
  onDeckBVolumeChange: (vol: number) => void;
  onCrossfaderChange: (pos: number) => void;
  onMasterVolumeChange: (vol: number) => void;
}

const FADER_TICKS = [0, 1, 2, 3, 4, 5, 6];

export function CentralMixer({
  deckAVolume,
  deckBVolume,
  crossfader,
  masterVolume,
  deckAPercent,
  deckBPercent,
  onDeckAVolumeChange,
  onDeckBVolumeChange,
  onCrossfaderChange,
  onMasterVolumeChange,
}: CentralMixerProps) {
  return (
    <section
      aria-label="Master Mixer"
      data-testid="central-mixer"
      className="relative rounded-xl mixer-faceplate border border-white/[0.08] px-3.5 py-4 flex flex-col justify-between gap-4 select-none"
    >
      {/* Hardware Corner Screws & Mixer Label */}
      <div className="flex items-center justify-between px-0.5">
        <span className="h-1.5 w-1.5 rounded-full bg-[#2a303b] border border-white/15" />
        <span className="font-mono text-[10px] font-bold tracking-[0.22em] text-[#94a3b8] uppercase">
          MIXER // 2-CH
        </span>
        <span className="h-1.5 w-1.5 rounded-full bg-[#2a303b] border border-white/15" />
      </div>

      {/* Independent Vertical Channel Volume Faders */}
      <div className="grid grid-cols-2 gap-3 py-1">
        {/* Channel A Vertical Fader */}
        <div className="rounded-lg bg-[#0a0c10] border border-white/[0.06] py-3 px-2 flex flex-col items-center gap-2">
          <span className="font-mono text-[10px] font-bold tracking-widest text-[#cbd5e1]">
            CH A
          </span>

          <div className="relative flex items-center justify-center py-1">
            {/* Calibrated Scale Ticks */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-2 left-1/2 -translate-x-1/2 w-12 flex flex-col justify-between"
            >
              {FADER_TICKS.map((tick) => (
                <div key={tick} className="flex items-center justify-between w-full">
                  <span className="w-2 h-px bg-[#475569]/70" />
                  <span className="w-2 h-px bg-[#475569]/70" />
                </div>
              ))}
            </div>

            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={deckAVolume}
              onChange={(e) => onDeckAVolumeChange(Number(e.target.value))}
              aria-label="Deck A Volume"
              data-testid="deck-A-volume-slider"
              className="hw-vertical-fader relative z-10"
            />
          </div>

          <span className="font-mono text-[10px] text-[#94a3b8]">
            {Math.round(deckAVolume * 100)}%
          </span>
        </div>

        {/* Channel B Vertical Fader */}
        <div className="rounded-lg bg-[#0a0c10] border border-white/[0.06] py-3 px-2 flex flex-col items-center gap-2">
          <span className="font-mono text-[10px] font-bold tracking-widest text-[#cbd5e1]">
            CH B
          </span>

          <div className="relative flex items-center justify-center py-1">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-2 left-1/2 -translate-x-1/2 w-12 flex flex-col justify-between"
            >
              {FADER_TICKS.map((tick) => (
                <div key={tick} className="flex items-center justify-between w-full">
                  <span className="w-2 h-px bg-[#475569]/70" />
                  <span className="w-2 h-px bg-[#475569]/70" />
                </div>
              ))}
            </div>

            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={deckBVolume}
              onChange={(e) => onDeckBVolumeChange(Number(e.target.value))}
              aria-label="Deck B Volume"
              data-testid="deck-B-volume-slider"
              className="hw-vertical-fader relative z-10"
            />
          </div>

          <span className="font-mono text-[10px] text-[#94a3b8]">
            {Math.round(deckBVolume * 100)}%
          </span>
        </div>
      </div>

      {/* Master Output Volume */}
      <div className="rounded-lg bg-[#0a0c10] border border-white/[0.06] px-3 py-2.5 space-y-2">
        <div className="flex items-center justify-between text-[10px] font-mono">
          <span className="flex items-center gap-1.5 font-bold tracking-wider text-[#cbd5e1]">
            <Volume2 className="h-3.5 w-3.5 text-[#94a3b8]" />
            <span>MASTER</span>
          </span>
          <span
            data-testid="master-volume-value"
            className="text-[#f1f5f9] font-semibold"
          >
            {Math.round(masterVolume * 100)}%
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={masterVolume}
          onChange={(e) => onMasterVolumeChange(Number(e.target.value))}
          aria-label="Master Volume"
          data-testid="master-volume-slider"
          className="hw-seek-slider w-full"
          style={{
            background: `linear-gradient(to right, #94a3b8 ${masterVolume * 100}%, #06080b ${masterVolume * 100}%)`,
          }}
        />
      </div>

      {/* Horizontal DJ Crossfader */}
      <div className="rounded-lg bg-[#0a0c10] border border-white/[0.06] px-3 py-3 space-y-2.5">
        <div className="flex items-center justify-between text-[10px] font-mono">
          <div className="flex items-center gap-1">
            <span
              className={`font-bold ${
                deckAPercent > 0 ? 'text-[#e0f2fe]' : 'text-[#525b68]'
              }`}
            >
              A
            </span>
            <span className="text-[#8b94a3]" data-testid="crossfade-gain-a">
              {deckAPercent}%
            </span>
          </div>

          <button
            type="button"
            onClick={() => onCrossfaderChange(0.5)}
            className="px-2 py-0.5 rounded hw-button text-[9px] font-bold tracking-widest text-[#cbd5e1] hover:text-white uppercase"
          >
            XFADER
          </button>

          <div className="flex items-center gap-1">
            <span className="text-[#8b94a3]" data-testid="crossfade-gain-b">
              {deckBPercent}%
            </span>
            <span
              className={`font-bold ${
                deckBPercent > 0 ? 'text-[#e0f2fe]' : 'text-[#525b68]'
              }`}
            >
              B
            </span>
          </div>
        </div>

        <div className="relative py-2 flex items-center">
          {/* Engraved Center & Endpoint Detent Ticks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2.5 top-0 flex justify-between"
          >
            <span className="w-px h-1.5 bg-[#475569]" />
            <span className="w-px h-1.5 bg-[#475569]/50" />
            <span className="w-px h-2 bg-[#94a3b8]" />
            <span className="w-px h-1.5 bg-[#475569]/50" />
            <span className="w-px h-1.5 bg-[#475569]" />
          </div>

          <input
            type="range"
            min={0}
            max={1}
            step={0.005}
            value={crossfader}
            onChange={(e) => onCrossfaderChange(Number(e.target.value))}
            aria-label="Crossfader"
            data-testid="crossfader-slider"
            className="hw-crossfader relative z-10 w-full"
          />
        </div>
      </div>
    </section>
  );
}

