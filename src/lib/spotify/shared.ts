import { unstable_rethrow } from 'next/navigation';

import { safeHttpsUrl } from '@/lib/safe-url';

/**
 * Peças comuns às integrações com o Spotify: token (catálogo público em
 * `auth.ts`, dados do usuário em `user.ts`), imagens e o formato das faixas.
 */

export const SPOTIFY_API_URL = 'https://api.spotify.com/v1';
export const DEFAULT_PROFILE_URL = 'https://open.spotify.com';

const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';
// Tokens de acesso duram 1h; renovamos com folga.
const TOKEN_TTL_MS = 50 * 60 * 1000;

export type SpotifyImage = { url?: string; width?: number; height?: number };

/** Links públicos de um item, como a Web API devolve. */
export type SpotifyExternalUrls = { spotify?: string };

/** Faixa como a Web API devolve (busca, recentes e tocando agora). */
export type SpotifyApiTrack = {
  name?: string;
  duration_ms?: number;
  external_urls?: SpotifyExternalUrls;
  album?: { name?: string; images?: SpotifyImage[] };
  artists?: { name?: string }[];
};

/** Link do item no Spotify; `null` se faltar ou não for `https:`. */
export const getSpotifyUrl = (item: {
  external_urls?: SpotifyExternalUrls;
}): string | null => safeHttpsUrl(item.external_urls?.spotify);

export const getLargestImage = (images: SpotifyImage[] | undefined) =>
  safeHttpsUrl(
    [...(images ?? [])].sort((a, b) => (b.width ?? 0) - (a.width ?? 0))[0]?.url,
  );

// Para capas pequenas (56–80px), a menor imagem a partir de 128px basta.
export const getCoverImage = (images: SpotifyImage[] | undefined) => {
  const sorted = [...(images ?? [])].sort(
    (a, b) => (a.width ?? 0) - (b.width ?? 0),
  );

  return safeHttpsUrl(
    (sorted.find((image) => (image.width ?? 0) >= 128) ?? sorted.at(-1))?.url,
  );
};

/** "Artista A, Artista B" (ou autores de um livro); vazio vira `null`. */
export const joinNames = (
  items: { name?: string }[] | undefined,
): string | null =>
  (items ?? [])
    .map((item) => item.name)
    .filter(Boolean)
    .join(', ') || null;

type TokenGrant = Record<string, string>;

const requestToken = async (
  clientId: string,
  clientSecret: string,
  grant: TokenGrant,
): Promise<string | null> => {
  try {
    const response = await fetch(SPOTIFY_TOKEN_URL, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        Authorization: `Basic ${Buffer.from(
          `${clientId}:${clientSecret}`,
        ).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(grant),
    });

    if (!response.ok) {
      // O corpo de erro do Spotify é `{ error, error_description }`: não
      // carrega o token nem o secret.
      console.error(
        `Spotify ${grant.grant_type} token request failed: ${
          response.status
        } ${(await response.text()).slice(0, 200)}`,
      );
      return null;
    }

    const data = (await response.json()) as { access_token?: string };
    return data.access_token ?? null;
  } catch (error) {
    // No build, o fetch `no-store` lança um erro interno do Next para marcar
    // a rota como dinâmica. Ele precisa subir, não virar log de erro.
    unstable_rethrow(error);
    console.error(`Spotify ${grant.grant_type} token request error:`, error);
    return null;
  }
};

/**
 * Cria um leitor de token do Spotify com três regras:
 *
 * 1. Credenciais: lê `SPOTIFY_CLIENT_ID`/`SPOTIFY_CLIENT_SECRET`, e `getGrant`
 *    diz o resto (`null` = falta algo). Sem elas, devolve `null`.
 * 2. Cache em memória: reusa o token enquanto válido (50min de 1h).
 * 3. Dedupe de concorrência: chamadas paralelas aguardam a MESMA requisição.
 *    Pedir dois tokens simultâneos faz o Spotify invalidar um deles, e as
 *    chamadas seguintes passam a tomar 401.
 */
export const createTokenReader = (getGrant: () => TokenGrant | null) => {
  let tokenCache: { token: string; expiresAt: number } | null = null;
  let inFlightRequest: Promise<string | null> | null = null;

  return async (): Promise<string | null> => {
    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
    const grant = getGrant();

    if (!clientId || !clientSecret || !grant) return null;

    if (tokenCache && tokenCache.expiresAt > Date.now()) {
      return tokenCache.token;
    }

    inFlightRequest ??= requestToken(clientId, clientSecret, grant)
      .then((token) => {
        if (token) {
          tokenCache = { token, expiresAt: Date.now() + TOKEN_TTL_MS };
        }
        return token;
      })
      .finally(() => {
        inFlightRequest = null;
      });

    return inFlightRequest;
  };
};
