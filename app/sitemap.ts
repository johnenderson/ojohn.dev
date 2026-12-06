import type { MetadataRoute } from 'next';

import {
  getArticlesList,
  parseArticleDate,
} from '@/features/articles/lib/articles';
import { SECTION_FLAGS } from '@/lib/section-flags';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const articles = getArticlesList().map((article) => ({
    url: `${SITE_URL}/blog/${article.slug}`,
    lastModified: parseArticleDate(article.date),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  return [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/now`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/me`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/colophon`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    ...(SECTION_FLAGS.contact
      ? [
          {
            url: `${SITE_URL}/contact`,
            lastModified: now,
            changeFrequency: 'monthly' as const,
            priority: 0.5,
          },
        ]
      : []),
    ...(SECTION_FLAGS.uses
      ? [
          {
            url: `${SITE_URL}/uses`,
            lastModified: now,
            changeFrequency: 'monthly' as const,
            priority: 0.5,
          },
        ]
      : []),
    ...articles,
  ];
}
