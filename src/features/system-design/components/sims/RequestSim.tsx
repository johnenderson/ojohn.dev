'use client';

import { useState } from 'react';

import { Bars, round, ticks } from './chart';
import { Check, Note, Readout, Row, Segmented, Sim } from './kit';

type Protocol = 'h1' | 'h2' | 'h3';

const DNS = 20;
const SERVER = 60;
const DOWNLOAD = 32;

const phasesFor = (rtt: number, protocol: Protocol, reuse: boolean) => {
  const quic = protocol === 'h3';
  const skipped = 'pulado: conexão reaproveitada';
  const rows = [
    {
      name: 'Consulta DNS',
      ms: reuse ? 0 : DNS,
      setup: true,
      why: reuse
        ? 'pulado: resposta já em cache'
        : 'resolvedor próximo, resposta em cache',
    },
    {
      name: quic ? 'Handshake de transporte' : 'Handshake TCP',
      ms: reuse || quic ? 0 : rtt,
      setup: true,
      why: reuse
        ? skipped
        : quic
        ? 'embutido no handshake do QUIC'
        : 'SYN, SYN-ACK, ACK: 1 ida e volta',
    },
    {
      name: quic ? 'Handshake QUIC + TLS 1.3' : 'Handshake TLS',
      ms: reuse ? 0 : protocol === 'h1' ? 2 * rtt : rtt,
      setup: true,
      why: reuse
        ? skipped
        : protocol === 'h1'
        ? 'TLS 1.2: 2 idas e voltas'
        : 'TLS 1.3: 1 ida e volta',
    },
    {
      name: 'Requisição e servidor',
      ms: rtt + SERVER,
      setup: false,
      why: `1 ida e volta + ${SERVER} ms de trabalho no servidor`,
    },
    {
      name: 'Download de 200 KB',
      ms: DOWNLOAD,
      setup: false,
      why: '200 KB a 50 Mbps',
    },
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
  const share = (ms: number) => ms / scale.at(-1)!;

  let note = `A conexão custa ${setup} ms antes de o seu código ver a requisição.`;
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
    <Sim
      title="Para onde vai o tempo"
      intro="Mude a distância e o protocolo, ou repita a requisição."
    >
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
      <Bars
        mark={[share(firstByte), `primeiro byte aos ${firstByte} ms`]}
        label="Cascata das fases da requisição"
        axis={scale.map((ms) => [share(ms), `${ms} ms`])}
        rows={phases.map((phase) => ({
          name: phase.name,
          from: share(phase.start),
          to: share(phase.start + phase.ms),
          value: phase.ms ? `${phase.ms} ms` : `0 ms · ${phase.why}`,
          title: `${phase.ms} ms · ${phase.why} · começa aos ${phase.start} ms`,
          color: phase.setup ? 'var(--sd-o)' : 'var(--sd-b)',
        }))}
      />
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
