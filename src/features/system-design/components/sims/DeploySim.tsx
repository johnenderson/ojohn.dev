'use client';

import { useState } from 'react';

import { Note, Readout, Row, Segmented, Sim, fmt } from './kit';

type Strategy = 'bg' | 'canary' | 'flag';

const PER_STAGE = 100000;
const UNDO: Record<Strategy, string> = {
  bg: 'Voltar o tráfego para o ambiente antigo: segundos, sem deploy',
  canary: 'Devolver a fatia do canary para a versão 1: segundos',
  flag: 'Desligar a flag: segundos, o código continua no ar',
};

export const DeploySim = () => {
  const [strategy, setStrategy] = useState<Strategy>('canary');
  const [failing, setFailing] = useState(10);

  const shares = strategy === 'bg' ? [100] : [1, 5, 25, 100];
  const fails = failing > 1.1;
  const ran = fails ? 1 : shares.length;
  const requests = (share: number) => (PER_STAGE * share) / 100;
  const hit = shares
    .slice(0, ran)
    .reduce((sum, share) => sum + (requests(share) * failing) / 100, 0);
  const who = strategy === 'flag' ? 'dos usuários com a flag' : 'do tráfego';

  let stopped = 'Liberada para 100%';
  if (fails) {
    stopped =
      strategy === 'bg'
        ? 'Rollback depois de trocar todo o tráfego'
        : `Rollback depois da etapa de ${shares[0]}%`;
  }

  let note =
    'A versão 2 está saudável, então cada etapa passa na checagem e ela chega a todo o tráfego.';
  if (hit && strategy === 'bg') {
    note = `Todo mundo encontrou o bug antes de a checagem rodar: ${fmt(
      hit,
    )} requisições com falha. O blue green torna a volta instantânea, não o estrago menor.`;
  } else if (hit) {
    note = `Só ${fmt(
      hit,
    )} requisições bateram no bug, porque a primeira etapa era pequena e a checagem parou a liberação. ${
      strategy === 'flag'
        ? 'Com uma flag, a correção para o usuário é um clique, e o código fica no ar enquanto você depura.'
        : 'Compare com o blue green, em que todo o tráfego troca de uma vez.'
    }`;
  }

  return (
    <Sim
      title="Simulador: entregando uma versão com bug"
      intro="A versão 2 falha em uma parte das requisições que a versão 1 atende. Cada etapa serve 100.000 requisições; depois de cada uma, uma checagem automática faz rollback se a versão 2 falhar mais que 1,1% (os antigos 0,1% mais um ponto)."
    >
      <Row>
        <span>Estratégia</span>
        <Segmented
          label="Estratégia"
          value={strategy}
          options={[
            ['bg', 'Blue green'],
            ['canary', 'Canary'],
            ['flag', 'Feature flag'],
          ]}
          onChange={setStrategy}
        />
      </Row>
      <Row>
        <span>A versão 2 falha em</span>
        <Segmented
          label="Taxa de falha"
          value={failing}
          options={[
            [0, '0%'],
            [2, '2%'],
            [10, '10%'],
          ]}
          onChange={setFailing}
        />
      </Row>
      <ol className="m-0 grid list-none gap-2 p-0 text-sm sm:grid-cols-4">
        {shares.map((share, i) => (
          <li
            key={share}
            className={`m-0 rounded-md border border-site-border-muted p-3 ${
              i < ran ? '' : 'border-dashed text-site-body-muted'
            }`}
            style={{
              borderColor:
                i < ran ? `var(--sd-${fails ? 'r' : 'g'})` : undefined,
            }}
          >
            <strong className="block">
              {share}% {who}
            </strong>
            {i < ran
              ? `${fmt(requests(share))} requisições na versão 2, ${fmt(
                  (requests(share) * failing) / 100,
                )} no bug. ${
                  fails ? 'Checagem falhou: rollback.' : 'Checagem passou.'
                }`
              : 'não chega'}
          </li>
        ))}
      </ol>
      <Readout
        items={[
          ['Requisições que bateram no bug', fmt(hit)],
          ['Onde parou', stopped],
          ['Como se desfaz', UNDO[strategy]],
        ]}
      />
      <Note>{note}</Note>
    </Sim>
  );
};
