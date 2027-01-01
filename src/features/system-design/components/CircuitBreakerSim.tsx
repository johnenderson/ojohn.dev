'use client';

import { useState } from 'react';

// Mesma lógica do Resilience4j com janela por contagem, em números pequenos.
const WINDOW = 10;
const MIN_CALLS = 5;
const THRESHOLD = 0.5;
const TRIAL_CALLS = 3;

type State = 'fechado' | 'aberto' | 'meio aberto';
type Sim = { state: State; results: boolean[]; message: string };

const INITIAL: Sim = {
  state: 'fechado',
  results: [],
  message: 'Circuito fechado. Faça algumas chamadas.',
};

const failureRate = (results: boolean[]) =>
  results.length ? results.filter((ok) => !ok).length / results.length : 0;

const call = (sim: Sim, ok: boolean): Sim => {
  if (sim.state === 'aberto') {
    return {
      ...sim,
      message: 'Rejeitada na hora: a dependência nem foi chamada.',
    };
  }

  const trial = sim.state === 'meio aberto';
  const results = [...sim.results, ok].slice(-WINDOW);
  const needed = trial ? TRIAL_CALLS : MIN_CALLS;
  const outcome = ok ? 'Sucesso.' : 'Falha.';

  if (results.length < needed) {
    return {
      ...sim,
      results,
      message: `${outcome} Faltam ${needed - results.length} para avaliar.`,
    };
  }

  if (failureRate(results) >= THRESHOLD) {
    return {
      state: 'aberto',
      results,
      message: `${outcome} A taxa de falha chegou ao limite: circuito aberto.`,
    };
  }

  return trial
    ? {
        state: 'fechado',
        results: [],
        message: 'As chamadas de teste passaram: circuito fechado.',
      }
    : { ...sim, results, message: outcome };
};

const buttonClass =
  'cursor-pointer rounded border border-site-border-muted px-3 py-1.5 text-sm font-medium text-site-foreground transition-colors hover:border-site-primary';

export const CircuitBreakerSim = () => {
  const [sim, setSim] = useState(INITIAL);

  return (
    <div className="my-6 rounded-md border border-site-border-muted bg-site-card p-4 text-base">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={buttonClass}
          onClick={() => setSim((s) => call(s, true))}
        >
          Chamada com sucesso
        </button>
        <button
          type="button"
          className={buttonClass}
          onClick={() => setSim((s) => call(s, false))}
        >
          Chamada com falha
        </button>
        <button
          type="button"
          className={buttonClass}
          onClick={() =>
            setSim((s) =>
              s.state === 'aberto'
                ? {
                    state: 'meio aberto',
                    results: [],
                    message: `Passou o tempo de espera: ${TRIAL_CALLS} chamadas de teste.`,
                  }
                : { ...s, message: 'Só há o que esperar com ele aberto.' },
            )
          }
        >
          Esperar
        </button>
        <button
          type="button"
          className={buttonClass}
          onClick={() => setSim(INITIAL)}
        >
          Recomeçar
        </button>
      </div>

      <p className="mb-0 mt-4 font-mono text-sm text-site-foreground">
        estado: <strong className="text-site-primary">{sim.state}</strong> ·
        falhas: {Math.round(failureRate(sim.results) * 100)}% de{' '}
        {sim.results.length}
      </p>
      <div className="mt-2 flex min-h-4 gap-1" aria-hidden="true">
        {sim.results.map((ok, index) => (
          <span
            key={index}
            className={`size-4 rounded-sm ${
              ok ? 'bg-site-primary' : 'bg-[#ff7b7b]'
            }`}
          />
        ))}
      </div>
      <p aria-live="polite" className="mb-0 mt-2 text-sm text-site-body-muted">
        {sim.message}
      </p>
    </div>
  );
};
