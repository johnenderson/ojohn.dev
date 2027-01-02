'use client';

import { useState } from 'react';

import { Button, Note, Readout, Row, Sim } from './kit';

type Page = number[];
type Feed = { newest: number; offset: Page[]; cursor: Page[] };

const SIZE = 5;

const postsUpTo = (newest: number) =>
  Array.from({ length: newest }, (_, i) => newest - i);

const load = ({ newest, offset, cursor }: Feed): Feed => {
  const posts = postsUpTo(newest);
  const skip = offset.flat().length;
  const byOffset = posts.slice(skip, skip + SIZE);
  const last = cursor.at(-1)?.at(-1) ?? Infinity;
  const byCursor = posts.filter((id) => id < last).slice(0, SIZE);

  return {
    newest,
    offset: byOffset.length ? [...offset, byOffset] : offset,
    cursor: byCursor.length ? [...cursor, byCursor] : cursor,
  };
};

const START = load({ newest: 30, offset: [], cursor: [] });

const repeated = (pages: Page[]) =>
  pages.flat().length - new Set(pages.flat()).size;

const Column = ({
  title,
  query,
  pages,
}: {
  title: string;
  query: string;
  pages: Page[];
}) => {
  const seen = new Set<number>();

  return (
    <div className="min-w-56 flex-1">
      <p className="m-0 font-bold">{title}</p>
      <p className="m-0 text-xs text-site-body-muted">
        Próxima consulta: <code>{query}</code>
      </p>
      <ol className="m-0 list-none p-0 font-mono text-sm">
        {pages.map((page, i) => (
          <li key={i} className="m-0 py-0.5">
            Página {i + 1}:{' '}
            {page.map((id) => {
              const duplicate = seen.has(id);
              seen.add(id);
              return (
                <span
                  key={id}
                  className="mr-2"
                  style={{ color: duplicate ? 'var(--sd-r)' : undefined }}
                >
                  {id}
                </span>
              );
            })}
          </li>
        ))}
      </ol>
    </div>
  );
};

export const ApiPagingSim = () => {
  const [feed, setFeed] = useState(START);
  const last = feed.cursor.at(-1)?.at(-1);
  const offsetDone = feed.offset.flat().length >= feed.newest;
  const twice = repeated(feed.offset);

  let note = 'Deixe dois posts novos chegarem e carregue a próxima página.';
  if (twice) {
    note = `O offset mostrou ${twice} ${
      twice === 1 ? 'post' : 'posts'
    } duas vezes: os posts novos empurraram os antigos para baixo. O cursor pede o que é mais antigo que o último mostrado, e posts novos não mudam isso.`;
  } else if (feed.newest > 30) {
    note =
      'Chegaram posts novos. Carregue a próxima página e compare as colunas.';
  } else if (offsetDone) {
    note =
      'As duas colunas chegaram ao fim. Recomece e faça posts chegarem entre as páginas.';
  }

  return (
    <Sim
      title="Duas formas de paginar um feed"
      intro="Um feed tem os posts 1 a 30, do mais novo para o mais antigo, cinco por página. As duas colunas já carregaram a página 1. Deixe posts novos chegarem entre as páginas e compare o que cada tipo de paginação mostra em seguida."
    >
      <Row>
        <Button primary onClick={() => setFeed(load)}>
          Carregar próxima página
        </Button>
        <Button
          onClick={() => setFeed((f) => ({ ...f, newest: f.newest + 2 }))}
        >
          Chegam 2 posts novos
        </Button>
        <Button onClick={() => setFeed(START)}>Recomeçar</Button>
      </Row>
      <div className="flex flex-wrap gap-4">
        <Column
          title="Offset"
          query={
            offsetDone
              ? 'nada mais'
              : `ORDER BY id DESC LIMIT 5 OFFSET ${feed.offset.flat().length}`
          }
          pages={feed.offset}
        />
        <Column
          title="Cursor"
          query={
            last === 1
              ? 'nada mais'
              : `WHERE id < ${last} ORDER BY id DESC LIMIT 5`
          }
          pages={feed.cursor}
        />
      </div>
      <Readout
        items={[
          ['Offset: posts repetidos', twice],
          ['Cursor: posts repetidos', repeated(feed.cursor)],
          ['Posts no feed', feed.newest],
        ]}
      />
      <Note>{note}</Note>
    </Sim>
  );
};
