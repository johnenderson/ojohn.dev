'use client';

import { useState } from 'react';

import { Chart, px, round } from './chart';
import { Note, Readout, Row, Sim, Slider, fmt } from './kit';

const SERVICE = 10;
const TOP = 250;

export const UtilizationSim = () => {
  const [percent, setPercent] = useState(70);
  const rho = percent / 100;
  const time = (r: number) => SERVICE / (1 - r);
  const y = (ms: number) => px(220 - (200 * Math.min(ms, TOP)) / TOP);

  return (
    <Sim
      title="O taco de hóquei"
      intro="Arraste a utilização e veja o tempo de resposta."
    >
      <Row>
        <Slider
          label="Utilização"
          output={`${percent}%`}
          value={percent}
          min={5}
          max={98}
          step={1}
          onChange={setPercent}
        />
      </Row>
      <Chart label="Tempo de resposta conforme a utilização" height={260}>
        {(width) => {
          const end = width - 20;
          const x = (r: number) => px(52 + (end - 52) * r);
          const path = Array.from({ length: 97 }, (_, i) => i / 100)
            .map((r, i) => `${i ? 'L' : 'M'}${x(r)} ${y(time(r))}`)
            .join('');
          return (
            <>
              <rect
                x={x(0.8)}
                y={20}
                width={px(x(1) - x(0.8))}
                height={200}
                fill="var(--sd-r)"
                fillOpacity={0.12}
              />
              <text x={x(1)} y={14} textAnchor="end">
                Zona de perigo
              </text>
              {[0, 50, 100, 150, 200, 250].map((ms) => (
                <g key={ms}>
                  <path
                    d={`M52 ${y(ms)}H${end}`}
                    stroke="var(--site-border-muted)"
                  />
                  <text x={46} y={y(ms) + 4} textAnchor="end">
                    {ms} ms
                  </text>
                </g>
              ))}
              {[0, 20, 40, 60, 80, 100].map((p) => (
                <text key={p} x={x(p / 100)} y={240} textAnchor="middle">
                  {p}%
                </text>
              ))}
              <text x={end} y={256} textAnchor="end">
                utilização
              </text>
              <path d={path} fill="none" stroke="var(--sd-b)" strokeWidth={2} />
              <circle cx={x(rho)} cy={y(time(rho))} r={6} fill="var(--sd-o)" />
            </>
          );
        }}
      </Chart>
      <Readout
        items={[
          ['Tempo médio de resposta', `${round(time(rho), 0)} ms`],
          ['Mais lento que o servidor ocioso', `${round(1 / (1 - rho))}×`],
          ['Requisições no sistema', round(rho / (1 - rho))],
        ]}
      />
      <p className="m-0 text-xs text-site-body-muted">
        Um servidor, chegadas aleatórias, {SERVICE} ms de trabalho por
        requisição: tempo de resposta = S ÷ (1 − ρ). Sistemas reais diferem nos
        detalhes, mas têm o mesmo taco de hóquei, e por isso a capacidade é
        planejada para uns 60 a 70% de utilização no pico.
      </p>
    </Sim>
  );
};

const inputClass =
  'w-36 rounded border border-site-border-muted bg-site-card p-1 text-site-foreground';

export const LittleSim = () => {
  const [rate, setRate] = useState('2000');
  const [latency, setLatency] = useState('200');
  const number = (text: string) => Math.max(0, Number(text) || 0);
  const inFlight = fmt(Math.round((number(rate) * number(latency)) / 1000));

  return (
    <Sim
      title="Lei de Little"
      intro="Informe a taxa e o tempo para saber quantas requisições ficam em andamento."
    >
      <Row>
        <label className="flex flex-col gap-1">
          Requisições por segundo
          <input
            type="number"
            min="0"
            value={rate}
            onChange={(event) => setRate(event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1">
          Tempo médio no sistema (ms)
          <input
            type="number"
            min="0"
            value={latency}
            onChange={(event) => setLatency(event.target.value)}
            className={inputClass}
          />
        </label>
      </Row>
      <Readout items={[['Requisições em andamento', inFlight]]} />
      <Note>
        A {fmt(number(rate))} requisições por segundo e {fmt(number(latency))}{' '}
        ms cada, há cerca de {inFlight} em andamento a qualquer momento. É essa
        a quantidade de threads, conexões ou buffers necessária. Se a latência
        dobra num incidente, esse número dobra junto, e é assim que uma
        dependência lenta esgota um pool de conexões.
      </Note>
    </Sim>
  );
};
