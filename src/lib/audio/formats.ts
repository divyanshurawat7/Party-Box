import type { SupportedAudioFormat } from '../types/dj';

export const SUPPORTED_AUDIO_EXTENSIONS: Record<string, SupportedAudioFormat> = {
  '.mp3': 'MP3',
  '.wav': 'WAV',
  '.flac': 'FLAC',
  '.m4a': 'M4A',
  '.aac': 'AAC',
  '.ogg': 'OGG',
  '.opus': 'OPUS',
  '.webm': 'WEBM',
  '.aiff': 'AIFF',
  '.aif': 'AIFF',
};

export const SUPPORTED_AUDIO_ACCEPT = Object.keys(SUPPORTED_AUDIO_EXTENSIONS).join(',');

export function getAudioExtension(filename: string): string {
  const dot = filename.lastIndexOf('.');
  return dot >= 0 ? filename.slice(dot).toLowerCase() : '';
}

export function isSupportedAudioFilename(filename: string): boolean {
  const ext = getAudioExtension(filename);
  return ext in SUPPORTED_AUDIO_EXTENSIONS;
}

export function getFormatFromFilename(filename: string): SupportedAudioFormat | string {
  const ext = getAudioExtension(filename);
  return SUPPORTED_AUDIO_EXTENSIONS[ext] || ext.replace(/^\./, '').toUpperCase() || 'AUDIO';
}

export function getMimeTypeForFilename(filename: string): string {
  const ext = getAudioExtension(filename);
  switch (ext) {
    case '.mp3':
      return 'audio/mpeg';
    case '.wav':
      return 'audio/wav';
    case '.flac':
      return 'audio/flac';
    case '.m4a':
      return 'audio/mp4';
    case '.aac':
      return 'audio/aac';
    case '.ogg':
      return 'audio/ogg';
    case '.opus':
      return 'audio/opus';
    case '.webm':
      return 'audio/webm';
    case '.aiff':
    case '.aif':
      return 'audio/aiff';
    case '.png':
      return 'image/png';
    case '.webp':
      return 'image/webp';
    case '.gif':
      return 'image/gif';
    case '.jpg':
    case '.jpeg':
    default:
      return 'image/jpeg';
  }
}

/**
 * Lightweight binary container signature check to detect empty or misnamed corrupted files
 * before relying solely on metadata parsing.
 */
export function hasPlausibleAudioSignature(buffer: Buffer, ext: string): boolean {
  if (!buffer || buffer.length < 32) return false;

  const head4 = buffer.subarray(0, 4).toString('ascii');
  switch (ext) {
    case '.wav':
      return head4 === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WAVE';
    case '.flac':
      return head4 === 'fLaC';
    case '.ogg':
    case '.opus':
      return head4 === 'OggS' || (buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3);
    case '.webm':
      return buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3;
    case '.m4a':
      return buffer.subarray(4, 8).toString('ascii') === 'ftyp';
    case '.aiff':
    case '.aif':
      return head4 === 'FORM';
    case '.mp3': {
      if (buffer.subarray(0, 3).toString('ascii') === 'ID3') return true;
      const limit = Math.min(buffer.length - 1, 4096);
      for (let i = 0; i < limit; i++) {
        if (buffer[i] === 0xff && (buffer[i + 1] & 0xe0) === 0xe0) {
          return true;
        }
      }
      return false;
    }
    case '.aac': {
      if (head4 === 'ADIF' || buffer.subarray(4, 8).toString('ascii') === 'ftyp') return true;
      const limit = Math.min(buffer.length - 1, 2048);
      for (let i = 0; i < limit; i++) {
        if (buffer[i] === 0xff && (buffer[i + 1] & 0xf0) === 0xf0) {
          return true;
        }
      }
      return false;
    }
    default:
      return false;
  }
}
