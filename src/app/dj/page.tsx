'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Disc3, FolderPlus, Library } from 'lucide-react';
import { DualDeckAudioEngine } from '@/lib/audio/DualDeckAudioEngine';
import { isSupportedAudioFilename } from '@/lib/audio/formats';
import type {
  DeckId,
  FolderImportSummary,
  ImportIssue,
  LibraryTrack,
} from '@/lib/types/dj';
import { DeckPanel } from '@/components/DeckPanel';
import { CentralMixer } from '@/components/CentralMixer';
import {
  type ActiveImportProgress,
  MusicLibrarySidebar,
} from '@/components/MusicLibrarySidebar';

const CROSSFADER_SESSION_KEY = 'partymode_session_crossfader';

function uploadSingleTrackWithProgress(
  file: File,
  relativePath: string | undefined,
  onProgress: (pct: number) => void
): Promise<{
  outcome: 'imported' | 'skipped' | 'failed';
  track?: LibraryTrack;
  reason?: string;
}> {
  return new Promise((resolve) => {
    const formData = new FormData();
    formData.append('audio', file);
    if (relativePath) {
      formData.append('relativePath', relativePath);
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/library/import', true);

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && ev.total > 0) {
        onProgress(Math.round((ev.loaded / ev.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}') as {
          status?: string;
          track?: LibraryTrack;
          reason?: string;
          error?: string;
        };
        if (xhr.status === 201 && data.track) {
          resolve({ outcome: 'imported', track: data.track });
        } else if (
          data.status === 'skipped_duplicate' ||
          data.status === 'skipped_unsupported'
        ) {
          resolve({
            outcome: 'skipped',
            track: data.track,
            reason: data.reason || 'Skipped',
          });
        } else {
          resolve({
            outcome: 'failed',
            reason: data.reason || data.error || `Failed (HTTP ${xhr.status})`,
          });
        }
      } catch {
        resolve({
          outcome: 'failed',
          reason: `Unexpected server response (HTTP ${xhr.status})`,
        });
      }
    };

    xhr.onerror = () => {
      resolve({ outcome: 'failed', reason: 'Network error during file upload.' });
    };

    xhr.send(formData);
  });
}

