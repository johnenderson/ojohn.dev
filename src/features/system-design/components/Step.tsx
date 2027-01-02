import type { ReactNode } from 'react';

/**
 * Um passo de um roteiro: número e duração numa coluna, o conteúdo na outra
 * (estilos em globals.css). `hot` destaca o passo que mais pesa.
 */
export const Step = ({
  n,
  minutes,
  hot,
  children,
}: {
  n: string;
  minutes: string;
  hot?: boolean;
  children: ReactNode;
}) => (
  <div className={`sd-step ${hot ? 'sd-step-hot' : ''}`}>
    <p className="sd-step-mark">
      <span className="sd-step-number">{n}</span>
      <span>{minutes} min</span>
    </p>
    <div className="min-w-0">{children}</div>
  </div>
);
