import type { ReactNode } from 'react';

import { faCalendarCheck } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { SectionIcon } from '@/base/components/SectionIcon';
import { formatRelativeTime } from '@/lib/formatRelativeTime';

/** Estilo único dos links de ação das seções ("Ver todos", "@usuario"…). */
export const SECTION_ACTION_CLASS =
  'inline-flex min-h-11 items-center text-sm font-medium text-site-body-muted no-underline transition-colors hover:text-site-primary-hover focus-visible:text-site-primary-hover focus-visible:outline-none';

type SectionHeaderProps = {
  /** Ícone da seção; renderizado dentro do selo teal. */
  icon: ReactNode;
  title: string;
  /** Usado pelo `aria-labelledby` da seção. */
  id?: string;
  subtitle?: ReactNode;
  /** Link/ação alinhada à direita (ex.: "Ver todos"). */
  action?: ReactNode;
  className?: string;
  /** ISO da última sincronização. Quando informado, mostra "Atualizado há X". */
  updatedAt?: string | null;
};

/**
 * Header padrão de seção: selo do ícone + título numa linha, subtítulo e
 * selo de atualização abaixo (largura cheia, rente ao ícone — não
 * indentados sob o título). Ação opcional à direita do título. É o único
 * padrão de seção do site — páginas não devem montar cabeçalhos próprios.
 */
export const SectionHeader = ({
  icon,
  title,
  id,
  subtitle,
  action,
  className = '',
  updatedAt,
}: SectionHeaderProps) => (
  <header className={`mb-6 flex flex-col gap-y-2 ${className}`}>
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <SectionIcon>{icon}</SectionIcon>
      {/* flex-basis auto: sem espaço para título e ação numa linha, a ação
          desce para a linha de baixo em vez de quebrar o título em dois. */}
      <h2
        id={id}
        className="m-0 min-w-0 flex-[1_1_auto] text-balance text-xl font-bold tracking-normal text-site-foreground sm:text-2xl"
      >
        {title}
      </h2>
      {action ? <div className="ml-auto shrink-0">{action}</div> : null}
    </div>

    {subtitle ? (
      <p className="m-0 max-w-2xl text-base leading-snug text-site-body-muted">
        {subtitle}
      </p>
    ) : null}
    {updatedAt ? (
      <p className="m-0 inline-flex w-fit items-center gap-1.5 text-xs text-site-body-muted">
        <FontAwesomeIcon
          icon={faCalendarCheck}
          aria-hidden="true"
          className="text-xs"
        />
        Atualizado {formatRelativeTime(updatedAt)}
      </p>
    ) : null}
  </header>
);
