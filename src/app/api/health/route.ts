import { NextResponse } from 'next/server';
import { getLibraryRootDir, LibraryRepository } from '@/lib/server/LibraryRepository';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const tracks = await LibraryRepository.getAllTracks();
    const supabaseConfigured = Boolean(
      (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL) &&
        process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    return NextResponse.json({
      status: 'ok',
      storage: supabaseConfigured ? 'supabase_and_local_cache' : 'local_managed_directory',
      libraryRoot: getLibraryRootDir(),
      trackCount: tracks.length,
    });
  } catch (err) {
    return NextResponse.json(
      { status: 'error', error: (err as Error).message },
      { status: 500 }
    );
  }
}
