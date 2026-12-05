import { DEFAULT_PROFILE_URL as DEFAULT_SPOTIFY_PROFILE_URL } from '@/lib/spotify/user';

/**
 * Qual serviço alimenta a música do site. Fica separado de `music.ts` para
 * quem só precisa do nome ou do link (ex.: a imagem OG) não carregar as
 * integrações inteiras.
 */
export type MusicProvider = 'spotify' | 'lastfm';

const DEFAULT_LASTFM_USERNAME = 'johnenderson';

export const getMusicProvider = (): MusicProvider =>
  process.env.MUSIC_PROVIDER?.toLowerCase() === 'lastfm' ? 'lastfm' : 'spotify';

export const getMusicProviderLabel = (): string =>
  getMusicProvider() === 'lastfm' ? 'Last.fm' : 'Spotify';

/** Link do perfil. `||` para que uma variável vazia caia no padrão. */
export const getMusicProfileUrl = (): string =>
  getMusicProvider() === 'lastfm'
    ? `https://www.last.fm/user/${
        process.env.LASTFM_USERNAME || DEFAULT_LASTFM_USERNAME
      }`
    : process.env.SPOTIFY_PROFILE_URL || DEFAULT_SPOTIFY_PROFILE_URL;
