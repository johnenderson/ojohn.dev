'use client';

import useSWR from 'swr';

import { RecentTrack } from '@/features/now/components/RecentTrack';
import { LastfmStats, LastfmTrack } from '@/types/Lastfm';

const jsonFetcher = (url: string): Promise<LastfmStats> =>
  fetch(url).then((response) => {
    if (!response.ok) throw new Error('Failed to fetch recent tracks');
    return response.json();
  });

const getTrackIdentity = (track: LastfmTrack) =>
  track.playedAt ?? `${track.name}-${track.artist}-${track.url}`;

const getUniqueTracks = (stats: LastfmStats) => {
  const seen = new Set<string>();

  return [stats.nowPlaying, stats.lastPlayed, ...stats.tracks]
    .filter((track): track is LastfmTrack => Boolean(track))
    .filter((track) => {
      const identity = getTrackIdentity(track);

      if (seen.has(identity)) return false;

      seen.add(identity);
      return true;
    });
};

/**
 * Lista "Mais recentes". A página /now é gerada com ISR (1h), então os dados
 * do servidor entram só como estado inicial e o cliente reconsulta a fonte
 * de música (Spotify ou Last.fm, ver `lib/music.ts`) a cada minuto — mesmo ritmo do selo "ouvindo agora" da navbar.
 */
export const RecentTracksList = ({
  initialStats,
}: {
  initialStats: LastfmStats;
}) => {
  const { data } = useSWR<LastfmStats>('/api/lastfm/recent', jsonFetcher, {
    fallbackData: initialStats,
    // O fallback vem de uma página possivelmente velha: revalida já na montagem.
    revalidateOnMount: true,
    revalidateOnFocus: true,
    refreshInterval: 60_000,
  });

  const tracks = getUniqueTracks(data ?? initialStats);

  if (tracks.length === 0) {
    return (
      <p className="m-0 text-site-body-muted">
        Sem músicas recentes para mostrar.
      </p>
    );
  }

  return (
    <ul className="m-0 flex max-w-md list-none flex-col gap-1 p-0">
      {tracks.slice(0, 7).map((track, index) => (
        <RecentTrack
          key={`${track.name}-${track.artist}-${
            track.playedAt ?? track.url
          }-${index}`}
          track={track}
          priority={index === 0}
        />
      ))}
    </ul>
  );
};
