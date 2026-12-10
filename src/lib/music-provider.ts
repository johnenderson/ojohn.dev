/**
 * Qual serviço alimenta a música do site, com nome e link do perfil. Fica
 * separado de `music.ts` para quem só precisa disso (ex.: a imagem OG) não
 * carregar as integrações inteiras.
 */
export type MusicProvider = 'spotify' | 'lastfm';

const DEFAULT_LASTFM_USERNAME = 'johnenderson';

export const getLastfmUsername = (): string =>
  process.env.LASTFM_USERNAME || DEFAULT_LASTFM_USERNAME;

type ProviderInfo = { label: string; getProfileUrl: () => string | null };

// `||` nos links: uma variável vazia (como vem no .env.example) conta como
// ausente.
const PROVIDERS: Record<MusicProvider, ProviderInfo> = {
  spotify: {
    label: 'Spotify',
    // Sem perfil configurado, nada de link: cair em open.spotify.com levava
    // o visitante para a home do Spotify, não para o perfil.
    getProfileUrl: () => process.env.SPOTIFY_PROFILE_URL || null,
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

/** Link do perfil no serviço de música; `null` se não houver um configurado. */
export const getMusicProfileUrl = (): string | null =>
  PROVIDERS[getMusicProvider()].getProfileUrl();
