'use client';

import type { ReactNode } from 'react';

import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faSliders } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { SectionIcon } from '@/base/components/SectionIcon';

/* Peças comuns das simulações de /system-design. */

export const fmt = (value: number) => value.toLocaleString('pt-BR');

/** Selo e título, como nas seções do site. */
export const SimTitle = ({
  icon,
  children,
}: {
  icon: IconDefinition;
  children: ReactNode;
}) => (
  <div className="flex items-center gap-3">
    <SectionIcon>
      <FontAwesomeIcon icon={icon} aria-hidden="true" className="size-4" />
    </SectionIcon>
    <p className="m-0 text-lg leading-snug font-bold text-balance text-site-foreground">
      {children}
    </p>
  </div>
);

export const Sim = ({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) => (
  <section className="sd-sim my-8 flex flex-col gap-3 rounded-md border border-site-border-muted bg-site-card p-4 text-base">
    <SimTitle icon={faSliders}>{title}</SimTitle>
    {intro ? <p className="m-0 text-sm text-site-body">{intro}</p> : null}
    {children}
  </section>
);

export const Row = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-2 text-sm">{children}</div>
);

const BUTTON =
  'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors disabled:cursor-default disabled:opacity-40';

/* Ação tem borda; a principal do painel ganha o destaque. */
export const buttonClass = (primary?: boolean) =>
  `${BUTTON} ${
    primary
      ? 'border-site-primary bg-site-primary-soft text-site-foreground enabled:hover:text-site-primary-hover'
      : 'border-site-border text-site-foreground enabled:hover:border-site-primary enabled:hover:text-site-primary-hover'
  }`;

export const Button = ({
  children,
  onClick,
  disabled,
  primary,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
}) => (
  <button
    type="button"
    className={buttonClass(primary)}
    onClick={onClick}
    disabled={disabled}
  >
    {children}
  </button>
);

/*
 * Escolha é um grupo só, com a opção ativa preenchida. Com muitas opções o
 * grupo quebra em linhas e a moldura sobra: em `chips` cada uma tem a sua.
 */
export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
  chips,
}: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (value: T) => void;
  chips?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={
        chips
          ? 'flex flex-wrap gap-2'
          : 'inline-flex max-w-full flex-wrap gap-1 rounded-lg border border-site-border-muted bg-site-background p-1'
      }
    >
      {options.map(([option, text]) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          className={`${BUTTON} ${
            option === value
              ? 'border-transparent bg-site-primary text-site-primary-foreground'
              : `bg-transparent text-site-body enabled:hover:text-site-primary-hover ${
                  chips
                    ? 'border-site-border enabled:hover:border-site-primary'
                    : 'border-transparent'
                }`
          }`}
          onClick={() => onChange(option)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export const Check = ({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) => (
  <label className="mr-4 flex min-h-11 cursor-pointer items-center gap-2 text-sm">
    <input
      type="checkbox"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
    />
    {children}
  </label>
);

export const Slider = ({
  label,
  output,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  output: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) => (
  <label className="flex min-w-48 flex-1 flex-col gap-1 text-sm">
    <span>
      {label}: <strong className="text-site-foreground">{output}</strong>
    </span>
    <input
      type="range"
      value={value}
      min={min}
      max={max}
      step={step}
      onChange={(event) => onChange(Number(event.target.value))}
    />
  </label>
);

/** O terceiro item, opcional, mostra de onde vem o valor. */
export const Readout = ({
  items,
}: {
  items: [string, ReactNode, string?][];
}) => (
  <dl className="m-0 flex flex-wrap gap-px overflow-hidden rounded-md border border-site-border-muted bg-site-border-muted">
    {items.map(([term, value, hint]) => (
      <div
        key={term}
        className="flex flex-1 basis-36 flex-col gap-1 bg-site-background p-3"
      >
        <dt className="font-mono text-xs tracking-wider text-site-body-muted uppercase">
          {term}
        </dt>
        <dd className="m-0 text-base font-bold text-site-foreground">
          {value}
        </dd>
        {hint ? (
          <dd className="m-0 font-mono text-xs text-site-body-muted">{hint}</dd>
        ) : null}
      </div>
    ))}
  </dl>
);

/** Pares de termo e texto corrido. */
export const Facts = ({ items }: { items: [string, ReactNode][] }) => (
  <dl className="m-0 flex flex-col gap-2 text-sm">
    {items.map(([term, value]) => (
      <div key={term} className="flex flex-col sm:flex-row sm:gap-3">
        <dt className="font-mono text-xs tracking-wider text-site-body-muted uppercase sm:w-28 sm:shrink-0 sm:pt-0.5">
          {term}
        </dt>
        <dd className="m-0 text-site-foreground">{value}</dd>
      </div>
    ))}
  </dl>
);

/** `live={false}` enquanto a simulação roda: o leitor de tela não repete. */
export const Note = ({
  children,
  live = true,
}: {
  children: ReactNode;
  live?: boolean;
}) => (
  <p
    aria-live={live ? 'polite' : 'off'}
    className="m-0 text-sm text-site-body-muted"
  >
    {children}
  </p>
);
