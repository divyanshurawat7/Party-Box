'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Sliders,
  Volume2,
  Disc3,
  Sparkles,
  Flame,
  Radio,
  Layers,
  ThumbsUp,
  ThumbsDown,
  ArrowRight,
  ShieldCheck,
  Zap,
  Repeat,
  RefreshCw,
} from 'lucide-react';
import { useDJ } from '@/context/DJContext';
import { WaveformVisualizer } from '@/components/WaveformVisualizer';
import { BeatGridVisualizer } from '@/components/BeatGridVisualizer';
import { DeckId } from '@/lib/audio/types';

export default function DJPlayerPage() {
  const {
    queue,
    config,
    currentPlan,
    isPlaying,
    deckA,
    deckB,
    transitionState,
    crossfader,
    masterVolume,
    togglePlay,
    skipNext,
    skipPrevious,
    triggerTransition,
    setCrossfaderPosition,
    setDeckEQ,
    setMasterVolume,
    startDJMix,
  } = useDJ();

  const [liked, setLiked] = useState<boolean | null>(null);
  const [activeDeckTab, setActiveDeckTab] = useState<'both' | 'queue'>('both');

  // Ensure mix is initialized on player mount if queue has items
  useEffect(() => {
    if (!currentPlan && queue.length > 0) {
      startDJMix();
    }
  }, [currentPlan, queue.length, startDJMix]);

  const activeDeckId = transitionState.activeDeck;
  const activeDeckState = activeDeckId === 'A' ? deckA : deckB;
  const incomingDeckState = activeDeckId === 'A' ? deckB : deckA;

  const currentSong = activeDeckState?.song || queue[0];
  const nextSong = incomingDeckState?.song || queue[1] || queue[0];

  const formatSec = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const remainder = Math.floor(seconds % 60);
    return `${mins}:${remainder < 10 ? '0' : ''}${remainder}`;
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      {/* Top Bar: DJ Status & Session Meta */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#111111] border border-[#222222] rounded-2xl p-4">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#171717] border border-[#262626]">
            <Disc3 className={`h-6 w-6 text-[#FF6B2C] ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '3s' }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white uppercase tracking-wider">
                PARTYMODE AI DECK
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#FF6B2C]/10 text-[#FF6B2C] text-[10px] font-mono font-bold border border-[#FF6B2C]/30">
                CONTINUOUS MIX
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              User Queue: <strong className="text-neutral-200">{queue.length} Tracks Selected</strong> • {config.structure.replace(/-/g, ' → ')}
            </p>
          </div>
        </div>

        {/* Transition Status Indicator Pill */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#171717] border border-[#2e2e2e]">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                transitionState.status === 'TRANSITIONING'
                  ? 'bg-amber-400 animate-ping'
                  : transitionState.status === 'BEAT MATCHING'
                  ? 'bg-purple-400 animate-pulse'
                  : isPlaying
                  ? 'bg-[#FF6B2C] animate-pulse'
                  : 'bg-neutral-600'
              }`}
            />
            <div className="text-xs font-mono">
              <span className="text-neutral-400 text-[10px] block leading-none">STATUS</span>
              <span className="text-white font-bold tracking-tight">{transitionState.status}</span>
            </div>
          </div>

          {/* Quick Manual Transition Trigger */}
          <button
            onClick={() => triggerTransition()}
            disabled={!isPlaying}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#171717] border border-[#2e2e2e] hover:border-[#FF6B2C] text-xs font-mono text-[#FF6B2C] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            title="Force immediate beat-matched transition to next track"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>FORCE TRANSITION</span>
          </button>
        </div>
      </div>

      {/* Main Two-Deck Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ================= DECK A ================= */}
        <div
          className={`lg:col-span-5 rounded-2xl bg-[#171717] border p-6 flex flex-col justify-between transition-all relative overflow-hidden ${
            activeDeckId === 'A'
              ? 'border-[#FF6B2C]/60 shadow-[0_0_30px_-5px_rgba(255,107,44,0.2)]'
              : 'border-[#242424] opacity-85'
          }`}
        >
          {/* Deck A Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#242424]">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md bg-[#222222] text-[#FF6B2C] font-mono text-xs font-black">
                DECK A
              </span>
              {activeDeckId === 'A' && (
                <span className="flex items-center gap-1 text-[11px] font-mono text-[#FF6B2C] font-semibold">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C] animate-ping" />
                  LIVE MASTER
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="px-2 py-0.5 rounded bg-black/50 text-[#FF6B2C] font-bold">
                {deckA?.song?.camelotKey || '8A'}
              </span>
              <span className="px-2 py-0.5 rounded bg-black/50 text-white font-semibold">
                {deckA?.song?.bpm || 126} BPM
              </span>
            </div>
          </div>

          {/* Vinyl & Artwork Display */}
          <div className="my-6 flex flex-col sm:flex-row items-center gap-5">
            {/* Spinning Platter */}
            <div className="relative h-32 w-32 shrink-0 rounded-full border-4 border-[#222222] bg-[#111111] p-1.5 shadow-2xl flex items-center justify-center">
              <div
                className={`relative h-full w-full rounded-full overflow-hidden ${
                  isPlaying && activeDeckId === 'A' ? 'animate-spin' : ''
                }`}
                style={{ animationDuration: '2.5s' }}
              >
                <img
                  src={deckA?.song?.artworkUrl || queue[0]?.artworkUrl}
                  alt={deckA?.song?.title || 'Track'}
                  className="h-full w-full object-cover"
                />
                {/* Vinyl Grooves Center Hole */}
                <div className="absolute inset-0 rounded-full border-[10px] border-black/30 pointer-events-none" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-[#090909] border-2 border-[#FF6B2C]" />
              </div>
            </div>

            {/* Track Info & Current Section */}
            <div className="space-y-2 flex-1 text-center sm:text-left">
              <div>
                <h3 className="text-lg font-black text-white truncate">
                  {deckA?.song?.title || queue[0]?.title || 'No Track'}
                </h3>
                <p className="text-xs text-neutral-400 truncate">
                  {deckA?.song?.artist || queue[0]?.artist || 'Select from catalogue'}
                </p>
              </div>

              {/* Current Active Section Badge */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#222222] border border-[#2e2e2e] text-[11px] font-mono text-[#FF6B2C]">
                <Sparkles className="h-3 w-3" />
                <span>
                  {deckA?.activeSection?.label || 'Hook 1 (Main Drop)'}
                </span>
              </div>

              {/* Playhead Time */}
              <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-mono text-neutral-400">
                <span className="text-white font-bold">
                  {formatSec(deckA?.currentTime || 0)}
                </span>
                <span>/</span>
                <span>{formatSec(deckA?.duration || 180)}</span>
              </div>
            </div>
          </div>

          {/* Deck A Live Waveform */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500">
              <span>WAVEFORM SPECTRUM</span>
              <span>CH 1 OUTPUT</span>
            </div>
            <WaveformVisualizer deckId="A" height={48} barColor="#FF6B2C" />
          </div>

          {/* Deck A 3-Band EQ Controls */}
          <div className="mt-5 pt-4 border-t border-[#242424] grid grid-cols-3 gap-2 text-center">
            {/* High */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-neutral-400">HIGH</span>
              <input
                type="range"
                min={-12}
                max={12}
                defaultValue={0}
                onChange={(e) =>
                  setDeckEQ('A', Number(e.target.value), deckA?.eq.mid || 0, deckA?.eq.low || 0)
                }
                className="w-full accent-[#FF6B2C] cursor-pointer"
              />
              <span className="text-[10px] font-mono text-neutral-500">
                {deckA?.eq.high ? `${deckA.eq.high.toFixed(0)}dB` : '0dB'}
              </span>
            </div>

            {/* Mid */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-neutral-400">MID</span>
              <input
                type="range"
                min={-12}
                max={12}
                defaultValue={0}
                onChange={(e) =>
                  setDeckEQ('A', deckA?.eq.high || 0, Number(e.target.value), deckA?.eq.low || 0)
                }
                className="w-full accent-[#FF6B2C] cursor-pointer"
              />
              <span className="text-[10px] font-mono text-neutral-500">
                {deckA?.eq.mid ? `${deckA.eq.mid.toFixed(0)}dB` : '0dB'}
              </span>
            </div>

            {/* Low */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-neutral-400">LOW</span>
              <input
                type="range"
                min={-12}
                max={12}
                defaultValue={0}
                onChange={(e) =>
                  setDeckEQ('A', deckA?.eq.high || 0, deckA?.eq.mid || 0, Number(e.target.value))
                }
                className="w-full accent-[#FF6B2C] cursor-pointer"
              />
              <span className="text-[10px] font-mono text-neutral-500">
                {deckA?.eq.low ? `${deckA.eq.low.toFixed(0)}dB` : '0dB'}
              </span>
            </div>
          </div>
        </div>

        {/* ================= CENTRAL MIXER & CONTROLS ================= */}
        <div className="lg:col-span-2 rounded-2xl bg-[#141414] border border-[#242424] p-5 flex flex-col justify-between space-y-6">
          <div className="text-center border-b border-[#222222] pb-3">
            <span className="text-[10px] uppercase font-mono tracking-widest text-[#FF6B2C] font-bold">
              AI MIXER
            </span>
            <div className="text-xs font-bold text-white mt-0.5">EQUAL-POWER</div>
          </div>

          {/* Master Transport Controls */}
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => skipPrevious()}
                title="Previous track"
                className="h-10 w-10 rounded-xl bg-[#1c1c1c] border border-[#2a2a2a] flex items-center justify-center text-neutral-300 hover:text-white hover:bg-[#252525] transition-all"
              >
                <SkipBack className="h-4 w-4" />
              </button>

              <button
                onClick={() => togglePlay()}
                title={isPlaying ? 'Pause' : 'Play'}
                className="h-14 w-14 rounded-2xl bg-[#FF6B2C] flex items-center justify-center text-white shadow-[0_0_25px_-3px_rgba(255,107,44,0.6)] hover:bg-[#ff7d45] active:scale-95 transition-all"
              >
                {isPlaying ? (
                  <Pause className="h-6 w-6 fill-white" />
                ) : (
                  <Play className="h-6 w-6 fill-white ml-0.5" />
                )}
              </button>

              <button
                onClick={() => skipNext()}
                title="Skip next"
                className="h-10 w-10 rounded-xl bg-[#1c1c1c] border border-[#2a2a2a] flex items-center justify-center text-neutral-300 hover:text-white hover:bg-[#252525] transition-all"
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Master Volume */}
          <div className="space-y-1.5 text-center">
            <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400">
              <span className="flex items-center gap-1">
                <Volume2 className="h-3 w-3 text-[#FF6B2C]" /> MASTER
              </span>
              <span className="font-bold text-white">{Math.round(masterVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={masterVolume}
              onChange={(e) => setMasterVolume(Number(e.target.value))}
              className="w-full accent-[#FF6B2C] cursor-pointer"
            />
          </div>

          {/* Crossfader Slider */}
          <div className="space-y-2 pt-2 border-t border-[#222222]">
            <div className="flex items-center justify-between text-[10px] font-mono font-bold">
              <span className={activeDeckId === 'A' ? 'text-[#FF6B2C]' : 'text-neutral-500'}>
                DECK A
              </span>
              <span className="text-neutral-500">CROSSFADER</span>
              <span className={activeDeckId === 'B' ? 'text-[#FF6B2C]' : 'text-neutral-500'}>
                DECK B
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={crossfader}
              onChange={(e) => setCrossfaderPosition(Number(e.target.value))}
              className="w-full accent-[#FF6B2C] cursor-pointer"
            />
          </div>

          {/* Like / Dislike reactions */}
          <div className="flex items-center justify-center gap-2 pt-2 border-t border-[#222222]">
            <button
              onClick={() => setLiked(true)}
              className={`p-2 rounded-lg border transition-all ${
                liked === true
                  ? 'bg-emerald-950/40 border-emerald-500 text-emerald-400'
                  : 'bg-[#1a1a1a] border-[#262626] text-neutral-400 hover:text-white'
              }`}
              title="Vibe Match: Love this transition"
            >
              <ThumbsUp className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setLiked(false)}
              className={`p-2 rounded-lg border transition-all ${
                liked === false
                  ? 'bg-red-950/40 border-red-500 text-red-400'
                  : 'bg-[#1a1a1a] border-[#262626] text-neutral-400 hover:text-white'
              }`}
              title="Skip sooner"
            >
              <ThumbsDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* ================= DECK B ================= */}
        <div
          className={`lg:col-span-5 rounded-2xl bg-[#171717] border p-6 flex flex-col justify-between transition-all relative overflow-hidden ${
            activeDeckId === 'B'
              ? 'border-[#FF6B2C]/60 shadow-[0_0_30px_-5px_rgba(255,107,44,0.2)]'
              : 'border-[#242424] opacity-85'
          }`}
        >
          {/* Deck B Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#242424]">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md bg-[#222222] text-[#FF6B2C] font-mono text-xs font-black">
                DECK B
              </span>
              {activeDeckId === 'B' && (
                <span className="flex items-center gap-1 text-[11px] font-mono text-[#FF6B2C] font-semibold">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C] animate-ping" />
                  LIVE MASTER
                </span>
              )}
              {activeDeckId === 'A' && (
                <span className="text-[11px] font-mono text-neutral-400">
                  NEXT IN QUEUE
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="px-2 py-0.5 rounded bg-black/50 text-[#FF6B2C] font-bold">
                {deckB?.song?.camelotKey || queue[1]?.camelotKey || '9A'}
              </span>
              <span className="px-2 py-0.5 rounded bg-black/50 text-white font-semibold">
                {deckB?.song?.bpm || queue[1]?.bpm || 124} BPM
              </span>
            </div>
          </div>

          {/* Vinyl & Artwork Display */}
          <div className="my-6 flex flex-col sm:flex-row items-center gap-5">
            {/* Spinning Platter */}
            <div className="relative h-32 w-32 shrink-0 rounded-full border-4 border-[#222222] bg-[#111111] p-1.5 shadow-2xl flex items-center justify-center">
              <div
                className={`relative h-full w-full rounded-full overflow-hidden ${
                  isPlaying && activeDeckId === 'B' ? 'animate-spin' : ''
                }`}
                style={{ animationDuration: '2.5s' }}
              >
                <img
                  src={deckB?.song?.artworkUrl || queue[1]?.artworkUrl || queue[0]?.artworkUrl}
                  alt={deckB?.song?.title || 'Next Track'}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 rounded-full border-[10px] border-black/30 pointer-events-none" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-[#090909] border-2 border-[#FF6B2C]" />
              </div>
            </div>

            {/* Track Info & Current Section */}
            <div className="space-y-2 flex-1 text-center sm:text-left">
              <div>
                <h3 className="text-lg font-black text-white truncate">
                  {deckB?.song?.title || queue[1]?.title || 'Next Track Ready'}
                </h3>
                <p className="text-xs text-neutral-400 truncate">
                  {deckB?.song?.artist || queue[1]?.artist || 'Select from catalogue'}
                </p>
              </div>

              {/* Current Active Section Badge */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#222222] border border-[#2e2e2e] text-[11px] font-mono text-[#FF6B2C]">
                <Sparkles className="h-3 w-3" />
                <span>
                  {deckB?.activeSection?.label || 'Hook 1 (Cued)'}
                </span>
              </div>

              {/* Playhead Time */}
              <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-mono text-neutral-400">
                <span className="text-white font-bold">
                  {formatSec(deckB?.currentTime || 0)}
                </span>
                <span>/</span>
                <span>{formatSec(deckB?.duration || 180)}</span>
              </div>
            </div>
          </div>

          {/* Deck B Live Waveform */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500">
              <span>WAVEFORM SPECTRUM</span>
              <span>CH 2 OUTPUT</span>
            </div>
            <WaveformVisualizer deckId="B" height={48} barColor="#FF6B2C" />
          </div>

          {/* Deck B 3-Band EQ Controls */}
          <div className="mt-5 pt-4 border-t border-[#242424] grid grid-cols-3 gap-2 text-center">
            {/* High */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-neutral-400">HIGH</span>
              <input
                type="range"
                min={-12}
                max={12}
                defaultValue={0}
                onChange={(e) =>
                  setDeckEQ('B', Number(e.target.value), deckB?.eq.mid || 0, deckB?.eq.low || 0)
                }
                className="w-full accent-[#FF6B2C] cursor-pointer"
              />
              <span className="text-[10px] font-mono text-neutral-500">
                {deckB?.eq.high ? `${deckB.eq.high.toFixed(0)}dB` : '0dB'}
              </span>
            </div>

            {/* Mid */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-neutral-400">MID</span>
              <input
                type="range"
                min={-12}
                max={12}
                defaultValue={0}
                onChange={(e) =>
                  setDeckEQ('B', deckB?.eq.high || 0, Number(e.target.value), deckB?.eq.low || 0)
                }
                className="w-full accent-[#FF6B2C] cursor-pointer"
              />
              <span className="text-[10px] font-mono text-neutral-500">
                {deckB?.eq.mid ? `${deckB.eq.mid.toFixed(0)}dB` : '0dB'}
              </span>
            </div>

            {/* Low */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-neutral-400">LOW</span>
              <input
                type="range"
                min={-12}
                max={12}
                defaultValue={0}
                onChange={(e) =>
                  setDeckEQ('B', deckB?.eq.high || 0, deckB?.eq.mid || 0, Number(e.target.value))
                }
                className="w-full accent-[#FF6B2C] cursor-pointer"
              />
              <span className="text-[10px] font-mono text-neutral-500">
                {deckB?.eq.low ? `${deckB.eq.low.toFixed(0)}dB` : '0dB'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Phrase Grid & Session Queue Progression */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Live Beat Grid */}
        <div className="md:col-span-1">
          <BeatGridVisualizer
            bpm={activeDeckState?.effectiveBpm || currentSong?.bpm || 126}
            isPlaying={isPlaying}
            phaseAligned={transitionState.phraseAligned}
          />
        </div>

        {/* Live Mix Progression Flow */}
        <div className="md:col-span-2 rounded-2xl bg-[#141414] border border-[#222222] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-mono text-neutral-400 mb-3">
              <span className="text-[#FF6B2C] font-bold">AUTOMATED HYBRID QUEUE SEQUENCE</span>
              <span>100% User Defined Order</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {queue.map((song, idx) => {
                const isCurrent = currentSong?.id === song.id;
                const isNext = nextSong?.id === song.id;
                return (
                  <div
                    key={song.id}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono border transition-all ${
                      isCurrent
                        ? 'bg-[#FF6B2C] text-white border-[#FF6B2C] shadow-[0_0_12px_rgba(255,107,44,0.5)] font-bold'
                        : isNext
                        ? 'bg-[#222222] text-[#FF6B2C] border-[#FF6B2C]/40 font-semibold'
                        : 'bg-[#181818] text-neutral-400 border-[#262626]'
                    }`}
                  >
                    <span>#{idx + 1}</span>
                    <span className="truncate max-w-[110px]">{song.title}</span>
                    <span className="text-[10px] opacity-75">{song.camelotKey}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* DSP Fallback Notice required by section 5 */}
          <div className="mt-4 pt-3 border-t border-[#222222] flex items-center justify-between text-[11px] font-mono text-neutral-500">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              DSP Engine: Web Audio Equal-Power Crossfade & Dynamic Gain (Phase 1 Active)
            </span>
            <Link href="/queue" className="text-[#FF6B2C] hover:underline font-semibold">
              Edit Queue →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

