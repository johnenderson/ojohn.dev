import {
  DEFAULT_PROFILE_URL,
  type SpotifyApiTrack,
  type SpotifyImage,
  getCoverImage,
  getLargestImage,
  joinNames,
} from './shared';
import {
  CURRENTLY_PLAYING_PATH,
  type CurrentlyPlayingResponse,
  LIBRARY_REVALIDATE_SECONDS,
  PLAYER_REVALIDATE_SECONDS,
  fetchSpotifyUser,
  fetchSpotifyUserStatus,
} from './user';
import { cacheGetOrLoad } from '@/lib/redis';
import type {
  SpotifyEpisode,
  SpotifyEpisodeProgress,
  SpotifyLibraryItem,
  SpotifyListeningLibrary,
  SpotifyNowListening,
} from '@/types/Spotify';

/**
 * Podcasts e audiolivros do PRÓPRIO usuário, para a seção "Nos fones" da /now.
 *
 * O Spotify não tem histórico de episódios (`recently-played` só traz
 * músicas), então o "em andamento" vem do `resume_point` dos episódios
 * salvos e dos episódios mais recentes de cada programa seguido; os desses
 * programas ainda em 0 viram a "fila". Escopos:
 * user-library-read e user-read-playback-position (além do
 * user-read-currently-playing para o "ouvindo agora").
 */

const LIBRARY_CACHE_KEY = 'spotify:listening-library';
// Programas consultados atrás de episódios começados (1 chamada cada).
const MAX_SHOWS_FOR_PROGRESS = 10;
// Episódios recentes lidos por programa.
const EPISODES_PER_SHOW = 10;
const MAX_IN_PROGRESS = 4;
const MAX_QUEUE = 4;
const MAX_SHOWS = 9;
const MAX_AUDIOBOOKS = 9;
// Um programa não vira audiolivro (nem o contrário): checagem de longo prazo.
const AUDIOBOOK_CHECK_TTL_SECONDS = 24 * 60 * 60;
const AUDIOBOOK_CHECK_CACHE_PREFIX = 'spotify:is-audiobook:';

type SpotifyApiShow = {
  id?: string;
  name?: string;
  publisher?: string;
  external_urls?: { spotify?: string };
  images?: SpotifyImage[];
};

type SpotifyApiEpisode = {
  id?: string;
  type?: string;
  name?: string | null;
  duration_ms?: number | null;
  release_date?: string | null;
  external_urls?: { spotify?: string };
  images?: SpotifyImage[];
  resume_point?: { resume_position_ms?: number; fully_played?: boolean };
  show?: SpotifyApiShow;
  // Capítulos de audiolivro chegam com o mesmo formato, mas apontam o livro.
  audiobook?: SpotifyApiShow;
};

type SpotifyApiAudiobook = SpotifyApiShow & { authors?: { name?: string }[] };

type Paging<T> = { items?: (T | null)[] };

const isPresent = <T>(value: T | null | undefined): value is T =>
  value !== null && value !== undefined;

const mapNowListening = (
  data: CurrentlyPlayingResponse<SpotifyApiTrack | SpotifyApiEpisode> | null,
): SpotifyNowListening | null => {
  if (!data?.is_playing || !data.item) return null;

  if (data.currently_playing_type === 'track') {
    const track = data.item as SpotifyApiTrack;

    return {
      type: 'track',
      name: track.name ?? 'Faixa desconhecida',
      subtitle: joinNames(track.artists) ?? 'Artista desconhecido',
      url: track.external_urls?.spotify ?? DEFAULT_PROFILE_URL,
      imageUrl: getCoverImage(track.album?.images),
      progressMs: data.progress_ms ?? null,
      durationMs: track.duration_ms ?? null,
    };
  }

  if (
    data.currently_playing_type === 'episode' ||
    data.currently_playing_type === 'chapter'
  ) {
    const episode = data.item as SpotifyApiEpisode;
    const parent = episode.show ?? episode.audiobook;

    return {
      type: 'episode',
      name: episode.name ?? 'Episódio desconhecido',
      subtitle: parent?.name ?? 'Podcast',
      url: episode.external_urls?.spotify ?? DEFAULT_PROFILE_URL,
      imageUrl: getCoverImage(parent?.images ?? episode.images),
      progressMs: data.progress_ms ?? null,
      durationMs: episode.duration_ms ?? null,
    };
  }

  // Anúncio ou tipo desconhecido.
  return null;
};

