import type { ReactNode } from 'react';

import { PageWrapper } from '../components/PageWrapper';

import { Sidebar } from '@/features/system-design/Sidebar';
import { TOPICS } from '@/features/system-design/topics';

const SIDEBAR_TOPICS = TOPICS.map(({ slug, title, part }) => ({
  slug,
  title,
  part,
}));

export default function Layout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <PageWrapper>
      <div className="content sd-shell">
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
