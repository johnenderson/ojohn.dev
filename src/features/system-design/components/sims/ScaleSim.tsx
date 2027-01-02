'use client';

import { useEffect, useState } from 'react';

import { useWidth } from './chart';
import { Button, Note, Row, Segmented, Sim } from './kit';

// Passos, rótulos e legenda traduzidos do script da fonte (ver NOTICE.md).
const STEPS = [
  [
    'Um servidor faz tudo',
    'O jeito mais rápido de publicar. O DNS devolve o endereço IP do servidor, e os navegadores falam direto com ele. Aplicação web, banco e arquivos enviados dividem a mesma máquina.',
    'Um ponto único de falha, e vai faltar CPU, memória ou disco. Uma máquina maior (escalar na vertical) ganha tempo, mas tem um teto rígido e continua sem failover.',
  ],
  [
    'Separar o banco',
    'A camada web e a de dados passam a escalar de forma independente, e você pode escolher o banco certo: relacional para joins e transações, chave-valor ou documento para buscas simples em escala enorme.',
    'Um salto de rede a mais por consulta, cerca de meio milissegundo dentro de um data center. As duas caixas continuam sendo pontos únicos de falha.',
  ],
  [
    'Adicionar um load balancer e mais servidores web',
    'Os usuários chegam ao IP público do balanceador, e ele espalha as requisições entre servidores web numa rede privada. Quando um servidor falha no health check, o tráfego vai para os outros. Ganhar capacidade é adicionar servidores.',
    'O banco agora é o ponto único de falha evidente. E um servidor que guarda dados de sessão na própria memória quebra quando a próxima requisição do usuário cai em outro.',
  ],
  [
    'Replicar o banco',
    'A maioria das aplicações lê muito mais do que escreve. O primário recebe todas as escritas; as réplicas copiam o log dele e atendem leituras. Se o primário cair, uma réplica é promovida.',
    'Atraso de replicação: uma leitura logo depois de uma escrita pode devolver dado velho. Leia do primário as suas próprias escritas recentes quando isso importar.',
  ],
  [
    'Adicionar um cache',
    'Os dados quentes vêm da memória em menos de um milissegundo, em vez de uma consulta ao banco. Com cache-aside, o servidor lê o cache primeiro e, no miss, lê o banco e guarda o resultado com um TTL.',
    'Dado velho, bugs de invalidação e um cache frio depois de reiniciar. Planeje o descarte (LRU) e proteja contra stampedes quando uma chave quente expira.',
  ],
  [
    'Servir arquivos estáticos por uma CDN',
    'Imagens, vídeo, JavaScript e CSS vêm de servidores de borda perto de cada usuário. A latência cai e o tráfego nos seus servidores despenca.',
    'A conta da CDN, e a invalidação quando os arquivos mudam. Ponha uma versão no nome do arquivo (app.3f9a.js) em vez de expurgar.',
  ],
  [
    'Tornar a camada web sem estado',
    'Os dados de sessão saem da memória do servidor para um armazenamento compartilhado. Qualquer servidor passa a atender qualquer requisição, então autoscaling e rolling deploys viram rotina.',
    'Toda requisição lê o estado da sessão pela rede, então o armazenamento compartilhado precisa ser rápido e altamente disponível.',
  ],
  [
    'Mover o trabalho lento para uma fila',
    'Enviar e-mail, redimensionar imagens, fazer fan-out de posts: o servidor web publica uma tarefa e responde na hora. Os workers consomem no próprio ritmo, e as rajadas esperam na fila em vez de estourar o tempo.',
    'O trabalho termina mais tarde, e as mensagens podem ser entregues duas vezes. Os workers precisam ser idempotentes, e você precisa vigiar o atraso da fila.',
  ],
  [
    'Fazer sharding do banco',
    'Quando as escritas ou o volume de dados não cabem num primário, divida as linhas entre shards por uma shard key, como user_id. Cada shard é um primário com as próprias réplicas.',
    'Joins e transações entre shards ficam difíceis, uma chave quente (uma celebridade) pode sobrecarregar um shard, e mudar a quantidade de shards exige consistent hashing ou um diretório de busca. Além disso: vários data centers com geo DNS, e métricas, logs e alertas em todo lugar.',
  ],
] as const;

