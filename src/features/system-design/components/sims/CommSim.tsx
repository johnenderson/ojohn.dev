'use client';

import { useState } from 'react';

import { Chart } from './chart';
import { Note, Segmented, Sim } from './kit';

type Pattern = 'poll' | 'long' | 'sse' | 'ws' | 'hook';
// [texto, vai da esquerda para a direita?, destaque: traz novidade?]
type Message = [string, boolean, boolean?];

// Sequências e explicações próprias: na fonte, estes textos vêm do script.
const PATTERNS: Record<
  Pattern,
  { messages: Message[]; how: string; cost: string }
> = {
  poll: {
    messages: [
      ['tem novidade?', true],
      ['não', false],
      ['tem novidade?', true],
      ['não', false],
      ['tem novidade?', true],
      ['sim, aqui está', false, true],
    ],
    how: 'O cliente pergunta de tempos em tempos. Quase toda resposta vem vazia, e a novidade espera até a próxima pergunta.',
    cost: 'Painéis que atualizam de vez em quando. Custa requisições desperdiçadas e até um intervalo de atraso; intervalo menor multiplica a carga.',
  },
  long: {
    messages: [
      ['tem novidade? (eu espero)', true],
      ['… servidor segura a resposta …', false],
      ['aqui está', false, true],
      ['tem novidade? (eu espero)', true],
      ['… segura de novo …', false],
      ['aqui está', false, true],
    ],
    how: 'O servidor segura a requisição até ter novidade ou estourar o tempo, e o cliente pergunta de novo em seguida.',
    cost: 'Quando não dá para usar WebSocket. Custa uma conexão presa por cliente e uma requisição nova a cada mensagem.',
  },
  sse: {
    messages: [
      ['GET /eventos', true],
      ['200, o fluxo fica aberto', false],
      ['evento', false, true],
      ['evento', false, true],
      ['sinal de vida', false],
      ['evento', false, true],
    ],
    how: 'Uma requisição HTTP abre um fluxo, e o servidor escreve eventos nele quando acontecem. O navegador reconecta sozinho.',
    cost: 'Feeds, notificações, progresso, placares. Só vai do servidor para o cliente: para enviar, usa requisições comuns.',
  },
  ws: {
    messages: [
      ['GET com Upgrade: websocket', true],
      ['101 Switching Protocols', false],
      ['mensagem', false, true],
      ['mensagem', true, true],
      ['mensagem', true, true],
      ['mensagem', false, true],
    ],
    how: 'A requisição HTTP vira uma conexão nos dois sentidos, em que cada lado envia quando quiser, com pouco custo por mensagem.',
    cost: 'Chat, jogos, edição colaborativa. Custa servidores com estado, roteamento fixo e lógica de reconexão.',
  },
  hook: {
    messages: [
      ['registra a sua URL', true],
      ['200', false],
      ['POST evento 1', false, true],
      ['200 OK', true],
      ['POST evento 2 (você não responde)', false, true],
      ['reenvio do evento 2, mesmo ID', false, true],
    ],
    how: 'Em vez de você perguntar, o provedor chama a sua URL quando algo acontece e repete até receber 200.',
    cost: 'Pagamentos, CI, integrações entre empresas. Custa um endpoint público, conferir assinatura e tratar eventos repetidos e fora de ordem.',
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
      <Chart label="Mensagens trocadas entre os dois lados" height={330}>
        {(width) => {
          const left = Math.max(52, Math.round(width * 0.16));
          const right = width - left;
          return (
            <>
              {[
                [left, hook ? 'Seu servidor' : 'Cliente'],
                [right, hook ? 'Provedor' : 'Servidor'],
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
                  <path d={`M${x} 32V320`} stroke="var(--site-border-muted)" />
                </g>
              ))}
              {messages.map(([text, toRight, news], i) => {
                const y = 66 + i * 46;
                const color = news ? 'var(--sd-b)' : 'var(--site-body-muted)';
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
