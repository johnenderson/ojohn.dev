import Image from 'next/image';
import Link from 'next/link';
import { FC, ReactNode } from 'react';

import { ArticleIcon } from '@/base/article/ArticleIcon/ArticleIcon';
import { TagLink } from '@/base/article/TagLink';
import { CalendarIcon, ClockIcon } from '@/base/article/icons';
import { Card } from '@/base/components/Card';
import { formatArticleDate } from '@/features/articles/lib/articles';

type PostPropType = {
  cover?: string;
  datetime: string;
  description: string;
  icon?: string;
  link: string;
  minutes: number;
  showTags?: boolean;
  tags: string[];
  title: string;
  variant?: 'default' | 'compact' | 'feature' | 'hero';
};

/** Capa em destaque: empilhada no mobile, ao lado do texto a partir de md. */
const FeatureCover = ({ cover, title }: { cover: string; title: string }) => (
  <Image
    src={cover}
    alt={`Capa do artigo ${title}`}
    width={640}
    height={360}
    sizes="(min-width: 768px) 320px, 100vw"
    className="aspect-video w-full shrink-0 rounded-md border border-site-border-subtle object-cover transition-transform duration-300 group-hover:scale-[1.02] md:w-80"
  />
);

const CardCover = ({ cover, title }: { cover: string; title: string }) => (
  <Image
    src={cover}
    alt={`Capa do artigo ${title}`}
    width={256}
    height={144}
    className="hidden h-24 w-40 shrink-0 self-center rounded-md border border-site-border-subtle object-cover transition-transform duration-300 group-hover:scale-[1.03] sm:block"
  />
);

/**
 * Link do artigo no título, esticado por um ::after para cobrir o card todo.
 * O card não é mais um <a> porque as tags dentro dele também são links (para
 * o filtro do blog), e um link não pode conter outro. O ::after é posicionado
 * em relação ao .article-card-content, então `inset` precisa desfazer o
 * padding do card para chegar até a borda dele.
 */
const TitleLink = ({
  children,
  href,
  inset,
}: {
  children: ReactNode;
  href: string;
  inset: string;
}) => (
  <Link
    href={href}
    className={`text-inherit no-underline after:absolute after:z-[1] focus-visible:outline-none ${inset}`}
  >
    {children}
  </Link>
);

const MetaLine = ({
  datetime,
  formattedDate,
  minutes,
}: {
  datetime: string;
  formattedDate: string;
  minutes: number;
}) => (
  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-site-body-muted">
    <span className="flex items-center gap-1.5">
      <CalendarIcon />
      <time dateTime={datetime}>{formattedDate}</time>
    </span>
    <span className="flex items-center gap-1.5">
      <span className="text-site-border">•</span>
      <ClockIcon />
      <span>{minutes} min de leitura</span>
    </span>
  </div>
);

// Mesmas tags do topo do artigo: links para o blog filtrado. Ficam acima do
// link esticado do título (z-[2]) para receberem o clique.
const TagList = ({ tags }: { tags: string[] }) => (
  <ul className="relative z-[2] mt-3 flex list-none flex-wrap gap-2 p-0">
    {tags.slice(0, 4).map((tag) => (
      <li key={tag}>
        <TagLink tag={tag} className="focus-visible:outline-none" />
      </li>
    ))}
  </ul>
);

const titleClassName =
  'm-0 text-site-foreground transition-colors group-hover:text-site-primary';

