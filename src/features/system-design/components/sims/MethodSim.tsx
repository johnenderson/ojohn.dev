'use client';

import { useState } from 'react';

import { bytes, compact, round } from './chart';
import { Readout, Row, Segmented, Sim } from './kit';

const PHASES = [
  ['Esclarecer', 5],
  ['Estimar', 5],
  ['Desenho geral', 15],
  ['Aprofundar', 15],
  ['Fechar', 5],
] as const;

export const Timeline = () => (
  <Sim
    title="O orçamento de tempo, em escala"
    intro="A largura de cada etapa é proporcional aos minutos dela."
  >
    <ol className="m-0 flex h-[23rem] list-none flex-col gap-1 p-0 text-sm sm:h-auto sm:flex-row">
      {PHASES.map(([name, minutes]) => (
        <li
          key={name}
          className={`m-0 flex items-center justify-between gap-2 rounded-md border px-3 sm:block sm:p-2 sm:text-center ${
            name === 'Aprofundar'
              ? 'border-site-primary'
              : 'border-site-border-muted'
          }`}
          style={{ flex: `${minutes} 1 0` }}
        >
          <strong className="text-site-foreground sm:block">{name}</strong>
          <span>{minutes} min</span>
        </li>
      ))}
    </ol>
    {/* Régua dos minutos em que cada etapa começa; só com a barra deitada. */}
    <div
      aria-hidden="true"
      className="relative hidden h-4 font-mono text-xs text-site-body-muted sm:block"
    >
      {[0, 5, 10, 25, 40].map((minute) => (
        <span
          key={minute}
          className="absolute"
          style={{ left: `${(minute / 45) * 100}%` }}
        >
          {minute}
        </span>
      ))}
      <span className="absolute right-0">45 min</span>
    </div>
  </Sim>
);

type Fields = 'dau' | 'reads' | 'writes' | 'size' | 'years';
type Preset = 'url' | 'feed' | 'chat' | 'photo';

const PRESETS: Record<Preset, Record<Fields, string>> = {
  url: { dau: '10', reads: '33', writes: '0.33', size: '0.5', years: '10' },
  feed: { dau: '300', reads: '10', writes: '2', size: '1', years: '5' },
  chat: { dau: '50', reads: '40', writes: '40', size: '0.1', years: '5' },
  photo: { dau: '500', reads: '30', writes: '0.2', size: '2000', years: '10' },
};

const LABELS: [Fields, string][] = [
  ['dau', 'Usuários ativos por dia (milhões)'],
  ['reads', 'Leituras por usuário por dia'],
  ['writes', 'Escritas por usuário por dia'],
  ['size', 'Tamanho de uma escrita (KB)'],
  ['years', 'Guardar os dados por (anos)'],
];

type Verdict = [level: 'g' | 'o' | 'r', text: string];
const VERDICT = { g: 'Tranquilo', o: 'Atenção', r: 'Pesado' };

