'use client';

import React, { useState } from 'react';
import {
  X,
  Radio,
  Music,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ExternalLink,
  ShieldCheck,
  Disc3,
  Import,
  Sparkles,
} from 'lucide-react';
import { useDJ } from '@/context/DJContext';
import { SpotifyMetadataProvider, SpotifyPlaylistSummary } from '@/lib/music/SpotifyMetadataProvider';
import { YouTubeMusicProvider } from '@/lib/music/YouTubeMusicProvider';

interface MusicSourcesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MusicSourcesModal: React.FC<MusicSourcesModalProps> = ({ isOpen, onClose }) => {
  const { spotifySession, connectSpotify, disconnectSpotify, importSpotifyPlaylistToQueue } = useDJ();
  const [activeTab, setActiveTab] = useState<'spotify' | 'youtube' | 'custom'>('spotify');
  const [playlists, setPlaylists] = useState<SpotifyPlaylistSummary[]>([]);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState<boolean>(false);

  // Load playlists when Spotify is connected
  React.useEffect(() => {
    if (spotifySession.isConnected) {
      SpotifyMetadataProvider.getUserPlaylists().then(setPlaylists);
    }
  }, [spotifySession.isConnected]);

  if (!isOpen) return null;

  const handleImportPlaylist = async (playlistId: string) => {
    setIsImporting(true);
    setImportStatus(null);
    try {
      const res = await importSpotifyPlaylistToQueue(playlistId);
      setImportStatus(`Successfully matched & imported ${res.matchedCount} of ${res.importedCount} tracks into your DJ queue!`);
    } catch {
      setImportStatus('Error importing playlist tracks.');
    } finally {
      setIsImporting(false);
    }
  };

