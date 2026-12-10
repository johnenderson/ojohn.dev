'use client';

import Image from 'next/image';
import Link from 'next/link';

import { ListeningProgress, formatRemaining } from './ListeningProgress';
import { SubsectionTitle } from './SubsectionTitle';
import { LiveDot } from '@/base/components/LiveDot';
import { MusicFallback } from '@/features/now/components/MusicFallback';
import { useNowListening } from '@/features/now/hooks/useLiveListening';
import type { SpotifyNowListening } from '@/types/Spotify';

type EpisodeListening = SpotifyNowListening & {
  type: Exclude<SpotifyNowListening['type'], 'track'>;
};

const TYPE_LABEL: Record<EpisodeListening['type'], string> = {
  episode: 'Podcast',
  chapter: 'Audiolivro',
};

const CARD_CLASS =
  'rounded-md border border-site-border-muted bg-site-card p-4 sm:p-5';

const isEpisode = (
  item: SpotifyNowListening | null,
): item is EpisodeListening => item !== null && item.type !== 'track';

/**
 * Bloco "Ouvindo agora" da seção Nos fones, ao vivo no cliente. Só aparece
 * com podcast ou audiolivro tocando: música já está na seção de música, e
 * um card de silêncio só ocupava espaço.
 */
export const NowListeningCard = ({
  initial,
}: {
  initial: SpotifyNowListening | null;
}) => {
  const item = useNowListening(initial);

  if (!isEpisode(item)) return null;

  const hasProgress = item.progressMs !== null && item.durationMs !== null;

  return (
    <section aria-labelledby="now-listening-title">
      <SubsectionTitle id="now-listening-title">Ouvindo agora</SubsectionTitle>
      <EpisodeCard item={item} hasProgress={hasProgress} />
    </section>
  );
};

const EpisodeCard = ({
  item,
  hasProgress,
}: {
  item: EpisodeListening;
  hasProgress: boolean;
}) => (
  <div className="max-w-md">
    <Link
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${CARD_CLASS} group flex items-center gap-4 no-underline transition-colors hover:border-site-border-subtle`}
    >
      <div className="relative size-20 shrink-0 overflow-hidden rounded bg-site-card-hover">
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            // Decorativa: o link já diz o episódio e o programa em texto.
            alt=""
            fill
            unoptimized
            sizes="80px"
            className="object-cover"
          />
        ) : (
          <MusicFallback label={item.subtitle} />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="m-0 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-site-body-muted">
          <LiveDot className="size-2" />
          {TYPE_LABEL[item.type]}
        </p>
        <p className="m-0 truncate font-bold leading-5 text-site-foreground transition-colors group-hover:text-site-primary-hover">
          {item.name}
        </p>
        <p className="m-0 truncate text-sm leading-5 text-site-body-muted">
          {item.subtitle}
        </p>
        {hasProgress ? (
          <div className="mt-1 flex items-center gap-2">
            <ListeningProgress
              positionMs={item.progressMs ?? 0}
              durationMs={item.durationMs ?? 0}
              label={`Progresso de ${item.name}`}
            />
            <span className="shrink-0 text-xs text-site-body-muted">
              {formatRemaining(item.progressMs ?? 0, item.durationMs ?? 0)}
            </span>
          </div>
        ) : null}
      </div>
    </Link>
  </div>
);