export const EstimatorSim = () => {
  const [fields, setFields] = useState(PRESETS.feed);
  const [preset, setPreset] = useState<Preset | ''>('feed');
  const [peak, setPeak] = useState(2);
  const [copies, setCopies] = useState(3);

  const value = (key: Fields) => Math.max(0, Number(fields[key]) || 0);
  const users = value('dau') * 1e6;
  const size = value('size') * 1000;
  const writes = (users * value('writes')) / 86400;
  const reads = (users * value('reads')) / 86400;
  const day = users * value('writes') * size;
  const total = day * 365 * value('years') * copies;
  const out = reads * size;

  // De onde sai cada resultado, para a conta poder ser dita em voz alta.
  const plain = (key: Fields) => value(key).toLocaleString('pt-BR');
  const perSecond = (key: Fields) =>
    `${compact(users)} × ${plain(key)} ÷ 86.400`;

  const peakReads = reads * peak;
  const peakWrites = writes * peak;
  const rate = (n: number) => `${compact(n)}/s`;
  const verdicts: Verdict[] = [
    peakReads > 50000
      ? [
          'r',
          `Pico de ${rate(
            peakReads,
          )} leituras: sirva do cache e use réplicas de leitura. Um banco só não aguenta.`,
        ]
      : peakReads > 5000
      ? [
          'o',
          `Pico de ${rate(
            peakReads,
          )} leituras: perto do limite confortável de um banco. Um cache e uma ou duas réplicas dão folga.`,
        ]
      : [
          'g',
          `Pico de ${rate(
            peakReads,
          )} leituras: um banco bem indexado, com réplica para failover, dá conta.`,
        ],
    peakWrites > 10000
      ? [
          'r',
          `Pico de ${rate(
            peakWrites,
          )} escritas: mais do que um primário aceita. Faça sharding ou use um banco feito para escrita, como o Cassandra.`,
        ]
      : peakWrites > 1000
      ? [
          'o',
          `Pico de ${rate(
            peakWrites,
          )} escritas: um primário ajustado aguenta; vigie linhas quentes e a quantidade de índices.`,
        ]
      : ['g', `Pico de escrita de ${rate(peakWrites)}: um primário sobra.`],
    total > 1e14
      ? [
          'r',
          `${bytes(total)} em ${value(
            'years',
          )} anos: particione entre muitas máquinas e deixe os arquivos grandes em armazenamento de objetos.`,
        ]
      : total > 5e12
      ? [
          'o',
          `${bytes(total)} em ${value(
            'years',
          )} anos: mais do que um servidor deve guardar. Planeje o particionamento desde o começo.`,
        ]
      : [
          'g',
          `${bytes(total)} em ${value(
            'years',
          )} anos: cabe num servidor de banco, com espaço para crescer.`,
        ],
  ];
  if (out > 1e9) {
    verdicts.push([
      'r',
      `Tráfego de leitura perto de ${bytes(
        out,
      )}/s: sirva o conteúdo por uma CDN.`,
    ]);
  }

  return (
    <Sim
      title="Estimativa de capacidade"
      intro="Escolha um exemplo ou mude os números."
    >
      <Row>
        <span>Exemplo</span>
        <Segmented<Preset | ''>
          label="Exemplo"
          value={preset}
          options={[
            ['url', 'Encurtador de URL'],
            ['feed', 'Feed de notícias'],
            ['chat', 'Chat'],
            ['photo', 'Fotos'],
          ]}
          onChange={(next) => {
            if (!next) return;
            setPreset(next);
            setFields(PRESETS[next]);
          }}
        />
      </Row>
      <div className="grid gap-4 xl:grid-cols-2 xl:items-start">
        <div className="flex flex-col gap-3">
          <div className="grid gap-2 text-sm sm:grid-cols-2">
            {LABELS.map(([key, label]) => (
              <label key={key} className="flex flex-col justify-end gap-1">
                {label}
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={fields[key]}
                  onChange={(event) => {
                    setPreset('');
                    setFields({ ...fields, [key]: event.target.value });
                  }}
                  className="rounded border border-site-border-muted bg-site-card p-1 text-site-foreground"
                />
              </label>
            ))}
          </div>
          <Row>
            <span>Fator de pico</span>
            <Segmented
              label="Fator de pico"
              value={peak}
              options={[
                [2, '2× a média'],
                [3, '3×'],
                [5, '5×'],
                [10, '10× (promoção)'],
              ]}
              onChange={setPeak}
            />
          </Row>
          <Row>
            <span>Cópias guardadas</span>
            <Segmented
              label="Cópias guardadas"
              value={copies}
              options={[
                [1, '1 (sem réplica)'],
                [3, '3 (o usual)'],
              ]}
              onChange={setCopies}
            />
          </Row>
        </div>
        <Readout
          items={[
            ['QPS de escrita', rate(writes), perSecond('writes')],
            ['QPS de leitura', rate(reads), perSecond('reads')],
            ['Pico de leitura', rate(peakReads), `${rate(reads)} × ${peak}`],
            [
              'Dados novos por dia',
              bytes(day),
              `${compact(users * value('writes'))} escritas × ${plain(
                'size',
              )} KB`,
            ],
            [
              'Armazenamento total',
              bytes(total),
              `por dia × 365 × ${plain('years')} anos × ${copies}`,
            ],
            [
              'Banda de escrita',
              `${bytes(writes * size)}/s`,
              `leitura sai a ${bytes(out)}/s`,
            ],
          ]}
        />
      </div>
      <p className="m-0 font-mono text-xs tracking-wider text-site-body-muted uppercase">
        O que esses números implicam
      </p>
      <ul aria-live="polite" className="m-0 list-none p-0 text-sm">
        {verdicts.map(([level, text]) => (
          <li key={text} className="m-0 flex items-start gap-3 py-1">
            <strong
              className="w-20 shrink-0 rounded-sm py-0.5 text-center font-mono text-[0.6875rem] tracking-wider uppercase"
              style={{
                color: `var(--sd-${level})`,
                background: `color-mix(in srgb, var(--sd-${level}) 14%, transparent)`,
              }}
            >
              {VERDICT[level]}
            </strong>
            <span>{text}</span>
          </li>
        ))}
      </ul>
      <p className="m-0 text-xs text-site-body-muted">
        Os limites são regras de bolso para raciocinar em voz alta: um banco
        relacional ajustado aguenta alguns milhares de escritas e dezenas de
        milhares de leituras simples por segundo; um nó de Redis, cerca de{' '}
        {round(100000, 0)} operações simples por segundo.
      </p>
    </Sim>
  );
};

