'use client';

import Image from 'next/image';
import Link from 'next/link';

import useSWR from 'swr';

import { ListeningProgress, formatRemaining } from './ListeningProgress';
import { LiveDot } from '@/base/components/LiveDot';
import { MusicFallback } from '@/features/now/components/MusicFallback';
import type { SpotifyNowListening } from '@/types/Spotify';

type NowListeningResponse = { nowListening: SpotifyNowListening | null };

const jsonFetcher = (url: string): Promise<NowListeningResponse> =>
  fetch(url).then((response) => {
    if (!response.ok) throw new Error('Failed to fetch now listening');
    return response.json();
  });

const CARD_CLASS =
  'rounded-md border border-site-border-muted bg-site-card p-4 sm:p-5';

/**
 * Card "Ouvindo agora": música OU episódio de podcast. Como a /now usa ISR,
 * o dado do servidor é só o estado inicial; o cliente reconsulta a cada
 * minuto, no mesmo ritmo da lista de faixas e do selo da navbar.
 */
export const NowListeningCard = ({
  initial,
}: {
  initial: SpotifyNowListening | null;
}) => {
  const { data } = useSWR<NowListeningResponse>(
    '/api/spotify/now-listening',
    jsonFetcher,
    {
      fallbackData: { nowListening: initial },
      revalidateOnMount: true,
      revalidateOnFocus: true,
      refreshInterval: 60_000,
    },
  );

  const item = data?.nowListening ?? null;

  if (!item) {
    return (
      <div className={CARD_CLASS}>
        <p className="m-0 text-site-body-muted">
          Fones em silêncio agora. Quando tiver música ou podcast tocando,
          aparece aqui.
        </p>
      </div>
    );
  }

  const isEpisode = item.type === 'episode';
  const hasProgress =
    isEpisode && item.progressMs !== null && item.durationMs !== null;

  return (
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
            alt={item.subtitle}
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
          {isEpisode ? 'Podcast' : 'Música'}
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
  );
};
