'use client';

import React from 'react';
import Link from 'next/link';
import { Sliders, Sparkles, Flame, Music, Play, Layers, ShieldCheck, ArrowRight } from 'lucide-react';
import { useDJ } from '@/context/DJContext';
import { MixStructure, MixEnergy, MixingStyle } from '@/lib/types/music';

export default function ConfigurePage() {
  const { config, updateConfig, queue, startDJMix } = useDJ();

  const structures: { id: MixStructure; title: string; desc: string; badge: string }[] = [
    {
      id: 'hook-verse-hook',
      title: 'Hook → Verse → Hook',
      desc: 'The signature PARTYMODE hybrid structure. Plays the main hook, grooves through the verse, and peaks with the second hook before transitioning.',
      badge: 'Recommended',
    },
    {
      id: 'hook-focused',
      title: 'Hook-Focused (Peak Energy)',
      desc: 'Cuts straight to the verified drop and memorable vocal hooks. Rapid 30-40s track turnover for high adrenaline dancefloors.',
      badge: 'Fast Pace',
    },
    {
      id: 'longer-sections',
      title: 'Longer Sections',
      desc: 'Allows tracks to breathe with extended verses and builds. Best for sunset sessions and deeper listening experiences.',
      badge: 'Extended',
    },
  ];

  const energies: { id: MixEnergy; title: string; desc: string; icon: string }[] = [
    {
      id: 'slow-build',
      title: 'Slow Build',
      desc: 'Starts low with mellow grooves and builds intensity towards a peak.',
      icon: '📈',
    },
    {
      id: 'balanced',
      title: 'Balanced',
      desc: 'Even distribution of groove and climax sections throughout the session.',
      icon: '⚖️',
    },
    {
      id: 'high-energy',
      title: 'High Energy',
      desc: 'Consistent driving tempo and punchy hooks across all selected tracks.',
      icon: '⚡',
    },
    {
      id: 'maximum-party',
      title: 'Maximum Party',
      desc: 'Immediate peak dance energy with immediate drops and minimal downtime.',
      icon: '🔥',
    },
  ];

  const mixingStyles: { id: MixingStyle; title: string; desc: string }[] = [
    {
      id: 'advanced-dj',
      title: 'Advanced DJ Mix (Recommended)',
      desc: 'Automates 3-band EQ bass swap, 8-bar phrase downbeat alignment, and equal-power volume ramping.',
    },
    {
      id: 'beat-match',
      title: 'Pure Beat Match',
      desc: 'Matches BPM and phrase phases directly, keeping natural frequency balances.',
    },
    {
      id: 'smooth-crossfade',
      title: 'Smooth Crossfade',
      desc: 'Gentle equal-power blend without aggressive low-end cuts.',
    },
  ];

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-10">
      {/* Header */}
      <div className="border-b border-[#222222] pb-6">
        <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[#FF6B2C] mb-2 uppercase tracking-wider">
          <Sliders className="h-4 w-4" />
          <span>Step 3 • Mix Configuration</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight uppercase">
          DJ Mix Preferences
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Configure how the AI DJ arranges your user-selected songs into an automatic continuous set.
        </p>
      </div>

      {/* 1. Mix Structure */}
      <div className="space-y-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[#FF6B2C]">
            Rule 1
          </span>
          <h2 className="text-lg font-bold text-white">Song Structure & Hook Selection</h2>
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
                    ? 'bg-[#1b1511] border-[#FF6B2C] shadow-[0_0_20px_-3px_rgba(255,107,44,0.3)]'
                    : 'bg-[#171717] border-[#262626] hover:border-[#383838]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                        isSelected ? 'bg-[#FF6B2C] text-white' : 'bg-[#222222] text-neutral-400'
                      }`}
                    >
                      {s.badge}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white">{s.title}</h3>
                  <p className="text-xs text-neutral-400 mt-2 leading-relaxed">{s.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Energy Level */}
      <div className="space-y-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[#FF6B2C]">
            Rule 2
          </span>
          <h2 className="text-lg font-bold text-white">Session Energy Curve</h2>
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
                    ? 'bg-[#1b1511] border-[#FF6B2C] shadow-[0_0_15px_-3px_rgba(255,107,44,0.3)]'
                    : 'bg-[#171717] border-[#262626] hover:border-[#383838]'
                }`}
              >
                <div className="text-2xl mb-2">{e.icon}</div>
                <h3 className="text-sm font-bold text-white">{e.title}</h3>
                <p className="text-xs text-neutral-400 mt-1 leading-relaxed">{e.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Transition Style & Duration */}
      <div className="space-y-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[#FF6B2C]">
            Rule 3
          </span>
          <h2 className="text-lg font-bold text-white">Mixing Style & Transition Duration</h2>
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
                    ? 'bg-[#1b1511] border-[#FF6B2C] shadow-[0_0_15px_-3px_rgba(255,107,44,0.3)]'
                    : 'bg-[#171717] border-[#262626] hover:border-[#383838]'
                }`}
              >
                <h3 className="text-sm font-bold text-white">{m.title}</h3>
                <p className="text-xs text-neutral-400 mt-2 leading-relaxed">{m.desc}</p>
              </button>
            );
          })}
        </div>

        {/* Transition Bars */}
        <div className="rounded-xl bg-[#171717] border border-[#262626] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4">
          <div>
            <h4 className="text-sm font-bold text-white">Transition Duration</h4>
            <p className="text-xs text-neutral-400 mt-0.5">
              Number of bars allocated for the beat-matching and crossfade blend.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {[4, 8, 16].map((bars) => (
              <button
                key={bars}
                onClick={() => updateConfig({ transitionBars: bars })}
                className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all ${
                  config.transitionBars === bars
                    ? 'bg-[#FF6B2C] text-white shadow-[0_0_12px_rgba(255,107,44,0.4)]'
                    : 'bg-[#222222] text-neutral-400 hover:text-white'
                }`}
              >
                {bars} BARS (~{Math.round(bars * 2)}s)
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Start Button */}
      <div className="pt-6 border-t border-[#222222] flex items-center justify-between">
        <Link
          href="/queue"
          className="text-xs font-semibold text-neutral-400 hover:text-white"
        >
          ← Back to Track Queue ({queue.length} tracks)
        </Link>

        <Link
          href="/player"
          onClick={() => startDJMix()}
          className="flex items-center gap-3 px-8 py-3.5 rounded-xl bg-[#FF6B2C] text-white font-bold text-sm shadow-[0_0_25px_-4px_rgba(255,107,44,0.5)] hover:bg-[#ff7d45] transition-all"
        >
          <span>Start Continuous DJ Mix</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

