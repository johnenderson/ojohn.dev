/*
 * Animações das fichas. Cada cena herda a anterior: `add` mostra nós e arestas,
 * `remove` esconde, `labels` troca o texto ("nome|detalhe" num nó). `flow` são
 * os passos da bolinha: "a b" em sequência, "a+b" juntos, "a<" no sentido
 * contrário.
 */
export type Node = { x: number; y: number; label: string; detail?: string };
export type Edge = { from: string; to: string; label?: string; bend?: number };

export type Scene = {
  caption: string;
  tradeoff?: boolean;
  add?: string;
  remove?: string;
  labels?: Record<string, string>;
  highlight?: string;
  cut?: string;
  flow?: string;
};

export type Video = {
  title: string;
  nodes: Record<string, Node>;
  edges: Record<string, Edge>;
  scenes: Scene[];
  // Tela estreita (340 de largura): outra posição e outra curva.
  narrow: {
    nodes: Record<string, [number, number]>;
    bends?: Record<string, [number, number]>;
    // Curvas que dividem o mesmo par de nós: rótulo em cima de cada linha.
    centered?: string[];
  };
};

// x e y são o centro do nó numa tela de 640 de largura.
const node = (x: number, y: number, label: string, detail?: string) => ({
  x,
  y,
  label,
  detail,
});
const edge = (from: string, to: string, label?: string, bend?: number) => ({
  from,
  to,
  label,
  bend,
});

export type VideoName = 'lb' | 'cache' | 'cap' | 'queues' | 'ratelimit';

