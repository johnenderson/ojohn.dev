import { createTokenReader } from './shared';

/**
 * Token do Spotify para o catálogo público (fluxo client_credentials): buscas
 * de imagem de artistas e faixas. Cache e dedupe em `createTokenReader`.
 */
export const getSpotifyAccessToken = createTokenReader(() => ({
  grant_type: 'client_credentials',
}));
