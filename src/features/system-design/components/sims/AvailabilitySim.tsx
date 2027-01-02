'use client';

import { useState } from 'react';

import { Chart, seconds } from './chart';
import { Note, Readout, Row, Segmented, Sim, Slider } from './kit';

const YEAR = 365 * 86400;

const percent = (share: number) => {
  const gap = (1 - share) * 100;
  if (gap < 1e-5) return 'mais de 99,99999%';
  const digits = Math.min(6, Math.max(1, Math.ceil(-Math.log10(gap)) + 1));
  return `${(share * 100).toLocaleString('pt-BR', {
    maximumFractionDigits: digits,
  })}%`;
};

const NINES = [
  ['99%', 'dois noves', 0.99],
  ['99,9%', 'três noves', 0.999],
  ['99,95%', '', 0.9995],
  ['99,99%', 'quatro noves', 0.9999],
  ['99,999%', 'cinco noves', 0.99999],
] as const;

export const NinesChart = () => {
  // Escala logarítmica de 1 minuto a 1 semana.
  const x = (s: number) =>
    200 + (500 * Math.log10(Math.max(1, s / 60))) / Math.log10(10080);

  return (
    <Sim title="Tempo fora do ar permitido por ano">
      <Chart label="Tempo fora do ar por ano em cada nível" height={240}>
        {(
          [
            [60, '1 min'],
            [600, '10 min'],
            [3600, '1 h'],
            [86400, '1 dia'],
            [604800, '1 semana'],
          ] as const
        ).map(([s, text]) => (
          <g key={text}>
            <path d={`M${x(s)} 8V205`} stroke="var(--site-border-muted)" />
            <text x={x(s)} y={225} textAnchor="middle">
              {text}
            </text>
          </g>
        ))}
        {NINES.map(([level, name, share], i) => {
          const down = (1 - share) * YEAR;
          return (
            <g key={level}>
              <text x={188} y={i * 40 + 30} textAnchor="end">
                {level} {name ? `(${name})` : ''}
              </text>
              <rect
                x={200}
                y={i * 40 + 16}
                width={x(down) - 200}
                height={20}
                rx={4}
                fill="var(--sd-b)"
              >
                <title>{`${seconds(down / 12)} por mês`}</title>
              </rect>
              <text x={x(down) + 6} y={i * 40 + 30}>
                {seconds(down)}
              </text>
            </g>
          );
        })}
      </Chart>
      <Note>
        Escala logarítmica: cada nove é dez vezes menos tempo fora do ar. Cinco
        noves deixam cerca de cinco minutos por ano, menos que um deploy lento.
      </Note>
    </Sim>
  );
};

const NAMES = [
  'DNS',
  'Load balancer',
  'Aplicação',
  'Cache',
  'Banco',
  'Pagamentos',
];

export const ChainSim = () => {
  const [each, setEach] = useState(0.999);
  const [count, setCount] = useState(4);
  const [copies, setCopies] = useState(1);

  const chain = (k: number) => (1 - (1 - each) ** k) ** count;
  const stage = 1 - (1 - each) ** copies;
  const system = chain(copies);
  const down = seconds((1 - system) * YEAR);

  return (
    <Sim title="Simulador: correntes e cópias">
      <Row>
        <span>Disponibilidade de cada componente</span>
        <Segmented
          label="Disponibilidade de cada componente"
          value={each}
          options={[
            [0.99, '99%'],
            [0.995, '99,5%'],
            [0.999, '99,9%'],
            [0.9995, '99,95%'],
            [0.9999, '99,99%'],
          ]}
          onChange={setEach}
        />
      </Row>
      <Row>
        <Slider
          label="Componentes no caminho"
          output={String(count)}
          value={count}
          min={1}
          max={6}
          step={1}
          onChange={setCount}
        />
        <span>Cópias de cada um</span>
        <Segmented
          label="Cópias de cada componente"
          value={copies}
          options={[
            [1, '1'],
            [2, '2'],
            [3, '3'],
          ]}
          onChange={setCopies}
        />
      </Row>
      <div className="flex flex-wrap items-stretch gap-2 font-mono text-xs">
        {NAMES.slice(0, count).map((name, i) => (
          <div key={name} className="flex flex-1 basis-24 items-center gap-2">
            {i ? <span aria-hidden="true">→</span> : null}
            <div className="flex flex-1 flex-col gap-1 text-center">
              <strong className="text-site-foreground">{name}</strong>
              {Array.from({ length: copies }, (_, k) => (
                <span
                  key={k}
                  className="rounded border border-site-border-muted py-1"
                >
                  no ar
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <Readout
        items={[
          ['Cada etapa', percent(stage)],
          ['Sistema inteiro', percent(system)],
          ['Fora do ar por ano', down],
        ]}
      />
      <Note>
        {copies === 1
          ? `Uma corrente de ${count} ${
              count === 1 ? 'componente' : 'componentes'
            } entrega só ${percent(
              system,
            )}, ${down} fora do ar por ano. Com uma segunda cópia de cada um, sobe para ${percent(
              chain(2),
            )}.`
          : `Com ${copies} cópias de cada componente, a corrente chega a ${percent(
              system,
            )}. A partir daqui, o risco são as falhas que derrubam todas as cópias juntas: um deploy ruim, um banco compartilhado, uma região inteira.`}
      </Note>
      <p className="m-0 text-xs text-site-body-muted">
        Componentes em série se multiplicam, porque todos precisam estar no ar.
        Cópias em paralelo só falham se todas falharem ao mesmo tempo. A conta
        supõe falhas independentes; energia compartilhada, deploys ruins e bugs
        costumam derrubar as cópias juntas, então o ganho real é menor.
      </p>
    </Sim>
  );
};
