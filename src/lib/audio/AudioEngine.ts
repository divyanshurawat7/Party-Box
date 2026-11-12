import { AudioDeck } from './AudioDeck';
import { CrossfadeEngine } from './CrossfadeEngine';
import { TransitionEngine } from './TransitionEngine';
import { AudioScheduler } from './AudioScheduler';
import { DeckId, DeckState, TransitionState } from './types';
import { DJMixPlan, Song, SongSection } from '../types/music';

export class AudioEngine {
  private static instance: AudioEngine | null = null;

  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterAnalyser: AnalyserNode | null = null;

  private deckA: AudioDeck | null = null;
  private deckB: AudioDeck | null = null;
  private crossfade: CrossfadeEngine | null = null;
  private transitionEngine: TransitionEngine | null = null;
  private scheduler: AudioScheduler = new AudioScheduler();

  private mixPlan: DJMixPlan | null = null;
  private isInitialized = false;
  private isPlaying = false;
  private isTransitionInProgress = false;

  // Listeners
  private onDeckChange?: (deckA: DeckState, deckB: DeckState) => void;
  private onTransitionChange?: (state: TransitionState) => void;
  private updateLoopId: number | null = null;

  static getInstance(): AudioEngine {
    if (!AudioEngine.instance) {
      AudioEngine.instance = new AudioEngine();
    }
    return AudioEngine.instance;
  }

  async init(): Promise<void> {
    if (this.isInitialized) return;

    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioContextClass();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.9;

    this.masterAnalyser = this.ctx.createAnalyser();
    this.masterAnalyser.fftSize = 512;
    this.masterAnalyser.smoothingTimeConstant = 0.85;

    this.masterGain.connect(this.masterAnalyser);
    this.masterAnalyser.connect(this.ctx.destination);

    // Create Decks
    this.deckA = new AudioDeck('A', this.ctx);
    this.deckB = new AudioDeck('B', this.ctx);

    // Crossfader
    this.crossfade = new CrossfadeEngine(0.0); // Start 100% Deck A

    // Connect Deck outputs to master gain
    this.deckA.outputNode.connect(this.masterGain);
    this.deckB.outputNode.connect(this.masterGain);

    // Initial equal-power gains
    const initialGains = this.crossfade.getGains(0.0);
    this.deckA.setVolume(initialGains.gainA);
    this.deckB.setVolume(initialGains.gainB);

    // Transition Engine
    this.transitionEngine = new TransitionEngine(this.deckA, this.deckB, this.crossfade);
    this.transitionEngine.setOnStateChange((tState) => {
      if (this.onTransitionChange) this.onTransitionChange(tState);
    });

    this.isInitialized = true;
    this.startUpdateLoop();
  }

  setListeners(
    onDeckChange?: (deckA: DeckState, deckB: DeckState) => void,
    onTransitionChange?: (state: TransitionState) => void
  ) {
    this.onDeckChange = onDeckChange;
    this.onTransitionChange = onTransitionChange;
  }

  loadPlan(plan: DJMixPlan) {
    this.mixPlan = plan;
    this.scheduler.setSegments(plan.plannedSegments);

    if (plan.plannedSegments.length > 0 && this.deckA) {
      const firstSegment = plan.plannedSegments[0];
      const firstSong = plan.songs.find((s) => s.id === firstSegment.songId);
      if (firstSong) {
        this.deckA.loadTrack(firstSong, firstSegment.section);
      }
    }

    if (plan.plannedSegments.length > 1 && this.deckB) {
      const secondSegment = plan.plannedSegments[1];
      const secondSong = plan.songs.find((s) => s.id === secondSegment.songId);
      if (secondSong) {
        this.deckB.loadTrack(secondSong, secondSegment.section);
      }
    }
  }