// id, x, y, rótulo, do passo, até o passo
const NODES = [
  ['dns', 10, 30, 'DNS', 0, 8],
  ['users', 10, 150, 'Usuários', 0, 8],
  ['cdn', 170, 30, 'CDN', 5, 8],
  ['lb', 170, 150, 'Load balancer', 2, 8],
  ['one', 330, 150, 'Servidor único', 0, 0],
  ['web', 330, 150, 'Servidor web', 1, 1],
  ['web1', 330, 100, 'Web 1', 2, 8],
  ['web2', 330, 200, 'Web 2', 2, 8],
  ['cache', 490, 30, 'Cache', 4, 8],
  ['db', 650, 150, 'Banco', 1, 2],
  ['primary', 650, 90, 'Primário', 3, 7],
  ['replica', 650, 170, 'Réplicas ×2', 3, 7],
  ['s1', 650, 80, 'Shard 1', 8, 8],
  ['s2', 650, 145, 'Shard 2', 8, 8],
  ['s3', 650, 210, 'Shard 3', 8, 8],
  ['session', 170, 290, 'Sessões', 6, 8],
  ['queue', 490, 290, 'Fila de tarefas', 7, 8],
  ['workers', 650, 290, 'Workers', 7, 8],
] as const;

type Id = (typeof NODES)[number][0];

// Segunda linha de cada caixa.
const SUB: Partial<Record<Id, string>> = {
  dns: 'nome → IP',
  users: 'web e celular',
  cdn: 'na borda',
  lb: 'IP público',
  one: 'app + DB + arquivos',
  web1: 'IP privado',
  web2: 'IP privado',
  cache: 'em memória',
  db: 'uma instância',
  primary: 'só escritas',
  replica: 'leituras',
  s1: 'user_id % 3 = 0',
  s2: 'user_id % 3 = 1',
  s3: 'user_id % 3 = 2',
  session: 'compartilhado',
  workers: 'e-mail, miniaturas',
};

// Nome de cada ligação, mostrado só na tela larga.
const LABELS: Record<string, string> = {
  'users-dns': 'consulta',
  'users-one': 'HTTP',
  'users-web': 'HTTP',
  'web-db': 'SQL',
  'users-lb': 'HTTPS',
  'web1-db': 'SQL',
  'web1-primary': 'escritas',
  'web2-replica': 'leituras',
  'primary-replica': 'replica',
  'web1-cache': 'lê primeiro',
  'users-cdn': 'estáticos',
  'web2-session': 'sessões',
  'web2-queue': 'publica tarefa',
  'web1-s1': 'por user_id',
};

