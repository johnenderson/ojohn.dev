'use client';

import { useState } from 'react';

import { Facts, Note, Segmented, Sim } from './kit';

type Model = 'rel' | 'kv' | 'doc' | 'wide' | 'graph' | 'search';

// Exemplos e descrições traduzidos do script da fonte (ver NOTICE.md).
const MODELS: Record<
  Model,
  { code: string; shape: string; good: string; weak: string; tools: string }
> = {
  rel: {
    code: "users\n id  name  city\n 42  Ada   Malmö\n\norders\n id    user_id  total  placed_at\n 9001  42       120    2026-09-01\n 9002  42       35     2026-09-14\n\nSELECT o.id, o.total\nFROM orders o JOIN users u ON u.id = o.user_id\nWHERE u.city = 'Malmö';",
    shape: 'Tabelas de linhas com esquema fixo, ligadas por chaves.',
    good: 'Joins, transações, restrições e perguntas novas que você não previu.',
    weak: 'Espalhar um banco por muitas máquinas exige um trabalho deliberado de sharding.',
    tools: 'PostgreSQL, MySQL, SQL Server',
  },
  kv: {
    code: 'GET user:42\n→ {"name":"Ada","city":"Malmö"}\n\nGET order:9001\n→ {"user":42,"total":120}\n\nSET cart:42 "[...]" EX 3600',
    shape: 'Um hash map gigante: uma chave e um valor opaco.',
    good: 'Uma busca por chave em qualquer escala, em micro a milissegundos. Caches, sessões, carrinhos.',
    weak: 'Qualquer coisa além de “pegue esta chave”: sem consultas por valor, sem joins.',
    tools: 'Redis, DynamoDB, Memcached',
  },
  doc: {
    code: '{\n  "_id": 42, "name": "Ada", "city": "Malmö",\n  "orders": [\n    { "id": 9001, "total": 120, "items": ["keyboard"] },\n    { "id": 9002, "total": 35,  "items": ["cable"] }\n  ]\n}',
    shape: 'Documentos JSON autocontidos, muitas vezes com dados aninhados.',
    good: 'Ler ou gravar um objeto inteiro de uma vez; campos que variam entre registros.',
    weak: 'Joins entre documentos e relações muitos para muitos; dados duplicados divergem.',
    tools: 'MongoDB, Firestore, Couchbase',
  },
  wide: {
    code: 'PRIMARY KEY ((user_id), placed_at)\n\nuser_id  placed_at   order_id  total\n42       2026-09-14  9002      35\n42       2026-09-01  9001      120\n\n/* uma partição por usuário, linhas ordenadas por tempo:\n   "últimos pedidos do usuário 42" é uma leitura só */',
    shape:
      'Linhas agrupadas em partições por chave e ordenadas dentro de cada partição.',
    good: 'Volumes enormes de escrita e leituras ordenadas por tempo dentro de uma chave: mensagens, eventos, feeds.',
    weak: 'Qualquer consulta fora do formato da chave de partição; você desenha as tabelas por consulta.',
    tools: 'Cassandra, ScyllaDB, HBase, Bigtable',
  },
  graph: {
    code: "(Ada)-[:BOUGHT]->(Keyboard)<-[:BOUGHT]-(Bo)\n(Bo)-[:BOUGHT]->(Wrist rest)\n\nMATCH (:User {name:'Ada'})-[:BOUGHT]->(p)\n      <-[:BOUGHT]-(other)-[:BOUGHT]->(rec)\nRETURN rec   /* → Wrist rest */",
    shape: 'Nós e as relações entre eles, os dois de primeira classe.',
    good: 'Muitos saltos entre relações: amigos de amigos, redes de fraude, recomendações.',
    weak: 'Análises e varreduras em massa sobre tudo; fazer sharding de um grafo é difícil.',
    tools: 'Neo4j, Amazon Neptune',
  },
  search: {
    code: 'termo         documentos\n"wireless"    17, 204, 9001\n"keyboard"    9001, 9310\n"ergonomic"   204, 9001\n\nbusca "wireless keyboard"\n→ cruza as listas → 9001, ordenado por relevância',
    shape:
      'Um índice invertido: cada palavra aponta para os documentos que a contêm.',
    good: 'Busca em texto completo, ordenação por relevância, tolerância a erro de digitação, facetas.',
    weak: 'Ser a fonte da verdade: as atualizações aparecem com um pequeno atraso, então alimente a partir do banco principal.',
    tools: 'Elasticsearch, OpenSearch, Solr',
  },
};

