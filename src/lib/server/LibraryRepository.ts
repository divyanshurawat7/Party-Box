import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { parseBuffer } from 'music-metadata';
import type { LibraryTrack } from '../types/dj';
import {
  getAudioExtension,
  getFormatFromFilename,
  getMimeTypeForFilename,
  hasPlausibleAudioSignature,
  isSupportedAudioFilename,
} from '../audio/formats';

export function getLibraryRootDir(): string {
  const custom = process.env.PARTYMODE_LIBRARY_DIR?.trim();
  return custom ? path.resolve(custom) : path.resolve(process.cwd(), 'storage', 'library');
}

export function getAudioDir(): string {
  return path.join(getLibraryRootDir(), 'audio');
}

export function getArtworkDir(): string {
  return path.join(getLibraryRootDir(), 'artwork');
}

export function getLibraryDbFile(): string {
  return path.join(getLibraryRootDir(), 'library.json');
}

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key) return null;
  return {
    url: url.replace(/\/$/, ''),
    key,
    audioBucket: process.env.SUPABASE_AUDIO_BUCKET?.trim() || 'partymode-audio',
    artworkBucket: process.env.SUPABASE_ARTWORK_BUCKET?.trim() || 'partymode-artwork',
  };
}

function mimeToImageExt(mime?: string): string {
  if (!mime) return '.jpg';
  const lower = mime.toLowerCase();
  if (lower.includes('png')) return '.png';
  if (lower.includes('webp')) return '.webp';
  if (lower.includes('gif')) return '.gif';
  return '.jpg';
}

function deriveTitleFromFilename(filename: string): string {
  const withoutExt = filename.replace(/\.[^/.]+$/, '');
  const cleaned = withoutExt.replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
  return cleaned || filename;
}

// Serialize writes to avoid concurrent lost updates when importing folders in parallel
let writeChain: Promise<void> = Promise.resolve();

function withWriteLock<T>(fn: () => Promise<T>): Promise<T> {
  const result = writeChain.then(fn, fn);
  writeChain = result.then(
    () => undefined,
    () => undefined
  );
  return result;
}

export type ImportTrackResult =
  | { status: 'imported'; track: LibraryTrack }
  | { status: 'skipped_duplicate'; track: LibraryTrack; reason: string }
  | { status: 'skipped_unsupported'; reason: string }
  | { status: 'failed_corrupt'; reason: string };

export class LibraryRepository {
  static async ensureDirs(): Promise<void> {
    await Promise.all([
      fs.mkdir(getLibraryRootDir(), { recursive: true }),
      fs.mkdir(getAudioDir(), { recursive: true }),
      fs.mkdir(getArtworkDir(), { recursive: true }),
    ]);
  }

  static async readRawTracks(): Promise<LibraryTrack[]> {
    const supabase = getSupabaseConfig();
    if (supabase) {
      try {
        const res = await fetch(
          `${supabase.url}/rest/v1/library_tracks?select=*&order=imported_at.desc`,
          {
            headers: {
              apikey: supabase.key,
              Authorization: `Bearer ${supabase.key}`,
            },
            cache: 'no-store',
          }
        );
        if (res.ok) {
          const rows = (await res.json()) as Array<Record<string, unknown>>;
          return rows.map((row) => ({
            id: String(row.id),
            originalFilename: String(row.original_filename),
            title: String(row.title),
            artist: String(row.artist || ''),
            album: String(row.album || ''),
            duration: Number(row.duration || 0),
            format: String(row.format || 'AUDIO'),
            fileSize: Number(row.file_size || 0),
            contentHash: String(row.content_hash),
            relativePath: row.relative_path ? String(row.relative_path) : undefined,
            storagePath: String(row.storage_path),
            audioUrl: String(row.audio_url),
            artworkPath: row.artwork_path ? String(row.artwork_path) : undefined,
            artworkUrl: row.artwork_url ? String(row.artwork_url) : undefined,
            importedAt: String(row.imported_at),
          }));
        }
      } catch {
        // Fallback to local JSON store if Supabase is temporarily unreachable
      }
    }

    await this.ensureDirs();
    const dbFile = getLibraryDbFile();
    try {
      const content = await fs.readFile(dbFile, 'utf8');
      const parsed = JSON.parse(content);
      return Array.isArray(parsed) ? (parsed as LibraryTrack[]) : [];
    } catch {
      return [];
    }
  }

