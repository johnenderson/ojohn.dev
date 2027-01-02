'use client';

import { useState } from 'react';

import { Button, Note, Row, Sim } from './kit';

const STEPS = [
  [
    'Wiki → provedor de identidade',
    'Você abre a wiki. Ela não tem sessão sua, então manda você ao provedor de identidade da empresa.',
  ],
  [
    'Você → provedor de identidade',
    'O provedor de identidade pede a sua senha e um segundo fator. É a única vez em que você os digita.',
  ],
  [
    'Provedor de identidade → wiki',
    'Ele manda você de volta à wiki com um token assinado que diz quem você é e em que grupos está.',
  ],
  [
    'Wiki',
    'A wiki confere a assinatura do token, cria a própria sessão e mapeia os seus grupos para papéis.',
  ],
  [
    'Sistema de tickets → provedor de identidade',
    'Depois você abre o sistema de tickets. Ele também manda você ao provedor de identidade.',
  ],
  [
    'Provedor de identidade → sistema de tickets',
    'O provedor já conhece você, então devolve um token na hora, sem pedir senha.',
  ],
];

export const SsoSim = () => {
  const [step, setStep] = useState(0);

  return (
    <Sim
      title="Um login, dois apps"
      intro="Avance passo a passo para seguir o login nos dois apps."
    >
      <Row>
        <Button disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
          Voltar
        </Button>
        <Button
          primary
          disabled={step === STEPS.length - 1}
          onClick={() => setStep((s) => s + 1)}
        >
          Próximo passo
        </Button>
        <span>
          Passo {step + 1} de {STEPS.length}
        </span>
      </Row>
      <ol className="m-0 list-decimal p-0 pl-5 text-sm">
        {STEPS.map(([who], i) => (
          <li
            key={who}
            className={`m-0 ${
              i === step ? 'font-bold' : 'text-site-body-muted'
            }`}
            style={{
              color: i === step ? 'var(--sd-o)' : undefined,
            }}
          >
            {who}
          </li>
        ))}
      </ol>
      <Note>{STEPS[step][1]}</Note>
    </Sim>
  );
};
