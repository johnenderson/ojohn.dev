import { FC, ReactNode } from 'react';

type PageTitleProps = {
  title: string;
  subtitle?: string;
  /** Linha discreta abaixo do subtítulo (ex.: data de atualização). */
  meta?: ReactNode;
};

export const PageTitle: FC<PageTitleProps> = ({ title, subtitle, meta }) => (
  <header className="mt-10 mb-10">
    <h1 className="m-0 text-3xl font-bold leading-none text-site-foreground sm:text-4xl">
      {title}
    </h1>
    {subtitle ? (
      <p className="mt-3 mb-0 text-base leading-snug text-site-body-muted">
        {subtitle}
      </p>
    ) : null}
    {meta ? (
      <p className="mt-3 mb-0 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-site-body-muted">
        {meta}
      </p>
    ) : null}
  </header>
);
