'use client';

import { useState } from 'react';

import { Button, Note, Row, Sim } from './kit';

// id, x, y, rótulo, detalhe
const NODES = [
  ['app', 10, 30, 'App no celular', ''],
  ['bff', 165, 30, 'BFF mobile', 'uma chamada por tela'],
  ['gw', 330, 30, 'API gateway', 'auth, limites'],
  ['reg', 330, 150, 'Discovery', '2 de 3 saudáveis'],
  ['sc1', 510, 30, 'Sidecar', 'do gateway'],
  ['sc2', 730, 30, 'Sidecar', 'de pedidos'],
  ['ord', 730, 150, 'Pedidos', '3 instâncias'],
  ['cp', 510, 230, 'Plano de controle do mesh', 'rotas, retries, certificados'],
] as const;

const EDGES = {
  e1: 'M140 54 H165',
  e2: 'M295 54 H330',
  e3: 'M395 78 V150',
  e4: 'M460 54 H510',
  e5: 'M640 54 H730',
  e6: 'M795 78 V150',
  e7: 'M575 230 V78',
  e8: 'M860 254 H885 V54 H860',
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
      title="Simulador: uma requisição pelo encanamento"
      intro="Acompanhe um app de celular carregando um pedido. Cada passo acende a parte do caminho que descreve."
    >
      <div
        role="region"
        aria-label="Diagrama do caminho"
        tabIndex={0}
        className="overflow-x-auto"
      >
        <svg
          viewBox="0 0 900 290"
          role="img"
          aria-label={caption}
          className="w-full min-w-[48rem]"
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
            const width = id === 'cp' ? 350 : 130;
            return (
              <g key={id}>
                <rect
                  x={x}
                  y={y}
                  width={width}
                  height={48}
                  rx={6}
                  stroke={on ? 'var(--sd-o)' : 'var(--site-body-muted)'}
                  strokeWidth={on ? 2.5 : 1}
                />
                <text
                  x={x + width / 2}
                  y={y + (detail ? 20 : 29)}
                  textAnchor="middle"
                  fontSize={13}
                  fontWeight={700}
                  fill="var(--site-foreground)"
                >
                  {label}
                </text>
                <text
                  x={x + width / 2}
                  y={y + 37}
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
      </div>
      <Row>
        <Button disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
          Voltar
        </Button>
        <Button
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
