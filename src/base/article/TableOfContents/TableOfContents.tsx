'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const NAVBAR_OFFSET = 96;

// Same scope as the CSS counter that numbers the headings in the article body
// (`.article-body h2[id]` in globals.css), so "01 /" in the text matches "01"
// here.
const HEADING_SELECTOR =
  '.article-body h2[id]:not([data-toc-ignore]), .article-body h3[id]:not([data-toc-ignore])';

const formatSectionNumber = (n: number) => String(n).padStart(2, '0');

type Heading = {
  id: string;
  text: string;
  level: number;
  /** Position among the h2s (1-based); only set for level 2. */
  number?: number;
};

type TableOfContentsProps = {
  variant?: 'desktop' | 'mobile';
  label?: string;
  /** Largura a partir da qual a lista lateral substitui a recolhível. */
  breakpoint?: 'lg' | 'xl';
};

// Classes escritas por extenso para o Tailwind encontrá-las.
const BREAKPOINT_CLASSES = {
  lg: { desktop: 'lg:flex', mobile: 'lg:hidden' },
  xl: { desktop: 'xl:flex', mobile: 'xl:hidden' },
};

export const TableOfContents = ({
  variant = 'desktop',
  label = 'Nesse artigo',
  breakpoint = 'lg',
}: TableOfContentsProps) => {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [indicatorTop, setIndicatorTop] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const elements = Array.from(document.querySelectorAll(HEADING_SELECTOR));
    let sectionCount = 0;
    const parsed = elements.map((el) => {
      const level = Number(el.tagName.charAt(1));
      if (level === 2) sectionCount += 1;
      return {
        id: el.id,
        text: el.textContent ?? '',
        level,
        number: level === 2 ? sectionCount : undefined,
      };
    });
    // Legitimate DOM read after mount — setState is unavoidable here
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHeadings(parsed);
    if (parsed.length > 0) setActiveId(parsed[0].id);
  }, []);

  useEffect(() => {
    if (headings.length === 0) return;

    const headingEls = Array.from(
      document.querySelectorAll(HEADING_SELECTOR),
    ) as HTMLElement[];

    const onScroll = () => {
      const top = headingEls.find(
        (el) => el.getBoundingClientRect().top >= NAVBAR_OFFSET,
      );
      if (top) setActiveId(top.id);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [headings]);

  // Update indicator position after activeId changes and DOM has settled
  useEffect(() => {
    if (!listRef.current) return;
    const activeIdx = headings.findIndex((h) => h.id === activeId);
    if (activeIdx < 0) return;
    const linkEl = listRef.current.querySelectorAll('a')[activeIdx] as
      | HTMLElement
      | undefined;
    if (linkEl)
      setIndicatorTop(linkEl.offsetTop + linkEl.offsetHeight / 2 - 10);
  }, [activeId, headings]);

  if (headings.length < 2) return null;

  const links = headings.map((heading) => (
    <a
      key={heading.id}
      href={`#${heading.id}`}
      onClick={(e) => {
        e.preventDefault();
        const el = document.getElementById(heading.id);
        if (el) {
          const top =
            el.getBoundingClientRect().top +
            globalThis.scrollY -
            NAVBAR_OFFSET -
            24;
          const prefersReducedMotion = globalThis.matchMedia(
            '(prefers-reduced-motion: reduce)',
          ).matches;
          globalThis.scrollTo({
            top,
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
          });
        }
        setActiveId(heading.id);
      }}
      className={`group flex min-h-8 items-start gap-2 py-1 rounded-sm pr-2 text-[0.8125rem] leading-snug no-underline transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-primary ${
        heading.level === 3 ? 'pl-[2.6rem]' : 'pl-3'
      } ${
        activeId === heading.id
          ? 'text-site-primary font-medium'
          : 'text-site-body-muted font-normal hover:text-site-foreground'
      }`}
    >
      {heading.number ? (
        <span
          aria-hidden="true"
          className={`shrink-0 pt-px font-mono text-[0.6875rem] tabular-nums tracking-wider ${
            activeId === heading.id
              ? 'text-site-primary'
              : 'text-site-body-muted/60 group-hover:text-site-body-muted'
          }`}
        >
          {formatSectionNumber(heading.number)}
        </span>
      ) : null}
      <span className="min-w-0">{heading.text}</span>
    </a>
  ));

  if (variant === 'mobile') {
    return (
      <details
        className={`mb-8 rounded-md border border-site-border-muted bg-site-card p-4 ${BREAKPOINT_CLASSES[breakpoint].mobile}`}
      >
        <summary className="cursor-pointer text-base font-semibold text-site-foreground">
          {label}
        </summary>
        <div className="mt-3 flex flex-col gap-1">{links}</div>
      </details>
    );
  }

  return (
    <aside
      className={`sticky hidden h-fit w-full max-w-[13rem] xl:max-w-[16rem] shrink-0 flex-col gap-3 p-4 ${BREAKPOINT_CLASSES[breakpoint].desktop}`}
      style={{ top: '7rem' }}
    >
      <p className="m-0 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-site-body-muted">
        {label}
      </p>
      <div ref={listRef} className="relative flex flex-col gap-0.5">
        {links}

        {/* Moving active indicator bar */}
        <span
          className="absolute left-0 h-5 w-0.5 rounded-full bg-site-primary transition-[top] duration-300 ease-elastic"
          style={{ top: `${indicatorTop}px` }}
        />
      </div>
    </aside>
  );
};
