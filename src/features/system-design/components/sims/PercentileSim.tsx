'use client';

import { useMemo, useState } from 'react';

import { Chart, px, round, ticks } from './chart';
import { Note, Readout, Row, Sim, Slider, fmt } from './kit';

const MEDIAN = 80;
const BINS = 40;

// Gerador com semente: mesmos números no servidor e no navegador.
const normals = () => {
  let seed = 42;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from(
    { length: 10000 },
    () => Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random()),
  ).sort((a, b) => a - b);
};
const SAMPLES = normals();

export const PercentileSim = () => {
  const [tail, setTail] = useState(0.55);
  const times = useMemo(
    () => SAMPLES.map((z) => MEDIAN * Math.exp(tail * z)),
    [tail],
  );
  const at = (p: number) => times[Math.floor(p * (times.length - 1))];
  const mean = times.reduce((a, b) => a + b, 0) / times.length;
  const p50 = at(0.5);
  const p99 = at(0.99);

  const axis = ticks(at(0.995), 6);
  const top = axis.at(-1)!;
  const counts = Array<number>(BINS).fill(0);
  let over = 0;
  for (const time of times) {
    const bin = Math.floor((time / top) * BINS);
    if (bin >= BINS) over += 1;
    else counts[bin] += 1;
  }
  const highest = Math.max(...counts);

  return (
    <Sim
      title="10.000 tempos de resposta"
      intro="Alongue a cauda lenta e compare a média com os percentis."
    >
      <Row>
        <Slider
          label="Comprimento da cauda lenta"
          output={tail < 0.4 ? 'Curta' : tail < 0.8 ? 'Média' : 'Longa'}
          value={tail}
          min={0.2}
          max={1.1}
          step={0.05}
          onChange={setTail}
        />
      </Row>
      <Chart label="Histograma dos tempos de resposta" height={260}>
        {(width) => {
          const span = width - 48;
          const x = (ms: number) => px(20 + (span * ms) / top);
          const step = width < 520 ? 2 : 1;
          return (
            <>
              {counts.map((count, i) => {
                const height = px((170 * count) / highest);
                return (
                  <rect
                    key={i}
                    x={px(20 + (i * span) / BINS + 1)}
                    y={px(230 - height)}
                    width={px(span / BINS - 2)}
                    height={height}
                    fill="var(--sd-b)"
                  >
                    <title>{`${fmt(count)} requisições`}</title>
                  </rect>
                );
              })}
              {[
                ['p50', p50],
                ['média', mean],
                ['p95', at(0.95)],
                ['p99', p99],
              ].map(([name, ms], i) => {
                const at = x(Number(ms));
                const flip = at > width - 90;
                return (
                  <g key={name}>
                    <path
                      d={`M${at} ${14 + i * 15}V230`}
                      stroke="var(--sd-o)"
                      strokeDasharray="4 3"
                    />
                    <text
                      x={px(at + (flip ? -4 : 4))}
                      y={20 + i * 15}
                      textAnchor={flip ? 'end' : 'start'}
                    >
                      {name} {round(Number(ms), 0)} ms
                    </text>
                  </g>
                );
              })}
              {axis
                .filter((_, i) => i % step === 0)
                .map((ms) => (
                  <text key={ms} x={x(ms)} y={250} textAnchor="middle">
                    {ms} ms
                  </text>
                ))}
            </>
          );
        }}
      </Chart>
      <Readout
        items={[
          ['p50, mediana', `${round(p50, 0)} ms`],
          ['Média', `${round(mean, 0)} ms`],
          ['p95', `${round(at(0.95), 0)} ms`],
          ['p99', `${round(p99, 0)} ms`],
        ]}
      />
      <Note>
        A média ({round(mean, 0)} ms) fica acima da mediana ({round(p50, 0)} ms)
        porque as requisições lentas a puxam para cima. O p99 é{' '}
        {round(p99 / p50)}× a mediana: uma requisição em cada cem espera tudo
        isso.
        {over ? ` ${fmt(over)} são mais lentas do que o gráfico mostra.` : ''}
      </Note>
    </Sim>
  );
};

export const TailSim = () => {
  const [calls, setCalls] = useState(50);
  const slow = (n: number) => 1 - 0.99 ** n;
  const y = (p: number) => px(220 - 190 * p);

  return (
    <Sim
      title="Por que a cauda pesa mais do que parece"
      intro="Aumente as chamadas por página e veja a chance de alguma ser lenta."
    >
      <Row>
        <Slider
          label="Chamadas de backend por página"
          output={String(calls)}
          value={calls}
          min={1}
          max={200}
          step={1}
          onChange={setCalls}
        />
      </Row>
      <Chart
        label="Chance de uma página esperar uma chamada lenta"
        height={260}
      >
        {(width) => {
          const end = width - 20;
          const x = (n: number) => px(44 + ((end - 44) * (n - 1)) / 199);
          const path = Array.from(
            { length: 200 },
            (_, i) => `${i ? 'L' : 'M'}${x(i + 1)} ${y(slow(i + 1))}`,
          ).join('');
          return (
            <>
              {[0, 0.25, 0.5, 0.75, 1].map((p) => (
                <g key={p}>
                  <path
                    d={`M44 ${y(p)}H${end}`}
                    stroke="var(--site-border-muted)"
                  />
                  <text x={38} y={y(p) + 4} textAnchor="end">
                    {p * 100}%
                  </text>
                </g>
              ))}
              {[1, 50, 100, 150, 200].map((n) => (
                <text key={n} x={x(n)} y={240} textAnchor="middle">
                  {n}
                </text>
              ))}
              <text x={end} y={256} textAnchor="end">
                chamadas por página
              </text>
              <path d={path} fill="none" stroke="var(--sd-b)" strokeWidth={2} />
              <circle
                cx={x(calls)}
                cy={y(slow(calls))}
                r={6}
                fill="var(--sd-o)"
              />
            </>
          );
        }}
      </Chart>
      <Note>
        Se cada chamada passa do próprio p99 uma vez em cem, uma página que
        espera {calls} {calls === 1 ? 'chamada' : 'chamadas'} é lenta em{' '}
        {round(slow(calls) * 100, 0)}% das vezes. Saídas: menos chamadas no
        caminho crítico, cache, timeouts e requisições com hedge, que mandam uma
        segunda cópia quando a primeira passa do p95.
      </Note>
    </Sim>
  );
};
