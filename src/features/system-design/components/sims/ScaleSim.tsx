'use client';

import { useEffect, useState } from 'react';

import { useWidth } from './chart';
import { Button, Note, Row, Segmented, Sim } from './kit';

// Títulos, explicações e diagrama próprios: na fonte, eles vêm do script.
const STEPS = [
  [
    'Um servidor faz tudo',
    'É o jeito mais rápido de publicar: aplicação, banco e arquivos na mesma máquina, com o DNS apontando para ela.',
    'Se a máquina cai, cai tudo. Uma máquina maior adia o problema, mas tem teto e continua sem failover.',
  ],
  [
    'Separar o banco',
    'Web e dados passam a crescer separados, e o banco pode ser escolhido para o tipo de consulta.',
    'Cada consulta ganha uma ida e volta na rede, e agora há dois pontos únicos de falha.',
  ],
  [
    'Load balancer e mais servidores web',
    'O balanceador reparte as requisições e deixa de enviar para quem falha no health check. Crescer vira adicionar máquina.',
    'O banco é o próximo ponto único de falha, e sessão guardada na memória de um servidor se perde quando a requisição cai em outro.',
  ],
  [
    'Replicar o banco',
    'Lê-se muito mais do que se escreve: o primário recebe as escritas, e as réplicas atendem leituras e assumem se ele cair.',
    'A réplica atrasa. Quem acabou de gravar precisa ler do primário.',
  ],
  [
    'Colocar um cache',
    'Os dados mais pedidos saem da memória em menos de um milissegundo, sem tocar no banco.',
    'Dado velho, invalidação para acertar e um cache frio depois de reiniciar.',
  ],
  [
    'Arquivos estáticos na CDN',
    'Imagens, vídeo, JavaScript e CSS saem de um ponto perto de cada pessoa, e o tráfego nos seus servidores cai muito.',
    'Conta da CDN e invalidação quando o arquivo muda; versionar o nome do arquivo resolve a maior parte.',
  ],
  [
    'Web sem estado',
    'A sessão sai da memória do servidor para um armazenamento compartilhado: qualquer servidor atende qualquer requisição.',
    'Toda requisição lê a sessão pela rede, então esse armazenamento precisa ser rápido e redundante.',
  ],
  [
    'Trabalho lento numa fila',
    'E-mail, redimensionar imagem, fan-out: o web publica uma tarefa e responde na hora; os workers consomem no próprio ritmo.',
    'O trabalho termina depois, e a mensagem pode chegar duas vezes: os workers precisam ser idempotentes.',
  ],
  [
    'Sharding do banco',
    'Quando escrita ou volume não cabem num primário, as linhas são divididas por uma chave, como o id do usuário.',
    'Join e transação entre shards ficam difíceis, uma chave quente sobrecarrega um deles, e mudar a quantidade exige consistent hashing ou um diretório.',
  ],
] as const;

// id, x, y, rótulo, do passo, até o passo
const NODES = [
  ['users', 10, 150, 'Usuários', 0, 8],
  ['cdn', 170, 30, 'CDN', 5, 8],
  ['lb', 170, 150, 'Load balancer', 2, 8],
  ['one', 330, 150, 'Web + banco', 0, 0],
  ['web', 330, 150, 'Web', 1, 1],
  ['web1', 330, 100, 'Web 1', 2, 8],
  ['web2', 330, 200, 'Web 2', 2, 8],
  ['cache', 490, 30, 'Cache', 4, 8],
  ['db', 650, 150, 'Banco', 1, 2],
  ['primary', 650, 90, 'Primário', 3, 7],
  ['replica', 650, 170, 'Réplicas', 3, 7],
  ['s1', 650, 80, 'Shard 1', 8, 8],
  ['s2', 650, 145, 'Shard 2', 8, 8],
  ['s3', 650, 210, 'Shard 3', 8, 8],
  ['session', 170, 290, 'Sessões', 6, 8],
  ['queue', 490, 290, 'Fila', 7, 8],
  ['workers', 650, 290, 'Workers', 7, 8],
] as const;

type Id = (typeof NODES)[number][0];

// origem, destino, do passo, até o passo
const EDGES: [Id, Id, number, number][] = [
  ['users', 'one', 0, 0],
  ['users', 'web', 1, 1],
  ['web', 'db', 1, 1],
  ['users', 'lb', 2, 8],
  ['lb', 'web1', 2, 8],
  ['lb', 'web2', 2, 8],
  ['web1', 'db', 2, 2],
  ['web2', 'db', 2, 2],
  ['web1', 'primary', 3, 7],
  ['web2', 'replica', 3, 7],
  ['web1', 'cache', 4, 8],
  ['users', 'cdn', 5, 8],
  ['web2', 'session', 6, 8],
  ['web2', 'queue', 7, 8],
  ['queue', 'workers', 7, 8],
  ['web1', 's1', 8, 8],
  ['web1', 's2', 8, 8],
  ['web2', 's3', 8, 8],
];

