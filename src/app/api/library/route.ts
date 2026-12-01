import { NextResponse } from 'next/server';
import { LibraryRepository } from '@/lib/server/LibraryRepository';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const tracks = await LibraryRepository.getAllTracks();
    return NextResponse.json({ tracks });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to load music library.' },
      { status: 500 }
    );
  }
}
