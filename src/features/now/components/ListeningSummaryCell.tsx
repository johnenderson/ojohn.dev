'use client';

import { NowSummaryCell, type NowSummaryItem } from './NowSummary';
import {
  useNowListening,
  useRecentStats,
} from '@/features/now/hooks/useLiveListening';
import type { MusicStats } from '@/types/Music';
import type { SpotifyNowListening } from '@/types/Spotify';

/**
 * Podcast ou audiolivro tocando ganha o destaque (música já aparece pela
 * lista de faixas); senão, a faixa tocando ou a última ouvida.
 */
const getListeningSummaryItem = (
  nowListening: SpotifyNowListening | null,
  stats: MusicStats,
): NowSummaryItem | null => {
  if (nowListening && nowListening.type !== 'track') {
    return {
      label: 'Ouvindo agora',
      value: nowListening.name,
      detail: nowListening.subtitle,
      href: '#nos-fones',
    };
  }

  const track = stats.nowPlaying ?? stats.lastPlayed;

  if (!track) return null;

  return {
    label: track.nowPlaying ? 'Ouvindo agora' : 'Última faixa',
    value: track.name,
    detail: track.artist,
    href: '#musica',
  };
};

/**
 * Célula de música do resumo da /now, ao vivo no cliente: usa as mesmas
 * consultas do card "Ouvindo agora" e da lista de faixas (sem requisições a
 * mais), para o resumo não afirmar algo que parou há até 1h (ISR).
 *
 * Podcast/audiolivro só entram com `hasListeningSection`: sem a seção "Nos
 * fones" na página, o link `#nos-fones` não teria destino (e a consulta do
 * card, que não está montado, seria uma requisição extra).
 */
export const ListeningSummaryCell = ({
  initialStats,
  initialListening,
  hasListeningSection,
}: {
  initialStats: MusicStats;
  initialListening: SpotifyNowListening | null;
  hasListeningSection: boolean;
}) => {
  const nowListening = useNowListening(initialListening, hasListeningSection);
  const stats = useRecentStats(initialStats);
  const item = getListeningSummaryItem(nowListening, stats);

  return item ? <NowSummaryCell item={item} /> : null;
};
