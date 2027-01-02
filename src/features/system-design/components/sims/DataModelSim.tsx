'use client';

import { useState } from 'react';

import { Chart } from './chart';
import { Note, Readout, Segmented, Sim } from './kit';

type Model = 'rel' | 'kv' | 'doc' | 'wide' | 'graph' | 'search';

// Exemplos e descrições próprios: na fonte, estes textos vêm do script.
const MODELS: Record<
  Model,
  { code: string; shape: string; good: string; weak: string; tools: string }
> = {
  rel: {
    code: "clientes (id, nome, cidade)\n  7, 'Lia', 'Recife'\n\npedidos (id, cliente_id, total)\n  501, 7, 90\n  502, 7, 40\n\nSELECT p.id, p.total\nFROM pedidos p\nJOIN clientes c ON c.id = p.cliente_id\nWHERE c.cidade = 'Recife';",
    shape: 'Tabelas com esquema fixo, ligadas por chaves.',
    good: 'Joins, transações, restrições e perguntas que você não previu.',
    weak: 'Dividir um banco entre várias máquinas exige sharding planejado.',
    tools: 'PostgreSQL, MySQL, SQL Server',
  },
  kv: {
    code: 'GET cliente:7\n→ {"nome":"Lia","cidade":"Recife"}\n\nGET pedido:501\n→ {"cliente":7,"total":90}\n\nSET sessao:abc "7" EX 1800',
    shape: 'Um mapa gigante de chave para um valor que o banco não interpreta.',
    good: 'Buscar por chave, muito rápido em qualquer escala: cache, sessão, carrinho.',
    weak: 'Qualquer pergunta que não seja pela chave.',
    tools: 'Redis, DynamoDB, Memcached',
  },
  doc: {
    code: '{\n  "_id": 7,\n  "nome": "Lia",\n  "cidade": "Recife",\n  "pedidos": [\n    { "id": 501, "total": 90 },\n    { "id": 502, "total": 40 }\n  ]\n}',
    shape: 'Documentos JSON completos, com dados aninhados.',
    good: 'Ler ou gravar o objeto inteiro de uma vez; campos que variam entre registros.',
    weak: 'Relações entre documentos; dados duplicados que divergem.',
    tools: 'MongoDB, Firestore, Couchbase',
  },
  wide: {
    code: 'PRIMARY KEY ((cliente_id), criado_em)\n\ncliente_id  criado_em   pedido  total\n7           2026-10-02  502     40\n7           2026-09-20  501     90\n\n-- uma partição por cliente, já ordenada:\n-- os últimos pedidos saem em uma leitura',
    shape:
      'Linhas agrupadas por uma chave de partição e ordenadas dentro dela.',
    good: 'Muitas escritas e leituras por tempo dentro de uma chave: mensagens, eventos.',
    weak: 'Consultas que não seguem a chave de partição: desenha-se uma tabela por consulta.',
    tools: 'Cassandra, ScyllaDB, HBase, Bigtable',
  },
  graph: {
    code: "(Lia)-[:COMPROU]->(Teclado)<-[:COMPROU]-(Rui)\n(Rui)-[:COMPROU]->(Mouse)\n\nMATCH (:Cliente {nome:'Lia'})-[:COMPROU]->()\n  <-[:COMPROU]-()-[:COMPROU]->(sugestao)\nRETURN sugestao  // Mouse",
    shape: 'Nós e relações, ambos guardados como dados.',
    good: 'Vários saltos entre relações: amigos de amigos, fraude, recomendação.',
    weak: 'Varreduras e análises sobre tudo; dividir um grafo é difícil.',
    tools: 'Neo4j, Amazon Neptune',
  },
  search: {
    code: 'termo       documentos\n"teclado"   501, 830\n"sem"       114, 501\n"fio"       114, 501, 977\n\nbusca "teclado sem fio"\n→ cruza as listas → 501, ordenado por relevância',
    shape:
      'Índice invertido: cada palavra aponta para os documentos que a contêm.',
    good: 'Busca em texto, relevância, tolerância a erro de digitação, filtros.',
    weak: 'Ser a fonte da verdade: atualiza com um pequeno atraso, alimentado pelo banco principal.',
    tools: 'Elasticsearch, OpenSearch, Solr',
  },
};

export const DataModelSim = () => {
  const [model, setModel] = useState<Model>('rel');
  const { code, shape, good, weak, tools } = MODELS[model];

  return (
    <Sim title="O mesmo cliente e seus pedidos, de seis formas">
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
      <Readout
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

const ROWS = [
  ['9001', '42', '120'],
  ['9002', '42', '35'],
  ['9003', '7', '64'],
];

export const RowColumnFigure = () => {
  const strip = (y: number, title: string, cells: [string, boolean][]) => (
    <g>
      <text x={20} y={y - 10}>
        {title}
      </text>
      {cells.map(([value, total], i) => (
        <g key={i}>
          <rect
            x={20 + i * 84}
            y={y}
            width={80}
            height={32}
            rx={4}
            fill={total ? 'var(--sd-b)' : 'none'}
            stroke={total ? 'var(--sd-b)' : 'var(--site-border-muted)'}
          />
          <text
            x={60 + i * 84}
            y={y + 21}
            textAnchor="middle"
            fill={total ? 'var(--site-background)' : 'var(--site-foreground)'}
          >
            {value}
          </text>
        </g>
      ))}
    </g>
  );
  const byRow = ROWS.flatMap((row) =>
    row.map((value, j): [string, boolean] => [value, j === 2]),
  );
  const byColumn = [0, 1, 2].flatMap((j) =>
    ROWS.map((row): [string, boolean] => [row[j], j === 2]),
  );

  return (
    <Sim title="Linhas ou colunas no disco">
      <Chart
        label="Ordem das células em disco, por linha e por coluna"
        height={170}
      >
        {strip(36, 'Por linha: id, cliente, total, id, cliente, total…', byRow)}
        {strip(
          118,
          'Por coluna: todos os ids, depois clientes, depois totais',
          byColumn,
        )}
      </Chart>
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
