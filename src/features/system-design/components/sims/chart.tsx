import type { ReactNode } from 'react';

/* Peças dos gráficos: área rolável no celular, formatos e escalas. */

export const Chart = ({
  label,
  width = 800,
  height,
  children,
}: {
  label: string;
  width?: number;
  height: number;
  children: ReactNode;
}) => (
  <div
    role="region"
    aria-label={label}
    tabIndex={0}
    className="overflow-x-auto"
  >
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      className="w-full min-w-[40rem] fill-site-body-muted text-[13px]"
    >
      {children}
    </svg>
  </div>
);

export const round = (value: number, digits = 1) =>
  value.toLocaleString('pt-BR', { maximumFractionDigits: digits });

export const compact = (value: number) =>
  value.toLocaleString('pt-BR', {
    notation: 'compact',
    maximumSignificantDigits: 3,
  });

export const bytes = (value: number) => {
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB'];
  let unit = 0;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000;
    unit += 1;
  }
  return `${round(value)} ${units[unit]}`;
};

export const seconds = (value: number) => {
  if (value < 1) return `${round(value * 1000)} ms`;
  if (value < 90) return `${round(value)} s`;
  if (value < 5400) return `${round(value / 60)} min`;
  if (value < 172800) return `${round(value / 3600)} h`;
  return `${round(value / 86400)} dias`;
};

/** Maior passo "redondo" que divide o intervalo em cerca de `count` partes. */
export const ticks = (max: number, count: number) => {
  const raw = max / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].find((m) => raw <= m * power) ?? 10) * power;
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);
};
