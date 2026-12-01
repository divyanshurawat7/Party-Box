'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FolderPlus,
  Music,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { DeckId, FolderImportSummary, LibraryTrack } from '@/lib/types/dj';
import { formatTime } from './DeckPanel';

export interface ActiveImportProgress {
  isImporting: boolean;
  folderName: string;
  totalDiscovered: number;
  processedCount: number;
  currentFileName: string;
  currentFileProgress: number;
  importedCount: number;
  skippedCount: number;
  failedCount: number;
}

interface MusicLibrarySidebarProps {
  tracks: LibraryTrack[];
  loading: boolean;
  isOpen: boolean;
  importProgress: ActiveImportProgress | null;
  lastSummary: FolderImportSummary | null;
  onDismissSummary: () => void;
  onImportFolderClick: () => void;
  onLoadTrack: (deckId: DeckId, track: LibraryTrack) => void;
  onDeleteTrack: (trackId: string) => Promise<void>;
}

export function MusicLibrarySidebar({
  tracks,
  loading,
  isOpen,
  importProgress,
  lastSummary,
  onDismissSummary,
  onImportFolderClick,
  onLoadTrack,
  onDeleteTrack,
}: MusicLibrarySidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'alpha'>('recent');
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const visibleTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? tracks.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.artist.toLowerCase().includes(q) ||
            t.originalFilename.toLowerCase().includes(q)
        )
      : tracks;

    return [...filtered].sort((a, b) => {
      if (sortBy === 'alpha') {
        return a.title.localeCompare(b.title);
      }
      return new Date(b.importedAt).getTime() - new Date(a.importedAt).getTime();
    });
  }, [tracks, searchQuery, sortBy]);

  if (!isOpen) return null;

  const handleConfirmDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteTrack(id);
      if (selectedTrackId === id) setSelectedTrackId(null);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <aside
      data-testid="music-library-panel"
      aria-label="Music Library"
      className="w-full xl:w-[310px] 2xl:w-[340px] shrink-0 rounded-xl hardware-chassis border border-white/[0.08] flex flex-col max-h-[420px] xl:max-h-[calc(100vh-84px)] xl:h-[calc(100vh-84px)] overflow-hidden"
    >
      {/* Library Header */}
      <div className="p-3.5 border-b border-white/[0.07] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-mono text-xs font-bold tracking-[0.18em] text-[#e2e8f0] uppercase">
              TRACK BROWSER
            </h2>
            <p className="text-[11px] font-mono text-[#6e7785]">
              {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'} stored
            </p>
          </div>
          <button
            type="button"
            onClick={onImportFolderClick}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hw-button text-[#e2e8f0] hover:text-white text-[10px] font-mono font-semibold uppercase tracking-wider"
          >
            <FolderPlus className="h-3.5 w-3.5 text-[#38bdf8]" />
            <span>Import Folder</span>
          </button>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="h-3.5 w-3.5 text-[#64748b] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title or artist..."
              aria-label="Search music library"
              className="w-full rounded-lg bg-[#080a0d] border border-white/[0.08] pl-8 pr-2.5 py-1.5 text-xs text-[#f1f5f9] placeholder:text-[#5b6472] focus:border-[#38bdf8]/70 focus:outline-none"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'recent' | 'alpha')}
            aria-label="Sort music library"
            className="rounded-lg bg-[#080a0d] border border-white/[0.08] px-2 py-1.5 text-[11px] font-mono text-[#cbd5e1] focus:border-[#38bdf8]/70 focus:outline-none"
          >
            <option value="recent">Recent</option>
            <option value="alpha">A–Z</option>
          </select>
        </div>
      </div>

      {/* Active Import Progress */}
      {importProgress && importProgress.isImporting && (
        <div
          data-testid="folder-import-progress"
          className="p-3 bg-[#0c1118] border-b border-[#38bdf8]/25 space-y-1.5 text-xs font-mono"
        >
          <div className="flex items-center justify-between text-[#f1f5f9] font-semibold">
            <span className="truncate">Folder: {importProgress.folderName}</span>
            <span>
              {importProgress.processedCount}/{importProgress.totalDiscovered}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#1a202c] overflow-hidden">
            <div
              className="h-full bg-[#38bdf8] transition-all duration-150"
              style={{
                width: `${
                  importProgress.totalDiscovered > 0
                    ? Math.round(
                        ((importProgress.processedCount +
                          importProgress.currentFileProgress / 100) /
                          importProgress.totalDiscovered) *
                          100
                      )
                    : 0
                }%`,
              }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#94a3b8]">
            <span className="truncate pr-2">
              {importProgress.currentFileName || 'Scanning...'}
            </span>
            <span>{importProgress.currentFileProgress}%</span>
          </div>
          <div className="text-[10px] text-[#6e7785]">
            Imported: {importProgress.importedCount} • Skipped:{' '}
            {importProgress.skippedCount} • Failed: {importProgress.failedCount}
          </div>
        </div>
      )}

      {/* Finished Import Summary */}
      {lastSummary && !importProgress?.isImporting && (
        <div
          data-testid="folder-import-summary"
          className="p-3 bg-[#0c0f14] border-b border-white/[0.07] space-y-1 text-xs font-mono"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Folder: {lastSummary.folderName}</span>
            </div>
            <button
              type="button"
              onClick={onDismissSummary}
              aria-label="Dismiss import summary"
              className="text-[#6e7785] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="text-[11px] text-[#cbd5e1]">
            Found: {lastSummary.totalDiscovered} audio{' '}
            {lastSummary.totalDiscovered === 1 ? 'file' : 'files'}
          </p>
          <p className="text-[10px] text-[#8b94a3]">
            Imported: {lastSummary.importedCount} • Skipped:{' '}
            {lastSummary.skippedCount} • Failed: {lastSummary.failedCount}
          </p>
          {(lastSummary.skippedFiles.length > 0 ||
            lastSummary.failedFiles.length > 0) && (
            <details className="text-[10px] text-[#8b94a3] pt-1">
              <summary className="cursor-pointer hover:text-white">
                View skipped / failed details
              </summary>
              <ul className="mt-1 space-y-1 max-h-24 overflow-y-auto">
                {lastSummary.skippedFiles.map((item, idx) => (
                  <li key={`skip-${idx}`} className="truncate text-slate-300">
                    Skipped: {item.filename} — {item.reason}
                  </li>
                ))}
                {lastSummary.failedFiles.map((item, idx) => (
                  <li key={`fail-${idx}`} className="truncate text-red-400">
                    Failed: {item.filename} — {item.reason}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}

      {/* Scrollable Track List */}
      <div className="flex-1 overflow-y-auto divide-y divide-white/[0.05]">
        {loading ? (
          <div className="p-8 text-center text-xs font-mono text-[#6e7785]">
            Loading library...
          </div>
        ) : visibleTracks.length === 0 ? (
          <div className="p-8 text-center space-y-2.5">
            <Music className="h-7 w-7 text-[#3b4250] mx-auto" />
            <div className="space-y-1">
              <p className="text-xs font-mono uppercase tracking-wider text-[#cbd5e1]">
                {tracks.length === 0 ? 'Library Empty' : 'No Matching Songs'}
              </p>
              <p className="text-xs text-[#6e7785]">
                {tracks.length === 0
                  ? 'Import a music folder to start mixing.'
                  : 'Try another search term.'}
              </p>
            </div>
          </div>
        ) : (
          visibleTracks.map((track) => {
            const isSelected = selectedTrackId === track.id;
            const isConfirmingDelete = confirmDeleteId === track.id;

            return (
              <div
                key={track.id}
                data-testid="library-track-row"
                draggable={!track.missingFile}
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = 'copy';
                  e.dataTransfer.setData('application/x-partymode-track', track.id);
                  e.dataTransfer.setData('text/plain', track.id);
                }}
                onClick={() =>
                  setSelectedTrackId((prev) => (prev === track.id ? null : track.id))
                }
                className={`p-2.5 cursor-grab active:cursor-grabbing transition-colors ${
                  isSelected ? 'bg-[#1a1f27]' : 'hover:bg-[#141820]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {/* Track Artwork */}
                  <div className="h-9 w-9 rounded bg-[#0a0c10] border border-white/[0.08] overflow-hidden shrink-0 flex items-center justify-center">
                    {track.artworkUrl ? (
                      <img
                        src={track.artworkUrl}
                        alt={track.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Music className="h-4 w-4 text-[#525b68]" />
                    )}
                  </div>

                  {/* Metadata */}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#f1f5f9] truncate">
                      {track.title}
                    </p>
                    <p className="text-[11px] text-[#7c8594] truncate">
                      {track.artist || track.originalFilename}
                    </p>
                  </div>

                  {/* Duration & Format */}
                  <div className="text-right shrink-0 space-y-0.5 font-mono">
                    <div className="text-[11px] text-[#cbd5e1]">
                      {formatTime(track.duration)}
                    </div>
                    <div className="text-[9px] text-[#64748b]">{track.format}</div>
                  </div>
                </div>

                {track.missingFile && (
                  <p className="mt-1.5 text-[10px] font-mono text-red-400">
                    Managed audio file missing on disk
                  </p>
                )}

                {/* Click-to-Load Deck A / Deck B + Delete with Confirmation */}
                {isSelected && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-2 pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2"
                  >
                    {isConfirmingDelete ? (
                      <div className="flex items-center justify-between w-full gap-2 text-[11px] font-mono">
                        <span className="text-red-300 truncate">
                          Delete from library?
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={deletingId === track.id}
                            onClick={() => void handleConfirmDelete(track.id)}
                            className="px-2 py-0.5 rounded bg-red-600 hover:bg-red-500 text-white text-[10px] font-bold"
                          >
                            {deletingId === track.id ? '...' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-0.5 rounded hw-button text-[#cbd5e1] text-[10px]"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={track.missingFile}
                            onClick={() => onLoadTrack('A', track)}
                            className="px-2.5 py-1 rounded hw-button text-[#e2e8f0] hover:text-white hover:border-[#38bdf8]/60 font-mono text-[10px] font-semibold uppercase tracking-wider disabled:opacity-40"
                          >
                            Load Deck A
                          </button>
                          <button
                            type="button"
                            disabled={track.missingFile}
                            onClick={() => onLoadTrack('B', track)}
                            className="px-2.5 py-1 rounded hw-button text-[#e2e8f0] hover:text-white hover:border-[#38bdf8]/60 font-mono text-[10px] font-semibold uppercase tracking-wider disabled:opacity-40"
                          >
                            Load Deck B
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(track.id)}
                          aria-label={`Delete ${track.title}`}
                          title="Remove from library"
                          className="p-1.5 rounded hw-button text-[#7c8594] hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
