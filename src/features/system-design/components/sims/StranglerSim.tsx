'use client';

import { useState } from 'react';

import { Check, Note, Row, Sim } from './kit';

const ROUTES = ['/catalog', '/cart', '/checkout', '/account'];

export const StranglerSim = () => {
  const [moved, setMoved] = useState<string[]>([]);
  const left = ROUTES.filter((route) => !moved.includes(route));

  let rest = 'O monólito ainda serve tudo.';
  if (!left.length) {
    rest = 'O monólito pode ser desligado.';
  } else if (moved.length) {
    rest = `O monólito ainda serve ${new Intl.ListFormat('pt-BR').format(
      left,
    )}.`;
  }

  return (
    <Sim
      title="Simulador: estrangulando um monólito"
      intro="Um roteador fica na frente do monólito antigo. Mova as rotas para serviços novos, uma por vez; o usuário não percebe qual lado responde."
    >
      <Row>
        {ROUTES.map((route) => (
          <Check
            key={route}
            checked={moved.includes(route)}
            onChange={(checked) =>
              setMoved((m) =>
                checked ? [...m, route] : m.filter((r) => r !== route),
              )
            }
          >
            Mover {route}
          </Check>
        ))}
      </Row>
      <div className="grid grid-cols-2 gap-2 font-mono text-sm sm:grid-cols-4">
        {ROUTES.map((route) => (
          <span
            key={route}
            className="rounded border p-2 text-center"
            style={{
              borderColor: moved.includes(route)
                ? 'var(--sd-g)'
                : 'var(--sd-o)',
            }}
          >
            <strong className="block">{route}</strong>
            {moved.includes(route) ? 'serviço novo' : 'monólito'}
          </span>
        ))}
      </div>
      <Note>
        {moved.length} de 4 rotas movidas. {rest}
      </Note>
    </Sim>
  );
};
