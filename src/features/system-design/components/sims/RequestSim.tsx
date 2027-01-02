'use client';

import { useState } from 'react';

import { Chart, round, ticks } from './chart';
import { Check, Note, Readout, Row, Segmented, Sim } from './kit';

type Protocol = 'h1' | 'h2' | 'h3';

const DNS = 20;
const SERVER = 60;
const DOWNLOAD = 32;

const phasesFor = (rtt: number, protocol: Protocol, reuse: boolean) => {
  const quic = protocol === 'h3';
  const rows = [
    { name: 'Consulta DNS', ms: reuse ? 0 : DNS, setup: true },
    {
      name: quic ? 'Handshake de transporte' : 'Handshake TCP',
      ms: reuse || quic ? 0 : rtt,
      setup: true,
    },
    {
      name: quic ? 'Handshake QUIC + TLS 1.3' : 'Handshake TLS',
      ms: reuse ? 0 : protocol === 'h1' ? 2 * rtt : rtt,
      setup: true,
    },
    { name: 'Requisição e servidor', ms: rtt + SERVER, setup: false },
    { name: 'Download de 200 KB', ms: DOWNLOAD, setup: false },
  ];
  let start = 0;
  return rows.map((row) => {
    const placed = { ...row, start };
    start += row.ms;
    return placed;
  });
};

export const RequestSim = () => {
  const [rtt, setRtt] = useState(40);
  const [protocol, setProtocol] = useState<Protocol>('h2');
  const [reuse, setReuse] = useState(false);

  const phases = phasesFor(rtt, protocol, reuse);
  const setup = phases[3].start;
  const firstByte = setup + phases[3].ms;
  const total = firstByte + DOWNLOAD;
  const scale = ticks(Math.max(100, total * 1.08), 6);
  const x = (ms: number) => 210 + (520 * ms) / scale.at(-1)!;

  let note = `A conexão custa ${setup} ms antes de o seu código ver a requisição. Experimente outras distâncias e protocolos, ou repita a requisição.`;
  if (reuse) {
    note =
      'Reaproveitar a conexão pula o DNS e os dois handshakes. É por isso que clientes HTTP mantêm pools de conexões.';
  } else if (rtt === 150) {
    note = `A distância multiplica cada ida e volta. Com um ponto de presença de CDN na mesma cidade, a conexão cairia de ${setup} ms para ${
      phasesFor(10, protocol, false)[3].start
    } ms.`;
  } else if (protocol === 'h1') {
    note =
      'O TLS 1.2 gasta duas idas e voltas para combinar as chaves. O TLS 1.3 precisa de uma, e o HTTP/3 ainda junta o handshake TCP ao do QUIC.';
  }

  return (
    <Sim title="Simulador: para onde vai o tempo">
      <Row>
        <span>Distância do servidor</span>
        <Segmented
          label="Distância do servidor"
          value={rtt}
          options={[
            [10, 'Mesma cidade, 10 ms de RTT'],
            [40, 'Mesmo continente, 40 ms'],
            [150, 'Outro lado do mundo, 150 ms'],
          ]}
          onChange={setRtt}
        />
      </Row>
      <Row>
        <span>Protocolo</span>
        <Segmented
          label="Protocolo"
          value={protocol}
          options={[
            ['h1', 'HTTP/1.1, TLS 1.2'],
            ['h2', 'HTTP/2, TLS 1.3'],
            ['h3', 'HTTP/3 (QUIC)'],
          ]}
          onChange={setProtocol}
        />
        <Check checked={reuse} onChange={setReuse}>
          Repetir a requisição numa conexão aberta
        </Check>
      </Row>
      <Chart label="Cascata das fases da requisição" height={230}>
        {scale.map((ms) => (
          <g key={ms}>
            <path d={`M${x(ms)} 10V200`} stroke="var(--site-border-muted)" />
            <text x={x(ms)} y={218} textAnchor="middle">
              {ms} ms
            </text>
          </g>
        ))}
        {phases.map((phase, i) => (
          <g key={phase.name}>
            <text x={198} y={i * 38 + 32} textAnchor="end">
              {phase.name}
            </text>
            {phase.ms ? (
              <rect
                x={x(phase.start)}
                y={i * 38 + 18}
                width={Math.max(2, x(phase.ms) - x(0))}
                height={20}
                rx={4}
                fill={phase.setup ? 'var(--sd-o)' : 'var(--sd-b)'}
              />
            ) : null}
            <text x={x(phase.start + phase.ms) + 6} y={i * 38 + 32}>
              {phase.ms} ms
            </text>
          </g>
        ))}
      </Chart>
      <Row>
        <span style={{ color: 'var(--sd-o)' }}>■ Abertura da conexão</span>
        <span style={{ color: 'var(--sd-b)' }}>■ Requisição e resposta</span>
      </Row>
      <Readout
        items={[
          [
            'Abertura da conexão',
            `${setup} ms (${round((setup / total) * 100, 0)}% do total)`,
          ],
          ['Tempo até o primeiro byte', `${firstByte} ms`],
          ['Total', `${total} ms`],
        ]}
      />
      <Note>{note}</Note>
      <p className="m-0 text-xs text-site-body-muted">
        Supõe o DNS já em cache no resolvedor, {SERVER} ms de trabalho no
        servidor e uma resposta de 200 KB em um link de 50 Mbps.
      </p>
    </Sim>
  );
};
