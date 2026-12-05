import type { LastfmArtist, LastfmStats, LastfmTrack } from '@/types/Lastfm';

/**
 * Dados do PRÓPRIO usuário no Spotify (tocando agora, recentes, top artistas).
 *
 * Diferente de `auth.ts` (client_credentials, só catálogo público), estes
 * endpoints exigem um usuário autorizado: usamos o fluxo Authorization Code
 * com um refresh token guardado em `SPOTIFY_REFRESH_TOKEN` (gere com
 * `yarn spotify:auth`). Escopos: user-read-currently-playing,
 * user-read-recently-played, user-top-read, user-library-read (podcasts e
 * audiolivros salvos) e user-read-playback-position (progresso).
 */

const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';
const SPOTIFY_API_URL = 'https://api.spotify.com/v1';
export const DEFAULT_PROFILE_URL = 'https://open.spotify.com';

// Tokens de acesso duram 1h; renovamos com folga.
const TOKEN_TTL_MS = 50 * 60 * 1000;
// Cota do modo desenvolvimento é limitada: visitantes simultâneos
// compartilham a mesma resposta por alguns segundos.
export const PLAYER_REVALIDATE_SECONDS = 30;
export const TOP_REVALIDATE_SECONDS = 60 * 60;

/**
 * URL única do "tocando agora": pede também episódios para que a lista de
 * músicas e a seção de podcasts compartilhem a mesma entrada de cache.
 */
export const CURRENTLY_PLAYING_PATH =
  '/me/player/currently-playing?additional_types=track,episode';

export type SpotifyImage = { url?: string; width?: number; height?: number };

type SpotifyApiTrack = {
  name?: string;
  external_urls?: { spotify?: string };
  album?: { name?: string; images?: SpotifyImage[] };
  artists?: { name?: string }[];
};

type SpotifyApiArtist = {
  name?: string;
  external_urls?: { spotify?: string };
  images?: SpotifyImage[];
};

export type CurrentlyPlayingResponse<Item = SpotifyApiTrack> = {
  is_playing?: boolean;
  currently_playing_type?: string;
  progress_ms?: number | null;
  item?: Item | null;
};

type RecentlyPlayedResponse = {
  items?: { track?: SpotifyApiTrack; played_at?: string }[];
};

type TopArtistsResponse = { items?: SpotifyApiArtist[] };

let tokenCache: { token: string; expiresAt: number } | null = null;
let inFlightRequest: Promise<string | null> | null = null;

const requestUserAccessToken = async (
  clientId: string,
  clientSecret: string,
  refreshToken: string,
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
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
      }),
    });

    if (!response.ok) {
      console.error(
        `Spotify refresh token request failed: ${response.status} ${(
          await response.text()
        ).slice(0, 200)}`,
      );
      return null;
    }

    const data = (await response.json()) as { access_token?: string };
    const token = data.access_token ?? null;

    if (token) tokenCache = { token, expiresAt: Date.now() + TOKEN_TTL_MS };

    return token;
  } catch (error) {
    console.error('Spotify refresh token request error:', error);
    return null;
  }
};

/** Token de acesso do usuário (cache em memória + dedupe de concorrência). */
export const getSpotifyUserAccessToken = async (): Promise<string | null> => {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) return null;

  if (tokenCache && tokenCache.expiresAt > Date.now()) return tokenCache.token;

  inFlightRequest ??= requestUserAccessToken(
    clientId,
    clientSecret,
    refreshToken,
  ).finally(() => {
    inFlightRequest = null;
  });

  return inFlightRequest;
};

/** Chama a Web API como o usuário. 204 (nada tocando) vira `null`. */
export const fetchSpotifyUser = async <T>(
  path: string,
  revalidate: number,
): Promise<T | null> => {
  const token = await getSpotifyUserAccessToken();

  if (!token) return null;

  const response = await fetch(`${SPOTIFY_API_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate },
  });

  if (response.status === 204) return null;

  if (!response.ok) {
    throw new Error(
      `Failed to fetch Spotify: ${path} (${response.status}) ${(
        await response.text()
      ).slice(0, 200)}`,
    );
  }

  return (await response.json()) as T;
};

/**
 * Só o status HTTP de uma chamada como o usuário — para perguntar "este id
 * existe aqui?" sem tratar 404 como erro. `null` sem credenciais.
 */
export const fetchSpotifyUserStatus = async (
  path: string,
  revalidate: number,
): Promise<number | null> => {
  const token = await getSpotifyUserAccessToken();

  if (!token) return null;

  const response = await fetch(`${SPOTIFY_API_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate },
  });

  await response.body?.cancel();

  return response.status;
};

