'use client';

import { useState } from 'react';

import { Check, Note, Readout, Sim } from './kit';

export const NPlusOneSim = () => {
  const [lazy, setLazy] = useState(false);

  return (
    <Sim
      title="Cinquenta pedidos e seus clientes"
      intro="Marque a caixa e compare a quantidade de consultas."
    >
      <Check checked={lazy} onChange={setLazy}>
        Carregar o cliente de cada pedido, um a um
      </Check>
      <Readout
        items={[
          ['Consultas por página', lazy ? '51 consultas' : '1 consulta'],
          ['Idas e voltas de 1 ms', lazy ? 'cerca de 51 ms' : 'cerca de 1 ms'],
        ]}
      />
      <Note>
        {lazy
          ? '1 consulta para os 50 pedidos e mais 50, uma por cliente. Cada uma é rápida, mas as idas e voltas se somam, e a conta cresce com o tamanho da página.'
          : 'Uma consulta com join traz cada pedido com o cliente. Marque a caixa para ver o que o lazy loading de um ORM faz.'}
      </Note>
    </Sim>
  );
};
