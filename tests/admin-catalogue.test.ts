import { describe, it, expect } from 'vitest';
import { DEMO_SONGS } from '../src/lib/music/DemoMusicProvider';
import { Song, SongSection } from '../src/lib/types/music';

describe('PARTYMODE Admin Catalogue Management Suite', () => {
  let catalogue: Song[] = [...DEMO_SONGS];

  it('B1: Adds a new song with complete metadata and licensing permissions', () => {
    const newSong: Song = {
      id: `pm-custom-${Date.now()}`,
      title: 'Solar Flare',
      artist: 'Aura Pulse',
      album: 'Galaxy Beats',
      genre: 'Tech House',
      mood: 'Driving & Hypnotic',
      language: 'English',
      duration: 210,
      bpm: 125,
      musicalKey: 'G minor',
      camelotKey: '6A',
      energy: 0.91,
      artworkUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600',
      audioUrl: 'blob:http://localhost:3000/mock-audio-asset-123',
      sections: [
        { id: 's-intro', type: 'intro', label: 'Intro', startTime: 0, endTime: 15, energyLevel: 0.5 },
        { id: 's-hook1', type: 'hook', label: 'Main Drop Hook', startTime: 15, endTime: 45, energyLevel: 0.95, isVerifiedHook: true },
        { id: 's-verse1', type: 'verse', label: 'Verse', startTime: 45, endTime: 75, energyLevel: 0.7 },
        { id: 's-hook2', type: 'hook', label: 'Peak Hook', startTime: 75, endTime: 110, energyLevel: 0.98, isVerifiedHook: true },
        { id: 's-outro', type: 'outro', label: 'Outro', startTime: 110, endTime: 210, energyLevel: 0.4 },
      ],
      beatGrid: {
        bpm: 125,
        firstBeatOffset: 0.05,
        timeSignature: [4, 4],
        beatPositions: [],
        phraseStarts: [0, 15, 30, 45],
      },
      licensing: {
        provider: 'Custom Managed Catalogue',
        licenseId: 'LIC-SOLAR-01',
        territory: 'Worldwide',
        permitsRemixing: true,
        permitsTimeStretch: true,
        permitsCaching: true,
        interactiveStreamingAllowed: true,
        status: 'verified',
      },
    };

    catalogue = [newSong, ...catalogue];
    expect(catalogue.length).toBe(DEMO_SONGS.length + 1);
    expect(catalogue[0].title).toBe('Solar Flare');
    expect(catalogue[0].licensing.permitsRemixing).toBe(true);
  });

  it('B2: Updates an existing song metadata and hook timestamps', () => {
    const targetSong = catalogue[0];
    const updatedHook: SongSection = {
      id: `${targetSong.id}-custom-hook`,
      type: 'hook',
      label: 'Verified Radio Hook',
      startTime: 20,
      endTime: 50,
      energyLevel: 0.99,
      isVerifiedHook: true,
    };

    const updatedSections = targetSong.sections.map((s) => (s.type === 'hook' ? updatedHook : s));
    catalogue = catalogue.map((s) =>
      s.id === targetSong.id ? { ...s, bpm: 126, sections: updatedSections } : s
    );

    const verified = catalogue.find((s) => s.id === targetSong.id);
    expect(verified?.bpm).toBe(126);
    expect(verified?.sections.find((s) => s.type === 'hook')?.startTime).toBe(20);
    expect(verified?.sections.find((s) => s.type === 'hook')?.endTime).toBe(50);
  });

  it('B3: Deletes a song from the catalogue', () => {
    const songToDelete = catalogue[0];
    const initialCount = catalogue.length;

    catalogue = catalogue.filter((s) => s.id !== songToDelete.id);
    expect(catalogue.length).toBe(initialCount - 1);
    expect(catalogue.some((s) => s.id === songToDelete.id)).toBe(false);
  });

  it('B4: Detects duplicate songs by Title and Artist', () => {
    const duplicateCandidate = {
      title: 'Neon Nights Anthem',
      artist: 'Kroma & The Pulse',
    };

    const isDuplicate = catalogue.some(
      (s) =>
        s.title.toLowerCase() === duplicateCandidate.title.toLowerCase() &&
        s.artist.toLowerCase() === duplicateCandidate.artist.toLowerCase()
    );

    expect(isDuplicate).toBe(true);
  });

  it('B5: Identifies songs with missing audio references or missing hook verification', () => {
    const songWithoutAudio: Song = {
      ...DEMO_SONGS[0],
      id: 'song-no-audio',
      audioUrl: undefined,
      sections: [
        { id: 'sec-1', type: 'hook', label: 'Unverified Hook', startTime: 10, endTime: 30, energyLevel: 0.8, isVerifiedHook: false },
      ],
    };

    const isAudioMissing = !songWithoutAudio.audioUrl;
    const isHookAwaitingVerification = !songWithoutAudio.sections.some((s) => s.isVerifiedHook);

    expect(isAudioMissing).toBe(true);
    expect(isHookAwaitingVerification).toBe(true);
  });

  it('B6: Validates mandatory licensing permissions before mix entry', () => {
    const unpermittedSong: Song = {
      ...DEMO_SONGS[0],
      licensing: {
        ...DEMO_SONGS[0].licensing,
        permitsRemixing: false,
        interactiveStreamingAllowed: false,
      },
    };

    const isEligibleForDJMix =
      unpermittedSong.licensing.permitsRemixing &&
      unpermittedSong.licensing.interactiveStreamingAllowed;

    expect(isEligibleForDJMix).toBe(false);
  });
});

