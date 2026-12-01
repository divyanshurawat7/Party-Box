import { CrossfadeEngine } from './CrossfadeEngine';
import type { DeckId, DeckState, DeckStatus, LibraryTrack } from '../types/dj';

const INITIAL_CROSSFADER = 0.5;
const INITIAL_MASTER_VOLUME = 0.9;
const INITIAL_DECK_VOLUME = 1.0;

class DeckChannel {
  readonly id: DeckId;
  private ctx: AudioContext | null = null;
  private deckGain: GainNode | null = null;
  private crossfadeGain: GainNode | null = null;
  private mediaEl: HTMLAudioElement | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;

  private track: LibraryTrack | null = null;
  private status: DeckStatus = 'empty';
  private duration = 0;
  private pausedTime = 0;
  private pendingSeekTime: number | null = null;
  private volume = INITIAL_DECK_VOLUME;
  private crossfadeWeight = Math.cos(INITIAL_CROSSFADER * 0.5 * Math.PI);
  private error: string | null = null;

  private onStateChange: () => void;

  private readonly handleLoadedMetadata = () => {
    const el = this.mediaEl;
    if (!el) return;
    if (el.duration && Number.isFinite(el.duration) && el.duration > 0) {
      this.duration = el.duration;
    }
    if (this.status === 'loading') {
      this.status = 'ready';
    }
    if (this.pendingSeekTime !== null) {
      const clamped = Math.max(
        0,
        Math.min(this.pendingSeekTime, this.duration || this.pendingSeekTime)
      );
      try {
        el.currentTime = clamped;
        this.pausedTime = clamped;
      } catch {
        // Keep pendingSeekTime for canplay
      }
    }
    this.onStateChange();
  };

  private readonly handleCanPlay = () => {
    const el = this.mediaEl;
    if (!el) return;
    if (this.status === 'loading') {
      this.status = 'ready';
    }
    if (this.pendingSeekTime !== null) {
      const clamped = Math.max(
        0,
        Math.min(this.pendingSeekTime, this.duration || el.duration || this.pendingSeekTime)
      );
      try {
        el.currentTime = clamped;
        this.pausedTime = clamped;
        this.pendingSeekTime = null;
      } catch {
        // Ignore if not seekable yet
      }
    }
    this.onStateChange();
  };

  private readonly handleEnded = () => {
    this.status = 'ready';
    this.pausedTime = 0;
    if (this.mediaEl) {
      try {
        this.mediaEl.currentTime = 0;
      } catch {
        // ignore
      }
    }
    this.onStateChange();
  };

  private readonly handleError = () => {
    const mediaErr = this.mediaEl?.error;
    let message = 'Unable to play this audio file.';
    if (mediaErr) {
      switch (mediaErr.code) {
        case mediaErr.MEDIA_ERR_NETWORK:
          message = 'Network error while loading audio file.';
          break;
        case mediaErr.MEDIA_ERR_DECODE:
          message = 'Audio file could not be decoded (corrupted or invalid stream).';
          break;
        case mediaErr.MEDIA_ERR_SRC_NOT_SUPPORTED:
          message = 'Audio format is not supported by this browser.';
          break;
        default:
          message = 'Playback error occurred on this deck.';
      }
    }
    this.status = 'error';
    this.error = message;
    this.onStateChange();
  };

  constructor(id: DeckId, onStateChange: () => void) {
    this.id = id;
    this.onStateChange = onStateChange;
  }

  attachToAudioContext(ctx: AudioContext, masterGain: GainNode) {
    if (this.ctx === ctx && this.crossfadeGain) return;
    this.ctx = ctx;

    this.deckGain = ctx.createGain();
    this.deckGain.gain.value = this.volume;

    this.crossfadeGain = ctx.createGain();
    this.crossfadeGain.gain.value = this.crossfadeWeight;

    this.deckGain.connect(this.crossfadeGain);
    this.crossfadeGain.connect(masterGain);

    this.ensureMediaElement();
  }

  private ensureMediaElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;

    if (!this.mediaEl) {
      const el = new Audio();
      el.crossOrigin = 'anonymous';
      el.preload = 'auto';
      el.addEventListener('loadedmetadata', this.handleLoadedMetadata);
      el.addEventListener('canplay', this.handleCanPlay);
      el.addEventListener('ended', this.handleEnded);
      el.addEventListener('error', this.handleError);
      this.mediaEl = el;
    }

    if (this.ctx && this.deckGain && !this.sourceNode) {
      // Connect HTMLAudioElement to a single MediaElementAudioSourceNode once
      this.sourceNode = this.ctx.createMediaElementSource(this.mediaEl);
      this.sourceNode.connect(this.deckGain);
    }

