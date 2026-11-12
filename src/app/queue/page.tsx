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

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#222222] pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[#FF6B2C] mb-2 uppercase tracking-wider">
            <Disc3 className="h-4 w-4" />
            <span>Step 2 • Custom DJ Queue</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight uppercase">
            Your Selected Tracks
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            You hold total control. PARTYMODE only mixes the tracks you choose, in the exact order you set.
          </p>
        </div>

        {/* Action button */}
        <div className="flex items-center gap-3">
          <Link
            href="/discover"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#171717] border border-[#2e2e2e] text-xs font-semibold text-neutral-200 hover:text-white hover:bg-[#202020] transition-all"
          >
            <Plus className="h-4 w-4 text-[#FF6B2C]" />
            <span>Add More Songs</span>
          </Link>

          {queue.length > 0 && (
            <button
              onClick={() => {
                if (window.confirm('Clear your entire queue?')) {
                  clearQueue();
                }
              }}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#171717] border border-[#2e2e2e] text-xs text-neutral-400 hover:text-red-400 hover:border-red-900/50 transition-all"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Queue Stats Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-[#171717] border border-[#242424] p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-[#222222] flex items-center justify-center text-[#FF6B2C]">
            <Disc3 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-neutral-400">Total Selected</div>
            <div className="text-lg font-bold text-white">{queue.length} Tracks</div>
          </div>
        </div>

        <div className="rounded-xl bg-[#171717] border border-[#242424] p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-[#222222] flex items-center justify-center text-emerald-400">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-neutral-400">Estimated Continuous Mix</div>
            <div className="text-lg font-bold text-white">{formatDuration(totalQueueDuration)}</div>
          </div>
        </div>

        <div className="rounded-xl bg-[#171717] border border-[#242424] p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-[#222222] flex items-center justify-center text-amber-400">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-neutral-400">Mix Format</div>
            <div className="text-xs font-bold text-white uppercase">{config.structure.replace(/-/g, ' → ')}</div>
          </div>
        </div>
      </div>

      {/* Order Preservation Rule Callout */}
      <div className="rounded-xl bg-[#171717] border border-[#262626] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-white">Source of Truth: User Queue Preserved</h4>
            <p className="text-xs text-neutral-400 mt-0.5">
              By default, songs transition in the exact numerical sequence below. Reorder tracks using the handles or arrow buttons.
            </p>
          </div>
        </div>

        {/* Optional Harmonic Reorder Toggle */}
        <label className="flex items-center gap-2 cursor-pointer self-start sm:self-auto px-3 py-2 rounded-lg bg-[#141414] border border-[#2c2c2c] hover:border-[#FF6B2C]/50 transition-colors">
          <input
            type="checkbox"
            checked={config.optimizeOrder}
            onChange={(e) => updateConfig({ optimizeOrder: e.target.checked })}
            className="accent-[#FF6B2C] h-4 w-4 rounded cursor-pointer"
          />
          <span className="text-xs font-semibold text-neutral-200">
            Harmonic Auto-Sort (Optional)
          </span>
        </label>
      </div>

      {/* Queue Items List */}
      {queue.length === 0 ? (
        <div className="text-center py-16 px-4 rounded-2xl bg-[#141414] border border-dashed border-[#262626] space-y-4">
          <div className="h-16 w-16 mx-auto rounded-full bg-[#1c1c1c] flex items-center justify-center text-neutral-500">
            <Disc3 className="h-8 w-8" />
          </div>
          <h3 className="text-lg font-bold text-white">Your queue is currently empty</h3>
          <p className="text-sm text-neutral-400 max-w-sm mx-auto">
            Select at least 3-5 songs from the music library to start generating your continuous hybrid DJ mix.
          </p>
          <Link
            href="/discover"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FF6B2C] text-white font-bold text-sm shadow-[0_0_20px_-3px_rgba(255,107,44,0.4)] hover:bg-[#ff7d45] transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>Select Songs from Library</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {queue.map((song, index) => {
            const hook = song.sections.find((s) => s.isVerifiedHook) || song.sections[1];
            const isFirst = index === 0;
            const isLast = index === queue.length - 1;

            return (
              <div
                key={song.id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(index)}
                className={`rounded-xl bg-[#171717] border border-[#262626] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#FF6B2C]/40 transition-all group cursor-move ${
                  draggedIndex === index ? 'opacity-40 border-dashed border-[#FF6B2C]' : ''
                }`}
              >
                {/* Left: Drag Handle & Index & Artwork & Details */}
                <div className="flex items-center gap-3 sm:gap-4">
                  {/* Grip Handle */}
                  <div className="text-neutral-600 group-hover:text-neutral-400">
                    <GripVertical className="h-5 w-5" />
                  </div>

                  {/* Order Index */}
                  <div className="h-8 w-8 rounded-lg bg-[#222222] flex items-center justify-center text-xs font-mono font-bold text-[#FF6B2C]">
                    #{index + 1}
                  </div>

                  {/* Artwork */}
                  <div className="relative h-14 w-14 rounded-lg overflow-hidden bg-neutral-900 shrink-0">
                    <img
                      src={song.artworkUrl}
                      alt={song.title}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Title & Artist */}
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-white group-hover:text-[#FF6B2C] transition-colors">
                      {song.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
                      <span>{song.artist}</span>
                      <span>•</span>
                      <span className="font-mono text-[#FF6B2C] font-semibold">{song.bpm} BPM</span>
                      <span>•</span>
                      <span className="font-mono text-neutral-300 font-semibold">{song.camelotKey}</span>
                      <span>•</span>
                      <span className="text-neutral-500">{song.genre}</span>
                    </div>

                    {hook && (
                      <div className="text-[11px] font-mono text-neutral-400 flex items-center gap-1">
                        <Sparkles className="h-3 w-3 text-[#FF6B2C]" />
                        <span>Hook: {hook.label} ({hook.startTime}s - {hook.endTime}s)</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Reorder Controls & Remove */}
                <div className="flex items-center justify-end gap-2 border-t sm:border-t-0 pt-3 sm:pt-0 border-[#262626]">
                  {/* Move Up */}
                  <button
                    disabled={isFirst}
                    onClick={() => moveQueueItem(index, index - 1)}
                    title="Move up"
                    className="h-8 w-8 rounded-lg bg-[#222222] flex items-center justify-center text-neutral-300 hover:text-white hover:bg-[#2c2c2c] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>

                  {/* Move Down */}
                  <button
                    disabled={isLast}
                    onClick={() => moveQueueItem(index, index + 1)}
                    title="Move down"
                    className="h-8 w-8 rounded-lg bg-[#222222] flex items-center justify-center text-neutral-300 hover:text-white hover:bg-[#2c2c2c] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>

                  {/* Remove */}
                  <button
                    onClick={() => removeFromQueue(song.id)}
                    title="Remove from queue"
                    className="h-8 w-8 rounded-lg bg-[#222222] flex items-center justify-center text-neutral-400 hover:text-red-400 hover:bg-red-950/30 transition-all ml-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Action Bar */}
      {queue.length > 0 && (
        <div className="pt-6 border-t border-[#222222] flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link
            href="/configure"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#171717] border border-[#2e2e2e] text-neutral-200 text-sm font-semibold hover:bg-[#202020] transition-colors"
          >
            <Sliders className="h-4 w-4 text-[#FF6B2C]" />
            <span>Customize Mix Settings</span>
          </Link>

          <Link
            href="/player"
            onClick={() => startDJMix()}
            className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-3.5 rounded-xl bg-[#FF6B2C] text-white font-bold text-sm shadow-[0_0_25px_-4px_rgba(255,107,44,0.5)] hover:bg-[#ff7d45] transition-all"
          >
            <span>Start My DJ Mix ({queue.length} Tracks)</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
