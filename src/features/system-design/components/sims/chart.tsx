'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

/* Peças dos gráficos: desenho na largura disponível, formatos e escalas. */

// Largura do conteúdo de um painel no desktop, usada até a medição no navegador.
const DESKTOP = 670;

export const useWidth = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(DESKTOP);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.contentRect.width);
      if (next) setWidth(next);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
};

// Uma casa decimal: servidor e navegador divergem no fim dos números.
export const px = (value: number) => Math.round(value * 10) / 10;

/** SVG em escala 1:1: quem desenha recebe a largura e se ajusta a ela. */
export const Chart = ({
  label,
  height,
  children,
}: {
  label: string;
  height: number;
  children: (width: number) => ReactNode;
}) => {
  const [ref, width] = useWidth();
  return (
    <div ref={ref}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={label}
        className="block w-full fill-site-body-muted text-xs"
      >
        {children(width)}
      </svg>
    </div>
  );
};

export type Bar = {
  name: string;
  from?: number; // 0 a 1 do eixo
  to: number;
  value: string;
  color?: string;
  title?: string;
};

/** Barras horizontais; em tela estreita, o nome vai acima da barra. */
export const Bars = ({
  label,
  rows,
  axis,
  mark,
}: {
  label: string;
  rows: Bar[];
  axis: [number, string][];
  /** Linha vertical tracejada com nome, na posição de 0 a 1. */
  mark?: [number, string];
}) => {
  const [ref, width] = useWidth();
  const narrow = width < 520;
  const left = narrow ? 1 : 190;
  const right = 60;
  const rowHeight = narrow ? 44 : 34;
  const bottom = rows.length * rowHeight + 4;
  const x = (share: number) => px(left + (width - left - right) * share);

  // Marcas do eixo que ficariam coladas na anterior saem.
  const marks = axis.reduce<[number, string][]>((kept, mark) => {
    const previous = kept.at(-1);
    if (!previous || x(mark[0]) - x(previous[0]) >= 56) kept.push(mark);
    return kept;
  }, []);

  return (
    <div ref={ref}>
      <svg
        viewBox={`0 ${mark ? -18 : 0} ${width} ${bottom + (mark ? 38 : 20)}`}
        role="img"
        aria-label={label}
        className="block w-full fill-site-body-muted text-xs"
      >
        {marks.map(([share, text]) => (
          <g key={text}>
            <path
              d={`M${x(share)} 4V${bottom}`}
              stroke="var(--site-border-muted)"
            />
            <text
              x={x(share)}
              y={bottom + 16}
              textAnchor={x(share) < 24 ? 'start' : 'middle'}
            >
              {text}
            </text>
          </g>
        ))}
        {mark ? (
          <g>
            <path
              d={`M${x(mark[0])} -4V${bottom}`}
              stroke="var(--site-foreground)"
              strokeDasharray="4 3"
            />
            <text
              x={x(mark[0])}
              y={-7}
              textAnchor={mark[0] > 0.7 ? 'end' : 'middle'}
            >
              {mark[1]}
            </text>
          </g>
        ) : null}
        {rows.map(({ name, from = 0, to, value, color, title }, i) => {
          const y = i * rowHeight + (narrow ? 20 : 8);
          return (
            <g key={name}>
              <text
                x={narrow ? 0 : left - 10}
                y={narrow ? y - 6 : y + 14}
                textAnchor={narrow ? 'start' : 'end'}
              >
                {name}
              </text>
              {to > from ? (
                <rect
                  x={x(from)}
                  y={y}
                  width={Math.max(2, px(x(to) - x(from)))}
                  height={18}
                  rx={4}
                  fill={color ?? 'var(--sd-b)'}
                >
                  {title ? <title>{title}</title> : null}
                </rect>
              ) : null}
              <text x={x(to) + 6} y={y + 14}>
                {value}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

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
