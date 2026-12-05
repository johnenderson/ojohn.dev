/** O que está tocando agora no Spotify: uma música ou um episódio. */
export type SpotifyNowListening = {
  type: 'track' | 'episode';
  name: string;
  /** Artistas (música) ou programa / audiolivro (episódio). */
  subtitle: string;
  url: string;
  imageUrl: string | null;
  /** Posição no momento da consulta; só usada nos episódios. */
  progressMs: number | null;
  durationMs: number | null;
};

/** Episódio começado e ainda não terminado (`resume_point`). */
export type SpotifyEpisodeProgress = {
  id: string;
  name: string;
  showName: string;
  url: string;
  /** Capa do programa (os episódios costumam repetir a mesma arte). */
  imageUrl: string | null;
  resumePositionMs: number;
  durationMs: number;
  releaseDate: string | null;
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
  shows: SpotifyLibraryItem[];
  audiobooks: SpotifyLibraryItem[];
};
