'use client';

import { useState } from 'react';

import { Button, Note, Readout, Row, Sim } from './kit';

const KEYS = 'ABCDEFGH'.split('');
const WEIGHTS = [0.3, 0.2, 0.12, 0.08, 0.075, 0.075, 0.075, 0.075];

type Access = { key: string; hit: boolean; evicted?: string };
type Cache = {
  slots: string[];
  hits: number;
  misses: number;
  history: Access[];
};

const EMPTY: Cache = { slots: [], hits: 0, misses: 0, history: [] };

const request = (cache: Cache, key: string, capacity: number): Cache => {
  const hit = cache.slots.includes(key);
  const rest = cache.slots.filter((slot) => slot !== key);
  const evicted = !hit && rest.length >= capacity ? rest.pop() : undefined;

  return {
    slots: [key, ...rest],
    hits: cache.hits + (hit ? 1 : 0),
    misses: cache.misses + (hit ? 0 : 1),
    history: [...cache.history, { key, hit, evicted }].slice(-24),
  };
};

const pickSkewed = () => {
  let draw = Math.random();
  const index = WEIGHTS.findIndex((weight) => (draw -= weight) < 0);
  return KEYS[index < 0 ? KEYS.length - 1 : index];
};

export const LruSim = () => {
  const [capacity, setCapacity] = useState(4);
  const [cache, setCache] = useState(() =>
    ['A', 'B', 'C', 'A'].reduce((c, key) => request(c, key, 4), EMPTY),
  );
  const [batch, setBatch] = useState('');

  const runBatch = (skewed: boolean) => {
    let next = EMPTY;
    for (let i = 0; i < 40; i += 1) {
      const key = skewed
        ? pickSkewed()
        : KEYS[Math.floor(Math.random() * KEYS.length)];
      next = request(next, key, capacity);
    }
    const ratio = Math.round((next.hits / 40) * 100);
    setCache(next);
    setBatch(
      `40 requisições ${
        skewed ? 'concentradas' : 'uniformes'
      } num cache vazio de ${capacity}: acerto de ${ratio}%. ${
        skewed
          ? 'Poucas chaves populares continuam no cache.'
          : `Com oito chaves igualmente populares, um cache de ${capacity} guarda no máximo ${Math.round(
              (capacity / 8) * 100,
            )}% delas.`
      }`,
    );
  };

  const reset = () => {
    setCache(EMPTY);
    setBatch('');
  };

  const last = cache.history.at(-1);
  const total = cache.hits + cache.misses;
  let note = batch || 'Escolha uma chave para pedir.';
  if (!batch && last) {
    note = last.hit
      ? `GET ${last.key}: acerto. Servida da memória e levada para a frente.`
      : `GET ${last.key}: miss. Lida do banco e guardada na frente${
          last.evicted
            ? `, expulsando ${last.evicted}, a usada há mais tempo.`
            : '.'
        }`;
  }

  return (
    <Sim
      title="Um cache LRU"
      intro="Peça chaves e veja qual sai quando o cache enche."
    >
      <Row>
        <label className="flex items-center gap-2">
          Capacidade
          <select
            value={capacity}
            onChange={(event) => {
              setCapacity(Number(event.target.value));
              reset();
            }}
            className="rounded border border-site-border-muted bg-site-card p-1"
          >
            {[3, 4, 5].map((size) => (
              <option key={size}>{size}</option>
            ))}
          </select>
        </label>
        <span>Pedir a chave</span>
        {KEYS.map((key) => (
          <Button
            key={key}
            onClick={() => {
              setBatch('');
              setCache((c) => request(c, key, capacity));
            }}
          >
            {key}
          </Button>
        ))}
      </Row>
      <div className="flex justify-between text-xs text-site-body-muted">
        <span>Mais recente</span>
        <span>Próxima a sair</span>
      </div>
      <div className="flex gap-2">
        {Array.from({ length: capacity }, (_, index) => (
          <span
            key={index}
            className="flex h-10 flex-1 items-center justify-center rounded border border-site-border-muted font-mono text-site-foreground"
          >
            {cache.slots[index]}
          </span>
        ))}
      </div>
      <Note>{note}</Note>
      <Row>
        <Button onClick={() => runBatch(true)}>
          Enviar 40 requisições concentradas
        </Button>
        <Button onClick={() => runBatch(false)}>
          Enviar 40 requisições uniformes
        </Button>
        <Button onClick={reset}>Recomeçar</Button>
      </Row>
      <Readout
        items={[
          ['Acertos', cache.hits],
          ['Misses', cache.misses],
          [
            'Taxa de acerto',
            `${total ? Math.round((cache.hits / total) * 100) : 0}%`,
          ],
        ]}
      />
      <div
        aria-label="Requisições recentes, H para acerto, M para miss"
        className="flex flex-wrap gap-1 font-mono text-xs"
      >
        {cache.history.map((access, index) => (
          <span
            key={index}
            style={{ color: access.hit ? 'var(--sd-g)' : 'var(--sd-r)' }}
          >
            {access.key} {access.hit ? 'H' : 'M'}
          </span>
        ))}
      </div>
      <Note>
        O tráfego concentrado manda metade das requisições para as chaves A e B,
        como usuários reais martelando poucos itens populares. Compare a taxa de
        acerto com a do tráfego uniforme entre oito chaves: o mesmo cache
        pequeno rende muito mais quando o acesso é concentrado.
      </Note>
    </Sim>
  );
};
