'use client';

import { useState } from 'react';

import { Button, Note, Readout, Row, Sim, fmt } from './kit';
import { addVisitors, estimate } from './sketches';

const EMPTY = { registers: Array<number>(64).fill(0), visitors: 0 };

export const HyperLogLogSim = () => {
  const [{ registers, visitors }, setState] = useState(EMPTY);
  const guess = estimate(registers);
  const error = visitors ? (Math.abs(guess - visitors) / visitors) * 100 : 0;

  return (
    <Sim
      title="HyperLogLog com 64 registradores"
      intro="O ID de cada visitante passa por um hash. Os primeiros 6 bits escolhem um de 64 registradores, que guarda a maior sequência de zeros iniciais vista no resto. A estimativa sai desses 64 números pequenos."
    >
      <Row>
        <Button
          primary
          onClick={() =>
            setState((s) => ({
              registers: addVisitors(s.registers, s.visitors),
              visitors: s.visitors + 1000,
            }))
          }
        >
          Adicionar 1.000 visitantes novos
        </Button>
        <Button
          disabled={!visitors}
          onClick={() =>
            setState((s) => ({
              ...s,
              registers: addVisitors(s.registers, s.visitors - 1000),
            }))
          }
        >
          Adicionar os mesmos 1.000 de novo
        </Button>
        <Button onClick={() => setState(EMPTY)}>Recomeçar</Button>
      </Row>
      <div className="flex h-16 items-end gap-px" aria-hidden="true">
        {registers.map((value, i) => (
          <span
            key={i}
            title={String(value)}
            className="flex-1"
            style={{
              height: `${Math.min(100, 4 + value * 7)}%`,
              background: 'var(--sd-b)',
            }}
          />
        ))}
      </div>
      <Readout
        items={[
          ['Visitantes distintos, exato', fmt(visitors)],
          ['Estimativa do HyperLogLog', fmt(guess)],
          ['Erro', `${fmt(Number(error.toFixed(1)))}%`],
        ]}
      />
      <Note>
        Com só 64 registradores o erro típico é de uns 13%. Implantações reais
        usam milhares de registradores, em 12 KB, para cerca de 1%.
      </Note>
    </Sim>
  );
};
