'use client';

import { useState } from 'react';

import { Button, Note, Row, Sim } from './kit';

// id, x, y, rótulo, detalhe. O caminho desce pela esquerda.
const NODES = [
  ['app', 1, 1, 'App no celular', ''],
  ['bff', 1, 71, 'BFF mobile', 'uma chamada por tela'],
  ['gw', 1, 141, 'API gateway', 'auth, limites'],
  ['reg', 149, 141, 'Discovery', '2 de 3 saudáveis'],
  ['sc1', 1, 211, 'Sidecar', 'do gateway'],
  ['sc2', 1, 281, 'Sidecar', 'de pedidos'],
  ['ord', 1, 351, 'Pedidos', '3 instâncias'],
  ['cp', 149, 211, 'Plano de controle do mesh', 'rotas, retries, certificados'],
] as const;

const EDGES = {
  e1: 'M65 49 V71',
  e2: 'M65 119 V141',
  e3: 'M129 165 H149',
  e4: 'M65 189 V211',
  e5: 'M65 259 V281',
  e6: 'M65 329 V351',
  e7: 'M149 235 H129',
  e8: 'M149 305 H129',
};

const STEPS = [
  [
    ['app', 'bff'],
    ['e1'],
    'O app faz uma única chamada ao BFF, um backend moldado para essa tela.',
  ],
  [
    ['bff', 'gw'],
    ['e2'],
    'O BFF chama o API gateway, que verifica o token, aplica rate limits e escolhe a rota.',
  ],
  [
    ['gw', 'reg'],
    ['e3'],
    'O gateway pede ao service discovery as instâncias de pedidos. Há três registradas e uma falhou no health check, então voltam duas.',
  ],
  [
    ['gw', 'sc1', 'sc2'],
    ['e4', 'e5'],
    'A chamada sai por um proxy sidecar, que escolhe uma instância, cifra com mutual TLS e repete uma vez se der timeout.',
  ],
  [
    ['sc2', 'ord'],
    ['e6'],
    'O sidecar de pedidos confere a identidade de quem chama e entrega a requisição ao serviço em localhost.',
  ],
  [
    ['cp', 'sc1', 'sc2'],
    ['e7', 'e8'],
    'O plano de controle envia rotas, regras de retry e certificados a todos os sidecars, sem mudar código de serviço.',
  ],
] as const;

export const PlumbingSim = () => {
  const [step, setStep] = useState(0);
  const [nodes, edges, caption] = STEPS[step];

  return (
    <Sim
      title="Uma requisição pelo encanamento"
      intro="Acompanhe um app de celular carregando um pedido. Cada passo acende a parte do caminho que descreve."
    >
      <svg
        viewBox="0 0 322 401"
        role="img"
        aria-label={caption}
        className="mx-auto block w-full max-w-[24rem]"
        fill="none"
      >
        {Object.entries(EDGES).map(([id, d]) => {
          const on = (edges as readonly string[]).includes(id);
          return (
            <path
              key={id}
              d={d}
              stroke={on ? 'var(--sd-o)' : 'var(--site-body-muted)'}
              strokeWidth={on ? 3 : 1}
            />
          );
        })}
        {NODES.map(([id, x, y, label, detail]) => {
          const on = (nodes as readonly string[]).includes(id);
          const width = x === 1 ? 128 : 172;
          const height = id === 'cp' ? 118 : 48;
          const middle = y + height / 2;
          return (
            <g key={id}>
              <rect
                x={x}
                y={y}
                width={width}
                height={height}
                rx={6}
                stroke={on ? 'var(--sd-o)' : 'var(--site-body-muted)'}
                strokeWidth={on ? 2.5 : 1}
              />
              <text
                x={x + width / 2}
                y={middle + (detail ? -4 : 5)}
                textAnchor="middle"
                fontSize={12.5}
                fontWeight={700}
                fill="var(--site-foreground)"
              >
                {label}
              </text>
              <text
                x={x + width / 2}
                y={middle + 13}
                textAnchor="middle"
                fontSize={11}
                fill="var(--site-body-muted)"
              >
                {detail}
              </text>
            </g>
          );
        })}
      </svg>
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
      <Note>{caption}</Note>
    </Sim>
  );
};
