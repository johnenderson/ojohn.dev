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

export const buttonClass = (pressed?: boolean) =>
  `inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors disabled:cursor-default disabled:opacity-40 ${
    pressed
      ? 'border-site-primary bg-site-primary text-site-primary-foreground'
      : 'border-site-border text-site-foreground enabled:hover:border-site-primary enabled:hover:text-site-primary-hover'
  }`;

export const Button = ({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) => (
  <button
    type="button"
    className={buttonClass()}
    onClick={onClick}
    disabled={disabled}
  >
    {children}
  </button>
);

export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1">
      {options.map(([option, text]) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          className={buttonClass(option === value)}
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
  <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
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

export const Readout = ({ items }: { items: [string, ReactNode][] }) => (
  <dl className="m-0 flex flex-wrap gap-px overflow-hidden rounded-md border border-site-border-muted bg-site-border-muted">
    {items.map(([term, value]) => (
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
      </div>
    ))}
  </dl>
);

export const Note = ({ children }: { children: ReactNode }) => (
  <p aria-live="polite" className="m-0 text-sm text-site-body-muted">
    {children}
  </p>
);
