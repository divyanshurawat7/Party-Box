import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import { CrossfadeEngine } from '../src/lib/audio/CrossfadeEngine';
import { DualDeckAudioEngine } from '../src/lib/audio/DualDeckAudioEngine';
import { LibraryRepository } from '../src/lib/server/LibraryRepository';
import { hasPlausibleAudioSignature, isSupportedAudioFilename } from '../src/lib/audio/formats';

function createValidWavBuffer(durationSec = 2, sampleRate = 8000): Buffer {
  const numSamples = Math.floor(durationSec * sampleRate);
  const dataSize = numSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20); // PCM format
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28); // byte rate
  buf.writeUInt16LE(2, 32); // block align
  buf.writeUInt16LE(16, 34); // bits per sample
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const sample = Math.round(Math.sin((2 * Math.PI * 440 * i) / sampleRate) * 12000);
    buf.writeInt16LE(sample, 44 + i * 2);
  }
  return buf;
}

describe('CrossfadeEngine & DualDeckAudioEngine', () => {
  it('defaults to center (0.5) and preserves equal-power energy across range', () => {
    const cf = new CrossfadeEngine();
    expect(cf.getPosition()).toBe(0.5);

    const center = cf.getGains();
    expect(center.gainA).toBeCloseTo(Math.SQRT1_2, 5);
    expect(center.gainB).toBeCloseTo(Math.SQRT1_2, 5);
    expect(center.gainA ** 2 + center.gainB ** 2).toBeCloseTo(1.0, 5);

    const left = cf.setPosition(0);
    expect(left.gainA).toBe(1);
    expect(left.gainB).toBe(0);

    const right = cf.setPosition(1);
    expect(right.gainA).toBe(0);
    expect(right.gainB).toBe(1);

    for (const pos of [0.15, 0.33, 0.67, 0.85]) {
      const g = cf.setPosition(pos);
      expect(g.gainA ** 2 + g.gainB ** 2).toBeCloseTo(1.0, 5);
    }
  });

  it('manages Deck A and Deck B independently alongside crossfader and master volume', () => {
    const engine = new DualDeckAudioEngine(0.5);
    const trackA = {
      id: 'trk-a',
      originalFilename: 'a.wav',
      title: 'Track A',
      artist: 'Artist A',
      album: '',
      duration: 120,
      format: 'WAV',
      fileSize: 1000,
      contentHash: 'hash-a',
      storagePath: 'audio/trk-a.wav',
      audioUrl: '/api/library/media/audio/trk-a.wav',
      importedAt: new Date().toISOString(),
    };
    const trackB = {
      id: 'trk-b',
      originalFilename: 'b.wav',
      title: 'Track B',
      artist: 'Artist B',
      album: '',
      duration: 180,
      format: 'WAV',
      fileSize: 2000,
      contentHash: 'hash-b',
      storagePath: 'audio/trk-b.wav',
      audioUrl: '/api/library/media/audio/trk-b.wav',
      importedAt: new Date().toISOString(),
    };

    engine.loadTrack('A', trackA);
    engine.loadTrack('B', trackB);
    engine.seek('A', 45);
    engine.setDeckVolume('A', 0.65);

    expect(engine.getDeckState('A').currentTime).toBe(45);
    expect(engine.getDeckState('B').currentTime).toBe(0);
    expect(engine.getDeckState('B').volume).toBe(1);

    engine.setCrossfader(0.25);
    engine.setMasterVolume(0.7);
    const gains = engine.getMixGains();
    expect(gains.crossfader).toBe(0.25);
    expect(gains.masterVolume).toBe(0.7);
    expect(gains.deckVolumeA).toBe(0.65);
    expect(gains.deckVolumeB).toBe(1);

    engine.eject('A');
    expect(engine.getDeckState('A').status).toBe('empty');
    expect(engine.getDeckState('B').track?.id).toBe('trk-b');
    engine.destroy();
  });
});

describe('Permanent Music Library Repository & Integrity Checks', () => {
  let tmpLibraryDir = '';
  const prevEnv = process.env.PARTYMODE_LIBRARY_DIR;

  beforeAll(async () => {
    tmpLibraryDir = await fs.mkdtemp(path.join(os.tmpdir(), 'partymode-lib-test-'));
    process.env.PARTYMODE_LIBRARY_DIR = tmpLibraryDir;
  });

  afterAll(async () => {
    if (prevEnv === undefined) {
      delete process.env.PARTYMODE_LIBRARY_DIR;
    } else {
      process.env.PARTYMODE_LIBRARY_DIR = prevEnv;
    }
    if (tmpLibraryDir) {
      await fs.rm(tmpLibraryDir, { recursive: true, force: true });
    }
  });

  it('imports valid audio permanently, skips unsupported & duplicate files, rejects corrupt files, and deletes safely', async () => {
    expect(isSupportedAudioFilename('song.mp3')).toBe(true);
    expect(isSupportedAudioFilename('song.FLAC')).toBe(true);
    expect(isSupportedAudioFilename('notes.txt')).toBe(false);

    const wavBuf = createValidWavBuffer(2.5, 8000);
    expect(hasPlausibleAudioSignature(wavBuf, '.wav')).toBe(true);
    expect(hasPlausibleAudioSignature(Buffer.from('corrupt text data'), '.mp3')).toBe(false);

    // 1. Unsupported extension
    const unsupported = await LibraryRepository.importTrackBuffer({
      buffer: Buffer.from('hello'),
      originalFilename: 'readme.txt',
    });
    expect(unsupported.status).toBe('skipped_unsupported');

    // 2. Corrupted MP3
    const corrupt = await LibraryRepository.importTrackBuffer({
      buffer: Buffer.from('not a real mp3 audio file at all!!!'),
      originalFilename: 'broken.mp3',
    });
    expect(corrupt.status).toBe('failed_corrupt');

    // 3. Valid import stored permanently on disk
    const imported = await LibraryRepository.importTrackBuffer({
      buffer: wavBuf,
      originalFilename: 'Sunset Groove.wav',
      relativePath: 'My Folder/Nested/Sunset Groove.wav',
    });
    expect(imported.status).toBe('imported');
    if (imported.status !== 'imported') return;

    expect(imported.track.title).toBe('Sunset Groove');
    expect(imported.track.format).toBe('WAV');
    expect(imported.track.duration).toBeGreaterThan(2);

    // Managed file exists outside source path
    const managedPath = path.join(tmpLibraryDir, imported.track.storagePath);
    const stat = await fs.stat(managedPath);
    expect(stat.size).toBe(wavBuf.length);

    // 4. Duplicate detection by content hash
    const dup = await LibraryRepository.importTrackBuffer({
      buffer: wavBuf,
      originalFilename: 'Sunset Groove Copy.wav',
    });
    expect(dup.status).toBe('skipped_duplicate');

    // 5. Persistence retrieval
    const all = await LibraryRepository.getAllTracks();
    expect(all.length).toBe(1);
    expect(all[0].missingFile).toBe(false);

    // 6. Safe delete removes DB entry & managed audio file
    const deleted = await LibraryRepository.deleteTrack(imported.track.id);
    expect(deleted).toBe(true);
    expect((await LibraryRepository.getAllTracks()).length).toBe(0);
    await expect(fs.stat(managedPath)).rejects.toThrow();
  });
});
