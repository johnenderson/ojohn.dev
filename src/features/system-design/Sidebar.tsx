'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type SidebarTopic = {
  slug: string;
  group: string;
  title: string;
  sections: { id: string; title: string }[];
};

const itemClass = (active: boolean) =>
  `block rounded-sm border-l-2 py-1 pl-3 text-sm leading-snug no-underline transition-colors ${
    active
      ? 'border-site-primary font-medium text-site-primary'
      : 'border-transparent text-site-body-muted hover:text-site-foreground'
  }`;

export const Sidebar = ({ topics }: { topics: SidebarTopic[] }) => {
  const pathname = usePathname();
  const groups = [...new Set(topics.map((topic) => topic.group))];

  const nav = (
    <nav aria-label="Fichas de system design" className="flex flex-col gap-5">
      <Link
        href="/system-design"
        className={itemClass(pathname === '/system-design')}
      >
        Visão geral
      </Link>
      {groups.map((group) => (
        <div key={group}>
          <p className="m-0 mb-1 pl-3 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-site-foreground">
            {group}
          </p>
          <ul className="m-0 list-none p-0">
            {topics
              .filter((topic) => topic.group === group)
              .map((topic) => {
                const href = `/system-design/${topic.slug}`;
                const active = pathname === href;

                return (
                  <li key={topic.slug} className="m-0">
                    <Link
                      href={href}
                      aria-current={active ? 'page' : undefined}
                      className={itemClass(active)}
                    >
                      {topic.title}
                    </Link>
                    {active ? (
                      <ul className="m-0 mb-2 list-none p-0">
                        {topic.sections.map((section) => (
                          <li key={section.id} className="m-0">
                            <a
                              href={`#${section.id}`}
                              className="block py-0.5 pl-7 text-xs text-site-body-muted no-underline hover:text-site-foreground"
                            >
                              {section.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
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
