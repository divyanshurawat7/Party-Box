'use client';

import React from 'react';
import Link from 'next/link';
import {
  Play,
  Disc3,
  ArrowRight,
  Sliders,
  Sparkles,
  ArrowUpRight,
  Volume2,
  Clock,
  Radio,
  Music2,
  Check,
} from 'lucide-react';
import { useDJ } from '@/context/DJContext';
import { WaveformVisualizer } from '@/components/WaveformVisualizer';
import { DEMO_SONGS } from '@/lib/music/DemoMusicProvider';

export default function LandingPage() {
  const { queue, startDJMix, isPlaying, togglePlay } = useDJ();

  const curatedSessions = [
    {
      title: 'Afterhours Warehouse',
      sub: 'Tech House & Melodic Peak',
      tempo: '126 BPM • 8A Key',
      runtime: '5 Tracks • 6m 40s',
      cover: DEMO_SONGS[0].artworkUrl,
      accent: '#FF6B2C',
      tracklist: ['Neon Nights Anthem', 'Midnight Riviera', 'Hyperdrive Festival'],
    },
    {
      title: 'Amapiano Sunrise',
      sub: 'Lagos & Johannesburg Rhythms',
      tempo: '112 BPM • 9B Key',
      runtime: '4 Tracks • 5m 15s',
      cover: DEMO_SONGS[2].artworkUrl,
      accent: '#FFA26B',
      tracklist: ['Lagos Fire', 'Fuego Caliente', 'Sunset Chords'],
    },
    {
      title: 'Synthwave Velocity',
      sub: 'Dark Electro & Neon Drives',
      tempo: '128 BPM • 7A Key',
      runtime: '4 Tracks • 5m 50s',
      cover: DEMO_SONGS[3].artworkUrl,
      accent: '#FF5500',
      tracklist: ['Cyberpunk Tokyo 3AM', 'Block Party Bounce', 'Hyperdrive'],
    },
  ];

  return (
    <div className="relative min-h-screen">
      {/* 1. HERO SECTION: Side B & Noctra Inspired Editorial Composition */}
      <section className="relative pt-12 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-b border-[#1c1c1c]">
        {/* Editorial Broadcast Top-Bar Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 mb-12 border-b border-[#171717] text-xs font-mono text-[#666666]">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-white font-bold">
              <span className="h-2 w-2 rounded-full bg-[#FF6B2C] animate-ping" />
              PARTYMODE ENGINE V2.4
            </span>
            <span>/</span>
            <span>DUAL-DECK WEB AUDIO WORKLET</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline">ZERO RANDOM SELECTION • 100% USER CURATED</span>
            <span className="text-[#FF6B2C] font-semibold">44.1kHz • 24-BIT MASTER</span>
          </div>
        </div>

        {/* Asymmetrical Hero Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Bold Typography & Manifesto */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#141414] border border-[#222222] text-[11px] font-mono text-[#999999]">
              <Sparkles className="h-3 w-3 text-[#FF6B2C]" />
              <span>THE INTELLIGENT AUTOMATIC DJ PLATFORM</span>
            </div>

            {/* Exact Required Headline */}
            <h1 className="text-5xl sm:text-7xl lg:text-[5.4rem] font-black tracking-tight text-white uppercase leading-[0.94] font-display">
              YOU PICK <br />
              <span className="text-[#999999]">THE TRACKS.</span> <br />
              <span className="text-white">WE MAKE </span>
              <span className="text-[#FF6B2C]">THE MIX.</span>
            </h1>

            {/* Exact Required Subheading */}
            <p className="text-lg sm:text-xl text-[#999999] font-normal max-w-xl leading-relaxed pt-2">
              Your songs. Your order. One seamless DJ experience.
            </p>

            <p className="text-xs text-[#666666] max-w-lg leading-relaxed">
              Standard streaming shuffles leave dead air, awkward fading, and random algorithm picks you didn&apos;t ask for. PARTYMODE guarantees total track control while executing club-grade tempo matching, EQ bass swaps, and rapid hook-to-hook drops.
            </p>

            {/* CTA Group */}
            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link
                href="/player"
                onClick={() => {
                  if (!isPlaying) startDJMix();
                }}
                className="flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-[#FF6B2C] hover:bg-[#ff7d45] text-white font-bold text-sm shadow-[0_0_25px_-4px_rgba(255,107,44,0.5)] transition-all active:scale-95 group"
              >
                <Play className="h-4 w-4 fill-white" />
                <span>START MIXING NOW</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/discover"
                className="flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-[#141414] hover:bg-[#1c1c1c] border border-[#242424] text-white text-xs font-bold transition-all"
              >
                <Music2 className="h-4 w-4 text-[#FF6B2C]" />
                <span>EXPLORE MUSIC LIBRARY</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Authentic Noctra/Side B Inspired Interactive Studio Platter & Waveform */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="rounded-2xl bg-[#111111] border border-[#1c1c1c] p-6 relative overflow-hidden shadow-2xl">
              {/* Studio Corner Mark */}
              <div className="flex items-center justify-between text-[10px] font-mono text-[#666666] pb-4 border-b border-[#1c1c1c]">
                <span>DECK MONITOR • DUAL 3-BAND</span>
                <span className="text-[#FF6B2C]">LIVE BUS</span>
              </div>

              {/* Center Vinyl Platter Artwork with Real Grooves */}
              <div className="my-6 flex items-center justify-center">
                <div className="relative h-52 w-52 rounded-full vinyl-grooves border-4 border-[#222222] p-2 flex items-center justify-center shadow-2xl">
                  {/* Rotating record core */}
                  <div
                    className={`relative h-28 w-28 rounded-full overflow-hidden border-2 border-[#FF6B2C] shadow-lg ${
                      isPlaying ? 'animate-spin' : ''
                    }`}
                    style={{ animationDuration: '3s' }}
                  >
                    <img
                      src={DEMO_SONGS[0].artworkUrl}
                      alt="Neon Nights"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/25" />
                    {/* Center spindle spindle hole */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-[#090909] border border-white" />
                  </div>
                </div>
              </div>

              {/* Now Playing Live Readout */}
              <div className="space-y-1 text-center">
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#171717] border border-[#242424] text-[10px] font-mono text-[#FF6B2C]">
                  <span>HOOK 1: 0:15 - 0:45 (VERIFIED)</span>
                </div>
                <h3 className="text-base font-bold text-white font-display">Neon Nights Anthem</h3>
                <p className="text-xs text-[#999999]">Kroma & The Pulse • 126 BPM • 8A</p>
              </div>

              {/* Live Canvas Spectrum */}
              <div className="pt-4">
                <WaveformVisualizer height={46} barColor="#FF6B2C" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE HOOK SEQUENCE ARCHITECTURE: Side B Style Audio Schematic */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-b border-[#1c1c1c]">
        <div className="max-w-3xl mb-14 space-y-3">
          <span className="text-xs font-mono text-[#FF6B2C] uppercase tracking-widest block font-bold">
            THE ENGINE ARCHITECTURE
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-white uppercase tracking-tight font-display">
            The Continuous Hybrid Hook Mix
          </h2>
          <p className="text-sm text-[#999999] leading-relaxed">
            Standard DJ mixes either wait 4 minutes for a full track to end or cut songs abruptly. PARTYMODE sequences the catchiest vocal hooks, grooves through verses, and aligns seamless 8-bar drops into the next user-selected song.
          </p>
        </div>

        {/* Schematic Mixer Strip (Non-Generic Card Design) */}
        <div className="rounded-2xl bg-[#111111] border border-[#1c1c1c] p-6 lg:p-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Stage 1: Song A */}
            <div className="lg:col-span-4 p-5 rounded-xl bg-[#141414] border border-[#222222] space-y-4">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#FF6B2C] font-bold">STAGE 01 • DECK A</span>
                <span className="text-neutral-400">126 BPM • 8A Key</span>
              </div>
              <h3 className="text-lg font-bold text-white font-display">User Track A</h3>
              <div className="space-y-1.5 font-mono text-xs">
                <div className="p-2 rounded bg-[#1c1c1c] text-[#FF6B2C] flex items-center justify-between">
                  <span>01. Main Vocal Hook</span>
                  <span className="text-[10px] text-neutral-500">0:15 - 0:45</span>
                </div>
                <div className="p-2 rounded bg-[#171717] text-[#999999] flex items-center justify-between">
                  <span>02. Groove Verse</span>
                  <span className="text-[10px] text-neutral-500">0:45 - 1:15</span>
                </div>
                <div className="p-2 rounded bg-[#1c1c1c] text-[#FF6B2C] flex items-center justify-between">
                  <span>03. Peak Hook Drop</span>
                  <span className="text-[10px] text-neutral-500">1:15 - 1:45</span>
                </div>
              </div>
            </div>

            {/* Stage 2: Automated Transition Centerpiece */}
            <div className="lg:col-span-4 p-5 rounded-xl bg-gradient-to-b from-[#1c1410] to-[#141414] border border-[#FF6B2C]/40 space-y-4 relative">
              <div className="flex items-center justify-center gap-1.5 text-xs font-mono text-[#FF6B2C] font-bold">
                <Sparkles className="h-4 w-4" />
                <span>8-BAR AUTOMATED MIX</span>
              </div>
              <h3 className="text-center text-lg font-black text-white font-display">
                Harmonic Phrase Transition
              </h3>
              <div className="space-y-2 text-xs font-mono text-[#999999]">
                <div className="flex items-start gap-2">
                  <span className="text-[#FF6B2C] font-bold">✓</span>
                  <span><strong>Phase Alignment:</strong> Downbeats synced to 32-beat phrase lock</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-[#FF6B2C] font-bold">✓</span>
                  <span><strong>EQ Bass Swap:</strong> Low-cut Deck A, unleash Deck B sub-frequencies</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-[#FF6B2C] font-bold">✓</span>
                  <span><strong>Equal-Power Crossfade:</strong> Mathematical $\cos^2(\theta) + \sin^2(\theta) = 1.0$</span>
                </div>
              </div>
            </div>

            {/* Stage 3: Song B */}
            <div className="lg:col-span-4 p-5 rounded-xl bg-[#141414] border border-[#222222] space-y-4">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-emerald-400 font-bold">STAGE 02 • DECK B</span>
                <span className="text-neutral-400">124 BPM • 9A Key</span>
              </div>
              <h3 className="text-lg font-bold text-white font-display">User Track B</h3>
              <div className="space-y-1.5 font-mono text-xs">
                <div className="p-2 rounded bg-[#1c1c1c] text-[#FF6B2C] flex items-center justify-between">
                  <span>01. Instant Drop Hook</span>
                  <span className="text-[10px] text-neutral-500">0:16 - 0:48</span>
                </div>
                <div className="p-2 rounded bg-[#171717] text-[#999999] flex items-center justify-between">
                  <span>02. Arp Breakdown</span>
                  <span className="text-[10px] text-neutral-500">0:48 - 1:20</span>
                </div>
                <div className="p-2 rounded bg-[#1c1c1c] text-[#FF6B2C] flex items-center justify-between">
                  <span>03. Extended Climax</span>
                  <span className="text-[10px] text-neutral-500">1:20 - 2:05</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#1c1c1c] flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-[#666666]">
            <span>STRICT ORDER PRESERVATION GUARANTEED</span>
            <span className="text-[#FF6B2C]">CONTINUOUS REPEAT ACROSS YOUR QUEUE</span>
          </div>
        </div>
      </section>

      {/* 3. CURATED STUDIO PRESETS: Atelier Inspired Track Sessions */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-xs font-mono text-[#FF6B2C] uppercase tracking-widest block font-bold">
              READY TO PLAY
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight uppercase font-display mt-1">
              Curated Sound Sessions
            </h2>
          </div>
          <Link
            href="/discover"
            className="text-xs font-mono text-[#999999] hover:text-white flex items-center gap-1.5"
          >
            <span>BROWSE COMPLETE MUSIC LIBRARY</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#FF6B2C]" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {curatedSessions.map((session, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-[#111111] border border-[#1c1c1c] hover:border-[#FF6B2C]/50 transition-all flex flex-col justify-between overflow-hidden group"
            >
              <div>
                <div className="relative h-48 w-full overflow-hidden bg-black">
                  <img
                    src={session.cover}
                    alt={session.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-black/20 to-transparent" />
                  <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/80 backdrop-blur-md text-[10px] font-mono text-[#FF6B2C] border border-white/10">
                    {session.tempo}
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <span className="text-xs font-mono text-[#999999]">{session.sub}</span>
                    <h3 className="text-xl font-bold text-white font-display mt-0.5 group-hover:text-[#FF6B2C] transition-colors">
                      {session.title}
                    </h3>
                    <p className="text-xs text-[#666666] font-mono mt-1">{session.runtime}</p>
                  </div>

                  {/* Track List Preview */}
                  <div className="space-y-1.5 text-xs font-mono text-neutral-400 border-t border-[#1a1a1a] pt-3">
                    {session.tracklist.map((track, i) => (
                      <div key={i} className="flex items-center gap-2 truncate">
                        <span className="text-[#FF6B2C] text-[10px]">0{i + 1}</span>
                        <span className="truncate">{track}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0">
                <Link
                  href="/player"
                  onClick={() => startDJMix()}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#171717] hover:bg-[#FF6B2C] text-white text-xs font-bold font-mono transition-colors group-hover:shadow-[0_0_20px_-3px_rgba(255,107,44,0.4)]"
                >
                  <Play className="h-3.5 w-3.5 fill-white" />
                  <span>PLAY THIS SESSION</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. FOOTER: Hardware Serial & Broadcast Spec */}
      <footer className="border-t border-[#1c1c1c] bg-[#070707] py-12 px-4 sm:px-6 lg:px-8 text-[#666666] text-xs font-mono">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="h-7 w-7 rounded-lg bg-[#141414] border border-[#222222] flex items-center justify-center text-[#FF6B2C]">
              <Disc3 className="h-4 w-4" />
            </div>
            <span className="font-bold text-white tracking-wider font-display">PARTYMODE</span>
            <span>— The Intelligent Automatic DJ Platform</span>
          </div>

          <div className="flex items-center gap-6 text-[11px]">
            <span>100% USER CURATED</span>
            <span>•</span>
            <span>EQUAL-POWER DSP</span>
            <span>•</span>
            <span className="text-[#FF6B2C]">MANUAL CATALOGUE READY</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
