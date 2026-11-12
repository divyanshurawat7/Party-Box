export type SongSectionType = 'intro' | 'verse' | 'hook' | 'chorus' | 'bridge' | 'outro';

export interface SongSection {
  id: string;
  type: SongSectionType;
  label: string;
  startTime: number; // in seconds
  endTime: number;   // in seconds
  energyLevel: number; // 0.0 to 1.0
  isVerifiedHook?: boolean;
  notes?: string;
}

export interface BeatGrid {
  bpm: number;
  firstBeatOffset: number; // in seconds
  timeSignature: [number, number]; // e.g. [4, 4]
  beatPositions: number[]; // beat timestamps
  phraseStarts: number[]; // 8-bar or 16-bar phrase timestamps
}

export interface LicensingMetadata {
  provider: 'Demo & Royalty-Free Archive' | 'Hoopr B2B API' | 'Direct Label License' | 'Studio Stems' | 'Custom Catalogue Import';
  licenseId: string;
  territory: string;
  permitsRemixing: boolean;
  permitsTimeStretch: boolean;
  permitsCaching: boolean;
  interactiveStreamingAllowed: boolean;
  status: 'verified' | 'pending' | 'restricted';
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  subGenre?: string;
  mood: string;
  language: string;
  duration: number; // in seconds
  bpm: number;
  musicalKey: string; // e.g. "Am", "8A", "F#m"
  camelotKey: string; // e.g. "8A"
  energy: number; // 0.0 to 1.0
  artworkUrl: string;
  audioUrl?: string; // audio source when permitted
  synthRecipe?: {
    bassFreq: number;
    leadFreq: number;
    drumPattern: string;
    chordProgression: number[];
  };
  sections: SongSection[];
  beatGrid: BeatGrid;
  licensing: LicensingMetadata;
}

/**
 * Excel / CSV Catalogue Schema (Required 22 Columns)
 */
export interface CatalogueSpreadsheetRow {
  song_id: string;
  title: string;
  artist: string;
  album: string;
  language: string;
  genre: string;
  bpm: number | string;
  musical_key: string;
  energy: number | string;
  audio_asset_reference: string;
  hook_start: number | string;
  hook_end: number | string;
  verse_start: number | string;
  verse_end: number | string;
  chorus_start: number | string;
  chorus_end: number | string;
  outro_start: number | string;
  outro_end: number | string;
  licensing_status: string;
  processing_permission: string | boolean;
  remix_permission: string | boolean;
  is_verified: string | boolean;
}

export interface MusicSourceProviderInfo {
  id: 'custom_licensed' | 'spotify' | 'youtube_music';
  name: string;
  category: 'Full DJ Audio Mixing' | 'Metadata & Playlist Import Only' | 'Unsupported for AI DJ';
  isAudioMixingSupported: boolean;
  isMetadataSupported: boolean;
  isPlaylistImportSupported: boolean;
  legalStatus: string;
  technicalRoadblocks: string[];
}

export type MixStructure = 'hook-verse-hook' | 'hook-focused' | 'longer-sections';
export type MixEnergy = 'slow-build' | 'balanced' | 'high-energy' | 'maximum-party';
export type MixingStyle = 'beat-match' | 'smooth-crossfade' | 'advanced-dj';

export interface MixConfiguration {
  structure: MixStructure;
  energy: MixEnergy;
  mixingStyle: MixingStyle;
  transitionBars: number; // 4, 8, or 16 bars
  optimizeOrder: boolean; // default false - preserve user queue
}

export type TransitionStatus =
  | 'IDLE'
  | 'ANALYSING'
  | 'PREPARING NEXT TRACK'
  | 'BEAT MATCHING'
  | 'TRANSITIONING'
  | 'PLAYING';

export interface PlannedSectionTransition {
  id: string;
  songId: string;
  songTitle: string;
  artist: string;
  section: SongSection;
  deck: 'A' | 'B';
  targetBpm: number;
  pitchShiftRatio: number;
  playStartTime: number;
  playDuration: number;
  transitionDuration: number;
  eqAutomation?: {
    lowCut: boolean;
    highPassSweep: boolean;
  };
}

export interface DJMixPlan {
  sessionId: string;
  createdAt: string;
  songs: Song[];
  plannedSegments: PlannedSectionTransition[];
  totalEstimatedDuration: number;
  config: MixConfiguration;
  bpmCurve: { timestamp: number; bpm: number }[];
}
