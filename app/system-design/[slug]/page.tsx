import { notFound } from 'next/navigation';

import type { Metadata } from 'next';

import { CodeCopyButtons } from '@/base/article/CodeCopyButtons';
import { HeadingAnchors } from '@/base/article/HeadingAnchors';
import { MDXServer } from '@/base/components/MDX/MDXServer';
import { PageTitle } from '@/base/components/PageTitle';
import { CircuitBreakerSim } from '@/features/system-design/components/CircuitBreakerSim';
import { Drawing } from '@/features/system-design/components/Drawing';
import { TOPICS, getTopic } from '@/features/system-design/topics';

const FICHA_COMPONENTS = {
  CircuitBreakerSim,
  Drawing,
};

type Props = {
  params: Promise<{ slug: string }>;
};

// Slugs fora de generateStaticParams respondem 404 de verdade.
export const dynamicParams = false;

export function generateStaticParams() {
  return TOPICS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const topic = getTopic((await params).slug);

  return {
    title: topic?.title,
    description: topic?.summary,
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }: Readonly<Props>) {
  const topic = getTopic((await params).slug);
  if (!topic) notFound();

  return (
    <article key={topic.slug} className="post max-w-[44rem]">
      <PageTitle
        title={topic.title}
        subtitle={topic.summary}
        meta={`${topic.group} · ${topic.status}`}
      />
      <div className="article-body">
        <MDXServer source={topic.source} extraComponents={FICHA_COMPONENTS} />
      </div>
      <footer className="mt-12 border-t border-site-border-subtle pt-4 text-sm text-site-body-muted">
        Texto e desenhos traduzidos e adaptados de{' '}
        <a
          href={`https://armantik.com/lab/system-design-casebook.html#${topic.origin}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          System Design Casebook
        </a>
        , de Arman Ajabkhani, armantik.com, sob{' '}
        <a
          href="https://creativecommons.org/licenses/by/4.0/deed.pt-br"
          target="_blank"
          rel="license noopener noreferrer"
        >
          CC BY 4.0
        </a>
        . Mudanças: tradução, condensação, cores dos desenhos e acréscimos sobre
        Java.
      </footer>
      <CodeCopyButtons />
      <HeadingAnchors />
    </article>
  );
}
