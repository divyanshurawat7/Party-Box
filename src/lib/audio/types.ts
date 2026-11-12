import { Song, SongSection } from '../types/music';

export type DeckId = 'A' | 'B';

export type DeckStatus = 'empty' | 'loading' | 'ready' | 'playing' | 'paused' | 'cued';

export interface EQState {
  high: number; // -12dB to +12dB (0dB default)
  mid: number;  // -12dB to +12dB
  low: number;  // -12dB to +12dB
}

export interface DeckState {
  id: DeckId;
  song: Song | null;
  activeSection: SongSection | null;
  status: DeckStatus;
  currentTime: number;
  duration: number;
  bpm: number;
  effectiveBpm: number;
  pitchShiftRatio: number;
  volume: number;
  eq: EQState;
  isMuted: boolean;
}

export interface TransitionState {
  status: 'IDLE' | 'ANALYSING' | 'PREPARING NEXT TRACK' | 'BEAT MATCHING' | 'TRANSITIONING' | 'PLAYING';
  progress: number; // 0.0 to 1.0
  activeDeck: DeckId;
  incomingDeck: DeckId;
  timeRemainingSec: number;
  transitionDurationSec: number;
  beatMatched: boolean;
  phraseAligned: boolean;
}

