import rehypeShiki from '@shikijs/rehype';
import { compileMDX } from 'next-mdx-remote/rsc';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';

import { TweetEmbed } from './TweetEmbedClient';
import { codeBlockMetaTransformer } from './codeBlockMeta';
import { ArticleImage } from '@/base/article/ArticleImage';
import {
  Admonition,
  Danger,
  Info,
  Note,
  Tip,
  Warning,
} from '@/base/components/Admonition';
import { PostAndDate } from '@/base/components/PostAndDate';
import { SideBySideImages } from '@/base/components/SideBySideImages';
import { SideBySideVideos } from '@/base/components/SideBySideVideos';
import { SmoothRender } from '@/base/components/SmoothRender';
import { Venn } from '@/base/components/Venn';

const components = {
  Admonition,
  Danger,
  Image: ArticleImage,
  Info,
  Note,
  PostAndDate,
  SideBySideImages,
  Tip,
  TweetEmbed,
  SmoothRender,
  SideBySideVideos,
  Warning,
  Venn,
};

const rehypeShikiOptions = {
  theme: 'rose-pine-moon',
  transformers: [codeBlockMetaTransformer],
};

interface MDXServerProps {
  source: string;
  /** Componentes extras, só para a página que os usa. */
  extraComponents?: Parameters<typeof compileMDX>[0]['components'];
}

function withSmoothRender(source: string) {
  if (source.includes('<SmoothRender')) {
    return source;
  }

  return `<SmoothRender>\n\n${source}\n\n</SmoothRender>`;
}

export async function MDXServer({ source, extraComponents }: MDXServerProps) {
  const { content } = await compileMDX({
    source: withSmoothRender(source),
    components: { ...components, ...extraComponents },
    options: {
      mdxOptions: {
        // rehype-slug (github-slugger) is the single source of heading ids.
        // TOC, heading anchors and section reactions read them from the DOM,
        // and the reactions whitelist (getArticleSectionSlugs) recomputes
        // them with the same slugger — don't override ids elsewhere.
        rehypePlugins: [rehypeSlug, [rehypeShiki, rehypeShikiOptions]],
        remarkPlugins: [remarkGfm],
      },
    },
  });

  return content;
}
