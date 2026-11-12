'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Song, MixConfiguration, DJMixPlan } from '@/lib/types/music';
import { DeckState, TransitionState, DeckId } from '@/lib/audio/types';
import { AudioEngine } from '@/lib/audio/AudioEngine';
import { MixPlanner } from '@/lib/ai/MixPlanner';
import { DEMO_SONGS } from '@/lib/music/DemoMusicProvider';
import { SpotifyMetadataProvider, SpotifyUserSession } from '@/lib/music/SpotifyMetadataProvider';

interface DJContextType {
  // Catalogue state
  catalogue: Song[];
  addSongToCatalogue: (song: Song) => void;
  bulkImportCatalogue: (songs: Song[]) => void;
  updateCatalogueSong: (songId: string, partial: Partial<Song>) => void;

  // Queue state
  queue: Song[];
  addToQueue: (song: Song) => void;
  removeFromQueue: (songId: string) => void;
  moveQueueItem: (fromIndex: number, toIndex: number) => void;
  clearQueue: () => void;
  isInQueue: (songId: string) => boolean;
  totalQueueDuration: number;

  // Mix Configuration
  config: MixConfiguration;
  setConfig: React.Dispatch<React.SetStateAction<MixConfiguration>>;
  updateConfig: (partial: Partial<MixConfiguration>) => void;

  // Spotify metadata connection
  spotifySession: SpotifyUserSession;
  connectSpotify: () => void;
  disconnectSpotify: () => void;
  importSpotifyPlaylistToQueue: (playlistId: string) => Promise<{ importedCount: number; matchedCount: number }>;

  // DJ Mix Session & Playback
  currentPlan: DJMixPlan | null;
  isPlaying: boolean;
  deckA: DeckState | null;
  deckB: DeckState | null;
  transitionState: TransitionState;
  crossfader: number;
  masterVolume: number;

  // Actions
  startDJMix: () => Promise<void>;
  togglePlay: () => Promise<void>;
  skipNext: () => Promise<void>;
  skipPrevious: () => Promise<void>;
  triggerTransition: () => Promise<void>;
  setCrossfaderPosition: (pos: number) => void;
  setDeckEQ: (deckId: DeckId, high: number, mid: number, low: number) => void;
  setMasterVolume: (vol: number) => void;
}

const DEFAULT_CONFIG: MixConfiguration = {
  structure: 'hook-verse-hook',
  energy: 'high-energy',
  mixingStyle: 'beat-match',
  transitionBars: 8,
  optimizeOrder: false, // PRESERVE USER ORDER BY DEFAULT
};

const DJContext = createContext<DJContextType | undefined>(undefined);

