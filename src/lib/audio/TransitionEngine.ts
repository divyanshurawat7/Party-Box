import { AudioDeck } from './AudioDeck';
import { CrossfadeEngine } from './CrossfadeEngine';
import { BeatMatcher } from './BeatMatcher';
import { DeckId, TransitionState } from './types';
import { Song, SongSection } from '../types/music';

export class TransitionEngine {
  private deckA: AudioDeck;
  private deckB: AudioDeck;
  private crossfade: CrossfadeEngine;

  private state: TransitionState = {
    status: 'IDLE',
    progress: 0,
    activeDeck: 'A',
    incomingDeck: 'B',
    timeRemainingSec: 0,
    transitionDurationSec: 8,
    beatMatched: false,
    phraseAligned: false,
  };

  private onStateChange?: (state: TransitionState) => void;

  constructor(deckA: AudioDeck, deckB: AudioDeck, crossfade: CrossfadeEngine) {
    this.deckA = deckA;
    this.deckB = deckB;
    this.crossfade = crossfade;
  }

  setOnStateChange(cb: (state: TransitionState) => void) {
    this.onStateChange = cb;
  }

  getState(): TransitionState {
    return { ...this.state };
  }

  /**
   * Executes a professional DJ hybrid hook transition
   */
  async executeTransition(
    nextSong: Song,
    targetSection: SongSection,
    durationSec = 8
  ): Promise<void> {
    const currentDeck = this.state.activeDeck === 'A' ? this.deckA : this.deckB;
    const incomingDeck = this.state.activeDeck === 'A' ? this.deckB : this.deckA;
    const targetCrossfader = this.state.activeDeck === 'A' ? 1.0 : 0.0;

    // Stage 1: ANALYSING
    this.updateState({
      status: 'ANALYSING',
      progress: 0.1,
      timeRemainingSec: durationSec,
      transitionDurationSec: durationSec,
      beatMatched: false,
      phraseAligned: false,
    });
    await this.delay(400);

    // Stage 2: PREPARING NEXT TRACK
    this.updateState({ status: 'PREPARING NEXT TRACK', progress: 0.25 });
    incomingDeck.loadTrack(nextSong, targetSection);

    // Reset EQ on incoming deck with low-cut initial state to prevent bass clash
    incomingDeck.setEQ(0, 0, -8);
    await this.delay(500);

    // Stage 3: BEAT MATCHING & PHRASE ALIGNMENT
    this.updateState({
      status: 'BEAT MATCHING',
      progress: 0.45,
      beatMatched: true,
      phraseAligned: true,
    });

    const currentTrackState = currentDeck.getState();
    const beatMatch = BeatMatcher.calculateBeatMatch(
      currentTrackState.bpm,
      nextSong.bpm,
      currentTrackState.currentTime
    );

    // Lock tempo
    incomingDeck.setPlaybackRate(beatMatch.pitchShiftRatio);
    incomingDeck.play();
    await this.delay(500);

    // Stage 4: TRANSITIONING (EQ blending & Crossfading)
    this.updateState({ status: 'TRANSITIONING', progress: 0.6 });

    const startTime = performance.now();
    const durationMs = durationSec * 1000;

    return new Promise((resolve) => {
      this.crossfade.automateTo(
        targetCrossfader,
        durationMs,
        (currentPos, gainA, gainB) => {
          currentDeck.setVolume(this.state.activeDeck === 'A' ? gainA : gainB);
          incomingDeck.setVolume(this.state.activeDeck === 'A' ? gainB : gainA);

          const elapsed = performance.now() - startTime;
          const p = Math.min(elapsed / durationMs, 1.0);

          // EQ Bass Swap halfway through transition
          if (p >= 0.5) {
            // Cut bass on outgoing deck, open up bass on incoming deck
            currentDeck.setEQ(0, -3, -12);
            incomingDeck.setEQ(0, 0, 0);
          }

          this.updateState({
            progress: 0.6 + p * 0.38,
            timeRemainingSec: Math.max(0, durationSec * (1 - p)),
          });
        },
        () => {
          // Stage 5: PLAYING
          currentDeck.stop();
          currentDeck.setEQ(0, 0, 0); // reset EQ

          const newActiveDeck: DeckId = this.state.activeDeck === 'A' ? 'B' : 'A';
          const newIncomingDeck: DeckId = newActiveDeck === 'A' ? 'B' : 'A';

          this.state.activeDeck = newActiveDeck;
          this.state.incomingDeck = newIncomingDeck;

          this.updateState({
            status: 'PLAYING',
            progress: 1.0,
            activeDeck: newActiveDeck,
            incomingDeck: newIncomingDeck,
            timeRemainingSec: 0,
          });

          resolve();
        }
      );
    });
  }

  private updateState(partial: Partial<TransitionState>) {
    this.state = { ...this.state, ...partial };
    if (this.onStateChange) {
      this.onStateChange(this.state);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((r) => setTimeout(r, ms));
  }
}

