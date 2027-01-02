import type { ReactNode } from 'react';

/**
 * Números de consulta em quadros: cada item da lista é um quadro, com o rótulo
 * em negrito e o valor em seguida (estilos em globals.css).
 */
export const Figures = ({ children }: { children: ReactNode }) => (
  <div className="sd-figures my-6">{children}</div>
);
