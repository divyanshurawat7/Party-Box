import { NextRequest, NextResponse } from 'next/server';
import { LibraryRepository } from '@/lib/server/LibraryRepository';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('audio');
    const relativePathRaw = formData.get('relativePath');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No audio file provided.' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await LibraryRepository.importTrackBuffer({
      buffer,
      originalFilename: file.name,
      relativePath: typeof relativePathRaw === 'string' ? relativePathRaw : undefined,
    });

    switch (result.status) {
      case 'imported':
        return NextResponse.json({ status: 'imported', track: result.track }, { status: 201 });
      case 'skipped_duplicate':
        return NextResponse.json(
          {
            status: 'skipped_duplicate',
            reason: result.reason,
            track: result.track,
          },
          { status: 200 }
        );
      case 'skipped_unsupported':
        return NextResponse.json(
          {
            status: 'skipped_unsupported',
            reason: result.reason,
          },
          { status: 415 }
        );
      case 'failed_corrupt':
        return NextResponse.json(
          {
            status: 'failed_corrupt',
            reason: result.reason,
          },
          { status: 422 }
        );
    }
  } catch (err) {
    return NextResponse.json(
      {
        status: 'failed_corrupt',
        reason: (err as Error).message || 'Unexpected error while importing audio file.',
      },
      { status: 500 }
    );
  }
}
