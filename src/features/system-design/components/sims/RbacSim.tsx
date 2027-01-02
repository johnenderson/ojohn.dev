'use client';

import { useState } from 'react';

import { Button, Note, Readout, Row, Sim } from './kit';

const ACTIONS = {
  read: ['Ler um documento', 'ler documentos'],
  edit: ['Editar um documento', 'editar documentos'],
  delete: ['Apagar um documento', 'apagar documentos'],
  users: ['Gerenciar usuários', 'gerenciar usuários'],
} as const;
type Action = keyof typeof ACTIONS;

const ROLES: Record<string, Action[]> = {
  viewer: ['read'],
  editor: ['read', 'edit'],
  admin: ['read', 'edit', 'delete', 'users'],
};

const selectClass =
  'rounded border border-site-border-muted bg-site-card p-1 text-site-foreground';

export const RbacSim = () => {
  const [person, setPerson] = useState('Omar');
  const [action, setAction] = useState<Action>('read');
  const [omar, setOmar] = useState('viewer');

  const roles: Record<string, string> = {
    Omar: omar,
    Sara: 'editor',
    Lin: 'admin',
  };
  const role = roles[person];
  const allowed = ROLES[role].includes(action);
  const may = new Intl.ListFormat('pt-BR').format(
    ROLES[role].map((a) => ACTIONS[a][1]),
  );

  return (
    <Sim
      title="Simulador: quem pode fazer o quê"
      intro="Três pessoas, três papéis. Um viewer lê documentos, um editor também edita, e um admin também apaga documentos e gerencia usuários."
    >
      <Row>
        <label className="flex items-center gap-2">
          Pessoa
          <select
            className={selectClass}
            value={person}
            onChange={(event) => setPerson(event.target.value)}
          >
            {Object.entries(roles).map(([name, r]) => (
              <option key={name} value={name}>
                {name}, {r}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2">
          Tenta
          <select
            className={selectClass}
            value={action}
            onChange={(event) => setAction(event.target.value as Action)}
          >
            {Object.entries(ACTIONS).map(([key, [label]]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <Button
          onClick={() => setOmar(omar === 'viewer' ? 'editor' : 'viewer')}
        >
          {omar === 'viewer' ? 'Tornar Omar editor' : 'Voltar Omar a viewer'}
        </Button>
      </Row>
      <Readout
        items={[
          [
            'Resposta',
            <span key="r" style={{ color: `var(--sd-${allowed ? 'g' : 'r'})` }}>
              {allowed ? 'Permitido' : 'Negado'}
            </span>,
          ],
        ]}
      />
      <Note>
        {person} é {role}, e {role} pode {may}
        {allowed ? '.' : `, mas não ${ACTIONS[action][1]}.`}
      </Note>
    </Sim>
  );
};