export const ArticleListItem: FC<PostPropType> = ({
  cover,
  datetime,
  description,
  icon,
  link,
  minutes,
  showTags = true,
  tags,
  title,
  variant = 'default',
}) => {
  const isCompact = variant === 'compact';
  const formattedDate = formatArticleDate(datetime);

  // Destaque do blog. A home usa 'feature', que continua como está.
  if (variant === 'hero') {
    return (
      <li>
        <Card interactive className="article-card-glass group p-4 sm:p-5">
          <div
            className={`article-card-content grid gap-5 ${
              cover
                ? 'lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-center lg:gap-8'
                : ''
            }`}
          >
            {cover ? (
              <Image
                src={cover}
                alt={`Capa do artigo ${title}`}
                width={1200}
                height={630}
                sizes="(min-width: 1024px) 560px, 100vw"
                loading="eager"
                fetchPriority="high"
                className="aspect-[1200/630] h-auto w-full rounded-md border border-site-border-subtle object-cover"
              />
            ) : null}

            <div className="min-w-0">
              <p className="m-0 mb-3 font-mono text-xs uppercase tracking-wider text-site-primary">
                Mais recente
              </p>
              <div className="flex items-start gap-3">
                {icon ? <ArticleIcon icon={icon} size="sm" /> : null}
                <h2
                  className={`${titleClassName} text-balance text-2xl font-bold leading-tight`}
                >
                  <TitleLink
                    href={link}
                    inset="after:-inset-4 sm:after:-inset-5"
                  >
                    {title}
                  </TitleLink>
                </h2>
              </div>

              <p className="mb-0 mt-3 text-pretty text-base leading-relaxed text-site-body">
                {description}
              </p>

              <MetaLine
                datetime={datetime}
                formattedDate={formattedDate}
                minutes={minutes}
              />

              {showTags && tags.length > 0 && <TagList tags={tags} />}
            </div>
          </div>
        </Card>
      </li>
    );
  }

  if (variant === 'feature') {
    return (
      <li>
        <Card interactive className="article-card-glass group p-4 sm:p-5">
          <div className="article-card-content flex flex-col gap-5 md:flex-row md:items-center">
            {cover ? <FeatureCover cover={cover} title={title} /> : null}

            <div className="min-w-0 flex-1">
              <div className="flex items-start gap-2.5">
                {icon ? <ArticleIcon icon={icon} size="sm" /> : null}
                <h3
                  className={`${titleClassName} text-balance text-xl font-bold leading-snug`}
                >
                  <TitleLink
                    href={link}
                    inset="after:-inset-4 sm:after:-inset-5"
                  >
                    {title}
                  </TitleLink>
                </h3>
              </div>

              <MetaLine
                datetime={datetime}
                formattedDate={formattedDate}
                minutes={minutes}
              />

              <p className="mb-0 mt-3 text-pretty text-sm leading-6 text-site-body">
                {description}
              </p>

              {showTags && tags.length > 0 && <TagList tags={tags} />}
            </div>
          </div>
        </Card>
      </li>
    );
  }

  // Lista do blog: só o ícone identifica o artigo. A capa grande fica no
  // destaque ('hero'); repetir a miniatura aqui duplicava a identidade do card.
  if (isCompact) {
    return (
      <li>
        <Card interactive className="article-card-glass group p-4 sm:p-5">
          <div className="article-card-content flex items-center gap-4">
            {icon ? <ArticleIcon icon={icon} size="card" /> : null}

            <div className="min-w-0 flex-1">
              <h3
                className={`${titleClassName} text-balance text-xl font-bold leading-snug`}
              >
                <TitleLink href={link} inset="after:-inset-4 sm:after:-inset-5">
                  {title}
                </TitleLink>
              </h3>

              <MetaLine
                datetime={datetime}
                formattedDate={formattedDate}
                minutes={minutes}
              />

              <p className="mb-0 mt-2 line-clamp-2 text-[15px] leading-6 text-site-body">
                {description}
              </p>

              {showTags && tags.length > 0 && <TagList tags={tags} />}
            </div>
          </div>
        </Card>
      </li>
    );
  }

  return (
    <li>
      <Card interactive className="article-card-glass group p-5">
        <div className="article-card-content">
          <div className="flex items-start gap-2.5">
            {icon ? <ArticleIcon icon={icon} size="sm" /> : null}
            <div className="min-w-0 flex-1">
              <h3
                className={`${titleClassName} text-lg font-bold leading-snug`}
              >
                <TitleLink href={link} inset="after:-inset-5">
                  {title}
                </TitleLink>
              </h3>

              <MetaLine
                datetime={datetime}
                formattedDate={formattedDate}
                minutes={minutes}
              />

              <p className="mb-0 mt-2 max-w-2xl text-sm leading-6 text-site-body">
                {description}
              </p>

              {showTags && tags.length > 0 && <TagList tags={tags} />}
            </div>

            {cover ? <CardCover cover={cover} title={title} /> : null}
          </div>
        </div>
      </Card>
    </li>
  );
};
