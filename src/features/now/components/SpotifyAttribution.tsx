import { ReactNode } from 'react';

import { faSpotify } from '@fortawesome/free-brands-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

/** Selo de atribuição exigido pelas diretrizes de marca do Spotify. */
export const SpotifyAttribution = ({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) => (
  <p
    className={`m-0 inline-flex items-center gap-1.5 self-start rounded-full border border-site-border-subtle px-2.5 py-1 text-xs font-medium text-site-body-muted ${className}`}
  >
    <FontAwesomeIcon
      icon={faSpotify}
      aria-label="Spotify"
      role="img"
      className="text-sm text-[#1DB954]"
    />
    {children}
  </p>
);
