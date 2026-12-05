import Link from 'next/link';
import { FC } from 'react';

import { ArticleNavigation as ArticleNavigationType } from '@/features/articles/lib/articles';

type ArticleNavigationProps = {
  navigation: ArticleNavigationType;
};

type Direction = 'newer' | 'older';

const Arrow = ({ direction }: { direction: Direction }) => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={`shrink-0 transition-transform duration-200 ${
      direction === 'older'
        ? 'group-hover:-translate-x-0.5'
        : 'group-hover:translate-x-0.5'
    }`}
  >
    {direction === 'older' ? (
      <>
        <line x1="19" y1="12" x2="5" y2="12" />
        <polyline points="12 19 5 12 12 5" />
      </>
    ) : (
      <>
        <line x1="5" y1="12" x2="19" y2="12" />
        <polyline points="12 5 19 12 12 19" />
      </>
    )}
  </svg>
);

const NavigationCard = ({
  article,
  direction,
}: {
  article: NonNullable<ArticleNavigationType['older']>;
  direction: Direction;
}) => {
  const isNewer = direction === 'newer';

  return (
    <Link
      href={`/blog/${article.slug}`}
      rel={isNewer ? 'next' : 'prev'}
      // Empilhados no celular, os dois cards ficam alinhados à esquerda; lado a
      // lado, o próximo vai para a coluna da direita e alinha o texto com ela.
      className={`group flex h-full flex-col gap-2 rounded-xl border border-site-border-subtle bg-site-card/60 px-5 py-4 no-underline transition-colors hover:border-site-primary/50 hover:bg-site-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-primary ${
        isNewer ? 'sm:col-start-2 sm:items-end sm:text-right' : ''
      }`}
    >
      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-site-primary">
        {isNewer ? null : <Arrow direction="older" />}
        {isNewer ? 'Próximo' : 'Anterior'}
        {isNewer ? <Arrow direction="newer" /> : null}
      </span>
      <span className="line-clamp-2 text-base font-semibold leading-snug text-site-foreground transition-colors group-hover:text-site-primary-hover">
        {article.title}
      </span>
    </Link>
  );
};

const AllArticlesLink = () => (
  <Link
    href="/blog"
    className="group inline-flex items-center gap-1.5 text-sm font-medium text-site-body-muted no-underline transition-colors hover:text-site-primary-hover focus-visible:text-site-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-primary"
  >
    <Arrow direction="older" />
    Todos os artigos
  </Link>
);

export const ArticleNavigation: FC<ArticleNavigationProps> = ({
  navigation,
}) => {
  const { older, newer } = navigation;

  return (
    <nav aria-label="Navegação entre artigos" className="mt-6">
      {older || newer ? (
        // O anterior fica sempre na coluna da esquerda e o próximo na da
        // direita, mesmo quando só existe um dos dois.
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {older ? <NavigationCard article={older} direction="older" /> : null}
          {newer ? <NavigationCard article={newer} direction="newer" /> : null}
        </div>
      ) : null}
      <AllArticlesLink />
    </nav>
  );
};
