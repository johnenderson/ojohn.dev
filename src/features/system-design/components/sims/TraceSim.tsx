'use client';

import { useState } from 'react';

import { Button, Check, Note, Readout, Row, Sim, fmt } from './kit';

const TRACE = '4bf92f3577b34da6';

const ms = (value: number) =>
  value < 1000 ? `${value} ms` : `${fmt(Number((value / 1000).toFixed(2)))} s`;

const spansFor = (slow: boolean) => {
  const extra = slow ? 800 : 0;
  return [
    ['gateway', 0, 260 + extra, `POST /checkout 200 em ${ms(260 + extra)}`],
    ['orders', 15, 235 + extra, 'pedido 7731 criado com 2 itens'],
    [
      'payments',
      60,
      130 + extra,
      `cartão cobrado, provedor respondeu em ${ms(130 + extra)}`,
    ],
    ['inventory', 195 + extra, 45, '2 itens reservados'],
    ['notifications', 255 + extra, 50, 'e-mail do recibo na fila'],
  ] as const;
};

export const TraceSim = () => {
  const [slow, setSlow] = useState(false);
  const [selected, setSelected] = useState('gateway');

  const spans = spansFor(slow);
  const total = spans[0][2];
  const end = Math.max(...spans.map(([, start, length]) => start + length));
  const scale = Math.ceil((end * 1.15) / 100) * 100;
  const slowest = spans.slice(2).reduce((a, b) => (b[2] > a[2] ? b : a));
  const lines = spans.filter(
    ([name]) => selected === 'all' || name === selected,
  );

  return (
    <Sim
      title="Simulador: um checkout, rastreado"
      intro="Um checkout passa por cinco serviços. Cada barra é um span: quando começou e quanto levou. Clique numa barra, ou coloque o foco nela e pressione Enter, para ver as linhas de log que ela escreveu."
    >
      <Check checked={slow} onChange={setSlow}>
        Pagamentos está lento
      </Check>
      <Row>
        <Button onClick={() => setSelected('all')}>
          Todos os logs deste trace
        </Button>
      </Row>
      <p className="m-0 font-mono text-xs">trace {TRACE}</p>
      <div className="flex flex-col gap-1">
        {spans.map(([name, start, length]) => (
          <button
            key={name}
            type="button"
            aria-pressed={selected === name}
            onClick={() => setSelected(name)}
            className="flex cursor-pointer items-center gap-2 rounded border border-transparent bg-transparent p-1 font-mono text-xs text-site-foreground aria-pressed:border-site-primary"
          >
            <span className="w-24 text-right">{name}</span>
            <span className="relative h-4 flex-1">
              <span
                className="absolute h-4 rounded-sm"
                style={{
                  left: `${(start / scale) * 100}%`,
                  width: `${(length / scale) * 100}%`,
                  background:
                    name === 'payments' && slow ? 'var(--sd-r)' : 'var(--sd-b)',
                  opacity: name === 'notifications' ? 0.45 : 1,
                }}
              />
            </span>
            <span className="w-24 text-left">
              {ms(length)}
              {name === 'notifications' ? ' (async)' : ''}
            </span>
          </button>
        ))}
      </div>
      <Readout
        items={[
          ['O checkout levou', ms(total)],
          [
            'Alerta: checkout acima de 500 ms',
            total > 500 ? 'Disparado' : 'OK',
          ],
          ['Span mais lento', `${slowest[0]}, ${ms(slowest[2])}`],
        ]}
      />
      <p className="m-0 text-sm font-medium">
        {selected === 'all'
          ? `Todas as linhas com o trace ID ${TRACE}`
          : `Logs do span ${selected}`}
      </p>
      <ol className="m-0 list-none overflow-x-auto p-0 font-mono text-xs">
        {lines.map(([name, , , message]) => (
          <li key={name} className="m-0 whitespace-nowrap">
            {name} trace={TRACE} {message}
          </li>
        ))}
      </ol>
      <Note>
        {slow
          ? `O alerta dispara no sintoma que o usuário sente: o checkout leva ${ms(
              total,
            )}, acima da meta de 500 ms. O trace mostra por quê: pagamentos leva ${ms(
              spans[2][2],
            )} e tudo depois dele espera.`
          : `Todos os spans são rápidos e o checkout leva ${ms(
              total,
            )}. Notificações roda depois da resposta, então não conta. Deixe pagamentos lento e veja qual span cresce.`}
      </Note>
    </Sim>
  );
};