export const VIDEOS: Record<VideoName, Video> = {
  lb: {
    title: 'Load balancing',
    nodes: {
      users: node(60, 170, 'Usuários'),
      lb: node(230, 170, 'Load balancer', 'health checks'),
      a: node(500, 60, 'Servidor A'),
      b: node(500, 170, 'Servidor B'),
      c: node(500, 280, 'Servidor C'),
      standby: node(230, 300, 'LB reserva', 'mesmo IP flutuante'),
    },
    edges: {
      in: edge('users', 'lb'),
      toA: edge('lb', 'a'),
      toB: edge('lb', 'b'),
      toC: edge('lb', 'c'),
      heart: edge('lb', 'standby', 'heartbeat'),
    },
    narrow: {
      nodes: {
        users: [110, 30],
        lb: [110, 140],
        a: [55, 260],
        b: [170, 260],
        c: [285, 260],
        standby: [283, 140],
      },
    },
    scenes: [
      {
        caption:
          'Toda requisição chega a um único endereço público: o do load balancer.',
        add: 'users lb in',
        flow: 'in in',
      },
      {
        caption:
          'Ele repassa cada uma a um servidor saudável. O round robin só alterna: A, depois B, depois C.',
        add: 'a b c toA toB toC',
        flow: 'in toA in toB in toC',
      },
      {
        caption:
          'Se C fica lento, o round robin continua mandando trabalho para ele. Menos conexões manda para quem tem menos requisições abertas.',
        tradeoff: true,
        labels: { c: 'Servidor C|3× mais lento' },
        highlight: 'c',
        flow: 'in toA in toB in toA in toB',
      },
      {
        caption:
          'Health checks chamam cada servidor a cada poucos segundos. Quando C para de responder, sai de rotação sem o usuário perceber.',
        labels: { c: 'Servidor C|falhou' },
        remove: 'c',
        highlight: 'c',
        flow: 'in toA in toB',
      },
      {
        caption:
          'O próprio balanceador não pode ser o ponto único de falha, então há um par em reserva dividindo um IP flutuante.',
        add: 'standby heart',
        flow: 'heart heart',
      },
    ],
  },
  cache: {
    title: 'Cache',
    nodes: {
      app: node(90, 230, 'Aplicação'),
      cache: node(320, 70, 'Cache', 'Redis'),
      db: node(550, 230, 'Banco'),
    },
    edges: {
      get: edge('app', 'cache', 'GET user:42', -40),
      hit: edge('cache', 'app', 'hit, 0,3 ms', 50),
      read: edge('app', 'db', 'miss: consulta'),
      fill: edge('app', 'cache', 'SET com TTL', -110),
    },
    narrow: {
      nodes: { app: [60, 250], cache: [170, 40], db: [280, 250] },
      bends: { get: [-110, -58], hit: [0, 0], fill: [110, 58] },
      centered: ['get', 'hit', 'fill'],
    },
    scenes: [
      {
        caption:
          'Sem cache, toda leitura é uma consulta de alguns milissegundos, e o banco vira o gargalo.',
        add: 'app db read',
        flow: 'read read<',
      },
      {
        caption:
          'No cache-aside, a aplicação olha o cache primeiro. Um acerto volta da memória em menos de um milissegundo.',
        add: 'cache get hit',
        flow: 'get hit',
      },
      {
        caption:
          'No miss, a aplicação lê o banco e guarda o resultado no cache com um tempo de vida.',
        add: 'fill',
        labels: { hit: 'miss' },
        highlight: 'read fill',
        flow: 'get hit read read< fill',
      },
      {
        caption:
          'O tráfego real se concentra nos itens populares. Com 90% de acerto, o banco vê só uma em cada dez leituras.',
        labels: { hit: 'hit, 0,3 ms' },
        flow: 'get hit get hit get hit read',
      },
      {
        caption:
          'Quando o dado muda, atualize o banco primeiro e depois apague a chave, para a próxima leitura trazer o valor novo.',
        tradeoff: true,
        labels: { get: 'DEL user:42' },
        highlight: 'get read',
        flow: 'read get',
      },
      {
        caption:
          'Proteja as chaves quentes: quando uma expira, só uma requisição recarrega enquanto as outras esperam, e os tempos de vida ganham jitter.',
        labels: { get: 'GET user:42' },
        flow: 'get hit',
      },
    ],
  },
  cap: {
    title: 'CAP e consistência',
    nodes: {
      ca: node(60, 170, 'Cliente A', 'escreve'),
      n1: node(220, 170, 'Nó 1', 'x = 1'),
      n2: node(420, 170, 'Nó 2', 'x = 1'),
      cb: node(580, 170, 'Cliente B', 'lê'),
    },
    edges: {
      w: edge('ca', 'n1'),
      rep: edge('n1', 'n2', 'replica'),
      r: edge('cb', 'n2'),
    },
    narrow: {
      nodes: { ca: [170, 30], n1: [170, 120], n2: [170, 230], cb: [170, 320] },
    },
    scenes: [
      {
        caption:
          'Duas réplicas guardam o mesmo valor. Uma escrita no nó 1 é copiada para o nó 2.',
        add: 'ca n1 n2 cb w rep r',
        labels: { n1: 'Nó 1|x = 2', n2: 'Nó 2|x = 2' },
        flow: 'w rep',
      },
      {
        caption:
          'O cliente B lê do nó 2 e recebe o valor novo. Com a rede funcionando, todos concordam.',
        flow: 'r r<',
      },
      {
        caption:
          'Agora o enlace entre eles cai. Isso é uma partição de rede, e numa rede real é questão de tempo.',
        cut: 'rep',
        labels: { rep: 'particionado' },
        highlight: 'rep',
      },
      {
        caption:
          'Um sistema consistente recusa a escrita em vez de deixar as réplicas discordarem. Correto, mas indisponível até a rede voltar.',
        tradeoff: true,
        labels: { n1: 'Nó 1|recusa' },
        highlight: 'n1',
        flow: 'w w<',
      },
      {
        caption:
          'Um sistema disponível aceita a escrita no nó 1, e o nó 2 segue respondendo o valor antigo. Disponível, mas velho.',
        tradeoff: true,
        labels: { n1: 'Nó 1|x = 3', n2: 'Nó 2|x = 2, velho' },
        highlight: 'n2',
        flow: 'w r r<',
      },
      {
        caption:
          'Quando a rede volta, as réplicas se sincronizam. Prefira consistência para dinheiro e estoque, disponibilidade para feeds e carrinhos.',
        cut: '',
        labels: { rep: 'replica', n2: 'Nó 2|x = 3' },
        flow: 'rep',
      },
    ],
  },
  queues: {
    title: 'Filas e streams',
    nodes: {
      prod: node(70, 160, 'Produtores', 'servidores web'),
      q: node(270, 160, 'Fila'),
      c1: node(540, 60, 'Consumidor 1'),
      c2: node(540, 160, 'Consumidor 2'),
      c3: node(540, 260, 'Consumidor 3'),
      dlq: node(270, 300, 'Dead letters'),
    },
    edges: {
      pq: edge('prod', 'q', 'publica'),
      q1: edge('q', 'c1'),
      q2: edge('q', 'c2'),
      q3: edge('q', 'c3'),
      qd: edge('q', 'dlq', 'após 5 falhas'),
    },
    narrow: {
      nodes: {
        prod: [100, 30],
        q: [100, 140],
        c1: [55, 260],
        c2: [170, 260],
        c3: [285, 260],
        dlq: [283, 140],
      },
    },
    scenes: [
      {
        caption:
          'Uma fila fica entre quem produz trabalho e quem o executa, para que nenhum espere pelo outro.',
        add: 'prod q pq',
        flow: 'pq pq pq',
      },
      {
        caption:
          'Os consumidores puxam mensagens no próprio ritmo e confirmam cada uma ao terminar.',
        add: 'c1 c2 q1 q2',
        flow: 'pq q1 pq q2',
      },
      {
        caption:
          'Num pico, as mensagens chegam mais rápido do que são tratadas. A fila absorve a rajada em vez de descartar.',
        labels: { q: 'Fila|backlog 12.000' },
        highlight: 'q',
        flow: 'pq+q1 pq+q2 pq pq',
      },
      {
        caption:
          'Adicione consumidores, à mão ou por autoscaling pela profundidade da fila, e o backlog escoa.',
        add: 'c3 q3',
        labels: { q: 'Fila|esvaziando' },
        flow: 'q1+q2+q3 q1+q2+q3',
      },
      {
        caption:
          'A entrega é at least once: a mesma mensagem pode chegar duas vezes. Todo consumidor precisa ser idempotente.',
        tradeoff: true,
        labels: { q: 'Fila|' },
        highlight: 'c2',
        flow: 'q2 q2',
      },
      {
        caption:
          'Uma mensagem que continua falhando vai para a dead letter queue e nunca trava as que vêm atrás.',
        add: 'dlq qd',
        flow: 'qd',
      },
    ],
  },
  ratelimit: {
    title: 'Rate limiting',
    nodes: {
      client: node(60, 170, 'Cliente'),
      gw: node(270, 170, 'API gateway', 'rate limiter'),
      redis: node(270, 300, 'Redis', 'tokens'),
      api: node(540, 170, 'Servidores'),
    },
    edges: {
      cg: edge('client', 'gw'),
      gr: edge('gw', 'redis', 'pega token'),
      ga: edge('gw', 'api', 'aceita'),
      rej: edge('gw', 'client', '429 Too Many Requests', -110),
    },
    narrow: {
      nodes: {
        client: [110, 30],
        gw: [110, 150],
        api: [110, 260],
        redis: [283, 150],
      },
      bends: { rej: [110, 0] },
    },
    scenes: [
      {
        caption:
          'O rate limiter fica no API gateway e decide, por usuário ou API key, se cada requisição passa.',
        add: 'client gw api cg ga',
        flow: 'cg ga',
      },
      {
        caption:
          'No token bucket, cada usuário tem um balde. Cada requisição tira um token, e eles voltam a uma taxa fixa.',
        add: 'redis gr',
        labels: { gw: 'API gateway|tokens: 5 de 5' },
        flow: 'cg gr ga',
      },
      {
        caption:
          'Uma rajada pode gastar o balde inteiro de uma vez. O uso normal fica ágil, ao custo de picos curtos nos servidores.',
        tradeoff: true,
        labels: { gw: 'API gateway|tokens: 0 de 5' },
        flow: 'cg ga cg ga cg ga',
      },
      {
        caption:
          'Com o balde vazio, o gateway responde 429, com um cabeçalho dizendo quando tentar de novo.',
        add: 'rej',
        highlight: 'gw',
        flow: 'cg rej',
      },
      {
        caption:
          'As contagens ficam no Redis para todos os gateways verem o mesmo, e um script atômico impede que dois gastem o último token.',
        labels: { gw: 'API gateway|tokens: 1 de 5' },
        flow: 'cg gr gr< ga',
      },
    ],
  },
};
