-- PARTYMODE SUPABASE DATABASE SCHEMA
-- PostgreSQL schema for user profiles, catalogue, song sections, audio analysis,
-- user DJ sessions, transitions, and licensing records.

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Licensing Records Table
CREATE TABLE IF NOT EXISTS licensing_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider TEXT NOT NULL, -- e.g. 'Hoopr B2B', 'Royalty-Free Archive', 'Direct Label'
  license_id TEXT UNIQUE NOT NULL,
  territory TEXT DEFAULT 'Worldwide',
  permits_remixing BOOLEAN DEFAULT TRUE,
  permits_time_stretch BOOLEAN DEFAULT TRUE,
  permits_caching BOOLEAN DEFAULT TRUE,
  interactive_streaming_allowed BOOLEAN DEFAULT TRUE,
  status TEXT DEFAULT 'verified' CHECK (status IN ('verified', 'pending', 'restricted')),
  terms_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Songs Table
CREATE TABLE IF NOT EXISTS songs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  artist TEXT NOT NULL,
  album TEXT,
  genre TEXT NOT NULL,
  sub_genre TEXT,
  mood TEXT,
  language TEXT DEFAULT 'English',
  duration_seconds NUMERIC(8, 2) NOT NULL,
  bpm NUMERIC(6, 2) NOT NULL,
  musical_key TEXT NOT NULL, -- e.g. 'Am'
  camelot_key TEXT NOT NULL, -- e.g. '8A'
  energy_score NUMERIC(4, 3) NOT NULL CHECK (energy_score >= 0.0 AND energy_score <= 1.0),
  artwork_url TEXT,
  audio_url TEXT,
  licensing_record_id UUID REFERENCES licensing_records(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Song Sections Table
CREATE TABLE IF NOT EXISTS song_sections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  song_id TEXT NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  section_type TEXT NOT NULL CHECK (section_type IN ('intro', 'verse', 'hook', 'chorus', 'bridge', 'outro')),
  label TEXT NOT NULL,
  start_time_seconds NUMERIC(8, 3) NOT NULL,
  end_time_seconds NUMERIC(8, 3) NOT NULL,
  energy_level NUMERIC(4, 3) DEFAULT 0.8,
  is_verified_hook BOOLEAN DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT check_section_timing CHECK (end_time_seconds > start_time_seconds)
);

-- 5. Audio Analysis Table
CREATE TABLE IF NOT EXISTS audio_analysis (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  song_id TEXT UNIQUE NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  analyzed_bpm NUMERIC(6, 2) NOT NULL,
  analyzed_key TEXT NOT NULL,
  beat_grid_json JSONB NOT NULL, -- array of beat timestamps & phrase offsets
  onset_envelope_json JSONB,
  spectral_centroid NUMERIC(8, 2),
  energy_peaks_json JSONB,
  analysis_service_version TEXT NOT NULL,
  verified_by_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Playlists / Saved Queues Table
CREATE TABLE IF NOT EXISTS playlists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Playlist Songs Table (Preserves strict user queue ordering)
CREATE TABLE IF NOT EXISTS playlist_songs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  playlist_id UUID NOT NULL REFERENCES playlists(id) ON DELETE CASCADE,
  song_id TEXT NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL,
  added_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (playlist_id, sort_order)
);

-- 8. DJ Sessions Table
CREATE TABLE IF NOT EXISTS dj_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  session_title TEXT,
  mix_structure TEXT NOT NULL, -- 'hook-verse-hook' | 'hook-focused' | 'longer-sections'
  energy_profile TEXT NOT NULL,
  mixing_style TEXT NOT NULL,
  transition_duration_bars INTEGER DEFAULT 8,
  total_duration_seconds NUMERIC(10, 2),
  mix_plan_json JSONB NOT NULL,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ
);

-- 9. Mix Transitions Table
CREATE TABLE IF NOT EXISTS mix_transitions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES dj_sessions(id) ON DELETE CASCADE,
  from_song_id TEXT NOT NULL REFERENCES songs(id),
  to_song_id TEXT NOT NULL REFERENCES songs(id),
  from_section_id UUID REFERENCES song_sections(id),
  to_section_id UUID REFERENCES song_sections(id),
  transition_style TEXT NOT NULL,
  transition_duration_seconds NUMERIC(6, 2) NOT NULL,
  beat_matched BOOLEAN DEFAULT TRUE,
  phrase_aligned BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Session Events Table (Likes, skips, volume changes)
CREATE TABLE IF NOT EXISTS session_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES dj_sessions(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('play', 'pause', 'skip', 'previous', 'transition_start', 'transition_complete', 'like', 'dislike')),
  metadata_json JSONB,
  event_timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_songs_bpm ON songs(bpm);
CREATE INDEX IF NOT EXISTS idx_songs_camelot_key ON songs(camelot_key);
CREATE INDEX IF NOT EXISTS idx_songs_genre ON songs(genre);
CREATE INDEX IF NOT EXISTS idx_sections_song_id ON song_sections(song_id);
CREATE INDEX IF NOT EXISTS idx_playlist_songs_order ON playlist_songs(playlist_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_dj_sessions_user ON dj_sessions(user_id);

-- Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlist_songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE dj_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are readable" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can view own playlists" ON playlists FOR SELECT USING (auth.uid() = user_id OR is_public = true);
CREATE POLICY "Users can modify own playlists" ON playlists FOR ALL USING (auth.uid() = user_id);