  private static async writeRawTracks(tracks: LibraryTrack[]): Promise<void> {
    await this.ensureDirs();
    const dbFile = getLibraryDbFile();
    const tmpFile = `${dbFile}.tmp-${process.pid}-${Date.now()}`;
    await fs.writeFile(tmpFile, JSON.stringify(tracks, null, 2), 'utf8');
    await fs.rename(tmpFile, dbFile);
  }

  static async getAllTracks(): Promise<LibraryTrack[]> {
    const tracks = await this.readRawTracks();
    const rootDir = path.resolve(getLibraryRootDir());
    const verified: LibraryTrack[] = [];

    for (const track of tracks) {
      const target = path.resolve(rootDir, track.storagePath);
      let existsOnDisk = false;
      if (target.startsWith(rootDir + path.sep)) {
        try {
          const st = await fs.stat(target);
          existsOnDisk = st.isFile() && st.size > 0;
        } catch {
          existsOnDisk = false;
        }
      }
      verified.push({
        ...track,
        missingFile: !existsOnDisk && !track.audioUrl.startsWith('http'),
      });
    }

    return verified;
  }

  static async getTrackById(id: string): Promise<LibraryTrack | null> {
    const tracks = await this.getAllTracks();
    return tracks.find((t) => t.id === id) || null;
  }

