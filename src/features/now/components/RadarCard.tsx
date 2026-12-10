import type { ReactNode } from 'react';

import { Card } from '@/base/components/Card';

type RadarCardProps = {
  label: string;
  title: string;
  children: ReactNode;
  href?: string;
};

/**
 * Card do Radar. Com `href`, o link fica só no título e um `::after` estica
 * a área de clique pelo card inteiro: o nome do link é o título, não o card
 * todo lido de uma vez por leitor de tela.
 */
export const RadarCard = ({ label, title, children, href }: RadarCardProps) => (
  <Card
    interactive
    className="h-full p-5 transition-colors hover:border-site-primary hover:bg-site-card-hover has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-site-primary"
  >
    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-site-primary">
      <span className="size-1.5 rounded-full bg-site-primary" />
      {label}
    </span>
    <h3 className="mb-0 mt-4 text-2xl font-bold leading-tight text-site-foreground">
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-inherit no-underline after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
        >
          {title}
        </a>
      ) : (
        title
      )}
    </h3>
    <p className="mb-0 mt-3 text-base leading-relaxed text-site-body-muted">
      {children}
    </p>
  </Card>
);
