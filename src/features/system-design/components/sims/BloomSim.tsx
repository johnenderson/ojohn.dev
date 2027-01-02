'use client';

import { useState } from 'react';

import { Button, Note, Readout, Row, Sim, fmt } from './kit';
import { BITS, HASHES, bloomIndexes } from './sketches';

type Filter = {
  bits: Set<number>;
  words: Set<string>;
  marked: number[];
  result: string;
  note: string;
};

const EMPTY: Filter = {
  bits: new Set(),
  words: new Set(),
  marked: [],
  result: 'Nada consultado ainda',
  note: 'Adicione uma palavra para ver quais três bits ela liga.',
};

const add = (filter: Filter, word: string): Filter => {
  const marked = bloomIndexes(word);
  return {
    ...filter,
    marked,
    bits: new Set([...filter.bits, ...marked]),
    words: new Set([...filter.words, word]),
    note: `“${word}” ligou os bits ${marked.join(', ')}.`,
  };
};

const check = (filter: Filter, word: string): Filter => {
  const marked = bloomIndexes(word);
  const zero = marked.find((bit) => !filter.bits.has(bit));
  let note = `Um falso positivo. “${word}” nunca foi adicionada, mas outras palavras já ligaram os bits ${marked.join(
    ', ',
  )}. Um sim de um Bloom filter só quer dizer provavelmente.`;
  if (zero !== undefined) {
    note = `O bit ${zero} é 0, então “${word}” nunca foi adicionada. Um não de um Bloom filter está sempre certo.`;
  } else if (filter.words.has(word)) {
    note = `Os bits ${marked.join(
      ', ',
    )} estão ligados, e “${word}” foi adicionada, então desta vez o talvez acerta.`;
  }
  return {
    ...filter,
    marked,
    note,
    result:
      zero === undefined ? 'Talvez esteja no conjunto' : 'Com certeza não está',
  };
};

export const BloomSim = () => {
  const [word, setWord] = useState('');
  const [filter, setFilter] = useState(EMPTY);
  const chance =
    (1 - Math.exp((-HASHES * filter.words.size) / BITS)) ** HASHES * 100;

  const run = (action: typeof add) => {
    const clean = word.trim().toLowerCase();
    setFilter((f) =>
      clean ? action(f, clean) : { ...f, note: 'Digite uma palavra antes.' },
    );
  };

  return (
    <Sim
      title="Um Bloom filter de 32 bits"
      intro="Cada palavra liga 3 dos 32 bits, escolhidos pelo hash dela. Adicione algumas palavras e depois consulte algumas que você adicionou e outras que não. Experimente adicionar apple e pear e então consultar cherry."
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          run(add);
        }}
      >
        <Row>
          <label className="flex items-center gap-2">
            Palavra
            <input
              value={word}
              onChange={(event) => setWord(event.target.value)}
              placeholder="apple"
              autoComplete="off"
              spellCheck={false}
              className="w-32 rounded border border-site-border-muted bg-site-card p-1 text-site-foreground"
            />
          </label>
          <Button primary onClick={() => run(add)}>
            Adicionar
          </Button>
          <Button onClick={() => run(check)}>Consultar</Button>
          <Button
            onClick={() => {
              setWord('');
              setFilter(EMPTY);
            }}
          >
            Recomeçar
          </Button>
        </Row>
      </form>
      <div className="grid grid-cols-8 gap-1 font-mono text-xs sm:grid-cols-[repeat(16,minmax(0,1fr))]">
        {Array.from({ length: BITS }, (_, i) => (
          <span
            key={i}
            className="rounded border border-site-border-muted py-1 text-center"
            style={{
              background: filter.bits.has(i) ? 'var(--sd-b)' : undefined,
              color: filter.bits.has(i) ? 'var(--site-background)' : undefined,
              borderColor: filter.marked.includes(i)
                ? 'var(--sd-o)'
                : undefined,
              borderWidth: filter.marked.includes(i) ? 2 : 1,
            }}
          >
            {i}
          </span>
        ))}
      </div>
      <Readout
        items={[
          ['Palavras adicionadas', filter.words.size],
          ['Última consulta', filter.result],
          [
            'Chance de falso positivo agora',
            `${fmt(Number(chance.toFixed(2)))}%`,
          ],
        ]}
      />
      <Note>{filter.note}</Note>
    </Sim>
  );
};