  static async importTrackBuffer(params: {
    buffer: Buffer;
    originalFilename: string;
    relativePath?: string;
  }): Promise<ImportTrackResult> {
    const { buffer, originalFilename, relativePath } = params;
    const baseName = path.basename(originalFilename || 'track');

    if (!isSupportedAudioFilename(baseName)) {
      return {
        status: 'skipped_unsupported',
        reason: `Unsupported file format: ${getAudioExtension(baseName) || 'unknown'}`,
      };
    }

    const ext = getAudioExtension(baseName);
    if (!hasPlausibleAudioSignature(buffer, ext)) {
      return {
        status: 'failed_corrupt',
        reason: 'Corrupted or invalid audio file header.',
      };
    }

    let parsedMeta: Awaited<ReturnType<typeof parseBuffer>>;
    try {
      parsedMeta = await parseBuffer(
        buffer,
        { mimeType: getMimeTypeForFilename(baseName), size: buffer.length },
        { duration: true }
      );
    } catch {
      return {
        status: 'failed_corrupt',
        reason: 'Unable to parse audio stream or metadata.',
      };
    }

    const hasValidFormat = Boolean(
      parsedMeta.format.container ||
        parsedMeta.format.codec ||
        (parsedMeta.format.duration && parsedMeta.format.duration > 0)
    );
    if (!hasValidFormat) {
      return {
        status: 'failed_corrupt',
        reason: 'File does not contain valid audio stream headers.',
      };
    }

    const contentHash = crypto.createHash('sha256').update(buffer).digest('hex');

    return withWriteLock(async () => {
      await this.ensureDirs();
      const existingTracks = await this.readRawTracks();

      // Check for true duplicate whose managed file actually exists on disk
      const existingDup = existingTracks.find((t) => t.contentHash === contentHash);
      if (existingDup) {
        const dupFile = path.resolve(getLibraryRootDir(), existingDup.storagePath);
        try {
          const st = await fs.stat(dupFile);
          if (st.isFile() && st.size > 0) {
            return {
              status: 'skipped_duplicate',
              track: existingDup,
              reason: `Already in library as "${existingDup.title}"`,
            };
          }
        } catch {
          // Managed file was missing; allow re-importing to heal storage
        }
      }

      const id = existingDup?.id || `trk-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
      const audioFilename = `${id}${ext}`;
      const audioStorageRel = path.posix.join('audio', audioFilename);
      const audioDiskPath = path.join(getAudioDir(), audioFilename);
      await fs.writeFile(audioDiskPath, buffer);

      let artworkStorageRel: string | undefined;
      let artworkUrl: string | undefined;

      const embeddedPic = parsedMeta.common.picture?.[0];
      if (embeddedPic && embeddedPic.data && embeddedPic.data.length > 0) {
        const artExt = mimeToImageExt(embeddedPic.format);
        const artFilename = `${id}${artExt}`;
        artworkStorageRel = path.posix.join('artwork', artFilename);
        await fs.writeFile(path.join(getArtworkDir(), artFilename), embeddedPic.data);
        artworkUrl = `/api/library/media/artwork/${artFilename}`;
      }

      let audioUrl = `/api/library/media/audio/${audioFilename}`;

      const supabase = getSupabaseConfig();
      if (supabase) {
        try {
          const uploadAudioRes = await fetch(
            `${supabase.url}/storage/v1/object/${supabase.audioBucket}/${audioFilename}`,
            {
              method: 'POST',
              headers: {
                apikey: supabase.key,
                Authorization: `Bearer ${supabase.key}`,
                'Content-Type': getMimeTypeForFilename(baseName),
                'x-upsert': 'true',
              },
              body: new Uint8Array(buffer),
            }
          );
          if (uploadAudioRes.ok) {
            audioUrl = `${supabase.url}/storage/v1/object/public/${supabase.audioBucket}/${audioFilename}`;
          }

          if (embeddedPic && embeddedPic.data && artworkStorageRel) {
            const artFilename = path.basename(artworkStorageRel);
            const uploadArtRes = await fetch(
              `${supabase.url}/storage/v1/object/${supabase.artworkBucket}/${artFilename}`,
              {
                method: 'POST',
                headers: {
                  apikey: supabase.key,
                  Authorization: `Bearer ${supabase.key}`,
                  'Content-Type': embeddedPic.format || 'image/jpeg',
                  'x-upsert': 'true',
                },
                body: new Uint8Array(embeddedPic.data),
              }
            );
            if (uploadArtRes.ok) {
              artworkUrl = `${supabase.url}/storage/v1/object/public/${supabase.artworkBucket}/${artFilename}`;
            }
          }
        } catch {
          // Local managed audio & artwork remain intact as authoritative fallback
        }
      }

      const rawTitle = parsedMeta.common.title?.trim();
      const rawArtist =
        parsedMeta.common.artist?.trim() ||
        parsedMeta.common.artists?.find((a) => Boolean(a?.trim()))?.trim() ||
        '';
      const rawAlbum = parsedMeta.common.album?.trim() || '';
      const duration =
        parsedMeta.format.duration && Number.isFinite(parsedMeta.format.duration)
          ? Number(parsedMeta.format.duration.toFixed(2))
          : 0;

      const newTrack: LibraryTrack = {
        id,
        originalFilename: baseName,
        title: rawTitle || deriveTitleFromFilename(baseName),
        artist: rawArtist,
        album: rawAlbum,
        duration,
        format: getFormatFromFilename(baseName),
        fileSize: buffer.length,
        contentHash,
        relativePath,
        storagePath: audioStorageRel,
        audioUrl,
        artworkPath: artworkStorageRel,
        artworkUrl,
        importedAt: new Date().toISOString(),
      };

      const filtered = existingTracks.filter((t) => t.id !== id);
      const nextTracks = [newTrack, ...filtered];
      await this.writeRawTracks(nextTracks);

      if (supabase) {
        await fetch(`${supabase.url}/rest/v1/library_tracks`, {
          method: 'POST',
          headers: {
            apikey: supabase.key,
            Authorization: `Bearer ${supabase.key}`,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates',
          },
          body: JSON.stringify({
            id: newTrack.id,
            original_filename: newTrack.originalFilename,
            title: newTrack.title,
            artist: newTrack.artist,
            album: newTrack.album,
            duration: newTrack.duration,
            format: newTrack.format,
            file_size: newTrack.fileSize,
            content_hash: newTrack.contentHash,
            relative_path: newTrack.relativePath ?? null,
            storage_path: newTrack.storagePath,
            audio_url: newTrack.audioUrl,
            artwork_path: newTrack.artworkPath ?? null,
            artwork_url: newTrack.artworkUrl ?? null,
            imported_at: newTrack.importedAt,
          }),
        }).catch(() => undefined);
      }

      return { status: 'imported', track: newTrack };
    });
  }

  static async deleteTrack(id: string): Promise<boolean> {
    return withWriteLock(async () => {
      const tracks = await this.readRawTracks();
      const target = tracks.find((t) => t.id === id);
      if (!target) return false;

      const rootDir = path.resolve(getLibraryRootDir());
      const deleteManagedFile = async (rel?: string) => {
        if (!rel) return;
        const abs = path.resolve(rootDir, rel);
        if (abs.startsWith(rootDir + path.sep)) {
          await fs.unlink(abs).catch(() => undefined);
        }
      };

      await Promise.all([
        deleteManagedFile(target.storagePath),
        deleteManagedFile(target.artworkPath),
      ]);

      const nextTracks = tracks.filter((t) => t.id !== id);
      await this.writeRawTracks(nextTracks);

      const supabase = getSupabaseConfig();
      if (supabase) {
        await fetch(
          `${supabase.url}/rest/v1/library_tracks?id=eq.${encodeURIComponent(id)}`,
          {
            method: 'DELETE',
            headers: {
              apikey: supabase.key,
              Authorization: `Bearer ${supabase.key}`,
            },
          }
        ).catch(() => undefined);
      }

      return true;
    });
  }
}
