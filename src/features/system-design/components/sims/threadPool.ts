/*
 * Modelo do servidor com provedor lento: passos de 100 ms, 30 s de chegadas
 * (2 de navegação e 2 de checkout por passo), 60 s de execução e 40 threads.
 */
export type PoolOptions = {
  latencyMs: number;
  timeout: boolean;
  bulkhead: boolean;
  shed: boolean;
};

type Request = { arrived: number; checkout: boolean; ends: number };

const THREADS = 40;
const CHECKOUT_LIMIT = 10;
const QUEUE_LIMIT = 20;

export const simulatePool = (options: PoolOptions) => {
  const slowness = Math.ceil(options.latencyMs / 100);
  const held = options.timeout ? Math.min(slowness, 10) : slowness;
  const timesOut = options.timeout && slowness > 10;

  let running: Request[] = [];
  const queue: Request[] = [];
  const latencies: number[] = [];
  const total = { browse: 0, checkout: 0 };
  const ok = { browse: 0, checkout: 0 };
  const busy: number[] = [];
  const waiting: number[] = [];
  const checkoutFull = () =>
    options.bulkhead &&
    running.filter((r) => r.checkout).length >= CHECKOUT_LIMIT;

  for (let now = 0; now < 600; now += 1) {
    running = running.filter((request) => {
      if (request.ends > now) return true;
      const ms = (now - request.arrived) * 100;
      if (request.checkout) {
        if (!timesOut) ok.checkout += 1;
      } else {
        latencies.push(ms);
        if (ms <= 1000) ok.browse += 1;
      }
      return false;
    });

    for (const checkout of now < 300 ? [false, false, true, true] : []) {
      total[checkout ? 'checkout' : 'browse'] += 1;
      const shed = options.shed && queue.length >= QUEUE_LIMIT;
      if (shed || (checkout && checkoutFull())) {
        if (!checkout) latencies.push(0);
        continue;
      }
      queue.push({ arrived: now, checkout, ends: 0 });
    }

    while (queue.length && running.length < THREADS) {
      const next = queue.shift()!;
      if (next.checkout && checkoutFull()) continue;
      running.push({ ...next, ends: now + (next.checkout ? 1 + held : 1) });
    }

    busy.push(running.length);
    waiting.push(queue.length);
  }

  for (const request of [...running, ...queue]) {
    if (!request.checkout) latencies.push((600 - request.arrived) * 100);
  }
  latencies.sort((a, b) => a - b);

  const percent = (part: number, whole: number) =>
    Math.round((1000 * part) / whole) / 10;

  return {
    browseOk: percent(ok.browse, total.browse),
    checkoutOk: percent(ok.checkout, total.checkout),
    peakQueue: Math.max(...waiting),
    browseP99: latencies[Math.ceil(0.99 * latencies.length) - 1],
    busy,
    waiting,
  };
};