/**
 * O currently-playing entrega capítulo de audiolivro como `episode`, com o
 * livro no lugar do programa (o id do livro também responde em `/shows`).
 * A diferença aparece em `/audiobooks/{id}`: 200 para livro, 404 para podcast.
 */
const checkAudiobookId = async (
  id: string,
): Promise<{ isAudiobook: boolean; conclusive: boolean }> => {
  const status = await fetchSpotifyUserStatus(
    `/audiobooks/${encodeURIComponent(id)}?market=from_token`,
    AUDIOBOOK_CHECK_TTL_SECONDS,
  );

  return {
    isAudiobook: status === 200,
    conclusive: status === 200 || status === 404,
  };
};

const isAudiobookId = async (id: string): Promise<boolean> => {
  const { isAudiobook } = await cacheGetOrLoad(
    `${AUDIOBOOK_CHECK_CACHE_PREFIX}${id}`,
    AUDIOBOOK_CHECK_TTL_SECONDS,
    () => checkAudiobookId(id),
    // 429/5xx não são resposta: tenta de novo na próxima vez.
    (result) => result.conclusive,
  );

  return isAudiobook;
};

const isAudiobookChapter = async (episode: SpotifyApiEpisode) => {
  if (episode.type === 'chapter' || episode.audiobook) return true;
  if (!episode.show?.id) return false;

  return isAudiobookId(episode.show.id).catch(() => false);
};

/**
 * Música, episódio ou capítulo de audiolivro tocando agora (`null` se
 * pausado ou nada tocando).
 */
export async function getSpotifyNowListening(): Promise<SpotifyNowListening | null> {
  const data = await fetchSpotifyUser<
    CurrentlyPlayingResponse<SpotifyApiTrack | SpotifyApiEpisode>
  >(CURRENTLY_PLAYING_PATH, PLAYER_REVALIDATE_SECONDS);

  const nowListening = mapNowListening(data);

  if (nowListening?.type !== 'episode' || !data?.item) return nowListening;

  return (await isAudiobookChapter(data.item as SpotifyApiEpisode))
    ? { ...nowListening, type: 'chapter' }
    : nowListening;
}

const mapLibraryItem = (
  item: SpotifyApiShow,
  subtitle: string | null,
): SpotifyLibraryItem | null => {
  if (!item.id || !item.name) return null;

  return {
    id: item.id,
    name: item.name,
    subtitle,
    url: item.external_urls?.spotify ?? DEFAULT_PROFILE_URL,
    imageUrl: getLargestImage(item.images),
  };
};

const mapEpisode = (
  episode: SpotifyApiEpisode,
  show: SpotifyApiShow | undefined,
): SpotifyEpisode | null => {
  const duration = episode.duration_ms ?? 0;

  // Episódio indisponível vem sem id/nome.
  if (!episode.id || !episode.name || duration <= 0) return null;

  return {
    id: episode.id,
    name: episode.name,
    showName: show?.name ?? 'Podcast',
    url: episode.external_urls?.spotify ?? DEFAULT_PROFILE_URL,
    imageUrl: getCoverImage(show?.images ?? episode.images),
    durationMs: duration,
    releaseDate: episode.release_date ?? null,
  };
};

const getResumePosition = (episode: SpotifyApiEpisode) =>
  episode.resume_point?.resume_position_ms ?? 0;

/** Começado e não concluído; os demais saem. */
const mapEpisodeProgress = (
  episode: SpotifyApiEpisode,
  show: SpotifyApiShow | undefined,
): SpotifyEpisodeProgress | null => {
  const position = getResumePosition(episode);
  const mapped = mapEpisode(episode, show);

  if (!mapped || episode.resume_point?.fully_played || position <= 0) {
    return null;
  }

  return {
    ...mapped,
    resumePositionMs: Math.min(position, mapped.durationMs),
  };
};

/** Nem começado nem concluído: candidato à fila. */
const isUnstarted = (episode: SpotifyApiEpisode) =>
  !episode.resume_point?.fully_played && getResumePosition(episode) <= 0;

const getFollowedShows = async () => {
  const data = await fetchSpotifyUser<Paging<{ show?: SpotifyApiShow }>>(
    '/me/shows?limit=50',
    LIBRARY_REVALIDATE_SECONDS,
  );

  return (data?.items ?? []).map((item) => item?.show).filter(isPresent);
};

