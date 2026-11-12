'use client';

import React from 'react';

interface BeatGridProps {
  bpm: number;
  isPlaying: boolean;
  activeBeat?: number; // 1 to 4
  phaseAligned?: boolean;
}

export const BeatGridVisualizer: React.FC<BeatGridProps> = ({
  bpm,
  isPlaying,
  activeBeat = 1,
  phaseAligned = true,
}) => {
  return (
    <div className="flex flex-col gap-1.5 w-full bg-[#141414] rounded-lg p-2.5 border border-[#222222]">
      <div className="flex items-center justify-between text-[11px] font-mono text-[#9CA3AF]">
        <span className="flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-full ${isPlaying ? 'bg-[#FF6B2C] animate-ping' : 'bg-neutral-600'}`} />
          PHRASE GRID (4/4)
        </span>
        <span className="text-[#FF6B2C] font-semibold">{bpm} BPM</span>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((beat) => {
          const isActive = isPlaying && activeBeat === beat;
          return (
            <div
              key={beat}
              className={`h-7 rounded flex items-center justify-center text-xs font-mono font-bold transition-all ${
                isActive
                  ? 'bg-[#FF6B2C] text-white shadow-[0_0_12px_rgba(255,107,44,0.6)] scale-102'
                  : 'bg-[#1c1c1c] text-[#71717A] border border-[#262626]'
              }`}
            >
              <span>{beat}</span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-[10px] text-neutral-500 font-mono pt-0.5">
        <span>Bar 1 of 8</span>
        <span>{phaseAligned ? '✓ PHRASE LOCKED' : 'SYNCING...'}</span>
      </div>
    </div>
  );
};

