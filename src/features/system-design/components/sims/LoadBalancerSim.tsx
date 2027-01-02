'use client';

import { useEffect, useState } from 'react';

import { Button, Check, Note, Row, Segmented, Sim } from './kit';

type Algorithm = 'rr' | 'random' | 'least';
type Server = { jobs: number[]; done: number };
type Farm = { servers: Server[]; next: number };

const NAMES = ['A', 'B', 'C', 'D'];
const SLOW = 2;

// Gerador com semente: o estado inicial é igual no servidor e no navegador.
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const tick = (
  farm: Farm,
  algorithm: Algorithm,
  slow: boolean,
  random: () => number,
): Farm => {
  const servers = farm.servers.map(({ jobs, done }) => {
    const open = jobs.map((left) => left - 1).filter((left) => left > 0);
    return { jobs: open, done: done + jobs.length - open.length };
  });
  let next = farm.next;

  for (let request = 0; request < 2; request += 1) {
    let target: number;
    if (algorithm === 'rr') {
      target = next;
      next = (next + 1) % NAMES.length;
    } else if (algorithm === 'random') {
      target = Math.floor(random() * NAMES.length);
    } else {
      const fewest = Math.min(...servers.map(({ jobs }) => jobs.length));
      const tied = servers.flatMap(({ jobs }, index) =>
        jobs.length === fewest ? [index] : [],
      );
      target = tied[Math.floor(random() * tied.length)];
    }
    const duration = 3 + Math.floor(random() * 6);
    servers[target].jobs.push(
      slow && target === SLOW ? duration * 3 : duration,
    );
  }

  return { servers, next };
};

const warm = (algorithm: Algorithm, slow: boolean) => {
  const random = seeded(7);
  let farm: Farm = {
    servers: NAMES.map(() => ({ jobs: [], done: 0 })),
    next: 0,
  };
  for (let i = 0; i < 40; i += 1) farm = tick(farm, algorithm, slow, random);
  return farm;
};

const noteFor = (algorithm: Algorithm, slow: boolean) => {
  if (algorithm === 'random') {
    return `O sorteio não guarda estado, mas uma maré de azar empilha trabalho num servidor só${
      slow ? ', e ele não percebe que C é lento' : ''
    }.`;
  }
  if (algorithm === 'least') {
    return slow
      ? 'Menos conexões enxerga a fila de C e manda menos trabalho para ele, então as cargas ficam parecidas.'
      : 'Menos conexões mantém as contagens quase iguais.';
  }
  return slow
    ? 'O round robin dá a C a mesma parte do trabalho novo, mesmo ele sendo três vezes mais lento, e a fila cresce. Experimente menos conexões.'
    : 'Com servidores iguais e requisições parecidas, o round robin distribui bem.';
};

export const LoadBalancerSim = () => {
  const [algorithm, setAlgorithm] = useState<Algorithm>('rr');
  const [slow, setSlow] = useState(true);
  const [running, setRunning] = useState(false);
  const [farm, setFarm] = useState(() => warm('rr', true));

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(
      () => setFarm((f) => tick(f, algorithm, slow, Math.random)),
      320,
    );
    return () => clearInterval(timer);
  }, [running, algorithm, slow]);

  const restart = (nextAlgorithm: Algorithm, nextSlow: boolean) => {
    setAlgorithm(nextAlgorithm);
    setSlow(nextSlow);
    setFarm(warm(nextAlgorithm, nextSlow));
  };

  const open = farm.servers.map(({ jobs }) => jobs.length);
  const scale = Math.max(20, ...open);
  const busiest = Math.max(...open);
  const quietest = Math.min(...open);

  return (
    <Sim
      title="Quatro servidores, duas requisições novas por tick"
      intro="Rode a simulação, troque o algoritmo e veja onde as requisições se acumulam."
    >
      <Row>
        <Segmented
          label="Algoritmo"
          value={algorithm}
          options={[
            ['rr', 'Round robin'],
            ['random', 'Aleatório'],
            ['least', 'Menos conexões'],
          ]}
          onChange={(value) => restart(value, slow)}
        />
        <Check checked={slow} onChange={(value) => restart(algorithm, value)}>
          Servidor C 3× mais lento
        </Check>
      </Row>
      <Row>
        <Button primary onClick={() => setRunning((r) => !r)}>
          {running ? 'Pausar' : 'Rodar'}
        </Button>
        <Button
          onClick={() => {
            setRunning(false);
            restart(algorithm, slow);
          }}
        >
          Recomeçar
        </Button>
      </Row>
      <div className="flex flex-col gap-2 font-mono text-sm">
        {NAMES.map((name, index) => (
          <div key={name} className="flex items-center gap-3">
            <span className="w-4 text-site-foreground">{name}</span>
            <span className="h-3 flex-1 rounded-sm bg-site-border-subtle">
              <span
                className="block h-full rounded-sm"
                style={{
                  width: `${(open[index] / scale) * 100}%`,
                  background:
                    open[index] === busiest &&
                    busiest >= 6 &&
                    busiest >= 2 * Math.max(quietest, 1)
                      ? 'var(--sd-r)'
                      : 'var(--sd-b)',
                }}
              />
            </span>
            <span className="w-20 text-right text-site-body-muted">
              {open[index]} · {farm.servers[index].done}
            </span>
          </div>
        ))}
        <span className="text-right text-xs text-site-body-muted">
          abertas · concluídas
        </span>
      </div>
      <Note live={!running}>
        O mais ocupado tem {busiest} requisições abertas e o mais livre,{' '}
        {quietest}. {noteFor(algorithm, slow)}
      </Note>
    </Sim>
  );
};
