'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Disc3,
  ArrowUp,
  ArrowDown,
  Trash2,
  Sparkles,
  ArrowRight,
  Plus,
  Clock,
  Zap,
  Sliders,
  CheckCircle2,
  GripVertical,
  Activity,
  Music2,
  Play,
  RotateCcw,
  ShieldCheck,
  Flame,
} from 'lucide-react';
import { useDJ } from '@/context/DJContext';

export default function QueuePage() {
  const {
    queue,
    removeFromQueue,
    moveQueueItem,
    clearQueue,
    totalQueueDuration,
    config,
    updateConfig,
    startDJMix,
  } = useDJ();

  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remainder = Math.round(sec % 60);
    return `${mins}m ${remainder < 10 ? '0' : ''}${remainder}s`;
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (index: number) => {
    if (draggedIndex !== null && draggedIndex !== index) {
      moveQueueItem(draggedIndex, index);
      setDraggedIndex(null);
    }
  };

  // Calculate transition compatibility between song A and song B
  const getTransitionAnalysis = (fromIndex: number) => {
    if (fromIndex >= queue.length - 1) return null;
    const a = queue[fromIndex];
    const b = queue[fromIndex + 1];

    const bpmDiff = Math.abs(a.bpm - b.bpm);
    const keyA = parseInt(a.camelotKey) || 8;
    const keyB = parseInt(b.camelotKey) || 8;
    const keyDiff = Math.abs(keyA - keyB);

    let harmonicText = 'Harmonically Compatible';
    let harmonicColor = 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';

    if (a.camelotKey === b.camelotKey) {
      harmonicText = 'Perfect Key Match (Energy Lock)';
    } else if (keyDiff === 1 || keyDiff === 11) {
      harmonicText = keyB > keyA ? 'Harmonic Energy Boost (+1)' : 'Harmonic Deep Blend (-1)';
    } else {
      harmonicText = 'Dynamic Key Shift';
      harmonicColor = 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    }

    return {
      bpmDiff,
      harmonicText,
      harmonicColor,
      transitionBars: 8,
      fromBpm: a.bpm,
      toBpm: b.bpm,
    };
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#1c1c1c] pb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono tracking-wider text-[#999999] mb-2 uppercase">
            <span className="h-2 w-2 rounded-full bg-[#FF6B2C]" />
            <span className="text-[#FF6B2C] font-bold">CUE SHEET // V2.0</span>
            <span className="text-neutral-600">•</span>
            <span>USER SELECTED RUN ORDER</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-white font-display uppercase tracking-tight">
            Master Cue Sheet
          </h1>
          <p className="mt-2 text-sm text-[#999999] max-w-xl leading-relaxed">
            Every song in this queue was chosen by you. The AI DJ will transition seamlessly through this exact sequence using verified hooks and 8-bar beat-matched crossfades.
          </p>
        </div>

        {/* Action button */}
        <div className="flex items-center gap-3">
          <Link
            href="/discover"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#141414] border border-[#262626] text-xs font-mono text-neutral-200 hover:text-white hover:border-[#FF6B2C]/50 transition-all"
          >
            <Plus className="h-4 w-4 text-[#FF6B2C]" />
            <span>ADD MORE TRACKS</span>
          </Link>

          {queue.length > 0 && (
            <button
              onClick={() => {
                if (window.confirm('Clear all tracks from your DJ queue?')) {
                  clearQueue();
                }
              }}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#141414] border border-[#262626] text-xs font-mono text-neutral-400 hover:text-red-400 hover:border-red-900/50 transition-all"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>CLEAR</span>
            </button>
          )}
        </div>
      </div>

      {/* Cue Sheet Metrics Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#111111] border border-[#1c1c1c] p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-[#181818] border border-[#222222] flex items-center justify-center text-[#FF6B2C]">
            <Disc3 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase text-neutral-400">TRACKS STAGED</div>
            <div className="text-base font-bold font-mono text-white">{queue.length} TRACKS</div>
          </div>
        </div>

        <div className="rounded-xl bg-[#111111] border border-[#1c1c1c] p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-[#181818] border border-[#222222] flex items-center justify-center text-emerald-400">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase text-neutral-400">TOTAL DURATION</div>
            <div className="text-base font-bold font-mono text-white">{formatDuration(totalQueueDuration)}</div>
          </div>
        </div>

        <div className="rounded-xl bg-[#111111] border border-[#1c1c1c] p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-[#181818] border border-[#222222] flex items-center justify-center text-amber-400">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase text-neutral-400">MIX STRUCTURE</div>
            <div className="text-xs font-bold font-mono text-white uppercase truncate">HOOK → VERSE → HOOK</div>
          </div>
        </div>

        <div className="rounded-xl bg-[#111111] border border-[#1c1c1c] p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-[#181818] border border-[#222222] flex items-center justify-center text-purple-400">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase text-neutral-400">TRANSITIONS</div>
            <div className="text-base font-bold font-mono text-white">
              {Math.max(0, queue.length - 1)} BLENDS
            </div>
          </div>
        </div>
      </div>

      {/* Sequence Integrity Callout & Auto-Sort Toggle */}
      <div className="rounded-2xl bg-[#111111] border border-[#1c1c1c] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold font-mono text-white uppercase tracking-wider">
              SOURCE OF TRUTH: USER QUEUE PRESERVED
            </h4>
            <p className="text-xs text-[#999999] mt-0.5">
              Tracks play in the exact numerical order below. Drag any row by its grip handle or use the arrow buttons to adjust the sequence.
            </p>
          </div>
        </div>

        <label className="flex items-center gap-2.5 cursor-pointer self-start sm:self-auto px-3 py-2 rounded-xl bg-[#0c0c0c] border border-[#262626] hover:border-[#FF6B2C]/50 transition-colors">
          <input
            type="checkbox"
            checked={config.optimizeOrder}
            onChange={(e) => updateConfig({ optimizeOrder: e.target.checked })}
            className="accent-[#FF6B2C] h-4 w-4 rounded cursor-pointer"
          />
          <span className="text-xs font-mono text-neutral-300">
            Harmonic Auto-Sort (Camelot + BPM)
          </span>
        </label>
      </div>

      {/* Empty Queue State */}
      {queue.length === 0 ? (
        <div className="text-center py-20 px-4 rounded-2xl bg-[#111111] border border-dashed border-[#222222] space-y-4">
          <div className="h-16 w-16 mx-auto rounded-2xl bg-[#181818] border border-[#262626] flex items-center justify-center text-neutral-500">
            <Disc3 className="h-8 w-8 text-[#FF6B2C]" />
          </div>
          <h3 className="text-xl font-bold font-display text-white uppercase">Your Cue Sheet is Empty</h3>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto font-mono">
            Add at least 2 or more tracks from the track master log to begin automatic hybrid DJ mixing.
          </p>
          <Link
            href="/discover"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FF6B2C] text-white font-bold font-mono text-xs shadow-[0_0_20px_-3px_rgba(255,107,44,0.4)] hover:bg-[#ff7d45] transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>DISCOVER & SELECT SONGS</span>
          </Link>
        </div>
      ) : (
        /* Populated Cue Sheet with Transition Interstitial Cards */
        <div className="space-y-4">
          {queue.map((song, index) => {
            const hook = song.sections.find((s) => s.isVerifiedHook) || song.sections[1];
            const isFirst = index === 0;
            const isLast = index === queue.length - 1;
            const transition = getTransitionAnalysis(index);

            return (
              <React.Fragment key={song.id}>
                {/* Track Cue Block */}
                <div
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDrop(index)}
                  className={`rounded-2xl bg-[#111111] border border-[#1c1c1c] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#FF6B2C]/50 transition-all group cursor-move ${
                    draggedIndex === index ? 'opacity-40 border-dashed border-[#FF6B2C]' : ''
                  }`}
                >
                  {/* Left: Grip Handle + Index + Artwork + Metadata */}
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    {/* Grip Handle */}
                    <div className="text-neutral-600 group-hover:text-neutral-300 transition-colors">
                      <GripVertical className="h-5 w-5" />
                    </div>

                    {/* Order Index */}
                    <div className="h-9 w-9 rounded-xl bg-[#181818] border border-[#242424] flex items-center justify-center text-xs font-mono font-bold text-[#FF6B2C] shrink-0">
                      {String(index + 1).padStart(2, '0')}
                    </div>

                    {/* Artwork */}
                    <div className="relative h-14 w-14 rounded-xl overflow-hidden bg-neutral-900 border border-[#222222] shrink-0">
                      <img
                        src={song.artworkUrl}
                        alt={song.title}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    {/* Title, Artist, & Hook Range */}
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white group-hover:text-[#FF6B2C] transition-colors truncate">
                          {song.title}
                        </h4>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/60 text-[#FF6B2C] font-bold border border-[#FF6B2C]/30">
                          {song.camelotKey}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/60 text-white font-semibold border border-white/10">
                          {song.bpm} BPM
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[#999999] truncate">
                        <span>{song.artist}</span>
                        <span className="text-neutral-700">•</span>
                        <span className="text-neutral-500 font-mono text-[11px]">{song.genre}</span>
                      </div>

                      {/* Song Structure Block Preview */}
                      <div className="flex items-center gap-1.5 pt-1 overflow-x-auto">
                        <span className="px-2 py-0.5 rounded bg-[#181818] border border-[#2a2a2a] text-[9px] font-mono text-[#FF6B2C] font-bold">
                          HOOK ({hook?.startTime || 15}s)
                        </span>
                        <span className="text-neutral-600 font-mono text-[9px]">→</span>
                        <span className="px-2 py-0.5 rounded bg-[#181818] border border-[#2a2a2a] text-[9px] font-mono text-neutral-400">
                          VERSE
                        </span>
                        <span className="text-neutral-600 font-mono text-[9px]">→</span>
                        <span className="px-2 py-0.5 rounded bg-[#181818] border border-[#2a2a2a] text-[9px] font-mono text-[#FF6B2C] font-bold">
                          HOOK (DROP)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Order Adjustments & Remove */}
                  <div className="flex items-center justify-end gap-1.5 border-t sm:border-t-0 pt-3 sm:pt-0 border-[#1c1c1c]">
                    {/* Move Up */}
                    <button
                      disabled={isFirst}
                      onClick={() => moveQueueItem(index, index - 1)}
                      title="Move track up"
                      className="h-8 w-8 rounded-lg bg-[#181818] border border-[#242424] flex items-center justify-center text-neutral-300 hover:text-white hover:border-[#FF6B2C]/50 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>

                    {/* Move Down */}
                    <button
                      disabled={isLast}
                      onClick={() => moveQueueItem(index, index + 1)}
                      title="Move track down"
                      className="h-8 w-8 rounded-lg bg-[#181818] border border-[#242424] flex items-center justify-center text-neutral-300 hover:text-white hover:border-[#FF6B2C]/50 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>

                    {/* Remove */}
                    <button
                      onClick={() => removeFromQueue(song.id)}
                      title="Remove from cue sheet"
                      className="h-8 w-8 rounded-lg bg-[#181818] border border-[#242424] flex items-center justify-center text-neutral-400 hover:text-red-400 hover:border-red-900/50 transition-all ml-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Transition Interstitial Ribbon (Between Songs) */}
                {transition && (
                  <div className="relative py-1 flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-dashed border-[#222222]" />
                    </div>
                    <div className="relative z-10 px-4 py-1 rounded-full bg-[#0d0d0d] border border-[#222222] text-[10px] font-mono flex items-center gap-3">
                      <span className="flex items-center gap-1 text-[#FF6B2C] font-bold">
                        <Zap className="h-3 w-3" />
                        8-BAR TRANSITION
                      </span>
                      <span className="text-neutral-600">•</span>
                      <span className={`px-2 py-0.2 rounded border text-[9px] ${transition.harmonicColor}`}>
                        {transition.harmonicText}
                      </span>
                      <span className="text-neutral-600">•</span>
                      <span className="text-neutral-400">
                        {transition.fromBpm} → {transition.toBpm} BPM (Δ{transition.bpmDiff})
                      </span>
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* Bottom Master Launch Bar */}
      {queue.length > 0 && (
        <div className="pt-6 border-t border-[#1c1c1c] flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link
            href="/configure"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#141414] border border-[#242424] text-neutral-200 text-xs font-mono font-bold hover:text-white hover:border-[#FF6B2C]/50 transition-colors"
          >
            <Sliders className="h-4 w-4 text-[#FF6B2C]" />
            <span>MIX PREFERENCES</span>
          </Link>

          <Link
            href="/player"
            onClick={() => startDJMix()}
            className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-3.5 rounded-xl bg-[#FF6B2C] text-white font-black font-display tracking-wider text-sm shadow-[0_0_30px_-5px_rgba(255,107,44,0.5)] hover:bg-[#ff7d45] transition-all"
          >
            <span>LAUNCH AUTOMATIC MIX ({queue.length} TRACKS)</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}