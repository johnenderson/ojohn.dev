'use client';

import { RecentTrack } from '@/features/now/components/RecentTrack';
import { useRecentStats } from '@/features/now/hooks/useLiveListening';
import { MusicStats, MusicTrack } from '@/types/Music';

const getTrackIdentity = (track: MusicTrack) =>
  track.playedAt ?? `${track.name}-${track.artist}-${track.url}`;

const getUniqueTracks = (stats: MusicStats) => {
  const seen = new Set<string>();

  return [stats.nowPlaying, stats.lastPlayed, ...stats.tracks]
    .filter((track): track is MusicTrack => Boolean(track))
    .filter((track) => {
      const identity = getTrackIdentity(track);

      if (seen.has(identity)) return false;

      seen.add(identity);
      return true;
    });
};

/** Lista "Mais recentes", atualizada no cliente (ver `useRecentStats`). */
export const RecentTracksList = ({
  initialStats,
}: {
  initialStats: MusicStats;
}) => {
  const stats = useRecentStats(initialStats);
  const tracks = getUniqueTracks(stats);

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
