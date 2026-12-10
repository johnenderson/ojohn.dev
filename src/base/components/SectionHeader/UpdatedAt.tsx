'use client';

import { useSyncExternalStore } from 'react';

import { formatRelativeTime } from '@/lib/formatRelativeTime';
import { SITE_TIME_ZONE } from '@/lib/site';

const MINUTE_MS = 60_000;

/** Re-renderiza a cada minuto, para o "há X" não parar no tempo. */
const subscribeToMinutes = (onChange: () => void) => {
  const id = setInterval(onChange, MINUTE_MS);
  return () => clearInterval(id);
};

const getMinute = () => Math.floor(Date.now() / MINUTE_MS);

// No servidor (e na hidratação) não há "agora" confiável: a página pode ter
// saído do cache horas depois de gerada.
const getServerMinute = () => null;

/** "10/12, 14:05" no fuso do site. */
const formatAbsolute = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: SITE_TIME_ZONE,
  });

/**
 * "Atualizado há 23 minutos", calculado no navegador. O HTML (servidor e
 * hidratação) traz a hora absoluta; o relativo entra depois, no cliente.
 * Calcular o relativo no render do servidor congelaria o texto no instante
 * da geração da página (ISR), e ele diria "este minuto" para sempre.
 */
export const UpdatedAt = ({ iso }: { iso: string }) => {
  const minute = useSyncExternalStore(
    subscribeToMinutes,
    getMinute,
    getServerMinute,
  );
  const absolute = formatAbsolute(iso);

  return (
    <time dateTime={iso} title={absolute}>
      Atualizado {minute === null ? `em ${absolute}` : formatRelativeTime(iso)}
    </time>
  );
};
