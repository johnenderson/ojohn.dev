'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type SidebarTopic = {
  slug: string;
  title: string;
};

const itemClass = (active: boolean) =>
  `block rounded-sm border-l-2 py-1 pl-3 text-sm leading-snug no-underline transition-colors ${
    active
      ? 'border-site-primary font-medium text-site-primary'
      : 'border-transparent text-site-body-muted hover:text-site-foreground'
  }`;

export const Sidebar = ({ topics }: { topics: SidebarTopic[] }) => {
  const pathname = usePathname();
  const links = [
    { href: '/system-design', title: 'Índice' },
    ...topics.map(({ slug, title }) => ({
      href: `/system-design/${slug}`,
      title,
    })),
  ];

  const nav = (
    <nav aria-label="Fichas de system design">
      <ul className="m-0 list-none p-0">
        {links.map(({ href, title }) => (
          <li key={href} className="m-0">
            <Link
              href={href}
              aria-current={pathname === href ? 'page' : undefined}
              className={itemClass(pathname === href)}
            >
              {title}
            </Link>
          </li>
        ))}
      </ul>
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
