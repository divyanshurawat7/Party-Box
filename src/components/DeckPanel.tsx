'use client';

import React, { useState } from 'react';
import { Pause, Play, RotateCcw, Square, X } from 'lucide-react';
import type { DeckId, DeckState } from '@/lib/types/dj';
import { JogWheel } from './JogWheel';

interface DeckPanelProps {
  deckId: DeckId;
  state: DeckState;
  mixPercent: number;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onRestart: () => void;
  onSeek: (seconds: number) => void;
  onEject: () => void;
  onDropTrack: (trackId: string) => void;
  onRequestLoad: () => void;
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function DeckPanel({
  deckId,
  state,
  mixPercent,
  onPlay,
  onPause,
  onStop,
  onRestart,
  onSeek,
  onEject,
  onDropTrack,
  onRequestLoad,
}: DeckPanelProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const track = state.track;
  const isPlaying = state.status === 'playing';
  const hasTrack = Boolean(track);
  const maxDuration = state.duration > 0 ? state.duration : 0;

  const handleDragOver = (e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const trackId =
      e.dataTransfer.getData('application/x-partymode-track') ||
      e.dataTransfer.getData('text/plain');
    if (trackId) {
      onDropTrack(trackId.trim());
    }
  };

  const ledColor =
    state.status === 'playing'
      ? 'bg-[#38bdf8] shadow-[0_0_8px_rgba(56,189,248,0.8)]'
      : state.status === 'error'
      ? 'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.7)]'
      : hasTrack
      ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.55)]'
      : 'bg-[#475569]';

  const progressPct =
    maxDuration > 0 ? Math.min(100, (state.currentTime / maxDuration) * 100) : 0;

  return (
    <section
      data-testid={`deck-${deckId}`}
      aria-label={`Deck ${deckId}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative rounded-xl gunmetal-deck border transition-all p-4 flex flex-col justify-between gap-3.5 ${
        isDragOver
          ? 'border-[#38bdf8] ring-2 ring-[#38bdf8]/35 bg-[#151c26]'
          : 'border-white/[0.08]'
      }`}
    >
      {/* Drag Target Visual Overlay */}
      {isDragOver && (
        <div className="pointer-events-none absolute inset-0 z-20 rounded-xl bg-[#0b131e]/80 border-2 border-dashed border-[#38bdf8] flex items-center justify-center">
          <div className="px-4 py-2 rounded bg-[#0c1118] border border-[#38bdf8] text-xs font-mono font-bold text-[#e0f2fe] uppercase tracking-widest">
            Drop to load onto Deck {deckId}
          </div>
        </div>
      )}

      {/* Engraved Top Deck Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full transition-colors" aria-hidden="true">
            <span className={`block h-2 w-2 rounded-full ${ledColor}`} />
          </span>
          <span className="font-mono text-xs font-bold tracking-[0.2em] text-[#e2e8f0] uppercase">
            DECK {deckId}
          </span>
          <span className="px-2 py-0.5 rounded bg-[#0b0d11] border border-white/[0.07] font-mono text-[10px] font-medium uppercase tracking-wider text-[#94a3b8]">
            {state.status}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-[#6e7785] tracking-wider">
            OUT {mixPercent}%
          </span>
          {hasTrack && (
            <button
              type="button"
              onClick={onEject}
              aria-label={`Remove track from Deck ${deckId}`}
              className="inline-flex items-center gap-1 px-2 py-1 rounded hw-button text-[10px] font-mono text-[#cbd5e1] hover:text-white uppercase tracking-wider"
            >
              <X className="h-3 w-3" />
              <span>Eject</span>
            </button>
          )}
        </div>
      </div>

      {/* Recessed OLED Track Readout Screen */}
      <div className="cdj-screen rounded-lg border border-white/[0.08] px-3.5 py-2.5 space-y-2">
        {track ? (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="text-sm sm:text-[15px] font-semibold text-[#f8fafc] truncate leading-tight">
                {track.title}
              </h2>
              <p className="text-xs text-[#8b94a3] truncate mt-0.5">
                {track.artist || track.originalFilename}
              </p>
            </div>
            <span className="px-1.5 py-0.5 rounded bg-[#141820] border border-white/[0.08] font-mono text-[10px] text-[#94a3b8] shrink-0">
              {track.format}
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 py-0.5">
            <div>
              <p className="font-mono text-xs text-[#94a3b8] uppercase tracking-wider">
                NO TRACK LOADED
              </p>
              <p className="text-[11px] text-[#64748b]">
                Drag a song here or load from library
              </p>
            </div>
            <button
              type="button"
              onClick={onRequestLoad}
              className="px-2.5 py-1 rounded hw-button text-[10px] font-mono text-[#e2e8f0] uppercase tracking-wider shrink-0"
            >
              Browse
            </button>
          </div>
        )}

        {/* Playback Timeline & Seek Slider */}
        <div className="space-y-1">
          <div className="relative">
            <input
              type="range"
              min={0}
              max={maxDuration > 0 ? maxDuration : 1}
              step={0.1}
              disabled={!hasTrack || maxDuration <= 0}
              value={Math.min(state.currentTime, maxDuration || 1)}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label={`Seek Deck ${deckId}`}
              className="hw-seek-slider w-full disabled:opacity-35 disabled:cursor-not-allowed"
              style={{
                background:
                  maxDuration > 0
                    ? `linear-gradient(to right, #38bdf8 ${progressPct}%, #0a0c10 ${progressPct}%)`
                    : '#0a0c10',
              }}
            />
          </div>
          <div className="flex items-center justify-between font-mono text-[11px]">
            <span
              data-testid={`deck-${deckId}-current-time`}
              className="text-[#e2e8f0]"
            >
              {formatTime(state.currentTime)}
            </span>
            <span
              data-testid={`deck-${deckId}-duration`}
              className="text-[#6e7785]"
            >
              {formatTime(state.duration)}
            </span>
          </div>
        </div>
      </div>

      {/* Error Alert Banner */}
      {state.error && (
        <div
          role="alert"
          className="px-3 py-1.5 rounded bg-red-950/35 border border-red-500/40 text-[11px] text-red-300 font-mono"
        >
          {state.error}
        </div>
      )}

      {/* Dominant Centerpiece: 3D Metallic Jog Wheel */}
      <div className="py-1 flex items-center justify-center">
        <JogWheel
          deckId={deckId}
          status={state.status}
          currentTime={state.currentTime}
          duration={state.duration}
          title={track?.title}
          artworkUrl={track?.artworkUrl}
        />
      </div>

      {/* Physical Tactile Hardware Transport Buttons */}
      <div className="pt-2 border-t border-white/[0.07] flex items-center justify-center gap-2.5">
        <button
          type="button"
          disabled={!hasTrack}
          onClick={onRestart}
          aria-label={`Restart Deck ${deckId}`}
          title="Restart track"
          className="h-10 px-3 rounded-lg hw-button text-[#cbd5e1] hover:text-white flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider disabled:opacity-35 disabled:cursor-not-allowed transition-all"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Cue</span>
        </button>

        <button
          type="button"
          disabled={!hasTrack}
          onClick={isPlaying ? onPause : onPlay}
          aria-label={isPlaying ? `Pause Deck ${deckId}` : `Play Deck ${deckId}`}
          title={isPlaying ? 'Pause' : 'Play'}
          className={`h-11 px-6 rounded-lg font-mono text-xs font-bold uppercase tracking-widest flex items-center gap-2 transition-all disabled:opacity-35 disabled:cursor-not-allowed ${
            isPlaying
              ? 'bg-[#13202e] border border-[#38bdf8]/75 text-[#e0f2fe] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_0_14px_rgba(56,189,248,0.16)]'
              : 'hw-button text-white'
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4 fill-current text-[#38bdf8]" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" />
              <span>Play</span>
            </>
          )}
        </button>

        <button
          type="button"
          disabled={!hasTrack}
          onClick={onStop}
          aria-label={`Stop Deck ${deckId}`}
          title="Stop"
          className="h-10 px-3 rounded-lg hw-button text-[#cbd5e1] hover:text-white flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider disabled:opacity-35 disabled:cursor-not-allowed transition-all"
        >
          <Square className="h-3.5 w-3.5 fill-current" />
          <span className="hidden sm:inline">Stop</span>
        </button>
      </div>
    </section>
  );
}
