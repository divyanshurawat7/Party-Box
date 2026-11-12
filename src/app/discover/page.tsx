'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  Filter,
  Plus,
  Check,
  Disc3,
  Sparkles,
  ArrowRight,
  Music2,
  Clock,
  FileSpreadsheet,
  Languages,
  Play,
  Pause,
  Volume2,
  List,
  LayoutGrid,
  Zap,
  SlidersHorizontal,
  ChevronRight,
  Layers,
  X,
} from 'lucide-react';
import { useDJ } from '@/context/DJContext';
import { Song } from '@/lib/types/music';
import { CatalogueImportModal } from '@/components/CatalogueImportModal';
import { AudioEngine } from '@/lib/audio/AudioEngine';

export default function DiscoverPage() {
  const { catalogue, queue, addToQueue, removeFromQueue, isInQueue } = useDJ();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [selectedMood, setSelectedMood] = useState('All');
  const [bpmRange, setBpmRange] = useState<number>(140);
  const [viewMode, setViewMode] = useState<'table' | 'crates'>('table');

  const [previewingSongId, setPreviewingSongId] = useState<string | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Extract unique filter options from active catalogue
  const genres = useMemo(() => {
    const set = new Set<string>(['All']);
    catalogue.forEach((s) => set.add(s.genre));
    return Array.from(set);
  }, [catalogue]);

  const languages = useMemo(() => {
    const set = new Set<string>(['All']);
    catalogue.forEach((s) => {
      if (s.language) set.add(s.language);
    });
    return Array.from(set);
  }, [catalogue]);

  const moods = useMemo(() => {
    const set = new Set<string>(['All']);
    catalogue.forEach((s) => {
      if (s.mood) set.add(s.mood);
    });
    return Array.from(set);
  }, [catalogue]);

  const filteredSongs = useMemo(() => {
    return catalogue.filter((song) => {
      const matchQuery =
        !searchQuery ||
        song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        song.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
        song.genre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        song.album.toLowerCase().includes(searchQuery.toLowerCase()) ||
        song.camelotKey.toLowerCase().includes(searchQuery.toLowerCase());

      const matchGenre = selectedGenre === 'All' || song.genre === selectedGenre;
      const matchLang = selectedLanguage === 'All' || song.language === selectedLanguage;
      const matchMood = selectedMood === 'All' || song.mood === selectedMood;
      const matchBpm = song.bpm <= bpmRange;

      return matchQuery && matchGenre && matchLang && matchMood && matchBpm;
    });
  }, [catalogue, searchQuery, selectedGenre, selectedLanguage, selectedMood, bpmRange]);

  const handleTogglePreview = async (song: Song) => {
    const engine = AudioEngine.getInstance();
    await engine.init();
    const deck = engine.getActiveDeck();

    if (previewingSongId === song.id) {
      deck?.pause();
      setPreviewingSongId(null);
    } else {
      if (deck) {
        deck.loadTrack(song);
        const hook = song.sections.find((s) => s.isVerifiedHook);
        deck.seek(hook ? hook.startTime : 15);
        deck.play();
        setPreviewingSongId(song.id);
      }
    }
  };

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remainder = Math.floor(sec % 60);
    return `${mins}:${remainder < 10 ? '0' : ''}${remainder}`;
  };

  // Helper for Camelot color coding
  const getCamelotColor = (key: string) => {
    if (key.includes('8') || key.includes('9')) return 'text-[#FF6B2C] border-[#FF6B2C]/40 bg-[#FF6B2C]/10';
    if (key.includes('10') || key.includes('11')) return 'text-amber-400 border-amber-500/40 bg-amber-500/10';
    if (key.includes('12') || key.includes('1')) return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10';
    if (key.includes('2') || key.includes('3')) return 'text-sky-400 border-sky-500/40 bg-sky-500/10';
    return 'text-purple-400 border-purple-500/40 bg-purple-500/10';
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Editorial Header — Side B / Atelier hybrid */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#1c1c1c] pb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono tracking-wider text-[#999999] mb-2 uppercase">
            <span className="h-2 w-2 rounded-full bg-[#FF6B2C] animate-pulse" />
            <span className="text-[#FF6B2C] font-bold">ARCHIVE // V2.0</span>
            <span className="text-neutral-600">•</span>
            <span>MANUALLY MANAGED CATALOGUE</span>
            <span className="text-neutral-600">•</span>
            <span>100% USER SELECTED</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-white font-display uppercase tracking-tight">
            Track Master Log
          </h1>
          <p className="mt-2 text-sm text-[#999999] max-w-2xl leading-relaxed">
            Browse verified master recordings with stamped hook timestamps, harmonic Camelot keys, and energy ratings. Listen to instant hook previews and stage your exact sequence.
          </p>
        </div>

        {/* View Switcher & Actions */}
        <div className="flex flex-wrap items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-[#111111] p-1 rounded-xl border border-[#222222]">
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                viewMode === 'table'
                  ? 'bg-[#1e1e1e] text-white font-bold border border-[#333333] shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
              title="Studio Tracklist Table View"
            >
              <List className="h-3.5 w-3.5 text-[#FF6B2C]" />
              <span>TRACKLIST</span>
            </button>
            <button
              onClick={() => setViewMode('crates')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                viewMode === 'crates'
                  ? 'bg-[#1e1e1e] text-white font-bold border border-[#333333] shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
              title="Side B Vinyl Crates View"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-[#FF6B2C]" />
              <span>VINYL CRATES</span>
            </button>
          </div>

          {/* Excel Import / Export */}
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#141414] border border-[#242424] hover:border-[#FF6B2C]/50 text-xs font-mono text-neutral-300 hover:text-white transition-all"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#FF6B2C]" />
            <span>EXCEL CSV</span>
          </button>

          {/* Queue Nav Pill */}
          <Link
            href="/queue"
            className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-[#FF6B2C] hover:bg-[#ff7d45] text-white text-xs font-bold transition-all shadow-[0_0_20px_-4px_rgba(255,107,44,0.4)]"
          >
            <Disc3 className="h-4 w-4" />
            <span>DJ QUEUE ({queue.length})</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Hardware Filter Bar */}
      <div className="bg-[#111111] border border-[#1c1c1c] rounded-2xl p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search Box */}
          <div className="md:col-span-5 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
            <input
              type="text"
              placeholder="Filter by title, artist, Camelot key, album..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl bg-[#0d0d0d] border border-[#242424] pl-10 pr-9 py-2.5 text-xs font-mono text-white placeholder-neutral-500 focus:outline-none focus:border-[#FF6B2C] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Language Selector */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0d0d0d] border border-[#242424]">
              <Languages className="h-3.5 w-3.5 text-[#FF6B2C] shrink-0" />
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full bg-transparent text-xs font-mono text-neutral-200 focus:outline-none cursor-pointer"
              >
                {languages.map((l) => (
                  <option key={l} value={l} className="bg-[#141414] text-white">
                    {l === 'All' ? 'LANG: ALL' : l.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Mood Selector */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0d0d0d] border border-[#242424]">
              <Sparkles className="h-3.5 w-3.5 text-[#FF6B2C] shrink-0" />
              <select
                value={selectedMood}
                onChange={(e) => setSelectedMood(e.target.value)}
                className="w-full bg-transparent text-xs font-mono text-neutral-200 focus:outline-none cursor-pointer"
              >
                {moods.map((m) => (
                  <option key={m} value={m} className="bg-[#141414] text-white">
                    {m === 'All' ? 'MOOD: ALL' : m.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* BPM Threshold Slider */}
          <div className="md:col-span-3 flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-[#0d0d0d] border border-[#242424]">
            <div className="flex items-center gap-1 text-[11px] font-mono text-[#999999] whitespace-nowrap">
              <span>MAX BPM:</span>
              <strong className="text-white font-bold">{bpmRange}</strong>
            </div>
            <input
              type="range"
              min={90}
              max={140}
              value={bpmRange}
              onChange={(e) => setBpmRange(Number(e.target.value))}
              className="w-24 accent-[#FF6B2C] cursor-pointer"
            />
          </div>
        </div>

        {/* Genre Chips Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-1 scrollbar-none border-t border-[#1c1c1c]">
          <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 pl-1">
            GENRES:
          </span>
          {genres.map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGenre(g)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-mono whitespace-nowrap transition-all ${
                selectedGenre === g
                  ? 'bg-[#FF6B2C] text-white font-bold shadow-[0_0_12px_rgba(255,107,44,0.3)]'
                  : 'bg-[#171717] text-neutral-400 hover:text-white border border-[#242424]'
              }`}
            >
              {g}
            </button>
          ))}
          <span className="ml-auto text-[10px] font-mono text-neutral-500 whitespace-nowrap pr-1">
            SHOWING {filteredSongs.length} OF {catalogue.length}
          </span>
        </div>
      </div>

      {/* VIEW MODE 1: STUDIO TRACKLIST (Atelier Producer Layout) */}
      {viewMode === 'table' && (
        <div className="rounded-2xl bg-[#111111] border border-[#1c1c1c] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1c1c1c] bg-[#0c0c0c] text-[10px] font-mono uppercase text-neutral-400 tracking-wider">
                  <th className="py-3 px-4 w-12 text-center">#</th>
                  <th className="py-3 px-2 w-14 text-center">AUDITION</th>
                  <th className="py-3 px-4">RECORDING TITLE & ARTIST</th>
                  <th className="py-3 px-3">KEY</th>
                  <th className="py-3 px-3">TEMPO</th>
                  <th className="py-3 px-3">VERIFIED HOOK TIMELINE</th>
                  <th className="py-3 px-3">ENERGY</th>
                  <th className="py-3 px-3">TIME</th>
                  <th className="py-3 px-4 text-right">STAGE TO MIX</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#181818] text-xs">
                {filteredSongs.map((song: Song, index: number) => {
                  const inQueue = isInQueue(song.id);
                  const isPreviewing = previewingSongId === song.id;
                  const hookSection = song.sections.find((s) => s.isVerifiedHook) || song.sections[1];
                  const camelotClass = getCamelotColor(song.camelotKey);

                  return (
                    <tr
                      key={song.id}
                      className={`group hover:bg-[#151515] transition-colors ${
                        inQueue ? 'bg-[#181512]' : ''
                      }`}
                    >
                      {/* Numerical Index */}
                      <td className="py-3.5 px-4 text-center font-mono text-neutral-500 group-hover:text-neutral-300">
                        {String(index + 1).padStart(2, '0')}
                      </td>

                      {/* Audition / Preview Button */}
                      <td className="py-3.5 px-2 text-center">
                        <button
                          onClick={() => handleTogglePreview(song)}
                          title={isPreviewing ? 'Pause preview' : 'Audition hook'}
                          className={`h-8 w-8 rounded-lg flex items-center justify-center transition-all ${
                            isPreviewing
                              ? 'bg-[#FF6B2C] text-white shadow-[0_0_12px_rgba(255,107,44,0.5)]'
                              : 'bg-[#1a1a1a] border border-[#282828] text-neutral-400 hover:text-white hover:border-[#FF6B2C]/50'
                          }`}
                        >
                          {isPreviewing ? (
                            <Pause className="h-3.5 w-3.5 fill-white" />
                          ) : (
                            <Play className="h-3.5 w-3.5 fill-white ml-0.5" />
                          )}
                        </button>
                      </td>

                      {/* Title, Artist, Artwork & Catalog ID */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-11 rounded-lg overflow-hidden bg-neutral-900 border border-[#222222] shrink-0">
                            <img
                              src={song.artworkUrl}
                              alt={song.title}
                              className="h-full w-full object-cover"
                            />
                            {isPreviewing && (
                              <div className="absolute inset-0 bg-[#FF6B2C]/30 flex items-center justify-center">
                                <span className="h-2 w-2 rounded-full bg-white animate-ping" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-white group-hover:text-[#FF6B2C] transition-colors truncate">
                                {song.title}
                              </h4>
                              {song.language && (
                                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#1e1e1e] text-neutral-400 border border-[#282828]">
                                  {song.language}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-[#999999] truncate">
                              <span>{song.artist}</span>
                              <span className="text-neutral-700">•</span>
                              <span className="text-neutral-500 font-mono text-[10px]">{song.genre}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Camelot Key Badge */}
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md font-mono text-[11px] font-bold border ${camelotClass}`}
                        >
                          {song.camelotKey}
                        </span>
                      </td>

                      {/* BPM */}
                      <td className="py-3.5 px-3 font-mono text-neutral-200">
                        <span className="font-semibold">{song.bpm}</span>{' '}
                        <span className="text-[10px] text-neutral-500">BPM</span>
                      </td>

                      {/* Verified Hook Marker */}
                      <td className="py-3.5 px-3">
                        {hookSection ? (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#181818] border border-[#262626] font-mono text-[10px] text-[#FF6B2C]">
                            <Sparkles className="h-3 w-3 text-[#FF6B2C]" />
                            <span>
                              {hookSection.startTime}s - {hookSection.endTime}s
                            </span>
                            <span className="text-[9px] text-neutral-500">({Math.round(hookSection.endTime - hookSection.startTime)}s)</span>
                          </div>
                        ) : (
                          <span className="text-neutral-600 font-mono text-[10px]">—</span>
                        )}
                      </td>

                      {/* Energy Level Bar */}
                      <td className="py-3.5 px-3">
                        <div className="space-y-1 w-20">
                          <div className="flex items-center justify-between text-[9px] font-mono text-neutral-400">
                            <span>PWR</span>
                            <span>{Math.round(song.energy * 100)}%</span>
                          </div>
                          <div className="flex gap-0.5 h-1.5">
                            {[0.2, 0.4, 0.6, 0.8, 1.0].map((step, i) => (
                              <div
                                key={i}
                                className={`flex-1 rounded-sm ${
                                  song.energy >= step
                                    ? 'bg-[#FF6B2C]'
                                    : 'bg-[#222222]'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </td>

                      {/* Duration */}
                      <td className="py-3.5 px-3 font-mono text-neutral-400 text-[11px]">
                        {formatDuration(song.duration)}
                      </td>

                      {/* Add / In Queue Action */}
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => {
                            if (inQueue) {
                              removeFromQueue(song.id);
                            } else {
                              addToQueue(song);
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                            inQueue
                              ? 'bg-neutral-800 text-neutral-300 border border-neutral-700 hover:bg-red-950/40 hover:text-red-400 hover:border-red-900/50'
                              : 'bg-[#1c1c1c] text-[#FF6B2C] border border-[#2a2a2a] hover:bg-[#FF6B2C] hover:text-white hover:border-[#FF6B2C]'
                          }`}
                        >
                          {inQueue ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                              <span>IN QUEUE</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" />
                              <span>ADD</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW MODE 2: VINYL CRATES (Side B Editorial Record Sleeve Layout) */}
      {viewMode === 'crates' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSongs.map((song: Song) => {
            const inQueue = isInQueue(song.id);
            const isPreviewing = previewingSongId === song.id;
            const hookSection = song.sections.find((s) => s.isVerifiedHook) || song.sections[1];
            const camelotClass = getCamelotColor(song.camelotKey);

            return (
              <div
                key={song.id}
                className={`rounded-2xl bg-[#111111] border transition-all flex flex-col justify-between overflow-hidden group hover:border-[#FF6B2C]/50 ${
                  inQueue
                    ? 'border-[#FF6B2C]/50 bg-gradient-to-b from-[#181310] to-[#111111] shadow-[0_0_20px_-5px_rgba(255,107,44,0.2)]'
                    : 'border-[#1c1c1c]'
                }`}
              >
                <div>
                  {/* Vinyl Record Jacket Container with Interactive Vinyl Slip */}
                  <div className="relative aspect-video w-full bg-[#0a0a0a] overflow-hidden p-4 flex items-center justify-center">
                    {/* Vinyl Platter popping out slightly */}
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 h-36 w-36 rounded-full bg-[#080808] border-4 border-[#222222] vinyl-grooves opacity-60 group-hover:translate-x-3 transition-transform duration-500 shadow-2xl" />

                    {/* Artwork Jacket */}
                    <div className="relative z-10 h-32 w-32 rounded-lg overflow-hidden border border-[#2a2a2a] shadow-xl group-hover:scale-105 transition-transform duration-500">
                      <img
                        src={song.artworkUrl}
                        alt={song.title}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                      {/* Play Preview Overlay Button */}
                      <button
                        onClick={() => handleTogglePreview(song)}
                        title={isPreviewing ? 'Pause preview' : 'Play audio preview'}
                        className={`absolute inset-0 flex items-center justify-center transition-opacity ${
                          isPreviewing ? 'opacity-100 bg-black/40' : 'opacity-0 group-hover:opacity-100 bg-black/30'
                        }`}
                      >
                        <div className="h-10 w-10 rounded-full bg-[#FF6B2C] flex items-center justify-center text-white shadow-xl hover:scale-110 transition-transform">
                          {isPreviewing ? (
                            <Pause className="h-5 w-5 fill-white" />
                          ) : (
                            <Play className="h-5 w-5 fill-white ml-0.5" />
                          )}
                        </div>
                      </button>
                    </div>

                    {/* Badges in Sleeve */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold border ${camelotClass}`}>
                        {song.camelotKey}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-[10px] font-mono text-white font-semibold border border-[#262626]">
                        {song.bpm} BPM
                      </span>
                    </div>

                    <div className="absolute top-3 right-3 text-[10px] font-mono text-neutral-400 bg-black/70 px-2 py-0.5 rounded border border-[#262626]">
                      {formatDuration(song.duration)}
                    </div>
                  </div>

                  {/* Sleeve Liner Information */}
                  <div className="p-5 space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500">
                        <span>{song.genre}</span>
                        <span>{song.musicalKey}</span>
                      </div>
                      <h3 className="text-base font-bold text-white group-hover:text-[#FF6B2C] transition-colors mt-0.5 truncate">
                        {song.title}
                      </h3>
                      <p className="text-xs text-[#999999] truncate">{song.artist}</p>
                    </div>

                    {/* Hook stamp */}
                    {hookSection && (
                      <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#161616] border border-[#242424] text-[10px] font-mono">
                        <span className="flex items-center gap-1.5 text-[#FF6B2C]">
                          <Sparkles className="h-3 w-3" />
                          HOOK: {hookSection.startTime}s - {hookSection.endTime}s
                        </span>
                        <span className="text-emerald-400 font-bold">VERIFIED</span>
                      </div>
                    )}

                    {/* Energy Meter */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[9px] font-mono text-neutral-400">
                        <span>ENERGY LEVEL</span>
                        <span className="text-white font-bold">{Math.round(song.energy * 100)}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-[#1e1e1e] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-orange-500 to-[#FF6B2C]"
                          style={{ width: `${song.energy * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Add Action */}
                <div className="p-5 pt-0">
                  <button
                    onClick={() => {
                      if (inQueue) {
                        removeFromQueue(song.id);
                      } else {
                        addToQueue(song);
                      }
                    }}
                    className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold font-mono text-xs transition-all ${
                      inQueue
                        ? 'bg-neutral-800 text-neutral-300 border border-neutral-700 hover:bg-neutral-700'
                        : 'bg-[#FF6B2C] text-white hover:bg-[#ff7d45] shadow-[0_0_15px_-3px_rgba(255,107,44,0.3)]'
                    }`}
                  >
                    {inQueue ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-400" />
                        <span>IN DJ QUEUE (CLICK TO REMOVE)</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        <span>STAGE TO DJ QUEUE</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Selection Banner if tracks are selected */}
      {queue.length > 0 && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 bg-[#111111]/95 backdrop-blur-xl border border-[#FF6B2C]/40 rounded-2xl px-6 py-3.5 shadow-2xl flex items-center gap-6 max-w-lg w-full mx-auto">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-[#FF6B2C]/10 border border-[#FF6B2C]/30 flex items-center justify-center text-[#FF6B2C]">
              <Disc3 className="h-4 w-4 animate-spin" style={{ animationDuration: '4s' }} />
            </div>
            <div>
              <div className="text-xs font-bold text-white font-mono">
                {queue.length} TRACK{queue.length > 1 ? 'S' : ''} SELECTED
              </div>
              <div className="text-[10px] text-neutral-400 font-mono">
                Ready for hybrid DJ transition arrangement
              </div>
            </div>
          </div>

          <Link
            href="/queue"
            className="ml-auto flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold font-mono hover:bg-[#ff7d45] transition-all whitespace-nowrap shadow-[0_0_15px_rgba(255,107,44,0.4)]"
          >
            <span>VIEW QUEUE</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Global Modals */}
      <CatalogueImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />
    </div>
  );
}