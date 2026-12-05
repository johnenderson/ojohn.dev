/** Formato comum da música do site, seja qual for a fonte (Spotify ou Last.fm). */
export type MusicTrack = {
  name: string;
  artist: string;
  album: string | null;
  url: string;
  imageUrl: string | null;
  imageSource: 'spotify' | null;
  spotifyUrl: string | null;
  nowPlaying: boolean;
  playedAt: string | null;
  playcount?: number;
};

export type MusicStats = {
  nowPlaying: MusicTrack | null;
  lastPlayed: MusicTrack | null;
  tracks: MusicTrack[];
};

export type MusicArtist = {
  name: string;
  url: string;
  imageUrl: string | null;
  imageSource: 'spotify' | null;
  spotifyUrl: string | null;
  /** `null` quando a fonte não expõe contagem (Spotify). */
  playcount: number | null;
};
