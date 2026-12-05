import Image from 'next/image';
import Link from 'next/link';
import { ReactNode } from 'react';

import { ListeningProgress, formatRemaining } from './ListeningProgress';
import { MusicFallback } from '@/features/now/components/MusicFallback';
import type { SpotifyEpisode, SpotifyEpisodeProgress } from '@/types/Spotify';

/** "54 min" / "1 h 05 min". */
const formatDuration = (durationMs: number) => {
  const minutes = Math.max(1, Math.round(durationMs / 60_000));

  if (minutes < 60) return `${minutes} min`;

  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(
    2,
    '0',
  )} min`;
};

/**
 * "30/05/2026", "05/2026" ou "2026", conforme a precisão do Spotify. Lê a
 * string direto, sem `Date`, para o fuso não puxar o dia para trás.
 */
const formatReleaseDate = (releaseDate: string) =>
  releaseDate.split('-').reverse().join('/');

const EpisodeRow = ({
  episode,
  children,
}: {
  episode: SpotifyEpisode;
  /** Linha de detalhe abaixo do nome do programa. */
  children: ReactNode;
}) => (
  <li>
    <Link
      href={episode.url}
      target="_blank"
      rel="noopener noreferrer"
      className="interactive-row group flex items-center gap-3 rounded-md p-2 no-underline"
    >
      <div className="relative size-14 shrink-0 overflow-hidden rounded bg-site-card-hover">
        {episode.imageUrl ? (
          <Image
            src={episode.imageUrl}
            alt={episode.showName}
            fill
            loading="lazy"
            unoptimized
            sizes="56px"
            className="object-cover"
          />
        ) : (
          <MusicFallback label={episode.showName} />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="min-w-0">
          <p className="m-0 truncate font-bold leading-5 text-site-foreground transition-colors group-hover:text-site-primary-hover">
            {episode.name}
          </p>
          <p className="m-0 truncate text-sm leading-5 text-site-body-muted">
            {episode.showName}
          </p>
        </div>
        {children}
      </div>
    </Link>
  </li>
);

const LIST_CLASS = 'm-0 flex max-w-md list-none flex-col gap-1 p-0';

/** "Em andamento": episódios começados, com capa do programa e progresso. */
export const EpisodeProgressList = ({
  episodes,
}: {
  episodes: SpotifyEpisodeProgress[];
}) => (
  <ul className={LIST_CLASS}>
    {episodes.map((episode) => (
      <EpisodeRow key={episode.id} episode={episode}>
        <div className="flex items-center gap-2">
          <ListeningProgress
            positionMs={episode.resumePositionMs}
            durationMs={episode.durationMs}
            label={`Progresso de ${episode.name}`}
          />
          <span className="shrink-0 text-xs text-site-body-muted">
            {formatRemaining(episode.resumePositionMs, episode.durationMs)}
          </span>
        </div>
      </EpisodeRow>
    ))}
  </ul>
);

/** "Na fila": episódio mais novo ainda não começado de cada programa. */
export const EpisodeQueueList = ({
  episodes,
}: {
  episodes: SpotifyEpisode[];
}) => (
  <ul className={LIST_CLASS}>
    {episodes.map((episode) => (
      <EpisodeRow key={episode.id} episode={episode}>
        <p className="m-0 text-xs text-site-body-muted">
          {episode.releaseDate ? (
            <>
              <time dateTime={episode.releaseDate}>
                {formatReleaseDate(episode.releaseDate)}
              </time>
              {' · '}
            </>
          ) : null}
          {formatDuration(episode.durationMs)}
        </p>
      </EpisodeRow>
    ))}
  </ul>
);
