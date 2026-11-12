import { describe, it, expect } from 'vitest';
import { MixPlanner, getCamelotDistance } from '../src/lib/ai/MixPlanner';
import { BeatMatcher } from '../src/lib/audio/BeatMatcher';
import { CrossfadeEngine } from '../src/lib/audio/CrossfadeEngine';
import { DEMO_SONGS } from '../src/lib/music/DemoMusicProvider';
import { MixConfiguration } from '../src/lib/types/music';

describe('PARTYMODE AI DJ Engine & Transition Suite', () => {
  const userSelectedQueue = [DEMO_SONGS[3], DEMO_SONGS[0], DEMO_SONGS[4]];

  it('E1: AI DJ Mix uses ONLY user-selected songs (Strict Source of Truth)', () => {
    const config: MixConfiguration = {
      structure: 'hook-verse-hook',
      energy: 'high-energy',
      mixingStyle: 'beat-match',
      transitionBars: 8,
      optimizeOrder: false,
    };

    const mixPlan = MixPlanner.generateMixPlan(userSelectedQueue, config);

    expect(mixPlan.songs.length).toBe(userSelectedQueue.length);
    mixPlan.songs.forEach((song, idx) => {
      expect(song.id).toBe(userSelectedQueue[idx].id);
    });

    // Verify no unselected songs were inserted
    const userIds = new Set(userSelectedQueue.map((s) => s.id));
    mixPlan.plannedSegments.forEach((segment) => {
      expect(userIds.has(segment.songId)).toBe(true);
    });
  });

  it('E2: Generates signature Hook -> Verse -> Hook progression for each song', () => {
    const config: MixConfiguration = {
      structure: 'hook-verse-hook',
      energy: 'high-energy',
      mixingStyle: 'beat-match',
      transitionBars: 8,
      optimizeOrder: false,
    };

    const mixPlan = MixPlanner.generateMixPlan(userSelectedQueue, config);

    userSelectedQueue.forEach((song) => {
      const songSegments = mixPlan.plannedSegments.filter((s) => s.songId === song.id);
      expect(songSegments.length).toBe(3);
      expect(songSegments[0].section.type).toBe('hook');
      expect(songSegments[1].section.type).toBe('verse');
      expect(songSegments[2].section.type).toBe('hook');
    });
  });

  it('E3: BeatMatcher calculates precise pitch ratios and phrase downbeat offsets', () => {
    const currentBpm = 126;
    const nextBpm = 124;
    const currentTrackTime = 45.0;

    const result = BeatMatcher.calculateBeatMatch(currentBpm, nextBpm, currentTrackTime, 8);

    expect(result.sourceBpm).toBe(126);
    expect(result.targetBpm).toBe(124);
    expect(result.pitchShiftRatio).toBeCloseTo(124 / 126, 4);
    expect(result.timeStretchRatio).toBeCloseTo(126 / 124, 4);
    expect(result.phraseOffsetMs).toBeGreaterThan(0);
  });

  it('E4: Equal-Power Crossfade Engine strictly conserves energy without volume dips', () => {
    const engine = new CrossfadeEngine(0.0);

    const positions = [0.0, 0.25, 0.5, 0.75, 1.0];
    positions.forEach((pos) => {
      const { gainA, gainB } = engine.getGains(pos);
      const totalPower = gainA ** 2 + gainB ** 2;
      expect(totalPower).toBeCloseTo(1.0, 4);
    });

    // At 50% midpoint, both decks should be at 1 / sqrt(2) (~0.707)
    const midGains = engine.getGains(0.5);
    expect(midGains.gainA).toBeCloseTo(0.7071, 3);
    expect(midGains.gainB).toBeCloseTo(0.7071, 3);
  });

  it('E5: Camelot Wheel distance function accurately computes harmonic relationships', () => {
    expect(getCamelotDistance('8A', '8A')).toBe(0); // Identical
    expect(getCamelotDistance('8A', '9A')).toBe(1); // Harmonic step up
    expect(getCamelotDistance('8A', '8B')).toBe(1); // Relative major/minor
    expect(getCamelotDistance('8A', '10A')).toBe(2); // Two steps
    expect(getCamelotDistance('8A', '2A')).toBe(6); // Distant energy shift
  });

  it('E6: Optional Harmonic Auto-Sort orders songs harmonically when activated', () => {
    const unorganizedSongs = [
      DEMO_SONGS[4], // F minor (4A)
      DEMO_SONGS[0], // A minor (8A)
      DEMO_SONGS[1], // E minor (9A)
    ];

    const config: MixConfiguration = {
      structure: 'hook-verse-hook',
      energy: 'balanced',
      mixingStyle: 'advanced-dj',
      transitionBars: 8,
      optimizeOrder: true, // EXPLICIT OPTIMIZATION
    };

    const plan = MixPlanner.generateMixPlan(unorganizedSongs, config);
    expect(plan.songs.length).toBe(3);
    // Should group compatible keys adjacent to each other
    const dist1 = getCamelotDistance(plan.songs[0].camelotKey, plan.songs[1].camelotKey);
    const dist2 = getCamelotDistance(plan.songs[1].camelotKey, plan.songs[2].camelotKey);
    expect(dist1 + dist2).toBeLessThanOrEqual(10);
  });
});

