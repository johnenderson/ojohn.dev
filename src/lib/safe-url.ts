// Módulo puro, sem imports do Next nem do alias `@/`.

/**
 * Devolve a URL só se for `https:` válida; senão `null`. Links vindos de APIs
 * externas (GitHub, Spotify) passam por aqui antes de virar `href`, para que
 * um `javascript:` ou `data:` nunca chegue à página.
 */
export const safeHttpsUrl = (value: unknown): string | null => {
  if (typeof value !== 'string') return null;
  try {
    return new URL(value).protocol === 'https:' ? value : null;
  } catch {
    return null;
  }
};
