'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

import { DoneCheck, DoneMeter } from './done';

export type SidebarTopic = {
  slug: string;
  title: string;
  part: string;
};

const itemClass = (active: boolean) =>
  `flex items-start gap-2 rounded-r-md border-l-2 py-1.5 pr-2 pl-3 text-sm leading-snug no-underline transition-colors ${
    active
      ? 'border-site-primary bg-site-primary-soft font-medium text-site-primary'
      : 'border-transparent text-site-body-muted hover:bg-site-card hover:text-site-foreground'
  }`;

export const Sidebar = ({ topics }: { topics: SidebarTopic[] }) => {
  const pathname = usePathname();
  const parts = [...new Set(topics.map(({ part }) => part))];
  const aside = useRef<HTMLElement>(null);

  // Rola só o menu (não a página) quando a ficha atual está fora da vista.
  useEffect(() => {
    const menu = aside.current;
    const active = menu?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!menu || !active) return;
    const top = active.offsetTop;
    const bottom = top + active.offsetHeight;
    const fade = 48;
    if (
      top < menu.scrollTop ||
      bottom > menu.scrollTop + menu.clientHeight - fade
    ) {
      menu.scrollTop = top - menu.clientHeight / 2;
    }
  }, [pathname]);

  const item = (href: string, title: string, slug?: string) => (
    <li key={href} className="m-0">
      <Link
        href={href}
        aria-current={pathname === href ? 'page' : undefined}
        className={itemClass(pathname === href)}
      >
        <span className="min-w-0 flex-1">{title}</span>
        {slug ? <DoneCheck slug={slug} /> : null}
      </Link>
    </li>
  );

  const nav = (
    <nav aria-label="Fichas de system design">
      <DoneMeter slugs={topics.map(({ slug }) => slug)} />
      <ul className="m-0 list-none p-0">{item('/system-design', 'Índice')}</ul>
      {parts.map((part) => (
        <div key={part}>
          <p className="m-0 mt-4 mb-1 border-t border-site-border-subtle pt-4 pl-3 font-mono text-xs font-medium tracking-wider text-site-foreground uppercase">
            {part}
          </p>
          <ul className="m-0 list-none p-0">
            {topics
              .filter((topic) => topic.part === part)
              .map(({ slug, title }) =>
                item(`/system-design/${slug}`, title, slug),
              )}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <>
      {/* key: fecha o menu do celular ao trocar de ficha */}
      <details
        key={pathname}
        className="mt-6 rounded-md border border-site-border-muted bg-site-card p-4 lg:hidden"
      >
        <summary className="cursor-pointer text-base font-semibold text-site-foreground">
          Fichas
        </summary>
        <div className="mt-3">{nav}</div>
      </details>
      {/* Encostado na navbar: -mt-11 desfaz o respiro que `.content` deixa acima
          do título. O esmaecimento no fim avisa que o menu continua. */}
      <aside
        ref={aside}
        className="sticky top-20 -mt-11 hidden h-[calc(100vh-5rem)] w-60 shrink-0 overflow-y-auto border-r border-site-border-subtle pt-4 pr-2 pb-12 [scrollbar-color:var(--site-border)_transparent] [scrollbar-width:thin] [mask-image:linear-gradient(to_bottom,black_calc(100%-3rem),transparent)] lg:block"
      >
        {nav}
      </aside>
    </>
  );
};
