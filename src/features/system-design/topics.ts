import extra0 from './content/anatomia-de-uma-requisicao.mdx?raw';
import topic12 from './content/batch-e-stream.mdx?raw';
import topic4 from './content/cache.mdx?raw';
import extra3 from './content/carga-e-filas.mdx?raw';
import topic5 from './content/consistencia-cap.mdx?raw';
import topic6 from './content/consistent-hashing.mdx?raw';
import extra8 from './content/conta-de-padaria.mdx?raw';
import extra10 from './content/de-um-servidor-a-milhoes.mdx?raw';
import topic14 from './content/deploy-seguro.mdx?raw';
import topic8 from './content/design-de-api.mdx?raw';
import extra2 from './content/disponibilidade.mdx?raw';
import topic7 from './content/estruturas-probabilisticas.mdx?raw';
import topic10 from './content/eventos.mdx?raw';
import topic9 from './content/filas-e-streams.mdx?raw';
import extra13 from './content/glossario.mdx?raw';
import topic15 from './content/identidade-e-segredos.mdx?raw';
import extra1 from './content/latencia-e-percentis.mdx?raw';
import topic2 from './content/load-balancing.mdx?raw';
import topic11 from './content/microsservicos.mdx?raw';
import extra4 from './content/modelos-de-dados.mdx?raw';
import extra9 from './content/numeros-de-latencia.mdx?raw';
import topic13 from './content/observabilidade.mdx?raw';
import extra5 from './content/padroes-de-comunicacao.mdx?raw';
import topic3 from './content/performance-de-banco.mdx?raw';
import extra12 from './content/perguntas-frequentes.mdx?raw';
import extra7 from './content/plano-de-45-minutos.mdx?raw';
import topic1 from './content/rate-limiting.mdx?raw';
import extra11 from './content/tabela-de-tradeoffs.mdx?raw';
import topic0 from './content/tolerancia-a-falhas.mdx?raw';
import extra6 from './content/unidades-e-tamanhos.mdx?raw';

// Fichas de consulta de /system-design, na ordem dos Building Blocks do System
// Design Casebook. A seção é publicada mas escondida: sem link no menu, fora do
// sitemap e com noindex.
export type Topic = {
  slug: string;
  /** Número do bloco no Casebook. */
  origin: string;
  title: string;
  summary: string;
  level: 'Básico' | 'Intermediário' | 'Avançado' | 'Misto';
  /** Parte do Casebook. */
  part: 'Fundamentos' | 'Método' | 'Escala' | 'Blocos' | 'Revisão';
  /** Âncora do bloco no Casebook. */
  source: string;
  content: string;
};

