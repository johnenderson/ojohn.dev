'use client';

import useSWR from 'swr';

import type { MusicStats } from '@/types/Music';
import type { SpotifyNowListening } from '@/types/Spotify';

/**
 * Dados "ao vivo" de música da /now. A página usa ISR (1h), então o que vem do
 * servidor é só o estado inicial: o cliente revalida na montagem, ao voltar o
 * foco e a cada minuto (mesmo ritmo do selo da navbar). Componentes que usam o
 * mesmo hook compartilham a chave do SWR e, portanto, a mesma requisição.
 */
const LIVE_OPTIONS = {
  revalidateOnMount: true,
  revalidateOnFocus: true,
  refreshInterval: 60_000,
} as const;

const fetchJson = async <T>(url: string): Promise<T> => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to fetch ${url}`);
  return response.json() as Promise<T>;
};

type NowListeningResponse = { nowListening: SpotifyNowListening | null };

/**
 * Música, podcast ou audiolivro tocando agora (Spotify). Com `enabled`
 * falso não consulta nada (chave `null` no SWR) e devolve `null`.
 */
export const useNowListening = (
  initial: SpotifyNowListening | null,
  enabled = true,
): SpotifyNowListening | null => {
  const { data } = useSWR<NowListeningResponse>(
    enabled ? '/api/spotify/now-listening' : null,
    fetchJson,
    { ...LIVE_OPTIONS, fallbackData: { nowListening: initial } },
  );

  return enabled ? data?.nowListening ?? null : null;
};

/** Faixas recentes da fonte de música ativa (Spotify ou Last.fm). */
export const useRecentStats = (initial: MusicStats): MusicStats => {
  const { data } = useSWR<MusicStats>('/api/music/recent', fetchJson, {
    ...LIVE_OPTIONS,
    fallbackData: initial,
  });

  return data ?? initial;
};
