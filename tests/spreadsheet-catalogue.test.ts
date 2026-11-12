import { describe, it, expect } from 'vitest';
import { CatalogueSpreadsheet, CATALOGUE_COLUMNS } from '../src/lib/music/CatalogueSpreadsheet';
import { DEMO_SONGS } from '../src/lib/music/DemoMusicProvider';

describe('PARTYMODE Excel / CSV 22-Column Catalogue Suite', () => {
  it('D1: Verifies the exact required 22 columns specification', () => {
    expect(CATALOGUE_COLUMNS.length).toBe(22);
    expect(CATALOGUE_COLUMNS).toEqual([
      'song_id',
      'title',
      'artist',
      'album',
      'language',
      'genre',
      'bpm',
      'musical_key',
      'energy',
      'audio_asset_reference',
      'hook_start',
      'hook_end',
      'verse_start',
      'verse_end',
      'chorus_start',
      'chorus_end',
      'outro_start',
      'outro_end',
      'licensing_status',
      'processing_permission',
      'remix_permission',
      'is_verified',
    ]);
  });

  it('D2: Converts domain Song model into exact 22-column spreadsheet row', () => {
    const demoSong = DEMO_SONGS[0];
    const row = CatalogueSpreadsheet.songToRow(demoSong);

    expect(row.song_id).toBe(demoSong.id);
    expect(row.title).toBe(demoSong.title);
    expect(row.artist).toBe(demoSong.artist);
    expect(row.bpm).toBe(126);
    expect(row.musical_key).toBe('A minor');
    expect(row.remix_permission).toBe('TRUE');
    expect(row.is_verified).toBe('TRUE');

    CATALOGUE_COLUMNS.forEach((col) => {
      expect(row[col]).toBeDefined();
    });
  });

  it('D3: Reconstructs full Song domain model from spreadsheet row', () => {
    const row = {
      song_id: 'test-import-99',
      title: 'Midnight Cruiser',
      artist: 'Synth Wave Rider',
      album: 'Retrowave 2026',
      language: 'English',
      genre: 'Synthwave',
      bpm: 128,
      musical_key: 'D minor',
      energy: 0.89,
      audio_asset_reference: 'blob:mock-asset-99',
      hook_start: 22,
      hook_end: 52,
      verse_start: 52,
      verse_end: 84,
      chorus_start: 22,
      chorus_end: 52,
      outro_start: 120,
      outro_end: 150,
      licensing_status: 'verified',
      processing_permission: 'TRUE',
      remix_permission: 'TRUE',
      is_verified: 'TRUE',
    };

    const song = CatalogueSpreadsheet.rowToSong(row);
    expect(song.id).toBe('test-import-99');
    expect(song.title).toBe('Midnight Cruiser');
    expect(song.bpm).toBe(128);
    expect(song.camelotKey).toBe('7A');
    expect(song.licensing.permitsRemixing).toBe(true);

    const hook = song.sections.find((s) => s.type === 'hook');
    expect(hook).toBeDefined();
    expect(hook?.startTime).toBe(22);
    expect(hook?.endTime).toBe(52);
    expect(hook?.isVerifiedHook).toBe(true);
  });
});

