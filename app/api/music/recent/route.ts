import { NextResponse } from 'next/server';

import { getRecentStats } from '@/lib/music';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const recent = await getRecentStats();

    return NextResponse.json(recent, {
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Error fetching recent tracks:', error);

    return NextResponse.json(
      {
        nowPlaying: null,
        lastPlayed: null,
        tracks: [],
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
        status: 200,
      },
    );
  }
}
