import type { ReactNode } from 'react';

/**
 * Quadro de cálculo: cada item da lista é uma linha, com o rótulo em negrito e
 * o resultado em itálico (estilos em globals.css).
 */
export const Calc = ({ children }: { children: ReactNode }) => (
  <div className="sd-calc my-6">{children}</div>
);
