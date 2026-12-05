import Image from 'next/image';

import { CardTooltip } from './CardTooltip';
import {
  CARD_HOVER_SMALL,
  CARD_INNER_RING,
  hoverRotation,
} from '@/base/card-animation';
import { ArtistFallback } from '@/features/now/components/MusicFallback';
import type { SpotifyLibraryItem } from '@/types/Spotify';

/**
 * Capa quadrada de programa ou audiolivro — mesmo visual do `ArtistCard`
 * ("Companhia do mês"), com nome e editora/autores no tooltip.
 */
export const CoverCard = ({
  item,
  index,
}: {
  item: SpotifyLibraryItem;
  index: number;
}) => (
  <CardTooltip
    content={
      <>
        <p className="text-xs font-bold leading-snug text-site-foreground">
          {item.name}
        </p>
        {item.subtitle ? (
          <p className="mt-0.5 text-[11px] leading-none text-site-body-muted">
            {item.subtitle}
          </p>
        ) : null}
      </>
    }
  >
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={item.subtitle ? `${item.name}, ${item.subtitle}` : item.name}
      className={`relative flex aspect-square overflow-hidden rounded-md bg-site-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-primary ${CARD_HOVER_SMALL} ${hoverRotation(
        index,
      )}`}
    >
      {item.imageUrl ? (
        <Image
          src={item.imageUrl}
          alt={item.name}
          fill
          unoptimized
          sizes="(min-width: 1024px) 160px, (min-width: 640px) 30vw, 45vw"
          className="object-cover"
        />
      ) : (
        <ArtistFallback label={item.name} />
      )}
      <span aria-hidden="true" className={CARD_INNER_RING} />
    </a>
  </CardTooltip>
);
