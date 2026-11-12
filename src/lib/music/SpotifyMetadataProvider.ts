import { SpotifyMetadataTrack } from './MusicProvider';

/**
 * SpotifyMetadataProvider
 *
 * POLICY & COMPLIANCE NOTICE:
 * Spotify is strictly restricted to metadata and playlist import functionality.
 * Spotify must NEVER be used as the source of audio for the DJ engine.
 * Audio previews from Spotify are NOT used as remix source material.
 */
export class SpotifyMetadataProvider {
  private clientId?: string;
  private clientSecret?: string;

  constructor(clientId?: string, clientSecret?: string) {
    this.clientId = clientId || process.env.SPOTIFY_CLIENT_ID;
    this.clientSecret = clientSecret || process.env.SPOTIFY_CLIENT_SECRET;
  }

  /**
   * Imports playlist track metadata to match against licensed catalogue songs (by ISRC / title).
   */
  async getPlaylistMetadata(playlistId: string): Promise<SpotifyMetadataTrack[]> {
    if (!this.clientId || !this.clientSecret) {
      // Mock / fallback demonstration for Spotify metadata import
      return [
        {
          id: 'sp-1',
          title: 'Midnight Riviera',
          artist: 'Solaris Wave',
          album: 'Coastline Express',
          durationMs: 210000,
        },
      ];
    }

    // In Phase 4: Fetch track metadata using Spotify Web API token
    return [];
  }
}
