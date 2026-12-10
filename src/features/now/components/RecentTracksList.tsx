'use client';

import { RecentTrack } from '@/features/now/components/RecentTrack';
import { useRecentStats } from '@/features/now/hooks/useLiveListening';
import { MusicStats, MusicTrack } from '@/types/Music';

const VISIBLE_ROWS = 7;

/** Faixa mais recente de uma sequência e quantas faixas a sequência tem. */
type TrackRun = { track: MusicTrack; size: number };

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

const isSameAlbum = (a: MusicTrack, b: MusicTrack) =>
  a.album !== null && a.album === b.album && a.artist === b.artist;

/**
 * Faixas seguidas do mesmo álbum viram uma linha ("Álbum · 7 faixas"): um
 * álbum ouvido inteiro ocupava a lista toda. A que está tocando fica
 * sozinha, para manter o "Ouvindo agora".
 */
const groupAlbumRuns = (tracks: MusicTrack[]) =>
  tracks.reduce<TrackRun[]>((runs, track) => {
    const last = runs.at(-1);

    if (
      last &&
      !last.track.nowPlaying &&
      !track.nowPlaying &&
      isSameAlbum(last.track, track)
    ) {
      last.size += 1;
    } else {
      runs.push({ track, size: 1 });
    }

    return runs;
  }, []);

/** Lista "Mais recentes", atualizada no cliente (ver `useRecentStats`). */
export const RecentTracksList = ({
  initialStats,
}: {
  initialStats: MusicStats;
}) => {
  const stats = useRecentStats(initialStats);
  const runs = groupAlbumRuns(getUniqueTracks(stats));

  if (runs.length === 0) {
    return (
      <p className="m-0 text-site-body-muted">
        Sem músicas recentes para mostrar.
      </p>
    );
  }

  return (
    <ul className="m-0 flex max-w-md list-none flex-col gap-1 p-0">
      {runs.slice(0, VISIBLE_ROWS).map(({ track, size }, index) => (
        <RecentTrack
          key={`${track.name}-${track.artist}-${
            track.playedAt ?? track.url
          }-${index}`}
          track={track}
          albumRunSize={size}
          priority={index === 0}
        />
      ))}
    </ul>
  );
};
