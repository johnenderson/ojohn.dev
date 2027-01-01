import type { ReactNode } from 'react';

import { PageWrapper } from '../components/PageWrapper';
import GithubSlugger from 'github-slugger';

import { Sidebar } from '@/features/system-design/Sidebar';
import { TOPICS } from '@/features/system-design/topics';

// Mesmos ids que o rehype-slug gera para os h2 no MDXServer.
const sectionsOf = (source: string) => {
  const slugger = new GithubSlugger();
  return [...source.matchAll(/^## (.+)$/gm)].map(([, title]) => ({
    id: slugger.slug(title.trim()),
    title: title.trim(),
  }));
};

const SIDEBAR_TOPICS = TOPICS.map(({ slug, group, title, source }) => ({
  slug,
  group,
  title,
  sections: sectionsOf(source),
}));

export default function Layout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <PageWrapper>
      <div className="content">
        <div className="lg:flex lg:items-start lg:gap-10">
          <Sidebar topics={SIDEBAR_TOPICS} />
          <main id="main" className="min-w-0 flex-1">
            {children}
          </main>
        </div>
      </div>
    </PageWrapper>
  );
}
