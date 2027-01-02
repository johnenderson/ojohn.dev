'use client';

import { useSyncExternalStore } from 'react';

import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import {
  Button,
  buttonClass,
} from '@/features/system-design/components/sims/kit';

/*
 * Fichas que o leitor marcou como concluídas. Ficam só no localStorage do
 * navegador, como uma lista de slugs; nada vai para o servidor.
 */
const KEY = 'system-design:done';
const listeners = new Set<() => void>();

// O localStorage pode estar bloqueado: aí nada fica marcado, sem erro.
const read = () => {
  try {
    return localStorage.getItem(KEY) ?? '[]';
  } catch {
    return '[]';
  }
};

const parse = (raw: string): string[] => {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value)
      ? value.filter((slug) => typeof slug === 'string')
      : [];
  } catch {
    return [];
  }
};

const write = (slugs: string[]) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(slugs));
  } catch {
    return;
  }
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  // Marcação feita em outra aba.
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
};

const useDone = () => parse(useSyncExternalStore(subscribe, read, () => '[]'));

export const DoneButton = ({ slug }: { slug: string }) => {
  const done = useDone();
  const isDone = done.includes(slug);

  return (
    <button
      type="button"
      aria-pressed={isDone}
      className={`${buttonClass(isDone)} shrink-0`}
      onClick={() =>
        write(isDone ? done.filter((item) => item !== slug) : [...done, slug])
      }
    >
      {isDone ? (
        <>
          <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
          Concluída
        </>
      ) : (
        'Marcar como concluída'
      )}
    </button>
  );
};

export const DoneCheck = ({ slug }: { slug: string }) =>
  useDone().includes(slug) ? (
    <span
      role="img"
      aria-label="(concluída)"
      data-done
      className="ml-1.5 inline-block shrink-0 text-site-primary"
    >
      <FontAwesomeIcon icon={faCheck} className="size-3" />
    </span>
  ) : null;

/* Versão curta do progresso, para o topo do menu lateral. */
export const DoneMeter = ({ slugs }: { slugs: string[] }) => {
  const done = useDone();
  const count = slugs.filter((slug) => done.includes(slug)).length;

  return (
    <div className="mb-3 px-3">
      <p className="m-0 mb-1.5 flex justify-between font-mono text-xs text-site-body-muted">
        <span>Concluídas</span>
        <span className="tabular-nums">
          {count}/{slugs.length}
        </span>
      </p>
      <div
        aria-hidden="true"
        className="h-1 overflow-hidden rounded-full bg-site-border-muted"
      >
        <div
          className="h-full bg-site-primary transition-[width]"
          style={{ width: `${(count / slugs.length) * 100}%` }}
        />
      </div>
    </div>
  );
};

export const DoneProgress = ({ slugs }: { slugs: string[] }) => {
  const done = useDone();
  // Conta só o que ainda existe: uma ficha renomeada não infla o total.
  const count = slugs.filter((slug) => done.includes(slug)).length;

  return (
    <div className="mb-8 flex flex-wrap items-center gap-3 text-sm">
      <div
        role="progressbar"
        aria-label="Fichas concluídas"
        aria-valuenow={count}
        aria-valuemin={0}
        aria-valuemax={slugs.length}
        className="h-2 min-w-40 flex-1 overflow-hidden rounded-full bg-site-border-muted"
      >
        <div
          className="h-full bg-site-primary transition-[width]"
          style={{ width: `${(count / slugs.length) * 100}%` }}
        />
      </div>
      <span className="text-site-body">
        {count} de {slugs.length} concluídas
      </span>
      {count > 0 ? (
        <Button
          onClick={() => {
            if (window.confirm('Apagar todas as marcações de concluída?')) {
              write([]);
            }
          }}
        >
          Zerar
        </Button>
      ) : null}
    </div>
  );
};
