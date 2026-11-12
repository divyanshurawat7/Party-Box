export interface BeatMatchResult {
  sourceBpm: number;
  targetBpm: number;
  pitchShiftRatio: number;
  timeStretchRatio: number;
  phraseOffsetMs: number;
  isHarmonicallyCompatible: boolean;
  dspMode: string;
}

export class BeatMatcher {
  /**
   * Calculates precise tempo ratio and phrase synchronization offset
   */
  static calculateBeatMatch(
    currentBpm: number,
    nextBpm: number,
    currentTrackTime: number,
    barsToTransition = 8
  ): BeatMatchResult {
    // Standard target is harmonic midpoint or current tempo lock
    const targetBpm = nextBpm;
    const tempoRatio = targetBpm / currentBpm;

    // Phrase alignment: 4/4 time signature (1 bar = 4 beats)
    const beatDurationSec = 60 / currentBpm;
    const barDurationSec = beatDurationSec * 4;
    const phraseDurationSec = barDurationSec * 4; // 4-bar phrase unit

    // Time elapsed within current phrase
    const timeInPhrase = currentTrackTime % phraseDurationSec;
    const timeUntilNextPhrase = phraseDurationSec - timeInPhrase;

    return {
      sourceBpm: currentBpm,
      targetBpm,
      pitchShiftRatio: tempoRatio,
      timeStretchRatio: 1 / tempoRatio,
      phraseOffsetMs: Math.round(timeUntilNextPhrase * 1000),
      isHarmonicallyCompatible: Math.abs(currentBpm - nextBpm) <= 8,
      dspMode: 'WASM Phase-Vocoder Ready / Web Audio Resample Fallback',
    };
  }

  /**
   * Aligns beat grid between Deck A and Deck B
   */
  static getBeatGridPhase(timeSec: number, bpm: number): { beatNumber: number; barProgress: number } {
    const beatDuration = 60 / bpm;
    const totalBeats = timeSec / beatDuration;
    const beatNumber = Math.floor(totalBeats) % 4 + 1;
    const barProgress = (totalBeats % 4) / 4;

    return { beatNumber, barProgress };
  }
}