export default function DJConsolePage() {
  const engineRef = useRef<DualDeckAudioEngine | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);

  const [tracks, setTracks] = useState<LibraryTrack[]>([]);
  const [libraryLoading, setLibraryLoading] = useState(true);
  const [libraryOpen, setLibraryOpen] = useState(true);

  const [importProgress, setImportProgress] =
    useState<ActiveImportProgress | null>(null);
  const [lastSummary, setLastSummary] = useState<FolderImportSummary | null>(null);

  const getInitialCrossfader = () => {
    if (typeof window === 'undefined') return 0.5;
    const saved = window.sessionStorage.getItem(CROSSFADER_SESSION_KEY);
    const parsed = saved !== null ? Number(saved) : NaN;
    return Number.isFinite(parsed) ? Math.max(0, Math.min(1, parsed)) : 0.5;
  };

  if (!engineRef.current && typeof window !== 'undefined') {
    engineRef.current = new DualDeckAudioEngine(getInitialCrossfader());
  }

  const [snapshot, setSnapshot] = useState(() => {
    if (engineRef.current) return engineRef.current.getSnapshot();
    return {
      deckA: {
        id: 'A' as const,
        track: null,
        status: 'empty' as const,
        currentTime: 0,
        duration: 0,
        volume: 1,
        error: null,
      },
      deckB: {
        id: 'B' as const,
        track: null,
        status: 'empty' as const,
        currentTime: 0,
        duration: 0,
        volume: 1,
        error: null,
      },
      crossfader: 0.5,
      masterVolume: 0.9,
      gains: {
        crossfader: 0.5,
        crossfadeGainA: Math.cos(Math.PI / 4),
        crossfadeGainB: Math.sin(Math.PI / 4),
        deckVolumeA: 1,
        deckVolumeB: 1,
        masterVolume: 0.9,
      },
    };
  });

  useEffect(() => {
    const input = folderInputRef.current;
    if (input) {
      input.setAttribute('webkitdirectory', '');
      input.setAttribute('directory', '');
    }
  }, []);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    engine.startPolling();
    setSnapshot(engine.getSnapshot());
    const unsub = engine.subscribe(() => {
      setSnapshot(engine.getSnapshot());
    });

    return () => {
      unsub();
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const fetchLibrary = useCallback(async () => {
    setLibraryLoading(true);
    try {
      const res = await fetch('/api/library', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { tracks?: LibraryTrack[] };
        setTracks(Array.isArray(data.tracks) ? data.tracks : []);
      }
    } finally {
      setLibraryLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchLibrary();
  }, [fetchLibrary]);

  const handleTriggerFolderPicker = () => {
    if (importProgress?.isImporting) return;
    folderInputRef.current?.click();
  };

  const handleFolderSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const allFiles = Array.from(fileList);
    const firstRel = allFiles[0]?.webkitRelativePath || '';
    const folderName = firstRel.includes('/')
      ? firstRel.split('/')[0]
      : 'Selected Folder';

    const audioFiles: File[] = [];
    const skippedFiles: ImportIssue[] = [];
    const failedFiles: ImportIssue[] = [];

    for (const f of allFiles) {
      if (f.name.startsWith('.')) continue;
      if (isSupportedAudioFilename(f.name)) {
        audioFiles.push(f);
      } else {
        skippedFiles.push({
          filename: f.webkitRelativePath || f.name,
          reason: 'Unsupported file format',
        });
      }
    }

    let importedCount = 0;
    let skippedCount = skippedFiles.length;
    let failedCount = 0;

    setLastSummary(null);
    setLibraryOpen(true);

    setImportProgress({
      isImporting: true,
      folderName,
      totalDiscovered: audioFiles.length,
      processedCount: 0,
      currentFileName: audioFiles[0]?.name || '',
      currentFileProgress: 0,
      importedCount: 0,
      skippedCount,
      failedCount: 0,
    });

    for (let i = 0; i < audioFiles.length; i++) {
      const file = audioFiles[i];
      const relPath = file.webkitRelativePath || file.name;

      setImportProgress({
        isImporting: true,
        folderName,
        totalDiscovered: audioFiles.length,
        processedCount: i,
        currentFileName: file.name,
        currentFileProgress: 0,
        importedCount,
        skippedCount,
        failedCount,
      });

      const result = await uploadSingleTrackWithProgress(
        file,
        relPath,
        (pct) => {
          setImportProgress((prev) =>
            prev ? { ...prev, currentFileProgress: pct } : prev
          );
        }
      );

      if (result.outcome === 'imported' && result.track) {
        importedCount++;
        const importedTrack = result.track;
        setTracks((prev) => [
          importedTrack,
          ...prev.filter((t) => t.id !== importedTrack.id),
        ]);
      } else if (result.outcome === 'skipped') {
        skippedCount++;
        skippedFiles.push({
          filename: relPath,
          reason: result.reason || 'Duplicate or unsupported track',
        });
      } else {
        failedCount++;
        failedFiles.push({
          filename: relPath,
          reason: result.reason || 'Import failed',
        });
      }

      setImportProgress({
        isImporting: true,
        folderName,
        totalDiscovered: audioFiles.length,
        processedCount: i + 1,
        currentFileName: file.name,
        currentFileProgress: 100,
        importedCount,
        skippedCount,
        failedCount,
      });
    }

    setImportProgress(null);
    setLastSummary({
      folderName,
      totalDiscovered: audioFiles.length,
      importedCount,
      skippedCount,
      failedCount,
      skippedFiles,
      failedFiles,
      completedAt: new Date().toISOString(),
    });

    e.target.value = '';
    await fetchLibrary();
  };

  const handleLoadTrackToDeck = (deckId: DeckId, track: LibraryTrack) => {
    engineRef.current?.loadTrack(deckId, track);
  };

  const handleDropTrackOnDeck = (deckId: DeckId, trackId: string) => {
    const found = tracks.find((t) => t.id === trackId);
    if (found) {
      engineRef.current?.loadTrack(deckId, found);
    }
  };

  const handleDeleteTrack = async (trackId: string) => {
    const res = await fetch(`/api/library/${encodeURIComponent(trackId)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setTracks((prev) => prev.filter((t) => t.id !== trackId));
      const snap = engineRef.current?.getSnapshot();
      if (snap?.deckA.track?.id === trackId) engineRef.current?.eject('A');
      if (snap?.deckB.track?.id === trackId) engineRef.current?.eject('B');
    }
  };

  const handleCrossfaderChange = (pos: number) => {
    engineRef.current?.setCrossfader(pos);
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(CROSSFADER_SESSION_KEY, String(pos));
    }
  };

  const deckAPercent = Math.round(snapshot.gains.crossfadeGainA * 100);
  const deckBPercent = Math.round(snapshot.gains.crossfadeGainB * 100);

  return (
    <div className="min-h-screen bg-[#08090c] text-[#f1f5f9] flex flex-col">
      {/* Hidden native OS folder selector */}
      <input
        ref={folderInputRef}
        type="file"
        multiple
        onChange={handleFolderSelected}
        data-testid="folder-import-input"
        aria-label="Select music folder"
        className="hidden"
      />

      {/* Hardware Controller Top Bezel Bar */}
      <header className="h-14 px-4 sm:px-5 border-b border-white/[0.07] bg-[#0b0d11] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3.5">
          <div className="flex items-center gap-2">
            <Disc3 className="h-4 w-4 text-[#38bdf8]" />
            <span className="font-mono text-xs sm:text-sm font-bold tracking-[0.24em] text-[#f1f5f9] uppercase">
              PARTYMODE
            </span>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md hw-button text-[11px] font-mono text-[#cbd5e1] hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3 w-3" />
            <span className="hidden sm:inline">Back to Welcome</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={Boolean(importProgress?.isImporting)}
            onClick={handleTriggerFolderPicker}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#16202c] hover:bg-[#1c2b3c] border border-[#38bdf8]/45 hover:border-[#38bdf8] text-[#e0f2fe] text-[11px] font-mono font-bold uppercase tracking-wider shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-colors disabled:opacity-50"
          >
            <FolderPlus className="h-3.5 w-3.5 text-[#38bdf8]" />
            <span>IMPORT MUSIC FOLDER</span>
          </button>

          <button
            type="button"
            onClick={() => setLibraryOpen((open) => !open)}
            aria-expanded={libraryOpen}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-mono transition-colors ${
              libraryOpen
                ? 'bg-[#1a202b] border border-[#38bdf8]/45 text-white'
                : 'hw-button text-[#cbd5e1] hover:text-white'
            }`}
          >
            <Library className="h-3.5 w-3.5 text-[#94a3b8]" />
            <span>Music Library ({tracks.length})</span>
          </button>
        </div>
      </header>

      {/* Main DJ Hardware Chassis + Collapsible Track Browser */}
      <main className="flex-1 p-3 sm:p-4 flex flex-col xl:flex-row gap-4 max-w-[1680px] w-full mx-auto">
        {/* Physical Controller Surface: Deck A | Central Mixer | Deck B */}
        <div className="flex-1 min-w-0 rounded-2xl hardware-chassis border border-white/[0.08] p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_228px_minmax(0,1fr)] gap-3 sm:gap-4 items-stretch">
          <DeckPanel
            deckId="A"
            state={snapshot.deckA}
            mixPercent={deckAPercent}
            onPlay={() => void engineRef.current?.play('A')}
            onPause={() => engineRef.current?.pause('A')}
            onStop={() => engineRef.current?.stop('A')}
            onRestart={() => engineRef.current?.restart('A')}
            onSeek={(sec) => engineRef.current?.seek('A', sec)}
            onEject={() => engineRef.current?.eject('A')}
            onDropTrack={(trackId) => handleDropTrackOnDeck('A', trackId)}
            onRequestLoad={() => setLibraryOpen(true)}
          />

          <CentralMixer
            deckAVolume={snapshot.deckA.volume}
            deckBVolume={snapshot.deckB.volume}
            crossfader={snapshot.crossfader}
            masterVolume={snapshot.masterVolume}
            deckAPercent={deckAPercent}
            deckBPercent={deckBPercent}
            onDeckAVolumeChange={(vol) =>
              engineRef.current?.setDeckVolume('A', vol)
            }
            onDeckBVolumeChange={(vol) =>
              engineRef.current?.setDeckVolume('B', vol)
            }
            onCrossfaderChange={handleCrossfaderChange}
            onMasterVolumeChange={(vol) =>
              engineRef.current?.setMasterVolume(vol)
            }
          />

          <DeckPanel
            deckId="B"
            state={snapshot.deckB}
            mixPercent={deckBPercent}
            onPlay={() => void engineRef.current?.play('B')}
            onPause={() => engineRef.current?.pause('B')}
            onStop={() => engineRef.current?.stop('B')}
            onRestart={() => engineRef.current?.restart('B')}
            onSeek={(sec) => engineRef.current?.seek('B', sec)}
            onEject={() => engineRef.current?.eject('B')}
            onDropTrack={(trackId) => handleDropTrackOnDeck('B', trackId)}
            onRequestLoad={() => setLibraryOpen(true)}
          />
        </div>

        {/* Collapsible Music Library Rack */}
        <MusicLibrarySidebar
          tracks={tracks}
          loading={libraryLoading}
          isOpen={libraryOpen}
          importProgress={importProgress}
          lastSummary={lastSummary}
          onDismissSummary={() => setLastSummary(null)}
          onImportFolderClick={handleTriggerFolderPicker}
          onLoadTrack={handleLoadTrackToDeck}
          onDeleteTrack={handleDeleteTrack}
        />
      </main>
    </div>
  );
}
