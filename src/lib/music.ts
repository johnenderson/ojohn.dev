import {
  getLastfmNowPlaying,
  getLastfmRecentStats,
  getLastfmTopArtists,
} from '@/lib/lastfm';
import { getMusicProvider } from '@/lib/music-provider';
import {
  getSpotifyNowPlaying,
  getSpotifyRecentStats,
  getSpotifyTopArtists,
} from '@/lib/spotify/user';
import type { LastfmArtist, LastfmStats, LastfmTrack } from '@/types/Lastfm';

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

export const getNowPlaying = (): Promise<LastfmTrack | null> =>
  getMusicProvider() === 'lastfm'
    ? getLastfmNowPlaying()
    : getSpotifyNowPlaying();

export const getRecentStats = (): Promise<LastfmStats> =>
  getMusicProvider() === 'lastfm'
    ? getLastfmRecentStats()
    : getSpotifyRecentStats();

export const getTopArtists = (): Promise<LastfmArtist[]> =>
  getMusicProvider() === 'lastfm'
    ? getLastfmTopArtists({ period: '1month' })
    : getSpotifyTopArtists();
