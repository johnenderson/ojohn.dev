import { NextResponse } from 'next/server';

import { getNowPlaying } from '@/lib/music';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const nowPlaying = await getNowPlaying();

    return NextResponse.json(
      { nowPlaying },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      },
    );
  } catch (error) {
    console.error('Error fetching now playing:', error);

    return NextResponse.json(
      { nowPlaying: null },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
        status: 200,
      },
    );
  }
}
