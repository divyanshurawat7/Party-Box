import { Song, SongSection } from '../types/music';
import { DeckId, DeckState, EQState } from './types';

export class AudioDeck {
  readonly id: DeckId;
  private ctx: AudioContext;

  // Nodes
  readonly inputNode: GainNode;
  readonly lowNode: BiquadFilterNode;
  readonly midNode: BiquadFilterNode;
  readonly highNode: BiquadFilterNode;
  readonly channelGain: GainNode;
  readonly analyserNode: AnalyserNode;
  readonly outputNode: GainNode;

  // State
  private currentSong: Song | null = null;
  private currentSection: SongSection | null = null;
  private isPlaying = false;
  private playbackRate = 1.0;
  private startTime = 0;
  private pausedTime = 0;
  private duration = 0;

  // Synthesis engine for licensed offline demo playback
  private synthInterval: number | null = null;
  private beatStep = 0;

  // Callbacks
  private onTimeUpdate?: (time: number) => void;
  private onEnded?: () => void;

  constructor(id: DeckId, ctx: AudioContext) {
    this.id = id;
    this.ctx = ctx;

    // Create Audio Nodes
    this.inputNode = ctx.createGain();

    // 3-band DJ EQ
    this.lowNode = ctx.createBiquadFilter();
    this.lowNode.type = 'lowshelf';
    this.lowNode.frequency.value = 320; // 320Hz low shelf
    this.lowNode.gain.value = 0;

    this.midNode = ctx.createBiquadFilter();
    this.midNode.type = 'peaking';
    this.midNode.frequency.value = 1200; // 1.2kHz mid peak
    this.midNode.Q.value = 1.0;
    this.midNode.gain.value = 0;

    this.highNode = ctx.createBiquadFilter();
    this.highNode.type = 'highshelf';
    this.highNode.frequency.value = 4000; // 4kHz high shelf
    this.highNode.gain.value = 0;

    this.channelGain = ctx.createGain();
    this.channelGain.gain.value = 1.0;

    this.analyserNode = ctx.createAnalyser();
    this.analyserNode.fftSize = 256;
    this.analyserNode.smoothingTimeConstant = 0.8;

    this.outputNode = ctx.createGain();

    // Connect Audio Graph
    // input -> low -> mid -> high -> channelGain -> analyser -> output
    this.inputNode.connect(this.lowNode);
    this.lowNode.connect(this.midNode);
    this.midNode.connect(this.highNode);
    this.highNode.connect(this.channelGain);
    this.channelGain.connect(this.analyserNode);
    this.analyserNode.connect(this.outputNode);
  }

  loadTrack(song: Song, initialSection?: SongSection) {
    this.stop();
    this.currentSong = song;
    this.currentSection = initialSection || song.sections[0] || null;
    this.duration = song.duration;
    this.pausedTime = this.currentSection ? this.currentSection.startTime : 0;
  }

  setSection(section: SongSection) {
    this.currentSection = section;
    this.pausedTime = section.startTime;
  }

  play() {
    if (!this.currentSong) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.isPlaying = true;
    this.startTime = this.ctx.currentTime - this.pausedTime / this.playbackRate;
    this.startSynthPlayback();
  }

  pause() {
    if (!this.isPlaying) return;
    this.pausedTime = this.getCurrentTime();
    this.isPlaying = false;
    this.stopSynthPlayback();
  }

  stop() {
    this.isPlaying = false;
    this.pausedTime = 0;
    this.stopSynthPlayback();
  }

  seek(seconds: number) {
    const clamped = Math.max(0, Math.min(seconds, this.duration));
    this.pausedTime = clamped;
    if (this.isPlaying) {
      this.startTime = this.ctx.currentTime - clamped / this.playbackRate;
    }
  }

  getCurrentTime(): number {
    if (!this.isPlaying) return this.pausedTime;
    const elapsed = (this.ctx.currentTime - this.startTime) * this.playbackRate;
    return Math.min(elapsed, this.duration);
  }

  setPlaybackRate(rate: number) {
    this.playbackRate = Math.max(0.5, Math.min(rate, 2.0));
  }

