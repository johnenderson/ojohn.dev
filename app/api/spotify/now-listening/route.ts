import { NextResponse } from 'next/server';

import { getSpotifyNowListening } from '@/lib/spotify/listening';

export const dynamic = 'force-dynamic';

/** Música ou episódio tocando agora — usado pelo card da seção "Nos fones". */
export async function GET() {
  const nowListening = await getSpotifyNowListening().catch((error) => {
    console.error('Error fetching Spotify now listening:', error);
    return null;
  });

  return NextResponse.json(
    { nowListening },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
