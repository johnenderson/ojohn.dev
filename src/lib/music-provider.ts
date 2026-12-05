import { DEFAULT_PROFILE_URL as DEFAULT_SPOTIFY_PROFILE_URL } from '@/lib/spotify/shared';

/**
 * Qual serviço alimenta a música do site, com nome e link do perfil. Fica
 * separado de `music.ts` para quem só precisa disso (ex.: a imagem OG) não
 * carregar as integrações inteiras.
 */
export type MusicProvider = 'spotify' | 'lastfm';

const DEFAULT_LASTFM_USERNAME = 'johnenderson';

export const getLastfmUsername = (): string =>
  process.env.LASTFM_USERNAME || DEFAULT_LASTFM_USERNAME;

type ProviderInfo = { label: string; getProfileUrl: () => string };

// `||` nos links: uma variável vazia (como vem no .env.example) cai no padrão.
const PROVIDERS: Record<MusicProvider, ProviderInfo> = {
  spotify: {
    label: 'Spotify',
    getProfileUrl: () =>
      process.env.SPOTIFY_PROFILE_URL || DEFAULT_SPOTIFY_PROFILE_URL,
  },
  lastfm: {
    label: 'Last.fm',
    getProfileUrl: () => `https://www.last.fm/user/${getLastfmUsername()}`,
  },
};

export const getMusicProvider = (): MusicProvider =>
  process.env.MUSIC_PROVIDER?.toLowerCase() === 'lastfm' ? 'lastfm' : 'spotify';

export const getMusicProviderLabel = (): string =>
  PROVIDERS[getMusicProvider()].label;

export const getMusicProfileUrl = (): string =>
  PROVIDERS[getMusicProvider()].getProfileUrl();
