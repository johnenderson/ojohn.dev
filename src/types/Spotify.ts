/**
 * O que está tocando agora no Spotify: música, episódio de podcast ou
 * capítulo de audiolivro.
 */
export type SpotifyNowListening = {
  type: 'track' | 'episode' | 'chapter';
  name: string;
  /** Artistas (música), programa (episódio) ou livro (capítulo). */
  subtitle: string;
  url: string;
  imageUrl: string | null;
  /** Posição no momento da consulta; só usada nos episódios. */
  progressMs: number | null;
  durationMs: number | null;
};

/** Episódio de podcast, com a capa do programa. */
export type SpotifyEpisode = {
  id: string;
  name: string;
  showName: string;
  url: string;
  /** Capa do programa (os episódios costumam repetir a mesma arte). */
  imageUrl: string | null;
  durationMs: number;
  /** `AAAA-MM-DD`, `AAAA-MM` ou `AAAA`, conforme a precisão do Spotify. */
  releaseDate: string | null;
};

/** Episódio começado e ainda não terminado (`resume_point`). */
export type SpotifyEpisodeProgress = SpotifyEpisode & {
  resumePositionMs: number;
};

/** Programa seguido ou audiolivro salvo: só capa, nome e link. */
export type SpotifyLibraryItem = {
  id: string;
  name: string;
  /** Editora do programa ou autores do audiolivro. */
  subtitle: string | null;
  url: string;
  imageUrl: string | null;
};

export type SpotifyListeningLibrary = {
  inProgress: SpotifyEpisodeProgress[];
  /** Episódio mais novo ainda não começado de cada programa seguido. */
  queue: SpotifyEpisode[];
  shows: SpotifyLibraryItem[];
  audiobooks: SpotifyLibraryItem[];
};
