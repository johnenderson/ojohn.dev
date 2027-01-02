'use client';

import { useState } from 'react';

import { Chart, seconds } from './chart';
import { Note, Row, Segmented, Sim, fmt } from './kit';

const LINKS = [
  ['10 Mbps', 'celular lento', 1e7],
  ['100 Mbps', 'banda larga', 1e8],
  ['1 Gbps', 'placa de servidor', 1e9],
  ['10 Gbps', 'data center', 1e10],
  ['100 Gbps', 'backbone', 1e11],
] as const;

export const TransferSim = () => {
  const [amount, setAmount] = useState('1');
  const [unit, setUnit] = useState(1e12);
  const size = Math.max(0, Number(amount) || 0);
  const unitName = { 1e6: 'MB', 1e9: 'GB', 1e12: 'TB', 1e15: 'PB' }[unit];
  const times = LINKS.map(([, , rate]) => (size * unit * 8) / rate);

  const low = size ? Math.floor(Math.log10(times[4])) : 0;
  const high = size ? Math.max(low + 1, Math.ceil(Math.log10(times[0]))) : 1;
  const x = (s: number) => 220 + (480 * (Math.log10(s) - low)) / (high - low);

  return (
    <Sim title="Calculadora: quanto tempo leva para mover?">
      <Row>
        <label className="flex items-center gap-2">
          Quantidade de dados
          <input
            type="number"
            min="0"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className="w-28 rounded border border-site-border-muted bg-site-card p-1 text-site-foreground"
          />
        </label>
        <Segmented
          label="Unidade"
          value={unit}
          options={[
            [1e6, 'MB'],
            [1e9, 'GB'],
            [1e12, 'TB'],
            [1e15, 'PB'],
          ]}
          onChange={setUnit}
        />
      </Row>
      {size ? (
        <>
          <Chart label="Tempo de transferência em cada link" height={210}>
            {LINKS.map(([rate, name], i) => (
              <g key={rate}>
                <text x={208} y={i * 40 + 30} textAnchor="end">
                  {rate} ({name})
                </text>
                <rect
                  x={220}
                  y={i * 40 + 16}
                  width={Math.max(2, x(times[i]) - 220)}
                  height={20}
                  rx={4}
                  fill="var(--sd-b)"
                />
                <text x={Math.max(222, x(times[i])) + 6} y={i * 40 + 30}>
                  {seconds(times[i])}
                </text>
              </g>
            ))}
          </Chart>
          <Note>
            Mover {fmt(size)} {unitName} leva {seconds(times[1])} em banda larga
            e {seconds(times[3])} num link de 10 Gbps, sem contar a sobrecarga.
            A escala do gráfico é logarítmica. Na casa dos petabytes, empresas
            despacham discos físicos.
          </Note>
        </>
      ) : (
        <Note>Informe uma quantidade de dados para ver os tempos.</Note>
      )}
    </Sim>
  );
};
