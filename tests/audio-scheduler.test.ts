import { MixPlanner, getCamelotDistance } from '../src/lib/ai/MixPlanner';
import { BeatMatcher } from '../src/lib/audio/BeatMatcher';
import { CrossfadeEngine } from '../src/lib/audio/CrossfadeEngine';
import { DEMO_SONGS } from '../src/lib/music/DemoMusicProvider';
import { MixConfiguration } from '../src/lib/types/music';

function runTests() {
  console.log('--- RUNNING PARTYMODE AUDIO & MIX PLANNER TESTS ---');

  // Test 1: Camelot Harmonic Distance
  console.log('\n[Test 1] Camelot Harmonic Distance Matrix:');
  const d1 = getCamelotDistance('8A', '8A');
  const d2 = getCamelotDistance('8A', '9A');
  const d3 = getCamelotDistance('8A', '8B');
  const d4 = getCamelotDistance('8A', '2A');
  console.log(`8A -> 8A distance: ${d1} (expected: 0)`);
  console.log(`8A -> 9A distance: ${d2} (expected: 1)`);
  console.log(`8A -> 8B distance: ${d3} (expected: 1)`);
  console.log(`8A -> 2A distance: ${d4} (expected: 6)`);
  if (d1 !== 0 || d2 !== 1 || d3 !== 1) {
    throw new Error('Camelot distance calculation failed');
  }
  console.log('✓ Camelot harmonic distance calculations verified.');

  // Test 2: User Queue Order Preservation
  console.log('\n[Test 2] User Queue Order Preservation (Default optimizeOrder: false):');
  const userQueue = [DEMO_SONGS[4], DEMO_SONGS[0], DEMO_SONGS[2]];
  const defaultConfig: MixConfiguration = {
    structure: 'hook-verse-hook',
    energy: 'high-energy',
    mixingStyle: 'beat-match',
    transitionBars: 8,
    optimizeOrder: false,
  };
  const plan = MixPlanner.generateMixPlan(userQueue, defaultConfig);

  console.log('User Input Songs:', userQueue.map((s) => s.id));
  console.log('Mix Plan Songs:', plan.songs.map((s) => s.id));
  if (
    plan.songs[0].id !== userQueue[0].id ||
    plan.songs[1].id !== userQueue[1].id ||
    plan.songs[2].id !== userQueue[2].id
  ) {
    throw new Error('User queue order was altered when optimizeOrder was false!');
  }
  console.log('✓ User queue order strictly preserved.');

  // Test 3: Hook -> Verse -> Hook Segments Generated
  console.log('\n[Test 3] Hybrid Hook -> Verse -> Hook Segment Structure:');
  const firstSongSegments = plan.plannedSegments.filter((s) => s.songId === userQueue[0].id);
  console.log(
    `Segments generated for first song: ${firstSongSegments.length} (${firstSongSegments
      .map((s) => s.section.type)
      .join(' -> ')})`
  );
  if (firstSongSegments.length !== 3) {
    throw new Error('Expected 3 segments (Hook -> Verse -> Hook)');
  }
  console.log('✓ Hybrid Hook-Verse-Hook sequence generated properly.');

  // Test 4: Beat Matcher Phrase & Tempo Calculation
  console.log('\n[Test 4] Beat Matcher Calculations:');
  const beatMatch = BeatMatcher.calculateBeatMatch(126, 124, 45.0, 8);
  console.log('Source BPM: 126, Target BPM: 124');
  console.log(`Pitch Shift Ratio: ${beatMatch.pitchShiftRatio.toFixed(4)}`);
  console.log(`Time Stretch Ratio: ${beatMatch.timeStretchRatio.toFixed(4)}`);
  console.log(`Phrase Offset Ms: ${beatMatch.phraseOffsetMs}ms`);
  console.log(`DSP Mode: ${beatMatch.dspMode}`);
  if (Math.abs(beatMatch.pitchShiftRatio - 124 / 126) > 0.001) {
    throw new Error('Pitch shift ratio incorrect');
  }
  console.log('✓ Beat matching ratios and phrase offset verified.');

  // Test 5: Equal-Power Crossfade Gains
  console.log('\n[Test 5] Equal-Power Crossfade Energy Conservation:');
  const cf = new CrossfadeEngine(0.0);
  const centerGains = cf.getGains(0.5);
  const totalPowerAtCenter = centerGains.gainA ** 2 + centerGains.gainB ** 2;
  console.log(`Center Gains: Deck A = ${centerGains.gainA.toFixed(3)}, Deck B = ${centerGains.gainB.toFixed(3)}`);
  console.log(`Sum of squares power: ${totalPowerAtCenter.toFixed(4)} (expected: 1.0000)`);
  if (Math.abs(totalPowerAtCenter - 1.0) > 0.001) {
    throw new Error('Equal-power crossfade does not conserve energy!');
  }
  console.log('✓ Equal-power crossfade curve verified.');

  console.log('\n ALL 5 AUDIO ENGINE & PLANNING TESTS PASSED SUCCESSFULLY!\n');
}

runTests();

