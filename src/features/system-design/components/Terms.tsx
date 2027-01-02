import type { ReactNode } from 'react';

/*
 * Glossário curto de uma ficha: envolve uma lista `- **Termo** explicação` e a
 * mostra como grade de cartões (estilos em globals.css).
 */
export const Terms = ({ children }: { children: ReactNode }) => (
  <div className="sd-terms my-6">{children}</div>
);
