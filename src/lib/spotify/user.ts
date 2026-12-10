import {
  DEFAULT_PROFILE_URL,
  SPOTIFY_API_URL,
  type SpotifyApiTrack,
  type SpotifyExternalUrls,
  type SpotifyImage,
  createTokenReader,
  getCoverImage,
  getLargestImage,
  getSpotifyUrl,
  joinNames,
} from './shared';
import { cacheGetOrLoad } from '@/lib/redis';
import type { MusicArtist, MusicStats, MusicTrack } from '@/types/Music';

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

// Cota do modo desenvolvimento é limitada: visitantes simultâneos
// compartilham a mesma resposta por alguns segundos.
export const PLAYER_REVALIDATE_SECONDS = 30;
// Dados que mudam devagar (top artistas, biblioteca de podcasts). O cache do
// `fetch` inclui o header Authorization na chave e o token gira a cada 50min,
// então o TTL longo de verdade vem do Redis (`cacheGetOrLoad`), quando
// configurado.
export const SLOW_DATA_TTL_SECONDS = 60 * 60;

// Versão na chave (como steam.ts e lol.ts): mude ao alterar o formato salvo.
const TOP_ARTISTS_CACHE_KEY = 'spotify:top-artists:v1';

/**
 * URL única do "tocando agora": pede também episódios para que a lista de
 * músicas e a seção de podcasts compartilhem a mesma entrada de cache.
 */
export const CURRENTLY_PLAYING_PATH =
  '/me/player/currently-playing?additional_types=track,episode';

type SpotifyApiArtist = {
  name?: string;
  external_urls?: SpotifyExternalUrls;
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

/** Token de acesso do usuário (refresh token; cache e dedupe no reader). */
export const getSpotifyUserAccessToken = createTokenReader(() => {
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  return refreshToken
    ? { grant_type: 'refresh_token', refresh_token: refreshToken }
    : null;
});

/** Chamada crua à Web API como o usuário. `null` sem credenciais. */
const requestSpotifyUser = async (
  path: string,
  revalidate: number,
): Promise<Response | null> => {
  const token = await getSpotifyUserAccessToken();

  if (!token) return null;

  return fetch(`${SPOTIFY_API_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate },
  });
};

/** Chama a Web API como o usuário. 204 (nada tocando) vira `null`. */
export const fetchSpotifyUser = async <T>(
  path: string,
  revalidate: number,
): Promise<T | null> => {
  const response = await requestSpotifyUser(path, revalidate);

  if (!response || response.status === 204) return null;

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
  const response = await requestSpotifyUser(path, revalidate);

  await response?.body?.cancel();

  return response?.status ?? null;
};

const mapTrack = (
  track: SpotifyApiTrack,
  extra: Pick<MusicTrack, 'nowPlaying' | 'playedAt'>,
): MusicTrack => {
  const url = getSpotifyUrl(track) ?? DEFAULT_PROFILE_URL;

  return {
    name: track.name ?? 'Faixa desconhecida',
    artist: joinNames(track.artists) ?? 'Artista desconhecido',
    album: track.album?.name || null,
    url,
    imageUrl: getCoverImage(track.album?.images),
    imageSource: 'spotify',
    spotifyUrl: url,
    ...extra,
  };
};

export async function getSpotifyNowPlaying(): Promise<MusicTrack | null> {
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

export async function getSpotifyRecentStats(): Promise<MusicStats> {
  const [nowPlaying, recent] = await Promise.all([
    getSpotifyNowPlaying().catch(() => null),
    fetchSpotifyUser<RecentlyPlayedResponse>(
      // Folga além das 7 linhas da lista: faixas seguidas do mesmo álbum
      // viram uma linha só (`RecentTracksList`), e um álbum ouvido inteiro
      // não pode esvaziar o resto.
      '/me/player/recently-played?limit=30',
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
    tracks: played.slice(1),
  };
}

const loadTopArtists = async (): Promise<MusicArtist[]> => {
  // short_term ≈ últimas 4 semanas — equivale ao "mês" do Last.fm.
  const data = await fetchSpotifyUser<TopArtistsResponse>(
    '/me/top/artists?time_range=short_term&limit=9',
    SLOW_DATA_TTL_SECONDS,
  );

  return (data?.items ?? []).map((artist) => {
    const spotifyUrl = getSpotifyUrl(artist);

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
};

export const getSpotifyTopArtists = (): Promise<MusicArtist[]> =>
  cacheGetOrLoad(TOP_ARTISTS_CACHE_KEY, loadTopArtists, (artists) =>
    artists.length > 0 ? SLOW_DATA_TTL_SECONDS : null,
  );