  setVolume(vol: number) {
    const clamped = Math.max(0, Math.min(vol, 1.0));
    this.channelGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.03);
  }

  setEQ(highDb: number, midDb: number, lowDb: number) {
    const now = this.ctx.currentTime;
    this.highNode.gain.setTargetAtTime(highDb, now, 0.05);
    this.midNode.gain.setTargetAtTime(midDb, now, 0.05);
    this.lowNode.gain.setTargetAtTime(lowDb, now, 0.05);
  }

  getAnalyserData(): Uint8Array {
    const buffer = new Uint8Array(this.analyserNode.frequencyBinCount);
    this.analyserNode.getByteFrequencyData(buffer);
    return buffer;
  }

  getWaveformData(): Uint8Array {
    const buffer = new Uint8Array(this.analyserNode.fftSize);
    this.analyserNode.getByteTimeDomainData(buffer);
    return buffer;
  }

  getState(): DeckState {
    return {
      id: this.id,
      song: this.currentSong,
      activeSection: this.currentSection,
      status: !this.currentSong ? 'empty' : this.isPlaying ? 'playing' : 'paused',
      currentTime: this.getCurrentTime(),
      duration: this.duration,
      bpm: this.currentSong ? this.currentSong.bpm : 120,
      effectiveBpm: this.currentSong ? Math.round(this.currentSong.bpm * this.playbackRate) : 120,
      pitchShiftRatio: this.playbackRate,
      volume: this.channelGain.gain.value,
      eq: {
        high: this.highNode.gain.value,
        mid: this.midNode.gain.value,
        low: this.lowNode.gain.value,
      },
      isMuted: this.channelGain.gain.value === 0,
    };
  }

  // --- Real-time Rhythmic Audio Synthesis (Web Audio API Stems) ---
  private startSynthPlayback() {
    this.stopSynthPlayback();
    if (!this.currentSong) return;

    const bpm = this.currentSong.bpm * this.playbackRate;
    const intervalMs = (60 / bpm / 4) * 1000; // 16th note subdivisions

    this.synthInterval = window.setInterval(() => {
      if (!this.isPlaying) return;
      this.triggerStep();
    }, intervalMs);
  }

  private stopSynthPlayback() {
    if (this.synthInterval !== null) {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
    }
  }

  private triggerStep() {
    if (!this.currentSong) return;
    const step = this.beatStep % 16;
    const isQuarter = step % 4 === 0;
    const now = this.ctx.currentTime;
    const recipe = this.currentSong.synthRecipe;

    // Kick on quarter notes
    if (isQuarter) {
      this.playKick(now);
    }

    // Hi-hat on off-beats
    if (step % 2 === 1) {
      this.playHiHat(now);
    }

    // Bass & Chord Stabs
    if (step === 0 || step === 6 || step === 10) {
      const freq = recipe ? recipe.bassFreq : 110;
      this.playBassStab(now, freq);
    }

    if (step === 2 || step === 8 || step === 14) {
      const lead = recipe ? recipe.leadFreq : 440;
      this.playMelodicChirp(now, lead);
    }

    this.beatStep++;
  }

  private playKick(time: number) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.12);

    gain.gain.setValueAtTime(0.7, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

    osc.connect(gain);
    gain.connect(this.inputNode);

    osc.start(time);
    osc.stop(time + 0.2);
  }

  private playHiHat(time: number) {
    // Filtered white noise hat
    const bufferSize = this.ctx.sampleRate * 0.04;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 7500;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.inputNode);

    noise.start(time);
  }

  private playBassStab(time: number, baseFreq: number) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(baseFreq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, time);
    filter.frequency.exponentialRampToValueAtTime(120, time + 0.15);

    gain.gain.setValueAtTime(0.4, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.inputNode);

    osc.start(time);
    osc.stop(time + 0.25);
  }

  private playMelodicChirp(time: number, freq: number) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.25, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);

    osc.connect(gain);
    gain.connect(this.inputNode);

    osc.start(time);
    osc.stop(time + 0.18);
  }
}

