export type SupportedAudioFormat =
  | 'MP3'
  | 'WAV'
  | 'FLAC'
  | 'M4A'
  | 'AAC'
  | 'OGG'
  | 'OPUS'
  | 'WEBM'
  | 'AIFF';

export interface LibraryTrack {
  id: string;
  originalFilename: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // seconds
  format: SupportedAudioFormat | string;
  fileSize: number; // bytes
  contentHash: string; // SHA-256 hex digest for duplicate detection
  relativePath?: string; // Subfolder path captured at import time
  storagePath: string; // Server-managed relative path e.g. audio/<id>.mp3
  audioUrl: string; // /api/library/media/audio/<filename>
  artworkPath?: string; // Server-managed relative path e.g. artwork/<id>.jpg
  artworkUrl?: string; // /api/library/media/artwork/<filename>
  importedAt: string; // ISO-8601 timestamp
  missingFile?: boolean; // Set at read time if managed audio file is missing on disk
}

export interface ImportIssue {
  filename: string;
  reason: string;
}

export interface FolderImportSummary {
  folderName: string;
  totalDiscovered: number;
  importedCount: number;
  skippedCount: number;
  failedCount: number;
  skippedFiles: ImportIssue[];
  failedFiles: ImportIssue[];
  completedAt: string;
}

export type DeckId = 'A' | 'B';

export type DeckStatus = 'empty' | 'loading' | 'ready' | 'playing' | 'paused' | 'error';

export interface DeckState {
  id: DeckId;
  track: LibraryTrack | null;
  status: DeckStatus;
  currentTime: number;
  duration: number;
  volume: number; // Independent deck gain (0.0 - 1.0)
  error: string | null;
}