// origem, destino, do passo, até o passo
const EDGES: [Id, Id, number, number][] = [
  ['users', 'dns', 0, 8],
  ['primary', 'replica', 3, 7],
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
  dns: [110, -70],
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

type Box = { x: number; y: number; w: number };

// Cada caixa tem a forma que a legenda dá ao tipo do componente.
const CLIENTS: Id[] = ['users'];
const EXTERNAL: Id[] = ['dns', 'cdn'];
const STORES: Id[] = [
  'db',
  'primary',
  'replica',
  's1',
  's2',
  's3',
  'cache',
  'session',
];
// Apoios acima ou abaixo: a ligação sai na vertical.
const ASIDE: Id[] = ['cdn', 'cache', 'session', 'queue'];
const ASYNC = ['primary-replica', 'web2-queue', 'queue-workers'];
const H = 48;

/*
 * Caminho em ângulos retos, da borda de uma caixa à da outra, e o ponto do
 * rótulo. Na tela estreita as diagonais saem sempre na vertical, para não
 * atravessar as caixas vizinhas.
 */
const route = (
  a: Box,
  b: Box,
  vertical: boolean,
  shift: number,
  bend = 0,
): { d: string; x: number; y: number; anchor: 'start' | 'middle' | 'end' } => {
  const ax = a.x + a.w * shift;
  const bx = b.x + b.w / 2;
  const right = b.x > a.x;
  const down = b.y > a.y;
  const ay = a.y + H / 2;
  const by = b.y + H / 2;
  if (a.y === b.y) {
    const x1 = right ? a.x + a.w : a.x;
    const x2 = right ? b.x : b.x + b.w;
    return {
      d: `M${x1} ${ay}H${x2}`,
      x: (x1 + x2) / 2,
      y: ay - 5,
      anchor: 'middle',
    };
  }
  const y1 = down ? a.y + H : a.y;
  const y2 = down ? b.y : b.y + H;
  if (a.x === b.x) {
    const x = a.x + a.w / 2;
    return {
      d: `M${x} ${y1}V${y2}`,
      x: x + 6,
      y: (y1 + y2) / 2 + 3,
      anchor: 'start',
    };
  }
  if (vertical) {
    const mid = (y1 + y2) / 2 + bend;
    return {
      d: `M${ax} ${y1}V${mid}H${bx}V${y2}`,
      x: (ax + bx) / 2,
      y: mid - 5,
      anchor: 'middle',
    };
  }
  const x1 = right ? a.x + a.w : a.x;
  const x2 = right ? b.x : b.x + b.w;
  const mid = (x1 + x2) / 2;
  return {
    d: `M${x1} ${ay}H${mid}V${by}H${x2}`,
    x: (mid + x2) / 2,
    y: by - 5,
    anchor: 'middle',
  };
};

const NodeShape = ({
  id,
  x,
  y,
  w,
  fresh,
}: Box & { id: Id; fresh: boolean }) => {
  const paint = {
    fill: fresh
      ? 'color-mix(in srgb, var(--sd-b) 16%, var(--site-background))'
      : 'var(--site-background)',
    stroke: fresh ? 'var(--sd-b)' : 'var(--site-body-muted)',
    strokeWidth: fresh ? 2 : 1,
  };
  if (STORES.includes(id)) {
    return (
      <>
        <path
          d={`M${x} ${y + 6}v${H - 12}c0 8 ${w} 8 ${w} 0v${12 - H}`}
          {...paint}
        />
        <ellipse cx={x + w / 2} cy={y + 6} rx={w / 2} ry={5} {...paint} />
      </>
    );
  }
  return (
    <>
      <rect
        x={x}
        y={y}
        width={w}
        height={H}
        rx={CLIENTS.includes(id) ? 18 : 4}
        strokeDasharray={EXTERNAL.includes(id) ? '5 4' : undefined}
        {...paint}
      />
      {id === 'queue' ? (
        <path
          d={`M${x + w - 14} ${y}v${H}M${x + w - 7} ${y}v${H}`}
          fill="none"
          stroke={paint.stroke}
        />
      ) : null}
    </>
  );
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
  const box = (id: Id): Box => {
    const [x, y] = position(NODES.find(([node]) => node === id)!);
    return { x, y, w: size };
  };
  const edges = EDGES.filter(([, , from, to]) => visible(from, to)).map(
    ([a, b, from]) => {
      const key = `${a}-${b}`;
      const fresh = from === step && step > 0;
      const aside = ASIDE.includes(b);
      // Saídas deslocadas para uma ligação não correr por cima da outra.
      let shift = key === 'users-cdn' ? 0.75 : 0.5;
      if (narrow && key === 'web1-cache') shift = 0.3;
      if (narrow && key === 'web2-queue') shift = 0.7;
      const path = route(
        box(a),
        box(b),
        narrow || aside,
        shift,
        narrow ? (aside ? -5 : 5) : 0,
      );
      // O rótulo do DNS vai à esquerda, longe da ligação com a CDN.
      if (key === 'users-dns') {
        path.x -= 12;
        path.anchor = 'end';
      }
      return { key, fresh, label: LABELS[key], ...path };
    },
  );
  // O quadro acompanha o que já apareceu, sem sobra acima e abaixo.
  const tops = shown.map((node) => position(node)[1]);
  const top = Math.min(...tops) - 4;
  const height = Math.max(...tops) + H + 8 - top;
  const canvas = narrow ? 322 : 780;
  // Em tela larga o desenho pode crescer um pouco além da própria medida.
  const maxWidth = narrow ? canvas : 940;

  return (
    <Sim
      title="De um servidor a milhões de usuários"
      intro="Avance passo a passo e veja o que cada mudança resolve e o que ela custa."
    >
      <div
        className="flex flex-wrap items-center gap-x-6 gap-y-3"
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
          chips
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
          style={{ maxWidth }}
        >
          <defs>
            {['--site-body-muted', '--sd-b'].map((color) => (
              <marker
                key={color}
                id={`sd-scale${color}`}
                viewBox="0 0 8 8"
                refX="8"
                refY="4"
                markerWidth="8"
                markerHeight="8"
                markerUnits="userSpaceOnUse"
                orient="auto"
              >
                <path d="M0 0L8 4L0 8Z" fill={`var(${color})`} />
              </marker>
            ))}
          </defs>
          {edges.map(({ key, d, fresh }) => {
            const color = fresh ? '--sd-b' : '--site-body-muted';
            return (
              <path
                key={key}
                d={d}
                fill="none"
                stroke={`var(${color})`}
                strokeWidth={fresh ? 2 : 1}
                strokeDasharray={ASYNC.includes(key) ? '5 4' : undefined}
                markerEnd={`url(#sd-scale${color})`}
              />
            );
          })}
          {shown.map((node) => {
            const [id, , , label, from] = node;
            const [x, y] = position(node);
            // A fila tem as barras à direita: o texto recua.
            const middle = x + (id === 'queue' ? size - 14 : size) / 2;
            return (
              <g key={id}>
                <NodeShape
                  id={id}
                  x={x}
                  y={y}
                  w={size}
                  fresh={from === step && step > 0}
                />
                <text
                  x={middle}
                  y={y + (SUB[id] ? 24 : 30)}
                  textAnchor="middle"
                  fontSize={narrow ? 12 : 13}
                  fontWeight={600}
                  fill="var(--site-foreground)"
                >
                  {label}
                </text>
                {SUB[id] ? (
                  <text
                    x={middle}
                    y={y + 39}
                    textAnchor="middle"
                    fontSize={10}
                    fill="var(--site-body-muted)"
                  >
                    {/* a sessão e os servidores mudam de nome no passo 6 */}
                    {(id === 'web1' || id === 'web2') && step >= 6
                      ? 'sem estado'
                      : SUB[id]}
                  </text>
                ) : null}
              </g>
            );
          })}
          {!narrow &&
            edges.map(({ key, label, fresh, x, y, anchor }) =>
              label ? (
                <text
                  key={key}
                  x={x}
                  y={y}
                  textAnchor={anchor}
                  fontSize={10}
                  fill={fresh ? 'var(--sd-b)' : 'var(--site-body-muted)'}
                  stroke="var(--site-card)"
                  strokeWidth={3}
                  paintOrder="stroke"
                >
                  {label}
                </text>
              ) : null,
            )}
        </svg>
      </div>
      <div className="border-t border-site-border-muted pt-3">
        <p className="m-0 font-mono text-xs tracking-wider text-site-body-muted uppercase">
          Passo {step} de {last}
        </p>
        <p className="m-0 mt-1 text-lg font-bold text-site-foreground">
          {title}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          ['Por que este passo', why],
          ['O que custa', cost],
        ].map(([heading, text]) => (
          <div key={heading} className="flex flex-col gap-1">
            <p className="m-0 font-mono text-xs tracking-wider text-site-body-muted uppercase">
              {heading}
            </p>
            <Note live={!playing}>{text}</Note>
          </div>
        ))}
      </div>
    </Sim>
  );
};
