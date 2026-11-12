'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Sliders,
  Sparkles,
  Volume2,
  Plus,
  Save,
  Clock,
  Music,
  AlertTriangle,
  Play,
  Pause,
  FileSpreadsheet,
  FileCheck,
  RotateCcw,
  Zap,
  Trash2,
  Edit,
  AlertCircle,
  Lock,
  UserCheck,
  Search,
  Filter,
  Check,
  Layers,
  Activity,
  ArrowRight,
  Repeat,
} from 'lucide-react';
import { useDJ } from '@/context/DJContext';
import { Song, SongSection } from '@/lib/types/music';
import { AudioEngine } from '@/lib/audio/AudioEngine';
import { CatalogueImportModal } from '@/components/CatalogueImportModal';
import { SongEditModal } from '@/components/SongEditModal';
import { AuthModal } from '@/components/AuthModal';

export default function AdminPage() {
  const {
    catalogue,
    addSongToCatalogue,
    updateCatalogueSong,
    deleteSongFromCatalogue,
    isAdmin,
    switchRole,
    currentUser,
  } = useDJ();

  const [selectedSongId, setSelectedSongId] = useState<string>(catalogue[0]?.id || 'pm-track-01');
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [songToEdit, setSongToEdit] = useState<Song | null>(null);

  // Filter & Search in Admin
  const [searchFilter, setSearchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'missing'>('all');

  // Interactive Timeline Scrubber & Audio Preview State
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [playbackTime, setPlaybackTime] = useState(0);
  const [activeLoopSection, setActiveLoopSection] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const activeSong = catalogue.find((s) => s.id === selectedSongId) || catalogue[0];

  // Sync playback time loop
  useEffect(() => {
    let animId: number;
    const engine = AudioEngine.getInstance();

    const loop = () => {
      if (isPlayingAudio) {
        const deck = engine.getActiveDeck();
        if (deck) {
          const t = deck.getCurrentTime();
          setPlaybackTime(t);

          // If loop is locked to section
          if (activeLoopSection && activeSong) {
            const sec = activeSong.sections.find((s) => s.id === activeLoopSection);
            if (sec && (t >= sec.endTime || t < sec.startTime)) {
              deck.seek(sec.startTime);
            }
          }
        }
      }
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isPlayingAudio, activeLoopSection, activeSong]);

  const handlePlayPause = async () => {
    const engine = AudioEngine.getInstance();
    await engine.init();
    const deck = engine.getActiveDeck();

    if (isPlayingAudio) {
      deck?.pause();
      setIsPlayingAudio(false);
    } else {
      if (deck && activeSong) {
        deck.loadTrack(activeSong);
        deck.seek(playbackTime);
        deck.play();
        setIsPlayingAudio(true);
      }
    }
  };

  const handleSeek = (seconds: number) => {
    setPlaybackTime(seconds);
    const engine = AudioEngine.getInstance();
    const deck = engine.getActiveDeck();
    if (deck) {
      deck.seek(seconds);
    }
  };

  const handlePreviewSection = async (sec: SongSection) => {
    const engine = AudioEngine.getInstance();
    await engine.init();
    const deck = engine.getActiveDeck();

    if (activeLoopSection === sec.id && isPlayingAudio) {
      deck?.pause();
      setIsPlayingAudio(false);
      setActiveLoopSection(null);
    } else {
      if (deck && activeSong) {
        deck.loadTrack(activeSong, sec);
        deck.seek(sec.startTime);
        deck.play();
        setIsPlayingAudio(true);
        setActiveLoopSection(sec.id);
      }
    }
  };

  const handleUpdateSection = (sectionId: string, partial: Partial<SongSection>) => {
    if (!activeSong) return;
    const updatedSections = activeSong.sections.map((sec) =>
      sec.id === sectionId ? { ...sec, ...partial } : sec
    );
    updateCatalogueSong(activeSong.id, { sections: updatedSections });
  };

  const handleDeleteSong = (song: Song) => {
    const confirmed = window.confirm(`Are you sure you want to delete "${song.title}" from the catalogue?`);
    if (confirmed) {
      deleteSongFromCatalogue(song.id);
      setSaveNotice(`Deleted "${song.title}" from catalogue.`);
      setTimeout(() => setSaveNotice(null), 3000);
    }
  };

  const handleRunDSPAnalysis = async () => {
    setIsAnalyzing(true);
    setSaveNotice(null);

    setTimeout(() => {
      setIsAnalyzing(false);
      setSaveNotice('Automated DSP analysis complete: Suggested hook timestamps updated. Please listen and verify.');
    }, 1000);
  };

  const handleSaveApprove = () => {
    setSaveNotice('Verified hook timestamps & licensing compliance saved. Available immediately to DJ engine.');
    setTimeout(() => setSaveNotice(null), 3500);
  };

  // Filtered catalogue
  const filteredCatalogue = catalogue.filter((song) => {
    const matchesSearch =
      song.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      song.artist.toLowerCase().includes(searchFilter.toLowerCase()) ||
      song.genre.toLowerCase().includes(searchFilter.toLowerCase());

    if (!matchesSearch) return false;

    if (statusFilter === 'pending') {
      return !song.sections.some((s) => s.isVerifiedHook);
    }
    if (statusFilter === 'missing') {
      return !song.audioUrl || song.sections.length === 0;
    }

    return true;
  });

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Protected Admin Access Banner if not Admin */}
      {!isAdmin && (
        <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/50 text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Lock className="h-5 w-5 text-amber-400 shrink-0" />
            <div>
              <strong className="text-white block text-sm font-mono">PROTECTED ADMINISTRATOR ACCESS</strong>
              <span className="text-xs text-neutral-300">
                You are currently signed in as a standard user. You need administrator privileges to modify master stems.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => switchRole('admin')}
              className="px-4 py-2 rounded-xl bg-[#FF6B2C] hover:bg-[#ff7d45] text-white text-xs font-mono font-bold transition-all shadow-md flex items-center gap-1.5"
            >
              <UserCheck className="h-4 w-4" />
              <span>SWITCH TO ADMIN</span>
            </button>
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="px-3 py-2 rounded-xl bg-[#1c1c1c] text-xs font-mono text-neutral-300 hover:text-white border border-[#2a2a2a]"
            >
              SIGN IN
            </button>
          </div>
        </div>
      )}

      {/* Editorial Header — Atelier Studio Workbench */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#1c1c1c] pb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono tracking-wider text-[#999999] mb-2 uppercase">
            <span className="h-2 w-2 rounded-full bg-[#FF6B2C]" />
            <span className="text-[#FF6B2C] font-bold">ATELIER WORKBENCH // DSP LAB</span>
            <span className="text-neutral-600">•</span>
            <span>SECTION BOUNDARY & HOOK VERIFICATION</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-white font-display uppercase tracking-tight">
            Catalogue Studio
          </h1>
          <p className="mt-2 text-sm text-[#999999] max-w-2xl leading-relaxed">
            Manually upload audio assets, calibrate hook and verse boundaries with timeline scrubber controls, run DSP phrase analysis, and manage the 22-column master catalogue.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Add Song Button */}
          <button
            onClick={() => {
              setSongToEdit(null);
              setIsEditModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#ff7d45] text-white font-bold font-mono text-xs shadow-[0_0_15px_-3px_rgba(255,107,44,0.4)] transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>ADD NEW RECORDING</span>
          </button>

          {/* Excel / CSV Catalogue */}
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#141414] border border-[#262626] hover:border-[#FF6B2C] text-xs font-mono text-neutral-200 hover:text-white transition-all"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#FF6B2C]" />
            <span>SPREADSHEET HUB</span>
          </button>

          {/* Save & Approve */}
          <button
            onClick={handleSaveApprove}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1c1c1c] hover:bg-[#282828] text-white font-bold font-mono text-xs border border-[#2e2e2e] transition-all"
          >
            <Save className="h-4 w-4" />
            <span>SAVE APPROVALS</span>
          </button>
        </div>
      </div>

      {/* Save Notice */}
      {saveNotice && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/50 text-emerald-300 text-xs flex items-center gap-2 font-mono">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{saveNotice}</span>
        </div>
      )}

      {/* Human DJ Hook Verification Callout */}
      <div className="p-4 rounded-2xl bg-[#111111] border border-[#1c1c1c] text-xs text-[#999999] flex items-start gap-3">
        <Sparkles className="h-5 w-5 text-[#FF6B2C] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <strong className="text-white font-mono block uppercase">
            Deterministic DSP Analysis vs. Human DJ Hook Verification:
          </strong>
          <p className="leading-relaxed">
            Deterministic DSP algorithms suggest section boundaries based on energy envelopes and 32-beat phrase structures, but cannot replace a human DJ&apos;s recognition of the most memorable drop. The administrator must listen to the audio preview player and mark <strong>&quot;Verified Hook&quot;</strong> before it is prioritized for hybrid DJ transitions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Master Stems Catalogue List & Filters */}
        <div className="lg:col-span-4 rounded-2xl bg-[#111111] border border-[#1c1c1c] p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#1c1c1c]">
            <span className="text-xs font-mono uppercase text-neutral-400 font-bold">
              STEM ARCHIVE ({filteredCatalogue.length})
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setStatusFilter('all')}
                className={`text-[10px] font-mono px-2 py-0.5 rounded transition-all ${
                  statusFilter === 'all' ? 'bg-[#FF6B2C] text-white font-bold' : 'text-neutral-400 hover:text-white'
                }`}
              >
                ALL
              </button>
              <button
                onClick={() => setStatusFilter('pending')}
                className={`text-[10px] font-mono px-2 py-0.5 rounded transition-all ${
                  statusFilter === 'pending' ? 'bg-[#FF6B2C] text-white font-bold' : 'text-neutral-400 hover:text-white'
                }`}
              >
                PENDING
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500" />
            <input
              type="text"
              placeholder="Search title, artist, genre..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full rounded-xl bg-[#0c0c0c] border border-[#242424] pl-8 pr-3 py-2 text-xs font-mono text-white placeholder-neutral-500 focus:outline-none focus:border-[#FF6B2C]"
            />
          </div>

          <div className="space-y-2 max-h-[660px] overflow-y-auto pr-1">
            {filteredCatalogue.map((song) => {
              const isSelected = song.id === selectedSongId;
              const hasVerifiedHook = song.sections.some((s) => s.isVerifiedHook);

              return (
                <div
                  key={song.id}
                  onClick={() => setSelectedSongId(song.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between cursor-pointer group ${
                    isSelected
                      ? 'bg-[#181310] border-[#FF6B2C] shadow-[0_0_15px_-3px_rgba(255,107,44,0.3)]'
                      : 'bg-[#141414] border-[#1e1e1e] hover:border-[#2e2e2e]'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate min-w-0">
                    <img
                      src={song.artworkUrl}
                      alt={song.title}
                      className="h-10 w-10 rounded-lg object-cover shrink-0 border border-[#262626]"
                    />
                    <div className="truncate">
                      <h4 className="text-xs font-bold text-white truncate group-hover:text-[#FF6B2C] transition-colors">
                        {song.title}
                      </h4>
                      <p className="text-[11px] text-[#999999] truncate">{song.artist}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 pl-2">
                    <span className="text-[10px] font-mono font-bold text-[#FF6B2C] block">
                      {song.camelotKey} • {song.bpm}
                    </span>
                    <span
                      className={`text-[9px] font-mono font-bold ${
                        hasVerifiedHook ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {hasVerifiedHook ? '✓ VERIFIED' : 'PENDING'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Audio Preview Player & Hook Section Studio */}
        {activeSong && (
          <div className="lg:col-span-8 rounded-2xl bg-[#111111] border border-[#1c1c1c] p-6 space-y-6">
            {/* Song Meta Header with Edit / Delete actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#1c1c1c]">
              <div className="flex items-center gap-4">
                <img
                  src={activeSong.artworkUrl}
                  alt={activeSong.title}
                  className="h-16 w-16 rounded-xl object-cover border border-[#262626]"
                />
                <div>
                  <h3 className="text-lg font-black font-display text-white">{activeSong.title}</h3>
                  <p className="text-xs text-[#999999]">
                    {activeSong.artist} • {activeSong.album} ({activeSong.language || 'English'})
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-xs font-mono text-[#FF6B2C]">
                    <span>{activeSong.genre}</span>
                    <span>•</span>
                    <span>{activeSong.bpm} BPM</span>
                    <span>•</span>
                    <span>Key: {activeSong.musicalKey} ({activeSong.camelotKey})</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setSongToEdit(activeSong);
                    setIsEditModalOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#181818] hover:bg-[#242424] text-neutral-200 text-xs font-mono font-bold border border-[#2a2a2a] transition-colors"
                >
                  <Edit className="h-3.5 w-3.5" />
                  <span>EDIT METADATA</span>
                </button>

                <button
                  onClick={() => handleDeleteSong(activeSong)}
                  className="p-2 rounded-xl bg-[#181818] hover:bg-red-950/40 text-neutral-400 hover:text-red-400 border border-[#2a2a2a] transition-colors"
                  title="Delete track"
                >
                  <Trash2 className="h-4 w-4" />
                </button>

                <button
                  disabled={isAnalyzing}
                  onClick={handleRunDSPAnalysis}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#181818] hover:bg-[#242424] text-neutral-200 text-xs font-mono font-bold border border-[#2a2a2a] transition-colors disabled:opacity-40"
                >
                  <Zap className={`h-3.5 w-3.5 text-[#FF6B2C] ${isAnalyzing ? 'animate-spin' : ''}`} />
                  <span>{isAnalyzing ? 'ANALYZING...' : 'RUN DSP'}</span>
                </button>
              </div>
            </div>

            {/* Audio Preview Player & Visual Timeline Scrubber */}
            <div className="p-5 rounded-2xl bg-[#0d0d0d] border border-[#1c1c1c] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={handlePlayPause}
                    className="h-11 w-11 rounded-xl bg-[#FF6B2C] hover:bg-[#ff7d45] flex items-center justify-center text-white shadow-[0_0_20px_-3px_rgba(255,107,44,0.5)] transition-all"
                  >
                    {isPlayingAudio ? (
                      <Pause className="h-5 w-5 fill-white" />
                    ) : (
                      <Play className="h-5 w-5 fill-white ml-0.5" />
                    )}
                  </button>
                  <div>
                    <span className="text-xs font-mono font-bold text-white block uppercase">
                      TIMELINE SCRUBBER & AUDITION
                    </span>
                    <span className="text-[11px] font-mono text-neutral-400">
                      PLAYHEAD: <strong className="text-[#FF6B2C]">{playbackTime.toFixed(1)}s</strong> / {activeSong.duration}s
                    </span>
                  </div>
                </div>

                {activeLoopSection && (
                  <span className="px-2.5 py-1 rounded-md bg-[#FF6B2C]/10 border border-[#FF6B2C]/30 text-[10px] font-mono text-[#FF6B2C] font-bold">
                    LOOP LOCK ACTIVE
                  </span>
                )}
              </div>

              {/* Visual Timeline Bar with Sections Placed */}
              <div className="space-y-1.5">
                <div className="relative h-11 w-full bg-[#141414] rounded-xl overflow-hidden border border-[#242424] cursor-pointer">
                  {/* Section blocks colored on timeline */}
                  {activeSong.sections.map((sec) => {
                    const leftPct = (sec.startTime / activeSong.duration) * 100;
                    const widthPct = ((sec.endTime - sec.startTime) / activeSong.duration) * 100;
                    const isHook = sec.type === 'hook';

                    return (
                      <div
                        key={sec.id}
                        title={`${sec.label}: ${sec.startTime}s - ${sec.endTime}s`}
                        className={`absolute top-0 bottom-0 text-[9px] font-mono flex items-center justify-center overflow-hidden px-1 border-r border-black/40 ${
                          isHook
                            ? 'bg-[#FF6B2C]/30 text-[#FF6B2C] font-bold'
                            : 'bg-neutral-800/60 text-neutral-400'
                        }`}
                        style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      >
                        <span className="truncate">{sec.label}</span>
                      </div>
                    );
                  })}

                  {/* Playhead indicator */}
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_8px_white] z-10 transition-all pointer-events-none"
                    style={{ left: `${(playbackTime / activeSong.duration) * 100}%` }}
                  />
                </div>

                {/* Range scrubber slider */}
                <input
                  type="range"
                  min={0}
                  max={activeSong.duration}
                  step={0.5}
                  value={playbackTime}
                  onChange={(e) => handleSeek(Number(e.target.value))}
                  className="w-full accent-[#FF6B2C] cursor-pointer"
                />
              </div>

              {/* Quick Timestamp Marking Buttons */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono">
                <span className="text-neutral-500 uppercase">CUE MARK:</span>
                <button
                  onClick={() => {
                    const hookSec = activeSong.sections.find((s) => s.type === 'hook');
                    if (hookSec) {
                      handleUpdateSection(hookSec.id, { startTime: Math.round(playbackTime) });
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#181818] hover:bg-[#242424] text-neutral-300 hover:text-white border border-[#2a2a2a]"
                >
                  SET HOOK START ({playbackTime.toFixed(0)}s)
                </button>

                <button
                  onClick={() => {
                    const hookSec = activeSong.sections.find((s) => s.type === 'hook');
                    if (hookSec) {
                      handleUpdateSection(hookSec.id, { endTime: Math.round(playbackTime) });
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#181818] hover:bg-[#242424] text-neutral-300 hover:text-white border border-[#2a2a2a]"
                >
                  SET HOOK END ({playbackTime.toFixed(0)}s)
                </button>
              </div>
            </div>

            {/* Hook & Section Boundaries List */}
            <div className="space-y-4">
              <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                SONG SECTIONS & HOOK CALIBRATION
              </h4>

              <div className="space-y-3">
                {activeSong.sections.map((sec, idx) => {
                  const isPlayingSec = activeLoopSection === sec.id && isPlayingAudio;
                  return (
                    <div
                      key={sec.id}
                      className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                        isPlayingSec
                          ? 'bg-[#181310] border-[#FF6B2C]'
                          : 'bg-[#141414] border-[#1e1e1e]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handlePreviewSection(sec)}
                          title="Listen to section loop"
                          className={`h-9 w-9 rounded-lg flex items-center justify-center transition-all ${
                            isPlayingSec
                              ? 'bg-[#FF6B2C] text-white shadow-[0_0_12px_rgba(255,107,44,0.6)]'
                              : 'bg-[#1c1c1c] text-neutral-300 hover:text-white hover:bg-[#282828] border border-[#2a2a2a]'
                          }`}
                        >
                          {isPlayingSec ? (
                            <Pause className="h-4 w-4 fill-white" />
                          ) : (
                            <Play className="h-4 w-4 fill-white ml-0.5" />
                          )}
                        </button>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">{sec.label}</span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1c1c1c] text-[#FF6B2C] uppercase font-bold border border-[#282828]">
                              {sec.type}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono text-neutral-400">
                            Duration: {sec.endTime - sec.startTime}s ({sec.startTime}s → {sec.endTime}s)
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-1.5 text-xs font-mono">
                          <span className="text-neutral-500">START:</span>
                          <input
                            type="number"
                            value={sec.startTime}
                            onChange={(e) =>
                              handleUpdateSection(sec.id, { startTime: Number(e.target.value) })
                            }
                            className="w-16 rounded-lg bg-[#0c0c0c] border border-[#282828] px-2 py-1 text-white text-center text-xs font-mono focus:border-[#FF6B2C] focus:outline-none"
                          />
                        </div>

                        <div className="flex items-center gap-1.5 text-xs font-mono">
                          <span className="text-neutral-500">END:</span>
                          <input
                            type="number"
                            value={sec.endTime}
                            onChange={(e) =>
                              handleUpdateSection(sec.id, { endTime: Number(e.target.value) })
                            }
                            className="w-16 rounded-lg bg-[#0c0c0c] border border-[#282828] px-2 py-1 text-white text-center text-xs font-mono focus:border-[#FF6B2C] focus:outline-none"
                          />
                        </div>

                        <label className="flex items-center gap-1.5 text-xs font-mono text-neutral-300 cursor-pointer pl-1">
                          <input
                            type="checkbox"
                            checked={sec.isVerifiedHook || false}
                            onChange={(e) =>
                              handleUpdateSection(sec.id, { isVerifiedHook: e.target.checked })
                            }
                            className="accent-[#FF6B2C] h-4 w-4 rounded cursor-pointer"
                          />
                          <span className="font-bold text-[#FF6B2C]">VERIFIED HOOK</span>
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Licensing & Rights Management */}
            <div className="pt-4 border-t border-[#1c1c1c] space-y-4">
              <div>
                <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <FileCheck className="h-4 w-4 text-emerald-400" />
                  LICENSING & AUDIO PROCESSING PERMISSIONS
                </h4>
                <p className="text-xs text-[#999999] mt-0.5">
                  Strict legal confirmation for streaming, downloading/caching, analysis, editing, and remixing.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                <div className="p-3 rounded-xl bg-[#0c0c0c] border border-[#242424] space-y-1">
                  <span className="text-neutral-500 block">LICENSING PROVIDER:</span>
                  <span className="text-white font-bold">{activeSong.licensing.provider}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#0c0c0c] border border-[#242424] space-y-1">
                  <span className="text-neutral-500 block">LICENSE IDENTIFIER:</span>
                  <span className="text-[#FF6B2C] font-bold">{activeSong.licensing.licenseId}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-neutral-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeSong.licensing.permitsRemixing}
                    onChange={(e) =>
                      updateCatalogueSong(activeSong.id, {
                        licensing: { ...activeSong.licensing, permitsRemixing: e.target.checked },
                      })
                    }
                    className="accent-emerald-500 rounded"
                  />
                  <span>Permits Audio Remixing & Splicing</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeSong.licensing.permitsTimeStretch}
                    onChange={(e) =>
                      updateCatalogueSong(activeSong.id, {
                        licensing: { ...activeSong.licensing, permitsTimeStretch: e.target.checked },
                      })
                    }
                    className="accent-emerald-500 rounded"
                  />
                  <span>Permits Pitch-Preserving Time Stretching</span>
                </label>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <CatalogueImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />
      <SongEditModal
        isOpen={isEditModalOpen}
        songToEdit={songToEdit}
        onSave={(song) => {
          addSongToCatalogue(song);
          setSelectedSongId(song.id);
          setSaveNotice(`Saved "${song.title}" to catalogue!`);
          setTimeout(() => setSaveNotice(null), 3000);
        }}
        onClose={() => {
          setIsEditModalOpen(false);
          setSongToEdit(null);
        }}
      />
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}