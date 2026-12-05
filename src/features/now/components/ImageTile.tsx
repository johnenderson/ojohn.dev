import Image from 'next/image';
import { ReactNode } from 'react';

import { CardTooltip } from './CardTooltip';
import {
  CARD_HOVER_SMALL,
  CARD_INNER_RING,
  hoverRotation,
} from '@/base/card-animation';
import { ArtistFallback } from '@/features/now/components/MusicFallback';

/**
 * Capa quadrada clicável com tooltip — base das grades de artistas
 * ("Companhia do mês"), programas e audiolivros da /now.
 */
export const ImageTile = ({
  href,
  label,
  imageUrl,
  ariaLabel,
  tooltip,
  index,
}: {
  href: string;
  /** Nome do item: alt da imagem e iniciais do fallback. */
  label: string;
  imageUrl: string | null;
  ariaLabel: string;
  tooltip: ReactNode;
  /** Posição na grade: semente da rotação no hover. */
  index: number;
}) => (
  <CardTooltip content={tooltip}>
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className={`relative flex aspect-square overflow-hidden rounded-md bg-site-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-primary ${CARD_HOVER_SMALL} ${hoverRotation(
        index,
      )}`}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={label}
          fill
          unoptimized
          sizes="(min-width: 1024px) 160px, (min-width: 640px) 30vw, 45vw"
          className="object-cover"
        />
      ) : (
        <ArtistFallback label={label} />
      )}
      <span aria-hidden="true" className={CARD_INNER_RING} />
    </a>
  </CardTooltip>
);

/** Título e linha de apoio do tooltip de um `ImageTile`. */
export const ImageTileTooltip = ({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) => (
  <>
    <p className="text-xs font-bold leading-snug text-site-foreground">
      {title}
    </p>
    {children ? (
      <p className="mt-0.5 text-[11px] leading-none text-site-body-muted">
        {children}
      </p>
    ) : null}
  </>
);
