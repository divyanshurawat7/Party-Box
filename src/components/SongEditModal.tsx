'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Music,
  Upload,
  Image as ImageIcon,
  Save,
  Clock,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  FileAudio,
} from 'lucide-react';
import { Song, SongSection } from '@/lib/types/music';

interface SongEditModalProps {
  isOpen: boolean;
  songToEdit: Song | null;
  onSave: (song: Song) => void;
  onClose: () => void;
}

export const SongEditModal: React.FC<SongEditModalProps> = ({
  isOpen,
  songToEdit,
  onSave,
  onClose,
}) => {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [album, setAlbum] = useState('');
  const [language, setLanguage] = useState('English');
  const [genre, setGenre] = useState('Tech House');
  const [mood, setMood] = useState('Driving & Hypnotic');
  const [bpm, setBpm] = useState(126);
  const [musicalKey, setMusicalKey] = useState('A minor');
  const [camelotKey, setCamelotKey] = useState('8A');
  const [energy, setEnergy] = useState(0.85);
  const [duration, setDuration] = useState(196);
  const [artworkUrl, setArtworkUrl] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [audioFileName, setAudioFileName] = useState('');

  // Licensing flags
  const [permitsRemixing, setPermitsRemixing] = useState(true);
  const [permitsTimeStretch, setPermitsTimeStretch] = useState(true);
  const [permitsStorage, setPermitsStorage] = useState(true);
  const [streamingAllowed, setStreamingAllowed] = useState(true);
  const [licenseId, setLicenseId] = useState('');

  const [error, setError] = useState<string | null>(null);

  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (songToEdit) {
      setTitle(songToEdit.title);
      setArtist(songToEdit.artist);
      setAlbum(songToEdit.album);
      setLanguage(songToEdit.language || 'English');
      setGenre(songToEdit.genre);
      setMood(songToEdit.mood);
      setBpm(songToEdit.bpm);
      setMusicalKey(songToEdit.musicalKey);
      setCamelotKey(songToEdit.camelotKey);
      setEnergy(songToEdit.energy);
      setDuration(songToEdit.duration);
      setArtworkUrl(songToEdit.artworkUrl);
      setAudioUrl(songToEdit.audioUrl || '');
      setPermitsRemixing(songToEdit.licensing.permitsRemixing);
      setPermitsTimeStretch(songToEdit.licensing.permitsTimeStretch);
      setStreamingAllowed(songToEdit.licensing.interactiveStreamingAllowed);
      setLicenseId(songToEdit.licensing.licenseId);
    } else {
      // Default new song template
      setTitle('');
      setArtist('');
      setAlbum('Single');
      setLanguage('English');
      setGenre('Tech House');
      setMood('Driving & Hypnotic');
      setBpm(126);
      setMusicalKey('A minor');
      setCamelotKey('8A');
      setEnergy(0.88);
      setDuration(180);
      setArtworkUrl('https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80');
      setAudioUrl('');
      setAudioFileName('');
      setPermitsRemixing(true);
      setPermitsTimeStretch(true);
      setPermitsStorage(true);
      setStreamingAllowed(true);
      setLicenseId(`LIC-MANUAL-${Date.now()}`);
    }
  }, [songToEdit, isOpen]);

  if (!isOpen) return null;

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAudioFileName(file.name);
    // Create local object URL for preview and playback in Web Audio API
    const blobUrl = URL.createObjectURL(file);
    setAudioUrl(blobUrl);

    // Read audio duration using an Audio element
    const tempAudio = new Audio(blobUrl);
    tempAudio.onloadedmetadata = () => {
      if (tempAudio.duration && !isNaN(tempAudio.duration)) {
        setDuration(Math.round(tempAudio.duration));
      }
    };
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    setArtworkUrl(blobUrl);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !artist.trim()) {
      setError('Song title and artist name are required.');
      return;
    }

    if (!permitsRemixing || !streamingAllowed) {
      setError('You must confirm remix and streaming permissions before adding this audio to PARTYMODE.');
      return;
    }

    const songId = songToEdit ? songToEdit.id : `pm-song-${Date.now()}`;

    // Generate standard initial sections
    const defaultSections: SongSection[] = songToEdit?.sections || [
      { id: `${songId}-intro`, type: 'intro', label: 'Intro', startTime: 0, endTime: 15, energyLevel: 0.5 },
      { id: `${songId}-hook1`, type: 'hook', label: 'Main Vocal Hook', startTime: 15, endTime: 45, energyLevel: energy, isVerifiedHook: true },
      { id: `${songId}-verse1`, type: 'verse', label: 'Groove Verse', startTime: 45, endTime: 75, energyLevel: energy * 0.75 },
      { id: `${songId}-hook2`, type: 'hook', label: 'Peak Climax Hook', startTime: 75, endTime: 110, energyLevel: energy, isVerifiedHook: true },
      { id: `${songId}-outro`, type: 'outro', label: 'Outro', startTime: 110, endTime: duration, energyLevel: 0.4 },
    ];

    const constructedSong: Song = {
      id: songId,
      title: title.trim(),
      artist: artist.trim(),
      album: album.trim() || 'Single',
      language,
      genre,
      mood,
      bpm,
      musicalKey,
      camelotKey,
      energy,
      duration,
      artworkUrl: artworkUrl || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
      audioUrl: audioUrl || undefined,
      sections: defaultSections,
      beatGrid: {
        bpm,
        firstBeatOffset: 0.05,
        timeSignature: [4, 4],
        beatPositions: [],
        phraseStarts: [0, 15, 30, 45, 60],
      },
      licensing: {
        provider: 'Custom Managed Catalogue',
        licenseId: licenseId || `LIC-PARTYMODE-${songId}`,
        territory: 'Worldwide',
        permitsRemixing,
        permitsTimeStretch,
        permitsCaching: permitsStorage,
        interactiveStreamingAllowed: streamingAllowed,
        status: 'verified',
      },
    };

    onSave(constructedSong);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-2xl rounded-2xl bg-[#141414] border border-[#262626] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#222222] bg-[#111111]">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#1c1c1c] border border-[#2a2a2a] flex items-center justify-center text-[#FF6B2C]">
              <Music className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                {songToEdit ? 'Edit Catalogue Song' : 'Manually Add New Song'}
              </h3>
              <p className="text-[11px] text-neutral-400">
                Enter metadata, upload audio stems, and assign licensing rights.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg bg-[#1a1a1a] hover:bg-[#252525] flex items-center justify-center text-neutral-400 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1">
          {error && (
            <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/50 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Row 1: Title & Artist */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-mono text-neutral-400 block mb-1">
                Song Title <strong className="text-[#FF6B2C]">*</strong>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Neon Horizon"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl bg-[#181818] border border-[#2a2a2a] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
              />
            </div>

            <div>
              <label className="text-[11px] font-mono text-neutral-400 block mb-1">
                Artist Name <strong className="text-[#FF6B2C]">*</strong>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Nova Collective"
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                className="w-full rounded-xl bg-[#181818] border border-[#2a2a2a] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
              />
            </div>
          </div>

          {/* Row 2: Album & Language */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-mono text-neutral-400 block mb-1">Album / Release</label>
              <input
                type="text"
                placeholder="e.g. Future Club EP"
                value={album}
                onChange={(e) => setAlbum(e.target.value)}
                className="w-full rounded-xl bg-[#181818] border border-[#2a2a2a] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
              />
            </div>

            <div>
              <label className="text-[11px] font-mono text-neutral-400 block mb-1">Language</label>
              <input
                type="text"
                placeholder="e.g. English, Spanish, Instrumental"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-xl bg-[#181818] border border-[#2a2a2a] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
              />
            </div>
          </div>

          {/* Row 3: Genre & Mood */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-mono text-neutral-400 block mb-1">Genre</label>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full rounded-xl bg-[#181818] border border-[#2a2a2a] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
              >
                <option value="Tech House">Tech House</option>
                <option value="Melodic Techno">Melodic Techno</option>
                <option value="Afrobeats">Afrobeats</option>
                <option value="Synthwave">Synthwave</option>
                <option value="Latin Trap">Latin Trap</option>
                <option value="Deep House">Deep House</option>
                <option value="Hip-Hop">Hip-Hop</option>
                <option value="Electronic">Electronic</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-mono text-neutral-400 block mb-1">Mood</label>
              <input
                type="text"
                placeholder="e.g. High Adrenaline, Euphoric, Hypnotic"
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                className="w-full rounded-xl bg-[#181818] border border-[#2a2a2a] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
              />
            </div>
          </div>

          {/* Row 4: BPM, Key & Energy */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-[11px] font-mono text-neutral-400 block mb-1">BPM</label>
              <input
                type="number"
                min={60}
                max={200}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-full rounded-xl bg-[#181818] border border-[#2a2a2a] px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#FF6B2C]"
              />
            </div>

            <div>
              <label className="text-[11px] font-mono text-neutral-400 block mb-1">Musical & Camelot Key</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Am"
                  value={musicalKey}
                  onChange={(e) => setMusicalKey(e.target.value)}
                  className="w-1/2 rounded-xl bg-[#181818] border border-[#2a2a2a] px-2 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#FF6B2C]"
                />
                <input
                  type="text"
                  placeholder="8A"
                  value={camelotKey}
                  onChange={(e) => setCamelotKey(e.target.value)}
                  className="w-1/2 rounded-xl bg-[#181818] border border-[#2a2a2a] px-2 py-2 text-xs text-[#FF6B2C] font-mono font-bold focus:outline-none focus:border-[#FF6B2C]"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-mono text-neutral-400 block mb-1">
                Energy: {Math.round(energy * 100)}%
              </label>
              <input
                type="range"
                min={0.1}
                max={1.0}
                step={0.05}
                value={energy}
                onChange={(e) => setEnergy(Number(e.target.value))}
                className="w-full accent-[#FF6B2C] cursor-pointer mt-2"
              />
            </div>
          </div>

          {/* Row 5: Audio File Upload & Duration */}
          <div className="p-4 rounded-xl bg-[#171717] border border-[#262626] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-[#FF6B2C] font-bold flex items-center gap-1.5">
                <FileAudio className="h-4 w-4" /> Audio File Asset
              </span>
              <span className="text-xs font-mono text-neutral-400">
                Duration: <strong className="text-white">{duration}s</strong>
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <input
                ref={audioInputRef}
                type="file"
                accept="audio/*,.mp3,.wav,.ogg,.m4a"
                onChange={handleAudioUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => audioInputRef.current?.click()}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#222222] hover:bg-[#2c2c2c] text-white text-xs font-bold border border-[#333333] transition-colors flex items-center justify-center gap-2"
              >
                <Upload className="h-4 w-4 text-[#FF6B2C]" />
                <span>Upload Audio (.mp3 / .wav)</span>
              </button>

              <span className="text-xs text-neutral-400 truncate flex-1">
                {audioFileName || (audioUrl ? 'Audio asset ready' : 'No audio file chosen (uses synth stem demo)')}
              </span>
            </div>
          </div>

          {/* Row 6: Artwork */}
          <div className="space-y-2">
            <label className="text-[11px] font-mono text-neutral-400 block">Song Artwork URL or Upload</label>
            <div className="flex items-center gap-3">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <input
                type="text"
                placeholder="https://images.unsplash.com/..."
                value={artworkUrl}
                onChange={(e) => setArtworkUrl(e.target.value)}
                className="flex-1 rounded-xl bg-[#181818] border border-[#2a2a2a] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
              />
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="px-3.5 py-2 rounded-xl bg-[#222222] hover:bg-[#2c2c2c] text-neutral-300 hover:text-white text-xs font-bold transition-colors"
              >
                <ImageIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Row 7: Licensing Permissions Mandatory Check */}
          <div className="p-4 rounded-xl bg-[#171717] border border-[#262626] space-y-2 text-xs">
            <span className="font-mono uppercase text-emerald-400 font-bold block flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4" /> Legal Licensing Confirmation
            </span>
            <div className="space-y-1.5 text-neutral-300">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={permitsRemixing}
                  onChange={(e) => setPermitsRemixing(e.target.checked)}
                  className="accent-[#FF6B2C] rounded"
                />
                <span>We possess explicit permission to remix, splice and hook-edit this audio</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={streamingAllowed}
                  onChange={(e) => setStreamingAllowed(e.target.checked)}
                  className="accent-[#FF6B2C] rounded"
                />
                <span>Interactive playback and streaming permitted</span>
              </label>
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-[#222222] hover:bg-[#2c2c2c] text-neutral-300 text-xs font-bold transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#ff7d45] text-white text-xs font-bold shadow-[0_0_15px_-3px_rgba(255,107,44,0.4)] transition-all flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              <span>{songToEdit ? 'Save Changes' : 'Add to Catalogue'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

