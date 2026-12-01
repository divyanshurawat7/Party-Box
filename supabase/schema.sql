-- PARTYMODE — Minimal Persistent Music Library Schema
-- Stores track metadata and stable managed storage references.

create extension if not exists "pgcrypto";

create table if not exists public.library_tracks (
  id text primary key,
  original_filename text not null,
  title text not null,
  artist text not null default '',
  album text not null default '',
  duration double precision not null default 0,
  format text not null,
  file_size bigint not null default 0,
  content_hash text not null unique,
  relative_path text,
  storage_path text not null,
  audio_url text not null,
  artwork_path text,
  artwork_url text,
  imported_at timestamptz not null default now()
);

create index if not exists idx_library_tracks_imported_at
  on public.library_tracks (imported_at desc);

create index if not exists idx_library_tracks_title
  on public.library_tracks (title asc);

create index if not exists idx_library_tracks_content_hash
  on public.library_tracks (content_hash);
