import { NextRequest, NextResponse } from 'next/server';
import { LibraryRepository } from '@/lib/server/LibraryRepository';

export const dynamic = 'force-dynamic';

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json({ error: 'Track ID is required.' }, { status: 400 });
    }

    const deleted = await LibraryRepository.deleteTrack(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Track not found.' }, { status: 404 });
    }

    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to delete track from library.' },
      { status: 500 }
    );
  }
}