export const getLargestImage = (images: SpotifyImage[] | undefined) =>
  [...(images ?? [])].sort((a, b) => (b.width ?? 0) - (a.width ?? 0))[0]?.url ??
  null;

// Para a capa de 56px da lista, a menor imagem acima de 64px basta.
export const getCoverImage = (images: SpotifyImage[] | undefined) => {
  const sorted = [...(images ?? [])].sort(
    (a, b) => (a.width ?? 0) - (b.width ?? 0),
  );

  return (
    (sorted.find((image) => (image.width ?? 0) >= 128) ?? sorted.at(-1))?.url ??
    null
  );
};

const mapTrack = (
  track: SpotifyApiTrack,
  extra: Pick<LastfmTrack, 'nowPlaying' | 'playedAt'>,
): LastfmTrack => {
  const url = track.external_urls?.spotify ?? DEFAULT_PROFILE_URL;

  return {
    name: track.name ?? 'Faixa desconhecida',
    artist:
      (track.artists ?? [])
        .map((artist) => artist.name)
        .filter(Boolean)
        .join(', ') || 'Artista desconhecido',
    album: track.album?.name || null,
    url,
    imageUrl: getCoverImage(track.album?.images),
    imageSource: 'spotify',
    spotifyUrl: url,
    ...extra,
  };
};

export async function getSpotifyNowPlaying(): Promise<LastfmTrack | null> {
  const data = await fetchSpotifyUser<CurrentlyPlayingResponse>(
    CURRENTLY_PLAYING_PATH,
    PLAYER_REVALIDATE_SECONDS,
  );

  // Pausado, podcast ou anúncio: não conta como "ouvindo agora" das músicas
  // (episódios aparecem na seção "Nos fones", via `listening.ts`).
  if (!data?.is_playing || data.currently_playing_type !== 'track') return null;
  if (!data.item) return null;

  return mapTrack(data.item, { nowPlaying: true, playedAt: null });
}

export async function getSpotifyRecentStats(): Promise<LastfmStats> {
  const [nowPlaying, recent] = await Promise.all([
    getSpotifyNowPlaying().catch(() => null),
    fetchSpotifyUser<RecentlyPlayedResponse>(
      '/me/player/recently-played?limit=10',
      PLAYER_REVALIDATE_SECONDS,
    ),
  ]);

  const played = (recent?.items ?? [])
    .filter((item): item is { track: SpotifyApiTrack; played_at?: string } =>
      Boolean(item.track),
    )
    .map((item) =>
      mapTrack(item.track, {
        nowPlaying: false,
        playedAt: item.played_at
          ? new Date(item.played_at).toISOString()
          : null,
      }),
    );

  const lastPlayed = played[0] ?? null;

  return {
    nowPlaying,
    lastPlayed,
    tracks: played.slice(1, 7),
  };
}

export async function getSpotifyTopArtists(): Promise<LastfmArtist[]> {
  // short_term ≈ últimas 4 semanas — equivale ao "mês" do Last.fm.
  const data = await fetchSpotifyUser<TopArtistsResponse>(
    '/me/top/artists?time_range=short_term&limit=9',
    TOP_REVALIDATE_SECONDS,
  );

  return (data?.items ?? []).map((artist) => {
    const spotifyUrl = artist.external_urls?.spotify ?? null;

    return {
      name: artist.name ?? 'Artista desconhecido',
      url: spotifyUrl ?? DEFAULT_PROFILE_URL,
      imageUrl: getLargestImage(artist.images),
      imageSource: 'spotify' as const,
      spotifyUrl,
      // O Spotify não expõe contagem de plays.
      playcount: null,
    };
  });
}
