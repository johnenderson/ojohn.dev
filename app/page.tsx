import type { Metadata } from 'next';

import { AnimationLayout } from '@/base/components/Layout/AnimationLayout';
import { Navbar } from '@/base/components/Navbar';
import { ArticlesList } from '@/features/articles/components/ArticlesList';
import { About } from '@/features/home/components/About';
import { DevPulse } from '@/features/home/components/DevPulse';
import { Hero } from '@/features/home/components/Hero';
import { ProjectsShowcase } from '@/features/home/components/Projects';
import { SITE_NAME, SITE_URL } from '@/lib/site';

const HOME_TITLE = 'John Enderson — Engenheiro de Software';
const HOME_DESCRIPTION =
  'Engenheiro de Software com foco em backend, arquitetura, confiabilidade e observabilidade. Escrevo sobre tecnologia e experiências práticas.';
const HOME_OG_IMAGE = `${SITE_URL}/og/site/home`;

export const metadata: Metadata = {
  title: {
    absolute: HOME_TITLE,
  },
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [{ url: HOME_OG_IMAGE, width: 1200, height: 630 }],
    siteName: SITE_NAME,
    type: 'website',
    url: SITE_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [HOME_OG_IMAGE],
  },
};

export default function Page() {
  return (
    <>
      <Navbar />
      <AnimationLayout>
        <main id="main">
          <div className="content">
            <Hero />
            <About />
            <DevPulse />
            <ProjectsShowcase />
            <ArticlesList showTags={false} />
          </div>
        </main>
      </AnimationLayout>
    </>
  );
}