    return this.mediaEl;
  }

  loadTrack(track: LibraryTrack) {
    this.stop();
    this.track = track;
    this.duration = track.duration || 0;
    this.pausedTime = 0;
    this.pendingSeekTime = null;
    this.error = track.missingFile
      ? 'Audio file is missing from managed library storage.'
      : null;

    if (track.missingFile) {
      this.status = 'error';
      this.onStateChange();
      return;
    }

    const el = this.ensureMediaElement();
    if (!el) {
      this.status = 'ready';
      this.onStateChange();
      return;
    }

    this.status = 'loading';
    el.src = track.audioUrl;
    el.load();
    this.onStateChange();
  }

  async play(): Promise<void> {
    if (!this.track || this.track.missingFile) return;

    if (this.ctx && this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    const el = this.ensureMediaElement();
    if (!el) return;

    if (this.pendingSeekTime !== null && el.readyState >= 1) {
      try {
        el.currentTime = this.pendingSeekTime;
        this.pendingSeekTime = null;
      } catch {
        // ignore
      }
    }

    try {
      await el.play();
      this.status = 'playing';
      this.error = null;
    } catch (err) {
      const name = (err as { name?: string })?.name;
      if (name === 'NotAllowedError') {
        this.error = 'Browser blocked playback before interaction. Click Play again.';
      } else {
        this.error = (err as Error)?.message || 'Failed to start playback.';
      }
      this.status = 'paused';
    }
    this.onStateChange();
  }

  pause() {
    if (this.status !== 'playing') return;
    if (this.mediaEl) {
      this.pausedTime = this.getCurrentTime();
      this.mediaEl.pause();
    }
    this.status = this.track ? 'paused' : 'empty';
    this.onStateChange();
  }

  stop() {
    this.pausedTime = 0;
    this.pendingSeekTime = null;
    if (this.mediaEl) {
      this.mediaEl.pause();
      try {
        if (this.mediaEl.readyState >= 1) {
          this.mediaEl.currentTime = 0;
        }
      } catch {
        // ignore
      }
    }
    if (this.track) {
      this.status = this.error ? 'error' : 'ready';
    } else {
      this.status = 'empty';
    }
    this.onStateChange();
  }

  restart() {
    this.seek(0);
  }

  seek(seconds: number) {
    if (!this.track) return;
    const maxDur = this.duration > 0 ? this.duration : seconds;
    const clamped = Math.max(0, Math.min(seconds, maxDur));
    this.pausedTime = clamped;

    if (this.mediaEl) {
      if (this.mediaEl.readyState >= 1) {
        try {
          this.mediaEl.currentTime = clamped;
          this.pendingSeekTime = null;
        } catch {
          this.pendingSeekTime = clamped;
        }
      } else {
        this.pendingSeekTime = clamped;
      }
    }
    this.onStateChange();
  }

  eject() {
    if (this.mediaEl) {
      this.mediaEl.pause();
      this.mediaEl.removeAttribute('src');
      this.mediaEl.load();
    }
    this.track = null;
    this.status = 'empty';
    this.duration = 0;
    this.pausedTime = 0;
    this.pendingSeekTime = null;
    this.error = null;
    this.onStateChange();
  }

  setVolume(vol: number) {
    const clamped = Math.max(0, Math.min(1, vol));
    this.volume = clamped;
    if (this.deckGain && this.ctx) {
      this.deckGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.015);
    }
    this.onStateChange();
  }

  setCrossfadeWeight(weight: number) {
    const clamped = Math.max(0, Math.min(1, weight));
    this.crossfadeWeight = clamped;
    if (this.crossfadeGain && this.ctx) {
      this.crossfadeGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.015);
    }
  }

  getCurrentTime(): number {
    if (this.mediaEl && this.mediaEl.readyState >= 1) {
      if (this.pendingSeekTime !== null) return this.pendingSeekTime;
      const t = this.mediaEl.currentTime;
      return Number.isFinite(t) ? t : this.pausedTime;
    }
    return this.pausedTime;
  }

  getVolume(): number {
    return this.volume;
  }

  getCrossfadeWeight(): number {
    return this.crossfadeWeight;
  }

  getState(): DeckState {
    const liveDuration =
      this.mediaEl?.duration && Number.isFinite(this.mediaEl.duration) && this.mediaEl.duration > 0
        ? this.mediaEl.duration
        : this.duration;

    return {
      id: this.id,
      track: this.track,
      status: this.status,
      currentTime: this.getCurrentTime(),
      duration: liveDuration,
      volume: this.volume,
      error: this.error,
    };
  }

  destroy() {
    if (this.mediaEl) {
      this.mediaEl.pause();
      this.mediaEl.removeEventListener('loadedmetadata', this.handleLoadedMetadata);
      this.mediaEl.removeEventListener('canplay', this.handleCanPlay);
      this.mediaEl.removeEventListener('ended', this.handleEnded);
      this.mediaEl.removeEventListener('error', this.handleError);
      this.mediaEl.removeAttribute('src');
      this.mediaEl.load();
      this.mediaEl = null;
    }
    try {
      this.sourceNode?.disconnect();
      this.deckGain?.disconnect();
      this.crossfadeGain?.disconnect();
    } catch {
      // ignore disconnect errors during teardown
    }
    this.sourceNode = null;
    this.deckGain = null;
    this.crossfadeGain = null;
    this.ctx = null;
  }
}

