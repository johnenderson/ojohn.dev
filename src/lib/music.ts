import {
  getLastfmNowPlaying,
  getLastfmRecentStats,
  getLastfmTopArtists,
} from '@/lib/lastfm';
import { getMusicProvider, type MusicProvider } from '@/lib/music-provider';
import {
  getSpotifyNowPlaying,
  getSpotifyRecentStats,
  getSpotifyTopArtists,
} from '@/lib/spotify';
import type { MusicArtist, MusicStats, MusicTrack } from '@/types/Music';

/**
 * Fachada da fonte de música do site. O Last.fm passou a exigir assinatura
 * Pro para usar chaves de API; por isso o Spotify é o padrão. A integração com
 * o Last.fm continua em `lib/lastfm.ts` e volta com `MUSIC_PROVIDER=lastfm`.
 */
export {
  getMusicProfileUrl,
  getMusicProvider,
  getMusicProviderLabel,
  type MusicProvider,
} from '@/lib/music-provider';

type MusicSource = {
  getNowPlaying: () => Promise<MusicTrack | null>;
  getRecentStats: () => Promise<MusicStats>;
  getTopArtists: () => Promise<MusicArtist[]>;
};

const SOURCES: Record<MusicProvider, MusicSource> = {
  spotify: {
    getNowPlaying: getSpotifyNowPlaying,
    getRecentStats: getSpotifyRecentStats,
    getTopArtists: getSpotifyTopArtists,
  },
  lastfm: {
    getNowPlaying: getLastfmNowPlaying,
    getRecentStats: getLastfmRecentStats,
    getTopArtists: () => getLastfmTopArtists({ period: '1month' }),
  },
};

const getSource = () => SOURCES[getMusicProvider()];

export const getNowPlaying = () => getSource().getNowPlaying();
export const getRecentStats = () => getSource().getRecentStats();
export const getTopArtists = () => getSource().getTopArtists();
