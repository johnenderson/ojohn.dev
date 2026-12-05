import { unstable_cache } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';

import { parseCredlyBadges, type CredlyBadge } from './parse';

export type { CredlyBadge } from './parse';

const CREDLY_USERNAME = 'john-enderson-da-silva';
const CREDLY_BADGES_URL = `https://www.credly.com/users/${CREDLY_USERNAME}/badges.json`;

// Badges mudam raramente; uma busca por dia basta. O /me continua estático
// (ISR) e regenera no mesmo ritmo.
const REVALIDATE_SECONDS = 60 * 60 * 24;
// Uma resposta lenta não pode travar o build nem a regeneração da página.
const TIMEOUT_MS = 5000;

/** Busca e normaliza os badges; lança em qualquer falha. */
const fetchCredlyBadges = async (): Promise<CredlyBadge[]> => {
  // `no-store` de propósito: o cache é o unstable_cache em volta. Sem entrada
  // no cache de fetch do Next, nunca há entrada vencida, e o Next só descarta
  // o `signal` ao revalidar uma entrada vencida (patch-fetch.js). Assim o
  // timeout vale em toda regeneração e no build.
  const response = await fetch(CREDLY_BADGES_URL, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`badges request failed: ${response.status}`);
  }

  const json: unknown = await response.json();
  const badges = parseCredlyBadges(json);

  if (!badges) {
    throw new Error('unexpected badges.json shape');
  }

  // Se o Credly renomear um campo, os badges somem um a um sem erro; o aviso
  // deixa isso visível nos logs.
  const received = (json as { data: unknown[] }).data.length;
  if (badges.length < received) {
    console.warn(
      '[credly]',
      `${received - badges.length} of ${received} badges dropped`,
    );
  }

  return badges;
};

/**
 * Registra a falha e relança: o unstable_cache não guarda resultados que
 * lançam, então a próxima geração tenta de novo. O aviso fica aqui porque,
 * com uma entrada vencida, o unstable_cache engole o erro e devolve a lista
 * antiga; o `catch` de `getCredlyBadges` nem chega a rodar.
 */
const loadCredlyBadges = async (): Promise<CredlyBadge[]> => {
  try {
    return await fetchCredlyBadges();
  } catch (error) {
    console.warn('[credly]', 'badges request error:', error);
    throw error;
  }
};

const cachedCredlyBadges = unstable_cache(
  loadCredlyBadges,
  ['credly-badges', 'v1'],
  { revalidate: REVALIDATE_SECONDS },
);

/**
 * Badges públicos do perfil no Credly, do mais recente para o mais antigo.
 * O endpoint não é documentado. Numa falha (HTTP, timeout, JSON ou formato
 * inesperado), a última lista em cache continua valendo; sem nada em cache,
 * devolve `null` e a página mostra a seção sem a lista.
 */
export const getCredlyBadges = async (): Promise<CredlyBadge[] | null> => {
  try {
    return await cachedCredlyBadges();
  } catch (error) {
    // Erros internos do Next (ex.: marcação de rota dinâmica) precisam subir.
    // A falha do Credly já foi registrada em loadCredlyBadges.
    unstable_rethrow(error);
    return null;
  }
};