export class DualDeckAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private crossfadeEngine: CrossfadeEngine;
  private masterVolume = INITIAL_MASTER_VOLUME;

  private deckA: DeckChannel;
  private deckB: DeckChannel;
  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private listeners = new Set<() => void>();

  constructor(initialCrossfader = INITIAL_CROSSFADER) {
    this.crossfadeEngine = new CrossfadeEngine(initialCrossfader);
    const notify = () => this.emit();
    this.deckA = new DeckChannel('A', notify);
    this.deckB = new DeckChannel('B', notify);

    const { gainA, gainB } = this.crossfadeEngine.getGains();
    this.deckA.setCrossfadeWeight(gainA);
    this.deckB.setCrossfadeWeight(gainB);
  }

  private ensureContext(): void {
    if (typeof window === 'undefined') return;
    if (this.ctx) return;

    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const masterGain = ctx.createGain();
    masterGain.gain.value = this.masterVolume;
    masterGain.connect(ctx.destination);

    this.ctx = ctx;
    this.masterGain = masterGain;

    this.deckA.attachToAudioContext(ctx, masterGain);
    this.deckB.attachToAudioContext(ctx, masterGain);

    const { gainA, gainB } = this.crossfadeEngine.getGains();
    this.deckA.setCrossfadeWeight(gainA);
    this.deckB.setCrossfadeWeight(gainB);
  }

  startPolling() {
    if (this.pollTimer || typeof window === 'undefined') return;
    this.pollTimer = setInterval(() => {
      const stateA = this.deckA.getState();
      const stateB = this.deckB.getState();
      if (stateA.status === 'playing' || stateB.status === 'playing') {
        this.emit();
      }
    }, 100);
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    for (const cb of this.listeners) {
      cb();
    }
  }

  private getDeck(id: DeckId): DeckChannel {
    return id === 'A' ? this.deckA : this.deckB;
  }

  loadTrack(deckId: DeckId, track: LibraryTrack) {
    this.ensureContext();
    this.getDeck(deckId).loadTrack(track);
  }

  async play(deckId: DeckId): Promise<void> {
    this.ensureContext();
    await this.getDeck(deckId).play();
  }

  pause(deckId: DeckId) {
    this.getDeck(deckId).pause();
  }

  stop(deckId: DeckId) {
    this.getDeck(deckId).stop();
  }

  restart(deckId: DeckId) {
    this.getDeck(deckId).restart();
  }

  seek(deckId: DeckId, seconds: number) {
    this.getDeck(deckId).seek(seconds);
  }

  eject(deckId: DeckId) {
    this.getDeck(deckId).eject();
  }

  setDeckVolume(deckId: DeckId, volume: number) {
    this.getDeck(deckId).setVolume(volume);
  }

  setCrossfader(position: number) {
    const { gainA, gainB } = this.crossfadeEngine.setPosition(position);
    this.deckA.setCrossfadeWeight(gainA);
    this.deckB.setCrossfadeWeight(gainB);
    this.emit();
  }

  getCrossfader(): number {
    return this.crossfadeEngine.getPosition();
  }

  setMasterVolume(volume: number) {
    const clamped = Math.max(0, Math.min(1, volume));
    this.masterVolume = clamped;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.015);
    }
    this.emit();
  }

  getMasterVolume(): number {
    return this.masterVolume;
  }

  getMixGains() {
    const { gainA, gainB } = this.crossfadeEngine.getGains();
    return {
      crossfader: this.crossfadeEngine.getPosition(),
      crossfadeGainA: gainA,
      crossfadeGainB: gainB,
      deckVolumeA: this.deckA.getVolume(),
      deckVolumeB: this.deckB.getVolume(),
      masterVolume: this.masterVolume,
    };
  }

  getDeckState(deckId: DeckId): DeckState {
    return this.getDeck(deckId).getState();
  }

  getSnapshot() {
    return {
      deckA: this.deckA.getState(),
      deckB: this.deckB.getState(),
      crossfader: this.crossfadeEngine.getPosition(),
      masterVolume: this.masterVolume,
      gains: this.getMixGains(),
    };
  }

  destroy() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    this.deckA.destroy();
    this.deckB.destroy();
    try {
      this.masterGain?.disconnect();
      if (this.ctx && this.ctx.state !== 'closed') {
        void this.ctx.close().catch(() => undefined);
      }
    } catch {
      // ignore teardown errors
    }
    this.masterGain = null;
    this.ctx = null;
    this.listeners.clear();
  }
}
