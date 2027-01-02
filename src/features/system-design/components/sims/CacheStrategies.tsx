'use client';

import { useState } from 'react';

import { Segmented, Sim } from './kit';

type Strategy = 'aside' | 'through' | 'back';
type Hop = 'app-cache' | 'cache-app' | 'app-db' | 'cache-db';

const STEPS: Record<Strategy, [Hop, string][]> = {
  aside: [
    ['app-cache', 'GET user:42'],
    ['cache-app', 'miss'],
    ['app-db', 'no miss, lê o banco'],
    ['app-cache', 'SET user:42 com TTL'],
  ],
  through: [
    ['app-cache', 'escrita'],
    ['cache-db', 'escrita síncrona no banco'],
    ['cache-app', 'confirma depois dos dois'],
  ],
  back: [
    ['app-cache', 'escrita'],
    ['cache-app', 'confirma na hora'],
    ['cache-db', 'grava no banco depois'],
  ],
};

// Texto traduzido do script da fonte (ver NOTICE.md).
const ABOUT: Record<Strategy, [string, string]> = {
  aside: [
    'Cache-aside, ou lazy loading.',
    'A aplicação consulta o cache e, no miss, lê o banco e preenche o cache ela mesma. Só o que é pedido fica em cache, e uma queda do cache só deixa as leituras mais lentas. Na escrita, atualize o banco e depois apague a chave. É assim que funciona a maioria dos usos de Redis e Memcached.',
  ],
  through: [
    'Write-through.',
    'Toda escrita passa pelo cache até o banco antes de ser confirmada, então o cache nunca fica velho. As escritas ficam mais lentas, e o dado que é escrito mas nunca lido ainda ocupa espaço no cache. Costuma vir junto com cache-aside para as leituras.',
  ],
  back: [
    'Write-back, ou write-behind.',
    'O cache confirma na hora e grava no banco depois, em lotes. As escritas mais rápidas e o menor número de chamadas ao banco, mas uma queda do cache perde o que não foi gravado. Serve para contadores e métricas, é arriscado para pedidos e pagamentos.',
  ],
};

const HOPS: Record<Hop, [string, string]> = {
  'app-cache': ['Aplicação', 'Cache'],
  'cache-app': ['Cache', 'Aplicação'],
  'app-db': ['Aplicação', 'Banco'],
  'cache-db': ['Cache', 'Banco'],
};

export const CacheStrategies = () => {
  const [strategy, setStrategy] = useState<Strategy>('aside');

  return (
    <Sim
      title="O caminho da requisição em cada estratégia"
      intro="Escolha uma estratégia e siga a ordem das chamadas."
    >
      <Segmented
        label="Estratégia de cache"
        value={strategy}
        options={[
          ['aside', 'Cache-aside'],
          ['through', 'Write-through'],
          ['back', 'Write-back'],
        ]}
        onChange={setStrategy}
      />
      <ol className="m-0 flex list-none flex-col gap-2 p-0 font-mono text-sm">
        {STEPS[strategy].map(([hop, text], index) => (
          <li key={text} className="m-0 flex flex-wrap items-center gap-2">
            <span className="text-site-primary">{index + 1}</span>
            <span className="rounded border border-site-border-muted px-2 py-0.5 text-site-foreground">
              {HOPS[hop][0]}
            </span>
            <span aria-label="para">→</span>
            <span className="rounded border border-site-border-muted px-2 py-0.5 text-site-foreground">
              {HOPS[hop][1]}
            </span>
            <span className="text-site-body-muted">{text}</span>
          </li>
        ))}
      </ol>
      <p aria-live="polite" className="m-0 text-sm text-site-body">
        <strong className="text-site-foreground">{ABOUT[strategy][0]}</strong>{' '}
        {ABOUT[strategy][1]}
      </p>
    </Sim>
  );
};
