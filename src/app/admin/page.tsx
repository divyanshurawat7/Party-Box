'use client';

import React, { useState } from 'react';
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
} from 'lucide-react';
import { useDJ } from '@/context/DJContext';
import { Song, SongSection } from '@/lib/types/music';
import { AudioEngine } from '@/lib/audio/AudioEngine';
import { CatalogueImportModal } from '@/components/CatalogueImportModal';

export default function AdminPage() {
  const { catalogue, updateCatalogueSong } = useDJ();

  const [selectedSongId, setSelectedSongId] = useState<string>(catalogue[0]?.id || 'pm-track-01');
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [activePreviewSectionId, setActivePreviewSectionId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const activeSong = catalogue.find((s) => s.id === selectedSongId) || catalogue[0];

  const handleUpdateSong = (partial: Partial<Song>) => {
    updateCatalogueSong(selectedSongId, partial);
  };

  const handleUpdateSection = (sectionId: string, partial: Partial<SongSection>) => {
    if (!activeSong) return;
    const updatedSections = activeSong.sections.map((sec) =>
      sec.id === sectionId ? { ...sec, ...partial } : sec
    );
    handleUpdateSong({ sections: updatedSections });
  };

  const handlePreviewSection = async (sec: SongSection) => {
    const engine = AudioEngine.getInstance();
    if (activePreviewSectionId === sec.id) {
      engine.pause();
      setActivePreviewSectionId(null);
    } else {
      await engine.init();
      const deck = engine.getActiveDeck();
      if (deck && activeSong) {
        deck.loadTrack(activeSong, sec);
        deck.seek(sec.startTime);
        deck.play();
        setActivePreviewSectionId(sec.id);
      }
    }
  };

  const handleRunDSPAnalysis = async () => {
    setIsAnalyzing(true);
    setSaveNotice(null);

    // Simulate calling the Python DSP service
    setTimeout(() => {
      setIsAnalyzing(false);
      setSaveNotice('Automated DSP analysis complete: Suggested hook timestamps updated. Please listen and verify.');
    }, 1200);
  };

  const handleSave = () => {
    setSaveNotice('Verified hook timestamps & licensing compliance saved. Available immediately to DJ engine.');
    setTimeout(() => setSaveNotice(null), 3500);
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#222222] pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[#FF6B2C] mb-2 uppercase tracking-wider">
            <ShieldCheck className="h-4 w-4" />
            <span>Hook Identification System & Timestamp Administration</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight uppercase">
            Catalogue & Section Studio
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            Audit BPM, Camelot keys, listen to section previews, and verify hook drop points before songs enter the DJ engine.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#171717] border border-[#2e2e2e] hover:border-[#FF6B2C] text-xs font-semibold text-neutral-200 hover:text-white transition-all"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#FF6B2C]" />
            <span>Excel / CSV Catalogue</span>
          </button>

          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] text-white font-bold text-xs shadow-[0_0_15px_-3px_rgba(255,107,44,0.4)] hover:bg-[#ff7d45] transition-all"
          >
            <Save className="h-4 w-4" />
            <span>Save & Approve</span>
          </button>
        </div>
      </div>

      {/* Notice Banner */}
      {saveNotice && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/50 text-emerald-300 text-xs flex items-center gap-2 font-mono">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{saveNotice}</span>
        </div>
      )}

      {/* Hook Analysis Disclaimer Alert */}
      <div className="p-4 rounded-xl bg-[#171717] border border-[#262626] text-xs text-neutral-400 flex items-start gap-3">
        <Sparkles className="h-5 w-5 text-[#FF6B2C] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <strong className="text-white block">Automatic Analysis vs. Human DJ Hook Verification:</strong>
          <p className="leading-relaxed">
            Algorithmic peak detection and recurrence matrices suggest candidate section boundaries, but cannot guarantee identification of a track's true popular vocal hook. Administrators must listen to the section preview and click <strong>&quot;Verified Hook&quot;</strong> before the hook is prioritized by the hybrid DJ engine.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Song List */}
        <div className="lg:col-span-4 rounded-2xl bg-[#171717] border border-[#262626] p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#222222]">
            <span className="text-xs font-mono uppercase text-neutral-400 font-bold">
              Catalogue Tracks ({catalogue.length})
            </span>
            <span className="text-[10px] font-mono text-[#FF6B2C]">EXCEL SYNCED</span>
          </div>

          <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1">
            {catalogue.map((song) => {
              const isSelected = song.id === selectedSongId;
              const hasVerifiedHook = song.sections.some((s) => s.isVerifiedHook);

              return (
                <button
                  key={song.id}
                  onClick={() => setSelectedSongId(song.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-[#1e1713] border-[#FF6B2C] shadow-[0_0_15px_-3px_rgba(255,107,44,0.3)]'
                      : 'bg-[#141414] border-[#222222] hover:border-[#333333]'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <img
                      src={song.artworkUrl}
                      alt={song.title}
                      className="h-10 w-10 rounded-lg object-cover shrink-0"
                    />
                    <div className="truncate">
                      <h4 className="text-xs font-bold text-white truncate">{song.title}</h4>
                      <p className="text-[11px] text-neutral-400 truncate">{song.artist}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 pl-2">
                    <span className="text-[10px] font-mono font-bold text-[#FF6B2C] block">
                      {song.camelotKey} • {song.bpm}
                    </span>
                    <span
                      className={`text-[9px] font-mono font-semibold ${
                        hasVerifiedHook ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {hasVerifiedHook ? '✓ VERIFIED' : 'PENDING'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Track Inspector & Section Scrubber */}
        {activeSong && (
          <div className="lg:col-span-8 rounded-2xl bg-[#171717] border border-[#262626] p-6 space-y-6">
            {/* Track Info Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#242424]">
              <div className="flex items-center gap-4">
                <img
                  src={activeSong.artworkUrl}
                  alt={activeSong.title}
                  className="h-16 w-16 rounded-xl object-cover"
                />
                <div>
                  <h3 className="text-lg font-black text-white">{activeSong.title}</h3>
                  <p className="text-xs text-neutral-400">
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

              {/* Automatic Analysis Button */}
              <button
                disabled={isAnalyzing}
                onClick={handleRunDSPAnalysis}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#222222] hover:bg-[#2c2c2c] text-neutral-200 hover:text-white text-xs font-mono border border-[#333333] transition-colors disabled:opacity-40"
              >
                <Zap className={`h-3.5 w-3.5 text-[#FF6B2C] ${isAnalyzing ? 'animate-spin' : ''}`} />
                <span>{isAnalyzing ? 'Analyzing DSP...' : 'Run Auto Analysis'}</span>
              </button>
            </div>

            {/* Section Timestamp Editor with Preview Audio Loop */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                    Section Boundaries & Audible Hook Preview
                  </h4>
                  <p className="text-xs text-neutral-400">
                    Click the speaker/play icon to listen to each loop before saving.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {activeSong.sections.map((sec, idx) => {
                  const isPlayingSec = activePreviewSectionId === sec.id;
                  return (
                    <div
                      key={sec.id}
                      className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                        isPlayingSec
                          ? 'bg-[#1e1713] border-[#FF6B2C]'
                          : 'bg-[#141414] border-[#242424]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {/* Play section preview */}
                        <button
                          onClick={() => handlePreviewSection(sec)}
                          title="Listen to section loop"
                          className={`h-9 w-9 rounded-lg flex items-center justify-center transition-all ${
                            isPlayingSec
                              ? 'bg-[#FF6B2C] text-white shadow-[0_0_12px_rgba(255,107,44,0.6)]'
                              : 'bg-[#222222] text-neutral-300 hover:text-white hover:bg-[#2c2c2c]'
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
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#222222] text-[#FF6B2C] uppercase font-bold">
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
                          <span className="text-neutral-500">Start (s):</span>
                          <input
                            type="number"
                            value={sec.startTime}
                            onChange={(e) =>
                              handleUpdateSection(sec.id, { startTime: Number(e.target.value) })
                            }
                            className="w-16 rounded-lg bg-[#1c1c1c] border border-[#2e2e2e] px-2 py-1 text-white text-center text-xs font-mono"
                          />
                        </div>

                        <div className="flex items-center gap-1.5 text-xs font-mono">
                          <span className="text-neutral-500">End (s):</span>
                          <input
                            type="number"
                            value={sec.endTime}
                            onChange={(e) =>
                              handleUpdateSection(sec.id, { endTime: Number(e.target.value) })
                            }
                            className="w-16 rounded-lg bg-[#1c1c1c] border border-[#2e2e2e] px-2 py-1 text-white text-center text-xs font-mono"
                          />
                        </div>

                        <label className="flex items-center gap-1.5 text-xs font-mono text-neutral-300 cursor-pointer pl-1">
                          <input
                            type="checkbox"
                            checked={sec.isVerifiedHook || false}
                            onChange={(e) =>
                              handleUpdateSection(sec.id, { isVerifiedHook: e.target.checked })
                            }
                            className="accent-[#FF6B2C] h-4 w-4 rounded"
                          />
                          <span className="font-bold text-[#FF6B2C]">Verified Hook</span>
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Licensing & Rights Management */}
            <div className="pt-4 border-t border-[#242424] space-y-4">
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <FileCheck className="h-4 w-4 text-emerald-400" />
                  Licensing & Audio Processing Permissions
                </h4>
                <p className="text-xs text-neutral-400">
                  Strict legal confirmation for streaming, downloading/caching, analysis, editing, and remixing.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                <div className="p-3 rounded-xl bg-[#141414] border border-[#262626] space-y-1">
                  <span className="text-neutral-500 block">Licensing Provider:</span>
                  <span className="text-white font-bold">{activeSong.licensing.provider}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#141414] border border-[#262626] space-y-1">
                  <span className="text-neutral-500 block">License Identifier:</span>
                  <span className="text-[#FF6B2C] font-bold">{activeSong.licensing.licenseId}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeSong.licensing.permitsRemixing}
                    onChange={(e) =>
                      handleUpdateSong({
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
                      handleUpdateSong({
                        licensing: { ...activeSong.licensing, permitsTimeStretch: e.target.checked },
                      })
                    }
                    className="accent-emerald-500 rounded"
                  />
                  <span>Permits Pitch-Preserving Time Stretching</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeSong.licensing.interactiveStreamingAllowed}
                    onChange={(e) =>
                      handleUpdateSong({
                        licensing: {
                          ...activeSong.licensing,
                          interactiveStreamingAllowed: e.target.checked,
                        },
                      })
                    }
                    className="accent-emerald-500 rounded"
                  />
                  <span>Interactive Streaming Authorized</span>
                </label>
              </div>
            </div>
          </div>
        )}
      </div>

      <CatalogueImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />
    </div>
  );
}
