'use client';

import { useState } from 'react';

import { Bars, seconds } from './chart';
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
  const share = (s: number) => (Math.log10(s) - low) / (high - low);

  return (
    <Sim
      title="Quanto tempo leva para mover?"
      intro="Informe a quantidade de dados e compare os links."
    >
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
          <Bars
            label="Tempo de transferência em cada link"
            axis={[]}
            rows={LINKS.map(([rate, name], i) => ({
              name: `${rate} (${name})`,
              to: share(times[i]),
              value: seconds(times[i]),
              title: `${seconds(times[i])} · ${fmt(
                size,
              )} ${unitName} a ${rate} · cerca de ${seconds(
                times[i] / 0.8,
              )} a 80% realistas da capacidade do link`,
            }))}
          />
          <Note>
            Mover {fmt(size)} {unitName} leva {seconds(times[1])} em banda larga
            e {seconds(times[3])} num link de 10 Gbps, sem contar a sobrecarga.
            A escala do gráfico é logarítmica. Na casa dos petabytes, empresas
            despacham discos físicos; o AWS Snowball existe exatamente para
            isso.
          </Note>
        </>
      ) : (
        <Note>Informe uma quantidade de dados para ver os tempos.</Note>
      )}
    </Sim>
  );
};
