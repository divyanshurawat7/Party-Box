import { Song, MixConfiguration, DJMixPlan, PlannedSectionTransition, SongSection } from '../types/music';

// Camelot Wheel harmonic compatibility matrix
export function getCamelotDistance(keyA: string, keyB: string): number {
  if (!keyA || !keyB) return 99;
  const numA = parseInt(keyA);
  const letterA = keyA.slice(-1);
  const numB = parseInt(keyB);
  const letterB = keyB.slice(-1);

  if (isNaN(numA) || isNaN(numB)) return 99;

  let numDiff = Math.abs(numA - numB);
  if (numDiff > 6) numDiff = 12 - numDiff;

  const letterDiff = letterA === letterB ? 0 : 1;
  return numDiff + letterDiff;
}

export class MixPlanner {
  /**
   * Plans the continuous DJ mix from ONLY user-selected songs.
   * Strictly respects user queue unless optimizeOrder is explicitly enabled.
   */
  static generateMixPlan(songs: Song[], config: MixConfiguration): DJMixPlan {
    if (songs.length === 0) {
      return {
        sessionId: `session-${Date.now()}`,
        createdAt: new Date().toISOString(),
        songs: [],
        plannedSegments: [],
        totalEstimatedDuration: 0,
        config,
        bpmCurve: [],
      };
    }

    // Step 1: Order resolution
    let orderedSongs = [...songs];
    if (config.optimizeOrder) {
      orderedSongs = this.optimizeQueueHarmonically(songs, config.energy);
    }

    const plannedSegments: PlannedSectionTransition[] = [];
    const bpmCurve: { timestamp: number; bpm: number }[] = [];
    let currentTimelineOffset = 0;

    orderedSongs.forEach((song, songIndex) => {
      const isEven = songIndex % 2 === 0;
      const assignedDeck: 'A' | 'B' = isEven ? 'A' : 'B';
      const nextSong = orderedSongs[songIndex + 1];

      // Select sections based on user config
      const selectedSections = this.extractSectionsForSong(song, config.structure);

      selectedSections.forEach((sec, secIndex) => {
        const isLastSectionOfSong = secIndex === selectedSections.length - 1;
        const targetBpm = nextSong && isLastSectionOfSong
          ? Math.round((song.bpm + nextSong.bpm) / 2)
          : song.bpm;

        const duration = Math.min(sec.endTime - sec.startTime, 35); // punchy DJ radio edit section
        const transitionDuration = isLastSectionOfSong && nextSong ? config.transitionBars * (60 / targetBpm) * 4 : 0;

        plannedSegments.push({
          id: `seg-${song.id}-${sec.id}-${secIndex}`,
          songId: song.id,
          songTitle: song.title,
          artist: song.artist,
          section: sec,
          deck: assignedDeck,
          targetBpm,
          pitchShiftRatio: targetBpm / song.bpm,
          playStartTime: currentTimelineOffset,
          playDuration: duration,
          transitionDuration,
          eqAutomation: isLastSectionOfSong
            ? { lowCut: true, highPassSweep: true }
            : undefined,
        });

        bpmCurve.push({
          timestamp: currentTimelineOffset,
          bpm: targetBpm,
        });

        currentTimelineOffset += duration;
      });
    });

    return {
      sessionId: `session-${Date.now()}`,
      createdAt: new Date().toISOString(),
      songs: orderedSongs,
      plannedSegments,
      totalEstimatedDuration: currentTimelineOffset,
      config,
      bpmCurve,
    };
  }

  /**
   * Extracts hook/verse sequence according to selected mix structure
   */
  private static extractSectionsForSong(song: Song, structure: MixConfiguration['structure']): SongSection[] {
    const hooks = song.sections.filter((s) => s.type === 'hook' || s.type === 'chorus');
    const verses = song.sections.filter((s) => s.type === 'verse');
    const intro = song.sections.find((s) => s.type === 'intro');

    const primaryHook = hooks[0] || {
      id: `${song.id}-default-hook`,
      type: 'hook',
      label: 'Main Hook',
      startTime: 15,
      endTime: 45,
      energyLevel: song.energy,
    };

    const secondaryHook = hooks[1] || primaryHook;
    const primaryVerse = verses[0] || {
      id: `${song.id}-default-verse`,
      type: 'verse',
      label: 'Main Verse',
      startTime: 45,
      endTime: 75,
      energyLevel: song.energy * 0.8,
    };

    if (structure === 'hook-focused') {
      return [primaryHook];
    }

    if (structure === 'longer-sections') {
      return [
        intro || primaryVerse,
        primaryHook,
        primaryVerse,
        secondaryHook,
      ];
    }

    // Default: Hook -> Verse -> Hook
    return [
      primaryHook,
      primaryVerse,
      secondaryHook,
    ];
  }

  /**
   * Optional Harmonic & Energy ordering (only runs if user explicitly activates it)
   */
  private static optimizeQueueHarmonically(songs: Song[], energyPref: MixConfiguration['energy']): Song[] {
    if (songs.length <= 2) return [...songs];

    const pool = [...songs];
    const ordered: Song[] = [];

    // Choose starter based on energy profile
    if (energyPref === 'slow-build') {
      pool.sort((a, b) => a.energy - b.energy);
    } else if (energyPref === 'maximum-party') {
      pool.sort((a, b) => b.energy - a.energy);
    }

    ordered.push(pool.shift()!);

    while (pool.length > 0) {
      const current = ordered[ordered.length - 1];
      let bestIndex = 0;
      let lowestScore = Infinity;

      for (let i = 0; i < pool.length; i++) {
        const candidate = pool[i];
        const camelotDist = getCamelotDistance(current.camelotKey, candidate.camelotKey);
        const bpmDist = Math.abs(current.bpm - candidate.bpm) / 10;
        const energyDist = Math.abs(current.energy - candidate.energy);

        const score = camelotDist * 2.5 + bpmDist * 1.5 + energyDist;
        if (score < lowestScore) {
          lowestScore = score;
          bestIndex = i;
        }
      }

      ordered.push(pool.splice(bestIndex, 1)[0]);
    }

    return ordered;
  }
}

