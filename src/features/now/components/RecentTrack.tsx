import Image from 'next/image';
import Link from 'next/link';

import { LiveDot } from '@/base/components/LiveDot';
import { MusicFallback } from '@/features/now/components/MusicFallback';
import { SITE_TIME_ZONE } from '@/lib/site';
import { MusicTrack } from '@/types/Music';

const toDay = (date: Date) =>
  date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    timeZone: SITE_TIME_ZONE,
  });

/**
 * "23:35" se foi hoje, "26/08 23:35" caso contrário, no fuso do site: sem
 * fuso fixo o servidor (UTC) e o navegador escreviam horas diferentes e a
 * hidratação quebrava.
 */
const formatPlayedAt = (playedAt: string) => {
  const date = new Date(playedAt);
  const time = date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: SITE_TIME_ZONE,
  });
  const day = toDay(date);

  return day === toDay(new Date()) ? time : `${day} ${time}`;
};

const TrackArtwork = ({
  track,
  priority = false,
}: {
  track: MusicTrack;
  priority?: boolean;
}) => (
  <div className="relative size-14 shrink-0 overflow-hidden rounded bg-site-card-hover">
    {track.imageUrl ? (
      <Image
        src={track.imageUrl}
        // Decorativa: o link já diz faixa e artista em texto.
        alt=""
        fill
        priority={priority}
        loading={priority ? 'eager' : 'lazy'}
        unoptimized
        sizes="56px"
        className="object-cover"
      />
    ) : (
      <MusicFallback label={track.name} />
    )}
  </div>
);

export const RecentTrack = ({
  track,
  albumRunSize = 1,
  priority = false,
}: {
  /** A faixa; numa sequência do mesmo álbum, a mais recente dela. */
  track: MusicTrack;
  /** Faixas seguidas do mesmo álbum que esta linha resume. */
  albumRunSize?: number;
  priority?: boolean;
}) => {
  // `albumRunSize > 1` só sai de faixas com álbum (ver `RecentTracksList`).
  const isAlbumRun = albumRunSize > 1 && track.album !== null;

  return (
    <li>
      <Link
        href={track.url}
        target="_blank"
        rel="noopener noreferrer"
        className="interactive-row group flex items-center gap-3 rounded-md p-2 no-underline"
      >
        <TrackArtwork track={track} priority={priority} />
        <div className="min-w-0">
          <p className="m-0 truncate font-bold leading-5 text-site-foreground transition-colors group-hover:text-site-primary-hover">
            {isAlbumRun ? track.album : track.name}
          </p>
          <p className="m-0 truncate text-sm leading-5 text-site-body-muted">
            {isAlbumRun
              ? `${track.artist} · ${albumRunSize} faixas`
              : track.artist}
          </p>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-1.5 text-xs text-site-body-muted">
          {track.nowPlaying ? (
            <>
              <span className="hidden sm:inline">Ouvindo agora</span>
              <LiveDot className="size-2" />
            </>
          ) : track.playedAt ? (
            // "Hoje" depende de quando renderiza: o HTML pode ter saído do
            // cache ontem. O texto do navegador vale; só ele pode divergir.
            <time dateTime={track.playedAt} suppressHydrationWarning>
              {formatPlayedAt(track.playedAt)}
            </time>
          ) : null}
        </div>
      </Link>
    </li>
  );
};
