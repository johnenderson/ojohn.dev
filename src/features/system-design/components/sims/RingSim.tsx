'use client';

import { useState } from 'react';

import { hash32 } from './hash';
import { Button, Note, Readout, Row, Segmented, Sim } from './kit';

const ALL = ['A', 'B', 'C', 'D', 'E', 'F'];
const COLORS = [
  'var(--sd-b)',
  'var(--sd-g)',
  'var(--sd-o)',
  'var(--sd-r)',
  'var(--sd-p)',
  'var(--sd-t)',
];
const KEYS = Array.from({ length: 48 }, (_, i) => `key-${i + 1}`);
const CENTER = 210;
const RADIUS = 160;

const color = (server: string) => COLORS[ALL.indexOf(server)];

// Posição no anel, em [0, 1).
const hash = (text: string) => hash32(text) / 4294967296;

const ringOf = (servers: string[], spots: number) =>
  servers
    .flatMap((server) =>
      Array.from({ length: spots }, (_, v) => ({
        server,
        at: hash(`${server}#${v}`),
      })),
    )
    .sort((a, b) => a.at - b.at);

const clockwiseFrom = (ring: ReturnType<typeof ringOf>, at: number) => {
  const start = Math.max(
    0,
    ring.findIndex((point) => point.at >= at),
  );
  return [...ring.slice(start), ...ring.slice(0, start)];
};

const ownersOf = (servers: string[], spots: number) => {
  const ring = ringOf(servers, spots);
  return KEYS.map((key) => clockwiseFrom(ring, hash(key))[0].server);
};

const modOwnersOf = (servers: string[]) =>
  KEYS.map(
    (key) => servers[Math.floor(hash(key) * 4294967296) % servers.length],
  );

const xy = (at: number, radius: number) => {
  const angle = at * 2 * Math.PI - Math.PI / 2;
  return [
    CENTER + radius * Math.cos(angle),
    CENTER + radius * Math.sin(angle),
  ].map((value) => Number(value.toFixed(2)));
};

const arc = (from: number, to: number) => {
  const span = (to - from + 1) % 1 || 1;
  const [x0, y0] = xy(from, RADIUS);
  const [x1, y1] = xy(to, RADIUS);
  return `M${x0} ${y0} A${RADIUS} ${RADIUS} 0 ${
    span > 0.5 ? 1 : 0
  } 1 ${x1} ${y1}`;
};

