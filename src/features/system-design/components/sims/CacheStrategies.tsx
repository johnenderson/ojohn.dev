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
    ['cache-db', 'grava no banco na hora'],
    ['cache-app', 'confirma depois dos dois'],
  ],
  back: [
    ['app-cache', 'escrita'],
    ['cache-app', 'confirma na hora'],
    ['cache-db', 'descarrega depois'],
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
    </Sim>
  );
};
