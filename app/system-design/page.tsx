import Link from 'next/link';

import type { Metadata } from 'next';

import { Card } from '@/base/components/Card';
import { PageTitle } from '@/base/components/PageTitle';
import { TOPICS } from '@/features/system-design/topics';

export const metadata: Metadata = {
  title: 'System Design',
  description: 'Fichas de consulta sobre system design em português.',
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <>
      <PageTitle
        title="System Design"
        subtitle="Fichas de consulta: fundamentos, método e blocos de construção de sistemas."
      />

      {[...new Set(TOPICS.map(({ part }) => part))].map((part) => (
        <section key={part}>
          <h2 className="m-0 mb-3 text-lg font-bold text-site-foreground">
            {part}
          </h2>
          <ul className="m-0 mb-10 grid list-none gap-3 p-0 sm:grid-cols-2">
            {TOPICS.filter((topic) => topic.part === part).map((topic) => (
              <li key={topic.slug}>
                <Card interactive className="group h-full p-4">
                  <h3 className="m-0 text-base font-bold text-site-foreground group-hover:text-site-primary">
                    <Link
                      href={`/system-design/${topic.slug}`}
                      className="text-inherit no-underline after:absolute after:-inset-4 after:z-[1]"
                    >
                      {topic.title}
                    </Link>
                  </h3>
                  <p className="m-0 mt-1 text-sm leading-6 text-site-body">
                    {topic.summary}
                  </p>
                  <p className="m-0 mt-2 font-mono text-xs text-site-body-muted">
                    {topic.level}
                  </p>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="text-sm text-site-body-muted">
        Baseado no{' '}
        <a
          href="https://armantik.com/lab/system-design-casebook.html"
          target="_blank"
          rel="noopener noreferrer"
        >
          System Design Casebook
        </a>
        , de Arman Ajabkhani (armantik.com), sob{' '}
        <a
          href="https://creativecommons.org/licenses/by/4.0/deed.pt-br"
          target="_blank"
          rel="license noopener noreferrer"
        >
          CC BY 4.0
        </a>
        , com mudanças: tradução, com simulações e animações reescritas.
      </p>
    </>
  );
}
