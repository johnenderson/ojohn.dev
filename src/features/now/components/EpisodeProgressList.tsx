import Image from 'next/image';
import Link from 'next/link';

import { ListeningProgress, formatRemaining } from './ListeningProgress';
import { MusicFallback } from '@/features/now/components/MusicFallback';
import type { SpotifyEpisodeProgress } from '@/types/Spotify';

/** "Em andamento": episódios começados, com capa do programa e progresso. */
export const EpisodeProgressList = ({
  episodes,
}: {
  episodes: SpotifyEpisodeProgress[];
}) => (
  <ul className="m-0 flex max-w-md list-none flex-col gap-1 p-0">
    {episodes.map((episode) => (
      <li key={episode.id}>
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
          </div>
        </Link>
      </li>
    ))}
  </ul>
);
