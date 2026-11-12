import * as XLSX from 'xlsx';
import { Song, CatalogueSpreadsheetRow, SongSection } from '../types/music';

export const CATALOGUE_COLUMNS = [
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
] as const;

export class CatalogueSpreadsheet {
  /**
   * Converts a Song domain model into the exact 22-column catalogue row
   */
  static songToRow(song: Song): CatalogueSpreadsheetRow {
    const hook = song.sections.find((s) => s.type === 'hook') || { startTime: 15, endTime: 45, isVerifiedHook: true };
    const verse = song.sections.find((s) => s.type === 'verse') || { startTime: 45, endTime: 75 };
    const chorus = song.sections.find((s) => s.type === 'chorus') || hook;
    const outro = song.sections.find((s) => s.type === 'outro') || { startTime: 115, endTime: 140 };

    return {
      song_id: song.id,
      title: song.title,
      artist: song.artist,
      album: song.album || 'Single',
      language: song.language || 'English',
      genre: song.genre,
      bpm: song.bpm,
      musical_key: song.musicalKey,
      energy: song.energy,
      audio_asset_reference: song.audioUrl || `stem://${song.id}`,
      hook_start: hook.startTime,
      hook_end: hook.endTime,
      verse_start: verse.startTime,
      verse_end: verse.endTime,
      chorus_start: chorus.startTime,
      chorus_end: chorus.endTime,
      outro_start: outro.startTime,
      outro_end: outro.endTime,
      licensing_status: song.licensing.status,
      processing_permission: song.licensing.permitsTimeStretch ? 'TRUE' : 'FALSE',
      remix_permission: song.licensing.permitsRemixing ? 'TRUE' : 'FALSE',
      is_verified: hook.isVerifiedHook ? 'TRUE' : 'FALSE',
    };
  }

  /**
   * Converts a catalogue row back into a Song domain model with full sections and beat grid
   */
  static rowToSong(row: Partial<CatalogueSpreadsheetRow>): Song {
    const songId = String(row.song_id || `pm-custom-${Date.now()}`);
    const bpm = Number(row.bpm) || 126;
    const energy = Math.max(0.1, Math.min(1.0, Number(row.energy) || 0.85));
    const musicalKey = String(row.musical_key || 'A minor');

    // Simple Camelot key heuristic
    let camelotKey = '8A';
    if (musicalKey.includes('A') && musicalKey.includes('minor')) camelotKey = '8A';
    else if (musicalKey.includes('E') && musicalKey.includes('minor')) camelotKey = '9A';
    else if (musicalKey.includes('D') && musicalKey.includes('minor')) camelotKey = '7A';
    else if (musicalKey.includes('C') && musicalKey.includes('major')) camelotKey = '8B';
    else if (musicalKey.includes('G') && musicalKey.includes('major')) camelotKey = '9B';

    const hookStart = Number(row.hook_start) || 15;
    const hookEnd = Number(row.hook_end) || 45;
    const verseStart = Number(row.verse_start) || 45;
    const verseEnd = Number(row.verse_end) || 75;
    const chorusStart = Number(row.chorus_start) || hookStart;
    const chorusEnd = Number(row.chorus_end) || hookEnd;
    const outroStart = Number(row.outro_start) || 115;
    const outroEnd = Number(row.outro_end) || 140;

    const isVerified = String(row.is_verified).toUpperCase() === 'TRUE';
    const permitsRemix = String(row.remix_permission).toUpperCase() !== 'FALSE';
    const permitsProcessing = String(row.processing_permission).toUpperCase() !== 'FALSE';

    const sections: SongSection[] = [
      { id: `${songId}-intro`, type: 'intro', label: 'Intro', startTime: 0, endTime: hookStart, energyLevel: 0.5 },
      { id: `${songId}-hook`, type: 'hook', label: 'Verified Main Hook', startTime: hookStart, endTime: hookEnd, energyLevel: energy, isVerifiedHook: isVerified },
      { id: `${songId}-verse`, type: 'verse', label: 'Main Verse', startTime: verseStart, endTime: verseEnd, energyLevel: energy * 0.8 },
      { id: `${songId}-chorus`, type: 'chorus', label: 'Chorus Drop', startTime: chorusStart, endTime: chorusEnd, energyLevel: energy, isVerifiedHook: isVerified },
      { id: `${songId}-outro`, type: 'outro', label: 'Outro', startTime: outroStart, endTime: outroEnd, energyLevel: 0.4 },
    ];

    return {
      id: songId,
      title: String(row.title || 'Untitled Track'),
      artist: String(row.artist || 'Unknown Artist'),
      album: String(row.album || 'Standard Catalogue'),
      language: String(row.language || 'English'),
      genre: String(row.genre || 'Electronic'),
      mood: energy > 0.85 ? 'High Adrenaline & Peak' : 'Driving & Hypnotic',
      bpm,
      musicalKey,
      camelotKey,
      energy,
      duration: outroEnd + 10,
      artworkUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
      audioUrl: row.audio_asset_reference ? String(row.audio_asset_reference) : undefined,
      sections,
      beatGrid: {
        bpm,
        firstBeatOffset: 0.05,
        timeSignature: [4, 4],
        beatPositions: [],
        phraseStarts: [0, 15, 30, 45, 60],
      },
      licensing: {
        provider: 'Custom Catalogue Import',
        licenseId: `LIC-IMPORT-${songId}`,
        territory: 'Worldwide',
        permitsRemixing: permitsRemix,
        permitsTimeStretch: permitsProcessing,
        permitsCaching: true,
        interactiveStreamingAllowed: true,
        status: (row.licensing_status as 'verified' | 'pending' | 'restricted') || 'verified',
      },
    };
  }

  /**
   * Exports an array of songs to an XLSX file and triggers browser download
   */
  static exportToXLSX(songs: Song[], fileName = 'partymode-catalogue.xlsx') {
    const rows = songs.map(this.songToRow);
    const worksheet = XLSX.utils.json_to_sheet(rows, { header: [...CATALOGUE_COLUMNS] });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Songs');
    XLSX.writeFile(workbook, fileName);
  }

  /**
   * Exports an array of songs to CSV
   */
  static exportToCSV(songs: Song[], fileName = 'partymode-catalogue.csv') {
    const rows = songs.map(this.songToRow);
    const worksheet = XLSX.utils.json_to_sheet(rows, { header: [...CATALOGUE_COLUMNS] });
    const csvContent = XLSX.utils.sheet_to_csv(worksheet);

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Parses an uploaded .xlsx or .csv File object
   */
  static async parseFile(file: File): Promise<{ songs: Song[]; errors: string[] }> {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) {
      throw new Error('Spreadsheet has no sheets');
    }

    const worksheet = workbook.Sheets[sheetName];
    const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet);

    const songs: Song[] = [];
    const errors: string[] = [];

    rawRows.forEach((row, idx) => {
      try {
        if (!row.title || !row.artist) {
          errors.push(`Row ${idx + 2}: Missing required Title or Artist.`);
          return;
        }

        const song = this.rowToSong(row as unknown as Partial<CatalogueSpreadsheetRow>);
        songs.push(song);
      } catch (err: unknown) {
        errors.push(`Row ${idx + 2}: Error parsing row: ${(err as Error).message}`);
      }
    });

    return { songs, errors };
  }
}
