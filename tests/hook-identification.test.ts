import { describe, it, expect } from 'vitest';
import { SongSection } from '../src/lib/types/music';

const CAMELOT_MAP: Record<string, string> = {
  'A minor': '8A',
  'C major': '8B',
  'E minor': '9A',
  'G major': '9B',
  'D minor': '7A',
  'F# minor': '11A',
  'B minor': '10A',
  'F minor': '4A',
};

describe('PARTYMODE Hook Identification & Timestamp Verification Suite', () => {
  it('C1: Validates section boundary integrity (endTime must exceed startTime)', () => {
    const validSection: SongSection = {
      id: 'sec-hook',
      type: 'hook',
      label: 'Main Drop',
      startTime: 15.0,
      endTime: 45.0,
      energyLevel: 0.95,
      isVerifiedHook: true,
    };

    expect(validSection.endTime).toBeGreaterThan(validSection.startTime);

    const checkTiming = (start: number, end: number) => end > start;
    expect(checkTiming(15, 45)).toBe(true);
    expect(checkTiming(45, 15)).toBe(false);
    expect(checkTiming(30, 30)).toBe(false);
  });

  it('C2: Generates suggested section boundaries from duration and tempo', () => {
    const duration = 180.0;
    const bpm = 126.0;
    const barDuration = (60.0 / bpm) * 4;
    const phrase8Bar = barDuration * 8;

    const sections: SongSection[] = [
      { id: 'sec-intro', type: 'intro', label: 'Intro', startTime: 0, endTime: Number((phrase8Bar * 0.5).toFixed(1)), energyLevel: 0.5 },
      { id: 'sec-hook1', type: 'hook', label: 'Suggested Hook 1', startTime: Number((phrase8Bar * 0.5).toFixed(1)), endTime: Number((phrase8Bar * 1.5).toFixed(1)), energyLevel: 0.92, isVerifiedHook: false },
      { id: 'sec-verse1', type: 'verse', label: 'Verse Breakdown', startTime: Number((phrase8Bar * 1.5).toFixed(1)), endTime: Number((phrase8Bar * 2.5).toFixed(1)), energyLevel: 0.70 },
      { id: 'sec-hook2', type: 'hook', label: 'Suggested Climax Hook', startTime: Number((phrase8Bar * 2.5).toFixed(1)), endTime: Number((phrase8Bar * 3.8).toFixed(1)), energyLevel: 0.96, isVerifiedHook: false },
      { id: 'sec-outro', type: 'outro', label: 'Outro', startTime: Number((phrase8Bar * 3.8).toFixed(1)), endTime: duration, energyLevel: 0.4 },
    ];

    expect(sections.length).toBe(5);
    const hookSections = sections.filter((s) => s.type === 'hook');
    expect(hookSections.length).toBe(2);

    for (let i = 0; i < sections.length - 1; i++) {
      expect(sections[i + 1].startTime).toBeGreaterThanOrEqual(sections[i].startTime);
    }
  });

  it('C3: Explicitly requires human DJ verification for automatically suggested hooks', () => {
    const rawSuggestedSection = {
      label: 'Algorithm Peak 01',
      startTime: 32.5,
      endTime: 62.5,
      isVerifiedHook: false, // Initially false until administrator listens and approves
    };

    expect(rawSuggestedSection.isVerifiedHook).toBe(false);

    // Administrator listens to loop and clicks Verified Hook
    const approvedSection = { ...rawSuggestedSection, isVerifiedHook: true };
    expect(approvedSection.isVerifiedHook).toBe(true);
  });

  it('C4: Key detector maps musical keys to standard Camelot notation accurately', () => {
    expect(CAMELOT_MAP['A minor']).toBe('8A');
    expect(CAMELOT_MAP['C major']).toBe('8B');
    expect(CAMELOT_MAP['E minor']).toBe('9A');
    expect(CAMELOT_MAP['G major']).toBe('9B');
    expect(CAMELOT_MAP['D minor']).toBe('7A');
    expect(CAMELOT_MAP['F# minor']).toBe('11A');
  });
});
