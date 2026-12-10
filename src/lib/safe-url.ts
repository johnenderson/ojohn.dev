// Módulo puro, sem imports do Next nem do alias `@/`: assim o spec do Cypress
// o importa direto.

/**
 * Devolve a URL só se for `https:` válida; senão `null`. Links e imagens
 * vindos de APIs externas (GitHub, Spotify, Last.fm) passam por aqui antes de
 * virar `href` ou `src`, para que um `javascript:` ou `data:` nunca chegue à
 * página.
 */
export const safeHttpsUrl = (value: unknown): string | null => {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    // `href` é a forma normalizada, a que foi validada. A string crua
    // `https:foo` passaria e viraria um link relativo na página.
    return url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
};
