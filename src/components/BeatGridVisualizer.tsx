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
    <div className="flex flex-col gap-2 w-full bg-[#111111] rounded-xl p-3 border border-[#1c1c1c]">
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className="flex items-center gap-1.5 text-[#999999]">
          <span className={`h-2 w-2 rounded-full ${isPlaying ? 'bg-[#FF6B2C] animate-ping' : 'bg-[#333333]'}`} />
          <span>PHRASE GRID (4/4)</span>
        </span>
        <span className="text-[#FF6B2C] font-bold">{bpm.toFixed(1)} BPM</span>
      </div>

      {/* 4 Beat Triggers */}
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((beat) => {
          const isActive = isPlaying && activeBeat === beat;
          return (
            <div
              key={beat}
              className={`h-7 rounded flex items-center justify-center text-xs font-mono font-bold transition-all ${
                isActive
                  ? 'bg-[#FF6B2C] text-black shadow-[0_0_12px_rgba(255,107,44,0.7)] scale-[1.02]'
                  : 'bg-[#171717] text-[#666666] border border-[#222222]'
              }`}
            >
              <span>{beat}</span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-[10px] text-[#666666] font-mono pt-0.5">
        <span>BAR 1 OF 8 (32-BEAT PHRASE)</span>
        <span className={phaseAligned ? 'text-emerald-400 font-semibold' : 'text-amber-400'}>
          {phaseAligned ? '✓ PHRASE LOCKED' : 'SYNCING...'}
        </span>
      </div>
    </div>
  );
};
