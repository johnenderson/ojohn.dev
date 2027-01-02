'use client';

import { useState } from 'react';

import { Chart, px } from './chart';
import { Check, Note, Readout, Row, Sim, Slider, fmt } from './kit';

const SECONDS = 90;

const ceiling = (value: number) => {
  const power = 10 ** Math.floor(Math.log10(value));
  return ([1, 2, 2.5, 5, 10].find((m) => value <= m * power) ?? 10) * power;
};

export const QueueSim = () => {
  const [rate, setRate] = useState(400);
  const [consumers, setConsumers] = useState(6);
  const [spike, setSpike] = useState(true);

  const capacity = consumers * 100;
  const arrivals: number[] = [];
  const backlog: number[] = [];
  for (let t = 0, waiting = 0; t <= SECONDS; t += 1) {
    const arriving = rate * (spike && t >= 20 && t < 35 ? 3 : 1);
    waiting = Math.max(0, waiting + arriving - capacity);
    arrivals.push(arriving);
    backlog.push(waiting);
  }
  const peak = Math.max(...backlog);
  const wait = (peak / capacity).toLocaleString('pt-BR', {
    maximumFractionDigits: 1,
  });
  const drained = backlog.indexOf(0, backlog.indexOf(peak));

  const rateTop = ceiling(Math.max(capacity, ...arrivals) * 1.1);
  const backlogTop = ceiling(Math.max(1000, peak) * 1.05);
  const yRate = (value: number) => 128 - (100 * value) / rateTop;
  const yBacklog = (value: number) => 292 - (110 * value) / backlogTop;
  let cleared = 'sem fila';
  let note =
    'A capacidade cobre até o pico, então nada espera. Você também paga consumidores ociosos na maior parte do tempo; o meio-termo usual é escalar pela profundidade da fila.';
  if (!spike && peak === 0) {
    note =
      rate === capacity
        ? 'A capacidade é exatamente a das chegadas: nada espera, mas não sobra folga nenhuma para um pico.'
        : 'A capacidade passa das chegadas, então nada espera. Ligue o pico para ver o que acontece com a folga.';
  }

  if (rate > capacity) {
    cleared = 'nunca';
    note =
      'As chegadas passam da capacidade mesmo sem o pico, então a fila cresce para sempre. Adicione consumidores, deixe cada um mais rápido ou descarte carga.';
  } else if (rate === capacity && peak > 0) {
    cleared = 'nunca';
    note =
      'Sem folga entre chegadas e capacidade, o que o pico acumulou nunca escoa. Adicione consumidores.';
  } else if (peak > 0) {
    cleared = drained >= 0 ? `aos ${drained} s` : 'depois de 90 s';
    note = `A fila absorve o pico em vez de descartar requisições. O que chega no auge espera cerca de ${wait} s, e depois a fila escoa a ${fmt(
      capacity - rate,
    )} mensagens por segundo, a capacidade que sobra.`;
  }

  return (
    <Sim
      title="Um pico de tráfego atinge a fila"
      intro="Mude a chegada, os consumidores e o pico, e veja quanto a fila leva para escoar."
    >
      <Row>
        <Slider
          label="Chegada normal"
          output={`${fmt(rate)}/s`}
          value={rate}
          min={100}
          max={1500}
          step={50}
          onChange={setRate}
        />
        <Slider
          label="Consumidores (100 msg/s cada)"
          output={`${consumers} · ${fmt(capacity)}/s`}
          value={consumers}
          min={1}
          max={15}
          step={1}
          onChange={setConsumers}
        />
        <Check checked={spike} onChange={setSpike}>
          Pico de 3× dos 20 s aos 35 s
        </Check>
      </Row>
      <p className="m-0 text-xs text-site-body-muted">
        Azul: chegadas. Verde tracejado: capacidade. Vermelho: fila.
      </p>
      <Chart
        label="Chegadas, capacidade e fila ao longo de 90 segundos"
        height={320}
      >
        {(width) => {
          const end = width - 16;
          const x = (t: number) => px(52 + ((end - 52) * t) / SECONDS);
          const line = (values: number[], y: (value: number) => number) =>
            values
              .map((value, t) => `${t ? 'L' : 'M'}${x(t)} ${px(y(value))}`)
              .join(' ');
          const step = width < 520 ? 30 : 15;
          return (
            <>
              <text x={52} y={16}>
                Mensagens por segundo
              </text>
              <text x={52} y={170}>
                Mensagens esperando
              </text>
              {[0, 0.5, 1].map((f) => (
                <g key={f}>
                  <text x={46} y={yRate(rateTop * f) + 4} textAnchor="end">
                    {fmt(rateTop * f)}
                  </text>
                  <text
                    x={46}
                    y={yBacklog(backlogTop * f) + 4}
                    textAnchor="end"
                  >
                    {fmt(backlogTop * f)}
                  </text>
                </g>
              ))}
              <path
                d={line(arrivals, yRate)}
                fill="none"
                stroke="var(--sd-b)"
                strokeWidth={2}
              />
              <line
                x1={52}
                x2={end}
                y1={yRate(capacity)}
                y2={yRate(capacity)}
                stroke="var(--sd-g)"
                strokeWidth={2}
                strokeDasharray="6 4"
              />
              <path
                d={`${line(backlog, yBacklog)} L${end} 292 L52 292 Z`}
                fill="var(--sd-r)"
                fillOpacity={0.2}
                stroke="var(--sd-r)"
                strokeWidth={2}
              />
              {Array.from(
                { length: SECONDS / step + 1 },
                (_, i) => i * step,
              ).map((t) => (
                <text key={t} x={x(t)} y={312} textAnchor="middle">
                  {t} s
                </text>
              ))}
            </>
          );
        }}
      </Chart>
      <Readout
        items={[
          ['Maior fila', fmt(peak)],
          ['Maior espera', `${wait} s`],
          ['Fila zerada', cleared],
        ]}
      />
      <Note>{note}</Note>
    </Sim>
  );
};
