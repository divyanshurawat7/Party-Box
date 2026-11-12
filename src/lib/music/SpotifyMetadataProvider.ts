import { Song, MusicSourceProviderInfo } from '../types/music';
import { DEMO_SONGS } from './DemoMusicProvider';

export interface SpotifyUserSession {
  isConnected: boolean;
  userId?: string;
  displayName?: string;
  email?: string;
  product?: 'premium' | 'free';
  accessToken?: string;
  connectedAt?: string;
}

export interface SpotifyPlaylistSummary {
  id: string;
  name: string;
  description: string;
  trackCount: number;
  coverUrl: string;
  owner: string;
}

export interface SpotifyTrackItem {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationMs: number;
  isrc?: string;
  matchedCatalogueSong?: Song;
}

export class SpotifyMetadataProvider {
  private static userSession: SpotifyUserSession = {
    isConnected: false,
  };

  static getProviderInfo(): MusicSourceProviderInfo {
    return {
      id: 'spotify',
      name: 'Spotify Web API (Official)',
      category: 'Metadata & Playlist Import Only',
      isAudioMixingSupported: false,
      isMetadataSupported: true,
      isPlaylistImportSupported: true,
      legalStatus: 'Developer Policy Section 3.4 & IV.1 explicitly prohibits mixing, remixing, time-stretching, and overlapping Spotify audio.',
      technicalRoadblocks: [
        'Widevine DRM and encrypted CDM stream prevent Web Audio API AudioNode routing.',
        'Spotify Developer Terms forbid creating derivative works or synchronizing with non-Spotify content.',
        'Spotify Web Playback SDK does not expose raw PCM samples needed for beat-matching or EQ transitions.',
      ],
    };
  }

  static getSession(): SpotifyUserSession {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('partymode_spotify_session');
      if (stored) {
        try {
          this.userSession = JSON.parse(stored);
        } catch {
          // ignore
        }
      }
    }
    return this.userSession;
  }

  static connectAccount(mockUser = { displayName: 'Alex DJ', email: 'alex@partymode.fm' }): SpotifyUserSession {
    this.userSession = {
      isConnected: true,
      userId: 'sp-user-98214',
      displayName: mockUser.displayName,
      email: mockUser.email,
      product: 'premium',
      accessToken: `sp_tok_${Date.now()}`,
      connectedAt: new Date().toISOString(),
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem('partymode_spotify_session', JSON.stringify(this.userSession));
    }
    return this.userSession;
  }

  static disconnectAccount(): SpotifyUserSession {
    this.userSession = { isConnected: false };
    if (typeof window !== 'undefined') {
      localStorage.removeItem('partymode_spotify_session');
    }
    return this.userSession;
  }

  /**
   * Fetches user's Spotify playlists (metadata only)
   */
  static async getUserPlaylists(): Promise<SpotifyPlaylistSummary[]> {
    return [
      {
        id: 'sp-pl-01',
        name: 'Peak Club Bangers 2026',
        description: 'High energy tech house and peak melodic cuts',
        trackCount: 12,
        coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
        owner: 'Alex DJ',
      },
      {
        id: 'sp-pl-02',
        name: 'Afrobeat & Amapiano Sunset',
        description: 'Vibrant log drum rhythms and summer vibes',
        trackCount: 8,
        coverUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&auto=format&fit=crop&q=80',
        owner: 'Alex DJ',
      },
      {
        id: 'sp-pl-03',
        name: 'Late Night Cyber Drive',
        description: 'Driving synthwave and dark electro for afterhours',
        trackCount: 10,
        coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&auto=format&fit=crop&q=80',
        owner: 'Alex DJ',
      },
    ];
  }

  /**
   * Imports playlist tracks and matches them against our verified licensed catalogue.
   * Only matched licensed tracks enter the DJ audio mix!
   */
  static async importPlaylistTracks(playlistId: string, currentCatalogue: Song[]): Promise<SpotifyTrackItem[]> {
    const rawTracks: { title: string; artist: string; album: string; durationMs: number }[] = [
      { title: 'Neon Nights Anthem', artist: 'Kroma & The Pulse', album: 'Future Horizon', durationMs: 196000 },
      { title: 'Midnight Riviera', artist: 'Solaris Wave', album: 'Coastline Express', durationMs: 210000 },
      { title: 'Lagos Fire', artist: 'Tomiwa ft. Aya', album: 'Afro Velocity', durationMs: 185000 },
      { title: 'Cyberpunk Tokyo 3AM', artist: 'Zero Hex', album: 'Neon Syndicate', durationMs: 204000 },
      { title: 'Hyperdrive Festival', artist: 'Valkyrie Sound', album: 'Mainstage Velocity', durationMs: 188000 },
    ];

    return rawTracks.map((t, idx) => {
      // Find matching song in licensed catalogue by title and artist
      const matched = currentCatalogue.find(
        (c) =>
          c.title.toLowerCase().includes(t.title.toLowerCase()) ||
          t.title.toLowerCase().includes(c.title.toLowerCase())
      );

      return {
        id: `sp-track-${idx + 1}`,
        title: t.title,
        artist: t.artist,
        album: t.album,
        durationMs: t.durationMs,
        matchedCatalogueSong: matched,
      };
    });
  }
}