export const DJProvider = ({ children }: { children: ReactNode }) => {
  // Master catalogue
  const [catalogue, setCatalogue] = useState<Song[]>(DEMO_SONGS);

  // Initial 5 user-selected tracks pre-queued for seamless first-play demo
  const [queue, setQueue] = useState<Song[]>([
    DEMO_SONGS[0], // Neon Nights Anthem (126 BPM, 8A)
    DEMO_SONGS[1], // Midnight Riviera (124 BPM, 9A)
    DEMO_SONGS[3], // Cyberpunk Tokyo 3AM (128 BPM, 7A)
    DEMO_SONGS[7], // Hyperdrive Festival (127 BPM, 11A)
    DEMO_SONGS[5], // Ibiza Sunset Chords (122 BPM, 8B)
  ]);

  const [config, setConfig] = useState<MixConfiguration>(DEFAULT_CONFIG);
  const [currentPlan, setCurrentPlan] = useState<DJMixPlan | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [deckA, setDeckA] = useState<DeckState | null>(null);
  const [deckB, setDeckB] = useState<DeckState | null>(null);
  const [crossfader, setCrossfader] = useState<number>(0.0);
  const [masterVolume, setMasterVol] = useState<number>(0.9);

  const [spotifySession, setSpotifySession] = useState<SpotifyUserSession>({ isConnected: false });

  const [transitionState, setTransitionState] = useState<TransitionState>({
    status: 'IDLE',
    progress: 0,
    activeDeck: 'A',
    incomingDeck: 'B',
    timeRemainingSec: 0,
    transitionDurationSec: 8,
    beatMatched: false,
    phraseAligned: false,
  });

  // Load Spotify session on mount
  useEffect(() => {
    setSpotifySession(SpotifyMetadataProvider.getSession());
  }, []);

  // Catalogue actions
  const addSongToCatalogue = useCallback((song: Song) => {
    setCatalogue((prev) => {
      if (prev.some((s) => s.id === song.id)) {
        return prev.map((s) => (s.id === song.id ? song : s));
      }
      return [song, ...prev];
    });
  }, []);

  const bulkImportCatalogue = useCallback((songs: Song[]) => {
    setCatalogue((prev) => {
      const existingIds = new Set(prev.map((s) => s.id));
      const fresh = songs.filter((s) => !existingIds.has(s.id));
      return [...fresh, ...prev];
    });
  }, []);

  const updateCatalogueSong = useCallback((songId: string, partial: Partial<Song>) => {
    setCatalogue((prev) =>
      prev.map((s) => (s.id === songId ? { ...s, ...partial } : s))
    );
    // Also sync queue if this song is queued
    setQueue((prev) =>
      prev.map((s) => (s.id === songId ? { ...s, ...partial } : s))
    );
  }, []);

  // Calculate total queue duration
  const totalQueueDuration = queue.reduce((acc, song) => {
    if (config.structure === 'hook-focused') return acc + 30;
    if (config.structure === 'longer-sections') return acc + 120;
    return acc + 75; // Hook -> Verse -> Hook
  }, 0);

  // Queue actions
  const addToQueue = useCallback((song: Song) => {
    setQueue((prev) => {
      if (prev.some((s) => s.id === song.id)) return prev;
      return [...prev, song];
    });
  }, []);

  const removeFromQueue = useCallback((songId: string) => {
    setQueue((prev) => prev.filter((s) => s.id !== songId));
  }, []);

  const moveQueueItem = useCallback((fromIndex: number, toIndex: number) => {
    setQueue((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  const clearQueue = useCallback(() => {
    setQueue([]);
  }, []);

  const isInQueue = useCallback((songId: string) => queue.some((s) => s.id === songId), [queue]);

  const updateConfig = useCallback((partial: Partial<MixConfiguration>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
  }, []);

  // Spotify integration
  const connectSpotify = useCallback(() => {
    const session = SpotifyMetadataProvider.connectAccount();
    setSpotifySession(session);
  }, []);

  const disconnectSpotify = useCallback(() => {
    const session = SpotifyMetadataProvider.disconnectAccount();
    setSpotifySession(session);
  }, []);

  const importSpotifyPlaylistToQueue = useCallback(
    async (playlistId: string) => {
      const importedTracks = await SpotifyMetadataProvider.importPlaylistTracks(playlistId, catalogue);
      let matchedCount = 0;

      importedTracks.forEach((t) => {
        if (t.matchedCatalogueSong) {
          addToQueue(t.matchedCatalogueSong);
          matchedCount++;
        }
      });

      return {
        importedCount: importedTracks.length,
        matchedCount,
      };
    },
    [catalogue, addToQueue]
  );

  // Audio Engine Lifecycle & Listeners
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const engine = AudioEngine.getInstance();
    engine.setListeners(
      (dA, dB) => {
        setDeckA(dA);
        setDeckB(dB);
      },
      (tState) => {
        setTransitionState(tState);
      }
    );
  }, []);

  const startDJMix = useCallback(async () => {
    if (queue.length === 0) return;
    const engine = AudioEngine.getInstance();
    await engine.init();

    // Generate Mix Plan strictly from user-selected songs
    const plan = MixPlanner.generateMixPlan(queue, config);
    setCurrentPlan(plan);
    engine.loadPlan(plan);

    await engine.play();
    setIsPlaying(true);
  }, [queue, config]);

  const togglePlay = useCallback(async () => {
    const engine = AudioEngine.getInstance();
    if (isPlaying) {
      engine.pause();
      setIsPlaying(false);
    } else {
      if (!currentPlan) {
        await startDJMix();
      } else {
        await engine.play();
        setIsPlaying(true);
      }
    }
  }, [isPlaying, currentPlan, startDJMix]);

  const skipNext = useCallback(async () => {
    const engine = AudioEngine.getInstance();
    await engine.skip();
  }, []);

  const skipPrevious = useCallback(async () => {
    const engine = AudioEngine.getInstance();
    await engine.previous();
  }, []);

  const triggerTransition = useCallback(async () => {
    const engine = AudioEngine.getInstance();
    await engine.triggerTransition(6);
  }, []);

  const setCrossfaderPosition = useCallback((pos: number) => {
    const engine = AudioEngine.getInstance();
    engine.setCrossfader(pos);
    setCrossfader(pos);
  }, []);

  const setDeckEQ = useCallback((deckId: DeckId, high: number, mid: number, low: number) => {
    const engine = AudioEngine.getInstance();
    engine.setDeckEQ(deckId, high, mid, low);
  }, []);

  const setMasterVolume = useCallback((vol: number) => {
    const engine = AudioEngine.getInstance();
    engine.setMasterVolume(vol);
    setMasterVol(vol);
  }, []);

  return (
    <DJContext.Provider
      value={{
        catalogue,
        addSongToCatalogue,
        bulkImportCatalogue,
        updateCatalogueSong,
        queue,
        addToQueue,
        removeFromQueue,
        moveQueueItem,
        clearQueue,
        isInQueue,
        totalQueueDuration,
        config,
        setConfig,
        updateConfig,
        spotifySession,
        connectSpotify,
        disconnectSpotify,
        importSpotifyPlaylistToQueue,
        currentPlan,
        isPlaying,
        deckA,
        deckB,
        transitionState,
        crossfader,
        masterVolume,
        startDJMix,
        togglePlay,
        skipNext,
        skipPrevious,
        triggerTransition,
        setCrossfaderPosition,
        setDeckEQ,
        setMasterVolume,
      }}
    >
      {children}
    </DJContext.Provider>
  );
};

export const useDJ = () => {
  const ctx = useContext(DJContext);
  if (!ctx) {
    throw new Error('useDJ must be used within a DJProvider');
  }
  return ctx;
};
