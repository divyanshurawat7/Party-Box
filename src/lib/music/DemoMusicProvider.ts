import { Song } from '../types/music';

export const DEMO_SONGS: Song[] = [
  {
    id: 'pm-track-01',
    title: 'Neon Nights Anthem',
    artist: 'Kroma & The Pulse',
    album: 'Future Horizon',
    genre: 'Tech House',
    subGenre: 'Club Peak',
    mood: 'Hypnotic & Driving',
    language: 'English',
    duration: 196,
    bpm: 126,
    musicalKey: 'A minor',
    camelotKey: '8A',
    energy: 0.88,
    artworkUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
    synthRecipe: {
      bassFreq: 110, // A2
      leadFreq: 440,
      drumPattern: 'four-on-floor',
      chordProgression: [220, 261.63, 329.63, 392.0], // Am7
    },
    sections: [
      { id: 's1-intro', type: 'intro', label: 'Intro (Build)', startTime: 0, endTime: 15, energyLevel: 0.5 },
      { id: 's1-hook1', type: 'hook', label: 'Main Vocal Hook', startTime: 15, endTime: 45, energyLevel: 0.95, isVerifiedHook: true },
      { id: 's1-verse1', type: 'verse', label: 'Groove Verse', startTime: 45, endTime: 75, energyLevel: 0.72 },
      { id: 's1-hook2', type: 'hook', label: 'Peak Drop Hook', startTime: 75, endTime: 115, energyLevel: 0.98, isVerifiedHook: true },
      { id: 's1-outro', type: 'outro', label: 'Percussive Outro', startTime: 115, endTime: 140, energyLevel: 0.4 },
    ],
    beatGrid: {
      bpm: 126,
      firstBeatOffset: 0.05,
      timeSignature: [4, 4],
      beatPositions: [],
      phraseStarts: [0, 15.2, 30.4, 45.6, 76.0, 106.4],
    },
    licensing: {
      provider: 'Demo & Royalty-Free Archive',
      licenseId: 'LIC-PARTYMODE-DEMO-01',
      territory: 'Worldwide',
      permitsRemixing: true,
      permitsTimeStretch: true,
      permitsCaching: true,
      interactiveStreamingAllowed: true,
      status: 'verified',
    },
  },
  {
    id: 'pm-track-02',
    title: 'Midnight Riviera',
    artist: 'Solaris Wave',
    album: 'Coastline Express',
    genre: 'Melodic Techno',
    subGenre: 'Afterhours',
    mood: 'Euphoric & Deep',
    language: 'Instrumental',
    duration: 210,
    bpm: 124,
    musicalKey: 'E minor',
    camelotKey: '9A',
    energy: 0.82,
    artworkUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&auto=format&fit=crop&q=80',
    synthRecipe: {
      bassFreq: 82.41, // E2
      leadFreq: 329.63,
      drumPattern: 'four-on-floor',
      chordProgression: [164.81, 196.0, 246.94, 293.66], // Em7
    },
    sections: [
      { id: 's2-intro', type: 'intro', label: 'Atmospheric Intro', startTime: 0, endTime: 16, energyLevel: 0.45 },
      { id: 's2-hook1', type: 'hook', label: 'Melodic Synth Hook', startTime: 16, endTime: 48, energyLevel: 0.92, isVerifiedHook: true },
      { id: 's2-verse1', type: 'verse', label: 'Arp Verse', startTime: 48, endTime: 80, energyLevel: 0.70 },
      { id: 's2-hook2', type: 'hook', label: 'Extended Euphoric Drop', startTime: 80, endTime: 125, energyLevel: 0.96, isVerifiedHook: true },
      { id: 's2-outro', type: 'outro', label: 'Fade Outro', startTime: 125, endTime: 155, energyLevel: 0.35 },
    ],
    beatGrid: {
      bpm: 124,
      firstBeatOffset: 0.08,
      timeSignature: [4, 4],
      beatPositions: [],
      phraseStarts: [0, 15.5, 31.0, 46.5, 77.5, 108.5],
    },
    licensing: {
      provider: 'Demo & Royalty-Free Archive',
      licenseId: 'LIC-PARTYMODE-DEMO-02',
      territory: 'Worldwide',
      permitsRemixing: true,
      permitsTimeStretch: true,
      permitsCaching: true,
      interactiveStreamingAllowed: true,
      status: 'verified',
    },
  },
  {
    id: 'pm-track-03',
    title: 'Lagos Fire',
    artist: 'Tomiwa ft. Aya',
    album: 'Afro Velocity',
    genre: 'Afrobeats',
    subGenre: 'Amapiano Fusion',
    mood: 'Vibrant & Bouncy',
    language: 'Yoruba / English',
    duration: 185,
    bpm: 112,
    musicalKey: 'G major',
    camelotKey: '9B',
    energy: 0.85,
    artworkUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&auto=format&fit=crop&q=80',
    synthRecipe: {
      bassFreq: 98.0, // G2 log drum
      leadFreq: 392.0,
      drumPattern: 'amapiano-logdrum',
      chordProgression: [196.0, 246.94, 293.66, 329.63], // Gmaj7
    },
    sections: [
      { id: 's3-intro', type: 'intro', label: 'Log Drum Intro', startTime: 0, endTime: 14, energyLevel: 0.55 },
      { id: 's3-hook1', type: 'hook', label: 'Catchy Vocal Hook', startTime: 14, endTime: 44, energyLevel: 0.94, isVerifiedHook: true },
      { id: 's3-verse1', type: 'verse', label: 'Flowing Verse', startTime: 44, endTime: 76, energyLevel: 0.74 },
      { id: 's3-hook2', type: 'hook', label: 'High Energy Choral Hook', startTime: 76, endTime: 110, energyLevel: 0.97, isVerifiedHook: true },
      { id: 's3-outro', type: 'outro', label: 'Percussive Tail', startTime: 110, endTime: 135, energyLevel: 0.4 },
    ],
    beatGrid: {
      bpm: 112,
      firstBeatOffset: 0.02,
      timeSignature: [4, 4],
      beatPositions: [],
      phraseStarts: [0, 17.1, 34.2, 51.3, 85.5],
    },
    licensing: {
      provider: 'Demo & Royalty-Free Archive',
      licenseId: 'LIC-PARTYMODE-DEMO-03',
      territory: 'Worldwide',
      permitsRemixing: true,
      permitsTimeStretch: true,
      permitsCaching: true,
      interactiveStreamingAllowed: true,
      status: 'verified',
    },
  },
  {
    id: 'pm-track-04',
    title: 'Cyberpunk Tokyo 3AM',
    artist: 'Zero Hex',
    album: 'Neon Syndicate',
    genre: 'Synthwave',
    subGenre: 'Dark Electro',
    mood: 'Futuristic & Intense',
    language: 'Instrumental',
    duration: 204,
    bpm: 128,
    musicalKey: 'D minor',
    camelotKey: '7A',
    energy: 0.92,
    artworkUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&auto=format&fit=crop&q=80',
    synthRecipe: {
      bassFreq: 73.42, // D2
      leadFreq: 293.66,
      drumPattern: 'four-on-floor',
      chordProgression: [146.83, 174.61, 220.0, 261.63], // Dm7
    },
    sections: [
      { id: 's4-intro', type: 'intro', label: 'Blade Runner Synth Intro', startTime: 0, endTime: 15, energyLevel: 0.6 },
      { id: 's4-hook1', type: 'hook', label: 'Lead Arp Hook', startTime: 15, endTime: 46, energyLevel: 0.93, isVerifiedHook: true },
      { id: 's4-verse1', type: 'verse', label: 'Bassline Drive', startTime: 46, endTime: 78, energyLevel: 0.8 },
      { id: 's4-hook2', type: 'hook', label: 'Max Energy Cyber Drop', startTime: 78, endTime: 120, energyLevel: 0.99, isVerifiedHook: true },
      { id: 's4-outro', type: 'outro', label: 'Tape Stop Outro', startTime: 120, endTime: 145, energyLevel: 0.3 },
    ],
    beatGrid: {
      bpm: 128,
      firstBeatOffset: 0.04,
      timeSignature: [4, 4],
      beatPositions: [],
      phraseStarts: [0, 15.0, 30.0, 45.0, 75.0, 105.0],
    },
    licensing: {
      provider: 'Demo & Royalty-Free Archive',
      licenseId: 'LIC-PARTYMODE-DEMO-04',
      territory: 'Worldwide',
      permitsRemixing: true,
      permitsTimeStretch: true,
      permitsCaching: true,
      interactiveStreamingAllowed: true,
      status: 'verified',
    },
  },
  {
    id: 'pm-track-05',
    title: 'Fuego Caliente',
    artist: 'Mateo & Santos',
    album: 'Medellin Trap',
    genre: 'Latin Trap',
    subGenre: 'Reggaeton Fusion',
    mood: 'Sensual & Energetic',
    language: 'Spanish',
    duration: 178,
    bpm: 96,
    musicalKey: 'F minor',
    camelotKey: '4A',
    energy: 0.86,
    artworkUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
    synthRecipe: {
      bassFreq: 87.31, // F2
      leadFreq: 349.23,
      drumPattern: 'reggaeton-dembow',
      chordProgression: [174.61, 207.65, 261.63, 311.13], // Fm7
    },
    sections: [
      { id: 's5-intro', type: 'intro', label: 'Spanish Guitar Intro', startTime: 0, endTime: 12, energyLevel: 0.4 },
      { id: 's5-hook1', type: 'hook', label: 'Coro Latino (Hook)', startTime: 12, endTime: 40, energyLevel: 0.94, isVerifiedHook: true },
      { id: 's5-verse1', type: 'verse', label: 'Rapido Dembow Verse', startTime: 40, endTime: 72, energyLevel: 0.76 },
      { id: 's5-hook2', type: 'hook', label: 'Double Vocal Hook', startTime: 72, endTime: 104, energyLevel: 0.98, isVerifiedHook: true },
      { id: 's5-outro', type: 'outro', label: 'Smooth Guitar Outro', startTime: 104, endTime: 130, energyLevel: 0.35 },
    ],
    beatGrid: {
      bpm: 96,
      firstBeatOffset: 0.06,
      timeSignature: [4, 4],
      beatPositions: [],
      phraseStarts: [0, 20.0, 40.0, 60.0, 80.0, 100.0],
    },
    licensing: {
      provider: 'Demo & Royalty-Free Archive',
      licenseId: 'LIC-PARTYMODE-DEMO-05',
      territory: 'Worldwide',
      permitsRemixing: true,
      permitsTimeStretch: true,
      permitsCaching: true,
      interactiveStreamingAllowed: true,
      status: 'verified',
    },
  },
  {
    id: 'pm-track-06',
    title: 'Ibiza Sunset Chords',
    artist: 'Aura Blanca',
    album: 'Baleares 2026',
    genre: 'Deep House',
    subGenre: 'Organic House',
    mood: 'Warm & Uplifting',
    language: 'Instrumental',
    duration: 224,
    bpm: 122,
    musicalKey: 'C major',
    camelotKey: '8B',
    energy: 0.76,
    artworkUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&auto=format&fit=crop&q=80',
    synthRecipe: {
      bassFreq: 65.41, // C2
      leadFreq: 261.63,
      drumPattern: 'four-on-floor',
      chordProgression: [130.81, 164.81, 196.0, 246.94], // Cmaj7
    },
    sections: [
      { id: 's6-intro', type: 'intro', label: 'Piano Rhodes Intro', startTime: 0, endTime: 18, energyLevel: 0.4 },
      { id: 's6-hook1', type: 'hook', label: 'Warm Piano Hook', startTime: 18, endTime: 50, energyLevel: 0.88, isVerifiedHook: true },
      { id: 's6-verse1', type: 'verse', label: 'Deep Shaker Verse', startTime: 50, endTime: 82, energyLevel: 0.68 },
      { id: 's6-hook2', type: 'hook', label: 'Sunset Climax Hook', startTime: 82, endTime: 124, energyLevel: 0.91, isVerifiedHook: true },
      { id: 's6-outro', type: 'outro', label: 'Ocean Tide Outro', startTime: 124, endTime: 155, energyLevel: 0.3 },
    ],
    beatGrid: {
      bpm: 122,
      firstBeatOffset: 0.05,
      timeSignature: [4, 4],
      beatPositions: [],
      phraseStarts: [0, 15.7, 31.4, 47.1, 78.5, 110.0],
    },
    licensing: {
      provider: 'Demo & Royalty-Free Archive',
      licenseId: 'LIC-PARTYMODE-DEMO-06',
      territory: 'Worldwide',
      permitsRemixing: true,
      permitsTimeStretch: true,
      permitsCaching: true,
      interactiveStreamingAllowed: true,
      status: 'verified',
    },
  },
  {
    id: 'pm-track-07',
    title: 'Block Party Bounce',
    artist: 'DJ Premier League',
    album: 'Concrete Symphony',
    genre: 'Hip-Hop',
    subGenre: 'Boom Bap Modern',
    mood: 'Gritty & Confident',
    language: 'English',
    duration: 172,
    bpm: 92,
    musicalKey: 'B minor',
    camelotKey: '10A',
    energy: 0.84,
    artworkUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600&auto=format&fit=crop&q=80',
    synthRecipe: {
      bassFreq: 61.74, // B1
      leadFreq: 246.94,
      drumPattern: 'boom-bap',
      chordProgression: [123.47, 146.83, 185.0, 220.0], // Bm7
    },
    sections: [
      { id: 's7-intro', type: 'intro', label: 'Vinyl Scratch Intro', startTime: 0, endTime: 10, energyLevel: 0.5 },
      { id: 's7-hook1', type: 'hook', label: 'Anthemic Crowd Hook', startTime: 10, endTime: 36, energyLevel: 0.95, isVerifiedHook: true },
      { id: 's7-verse1', type: 'verse', label: '16-Bar Verse', startTime: 36, endTime: 68, energyLevel: 0.75 },
      { id: 's7-hook2', type: 'hook', label: 'Heavy Bass Hook', startTime: 68, endTime: 98, energyLevel: 0.97, isVerifiedHook: true },
      { id: 's7-outro', type: 'outro', label: 'Beat Beatbox Outro', startTime: 98, endTime: 125, energyLevel: 0.4 },
    ],
    beatGrid: {
      bpm: 92,
      firstBeatOffset: 0.03,
      timeSignature: [4, 4],
      beatPositions: [],
      phraseStarts: [0, 20.8, 41.7, 62.6, 83.4],
    },
    licensing: {
      provider: 'Demo & Royalty-Free Archive',
      licenseId: 'LIC-PARTYMODE-DEMO-07',
      territory: 'Worldwide',
      permitsRemixing: true,
      permitsTimeStretch: true,
      permitsCaching: true,
      interactiveStreamingAllowed: true,
      status: 'verified',
    },
  },
  {
    id: 'pm-track-08',
    title: 'Hyperdrive Festival',
    artist: 'Valkyrie Sound',
    album: 'Mainstage Velocity',
    genre: 'Tech House',
    subGenre: 'Festival Bass House',
    mood: 'High Adrenaline',
    language: 'English',
    duration: 188,
    bpm: 127,
    musicalKey: 'F# minor',
    camelotKey: '11A',
    energy: 0.97,
    artworkUrl: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=600&auto=format&fit=crop&q=80',
    synthRecipe: {
      bassFreq: 92.5, // F#2
      leadFreq: 370.0,
      drumPattern: 'four-on-floor',
      chordProgression: [185.0, 220.0, 277.18, 329.63], // F#m7
    },
    sections: [
      { id: 's8-intro', type: 'intro', label: 'Riser Snare Build', startTime: 0, endTime: 15, energyLevel: 0.7 },
      { id: 's8-hook1', type: 'hook', label: 'Main Festival Drop Hook', startTime: 15, endTime: 45, energyLevel: 0.99, isVerifiedHook: true },
      { id: 's8-verse1', type: 'verse', label: 'Vocal Breakdown Verse', startTime: 45, endTime: 75, energyLevel: 0.65 },
      { id: 's8-hook2', type: 'hook', label: 'Second Turbo Hook', startTime: 75, endTime: 115, energyLevel: 1.0, isVerifiedHook: true },
      { id: 's8-outro', type: 'outro', label: 'Sub Kick Outro', startTime: 115, endTime: 140, energyLevel: 0.5 },
    ],
    beatGrid: {
      bpm: 127,
      firstBeatOffset: 0.02,
      timeSignature: [4, 4],
      beatPositions: [],
      phraseStarts: [0, 15.1, 30.2, 45.3, 75.5, 105.8],
    },
    licensing: {
      provider: 'Demo & Royalty-Free Archive',
      licenseId: 'LIC-PARTYMODE-DEMO-08',
      territory: 'Worldwide',
      permitsRemixing: true,
      permitsTimeStretch: true,
      permitsCaching: true,
      interactiveStreamingAllowed: true,
      status: 'verified',
    },
  },
];