const getSavedEpisodesProgress = async () => {
  const data = await fetchSpotifyUser<Paging<{ episode?: SpotifyApiEpisode }>>(
    '/me/episodes?limit=50',
    LIBRARY_REVALIDATE_SECONDS,
  );

  return (data?.items ?? [])
    .map((item) => item?.episode)
    .filter(isPresent)
    .map((episode) => mapEpisodeProgress(episode, episode.show))
    .filter(isPresent);
};

/** Episódios mais recentes de um programa, já com o `resume_point`. */
const getShowEpisodes = async (show: SpotifyApiShow) => {
  if (!show.id) return [];

  // `market=from_token` faz o Spotify devolver o resume_point do usuário.
  const data = await fetchSpotifyUser<Paging<SpotifyApiEpisode>>(
    `/shows/${show.id}/episodes?limit=${EPISODES_PER_SHOW}&market=from_token`,
    LIBRARY_REVALIDATE_SECONDS,
  );

  return (data?.items ?? []).filter(isPresent);
};

const getSavedAudiobooks = async () => {
  const data = await fetchSpotifyUser<
    Paging<SpotifyApiAudiobook & { audiobook?: SpotifyApiAudiobook }>
  >('/me/audiobooks?limit=50', LIBRARY_REVALIDATE_SECONDS);

  return (data?.items ?? [])
    .filter(isPresent)
    .map((item) => {
      // A resposta já trouxe o livro direto ou embrulhado em `audiobook`.
      const book = item.audiobook ?? item;

      return mapLibraryItem(book, joinNames(book.authors));
    })
    .filter(isPresent);
};

const byReleaseDateDesc = (a: SpotifyEpisode, b: SpotifyEpisode) =>
  (b.releaseDate ?? '').localeCompare(a.releaseDate ?? '');

/**
 * Programas seguidos, audiolivros salvos, episódios em andamento e a fila
 * (o episódio mais novo ainda não começado de cada programa). Cada parte
 * falha sozinha: um endpoint fora do ar (o de episódios é beta) não derruba
 * o resto da seção.
 */
const loadListeningLibrary = async (): Promise<SpotifyListeningLibrary> => {
  const [shows, savedEpisodes, audiobooks] = await Promise.all([
    getFollowedShows().catch(() => []),
    getSavedEpisodesProgress().catch(() => []),
    getSavedAudiobooks().catch(() => []),
  ]);

  const showsToScan = shows.slice(0, MAX_SHOWS_FOR_PROGRESS);
  const showEpisodes = await Promise.all(
    showsToScan.map((show) => getShowEpisodes(show).catch(() => [])),
  );

  const showProgress = showEpisodes.flatMap((episodes, index) =>
    episodes
      .map((episode) => mapEpisodeProgress(episode, showsToScan[index]))
      .filter(isPresent),
  );

  const seen = new Set<string>();
  const inProgress = [...savedEpisodes, ...showProgress]
    .filter((episode) => {
      if (seen.has(episode.id)) return false;
      seen.add(episode.id);
      return true;
    })
    // Sem data de "última vez ouvido" na API: os lançamentos mais novos
    // primeiro são o melhor palpite do que está na fila agora.
    .sort(byReleaseDateDesc)
    .slice(0, MAX_IN_PROGRESS);

  // Um por programa, para um programa prolífico não ocupar a fila inteira.
  // Programas parados entram também: a data de lançamento fica visível.
  const queue = showEpisodes
    .map(
      (episodes, index) =>
        episodes
          .filter(isUnstarted)
          .map((episode) => mapEpisode(episode, showsToScan[index]))
          .filter(isPresent)
          .sort(byReleaseDateDesc)[0],
    )
    .filter(isPresent)
    .sort(byReleaseDateDesc)
    .slice(0, MAX_QUEUE);

  return {
    inProgress,
    queue,
    shows: shows
      .map((show) => mapLibraryItem(show, show.publisher || null))
      .filter(isPresent)
      .slice(0, MAX_SHOWS),
    audiobooks: audiobooks.slice(0, MAX_AUDIOBOOKS),
  };
};

const isEmptyLibrary = (library: SpotifyListeningLibrary) =>
  library.inProgress.length === 0 &&
  library.queue.length === 0 &&
  library.shows.length === 0 &&
  library.audiobooks.length === 0;

/** Biblioteca com cache de 1h (Redis quando configurado). */
export const getSpotifyListeningLibrary =
  (): Promise<SpotifyListeningLibrary> =>
    cacheGetOrLoad(
      LIBRARY_CACHE_KEY,
      LIBRARY_REVALIDATE_SECONDS,
      loadListeningLibrary,
      (library) => !isEmptyLibrary(library),
    );
