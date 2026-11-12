'use client';

import React from 'react';
import Link from 'next/link';
import { Play, Sparkles, Disc3, ArrowRight, Music, Sliders, ShieldCheck, Flame, Radio, Zap } from 'lucide-react';
import { useDJ } from '@/context/DJContext';
import { WaveformVisualizer } from '@/components/WaveformVisualizer';
import { DEMO_SONGS } from '@/lib/music/DemoMusicProvider';

export default function LandingPage() {
  const { queue, startDJMix, isPlaying } = useDJ();

  const featuredSessions = [
    {
      title: 'Peak Sunset Rooftop',
      genre: 'Tech House & Melodic',
      bpmRange: '124 - 127 BPM',
      tracksCount: 5,
      energy: '94% Peak Energy',
      cover: DEMO_SONGS[0].artworkUrl,
      songs: [DEMO_SONGS[0], DEMO_SONGS[1], DEMO_SONGS[7]],
    },
    {
      title: 'Afrobeats Ignition',
      genre: 'Afro-Fusion & Amapiano',
      bpmRange: '112 - 116 BPM',
      tracksCount: 4,
      energy: '89% Groove',
      cover: DEMO_SONGS[2].artworkUrl,
      songs: [DEMO_SONGS[2], DEMO_SONGS[4]],
    },
    {
      title: 'Neon Cyber Midnight',
      genre: 'Synthwave & Dark Electro',
      bpmRange: '126 - 128 BPM',
      tracksCount: 6,
      energy: '98% Adrenaline',
      cover: DEMO_SONGS[3].artworkUrl,
      songs: [DEMO_SONGS[3], DEMO_SONGS[7]],
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-20 pb-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-4xl mx-auto space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#171717] border border-[#2A2A2A] text-xs font-medium text-neutral-300">
            <Sparkles className="h-3.5 w-3.5 text-[#FF6B2C]" />
            <span>Continuous Hybrid Hook-Based DJ Engine</span>
            <span className="text-[#FF6B2C] font-semibold">• 100% User Track Control</span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-7xl font-black tracking-tight text-white uppercase leading-[1.08]">
            YOUR MUSIC. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-neutral-200 to-[#FF6B2C]">
              YOUR VIBE.
            </span>{' '}
            <br />
            YOUR <span className="text-[#FF6B2C]">AI DJ.</span>
          </h1>

          {/* Subheading */}
          <p className="text-lg sm:text-2xl text-neutral-400 font-normal max-w-2xl mx-auto leading-relaxed">
            Pick your favourite tracks. Let AI mix the party.
          </p>

          <p className="text-sm text-neutral-500 max-w-xl mx-auto">
            Unlike standard streaming shuffles, PARTYMODE never chooses random songs. You pick every track; our AI aligns hooks, matches beats, and executes seamless club transitions.
          </p>

          {/* CTA Buttons */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/player"
              onClick={() => {
                if (!isPlaying) startDJMix();
              }}
              className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-[#FF6B2C] text-white font-bold text-base shadow-[0_0_30px_-5px_rgba(255,107,44,0.5)] hover:bg-[#ff7d45] hover:scale-102 transition-all active:scale-95"
            >
              <Play className="h-5 w-5 fill-white" />
              <span>Start Mixing Now</span>
            </Link>

            <Link
              href="/discover"
              className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-[#171717] border border-[#2e2e2e] text-neutral-200 font-semibold text-base hover:bg-[#202020] hover:text-white transition-all"
            >
              <Music className="h-5 w-5 text-[#FF6B2C]" />
              <span>Explore Music Catalogue</span>
            </Link>
          </div>

          {/* Live Waveform Preview in Hero */}
          <div className="pt-8 max-w-2xl mx-auto">
            <div className="text-xs uppercase font-mono tracking-wider text-neutral-500 mb-2 flex items-center justify-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C] animate-pulse" />
              Real-time Web Audio Synthesized Engine
            </div>
            <WaveformVisualizer height={56} barColor="#FF6B2C" />
          </div>
        </div>
      </section>

      {/* The Core Experience Architecture Section */}
      <section className="py-20 bg-[#111111] border-y border-[#1f1f1f]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight uppercase">
              The Signature <span className="text-[#FF6B2C]">Hook Transition</span>
            </h2>
            <p className="mt-3 text-neutral-400 text-base">
              No dead air. No awkward crossfades. Constant dancefloor energy arranged seamlessly from your exact queue.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Song A */}
            <div className="rounded-2xl bg-[#171717] border border-[#262626] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-neutral-400 mb-3">
                  <span className="text-[#FF6B2C] font-bold">DECK A • LIVE</span>
                  <span>126 BPM • 8A</span>
                </div>
                <h3 className="text-lg font-bold text-white">Song A: The Build</h3>
                <p className="text-xs text-neutral-400 mt-1">User selected peak anthem</p>

                <div className="mt-5 space-y-2 font-mono text-xs">
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#222222] text-[#FF6B2C]">
                    <span className="font-bold">01</span>
                    <span>Hook (Catchy Intro)</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#1f1f1f] text-neutral-300">
                    <span className="font-bold text-neutral-500">02</span>
                    <span>Groove Verse</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#222222] text-[#FF6B2C]">
                    <span className="font-bold">03</span>
                    <span>Peak Drop Hook</span>
                  </div>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-[#262626] text-[11px] text-neutral-400">
                Incoming phrase alignment armed
              </div>
            </div>

            {/* Seamless Transition */}
            <div className="rounded-2xl bg-gradient-to-b from-[#1b1511] to-[#171717] border border-[#FF6B2C]/40 p-6 flex flex-col justify-between shadow-[0_0_30px_-5px_rgba(255,107,44,0.15)]">
              <div>
                <div className="flex items-center justify-center gap-2 text-xs font-mono text-[#FF6B2C] mb-3">
                  <Flame className="h-4 w-4" />
                  <span className="font-bold uppercase tracking-wider">AI AUTOMATED MIX</span>
                </div>
                <h3 className="text-xl font-black text-white text-center">
                  Beat-Matched Transition
                </h3>
                <p className="text-xs text-neutral-400 text-center mt-1">
                  8-Bar phrase aligned swap
                </p>

                <div className="mt-5 space-y-2.5 font-mono text-xs">
                  <div className="p-2.5 rounded-lg bg-[#261c16] border border-[#FF6B2C]/30 text-neutral-200">
                    <span className="text-[#FF6B2C] font-bold">1. Phase Lock:</span> Tempo matches 124 → 126 BPM
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#261c16] border border-[#FF6B2C]/30 text-neutral-200">
                    <span className="text-[#FF6B2C] font-bold">2. EQ Bass Swap:</span> Low-cut Deck A, unleash Deck B sub
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#261c16] border border-[#FF6B2C]/30 text-neutral-200">
                    <span className="text-[#FF6B2C] font-bold">3. Equal-Power Ramp:</span> Zero energy loss crossfade
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#38261e] text-center text-xs text-[#FF6B2C] font-semibold">
                Repeat continuously across your queue
              </div>
            </div>

            {/* Song B */}
            <div className="rounded-2xl bg-[#171717] border border-[#262626] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-neutral-400 mb-3">
                  <span className="text-emerald-400 font-bold">DECK B • INCOMING</span>
                  <span>124 BPM • 9A</span>
                </div>
                <h3 className="text-lg font-bold text-white">Song B: The Climax</h3>
                <p className="text-xs text-neutral-400 mt-1">Next track from your selected queue</p>

                <div className="mt-5 space-y-2 font-mono text-xs">
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#222222] text-[#FF6B2C]">
                    <span className="font-bold">01</span>
                    <span>Hook (Instant Impact)</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#1f1f1f] text-neutral-300">
                    <span className="font-bold text-neutral-500">02</span>
                    <span>Arp Verse Section</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#222222] text-[#FF6B2C]">
                    <span className="font-bold">03</span>
                    <span>Extended Outro Hook</span>
                  </div>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-[#262626] text-[11px] text-neutral-400">
                100% User Track Control • Never Random
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Step Workflow */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-mono uppercase tracking-widest text-[#FF6B2C]">
            How It Works
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white uppercase tracking-tight mt-2">
            Total Control. Zero Gaps.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="rounded-2xl bg-[#171717] border border-[#262626] p-8 space-y-4 relative group hover:border-[#FF6B2C]/40 transition-colors">
            <div className="h-12 w-12 rounded-xl bg-[#222222] flex items-center justify-center text-xl font-black text-[#FF6B2C]">
              1
            </div>
            <h3 className="text-xl font-bold text-white">Pick Your Tracks</h3>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Search and select songs from our verified licensed catalogue. You decide exactly what plays. No unwanted AI filler songs inserted.
            </p>
            <Link
              href="/discover"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#FF6B2C] pt-2 hover:underline"
            >
              <span>Browse catalogue</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl bg-[#171717] border border-[#262626] p-8 space-y-4 relative group hover:border-[#FF6B2C]/40 transition-colors">
            <div className="h-12 w-12 rounded-xl bg-[#222222] flex items-center justify-center text-xl font-black text-[#FF6B2C]">
              2
            </div>
            <h3 className="text-xl font-bold text-white">Configure Your Mix</h3>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Choose your mixing structure (Hook → Verse → Hook, Hook-Focused, or Longer), set energy curves, and preserve your custom song order.
            </p>
            <Link
              href="/configure"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#FF6B2C] pt-2 hover:underline"
            >
              <span>View mix configurations</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl bg-[#171717] border border-[#262626] p-8 space-y-4 relative group hover:border-[#FF6B2C]/40 transition-colors">
            <div className="h-12 w-12 rounded-xl bg-[#222222] flex items-center justify-center text-xl font-black text-[#FF6B2C]">
              3
            </div>
            <h3 className="text-xl font-bold text-white">Continuous AI Mixing</h3>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Our two-deck Web Audio engine aligns downbeats, equalizes bass frequencies, and synchronizes drops automatically while you party.
            </p>
            <Link
              href="/player"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#FF6B2C] pt-2 hover:underline"
            >
              <span>Launch DJ Player</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Sessions */}
      <section className="py-20 bg-[#111111] border-t border-[#1f1f1f]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-[#FF6B2C]">
                Ready to party
              </span>
              <h2 className="text-3xl font-extrabold text-white tracking-tight mt-1">
                Featured DJ Mix Presets
              </h2>
            </div>
            <Link
              href="/queue"
              className="text-xs font-semibold text-neutral-400 hover:text-white flex items-center gap-1.5"
            >
              <span>Manage your active queue ({queue.length} songs)</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#FF6B2C]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredSessions.map((session, idx) => (
              <div
                key={idx}
                className="group rounded-2xl bg-[#171717] border border-[#262626] overflow-hidden hover:border-[#FF6B2C]/50 transition-all flex flex-col"
              >
                <div className="relative h-48 w-full overflow-hidden bg-neutral-900">
                  <img
                    src={session.cover}
                    alt={session.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#171717] via-transparent to-transparent" />
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-[11px] font-mono text-[#FF6B2C] font-semibold border border-white/10">
                    {session.bpmRange}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-medium text-neutral-400">{session.genre}</span>
                    <h3 className="text-xl font-bold text-white mt-1 group-hover:text-[#FF6B2C] transition-colors">
                      {session.title}
                    </h3>
                    <div className="mt-3 flex items-center gap-4 text-xs font-mono text-neutral-400">
                      <span>{session.tracksCount} tracks</span>
                      <span>•</span>
                      <span className="text-emerald-400 font-semibold">{session.energy}</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#262626]">
                    <Link
                      href="/player"
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#222222] hover:bg-[#FF6B2C] text-white text-xs font-bold transition-colors"
                    >
                      <Play className="h-3.5 w-3.5 fill-white" />
                      <span>Play This Mix</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#222222] bg-[#090909] py-12 px-4 sm:px-6 lg:px-8 text-neutral-500 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <Disc3 className="h-5 w-5 text-[#FF6B2C]" />
            <span className="font-bold text-white tracking-wider">PARTYMODE</span>
            <span>— AI Continuous Automatic DJ Platform</span>
          </div>

          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 text-neutral-400">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Licensed B2B / Royalty-Free Catalogue Verified
            </span>
            <span>•</span>
            <span>Phase 1 Architecture Active</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

