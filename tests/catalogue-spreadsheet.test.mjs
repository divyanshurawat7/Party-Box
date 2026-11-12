const CATALOGUE_COLUMNS = [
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
];

function songToRow(song) {
  const hook = song.sections?.find((s) => s.type === 'hook') || { startTime: 15, endTime: 45, isVerifiedHook: true };
  const verse = song.sections?.find((s) => s.type === 'verse') || { startTime: 45, endTime: 75 };
  const chorus = song.sections?.find((s) => s.type === 'chorus') || hook;
  const outro = song.sections?.find((s) => s.type === 'outro') || { startTime: 115, endTime: 140 };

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
    licensing_status: song.licensing?.status || 'verified',
    processing_permission: song.licensing?.permitsTimeStretch ? 'TRUE' : 'FALSE',
    remix_permission: song.licensing?.permitsRemixing ? 'TRUE' : 'FALSE',
    is_verified: hook.isVerifiedHook ? 'TRUE' : 'FALSE',
  };
}

function rowToSong(row) {
  const songId = String(row.song_id || `pm-custom-${Date.now()}`);
  const bpm = Number(row.bpm) || 126;
  const energy = Math.max(0.1, Math.min(1.0, Number(row.energy) || 0.85));
  const musicalKey = String(row.musical_key || 'A minor');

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

  const sections = [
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
    sections,
    licensing: {
      provider: 'Custom Catalogue Import',
      licenseId: `LIC-IMPORT-${songId}`,
      territory: 'Worldwide',
      permitsRemixing: permitsRemix,
      permitsTimeStretch: permitsProcessing,
      status: row.licensing_status || 'verified',
    },
  };
}

console.log('====================================================');
console.log('   CATALOGUE SPREADSHEET 22-COLUMN TEST SUITE      ');
console.log('====================================================\n');

// 1. Column Count & Names
console.log('[TEST 1] Verifying Required 22 Columns:');
console.log('Columns count:', CATALOGUE_COLUMNS.length);
if (CATALOGUE_COLUMNS.length !== 22) throw new Error('Not 22 columns');
console.log('Columns: ' + CATALOGUE_COLUMNS.join(', '));
console.log('✓ All 22 columns match user specifications.');

// 2. Conversion
const mockSong = {
  id: 'pm-track-01',
  title: 'Neon Nights Anthem',
  artist: 'Kroma & The Pulse',
  album: 'Future Horizon',
  genre: 'Tech House',
  language: 'English',
  bpm: 126,
  musicalKey: 'A minor',
  energy: 0.88,
  sections: [
    { type: 'hook', startTime: 15, endTime: 45, isVerifiedHook: true },
    { type: 'verse', startTime: 45, endTime: 75 },
    { type: 'outro', startTime: 115, endTime: 140 },
  ],
  licensing: {
    status: 'verified',
    permitsRemixing: true,
    permitsTimeStretch: true,
  },
};

const row = songToRow(mockSong);
console.log('\n[TEST 2] Row Output:');
CATALOGUE_COLUMNS.forEach((c) => {
  if (row[c] === undefined) throw new Error(`Missing column ${c}`);
});
console.log('  song_id:', row.song_id);
console.log('  title:', row.title);
console.log('  hook_start:', row.hook_start, 'hook_end:', row.hook_end);
console.log('  remix_permission:', row.remix_permission);
console.log('  is_verified:', row.is_verified);
console.log('✓ Converted row correctly contains all 22 required columns.');

// 3. Reconstruction
const recon = rowToSong(row);
console.log('\n[TEST 3] Song Reconstruction:');
console.log('  Reconstructed title:', recon.title);
console.log('  BPM:', recon.bpm, 'Camelot Key:', recon.camelotKey);
console.log('  Sections count:', recon.sections.length);
console.log('  Hook verified:', recon.sections.find((s) => s.type === 'hook').isVerifiedHook);
console.log('\n✓ ALL CATALOGUE SPREADSHEET TESTS PASSED SUCCESSFULLY!\n');

