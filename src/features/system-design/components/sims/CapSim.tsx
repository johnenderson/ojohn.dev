'use client';

import { useState } from 'react';

import { Button, Note, Row, Segmented, Sim } from './kit';

type Mode = 'CP' | 'AP';
type Tone = 'ok' | 'warn' | 'error';
type Entry = { tone?: Tone; who: string; text: string };
type Cluster = { cut: boolean; n1: number; n2: number; log: Entry[] };

const TONES: Record<Tone, string> = {
  ok: 'var(--sd-g)',
  warn: 'var(--sd-o)',
  error: 'var(--sd-r)',
};

const start = (mode: Mode): Cluster => ({
  cut: false,
  n1: 1,
  n2: 1,
  log: [
    {
      who: 'Sistema',
      text: `Modo ${mode}. Os dois nós têm x = 1 e replicam toda escrita.`,
    },
  ],
});

const record = (
  cluster: Cluster,
  changes: Partial<Cluster>,
  entry: Entry,
): Cluster => ({
  ...cluster,
  ...changes,
  log: [entry, ...cluster.log].slice(0, 6),
});

const toggleCable = (c: Cluster) => {
  if (!c.cut) {
    return record(
      c,
      { cut: true },
      {
        tone: 'warn',
        who: 'Rede',
        text: 'Partição. O Nó 1 e o Nó 2 não se alcançam mais.',
      },
    );
  }
  return record(
    c,
    { cut: false, n2: c.n1 },
    {
      tone: 'ok',
      who: 'Rede',
      text:
        c.n2 < c.n1
          ? `Rede de volta. O Nó 2 sincroniza com o Nó 1 e agora tem x = ${c.n1}. Num sistema AP, é aqui que escritas conflitantes são conciliadas.`
          : 'Rede de volta. Nada a conciliar: nenhum nó perdeu escrita aceita.',
    },
  );
};

const write = (c: Cluster, mode: Mode) => {
  const value = c.n1 + 1;
  if (!c.cut) {
    return record(
      c,
      { n1: value, n2: value },
      {
        tone: 'ok',
        who: 'Escrita',
        text: `O Nó 1 grava x = ${value}, replica no Nó 2 e só então confirma.`,
      },
    );
  }
  if (mode === 'CP') {
    return record(
      c,
      {},
      {
        tone: 'error',
        who: 'Escrita',
        text: 'Rejeitada. Sem alcançar o Nó 2, o Nó 1 prefere recusar a deixar as réplicas discordarem. O Cliente A recebe um erro.',
      },
    );
  }
  return record(
    c,
    { n1: value },
    {
      tone: 'warn',
      who: 'Escrita',
      text: `Aceita só pelo Nó 1, x = ${value}. O Nó 2 ainda tem x = ${c.n2} e vai se atualizar quando a partição acabar.`,
    },
  );
};

const read = (c: Cluster, mode: Mode) => {
  let entry: Entry = {
    tone: 'ok',
    who: 'Leitura',
    text: `O Nó 2 devolve x = ${c.n2}. As réplicas concordam.`,
  };
  if (c.cut && mode === 'CP') {
    entry = {
      tone: 'error',
      who: 'Leitura',
      text: 'Recusada. O Nó 2 não confirma que tem o último valor, então devolve um erro em vez de arriscar uma resposta velha.',
    };
  } else if (c.cut && c.n2 < c.n1) {
    entry = {
      tone: 'warn',
      who: 'Leitura',
      text: `O Nó 2 devolve x = ${c.n2}, um valor velho: o Nó 1 tem x = ${c.n1}. Disponível, mas não consistente.`,
    };
  } else if (c.cut) {
    entry.text = `O Nó 2 devolve x = ${c.n2}. Está atual só porque nenhuma escrita chegou ao Nó 1 desde o corte.`;
  }
  return record(c, {}, entry);
};

const box =
  'flex flex-col items-center rounded border border-site-border-muted px-3 py-2 font-mono text-sm text-site-foreground';

export const CapSim = () => {
  const [mode, setMode] = useState<Mode>('CP');
  const [cluster, setCluster] = useState(() => start('CP'));

  return (
    <Sim title="Simulador: duas réplicas e um cabo de rede">
      <Row>
        <Segmented
          label="Modo"
          value={mode}
          options={[
            ['CP', 'Sistema CP'],
            ['AP', 'Sistema AP'],
          ]}
          onChange={(value) => {
            setMode(value);
            setCluster(start(value));
          }}
        />
        <Button onClick={() => setCluster(toggleCable)}>
          {cluster.cut ? 'Religar a rede' : 'Cortar a rede'}
        </Button>
      </Row>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={box}>Cliente A</span>
        <span aria-hidden="true">→</span>
        <span className={box}>
          Nó 1<strong>x = {cluster.n1}</strong>
        </span>
        <span
          className="flex-1 text-center text-xs"
          style={{ color: cluster.cut ? 'var(--sd-r)' : undefined }}
        >
          {cluster.cut ? '✕ particionado' : '⇄ replicação'}
        </span>
        <span className={box}>
          Nó 2<strong>x = {cluster.n2}</strong>
        </span>
        <span aria-hidden="true">←</span>
        <span className={box}>Cliente B</span>
      </div>
      <Row>
        <Button onClick={() => setCluster((c) => write(c, mode))}>
          Cliente A escreve x + 1
        </Button>
        <Button onClick={() => setCluster((c) => read(c, mode))}>
          Cliente B lê x
        </Button>
        <Button onClick={() => setCluster(start(mode))}>Recomeçar</Button>
      </Row>
      <ul aria-live="polite" className="m-0 list-none p-0 text-sm">
        {cluster.log.map((entry, index) => (
          <li key={cluster.log.length - index} className="m-0 py-1">
            <strong style={{ color: entry.tone && TONES[entry.tone] }}>
              {entry.who}:
            </strong>{' '}
            {entry.text}
          </li>
        ))}
      </ul>
      <Note>
        Experimente: corte a rede, escreva e depois leia, nos dois modos. Então
        religue a rede e veja o que um sistema AP precisa conciliar.
      </Note>
    </Sim>
  );
};
