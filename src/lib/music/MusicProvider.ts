import { Song } from '../types/music';

export interface IMusicProvider {
  name: string;
  isLicensedForRemixing: boolean;
  getSong(id: string): Promise<Song | null>;
  search(query: string, options?: Record<string, unknown>): Promise<Song[]>;
  verifyRights(songId: string): Promise<{
    allowedForRemix: boolean;
    allowedForTimeStretch: boolean;
    termsNotes: string;
  }>;
}

export interface SpotifyMetadataTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  isrc?: string;
  durationMs: number;
}

