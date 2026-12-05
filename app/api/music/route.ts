import { NextResponse } from 'next/server';

import { getRecentStats } from '@/lib/music';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const stats = await getRecentStats();

    return NextResponse.json(stats, {
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Error fetching music stats:', error);

    return NextResponse.json(
      {
        nowPlaying: null,
        lastPlayed: null,
        tracks: [],
      },
      { status: 200 },
    );
  }
}