export const DataModelSim = () => {
  const [model, setModel] = useState<Model>('rel');
  const { code, shape, good, weak, tools } = MODELS[model];

  return (
    <Sim
      title="O mesmo cliente e seus pedidos, de seis formas"
      intro="Escolha um modelo e compare como os dados são guardados e consultados."
    >
      <Segmented
        label="Modelo de dados"
        value={model}
        options={[
          ['rel', 'Relacional'],
          ['kv', 'Chave-valor'],
          ['doc', 'Documento'],
          ['wide', 'Colunar largo'],
          ['graph', 'Grafo'],
          ['search', 'Índice de busca'],
        ]}
        onChange={setModel}
      />
      <pre className="m-0 overflow-x-auto rounded-md border border-site-border-muted bg-site-background p-3 text-xs">
        <code>{code}</code>
      </pre>
      <Facts
        items={[
          ['Formato', shape],
          ['Bom em', good],
          ['Fraco em', weak],
          ['Exemplos', tools],
        ]}
      />
    </Sim>
  );
};

const COLUMNS = ['id', 'user', 'total', 'date'];
const ROWS = [
  ['9001', '42', '120', '09-01'],
  ['9002', '42', '35', '09-14'],
  ['9003', '7', '64', '09-15'],
  ['9004', '19', '210', '09-20'],
];
const HOT = 2;

const Cell = ({ value, hot }: { value: string; hot: boolean }) => (
  <span
    className="rounded border py-2 text-center text-[0.65rem] whitespace-nowrap sm:text-xs"
    style={{
      borderColor: hot ? 'var(--sd-b)' : 'var(--site-border-muted)',
      background: hot ? 'var(--sd-b)' : undefined,
      color: hot ? 'var(--site-background)' : 'var(--site-foreground)',
    }}
  >
    {value}
  </span>
);

export const RowColumnFigure = () => {
  const strip = (title: string, cells: [string, boolean][], total: string) => (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-bold text-site-foreground">{title}</span>
      <div className="grid grid-cols-8 gap-0.5 font-mono text-xs">
        {cells.map(([value, hot], i) => (
          <Cell key={i} value={value} hot={hot} />
        ))}
      </div>
      <span className="text-xs text-site-body-muted">{total}</span>
    </div>
  );
  const byRow = ROWS.flatMap((row) =>
    row.map((value, j): [string, boolean] => [value, j === HOT]),
  );
  const byColumn = COLUMNS.flatMap((_, j) =>
    ROWS.map((row): [string, boolean] => [row[j], j === HOT]),
  );

  return (
    <Sim
      title="Linhas ou colunas no disco"
      intro="Compare onde ficam, no disco, as células da coluna em azul."
    >
      <div className="flex flex-col gap-1">
        <span className="text-xs font-bold text-site-foreground">
          Tabela: orders
        </span>
        <div className="grid w-60 grid-cols-4 gap-0.5 font-mono text-xs">
          {COLUMNS.map((column) => (
            <span key={column} className="text-center text-site-body-muted">
              {column}
            </span>
          ))}
          {byRow.map(([value, hot], i) => (
            <Cell key={i} value={value} hot={hot} />
          ))}
        </div>
      </div>
      {strip(
        'Armazenamento por linha no disco',
        byRow,
        'Soma dos totais: lê as 16 células, linha por linha',
      )}
      {strip(
        'Armazenamento colunar no disco',
        byColumn,
        'Soma dos totais: lê 4 células numa sequência só',
      )}
      <Note>
        Para somar uma coluna (em azul), o armazenamento por linha lê todas as
        linhas; o colunar lê um trecho contínuo. Por isso warehouses como
        BigQuery, Redshift e ClickHouse guardam colunas, que também comprimem
        muito melhor, e bancos transacionais guardam linhas, para ler ou
        atualizar um pedido num lugar só.
      </Note>
    </Sim>
  );
};