  async play(): Promise<void> {
    if (!this.isInitialized) {
      await this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    const activeDeck = this.getActiveDeck();
    if (activeDeck) {
      activeDeck.play();
      this.isPlaying = true;
    }
  }

  pause(): void {
    if (this.deckA) this.deckA.pause();
    if (this.deckB) this.deckB.pause();
    this.isPlaying = false;
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  getActiveDeck(): AudioDeck | null {
    if (!this.transitionEngine) return this.deckA;
    const activeId = this.transitionEngine.getState().activeDeck;
    return activeId === 'A' ? this.deckA : this.deckB;
  }

  getIncomingDeck(): AudioDeck | null {
    if (!this.transitionEngine) return this.deckB;
    const incomingId = this.transitionEngine.getState().incomingDeck;
    return incomingId === 'A' ? this.deckA : this.deckB;
  }

  async triggerTransition(customDurationSec = 8): Promise<void> {
    if (this.isTransitionInProgress || !this.mixPlan || !this.transitionEngine) return;

    const currentIdx = this.scheduler.getCurrentSegmentIndex();
    const nextIdx = currentIdx + 1;

    if (nextIdx >= this.mixPlan.plannedSegments.length) {
      return; // end of mix plan
    }

    const nextSegment = this.mixPlan.plannedSegments[nextIdx];
    const nextSong = this.mixPlan.songs.find((s) => s.id === nextSegment.songId);
    if (!nextSong) return;

    this.isTransitionInProgress = true;

    try {
      await this.transitionEngine.executeTransition(
        nextSong,
        nextSegment.section,
        customDurationSec
      );
      this.scheduler.setCurrentSegmentIndex(nextIdx);
    } finally {
      this.isTransitionInProgress = false;
    }
  }

  async skip(): Promise<void> {
    if (!this.mixPlan) return;
    const nextIdx = this.scheduler.advanceToNext();
    if (nextIdx !== null) {
      const seg = this.mixPlan.plannedSegments[nextIdx];
      const song = this.mixPlan.songs.find((s) => s.id === seg.songId);
      if (song) {
        const active = this.getActiveDeck();
        if (active) {
          active.loadTrack(song, seg.section);
          if (this.isPlaying) active.play();
        }
      }
    }
  }

  async previous(): Promise<void> {
    if (!this.mixPlan) return;
    const prevIdx = this.scheduler.stepBack();
    if (prevIdx !== null) {
      const seg = this.mixPlan.plannedSegments[prevIdx];
      const song = this.mixPlan.songs.find((s) => s.id === seg.songId);
      if (song) {
        const active = this.getActiveDeck();
        if (active) {
          active.loadTrack(song, seg.section);
          if (this.isPlaying) active.play();
        }
      }
    }
  }

  setCrossfader(pos: number) {
    if (!this.crossfade || !this.deckA || !this.deckB) return;
    this.crossfade.setPosition(pos);
    const { gainA, gainB } = this.crossfade.getGains(pos);
    this.deckA.setVolume(gainA);
    this.deckB.setVolume(gainB);
  }

  setDeckEQ(deckId: DeckId, high: number, mid: number, low: number) {
    const deck = deckId === 'A' ? this.deckA : this.deckB;
    if (deck) {
      deck.setEQ(high, mid, low);
    }
  }

  setMasterVolume(vol: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.05);
    }
  }

  getMasterWaveform(): Uint8Array {
    if (!this.masterAnalyser) return new Uint8Array(256);
    const data = new Uint8Array(this.masterAnalyser.frequencyBinCount);
    this.masterAnalyser.getByteFrequencyData(data);
    return data;
  }

  getDeckWaveform(deckId: DeckId): Uint8Array {
    const deck = deckId === 'A' ? this.deckA : this.deckB;
    return deck ? deck.getWaveformData() : new Uint8Array(256);
  }

  getDecksState(): { deckA: DeckState | null; deckB: DeckState | null; transition: TransitionState | null } {
    return {
      deckA: this.deckA ? this.deckA.getState() : null,
      deckB: this.deckB ? this.deckB.getState() : null,
      transition: this.transitionEngine ? this.transitionEngine.getState() : null,
    };
  }

  private startUpdateLoop() {
    const update = () => {
      if (this.deckA && this.deckB && this.onDeckChange) {
        this.onDeckChange(this.deckA.getState(), this.deckB.getState());
      }

      // Check automated transition triggers
      if (this.isPlaying && !this.isTransitionInProgress && this.mixPlan) {
        const activeDeck = this.getActiveDeck();
        if (activeDeck) {
          const currentSec = activeDeck.getCurrentTime();
          const state = activeDeck.getState();
          const targetSection = state.activeSection;
          const sectionDuration = targetSection ? targetSection.endTime - targetSection.startTime : 35;
          const elapsedInSection = targetSection ? currentSec - targetSection.startTime : currentSec;

          if (this.scheduler.checkTransitionTrigger(elapsedInSection, sectionDuration, 6)) {
            this.triggerTransition(6);
          }
        }
      }

      this.updateLoopId = requestAnimationFrame(update);
    };

    this.updateLoopId = requestAnimationFrame(update);
  }
}

