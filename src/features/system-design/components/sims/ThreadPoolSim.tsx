'use client';

import { useMemo, useState } from 'react';

import { Chart, px } from './chart';
import { Check, Note, Readout, Row, Segmented, Sim, fmt } from './kit';
import { simulatePool } from './threadPool';

const ms = (value: number) =>
  value < 1000 ? `${value} ms` : `${fmt(value / 1000)} s`;

export const ThreadPoolSim = () => {
  const [latencyMs, setLatency] = useState(100);
  const [timeout, setTimeoutOn] = useState(false);
  const [bulkhead, setBulkhead] = useState(false);
  const [shed, setShed] = useState(false);

  const run = useMemo(
    () => simulatePool({ latencyMs, timeout, bulkhead, shed }),
    [latencyMs, timeout, bulkhead, shed],
  );
  const open = useMemo(
    () => simulatePool({ latencyMs, timeout, bulkhead: false, shed }),
    [latencyMs, timeout, shed],
  );
  const queueTop = Math.max(40, run.peakQueue);
  let note =
    'O checkout segura todas as threads enquanto espera, então a navegação fica na fila. Experimente um timeout ou um bulkhead. A navegação falha sem nunca chamar o provedor.';
  if (run.browseOk === 100 && run.checkoutOk === 100) {
    note =
      'Toda requisição é atendida: há threads de sobra para o tempo que cada checkout segura a sua. Escolha um provedor mais lento.';
  } else if (
    bulkhead &&
    open.browseOk === 100 &&
    open.checkoutOk > run.checkoutOk
  ) {
    note = `Aqui o bulkhead custa checkouts: sem ele a navegação também ficaria em 100% e ${fmt(
      open.checkoutOk,
    )}% dos checkouts passariam, contra ${fmt(
      run.checkoutOk,
    )}% agora. O limite de 10 threads precisa ser dimensionado para a latência que o provedor tem num dia ruim.`;
  } else if (run.browseOk === 100) {
    note = `A falha está contida. A navegação segue rápida e só o checkout sofre, o melhor que dá para fazer enquanto o provedor está lento.${
      timeout
        ? ' O timeout troca uma espera longa por um erro rápido em 1 s.'
        : ''
    }${
      bulkhead
        ? ' O bulkhead limita o checkout a 10 threads e deixa 30 para o resto.'
        : ''
    }`;
  } else if (shed && run.peakQueue <= 20) {
    note =
      'Descartar carga mantém a fila curta, então o que é aceito espera menos, mas as threads continuam presas no checkout. Funciona melhor junto com timeout ou bulkhead.';
  }

  return (
    <Sim
      title="Um servidor, um provedor de pagamento lento"
      intro="Um servidor com 40 threads recebe 20 requisições de navegação e 20 de checkout por segundo, durante 30 segundos. Navegar ocupa uma thread por 100 ms. O checkout também espera o provedor de pagamento, sem soltar a thread."
    >
      <Row>
        <span>O provedor responde em</span>
        <Segmented
          label="Tempo de resposta do provedor"
          value={latencyMs}
          options={[
            [100, '100 ms'],
            [1000, '1 s'],
            [5000, '5 s'],
            [30000, '30 s'],
          ]}
          onChange={setLatency}
        />
      </Row>
      <Row>
        <Check checked={timeout} onChange={setTimeoutOn}>
          Timeout de 1 s na chamada ao provedor
        </Check>
        <Check checked={bulkhead} onChange={setBulkhead}>
          Bulkhead: no máximo 10 threads para checkout
        </Check>
        <Check checked={shed} onChange={setShed}>
          Descartar carga com 20 requisições esperando
        </Check>
      </Row>
      <Chart
        label="Threads ocupadas e requisições esperando ao longo de 60 segundos"
        height={290}
      >
        {(width) => {
          const end = width - 16;
          const x = (t: number) => px(44 + ((end - 44) * t) / 600);
          const panels = [
            ['Threads ocupadas (de 40)', run.busy, 40, 'var(--sd-b)', 24],
            [
              'Requisições esperando',
              run.waiting,
              queueTop,
              'var(--sd-r)',
              164,
            ],
          ] as const;
          return (
            <>
              {panels.map(([title, values, top, color, start]) => {
                const y = (value: number) =>
                  px(start + 90 - (90 * value) / top);
                return (
                  <g key={title}>
                    <text x={44} y={start - 10}>
                      {title}
                    </text>
                    {[0, 0.5, 1].map((f) => (
                      <g key={f}>
                        <path
                          d={`M44 ${y(top * f)}H${end}`}
                          stroke="var(--site-border-muted)"
                        />
                        <text x={38} y={y(top * f) + 4} textAnchor="end">
                          {fmt(Math.round(top * f))}
                        </text>
                      </g>
                    ))}
                    <path
                      d={values
                        .map((v, t) => `${t ? 'L' : 'M'}${x(t)} ${y(v)}`)
                        .join(' ')}
                      fill="none"
                      stroke={color}
                      strokeWidth={2}
                    />
                  </g>
                );
              })}
              {[0, 15, 30, 45, 60].map((s) => (
                <text key={s} x={x(s * 10)} y={278} textAnchor="middle">
                  {s} s
                </text>
              ))}
            </>
          );
        }}
      </Chart>
      <Readout
        items={[
          ['Navegação respondida em até 1 s', `${fmt(run.browseOk)}%`],
          ['Checkouts com sucesso', `${fmt(run.checkoutOk)}%`],
          ['Maior fila', fmt(run.peakQueue)],
          ['p99 da navegação', ms(run.browseP99)],
        ]}
      />
      <Note>{note}</Note>
    </Sim>
  );
};
