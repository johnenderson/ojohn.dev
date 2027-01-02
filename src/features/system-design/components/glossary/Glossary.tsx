'use client';

import Link from 'next/link';
import { useState } from 'react';

import { faBookOpen } from '@fortawesome/free-solid-svg-icons';

import { TERMS } from './terms';
import {
  Segmented,
  SimTitle,
} from '@/features/system-design/components/sims/kit';

const ALL = 'Todas';

const CATEGORIES: [string, string][] = [
  ALL,
  ...new Set(TERMS.map(([category]) => category)),
].map((name) => [
  name,
  `${name} ${
    name === ALL ? TERMS.length : TERMS.filter(([c]) => c === name).length
  }`,
]);

// Ignora acentos na busca.
const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

export const Glossary = ({ titles }: { titles?: Record<string, string> }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(ALL);

  const words = plain(search).split(/\s+/).filter(Boolean);
  const visible = TERMS.filter(([c, term, definition]) => {
    if (category !== ALL && c !== category) return false;
    const haystack = plain(`${term} ${definition} ${c}`);
    return words.every((word) => haystack.includes(word));
  });

  return (
    <section className="sd-sim my-8 flex flex-col gap-3 text-base">
      <SimTitle icon={faBookOpen}>{TERMS.length} termos</SimTitle>
      <label className="flex flex-col gap-1 text-sm">
        Buscar termos
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Tente quorum, CDN ou p99"
          autoComplete="off"
          className="min-h-11 rounded-md border border-site-border bg-site-background px-3 text-base text-site-foreground"
        />
      </label>
      <Segmented
        label="Área"
        value={category}
        options={CATEGORIES}
        onChange={setCategory}
        chips
      />
      <p aria-live="polite" className="m-0 text-sm text-site-body-muted">
        {visible.length} de {TERMS.length} termos
      </p>
      {visible.length === 0 ? (
        <p className="m-0 text-site-body">
          Nenhum termo encontrado. Limpe a busca ou escolha outra área.
        </p>
      ) : null}
      <dl className="m-0 grid gap-2 md:grid-cols-2">
        {visible.map(([c, term, definition, slug]) => (
          <div
            key={term}
            className="rounded-md border border-site-border-muted bg-site-card p-3"
          >
            <dt className="flex flex-wrap items-center gap-2 font-bold text-site-foreground">
              <span>{term}</span>
              <span className="rounded-sm bg-site-primary-soft px-1.5 py-0.5 font-mono text-[0.6875rem] font-medium tracking-wider text-site-primary uppercase">
                {c}
              </span>
            </dt>
            <dd className="m-0 mt-1 text-sm leading-6 text-site-body">
              {definition}{' '}
              {slug ? (
                <Link href={`/system-design/${slug}`} className="underline">
                  {titles?.[slug] ?? 'Ver a ficha'} →
                </Link>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
