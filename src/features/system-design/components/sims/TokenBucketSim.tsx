'use client';

import { useEffect, useState } from 'react';

import { Button, Note, Readout, Row, Sim, Slider, fmt } from './kit';

type Bucket = { tokens: number; ok: number; rejected: number; last: boolean[] };

const FULL: Bucket = { tokens: 5, ok: 0, rejected: 0, last: [] };

const send = (bucket: Bucket, count: number) => {
  let { tokens, ok, rejected } = bucket;
  const last = [...bucket.last];
  for (let i = 0; i < count; i += 1) {
    const allowed = tokens >= 1;
    if (allowed) {
      tokens -= 1;
      ok += 1;
    } else {
      rejected += 1;
    }
    last.push(allowed);
  }
  return { tokens, ok, rejected, last: last.slice(-30) };
};

export const TokenBucketSim = () => {
  const [capacity, setCapacity] = useState(5);
  const [rate, setRate] = useState(1);
  const [bucket, setBucket] = useState(FULL);

  useEffect(() => {
    const timer = setInterval(
      () =>
        setBucket((b) =>
          b.tokens >= capacity
            ? b
            : { ...b, tokens: Math.min(capacity, b.tokens + rate / 10) },
        ),
      100,
    );
    return () => clearInterval(timer);
  }, [capacity, rate]);

  const retry =
    bucket.tokens >= 1 ? '0 s' : `${fmt((1 - bucket.tokens) / rate)} s`;

  return (
    <Sim
      title="Token bucket"
      intro="Envie requisições e veja quando o balde esvazia."
    >
      <Row>
        <Slider
          label="Capacidade do balde (rajada)"
          output={String(capacity)}
          value={capacity}
          min={1}
          max={20}
          step={1}
          onChange={(value) => {
            setCapacity(value);
            setBucket((b) => ({ ...b, tokens: Math.min(b.tokens, value) }));
          }}
        />
        <Slider
          label="Reposição"
          output={`${fmt(rate)} ${rate === 1 ? 'token/s' : 'tokens/s'}`}
          value={rate}
          min={0.5}
          max={5}
          step={0.5}
          onChange={setRate}
        />
      </Row>
      <div
        role="img"
        aria-label={`${Math.floor(bucket.tokens)} de ${capacity} tokens`}
        className="flex flex-wrap gap-1"
      >
        {Array.from({ length: capacity }, (_, i) => (
          <span
            key={i}
            className="flex size-6 items-end overflow-hidden rounded-full border border-site-border-muted"
          >
            <span
              className="w-full"
              style={{
                height: `${Math.max(0, Math.min(1, bucket.tokens - i)) * 100}%`,
                background: 'var(--sd-o)',
              }}
            />
          </span>
        ))}
      </div>
      <Row>
        <Button primary onClick={() => setBucket((b) => send(b, 1))}>
          Enviar 1 requisição
        </Button>
        <Button onClick={() => setBucket((b) => send(b, 10))}>
          Enviar rajada de 10
        </Button>
        <Button onClick={() => setBucket({ ...FULL, tokens: capacity })}>
          Recomeçar
        </Button>
      </Row>
      <div className="flex flex-wrap gap-1 font-mono text-xs">
        {bucket.last.map((allowed, i) => (
          <span key={i} style={{ color: `var(--sd-${allowed ? 'g' : 'r'})` }}>
            {allowed ? '200' : '429'}
          </span>
        ))}
      </div>
      <Readout
        items={[
          ['Aceitas (200)', bucket.ok],
          ['Rejeitadas (429)', bucket.rejected],
          ['Sugestão de Retry-After', retry],
        ]}
      />
      <Note>
        Cada requisição gasta um token; os tokens voltam na taxa de reposição.
        Um balde cheio deixa passar uma rajada e depois o limitador se acomoda
        na taxa. É por isso que Stripe e AWS usam esse algoritmo: permite
        rajadas curtas e ainda impõe uma média.
      </Note>
    </Sim>
  );
};
