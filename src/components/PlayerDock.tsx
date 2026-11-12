'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Play, Pause, SkipForward, SkipBack, Volume2, Sparkles, Disc3, ArrowUpRight, RefreshCw } from 'lucide-react';
import { useDJ } from '@/context/DJContext';

export const PlayerDock: React.FC = () => {
  const pathname = usePathname();
  const {
    queue,
    isPlaying,
    togglePlay,
    skipNext,
    skipPrevious,
    triggerTransition,
    deckA,
    deckB,
    transitionState,
    masterVolume,
    setMasterVolume,
  } = useDJ();

  // If already on the full player page or queue is empty, dock is not needed
  if (pathname === '/player' || queue.length === 0) return null;

  const activeDeckState = transitionState.activeDeck === 'A' ? deckA : deckB;
  const currentSong = activeDeckState?.song || queue[0];
  const nextSong = (transitionState.activeDeck === 'A' ? deckB : deckA)?.song || queue[1] || queue[0];

  return (
    <aside aria-label="Audio player dock" className="fixed bottom-0 left-0 right-0 z-40 bg-[#0c0c0c]/95 backdrop-blur-xl border-t border-[#1c1c1c] px-4 py-2.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Left: Track Information */}
        <div className="flex items-center gap-3 min-w-0 w-1/3">
          <div className="relative h-11 w-11 rounded-lg overflow-hidden bg-neutral-900 border border-[#222222] shrink-0">
            <img
              src={currentSong.artworkUrl}
              alt={currentSong.title}
              className={`h-full w-full object-cover ${isPlaying ? 'scale-105' : ''} transition-transform duration-700`}
            />
            {isPlaying && (
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <Disc3 className="h-5 w-5 text-[#FF6B2C] animate-spin" style={{ animationDuration: '3s' }} />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-white truncate font-display">{currentSong.title}</h4>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#171717] border border-[#262626] text-[#FF6B2C] shrink-0">
                {currentSong.camelotKey} • {currentSong.bpm}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[#999999] truncate">
              <span className="truncate">{currentSong.artist}</span>
              <span>•</span>
              <span className="text-[#FF6B2C] text-[10px] font-mono font-semibold flex items-center gap-1 shrink-0">
                <span className={`h-1.5 w-1.5 rounded-full ${isPlaying ? 'bg-[#FF6B2C] animate-ping' : 'bg-neutral-600'}`} />
                {transitionState.status}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Playback Controls */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-3">
            <button
              onClick={() => skipPrevious()}
              title="Previous song"
              className="h-8 w-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-white hover:bg-[#1a1a1a] transition-all"
            >
              <SkipBack className="h-4 w-4" />
            </button>

            <button
              onClick={() => togglePlay()}
              className="h-10 w-10 rounded-xl bg-[#FF6B2C] hover:bg-[#ff7d45] text-white flex items-center justify-center shadow-[0_0_15px_-3px_rgba(255,107,44,0.5)] active:scale-95 transition-all"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-white" />
              ) : (
                <Play className="h-4 w-4 fill-white ml-0.5" />
              )}
            </button>

            <button
              onClick={() => skipNext()}
              title="Skip to next song"
              className="h-8 w-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-white hover:bg-[#1a1a1a] transition-all"
            >
              <SkipForward className="h-4 w-4" />
            </button>

            {/* Quick Transition Trigger */}
            <button
              onClick={() => triggerTransition()}
              disabled={!isPlaying}
              title="Trigger instant beat-matched transition"
              className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#171717] hover:bg-[#222222] border border-[#262626] text-[10px] font-mono text-[#FF6B2C] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <RefreshCw className="h-3 w-3" />
              <span>TRANSITION</span>
            </button>
          </div>

          <div className="hidden md:flex items-center gap-2 text-[10px] font-mono text-[#666666]">
            <span>Active: {activeDeckState?.activeSection?.label || 'Main Hook'}</span>
            <span>→</span>
            <span className="text-neutral-400">Next: {nextSong.title}</span>
          </div>
        </div>

        {/* Right: Master Volume & Open Full Deck */}
        <div className="flex items-center justify-end gap-3 w-1/3">
          <div className="hidden lg:flex items-center gap-2">
            <Volume2 className="h-3.5 w-3.5 text-neutral-500" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={masterVolume}
              onChange={(e) => setMasterVolume(Number(e.target.value))}
              className="w-20 accent-[#FF6B2C] cursor-pointer"
            />
          </div>

          <Link
            href="/player"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#171717] hover:bg-[#202020] border border-[#262626] hover:border-[#FF6B2C]/50 text-xs font-semibold text-white transition-all group"
          >
            <span>Open Deck</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#FF6B2C] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </aside>
  );
};
