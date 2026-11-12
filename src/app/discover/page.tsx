'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, Filter, Plus, Check, Disc3, Sparkles, Volume2, ArrowRight, Music2, Clock } from 'lucide-react';
import { useDJ } from '@/context/DJContext';
import { DEMO_SONGS, DemoMusicProvider } from '@/lib/music/DemoMusicProvider';
import { Song } from '@/lib/types/music';

export default function DiscoverPage() {
  const { queue, addToQueue, removeFromQueue, isInQueue } = useDJ();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [selectedMood, setSelectedMood] = useState('All');
  const [bpmRange, setBpmRange] = useState<number>(140);
  const [previewingSongId, setPreviewingSongId] = useState<string | null>(null);

  const genres = useMemo(() => DemoMusicProvider.getGenres(), []);
  const moods = useMemo(() => DemoMusicProvider.getMoods(), []);

  const filteredSongs = useMemo(() => {
    return DEMO_SONGS.filter((song) => {
      const matchQuery =
        !searchQuery ||
        song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        song.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
        song.genre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        song.album.toLowerCase().includes(searchQuery.toLowerCase());

      const matchGenre = selectedGenre === 'All' || song.genre === selectedGenre;
      const matchMood = selectedMood === 'All' || song.mood === selectedMood;
      const matchBpm = song.bpm <= bpmRange;

      return matchQuery && matchGenre && matchMood && matchBpm;
    });
  }, [searchQuery, selectedGenre, selectedMood, bpmRange]);

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remainder = sec % 60;
    return `${mins}:${remainder < 10 ? '0' : ''}${remainder}`;
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#222222] pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[#FF6B2C] mb-2 uppercase tracking-wider">
            <Music2 className="h-4 w-4" />
            <span>Step 1 • Catalogue Discovery</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight uppercase">
            Licensed Music Catalogue
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            Browse and select verified tracks with pre-mapped hooks, BPM, and Camelot keys.
          </p>
        </div>

        {/* View Queue Banner */}
        <Link
          href="/queue"
          className="flex items-center gap-3 px-5 py-3 rounded-xl bg-[#171717] border border-[#2e2e2e] hover:border-[#FF6B2C] transition-all group"
        >
          <div className="flex items-center gap-2">
            <Disc3 className="h-5 w-5 text-[#FF6B2C]" />
            <span className="text-sm font-bold text-white">Your Queue:</span>
            <span className="px-2 py-0.5 rounded-full bg-[#FF6B2C] text-xs font-bold text-white">
              {queue.length} Tracks
            </span>
          </div>
          <ArrowRight className="h-4 w-4 text-neutral-400 group-hover:text-white group-hover:translate-x-1 transition-all" />
        </Link>
      </div>

      {/* Search & Filter Bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
            <input
              type="text"
              placeholder="Search by song title, artist, genre or mood..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl bg-[#141414] border border-[#262626] pl-10 pr-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#FF6B2C] transition-colors"
            />
          </div>

          {/* Max BPM Slider */}
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#141414] border border-[#262626]">
            <span className="text-xs font-mono text-neutral-400 whitespace-nowrap">
              Max BPM: <strong className="text-white">{bpmRange}</strong>
            </span>
            <input
              type="range"
              min={90}
              max={135}
              value={bpmRange}
              onChange={(e) => setBpmRange(Number(e.target.value))}
              className="w-28 accent-[#FF6B2C] cursor-pointer"
            />
          </div>
        </div>

        {/* Genre Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <span className="text-xs text-neutral-500 font-medium flex items-center gap-1 pl-1">
            <Filter className="h-3 w-3" /> Genre:
          </span>
          {genres.map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGenre(g)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all ${
                selectedGenre === g
                  ? 'bg-[#FF6B2C] text-white shadow-[0_0_12px_rgba(255,107,44,0.3)]'
                  : 'bg-[#141414] text-neutral-400 hover:text-white border border-[#222222]'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Catalogue Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSongs.map((song: Song) => {
          const inQueue = isInQueue(song.id);
          const hookSection = song.sections.find((s) => s.isVerifiedHook) || song.sections[1];

          return (
            <div
              key={song.id}
              className={`rounded-2xl bg-[#171717] border transition-all flex flex-col justify-between overflow-hidden group hover:border-[#FF6B2C]/50 ${
                inQueue ? 'border-[#FF6B2C]/40 bg-gradient-to-b from-[#1b1511] to-[#171717]' : 'border-[#242424]'
              }`}
            >
              <div>
                {/* Artwork & Header Badges */}
                <div className="relative h-44 w-full bg-neutral-900 overflow-hidden">
                  <img
                    src={song.artworkUrl}
                    alt={song.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#171717] via-transparent to-black/40" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-mono text-[#FF6B2C] font-bold border border-white/10">
                      {song.camelotKey}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-mono text-white font-semibold border border-white/10">
                      {song.bpm} BPM
                    </span>
                  </div>

                  {/* Duration */}
                  <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-mono text-neutral-300 border border-white/10">
                    <Clock className="h-3 w-3 text-neutral-400" />
                    <span>{formatDuration(song.duration)}</span>
                  </div>

                  {/* Hook preview bar */}
                  {hookSection && (
                    <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-md text-[10px] font-mono border border-white/10 text-neutral-300">
                      <span className="flex items-center gap-1.5 text-[#FF6B2C]">
                        <Sparkles className="h-3 w-3" />
                        Hook Section: {hookSection.startTime}s - {hookSection.endTime}s
                      </span>
                      <span className="text-emerald-400 font-semibold">VERIFIED</span>
                    </div>
                  )}
                </div>

                {/* Song Info */}
                <div className="p-5 space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-neutral-400">{song.genre}</span>
                      <span className="text-[11px] font-mono text-neutral-500">{song.musicalKey}</span>
                    </div>
                    <h3 className="text-base font-bold text-white group-hover:text-[#FF6B2C] transition-colors mt-0.5 truncate">
                      {song.title}
                    </h3>
                    <p className="text-xs text-neutral-400 truncate">{song.artist}</p>
                  </div>

                  {/* Energy Meter */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400">
                      <span>Energy Level</span>
                      <span className="text-white font-bold">{Math.round(song.energy * 100)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-[#222222] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-orange-500 to-[#FF6B2C]"
                        style={{ width: `${song.energy * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="p-5 pt-0">
                <button
                  onClick={() => {
                    if (inQueue) {
                      removeFromQueue(song.id);
                    } else {
                      addToQueue(song);
                    }
                  }}
                  className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-xs transition-all ${
                    inQueue
                      ? 'bg-neutral-800 text-neutral-300 border border-neutral-700 hover:bg-neutral-700'
                      : 'bg-[#FF6B2C] text-white hover:bg-[#ff7d45] shadow-[0_0_15px_-3px_rgba(255,107,44,0.3)]'
                  }`}
                >
                  {inQueue ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-400" />
                      <span>In DJ Queue (Click to Remove)</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      <span>Add to DJ Queue</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
