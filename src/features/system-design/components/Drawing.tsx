import type { ReactNode } from 'react';

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const DRAWINGS_DIR = path.join(
  process.cwd(),
  'src/features/system-design/drawings',
);

/*
 * Componente de servidor. Os .svg vêm do System Design Casebook (ver NOTICE.md)
 * e contêm só path, circle, text e tspan, porque entram na página como HTML.
 * Um id sem arquivo lança erro e derruba o build.
 */
export const Drawing = ({
  id,
  caption,
  children,
}: {
  id: string;
  caption: string;
  /** Explicação que acompanha o desenho, dentro da mesma moldura. */
  children?: ReactNode;
}) => {
  const narrow = path.join(DRAWINGS_DIR, `${id}.narrow.svg`);
  const hasNarrow = existsSync(narrow);

  return (
    <figure className="sd-drawing my-6 overflow-x-auto">
      <div
        className={hasNarrow ? 'hidden sm:block' : undefined}
        dangerouslySetInnerHTML={{
          __html: readFileSync(path.join(DRAWINGS_DIR, `${id}.svg`), 'utf8'),
        }}
      />
      {hasNarrow && (
        <div
          className="sd-narrow sm:hidden"
          dangerouslySetInnerHTML={{ __html: readFileSync(narrow, 'utf8') }}
        />
      )}
      <figcaption className="mt-3 text-sm leading-6 text-site-body">
        <strong className="text-site-foreground">{caption}</strong>
        {children}
      </figcaption>
    </figure>
  );
};
