'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sliders,
  Sparkles,
  Flame,
  Music,
  Play,
  Layers,
  ShieldCheck,
  ArrowRight,
  Zap,
  Activity,
  Gauge,
  SlidersHorizontal,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { useDJ } from '@/context/DJContext';
import { MixStructure, MixEnergy, MixingStyle } from '@/lib/types/music';

export default function ConfigurePage() {
  const { config, updateConfig, queue, startDJMix } = useDJ();

  const structures: { id: MixStructure; title: string; subtitle: string; desc: string; badge: string }[] = [
    {
      id: 'hook-verse-hook',
      title: 'Hook → Verse → Hook',
      subtitle: 'SIGNATURE HYBRID ENGINE',
      desc: 'Starts at the high-impact hook, develops through the verse groove, and climaxes with the second hook before initiating the 8-bar beat-matched transition.',
      badge: 'RECOMMENDED',
    },
    {
      id: 'hook-focused',
      title: 'Hook-Focused (Peak Energy)',
      subtitle: 'FAST TURNOVER DANCEFLOOR',
      desc: 'Cuts straight to verified drops and memorable chorus hooks with rapid 30-40s track turnover. Maximizes adrenaline and crowd engagement.',
      badge: 'HIGH ADRENALINE',
    },
    {
      id: 'longer-sections',
      title: 'Extended Sections',
      subtitle: 'PROGRESSIVE CLUB VIBE',
      desc: 'Allows tracks to breathe with extended builds, verses and bridge passages. Ideal for lounge, warmup, or deeper melodic sessions.',
      badge: 'EXTENDED',
    },
  ];

  const energies: { id: MixEnergy; title: string; code: string; desc: string }[] = [
    {
      id: 'slow-build',
      title: 'Progressive Build',
      code: 'CRV-01',
      desc: 'Begins with low-tempo mellow grooves and systematically builds intensity toward a late peak.',
    },
    {
      id: 'balanced',
      title: 'Balanced Wave',
      code: 'CRV-02',
      desc: 'Dynamic harmonic ebb and flow between punchy peak hooks and grooving rhythm sections.',
    },
    {
      id: 'high-energy',
      title: 'High Driving Energy',
      code: 'CRV-03',
      desc: 'Sustained driving percussion and punchy hooks across all user-selected tracks.',
    },
    {
      id: 'maximum-party',
      title: 'Peak Party Intensity',
      code: 'CRV-04',
      desc: 'Instant drops, heavy low-end bassline alignment, and minimal melodic downtime.',
    },
  ];

  const mixingStyles: { id: MixingStyle; title: string; tech: string; desc: string }[] = [
    {
      id: 'advanced-dj',
      title: 'Advanced DJ (3-Band EQ Bass Swap)',
      tech: 'EQ ISOLATION + 8-BAR PHASE LOCK',
      desc: 'Professional club transition: isolates low frequencies, executes reciprocal bass swap at the downbeat, and applies equal-power crossfading.',
    },
    {
      id: 'beat-match',
      title: 'Pure Beat Match & Phase Align',
      tech: 'TIME STRETCH + DOWNBEAT SYNC',
      desc: 'Synchronizes BPM and phase grids with pitch-preserving time stretching, preserving natural instrumental frequencies.',
    },
    {
      id: 'smooth-crossfade',
      title: 'Linear Ambient Crossfade',
      tech: 'EQUAL POWER BLEND',
      desc: 'Gradual volume contour blend without aggressive frequency isolation. Best for acoustic or downtempo transitions.',
    },
  ];

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-10">
      {/* Editorial Header */}
      <div className="border-b border-[#1c1c1c] pb-8">
        <div className="flex items-center gap-2 text-xs font-mono tracking-wider text-[#999999] mb-2 uppercase">
          <span className="h-2 w-2 rounded-full bg-[#FF6B2C]" />
          <span className="text-[#FF6B2C] font-bold">ENGINE CONFIG // V2.0</span>
          <span className="text-neutral-600">•</span>
          <span>TRANSITION & ENERGY MATRIX</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-white font-display uppercase tracking-tight">
          Mix Preferences
        </h1>
        <p className="mt-2 text-sm text-[#999999] max-w-xl leading-relaxed">
          Fine-tune the mathematical parameters of the dual-deck transition engine. PARTYMODE uses these rules exclusively on the tracks you selected.
        </p>
      </div>

      {/* 1. Mix Structure */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-[#181818] border border-[#262626] text-[10px] font-mono text-[#FF6B2C] font-bold">
              01
            </span>
            <h2 className="text-base font-bold font-display text-white uppercase tracking-wide">
              Song Structure & Hook Selection
            </h2>
          </div>
          <span className="text-[10px] font-mono text-neutral-500 uppercase">Core Architecture</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {structures.map((s) => {
            const isSelected = config.structure === s.id;
            return (
              <button
                key={s.id}
                onClick={() => updateConfig({ structure: s.id })}
                className={`text-left p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#181310] border-[#FF6B2C] shadow-[0_0_20px_-3px_rgba(255,107,44,0.3)]'
                    : 'bg-[#111111] border-[#1c1c1c] hover:border-[#2e2e2e]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${
                        isSelected ? 'bg-[#FF6B2C] text-white' : 'bg-[#1c1c1c] text-neutral-400 border border-[#282828]'
                      }`}
                    >
                      {s.badge}
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-[#FF6B2C] uppercase tracking-wider mb-1 font-bold">
                    {s.subtitle}
                  </div>
                  <h3 className="text-sm font-bold text-white">{s.title}</h3>
                  <p className="text-xs text-[#999999] mt-2 leading-relaxed">{s.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Energy Level Curve */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-[#181818] border border-[#262626] text-[10px] font-mono text-[#FF6B2C] font-bold">
              02
            </span>
            <h2 className="text-base font-bold font-display text-white uppercase tracking-wide">
              Session Energy Curve
            </h2>
          </div>
          <span className="text-[10px] font-mono text-neutral-500 uppercase">Dynamic Progression</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {energies.map((e) => {
            const isSelected = config.energy === e.id;
            return (
              <button
                key={e.id}
                onClick={() => updateConfig({ energy: e.id })}
                className={`text-left p-4 rounded-xl border transition-all ${
                  isSelected
                    ? 'bg-[#181310] border-[#FF6B2C] shadow-[0_0_15px_-3px_rgba(255,107,44,0.3)]'
                    : 'bg-[#111111] border-[#1c1c1c] hover:border-[#2e2e2e]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] font-mono text-[#FF6B2C] font-bold">{e.code}</span>
                  <div className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-[#FF6B2C]' : 'bg-neutral-600'}`} />
                </div>
                <h3 className="text-xs font-bold font-mono text-white uppercase">{e.title}</h3>
                <p className="text-[11px] text-[#999999] mt-1.5 leading-relaxed">{e.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Transition Style & Duration */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-[#181818] border border-[#262626] text-[10px] font-mono text-[#FF6B2C] font-bold">
              03
            </span>
            <h2 className="text-base font-bold font-display text-white uppercase tracking-wide">
              Mixing Style & Transition Duration
            </h2>
          </div>
          <span className="text-[10px] font-mono text-neutral-500 uppercase">DSP Crossfade Filter</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {mixingStyles.map((m) => {
            const isSelected = config.mixingStyle === m.id;
            return (
              <button
                key={m.id}
                onClick={() => updateConfig({ mixingStyle: m.id })}
                className={`text-left p-5 rounded-2xl border transition-all ${
                  isSelected
                    ? 'bg-[#181310] border-[#FF6B2C] shadow-[0_0_15px_-3px_rgba(255,107,44,0.3)]'
                    : 'bg-[#111111] border-[#1c1c1c] hover:border-[#2e2e2e]'
                }`}
              >
                <div className="text-[9px] font-mono text-[#FF6B2C] uppercase tracking-wider mb-1 font-bold">
                  {m.tech}
                </div>
                <h3 className="text-sm font-bold text-white">{m.title}</h3>
                <p className="text-xs text-[#999999] mt-2 leading-relaxed">{m.desc}</p>
              </button>
            );
          })}
        </div>

        {/* Transition Bars Length Selector */}
        <div className="rounded-2xl bg-[#111111] border border-[#1c1c1c] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4">
          <div>
            <h4 className="text-xs font-bold font-mono text-white uppercase tracking-wider">
              TRANSITION WINDOW DURATION
            </h4>
            <p className="text-xs text-[#999999] mt-0.5">
              Number of bars dedicated to reciprocal EQ low-end blend and beat synchronization.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {[4, 8, 16].map((bars) => (
              <button
                key={bars}
                onClick={() => updateConfig({ transitionBars: bars })}
                className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
                  config.transitionBars === bars
                    ? 'bg-[#FF6B2C] text-white shadow-[0_0_12px_rgba(255,107,44,0.4)]'
                    : 'bg-[#181818] text-neutral-400 hover:text-white border border-[#242424]'
                }`}
              >
                {bars} BARS (~{Math.round(bars * 2)}s)
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Start Button & Back Nav */}
      <div className="pt-6 border-t border-[#1c1c1c] flex flex-col sm:flex-row items-center justify-between gap-4">
        <Link
          href="/queue"
          className="text-xs font-mono text-neutral-400 hover:text-white"
        >
          ← BACK TO MASTER CUE SHEET ({queue.length} TRACKS)
        </Link>

        <Link
          href="/player"
          onClick={() => startDJMix()}
          className="flex items-center gap-3 px-8 py-3.5 rounded-xl bg-[#FF6B2C] text-white font-bold font-display tracking-wider text-sm shadow-[0_0_25px_-4px_rgba(255,107,44,0.5)] hover:bg-[#ff7d45] transition-all"
        >
          <span>APPLY & START CONTINUOUS MIX</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}