export const RingSim = () => {
  const [servers, setServers] = useState(['A', 'B', 'C']);
  const [spots, setSpots] = useState(1);
  const [selected, setSelected] = useState('key-7');
  const [move, setMove] = useState<{
    ring: number;
    mod: number;
    what: string;
  }>();

  const ring = ringOf(servers, spots);
  const owners = ownersOf(servers, spots);
  const counts = servers.map(
    (server) => owners.filter((owner) => owner === server).length,
  );
  const even = KEYS.length / servers.length;
  const scale = Math.max(even, ...counts) * 1.12;
  const replicas = [
    ...new Set(clockwiseFrom(ring, hash(selected)).map((p) => p.server)),
  ].slice(0, 3);

  const change = (next: string[], what: string) => {
    const differ = (a: string[], b: string[]) =>
      a.filter((owner, i) => owner !== b[i]).length;
    setMove({
      ring: differ(owners, ownersOf(next, spots)),
      mod: differ(modOwnersOf(servers), modOwnersOf(next)),
      what,
    });
    setServers(next);
  };

  const moved = (value?: number) =>
    value === undefined
      ? 'nenhuma ainda'
      : `${value} de ${KEYS.length} (${Math.round(
          (value / KEYS.length) * 100,
        )}%)`;

  return (
    <Sim title="Simulador: o anel">
      <Row>
        <Button
          disabled={servers.length >= ALL.length}
          onClick={() => {
            const added = ALL.find((server) => !servers.includes(server))!;
            change([...servers, added], `adicionar ${added}`);
          }}
        >
          Adicionar servidor
        </Button>
        <Button
          disabled={servers.length <= 2}
          onClick={() =>
            change(servers.slice(0, -1), `remover ${servers.at(-1)}`)
          }
        >
          Remover servidor
        </Button>
        <span>Posições por servidor</span>
        <Segmented
          label="Posições por servidor"
          value={spots}
          options={[
            [1, '1'],
            [64, '64 virtuais'],
          ]}
          onChange={(value) => {
            setSpots(value);
            setMove(undefined);
          }}
        />
      </Row>
      <svg
        viewBox="0 0 420 420"
        role="img"
        aria-label={`Anel com ${servers.length} servidores e ${KEYS.length} chaves`}
        className="mx-auto w-full max-w-md"
      >
        {ring.map((point, i) => (
          <path
            key={`${point.server}${point.at}`}
            d={arc(ring.at(i - 1)!.at, point.at)}
            fill="none"
            stroke={color(point.server)}
            strokeWidth={12}
            strokeOpacity={0.4}
          />
        ))}
        {ring.map((point) => {
          const [x, y] = xy(point.at, RADIUS);
          const [lx, ly] = xy(point.at, RADIUS + 22);
          const size = spots > 1 ? 5 : 13;
          return (
            <g key={`${point.server}${point.at}`} fill={color(point.server)}>
              <rect
                x={x - size / 2}
                y={y - size / 2}
                width={size}
                height={size}
                rx={2}
              />
              {spots === 1 ? (
                <text x={lx} y={ly + 5} textAnchor="middle" fontWeight={700}>
                  {point.server}
                </text>
              ) : null}
            </g>
          );
        })}
        {KEYS.map((key, i) => {
          const [x, y] = xy(hash(key), RADIUS - 26);
          return (
            <circle
              key={key}
              cx={x}
              cy={y}
              r={key === selected ? 7 : 4.5}
              fill={color(owners[i])}
              stroke={key === selected ? 'var(--site-foreground)' : 'none'}
              strokeWidth={2}
              className="cursor-pointer"
              onClick={() => setSelected(key)}
            >
              <title>{`${key} em ${owners[i]}`}</title>
            </circle>
          );
        })}
        <text
          x={CENTER}
          y={CENTER - 4}
          textAnchor="middle"
          fontWeight={700}
          fill="var(--site-foreground)"
        >
          {`${servers.length} servidores`}
        </text>
        <text
          x={CENTER}
          y={CENTER + 16}
          textAnchor="middle"
          fontSize={12}
          fill="var(--site-body-muted)"
        >
          {`${KEYS.length} chaves, ${spots * servers.length} posições`}
        </text>
      </svg>
      <Readout
        items={[
          ['Chaves movidas no anel', moved(move?.ring)],
          ['Com hash mod N', moved(move?.mod)],
        ]}
      />
      {move ? <Note>Depois de {move.what}.</Note> : null}
      <p className="m-0 text-sm font-medium">
        Chaves por servidor (a linha é a divisão perfeitamente igual)
      </p>
      {servers.map((server, i) => (
        <div key={server} className="flex items-center gap-3 font-mono text-sm">
          <span style={{ color: color(server) }}>{server}</span>
          <span className="relative h-3 flex-1 rounded-sm bg-site-border-subtle">
            <span
              className="block h-full rounded-sm"
              style={{
                width: `${(counts[i] / scale) * 100}%`,
                background: color(server),
              }}
            />
            <span
              className="absolute -top-0.5 h-4 border-l border-dashed border-site-foreground"
              style={{ left: `${(even / scale) * 100}%` }}
            />
          </span>
          <span className="w-6 text-right">{counts[i]}</span>
        </div>
      ))}
      <label className="flex flex-wrap items-center gap-2 text-sm">
        Escolha uma chave para ver onde ela mora (fator de replicação 3)
        <select
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
          className="rounded border border-site-border-muted bg-site-card p-1"
        >
          {KEYS.map((key) => (
            <option key={key}>{key}</option>
          ))}
        </select>
      </label>
      <Note>
        {selected} cai na posição {hash(selected).toFixed(3).replace('.', ',')}.
        Primário: {replicas[0]}.{' '}
        {replicas.length > 2
          ? `Réplicas, os próximos servidores distintos no sentido horário: ${replicas[1]} e ${replicas[2]}.`
          : `Réplica: ${replicas[1]}. Com dois servidores, não há onde guardar a terceira cópia.`}
      </Note>
      <Note>
        Adicione um servidor e compare os dois contadores. Depois mude para 64
        posições virtuais por servidor e veja as barras se igualarem. Também dá
        para clicar em qualquer chave no anel.
      </Note>
    </Sim>
  );
};