  const ytInfo = YouTubeMusicProvider.getProviderInfo();
  const spInfo = SpotifyMetadataProvider.getProviderInfo();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-3xl rounded-2xl bg-[#141414] border border-[#262626] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#222222] bg-[#111111]">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#1a1a1a] border border-[#2c2c2c] flex items-center justify-center text-[#FF6B2C]">
              <Radio className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white uppercase tracking-wider">
                Music Source Integration & Fallback Strategy
              </h2>
              <p className="text-xs text-neutral-400">
                Official API investigations, legal compliance audits, and custom catalogue controls.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg bg-[#1c1c1c] hover:bg-[#252525] flex items-center justify-center text-neutral-400 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#222222] bg-[#0d0d0d] px-6 gap-2">
          <button
            onClick={() => setActiveTab('spotify')}
            className={`py-3 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'spotify'
                ? 'border-[#1DB954] text-[#1DB954]'
                : 'border-transparent text-neutral-400 hover:text-white'
            }`}
          >
            <span>Priority 1: Spotify API</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-neutral-800 text-neutral-300">
              Metadata Only
            </span>
          </button>

          <button
            onClick={() => setActiveTab('youtube')}
            className={`py-3 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'youtube'
                ? 'border-red-500 text-red-500'
                : 'border-transparent text-neutral-400 hover:text-white'
            }`}
          >
            <span>Priority 2: YouTube Music</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-red-950/60 text-red-400">
              Unsupported
            </span>
          </button>

          <button
            onClick={() => setActiveTab('custom')}
            className={`py-3 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'custom'
                ? 'border-[#FF6B2C] text-[#FF6B2C]'
                : 'border-transparent text-neutral-400 hover:text-white'
            }`}
          >
            <span>Priority 3: Custom Licensed</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#FF6B2C]/20 text-[#FF6B2C]">
              Full AI DJ Engine
            </span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* TAB 1: SPOTIFY */}
          {activeTab === 'spotify' && (
            <div className="space-y-6">
              {/* Policy Warning Alert */}
              <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-600/40 text-amber-200 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-amber-400">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Spotify Developer Policy Notice (§3.4 & Section IV.1)</span>
                </div>
                <p className="leading-relaxed">
                  Spotify strictly prohibits mixing, remixing, time-stretching, and overlapping Spotify audio content. Widevine DRM prevents Web Audio API AudioNode routing.
                  PARTYMODE officially utilizes Spotify <strong>strictly for playlist and metadata import</strong>, matching your track titles to our authorized licensed DJ stems for mixing.
                </p>
              </div>

              {/* Account Connection State */}
              <div className="p-5 rounded-2xl bg-[#171717] border border-[#262626] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-[#1DB954]/10 border border-[#1DB954]/30 flex items-center justify-center text-[#1DB954]">
                    <Music className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Spotify Account Connection</h3>
                    <p className="text-xs text-neutral-400">
                      {spotifySession.isConnected
                        ? `Connected as ${spotifySession.displayName} (${spotifySession.email})`
                        : 'Connect your Spotify account to import playlists and tracks.'}
                    </p>
                  </div>
                </div>

                {spotifySession.isConnected ? (
                  <button
                    onClick={disconnectSpotify}
                    className="px-4 py-2 rounded-xl bg-[#222222] border border-[#333333] hover:border-red-500 text-xs font-semibold text-neutral-300 hover:text-red-400 transition-colors"
                  >
                    Disconnect Account
                  </button>
                ) : (
                  <button
                    onClick={connectSpotify}
                    className="px-5 py-2.5 rounded-xl bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold text-xs transition-colors flex items-center gap-2"
                  >
                    <span>Connect with Spotify</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* User Playlists (if connected) */}
              {spotifySession.isConnected && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-mono uppercase text-neutral-400 font-bold">
                      Your Spotify Playlists
                    </h4>
                    {importStatus && (
                      <span className="text-xs font-mono text-emerald-400">{importStatus}</span>
                    )}
                  </div>

                  <div className="space-y-2">
                    {playlists.map((pl) => (
                      <div
                        key={pl.id}
                        className="p-3 rounded-xl bg-[#171717] border border-[#262626] flex items-center justify-between hover:border-[#1DB954]/50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={pl.coverUrl}
                            alt={pl.name}
                            className="h-12 w-12 rounded-lg object-cover"
                          />
                          <div>
                            <h5 className="text-xs font-bold text-white">{pl.name}</h5>
                            <p className="text-[11px] text-neutral-400">
                              {pl.trackCount} tracks • By {pl.owner}
                            </p>
                          </div>
                        </div>

                        <button
                          disabled={isImporting}
                          onClick={() => handleImportPlaylist(pl.id)}
                          className="px-3.5 py-1.5 rounded-lg bg-[#222222] hover:bg-[#1DB954] hover:text-black text-white text-xs font-bold transition-all flex items-center gap-1.5 disabled:opacity-40"
                        >
                          <Import className="h-3.5 w-3.5" />
                          <span>Import to Queue</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: YOUTUBE MUSIC */}
          {activeTab === 'youtube' && (
            <div className="space-y-6">
              {/* Formal Rejection Banner */}
              <div className="p-4 rounded-xl bg-red-950/30 border border-red-600/40 text-red-200 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-red-400 text-sm">
                  <XCircle className="h-5 w-5" />
                  <span>Official Integration Status: UNSUPPORTED for AI DJ Mixing</span>
                </div>
                <p className="leading-relaxed">
                  Following strict legal compliance guidelines, YouTube Music cannot be used as an audio source for PARTYMODE's automatic continuous DJ mixing engine.
                </p>
              </div>

              {/* Technical & Legal Audit Details */}
              <div className="p-5 rounded-2xl bg-[#171717] border border-[#262626] space-y-4">
                <h4 className="text-xs font-mono uppercase text-[#FF6B2C] font-bold">
                  Technical & Policy Audit Findings
                </h4>

                <div className="space-y-3 text-xs">
                  {ytInfo.technicalRoadblocks.map((block, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-neutral-300">
                      <span className="text-red-400 font-bold shrink-0">✕</span>
                      <span>{block}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#262626] text-xs text-neutral-400 leading-relaxed">
                  <strong>Decision:</strong> Rather than using unofficial scrapers (e.g. yt-dlp) or violating YouTube's Terms of Service, PARTYMODE falls back to <strong>Priority 3: Custom Licensed Music Catalogue</strong>, ensuring 100% legal compliance and true Web Audio API dual-deck control.
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CUSTOM LICENSED CATALOGUE */}
          {activeTab === 'custom' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-600/40 text-emerald-200 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-emerald-400 text-sm">
                  <CheckCircle2 className="h-5 w-5" />
                  <span>The Recommended Path: 100% Compliant & Capable</span>
                </div>
                <p className="leading-relaxed">
                  Our custom catalogue architecture ensures explicit permissions for streaming, time-stretching, BPM synchronization, and hook transitions. The user selects every song.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#171717] border border-[#262626] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <ShieldCheck className="h-4 w-4 text-[#FF6B2C]" />
                    <span>Explicit Audio Rights</span>
                  </div>
                  <p className="text-xs text-neutral-400">
                    Full authorization for dual-deck DSP mixing, 3-band EQ filtering, and equal-power crossfading.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#171717] border border-[#262626] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Sparkles className="h-4 w-4 text-[#FF6B2C]" />
                    <span>Hook Verification System</span>
                  </div>
                  <p className="text-xs text-neutral-400">
                    Human-in-the-loop timestamp verification for hooks and verses, ensuring peak dancefloor energy.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#222222] bg-[#111111] flex items-center justify-between">
          <span className="text-xs font-mono text-neutral-500">
            PARTYMODE Architecture Core: You Select The Songs. We Mix Them.
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#222222] hover:bg-[#2c2c2c] text-white text-xs font-bold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
