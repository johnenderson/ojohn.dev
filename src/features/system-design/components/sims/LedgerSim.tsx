'use client';

import { useState } from 'react';

import { Button, Note, Readout, Row, Sim } from './kit';

type Event = { type: 'Opened' | 'Deposited' | 'Withdrew'; value: number };
type Ledger = {
  log: Event[];
  projected: number;
  read: number;
  message: string;
  replay: boolean;
};

const LABEL = {
  Opened: 'Aberta',
  Deposited: 'Depositado',
  Withdrew: 'Sacado',
};
const name = ({ type, value }: Event) =>
  type === 'Opened' ? LABEL[type] : `${LABEL[type]} ${value}`;

const balance = (events: Event[]) =>
  events.reduce(
    (sum, { type, value }) => sum + (type === 'Withdrew' ? -value : value),
    0,
  );

const START: Ledger = {
  log: [
    { type: 'Opened', value: 0 },
    { type: 'Deposited', value: 100 },
    { type: 'Withdrew', value: 30 },
    { type: 'Deposited', value: 50 },
  ],
  projected: 4,
  read: 120,
  message: 'Pronto',
  replay: false,
};

const command = (ledger: Ledger, event: Event): Ledger => {
  if (event.type === 'Withdrew' && balance(ledger.log) < event.value) {
    return {
      ...ledger,
      message: 'Rejeitado: saldo insuficiente',
      replay: false,
    };
  }
  return {
    ...ledger,
    log: [...ledger.log, event],
    message: `Aceito: ${name(event)}`,
    replay: false,
  };
};

export const LedgerSim = () => {
  const [ledger, setLedger] = useState(START);
  const current = balance(ledger.log);
  const behind = ledger.log.length - ledger.projected;
  const events = `${behind} ${behind === 1 ? 'evento' : 'eventos'} atrás`;

  let note =
    'O modelo de leitura está em dia. Deposite ou saque e compare os dois saldos antes de rodar o projetor.';
  if (ledger.message.startsWith('Rejeitado')) {
    note =
      'O comando foi rejeitado, então nenhum evento foi escrito. O lado de escrita verifica as regras antes de acrescentar; um evento registra algo que já é verdade.';
  } else if (behind) {
    note = `O modelo de leitura está ${events}. Uma tela que o lê agora mostra ${ledger.read}, não ${current}. Esse atraso é o preço do CQRS.`;
  }

  return (
    <Sim
      title="Simulador: uma conta bancária como lista de eventos"
      intro="O lado de escrita verifica cada comando e acrescenta um evento. Um projetor lê os eventos novos e atualiza o modelo de leitura que as telas consultam. Rode os dois separadamente e veja o modelo de leitura atrasar; depois reprocesse o log para reconstruir o saldo do zero."
    >
      <Row>
        <Button
          onClick={() =>
            setLedger((l) => command(l, { type: 'Deposited', value: 50 }))
          }
        >
          Depositar 50
        </Button>
        <Button
          onClick={() =>
            setLedger((l) => command(l, { type: 'Withdrew', value: 20 }))
          }
        >
          Sacar 20
        </Button>
        <Button
          onClick={() =>
            setLedger((l) => ({
              ...l,
              projected: l.log.length,
              read: balance(l.log),
            }))
          }
        >
          Rodar o projetor
        </Button>
        <Button onClick={() => setLedger((l) => ({ ...l, replay: true }))}>
          Reprocessar do começo
        </Button>
        <Button onClick={() => setLedger(START)}>Recomeçar</Button>
      </Row>
      <div className="flex flex-wrap gap-4 font-mono text-sm">
        <div className="min-w-48 flex-1">
          <p className="m-0 font-bold">Log de eventos (só acréscimo)</p>
          <ol className="m-0 list-decimal p-0 pl-5">
            {ledger.log.map((event, i) => (
              <li
                key={i}
                className="m-0"
                style={{
                  color: i >= ledger.projected ? 'var(--sd-o)' : undefined,
                }}
              >
                {name(event)}
              </li>
            ))}
          </ol>
        </div>
        <div className="min-w-48 flex-1">
          <p className="m-0 font-bold">Reprocessamento</p>
          {ledger.replay ? (
            <ol className="m-0 list-decimal p-0 pl-5">
              {ledger.log.map((event, i) => (
                <li key={i} className="m-0">
                  {name(event)}: saldo {balance(ledger.log.slice(0, i + 1))}
                </li>
              ))}
            </ol>
          ) : (
            <p className="m-0 text-site-body-muted">
              Toque em “Reprocessar do começo” para somar os eventos um a um.
            </p>
          )}
        </div>
      </div>
      <Readout
        items={[
          ['Saldo pelo log', current],
          ['Saldo no modelo de leitura', ledger.read],
          ['Atraso da leitura', events],
          ['Último comando', ledger.message],
        ]}
      />
      <Note>{note}</Note>
    </Sim>
  );
};
