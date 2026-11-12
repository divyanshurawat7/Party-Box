-- PARTYMODE SUPABASE DATABASE SCHEMA (PRODUCTION V2)
-- PostgreSQL relational schema with foreign keys, indexes, and Row Level Security (RLS)
-- Supports: artists, albums, songs, song_sections, audio_analysis,
-- playlists, playlist_songs, dj_sessions, mix_transitions, licensing_records, profiles.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles Table (Auth Users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('admin', 'dj', 'user')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Artists Table
CREATE TABLE IF NOT EXISTS artists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  bio TEXT,
  country TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Albums Table
CREATE TABLE IF NOT EXISTS albums (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  artist_id UUID REFERENCES artists(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  release_year INTEGER,
  cover_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Licensing Records Table
CREATE TABLE IF NOT EXISTS licensing_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider TEXT NOT NULL DEFAULT 'Custom Managed Catalogue',
  license_id TEXT UNIQUE NOT NULL,
  territory TEXT DEFAULT 'Worldwide',
  permits_remixing BOOLEAN DEFAULT TRUE,
  permits_time_stretch BOOLEAN DEFAULT TRUE,
  permits_caching BOOLEAN DEFAULT TRUE,
  permits_storage BOOLEAN DEFAULT TRUE,
  interactive_streaming_allowed BOOLEAN DEFAULT TRUE,
  status TEXT DEFAULT 'verified' CHECK (status IN ('verified', 'pending', 'restricted')),
  terms_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Songs Table (Core catalogue with Artist & Album FKs)
CREATE TABLE IF NOT EXISTS songs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  artist_name TEXT NOT NULL,
  artist_id UUID REFERENCES artists(id) ON DELETE SET NULL,
  album_id UUID REFERENCES albums(id) ON DELETE SET NULL,
  album_title TEXT,
  language TEXT DEFAULT 'English',
  genre TEXT NOT NULL,
  mood TEXT NOT NULL,
  duration_seconds NUMERIC(8, 2) NOT NULL,
  bpm NUMERIC(6, 2) NOT NULL,
  musical_key TEXT NOT NULL,
  camelot_key TEXT NOT NULL,
  energy_score NUMERIC(4, 3) NOT NULL CHECK (energy_score >= 0.0 AND energy_score <= 1.0),
  artwork_url TEXT,
  audio_url TEXT, -- local storage URL or blob reference
  licensing_record_id UUID REFERENCES licensing_records(id) ON DELETE RESTRICT,
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Song Sections Table (Hook, Verse, Chorus, Intro, Outro)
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
  verified_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT check_section_timing CHECK (end_time_seconds > start_time_seconds)
);

-- 7. Audio Analysis Table
CREATE TABLE IF NOT EXISTS audio_analysis (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  song_id TEXT UNIQUE NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  analyzed_bpm NUMERIC(6, 2) NOT NULL,
  analyzed_key TEXT NOT NULL,
  beat_grid_json JSONB NOT NULL,
  spectral_centroid NUMERIC(8, 2),
  energy_envelope_json JSONB,
  analysis_version TEXT NOT NULL DEFAULT 'DSP-Engine-v2.0',
  is_reviewed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Playlists Table
CREATE TABLE IF NOT EXISTS playlists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Playlist Songs Table (Preserves User Queue Sequencing)
CREATE TABLE IF NOT EXISTS playlist_songs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  playlist_id UUID NOT NULL REFERENCES playlists(id) ON DELETE CASCADE,
  song_id TEXT NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL,
  added_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (playlist_id, sort_order)
);

-- 10. DJ Sessions Table
CREATE TABLE IF NOT EXISTS dj_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  session_title TEXT,
  mix_structure TEXT NOT NULL,
  energy_profile TEXT NOT NULL,
  mixing_style TEXT NOT NULL,
  transition_duration_bars INTEGER DEFAULT 8,
  total_duration_seconds NUMERIC(10, 2),
  mix_plan_json JSONB NOT NULL,
  is_private BOOLEAN DEFAULT TRUE,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ
);

-- 11. Mix Transitions Table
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

-- Indexes for lightning-fast queries
CREATE INDEX IF NOT EXISTS idx_songs_bpm ON songs(bpm);
CREATE INDEX IF NOT EXISTS idx_songs_camelot_key ON songs(camelot_key);
CREATE INDEX IF NOT EXISTS idx_songs_genre ON songs(genre);
CREATE INDEX IF NOT EXISTS idx_songs_language ON songs(language);
CREATE INDEX IF NOT EXISTS idx_sections_song_id ON song_sections(song_id);
CREATE INDEX IF NOT EXISTS idx_playlist_songs_order ON playlist_songs(playlist_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_dj_sessions_user ON dj_sessions(user_id);

-- Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlist_songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE dj_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE song_sections ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Public profiles are readable" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can edit own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Songs & Sections: Readable by all authenticated and public users; mutations restricted to Admin role
CREATE POLICY "Anyone can read catalogue songs" ON songs FOR SELECT USING (true);
CREATE POLICY "Admins can insert songs" ON songs FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can update songs" ON songs FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can delete songs" ON songs FOR DELETE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Anyone can read sections" ON song_sections FOR SELECT USING (true);
CREATE POLICY "Admins can modify sections" ON song_sections FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Playlists: Private to user unless marked public
CREATE POLICY "Users can read own playlists or public" ON playlists FOR SELECT USING (
  auth.uid() = user_id OR is_public = true
);
CREATE POLICY "Users can modify own playlists" ON playlists FOR ALL USING (
  auth.uid() = user_id
);

-- DJ Sessions: Private to the session owner
CREATE POLICY "Users can read own dj sessions" ON dj_sessions FOR SELECT USING (
  auth.uid() = user_id OR is_private = false
);
CREATE POLICY "Users can create own dj sessions" ON dj_sessions FOR INSERT WITH CHECK (
  auth.uid() = user_id
);
