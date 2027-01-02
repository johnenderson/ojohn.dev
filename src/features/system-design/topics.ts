import topic12 from './content/batch-e-stream.mdx?raw';
import topic4 from './content/cache.mdx?raw';
import topic5 from './content/consistencia-cap.mdx?raw';
import topic6 from './content/consistent-hashing.mdx?raw';
import topic14 from './content/deploy-seguro.mdx?raw';
import topic8 from './content/design-de-api.mdx?raw';
import topic7 from './content/estruturas-probabilisticas.mdx?raw';
import topic10 from './content/eventos.mdx?raw';
import topic9 from './content/filas-e-streams.mdx?raw';
import topic15 from './content/identidade-e-segredos.mdx?raw';
import topic2 from './content/load-balancing.mdx?raw';
import topic11 from './content/microsservicos.mdx?raw';
import topic13 from './content/observabilidade.mdx?raw';
import topic3 from './content/performance-de-banco.mdx?raw';
import topic1 from './content/rate-limiting.mdx?raw';
import topic0 from './content/tolerancia-a-falhas.mdx?raw';

// Fichas de consulta de /system-design, na ordem dos Building Blocks do System
// Design Casebook. A seção é publicada mas escondida: sem link no menu, fora do
// sitemap e com noindex.
export type Topic = {
  slug: string;
  /** Número do bloco no Casebook. */
  origin: string;
  title: string;
  summary: string;
  level: 'Básico' | 'Intermediário' | 'Avançado';
  /** Âncora do bloco no Casebook. */
  source: string;
  /** Trecho da ficha que não veio do Casebook, citado no rodapé. */
  ownText?: string;
  content: string;
};

export const TOPICS: Topic[] = [
  {
    slug: 'load-balancing',
    origin: 'IV.1',
    title: 'Load balancing',
    summary: 'Distribuir carga entre instâncias saudáveis.',
    level: 'Básico',
    source: 'lb',
    content: topic2,
  },
  {
    slug: 'cache',
    origin: 'IV.2',
    title: 'Cache',
    summary: 'Cache-aside, invalidação, TTL e stampede.',
    level: 'Básico',
    source: 'cache',
    ownText: 'A seção sobre as estratégias de cache é texto próprio.',
    content: topic4,
  },
  {
    slug: 'consistent-hashing',
    origin: 'IV.3',
    title: 'Consistent hashing',
    summary: 'Repartir chaves entre nós que entram e saem.',
    level: 'Intermediário',
    source: 'hashing',
    content: topic6,
  },
  {
    slug: 'consistencia-cap',
    origin: 'IV.4',
    title: 'Consistência e CAP',
    summary: 'Quão velho o dado pode estar.',
    level: 'Intermediário',
    source: 'cap',
    content: topic5,
  },
  {
    slug: 'filas-e-streams',
    origin: 'IV.5',
    title: 'Filas e streams',
    summary: 'Kafka, duplicatas, ordem e descarte.',
    level: 'Intermediário',
    source: 'queues',
    content: topic9,
  },
  {
    slug: 'rate-limiting',
    origin: 'IV.6',
    title: 'Rate limiting',
    summary: 'Limitar requisições sem punir o uso legítimo.',
    level: 'Intermediário',
    source: 'ratelimit',
    content: topic1,
  },
  {
    slug: 'tolerancia-a-falhas',
    origin: 'IV.7',
    title: 'Tolerância a falhas',
    summary: 'Timeout, retry, circuit breaker e bulkhead.',
    level: 'Intermediário',
    source: 'faults',
    content: topic0,
  },
  {
    slug: 'design-de-api',
    origin: 'IV.8',
    title: 'Design de API',
    summary: 'Contratos, idempotência, paginação e erros.',
    level: 'Básico',
    source: 'api',
    content: topic8,
  },
  {
    slug: 'observabilidade',
    origin: 'IV.9',
    title: 'Observabilidade',
    summary: 'Métricas, logs e traces.',
    level: 'Básico',
    source: 'observe',
    content: topic13,
  },
  {
    slug: 'eventos',
    origin: 'IV.10',
    title: 'Arquitetura de eventos',
    summary: 'Outbox, saga, event sourcing e CQRS.',
    level: 'Avançado',
    source: 'events',
    content: topic10,
  },
  {
    slug: 'microsservicos',
    origin: 'IV.11',
    title: 'Microsserviços',
    summary: 'Quando separar e como migrar.',
    level: 'Intermediário',
    source: 'services',
    content: topic11,
  },
  {
    slug: 'batch-e-stream',
    origin: 'IV.12',
    title: 'Batch e stream',
    summary: 'Escolher pela atualidade do dado que a resposta exige.',
    level: 'Intermediário',
    source: 'dataproc',
    content: topic12,
  },
  {
    slug: 'deploy-seguro',
    origin: 'IV.13',
    title: 'Deploy seguro',
    summary: 'Canary, flags e migrações compatíveis.',
    level: 'Básico',
    source: 'deploy',
    content: topic14,
  },
  {
    slug: 'identidade-e-segredos',
    origin: 'IV.14',
    title: 'Identidade e segredos',
    summary: 'Autenticação, autorização e cofres.',
    level: 'Intermediário',
    source: 'access',
    content: topic15,
  },
  {
    slug: 'estruturas-probabilisticas',
    origin: 'IV.15',
    title: 'Estruturas probabilísticas',
    summary: 'Bloom filter e HyperLogLog.',
    level: 'Avançado',
    source: 'sketches',
    content: topic7,
  },
  {
    slug: 'performance-de-banco',
    origin: 'IV.16',
    title: 'Performance de banco',
    summary: 'Plano de execução, índices, N+1 e pool de conexões.',
    level: 'Intermediário',
    source: 'dbperf',
    content: topic3,
  },
];

export const getTopic = (slug: string) =>
  TOPICS.find((topic) => topic.slug === slug);
