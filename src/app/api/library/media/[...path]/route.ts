import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import { createReadStream } from 'fs';
import { Readable } from 'stream';
import path from 'path';
import { getAudioDir, getArtworkDir } from '@/lib/server/LibraryRepository';
import { getMimeTypeForFilename } from '@/lib/audio/formats';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await context.params;
  if (!segments || segments.length !== 2) {
    return NextResponse.json({ error: 'Invalid media path' }, { status: 400 });
  }

  const [bucket, rawName] = segments;
  if (rawName.includes('..') || rawName.includes('/') || rawName.includes('\\')) {
    return NextResponse.json({ error: 'Forbidden: Invalid filename' }, { status: 403 });
  }

  const baseDir =
    bucket === 'audio' ? getAudioDir() : bucket === 'artwork' ? getArtworkDir() : null;
  if (!baseDir) {
    return NextResponse.json({ error: 'Unknown media bucket' }, { status: 404 });
  }

  const filename = path.basename(rawName);
  const resolvedBase = path.resolve(baseDir);
  const targetPath = path.resolve(resolvedBase, filename);
  if (!targetPath.startsWith(resolvedBase + path.sep)) {
    return NextResponse.json({ error: 'Forbidden path traversal' }, { status: 403 });
  }

  try {
    const stat = await fs.stat(targetPath);
    if (!stat.isFile()) {
      return NextResponse.json({ error: 'Media file not found' }, { status: 404 });
    }

    const totalSize = stat.size;
    const mimeType = getMimeTypeForFilename(filename);
    const range = req.headers.get('range');

    if (range) {
      const match = range.match(/bytes=(\d+)-(\d*)/);
      if (match) {
        const start = parseInt(match[1], 10);
        const end = match[2] ? Math.min(parseInt(match[2], 10), totalSize - 1) : totalSize - 1;
        if (start >= totalSize || end < start) {
          return new NextResponse(null, {
            status: 416,
            headers: { 'Content-Range': `bytes */${totalSize}` },
          });
        }
        const chunkSize = end - start + 1;
        const stream = createReadStream(targetPath, { start, end });
        const webStream = Readable.toWeb(stream) as ReadableStream;
        return new NextResponse(webStream, {
          status: 206,
          headers: {
            'Content-Range': `bytes ${start}-${end}/${totalSize}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': String(chunkSize),
            'Content-Type': mimeType,
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        });
      }
    }

    const stream = createReadStream(targetPath);
    const webStream = Readable.toWeb(stream) as ReadableStream;
    return new NextResponse(webStream, {
      status: 200,
      headers: {
        'Accept-Ranges': 'bytes',
        'Content-Length': String(totalSize),
        'Content-Type': mimeType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Media file not found' }, { status: 404 });
  }
}