export const TOPICS: Topic[] = [
  {
    slug: 'glossario',
    origin: 'I.1',
    title: 'Glossário',
    summary: 'Os termos básicos de toda conversa de design.',
    level: 'Básico',
    part: 'Fundamentos',
    source: 'glossary',
    content: extra13,
  },
  {
    slug: 'anatomia-de-uma-requisicao',
    origin: 'I.2',
    title: 'Anatomia de uma requisição',
    summary: 'DNS, handshakes e idas e voltas antes do primeiro byte.',
    level: 'Básico',
    part: 'Fundamentos',
    source: 'f-request',
    content: extra0,
  },
  {
    slug: 'latencia-e-percentis',
    origin: 'I.3',
    title: 'Latência, throughput e percentis',
    summary: 'Por que a média engana e a cauda importa.',
    level: 'Básico',
    part: 'Fundamentos',
    source: 'f-latency',
    content: extra1,
  },
  {
    slug: 'disponibilidade',
    origin: 'I.4',
    title: 'Disponibilidade e os noves',
    summary: 'Noves, tempo fora do ar, correntes e cópias.',
    level: 'Básico',
    part: 'Fundamentos',
    source: 'f-avail',
    content: extra2,
  },
  {
    slug: 'carga-e-filas',
    origin: 'I.5',
    title: 'Carga, utilização e filas',
    summary: 'O taco de hóquei e a lei de Little.',
    level: 'Intermediário',
    part: 'Fundamentos',
    source: 'f-load',
    content: extra3,
  },
  {
    slug: 'modelos-de-dados',
    origin: 'I.6',
    title: 'Modelos de dados e armazenamento',
    summary: 'Seis formatos de dado e três tipos de armazenamento.',
    level: 'Básico',
    part: 'Fundamentos',
    source: 'f-data',
    content: extra4,
  },
  {
    slug: 'padroes-de-comunicacao',
    origin: 'I.7',
    title: 'Padrões de comunicação',
    summary: 'Polling, SSE, WebSocket e webhook.',
    level: 'Básico',
    part: 'Fundamentos',
    source: 'f-comm',
    content: extra5,
  },
  {
    slug: 'unidades-e-tamanhos',
    origin: 'I.8',
    title: 'Unidades, tamanhos e tempos de transferência',
    summary: 'Os números para saber de cor.',
    level: 'Básico',
    part: 'Fundamentos',
    source: 'f-units',
    content: extra6,
  },
  {
    slug: 'plano-de-45-minutos',
    origin: 'II.1',
    title: 'O plano de 45 minutos',
    summary: 'Os cinco movimentos de uma entrevista.',
    level: 'Básico',
    part: 'Método',
    source: 'plan',
    content: extra7,
  },
  {
    slug: 'conta-de-padaria',
    origin: 'II.2',
    title: 'Conta de padaria',
    summary: 'Estimar QPS, armazenamento e banda.',
    level: 'Básico',
    part: 'Método',
    source: 'estimate',
    content: extra8,
  },
  {
    slug: 'numeros-de-latencia',
    origin: 'II.3',
    title: 'Números de latência',
    summary: 'As proporções que decidem o desenho.',
    level: 'Básico',
    part: 'Método',
    source: 'latency',
    content: extra9,
  },
  {
    slug: 'de-um-servidor-a-milhoes',
    origin: 'III.1',
    title: 'De um servidor a milhões de usuários',
    summary: 'Nove mudanças, cada uma com o seu custo.',
    level: 'Básico',
    part: 'Escala',
    source: 'scale',
    content: extra10,
  },
  {
    slug: 'load-balancing',
    origin: 'IV.1',
    title: 'Load balancing',
    summary: 'Distribuir carga entre instâncias saudáveis.',
    level: 'Básico',
    part: 'Blocos',
    source: 'lb',
    content: topic2,
  },
  {
    slug: 'cache',
    origin: 'IV.2',
    title: 'Cache',
    summary: 'Cache-aside, invalidação, TTL e stampede.',
    level: 'Básico',
    part: 'Blocos',
    source: 'cache',
    content: topic4,
  },
  {
    slug: 'consistent-hashing',
    origin: 'IV.3',
    title: 'Consistent hashing',
    summary: 'Repartir chaves entre nós que entram e saem.',
    level: 'Intermediário',
    part: 'Blocos',
    source: 'hashing',
    content: topic6,
  },
  {
    slug: 'consistencia-cap',
    origin: 'IV.4',
    title: 'Consistência e CAP',
    summary: 'Quão velho o dado pode estar.',
    level: 'Intermediário',
    part: 'Blocos',
    source: 'cap',
    content: topic5,
  },
  {
    slug: 'filas-e-streams',
    origin: 'IV.5',
    title: 'Filas e streams',
    summary: 'Kafka, duplicatas, ordem e descarte.',
    level: 'Intermediário',
    part: 'Blocos',
    source: 'queues',
    content: topic9,
  },
  {
    slug: 'rate-limiting',
    origin: 'IV.6',
    title: 'Rate limiting',
    summary: 'Limitar requisições sem punir o uso legítimo.',
    level: 'Intermediário',
    part: 'Blocos',
    source: 'ratelimit',
    content: topic1,
  },
  {
    slug: 'tolerancia-a-falhas',
    origin: 'IV.7',
    title: 'Tolerância a falhas',
    summary: 'Timeout, retry, circuit breaker e bulkhead.',
    level: 'Intermediário',
    part: 'Blocos',
    source: 'faults',
    content: topic0,
  },
  {
    slug: 'design-de-api',
    origin: 'IV.8',
    title: 'Design de API',
    summary: 'Contratos, idempotência, paginação e erros.',
    level: 'Básico',
    part: 'Blocos',
    source: 'api',
    content: topic8,
  },
  {
    slug: 'observabilidade',
    origin: 'IV.9',
    title: 'Observabilidade',
    summary: 'Métricas, logs e traces.',
    level: 'Básico',
    part: 'Blocos',
    source: 'observe',
    content: topic13,
  },
  {
    slug: 'eventos',
    origin: 'IV.10',
    title: 'Arquitetura de eventos',
    summary: 'Outbox, saga, event sourcing e CQRS.',
    level: 'Avançado',
    part: 'Blocos',
    source: 'events',
    content: topic10,
  },
  {
    slug: 'microsservicos',
    origin: 'IV.11',
    title: 'Microsserviços',
    summary: 'Quando separar e como migrar.',
    level: 'Intermediário',
    part: 'Blocos',
    source: 'services',
    content: topic11,
  },
  {
    slug: 'batch-e-stream',
    origin: 'IV.12',
    title: 'Batch e stream',
    summary: 'Escolher pela atualidade do dado que a resposta exige.',
    level: 'Intermediário',
    part: 'Blocos',
    source: 'dataproc',
    content: topic12,
  },
  {
    slug: 'deploy-seguro',
    origin: 'IV.13',
    title: 'Deploy seguro',
    summary: 'Canary, flags e migrações compatíveis.',
    level: 'Básico',
    part: 'Blocos',
    source: 'deploy',
    content: topic14,
  },
  {
    slug: 'identidade-e-segredos',
    origin: 'IV.14',
    title: 'Identidade e segredos',
    summary: 'Autenticação, autorização e cofres.',
    level: 'Intermediário',
    part: 'Blocos',
    source: 'access',
    content: topic15,
  },
  {
    slug: 'estruturas-probabilisticas',
    origin: 'IV.15',
    title: 'Estruturas probabilísticas',
    summary: 'Bloom filter e HyperLogLog.',
    level: 'Avançado',
    part: 'Blocos',
    source: 'sketches',
    content: topic7,
  },
  {
    slug: 'performance-de-banco',
    origin: 'IV.16',
    title: 'Performance de banco',
    summary: 'Plano de execução, índices, N+1 e pool de conexões.',
    level: 'Intermediário',
    part: 'Blocos',
    source: 'dbperf',
    content: topic3,
  },
  {
    slug: 'perguntas-frequentes',
    origin: 'VI.1',
    title: 'Perguntas frequentes',
    summary: 'As perguntas conceituais mais comuns, com cartões de treino.',
    level: 'Misto',
    part: 'Revisão',
    source: 'faq',
    content: extra12,
  },
  {
    slug: 'tabela-de-tradeoffs',
    origin: 'VI.2',
    title: 'Tabela de trade-offs',
    summary: 'Quando escolher cada lado.',
    level: 'Misto',
    part: 'Revisão',
    source: 'tradeoffs',
    content: extra11,
  },
];

export const getTopic = (slug: string) =>
  TOPICS.find((topic) => topic.slug === slug);
