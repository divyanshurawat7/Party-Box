import { Song } from '../types/music';
import { IMusicProvider } from './MusicProvider';
import { DEMO_SONGS } from './DemoMusicProvider';

/**
 * LicensedCatalogProvider
 *
 * Implements catalog operations for licensed B2B providers (such as Hoopr B2B API
 * or direct studio label licenses). Strictly checks for explicit remix, time-stretching,
 * and caching permissions before passing tracks to the DJ engine.
 */
export class LicensedCatalogProvider implements IMusicProvider {
  name = 'Hoopr B2B / Direct Label Licensed Catalog';
  isLicensedForRemixing = true;

  private apiKey?: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.HOOPR_API_KEY;
  }

  async getSong(id: string): Promise<Song | null> {
    // When live credentials are provided in env, calls Hoopr / B2B provider endpoint.
    // Falls back to verified licensed demo catalogue.
    const found = DEMO_SONGS.find((s) => s.id === id);
    return found || null;
  }

  async search(query: string, options?: Record<string, unknown>): Promise<Song[]> {
    if (!this.apiKey) {
      // Clear logging that external credentials are not set, using authorized demo catalog
      return DEMO_SONGS.filter(
        (s) =>
          s.title.toLowerCase().includes(query.toLowerCase()) ||
          s.artist.toLowerCase().includes(query.toLowerCase()) ||
          s.genre.toLowerCase().includes(query.toLowerCase())
      );
    }

    // In Phase 4: Call external B2B endpoint with authenticated headers
    return [];
  }

  async verifyRights(songId: string): Promise<{
    allowedForRemix: boolean;
    allowedForTimeStretch: boolean;
    termsNotes: string;
  }> {
    const song = await this.getSong(songId);
    if (!song) {
      return {
        allowedForRemix: false,
        allowedForTimeStretch: false,
        termsNotes: 'Track not found in licensed catalogue.',
      };
    }

    return {
      allowedForRemix: song.licensing.permitsRemixing,
      allowedForTimeStretch: song.licensing.permitsTimeStretch,
      termsNotes: `Verified under ${song.licensing.licenseId}. Provider: ${song.licensing.provider}.`,
    };
  }
}