export class DemoMusicProvider {
  static getSongs(): Song[] {
    return DEMO_SONGS;
  }

  static getSongById(id: string): Song | undefined {
    return DEMO_SONGS.find((s) => s.id === id);
  }

  static searchSongs(query: string, filters?: { genre?: string; mood?: string; minBpm?: number; maxBpm?: number; language?: string }): Song[] {
    const q = query.trim().toLowerCase();
    return DEMO_SONGS.filter((s) => {
      const matchesQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.artist.toLowerCase().includes(q) ||
        s.genre.toLowerCase().includes(q) ||
        s.album.toLowerCase().includes(q);

      if (!matchesQuery) return false;
      if (filters?.genre && filters.genre !== 'All' && s.genre !== filters.genre) return false;
      if (filters?.mood && filters.mood !== 'All' && s.mood !== filters.mood) return false;
      if (filters?.language && filters.language !== 'All' && s.language !== filters.language) return false;
      if (filters?.minBpm && s.bpm < filters.minBpm) return false;
      if (filters?.maxBpm && s.bpm > filters.maxBpm) return false;

      return true;
    });
  }

  static getGenres(): string[] {
    return ['All', 'Tech House', 'Melodic Techno', 'Afrobeats', 'Synthwave', 'Latin Trap', 'Deep House', 'Hip-Hop'];
  }

  static getMoods(): string[] {
    return ['All', 'Hypnotic & Driving', 'Euphoric & Deep', 'Vibrant & Bouncy', 'Futuristic & Intense', 'Sensual & Energetic', 'Warm & Uplifting', 'High Adrenaline'];
  }
}