// Posições em tela estreita, em três colunas. Os apoios ficam acima dos
// servidores web, para nenhuma ligação com o banco atravessar uma caixa.
const NARROW: Record<Id, [number, number]> = {
  cdn: [0, 0],
  users: [110, 0],
  workers: [220, 0],
  cache: [0, 70],
  lb: [110, 70],
  one: [110, 70],
  web: [110, 70],
  queue: [220, 70],
  web1: [0, 150],
  web2: [110, 150],
  session: [220, 150],
  db: [55, 240],
  primary: [0, 240],
  replica: [110, 240],
  s1: [0, 240],
  s2: [110, 240],
  s3: [220, 240],
};

export const ScaleSim = () => {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [diagram, width] = useWidth();
  const [title, why, cost] = STEPS[step];
  const last = STEPS.length - 1;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (step >= last) setPlaying(false);
      else setStep(step + 1);
    }, 2800);
    return () => clearTimeout(timer);
  }, [playing, step, last]);

  const go = (next: number) => {
    setPlaying(false);
    setStep(Math.max(0, Math.min(last, next)));
  };
  const visible = (from: number, to: number) => from <= step && step <= to;

  const narrow = width < 600;
  const size = narrow ? 100 : 120;
  const position = ([id, x, y]: (typeof NODES)[number]) =>
    narrow ? NARROW[id] : ([x, y] as const);
  const shown = NODES.filter(([, , , , from, to]) => visible(from, to));
  const center = (id: Id) => {
    const [x, y] = position(NODES.find(([node]) => node === id)!);
    return [x + size / 2, y + 22];
  };
  // O quadro acompanha o que já apareceu, sem sobra acima e abaixo.
  const tops = shown.map((node) => position(node)[1]);
  const top = Math.min(...tops) - 4;
  const height = Math.max(...tops) + 52 - top;
  const canvas = narrow ? 322 : 780;

  return (
    <Sim
      title="De um servidor a milhões de usuários"
      intro="Avance passo a passo e veja o que cada mudança resolve e o que ela custa."
    >
      <div
        className="flex flex-col gap-3"
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') go(step + 1);
          if (event.key === 'ArrowLeft') go(step - 1);
        }}
      >
        <Row>
          <Button disabled={step === 0} onClick={() => go(step - 1)}>
            Voltar
          </Button>
          <Button primary disabled={step === last} onClick={() => go(step + 1)}>
            Próximo passo
          </Button>
          <Button
            onClick={() => {
              if (!playing && step === last) setStep(0);
              setPlaying(!playing);
            }}
          >
            {playing ? 'Pausar' : 'Tocar tudo'}
          </Button>
        </Row>
        <Segmented
          label="Ir para o passo"
          value={step}
          options={STEPS.map((_, i): [number, string] => [i, String(i)])}
          onChange={go}
        />
      </div>
      <div ref={diagram}>
        <svg
          viewBox={`-1 ${top} ${canvas} ${height}`}
          role="img"
          aria-label={`Arquitetura no passo ${step}: ${title}`}
          className="mx-auto block w-full text-sm"
          style={{ maxWidth: canvas }}
        >
          {EDGES.filter(([, , from, to]) => visible(from, to)).map(
            ([a, b, from]) => {
              const [x1, y1] = center(a);
              const [x2, y2] = center(b);
              return (
                <path
                  key={`${a}-${b}`}
                  d={`M${x1} ${y1}L${x2} ${y2}`}
                  stroke={
                    from === step && step
                      ? 'var(--sd-b)'
                      : 'var(--site-body-muted)'
                  }
                  strokeWidth={from === step && step ? 2.5 : 1}
                />
              );
            },
          )}
          {shown.map((node) => {
            const [id, , , label, from] = node;
            const [x, y] = position(node);
            return (
              <g key={id}>
                <rect
                  x={x}
                  y={y}
                  width={size}
                  height={44}
                  rx={6}
                  fill="var(--site-background)"
                  stroke={
                    from === step && step
                      ? 'var(--sd-b)'
                      : 'var(--site-body-muted)'
                  }
                  strokeWidth={from === step && step ? 2.5 : 1}
                />
                <text
                  x={x + size / 2}
                  y={y + 27}
                  textAnchor="middle"
                  fontSize={narrow ? 13 : 14}
                  fill="var(--site-foreground)"
                >
                  {label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <p className="m-0 font-mono text-xs tracking-wider uppercase">
        Passo {step} de {last}
      </p>
      <p className="m-0 font-bold text-site-foreground">{title}</p>
      <Note live={!playing}>
        <strong className="text-site-foreground">Por que:</strong> {why}
      </Note>
      <Note live={!playing}>
        <strong className="text-site-foreground">O que custa:</strong> {cost}
      </Note>
    </Sim>
  );
};
