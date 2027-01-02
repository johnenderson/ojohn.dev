'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type SidebarTopic = {
  slug: string;
  title: string;
  part: string;
};

const itemClass = (active: boolean) =>
  `block rounded-sm border-l-2 py-1 pl-3 text-sm leading-snug no-underline transition-colors ${
    active
      ? 'border-site-primary font-medium text-site-primary'
      : 'border-transparent text-site-body-muted hover:text-site-foreground'
  }`;

export const Sidebar = ({ topics }: { topics: SidebarTopic[] }) => {
  const pathname = usePathname();
  const parts = [...new Set(topics.map(({ part }) => part))];

  const item = (href: string, title: string) => (
    <li key={href} className="m-0">
      <Link
        href={href}
        aria-current={pathname === href ? 'page' : undefined}
        className={itemClass(pathname === href)}
      >
        {title}
      </Link>
    </li>
  );

  const nav = (
    <nav aria-label="Fichas de system design">
      <ul className="m-0 list-none p-0">{item('/system-design', 'Índice')}</ul>
      {parts.map((part) => (
        <div key={part}>
          <p className="m-0 mt-4 mb-1 pl-3 font-mono text-xs tracking-wider text-site-body-muted uppercase">
            {part}
          </p>
          <ul className="m-0 list-none p-0">
            {topics
              .filter((topic) => topic.part === part)
              .map(({ slug, title }) => item(`/system-design/${slug}`, title))}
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
      <aside className="sticky top-28 hidden max-h-[calc(100vh-8rem)] w-56 shrink-0 overflow-y-auto pb-8 lg:block">
        {nav}
      </aside>
    </>
  );
};
