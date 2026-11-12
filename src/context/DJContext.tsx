'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Song, MixConfiguration, DJMixPlan } from '@/lib/types/music';
import { DeckState, TransitionState, DeckId } from '@/lib/audio/types';
import { AudioEngine } from '@/lib/audio/AudioEngine';
import { MixPlanner } from '@/lib/ai/MixPlanner';
import { DEMO_SONGS } from '@/lib/music/DemoMusicProvider';
import { AuthService, UserAccount, UserRole } from '@/lib/auth/AuthService';

interface DJContextType {
  // Authentication & Role
  currentUser: UserAccount | null;
  login: (email: string, pass: string) => void;
  register: (username: string, email: string, pass: string, role?: UserRole) => void;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  isAdmin: boolean;

  // Catalogue Management (Manual Song CRUD)
  catalogue: Song[];
  addSongToCatalogue: (song: Song) => void;
  updateCatalogueSong: (songId: string, partial: Partial<Song>) => void;
  deleteSongFromCatalogue: (songId: string) => void;
  bulkImportCatalogue: (songs: Song[]) => void;

  // User-Selected DJ Queue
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

  // DJ Mix Session & Playback
  currentPlan: DJMixPlan | null;
  isPlaying: boolean;
  deckA: DeckState | null;
  deckB: DeckState | null;
  transitionState: TransitionState;
  crossfader: number;
  masterVolume: number;

  // Engine Actions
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
  optimizeOrder: false, // PRESERVE USER QUEUE ORDER STRICTLY BY DEFAULT
};

const DJContext = createContext<DJContextType | undefined>(undefined);

export const DJProvider = ({ children }: { children: ReactNode }) => {
  // Authentication State
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);

  // Master Catalogue State (Persisted in localStorage with DEMO_SONGS as baseline)
  const [catalogue, setCatalogue] = useState<Song[]>(DEMO_SONGS);

  // User-Selected Queue State
  const [queue, setQueue] = useState<Song[]>([
    DEMO_SONGS[0],
    DEMO_SONGS[1],
    DEMO_SONGS[3],
    DEMO_SONGS[7],
    DEMO_SONGS[5],
  ]);

  const [config, setConfig] = useState<MixConfiguration>(DEFAULT_CONFIG);
  const [currentPlan, setCurrentPlan] = useState<DJMixPlan | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [deckA, setDeckA] = useState<DeckState | null>(null);
  const [deckB, setDeckB] = useState<DeckState | null>(null);
  const [crossfader, setCrossfader] = useState<number>(0.0);
  const [masterVolume, setMasterVol] = useState<number>(0.9);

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

  // Load auth and persisted catalogue on mount
  useEffect(() => {
    let user = AuthService.getCurrentUser();
    if (!user && typeof window !== 'undefined') {
      try {
        const res = AuthService.login('admin@partymode.fm', 'admin123');
        user = res.user;
      } catch {
        // ignore
      }
    }
    setCurrentUser(user);

    if (typeof window !== 'undefined') {
      const storedCatalogue = localStorage.getItem('partymode_catalogue');
      if (storedCatalogue) {
        try {
          const parsed = JSON.parse(storedCatalogue);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setCatalogue(parsed);
          }
        } catch {
          // ignore
        }
      }
    }
  }, []);

  // Save catalogue updates to localStorage
  const saveCatalogue = (updated: Song[]) => {
    setCatalogue(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('partymode_catalogue', JSON.stringify(updated));
    }
  };

  // Auth Actions
  const login = useCallback((email: string, pass: string) => {
    const { user } = AuthService.login(email, pass);
    setCurrentUser(user);
  }, []);

  const register = useCallback((username: string, email: string, pass: string, role: UserRole = 'user') => {
    const { user } = AuthService.register(username, email, pass, role);
    setCurrentUser(user);
  }, []);

  const logout = useCallback(() => {
    AuthService.logout();
    setCurrentUser(null);
  }, []);

  const switchRole = useCallback((role: UserRole) => {
    const updated = AuthService.switchRole(role);
    setCurrentUser(updated);
  }, []);

  const isAdmin = currentUser?.role === 'admin';

  // Catalogue Actions
  const addSongToCatalogue = useCallback((song: Song) => {
    setCatalogue((prev) => {
      const updated = [song, ...prev.filter((s) => s.id !== song.id)];
      saveCatalogue(updated);
      return updated;
    });
  }, []);

  const updateCatalogueSong = useCallback((songId: string, partial: Partial<Song>) => {
    setCatalogue((prev) => {
      const updated = prev.map((s) => (s.id === songId ? { ...s, ...partial } : s));
      saveCatalogue(updated);
      return updated;
    });

    setQueue((prev) =>
      prev.map((s) => (s.id === songId ? { ...s, ...partial } : s))
    );
  }, []);

  const deleteSongFromCatalogue = useCallback((songId: string) => {
    setCatalogue((prev) => {
      const updated = prev.filter((s) => s.id !== songId);
      saveCatalogue(updated);
      return updated;
    });

    setQueue((prev) => prev.filter((s) => s.id !== songId));
  }, []);

  const bulkImportCatalogue = useCallback((songs: Song[]) => {
    setCatalogue((prev) => {
      const existingIds = new Set(prev.map((s) => s.id));
      const fresh = songs.filter((s) => !existingIds.has(s.id));
      const updated = [...fresh, ...prev];
      saveCatalogue(updated);
      return updated;
    });
  }, []);

  // Queue Calculations & Actions
  const totalQueueDuration = queue.reduce((acc, song) => {
    if (config.structure === 'hook-focused') return acc + 30;
    if (config.structure === 'longer-sections') return acc + 120;
    return acc + 75; // Hook -> Verse -> Hook
  }, 0);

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
        currentUser,
        login,
        register,
        logout,
        switchRole,
        isAdmin,
        catalogue,
        addSongToCatalogue,
        updateCatalogueSong,
        deleteSongFromCatalogue,
        bulkImportCatalogue,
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
