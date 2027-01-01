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

// Fichas de consulta de /system-design. A seção é publicada mas escondida: sem
// link no menu, fora do sitemap e com noindex. Toda ficha nasce como rascunho e
// só vira 'curada' depois da revisão do John.
export type TopicStatus = 'rascunho' | 'curada';

export type Topic = {
  slug: string;
  /** Âncora da seção de origem no System Design Casebook. */
  origin: string;
  group: string;
  title: string;
  summary: string;
  status: TopicStatus;
  source: string;
};

export const TOPICS: Topic[] = [
  {
    slug: 'tolerancia-a-falhas',
    origin: 'faults',
    group: 'Resiliência e tráfego',
    title: 'Tolerância a falhas',
    summary: 'Timeout, retry, circuit breaker e bulkhead.',
    status: 'rascunho',
    source: topic0,
  },
  {
    slug: 'rate-limiting',
    origin: 'ratelimit',
    group: 'Resiliência e tráfego',
    title: 'Rate limiting',
    summary: 'Limitar requisições sem punir o uso legítimo.',
    status: 'rascunho',
    source: topic1,
  },
  {
    slug: 'load-balancing',
    origin: 'lb',
    group: 'Resiliência e tráfego',
    title: 'Load balancing',
    summary: 'Distribuir carga entre instâncias saudáveis.',
    status: 'rascunho',
    source: topic2,
  },
  {
    slug: 'performance-de-banco',
    origin: 'dbperf',
    group: 'Dados',
    title: 'Performance de banco',
    summary: 'Plano de execução, índices, N+1 e pool de conexões.',
    status: 'rascunho',
    source: topic3,
  },
  {
    slug: 'cache',
    origin: 'cache',
    group: 'Dados',
    title: 'Cache',
    summary: 'Cache-aside, invalidação, TTL e stampede.',
    status: 'rascunho',
    source: topic4,
  },
  {
    slug: 'consistencia-cap',
    origin: 'cap',
    group: 'Dados',
    title: 'Consistência e CAP',
    summary: 'Quão velho o dado pode estar.',
    status: 'rascunho',
    source: topic5,
  },
  {
    slug: 'consistent-hashing',
    origin: 'hashing',
    group: 'Dados',
    title: 'Consistent hashing',
    summary: 'Repartir chaves entre nós que entram e saem.',
    status: 'rascunho',
    source: topic6,
  },
  {
    slug: 'estruturas-probabilisticas',
    origin: 'sketches',
    group: 'Dados',
    title: 'Estruturas probabilísticas',
    summary: 'Bloom filter e HyperLogLog.',
    status: 'rascunho',
    source: topic7,
  },
  {
    slug: 'design-de-api',
    origin: 'api',
    group: 'Comunicação',
    title: 'Design de API',
    summary: 'Contratos, idempotência, paginação e erros.',
    status: 'rascunho',
    source: topic8,
  },
  {
    slug: 'filas-e-streams',
    origin: 'queues',
    group: 'Comunicação',
    title: 'Filas e streams',
    summary: 'Kafka, duplicatas, ordem e descarte.',
    status: 'rascunho',
    source: topic9,
  },
  {
    slug: 'eventos',
    origin: 'events',
    group: 'Comunicação',
    title: 'Arquitetura de eventos',
    summary: 'Outbox, saga, event sourcing e CQRS.',
    status: 'rascunho',
    source: topic10,
  },
  {
    slug: 'microsservicos',
    origin: 'services',
    group: 'Comunicação',
    title: 'Microsserviços',
    summary: 'Quando separar e como migrar.',
    status: 'rascunho',
    source: topic11,
  },
  {
    slug: 'batch-e-stream',
    origin: 'dataproc',
    group: 'Comunicação',
    title: 'Batch e stream',
    summary: 'Escolher pela frescura que a resposta precisa.',
    status: 'rascunho',
    source: topic12,
  },
  {
    slug: 'observabilidade',
    origin: 'observe',
    group: 'Operação e segurança',
    title: 'Observabilidade',
    summary: 'Métricas, logs e traces.',
    status: 'rascunho',
    source: topic13,
  },
  {
    slug: 'deploy-seguro',
    origin: 'deploy',
    group: 'Operação e segurança',
    title: 'Deploy seguro',
    summary: 'Canary, flags e migrações compatíveis.',
    status: 'rascunho',
    source: topic14,
  },
  {
    slug: 'identidade-e-segredos',
    origin: 'access',
    group: 'Operação e segurança',
    title: 'Identidade e segredos',
    summary: 'Autenticação, autorização e cofres.',
    status: 'rascunho',
    source: topic15,
  },
];

export const getTopic = (slug: string) =>
  TOPICS.find((topic) => topic.slug === slug);
