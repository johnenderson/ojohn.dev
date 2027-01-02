'use client';

import { useState } from 'react';

import { Note, Readout, Row, Segmented, Sim, fmt } from './kit';

const PLANS = {
  none: {
    plan: 'Seq scan',
    rows: 1000000,
    time: 'cerca de 400 ms',
    note: 'Cada uma do milhão de linhas é lida para achar 10. Uma vez, tudo bem; a cada página vista, o banco fica ocupado, e piora conforme a tabela cresce.',
  },
  one: {
    plan: 'Index scan, depois filtro',
    rows: 100,
    time: 'cerca de 2 ms',
    note: 'O índice acha de uma vez os 100 pedidos do cliente 42; o banco então lê cada um e descarta 90 por terem mais de 30 dias.',
  },
  two: {
    plan: 'Index range scan',
    rows: 10,
    time: 'cerca de 0,3 ms',
    note: 'O índice composto cobre o filtro inteiro: salta para o cliente 42 e direto para os últimos 30 dias, lendo só as 10 linhas devolvidas.',
  },
};

export const QueryIndexSim = () => {
  const [index, setIndex] = useState<keyof typeof PLANS>('none');
  const { plan, rows, time, note } = PLANS[index];

  return (
    <Sim
      title="Simulador: uma consulta lenta"
      intro="A tabela de pedidos tem 1.000.000 de linhas: 100 por cliente, 10 delas dos últimos 30 dias. Esta consulta roda toda vez que um cliente abre os pedidos recentes."
    >
      <code className="block text-xs" style={{ whiteSpace: 'pre-wrap' }}>
        SELECT * FROM orders WHERE customer_id = 42 AND created_at &gt; now() -
        interval &apos;30 days&apos;
      </code>
      <Row>
        <span>Índice</span>
        <Segmented
          label="Índice"
          value={index}
          options={[
            ['none', 'Sem índice'],
            ['one', '(customer_id)'],
            ['two', '(customer_id, created_at)'],
          ]}
          onChange={setIndex}
        />
      </Row>
      <div className="h-3 rounded-sm bg-site-border-subtle">
        <div
          className="h-full rounded-sm"
          style={{
            width: `${(Math.log(rows) / Math.log(1000000)) * 100}%`,
            background: 'var(--sd-o)',
          }}
        />
      </div>
      <Readout
        items={[
          ['Plano', plan],
          ['Linhas examinadas', fmt(rows)],
          ['Tempo', time],
        ]}
      />
      <Note>{note}</Note>
    </Sim>
  );
};
