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
  HelpCircle,
  Activity,
  SlidersHorizontal,
  Maximize2,
  Minimize2,
  Lock,
} from 'lucide-react';
import { useDJ } from '@/context/DJContext';
import { WaveformVisualizer } from '@/components/WaveformVisualizer';
import { BeatGridVisualizer } from '@/components/BeatGridVisualizer';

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
  const [consoleMode, setConsoleMode] = useState<'pro' | 'broadcast'>('pro');

  // Initialize mix if queue has items and no plan exists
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

  // Helper for Camelot color coding
  const getCamelotColor = (key?: string) => {
    if (!key) return 'text-[#FF6B2C] border-[#FF6B2C]/40 bg-[#FF6B2C]/10';
    if (key.includes('8') || key.includes('9')) return 'text-[#FF6B2C] border-[#FF6B2C]/40 bg-[#FF6B2C]/10';
    if (key.includes('10') || key.includes('11')) return 'text-amber-400 border-amber-500/40 bg-amber-500/10';
    if (key.includes('12') || key.includes('1')) return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10';
    if (key.includes('2') || key.includes('3')) return 'text-sky-400 border-sky-500/40 bg-sky-500/10';
    return 'text-purple-400 border-purple-500/40 bg-purple-500/10';
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      {/* Top Bar: Broadcast Status & Mode Switch */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#111111] border border-[#1c1c1c] rounded-2xl p-4 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-[#181818] border border-[#242424]">
            <Disc3
              className={`h-6 w-6 text-[#FF6B2C] ${isPlaying ? 'animate-spin' : ''}`}
              style={{ animationDuration: '2.5s' }}
            />
            {isPlaying && (
              <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-[#FF6B2C] ring-4 ring-[#111111] animate-ping" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-black font-display text-white uppercase tracking-wider">
                PARTYMODE // ON AIR
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[#FF6B2C]/10 text-[#FF6B2C] text-[10px] font-mono font-bold border border-[#FF6B2C]/30">
                AUTOMATIC HYBRID MIX
              </span>
            </div>
            <p className="text-xs text-[#999999] font-mono mt-0.5">
              Sequence: {queue.length} User Selected Tracks • Structure: {config.structure.toUpperCase()}
            </p>
          </div>
        </div>

        {/* Transition Status & Console View Switcher */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Transition Status Pill */}
          <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-[#0c0c0c] border border-[#242424]">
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
              <span className="text-neutral-500 text-[9px] block leading-none font-bold">ENGINE STATE</span>
              <span className="text-white font-bold tracking-tight text-[11px] uppercase">
                {transitionState.status}
              </span>
            </div>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center bg-[#0c0c0c] p-1 rounded-xl border border-[#242424]">
            <button
              onClick={() => setConsoleMode('pro')}
              className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${
                consoleMode === 'pro'
                  ? 'bg-[#1e1e1e] text-white font-bold border border-[#333333]'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              PRO CONSOLE
            </button>
            <button
              onClick={() => setConsoleMode('broadcast')}
              className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${
                consoleMode === 'broadcast'
                  ? 'bg-[#1e1e1e] text-white font-bold border border-[#333333]'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              BROADCAST
            </button>
          </div>

          {/* Quick Manual Transition Trigger */}
          <button
            onClick={() => triggerTransition()}
            disabled={!isPlaying}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#181818] border border-[#282828] hover:border-[#FF6B2C] text-xs font-mono font-bold text-[#FF6B2C] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            title="Force immediate beat-matched transition"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">TRANSITION NOW</span>
          </button>
        </div>
      </div>

      {/* Main Two-Deck Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* ================= DECK A ================= */}
        <div
          className={`lg:col-span-5 rounded-2xl bg-[#111111] border p-6 flex flex-col justify-between transition-all relative overflow-hidden shadow-xl ${
            activeDeckId === 'A'
              ? 'border-[#FF6B2C]/70 shadow-[0_0_35px_-5px_rgba(255,107,44,0.25)]'
              : 'border-[#1c1c1c] opacity-80'
          }`}
        >
          {/* Deck A Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#1c1c1c]">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md bg-[#181818] border border-[#282828] text-[#FF6B2C] font-mono text-xs font-black">
                DECK A
              </span>
              {activeDeckId === 'A' ? (
                <span className="flex items-center gap-1 text-[11px] font-mono text-[#FF6B2C] font-bold">
                  <span className="h-2 w-2 rounded-full bg-[#FF6B2C] animate-ping" />
                  LIVE ON AIR
                </span>
              ) : (
                <span className="text-[11px] font-mono text-neutral-400">STANDBY / NEXT TRACK</span>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs font-mono">
              <span
                className={`px-2 py-0.5 rounded font-bold border ${getCamelotColor(
                  deckA?.song?.camelotKey
                )}`}
              >
                {deckA?.song?.camelotKey || '8A'}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#181818] border border-[#242424] text-white font-semibold">
                {deckA?.song?.bpm || 126} BPM
              </span>
            </div>
          </div>

          {/* Vinyl Platter & VU Meter & Track Info */}
          <div className="my-6 flex items-center gap-6">
            {/* Spinning Hardware Platter */}
            <div className="relative h-36 w-36 shrink-0 rounded-full border-4 border-[#1e1e1e] bg-[#090909] p-2 shadow-2xl flex items-center justify-center">
              <div
                className={`relative h-full w-full rounded-full overflow-hidden vinyl-grooves shadow-inner ${
                  isPlaying && activeDeckId === 'A' ? 'animate-spin' : ''
                }`}
                style={{ animationDuration: '2.5s' }}
              >
                <img
                  src={deckA?.song?.artworkUrl || queue[0]?.artworkUrl}
                  alt={deckA?.song?.title || 'Track'}
                  className="h-full w-full object-cover rounded-full"
                />
                <div className="absolute inset-0 rounded-full border-[12px] border-black/40 pointer-events-none" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-[#090909] border-2 border-[#FF6B2C] shadow-md" />
              </div>

              {/* Platter Strobe Light Accent */}
              {isPlaying && activeDeckId === 'A' && (
                <div className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#FF6B2C] animate-ping" />
              )}
            </div>

            {/* LED VU Meter Bar (Simulated Pioneer hardware meter) */}
            <div className="flex flex-col gap-1 h-32 justify-between py-1 bg-[#0a0a0a] px-1.5 rounded border border-[#1e1e1e]">
              {[...Array(12)].map((_, i) => {
                const isLit = isPlaying && activeDeckId === 'A' && i < 9;
                const isRed = i >= 10;
                const isAmber = i >= 7 && i < 10;
                return (
                  <div
                    key={i}
                    className={`w-2.5 h-1.5 rounded-xs transition-opacity ${
                      isLit
                        ? isRed
                          ? 'bg-red-500 shadow-[0_0_4px_red]'
                          : isAmber
                          ? 'bg-amber-400 shadow-[0_0_4px_amber]'
                          : 'bg-emerald-400 shadow-[0_0_4px_emerald]'
                        : 'bg-[#181818]'
                    }`}
                  />
                );
              })}
            </div>

            {/* Track Info & Current Section */}
            <div className="space-y-2 flex-1 min-w-0">
              <div>
                <h3 className="text-lg font-black font-display text-white truncate">
                  {deckA?.song?.title || queue[0]?.title || 'No Track'}
                </h3>
                <p className="text-xs text-[#999999] truncate">
                  {deckA?.song?.artist || queue[0]?.artist || 'Select from catalogue'}
                </p>
              </div>

              {/* Current Active Section Badge */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#181818] border border-[#282828] text-[11px] font-mono text-[#FF6B2C]">
                <Sparkles className="h-3 w-3" />
                <span>{deckA?.activeSection?.label || 'Hook 1 (Main Drop)'}</span>
              </div>

              {/* Playhead Time */}
              <div className="flex items-center gap-2 text-xs font-mono text-neutral-400">
                <span className="text-white font-bold">{formatSec(deckA?.currentTime || 0)}</span>
                <span>/</span>
                <span>{formatSec(deckA?.duration || 180)}</span>
              </div>
            </div>
          </div>

          {/* Deck A Waveform */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 uppercase">
              <span>FREQUENCY SPECTRUM</span>
              <span>CH 1 MASTER</span>
            </div>
            <WaveformVisualizer deckId="A" height={48} barColor="#FF6B2C" />
          </div>

          {/* Pro Mode: 3-Band Rotary EQ Strip */}
          {consoleMode === 'pro' && (
            <div className="mt-5 pt-4 border-t border-[#1c1c1c] grid grid-cols-3 gap-3 text-center">
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-neutral-400 uppercase">HI (10kHz)</span>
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
              </div>

              <div className="space-y-1">
                <span className="text-[9px] font-mono text-neutral-400 uppercase">MID (1kHz)</span>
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
              </div>

              <div className="space-y-1">
                <span className="text-[9px] font-mono text-neutral-400 uppercase">LOW (100Hz)</span>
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
              </div>
            </div>
          )}
        </div>

        {/* ================= CENTRAL MIXER & EQUAL-POWER CROSSFADER ================= */}
        <div className="lg:col-span-2 rounded-2xl bg-[#0e0e0e] border border-[#1c1c1c] p-5 flex flex-col justify-between space-y-6 shadow-2xl">
          <div className="text-center border-b border-[#1c1c1c] pb-3">
            <span className="text-[10px] uppercase font-mono tracking-widest text-[#FF6B2C] font-bold">
              AI DSP MIXER
            </span>
            <div className="text-xs font-bold font-mono text-white mt-0.5">EQUAL-POWER</div>
          </div>

          {/* Master Transport Controls */}
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => skipPrevious()}
                title="Previous track"
                className="h-10 w-10 rounded-xl bg-[#181818] border border-[#242424] flex items-center justify-center text-neutral-300 hover:text-white hover:border-[#FF6B2C]/50 transition-all"
              >
                <SkipBack className="h-4 w-4" />
              </button>

              <button
                onClick={() => togglePlay()}
                title={isPlaying ? 'Pause' : 'Play'}
                className="h-14 w-14 rounded-2xl bg-[#FF6B2C] flex items-center justify-center text-white shadow-[0_0_30px_-3px_rgba(255,107,44,0.6)] hover:bg-[#ff7d45] active:scale-95 transition-all"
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
                className="h-10 w-10 rounded-xl bg-[#181818] border border-[#242424] flex items-center justify-center text-neutral-300 hover:text-white hover:border-[#FF6B2C]/50 transition-all"
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Master Volume Slider */}
          <div className="space-y-1.5 text-center">
            <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 uppercase">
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

          {/* Crossfader */}
          <div className="space-y-2 pt-2 border-t border-[#1c1c1c]">
            <div className="flex items-center justify-between text-[10px] font-mono font-bold">
              <span className={activeDeckId === 'A' ? 'text-[#FF6B2C]' : 'text-neutral-500'}>
                CH 1
              </span>
              <span className="text-neutral-500 text-[9px]">CROSSFADER</span>
              <span className={activeDeckId === 'B' ? 'text-[#FF6B2C]' : 'text-neutral-500'}>
                CH 2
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

          {/* Crowd / Vibe Reactions */}
          <div className="flex items-center justify-center gap-2 pt-2 border-t border-[#1c1c1c]">
            <button
              onClick={() => setLiked(true)}
              className={`p-2 rounded-xl border transition-all ${
                liked === true
                  ? 'bg-emerald-950/40 border-emerald-500 text-emerald-400'
                  : 'bg-[#181818] border-[#242424] text-neutral-400 hover:text-white'
              }`}
              title="Vibe Match: Great transition"
            >
              <ThumbsUp className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setLiked(false)}
              className={`p-2 rounded-xl border transition-all ${
                liked === false
                  ? 'bg-red-950/40 border-red-500 text-red-400'
                  : 'bg-[#181818] border-[#242424] text-neutral-400 hover:text-white'
              }`}
              title="Skip sooner"
            >
              <ThumbsDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* ================= DECK B ================= */}
        <div
          className={`lg:col-span-5 rounded-2xl bg-[#111111] border p-6 flex flex-col justify-between transition-all relative overflow-hidden shadow-xl ${
            activeDeckId === 'B'
              ? 'border-[#FF6B2C]/70 shadow-[0_0_35px_-5px_rgba(255,107,44,0.25)]'
              : 'border-[#1c1c1c] opacity-80'
          }`}
        >
          {/* Deck B Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#1c1c1c]">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md bg-[#181818] border border-[#282828] text-[#FF6B2C] font-mono text-xs font-black">
                DECK B
              </span>
              {activeDeckId === 'B' ? (
                <span className="flex items-center gap-1 text-[11px] font-mono text-[#FF6B2C] font-bold">
                  <span className="h-2 w-2 rounded-full bg-[#FF6B2C] animate-ping" />
                  LIVE ON AIR
                </span>
              ) : (
                <span className="text-[11px] font-mono text-neutral-400">CUED & READY</span>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs font-mono">
              <span
                className={`px-2 py-0.5 rounded font-bold border ${getCamelotColor(
                  deckB?.song?.camelotKey || queue[1]?.camelotKey
                )}`}
              >
                {deckB?.song?.camelotKey || queue[1]?.camelotKey || '9A'}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#181818] border border-[#242424] text-white font-semibold">
                {deckB?.song?.bpm || queue[1]?.bpm || 124} BPM
              </span>
            </div>
          </div>

          {/* Vinyl Platter & VU Meter & Track Info */}
          <div className="my-6 flex items-center gap-6">
            {/* Spinning Hardware Platter */}
            <div className="relative h-36 w-36 shrink-0 rounded-full border-4 border-[#1e1e1e] bg-[#090909] p-2 shadow-2xl flex items-center justify-center">
              <div
                className={`relative h-full w-full rounded-full overflow-hidden vinyl-grooves shadow-inner ${
                  isPlaying && activeDeckId === 'B' ? 'animate-spin' : ''
                }`}
                style={{ animationDuration: '2.5s' }}
              >
                <img
                  src={deckB?.song?.artworkUrl || queue[1]?.artworkUrl || queue[0]?.artworkUrl}
                  alt={deckB?.song?.title || 'Next Track'}
                  className="h-full w-full object-cover rounded-full"
                />
                <div className="absolute inset-0 rounded-full border-[12px] border-black/40 pointer-events-none" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-[#090909] border-2 border-[#FF6B2C] shadow-md" />
              </div>

              {/* Platter Strobe Light Accent */}
              {isPlaying && activeDeckId === 'B' && (
                <div className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#FF6B2C] animate-ping" />
              )}
            </div>

            {/* LED VU Meter Bar */}
            <div className="flex flex-col gap-1 h-32 justify-between py-1 bg-[#0a0a0a] px-1.5 rounded border border-[#1e1e1e]">
              {[...Array(12)].map((_, i) => {
                const isLit = isPlaying && activeDeckId === 'B' && i < 9;
                const isRed = i >= 10;
                const isAmber = i >= 7 && i < 10;
                return (
                  <div
                    key={i}
                    className={`w-2.5 h-1.5 rounded-xs transition-opacity ${
                      isLit
                        ? isRed
                          ? 'bg-red-500 shadow-[0_0_4px_red]'
                          : isAmber
                          ? 'bg-amber-400 shadow-[0_0_4px_amber]'
                          : 'bg-emerald-400 shadow-[0_0_4px_emerald]'
                        : 'bg-[#181818]'
                    }`}
                  />
                );
              })}
            </div>

            {/* Track Info & Current Section */}
            <div className="space-y-2 flex-1 min-w-0">
              <div>
                <h3 className="text-lg font-black font-display text-white truncate">
                  {deckB?.song?.title || queue[1]?.title || 'Next Track Ready'}
                </h3>
                <p className="text-xs text-[#999999] truncate">
                  {deckB?.song?.artist || queue[1]?.artist || 'Select from catalogue'}
                </p>
              </div>

              {/* Current Active Section Badge */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#181818] border border-[#282828] text-[11px] font-mono text-[#FF6B2C]">
                <Sparkles className="h-3 w-3" />
                <span>{deckB?.activeSection?.label || 'Hook 1 (Cued Drop)'}</span>
              </div>

              {/* Playhead Time */}
              <div className="flex items-center gap-2 text-xs font-mono text-neutral-400">
                <span className="text-white font-bold">{formatSec(deckB?.currentTime || 0)}</span>
                <span>/</span>
                <span>{formatSec(deckB?.duration || 180)}</span>
              </div>
            </div>
          </div>

          {/* Deck B Waveform */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 uppercase">
              <span>FREQUENCY SPECTRUM</span>
              <span>CH 2 MASTER</span>
            </div>
            <WaveformVisualizer deckId="B" height={48} barColor="#FF6B2C" />
          </div>

          {/* Pro Mode: 3-Band Rotary EQ Strip */}
          {consoleMode === 'pro' && (
            <div className="mt-5 pt-4 border-t border-[#1c1c1c] grid grid-cols-3 gap-3 text-center">
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-neutral-400 uppercase">HI (10kHz)</span>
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
              </div>

              <div className="space-y-1">
                <span className="text-[9px] font-mono text-neutral-400 uppercase">MID (1kHz)</span>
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
              </div>

              <div className="space-y-1">
                <span className="text-[9px] font-mono text-neutral-400 uppercase">LOW (100Hz)</span>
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
              </div>
            </div>
          )}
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
        <div className="md:col-span-2 rounded-2xl bg-[#111111] border border-[#1c1c1c] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-mono text-neutral-400 mb-3">
              <span className="text-[#FF6B2C] font-bold">AUTOMATED HYBRID QUEUE SEQUENCE</span>
              <span>100% USER SELECTED RUN ORDER</span>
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
                        ? 'bg-[#FF6B2C] text-white border-[#FF6B2C] shadow-[0_0_15px_rgba(255,107,44,0.5)] font-bold'
                        : isNext
                        ? 'bg-[#181818] text-[#FF6B2C] border-[#FF6B2C]/40 font-semibold'
                        : 'bg-[#141414] text-neutral-400 border-[#222222]'
                    }`}
                  >
                    <span>#{idx + 1}</span>
                    <span className="truncate max-w-[120px]">{song.title}</span>
                    <span className="text-[10px] opacity-75">{song.camelotKey}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#1c1c1c] flex items-center justify-between text-[11px] font-mono text-neutral-500">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Two-Deck Engine Active • Continuous Hook-to-Hook Blend
            </span>
            <Link href="/queue" className="text-[#FF6B2C] hover:underline font-semibold">
              EDIT QUEUE →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}