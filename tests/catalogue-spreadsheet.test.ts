import { CatalogueSpreadsheet, CATALOGUE_COLUMNS } from '../src/lib/music/CatalogueSpreadsheet.ts';
import { DEMO_SONGS } from '../src/lib/music/DemoMusicProvider.ts';

console.log('====================================================');
console.log('   CATALOGUE SPREADSHEET 22-COLUMN TEST SUITE      ');
console.log('====================================================\n');

// 1. Verify 22 columns
console.log('[TEST 1] Verifying Required 22 Columns:');
console.log('Columns count:', CATALOGUE_COLUMNS.length);
if (CATALOGUE_COLUMNS.length !== 22) {
  throw new Error(`Expected 22 columns, found ${CATALOGUE_COLUMNS.length}`);
}
console.log('Column list:\n ', CATALOGUE_COLUMNS.join(', '));
console.log('✓ All 22 columns verified.');

// 2. Test songToRow conversion
console.log('\n[TEST 2] Converting Demo Song to Spreadsheet Row:');
const sampleSong = DEMO_SONGS[0];
const row = CatalogueSpreadsheet.songToRow(sampleSong);
console.log('Generated Row:', JSON.stringify(row, null, 2));

// Assert every column is present in row
CATALOGUE_COLUMNS.forEach((col) => {
  if (row[col] === undefined) {
    throw new Error(`Missing expected column "${col}" in converted row!`);
  }
});
console.log('✓ All 22 columns populated successfully in generated row.');

// 3. Test rowToSong round-trip
console.log('\n[TEST 3] Round-trip Row -> Song Reconstruction:');
const reconstructedSong = CatalogueSpreadsheet.rowToSong(row);
console.log(`Title: ${reconstructedSong.title}`);
console.log(`Artist: ${reconstructedSong.artist}`);
console.log(`BPM: ${reconstructedSong.bpm}`);
console.log(`Key: ${reconstructedSong.musicalKey} (${reconstructedSong.camelotKey})`);
console.log(`Energy: ${reconstructedSong.energy}`);
console.log(`Sections count: ${reconstructedSong.sections.length}`);
console.log(`Licensing Status: ${reconstructedSong.licensing.status}`);
console.log(`Remix Allowed: ${reconstructedSong.licensing.permitsRemixing}`);
console.log(`Time Stretch Allowed: ${reconstructedSong.licensing.permitsTimeStretch}`);

const hookSec = reconstructedSong.sections.find((s) => s.type === 'hook');
if (!hookSec) throw new Error('Hook section not reconstructed');
console.log(`Reconstructed Hook: ${hookSec.label} (${hookSec.startTime}s - ${hookSec.endTime}s) [Verified: ${hookSec.isVerifiedHook}]`);

console.log('\n====================================================');
console.log('   ALL CATALOGUE IMPORT/EXPORT TESTS PASSED!        ');
console.log('====================================================\n');
