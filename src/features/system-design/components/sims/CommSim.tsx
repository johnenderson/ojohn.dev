'use client';

import { useState } from 'react';

import { Chart } from './chart';
import { Note, Segmented, Sim } from './kit';

type Pattern = 'poll' | 'long' | 'sse' | 'ws' | 'hook';
// [texto, vai da esquerda para a direita? (null: aviso sem seta), destaque, falha]
type Message = [string, boolean | null, boolean?, boolean?];

const NEWS: Message = ['● dado novo no servidor', null, true];

// Sequências e explicações traduzidas do script da fonte (ver NOTICE.md).
const PATTERNS: Record<
  Pattern,
  { messages: Message[]; how: string; cost: string }
> = {
  poll: {
    messages: [
      ['tem novidade?', true],
      ['nada novo', false],
      ['tem novidade?', true],
      ['nada novo', false],
      NEWS,
      ['tem novidade?', true],
      ['aqui está o dado', false, true],
      ['tem novidade?', true],
      ['nada novo', false],
      NEWS,
      ['tem novidade?', true],
      ['aqui está o dado', false, true],
    ],
    how: 'O cliente pergunta de tempos em tempos. A maioria das respostas vem vazia, e a novidade espera até a próxima pergunta.',
    cost: 'Painéis que atualizam de vez em quando. Custos: requisições desperdiçadas e até um intervalo de atraso; intervalos menores multiplicam a carga.',
  },
  long: {
    messages: [
      ['tem novidade? (eu espero)', true],
      ['aberta, esperando', null],
      NEWS,
      ['aqui está o dado', false, true],
      ['tem novidade?', true],
      ['aberta, esperando', null],
      NEWS,
      ['aqui está o dado', false, true],
      ['tem novidade?', true],
      ['aberta, esperando', null],
    ],
    how: 'O cliente pergunta e o servidor segura a requisição aberta até haver novidade ou estourar o tempo. O cliente pergunta de novo em seguida.',
    cost: 'Quando não há WebSockets. Custos: uma conexão presa por cliente e uma requisição nova a cada mensagem.',
  },
  sse: {
    messages: [
      ['GET /events', true],
      ['200, o fluxo fica aberto', false],
      ['uma conexão HTTP fica aberta', null],
      NEWS,
      ['event: data', false, true],
      [': comentário de keep-alive', false],
      NEWS,
      ['event: data', false, true],
    ],
    how: 'Uma requisição HTTP abre um fluxo, e o servidor escreve eventos nele conforme acontecem. O navegador reconecta sozinho.',
    cost: 'Feeds, notificações, barras de progresso e placares ao vivo. Só em um sentido: o cliente continua usando requisições comuns para enviar.',
  },
  ws: {
    messages: [
      ['GET, Upgrade: websocket', true],
      ['101 Switching Protocols', false],
      ['conexão full duplex, qualquer lado envia', null],
      NEWS,
      ['mensagem', false, true],
      ['mensagem', true],
      NEWS,
      ['mensagem', false, true],
    ],
    how: 'Uma requisição HTTP é promovida a WebSocket, uma conexão full duplex em que qualquer lado envia quando quiser, com pouquíssimo custo.',
    cost: 'Chat, jogos e edição colaborativa. Custos: servidores com estado, roteamento fixo e lógica de reconexão.',
  },
  hook: {
    messages: [
      ['registra https://you.example/hooks', true],
      ['200', false],
      NEWS,
      ['POST evento evt_1', false, true],
      ['200 OK', true],
      NEWS,
      ['POST evento evt_2', false, false, true],
      ['você estourou o tempo', null, false, true],
      ['reenvia evt_2, mesmo ID', false, true],
      ['200 OK', true],
    ],
    how: 'Em vez de você consultar um provedor, você dá a ele uma URL e ele chama você quando algo acontece, repetindo até receber 200.',
    cost: 'Pagamentos, CI e integrações entre empresas. Custos: um endpoint público, conferência de assinatura e tratamento de eventos duplicados e fora de ordem.',
  },
};

export const CommSim = () => {
  const [pattern, setPattern] = useState<Pattern>('poll');
  const { messages, how, cost } = PATTERNS[pattern];
  const hook = pattern === 'hook';

  return (
    <Sim
      title="Cinco formas de receber novidades de um servidor"
      intro="Escolha um padrão e compare as mensagens trocadas."
    >
      <Segmented
        label="Padrão"
        value={pattern}
        options={[
          ['poll', 'Short polling'],
          ['long', 'Long polling'],
          ['sse', 'Server-sent events'],
          ['ws', 'WebSocket'],
          ['hook', 'Webhook'],
        ]}
        onChange={setPattern}
      />
      <Chart
        label="Mensagens trocadas entre os dois lados"
        height={44 + messages.length * 34}
      >
        {(width) => {
          const left = Math.max(52, Math.round(width * 0.16));
          const right = width - left;
          return (
            <>
              {[
                [left, hook ? 'Seu servidor' : 'Cliente'],
                [right, hook ? 'Provedor (ex.: Stripe)' : 'Servidor'],
              ].map(([x, name]) => (
                <g key={name}>
                  <text
                    x={x}
                    y={20}
                    textAnchor="middle"
                    fontWeight={700}
                    fill="var(--site-foreground)"
                  >
                    {name}
                  </text>
                  <path
                    d={`M${x} 32V${40 + messages.length * 34}`}
                    stroke="var(--site-border-muted)"
                  />
                </g>
              ))}
              <text x={0} y={20}>
                tempo ↓
              </text>
              {messages.map(([text, toRight, news, failed], i) => {
                const y = 58 + i * 34;
                const color = failed
                  ? 'var(--sd-r)'
                  : news
                  ? 'var(--sd-b)'
                  : 'var(--site-body-muted)';
                if (toRight === null) {
                  return (
                    <text
                      key={i}
                      x={width / 2}
                      y={y - 4}
                      textAnchor="middle"
                      fontStyle="italic"
                      style={{ fill: color }}
                    >
                      {text}
                    </text>
                  );
                }
                const [from, to] = toRight ? [left, right] : [right, left];
                return (
                  <g key={i}>
                    <path
                      d={`M${from} ${y}H${to}`}
                      stroke={color}
                      strokeWidth={2}
                    />
                    <path
                      d={`M${to} ${y}l${toRight ? -10 : 10} -5v10z`}
                      fill={color}
                    />
                    <text x={width / 2} y={y - 8} textAnchor="middle">
                      {text}
                    </text>
                  </g>
                );
              })}
            </>
          );
        }}
      </Chart>
      <Note>
        <strong className="text-site-foreground">Como se comporta:</strong>{' '}
        {how}
      </Note>
      <Note>
        <strong className="text-site-foreground">
          Quando usar, e o que custa:
        </strong>{' '}
        {cost}
      </Note>
    </Sim>
  );
};
