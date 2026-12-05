import { FC, PropsWithChildren } from 'react';

import { ArticleIcon } from '@/base/article/ArticleIcon/ArticleIcon';
import { ArticleNavigation } from '@/base/article/ArticleNavigation';
import { CodeCopyButtons } from '@/base/article/CodeCopyButtons';
import { CoverImage } from '@/base/article/CoverImage';
import { HeadingAnchors } from '@/base/article/HeadingAnchors';
import { Footer } from '@/base/article/Layout/Footer';
import { Likes } from '@/base/article/Likes';
import { Meta } from '@/base/article/Meta';
import { ReadingProgress } from '@/base/article/ReadingProgress';
import { SectionReactions } from '@/base/article/SectionReactions';
import { ShareMenu } from '@/base/article/ShareMenu';
import { TableOfContents } from '@/base/article/TableOfContents/TableOfContents';
import { Title } from '@/base/article/Title';
import { AnimationLayout } from '@/base/components/Layout/AnimationLayout';
import { Navbar } from '@/base/components/Navbar';
import {
  ArticleAlternative,
  ArticleCoverImage,
  ArticleNavigation as ArticleNavigationType,
} from '@/features/articles/lib/articles';

type LayoutPropTypes = {
  title: string;
  url: string;
  date: string;
  likesId: string;
  icon?: string;
  alternativeArticle?: ArticleAlternative;
  coverImage?: ArticleCoverImage;
  minutes: number;
  navigation: ArticleNavigationType;
  tags: string[];
};

export const Layout: FC<PropsWithChildren<LayoutPropTypes>> = ({
  children,
  title,
  url,
  date,
  likesId,
  icon,
  coverImage,
  alternativeArticle,
  minutes,
  navigation,
  tags,
}) => (
  <>
    <ReadingProgress />
    <Navbar />
    <AnimationLayout>
      <div className="content article-content">
        <div className="flex w-full flex-col py-8 md:py-10">
          <div className="flex w-full items-start justify-between gap-8 pt-8 md:pb-4 xl:gap-10">
            <main
              id="main"
              className="flex w-full min-w-0 max-w-[44rem] flex-1 flex-col gap-12"
            >
              <article
                className="post"
                itemScope
                itemType="https://schema.org/BlogPosting"
              >
                <header className="article-hero mb-12 border-b border-site-border-subtle pb-8">
                  <div className="relative flex items-start justify-between gap-3 sm:gap-4">
                    <div className="flex min-w-0 flex-col items-start gap-4 sm:flex-row">
                      {icon ? <ArticleIcon icon={icon} size="lg" /> : null}
                      <div className="flex min-w-0 flex-col gap-3">
                        <Title text={title} />
                        <Meta
                          date={date}
                          alternativeArticle={alternativeArticle}
                          minutes={minutes}
                          tags={tags}
                        />
                      </div>
                    </div>
                    {/* No mobile o ícone fica acima do título, então o botão
                        sobe para a linha do ícone e o título usa a largura toda. */}
                    <div
                      className={icon ? 'absolute right-0 top-0 sm:static' : ''}
                    >
                      <ShareMenu url={url} title={title} />
                    </div>
                  </div>
                </header>
                <TableOfContents variant="mobile" />

                {coverImage?.src && (
                  <CoverImage
                    src={coverImage.src}
                    width={coverImage.width}
                    height={coverImage.height}
                    alt={coverImage.alt}
                    authorHref={coverImage.authorHref}
                    authorName={coverImage.authorName}
                    blurDataURL={coverImage.blurDataURL}
                  />
                )}

                {/* .article-body scopes the prose typography (size, links,
                    inline code, numbered headings) to the MDX content only. */}
                <div className="article-body">{children}</div>
                <CodeCopyButtons />
                <HeadingAnchors />
                <SectionReactions likesId={likesId} />
                <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-site-border-subtle pt-8">
                  <Likes likesId={likesId} />
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-site-body-muted">
                      Compartilhe este artigo
                    </span>
                    <ShareMenu url={url} title={title} align="start" />
                  </div>
                </div>
                <ArticleNavigation navigation={navigation} />
              </article>

              <Footer />
            </main>

            <TableOfContents variant="desktop" />
          </div>
        </div>
      </div>
    </AnimationLayout>
  </>
);