// [operação, nanossegundos, grupo]
const LATENCIES = [
  ['Referência ao cache L1', 1, 'mem'],
  ['Erro de previsão de desvio', 3, 'mem'],
  ['Referência ao cache L2', 4, 'mem'],
  ['Travar e destravar um mutex', 17, 'mem'],
  ['Referência à memória principal', 100, 'mem'],
  ['Comprimir 1 KB (codec rápido)', 2000, 'mem'],
  ['Ler 1 MB em sequência da memória', 3000, 'mem'],
  ['Leitura aleatória de 4 KB no SSD', 16000, 'disk'],
  ['Ler 1 MB em sequência do SSD', 49000, 'disk'],
  ['Ida e volta dentro do data center', 500000, 'net'],
  ['Ler 1 MB em sequência do HD', 825000, 'disk'],
  ['Busca (seek) no HD', 2000000, 'disk'],
  ['Ida e volta entre a Europa e a Califórnia', 150000000, 'net'],
] as const;

const COLORS = { mem: 'var(--sd-b)', disk: 'var(--sd-o)', net: 'var(--sd-p)' };

const real = (ns: number) => {
  if (ns < 1e3) return `${ns} ns`;
  if (ns < 1e6) return `${round(ns / 1e3)} µs`;
  return `${round(ns / 1e6)} ms`;
};

// 1 ns vira 1 segundo.
const human = (s: number) => {
  if (s < 60) return `${s} s`;
  if (s < 3600) return `${round(s / 60)} min`;
  if (s < 86400) return `${round(s / 3600)} h`;
  if (s < 86400 * 365) return `${round(s / 86400)} dias`;
  return `${round(s / (86400 * 365))} anos`;
};

export const LatencySim = () => {
  const [scaled, setScaled] = useState(false);

  return (
    <Sim
      title="Quanto demora cada operação"
      intro="Troque a unidade para sentir a diferença entre as operações."
    >
      <Segmented
        label="Unidades"
        value={scaled ? 1 : 0}
        options={[
          [0, 'Tempo real'],
          [1, 'Se 1 ns durasse 1 segundo'],
        ]}
        onChange={(option) => setScaled(option === 1)}
      />
      <dl className="m-0 flex flex-col gap-2 text-sm">
        {LATENCIES.map(([name, ns, group]) => (
          <div key={name} className="flex flex-wrap items-center gap-x-3">
            <dt className="basis-full sm:basis-64">{name}</dt>
            <span className="h-3 flex-1" aria-hidden="true">
              <span
                className="block h-full rounded-sm"
                style={{
                  width: `${((Math.log10(ns) + 1) / 10) * 100}%`,
                  background: COLORS[group],
                }}
              />
            </span>
            <dd className="m-0 w-24 text-right font-mono text-site-foreground">
              {scaled ? human(ns) : real(ns)}
            </dd>
          </div>
        ))}
      </dl>
      <Row>
        <span style={{ color: COLORS.mem }}>■ CPU e memória</span>
        <span style={{ color: COLORS.disk }}>■ Armazenamento</span>
        <span style={{ color: COLORS.net }}>■ Rede</span>
      </Row>
      <p className="m-0 text-xs text-site-body-muted">
        Escala logarítmica. São ordens de grandeza arredondadas para o hardware
        dos anos 2020, não benchmarks.
      </p>
    </Sim>
  );
};
