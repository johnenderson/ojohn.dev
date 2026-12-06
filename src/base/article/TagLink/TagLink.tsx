import Link from 'next/link';
import { FC } from 'react';

type TagLinkProps = {
  tag: string;
  className?: string;
};

/**
 * Tag de artigo que leva à lista do blog filtrada por ela. Usada no topo do
 * artigo e nos cards da lista, para as duas terem a mesma cara e o mesmo
 * comportamento.
 */
export const TagLink: FC<TagLinkProps> = ({ tag, className = '' }) => (
  <Link
    href={`/blog?tag=${encodeURIComponent(tag)}`}
    className={`block rounded border border-site-border-subtle px-2 py-0.5 font-mono text-[0.6875rem] font-medium leading-5 tracking-wide text-site-body-muted no-underline transition-colors hover:border-site-primary hover:text-site-primary ${className}`}
  >
    <span className="text-site-primary/60" aria-hidden="true">
      #
    </span>
    {tag}
  </Link>
);
