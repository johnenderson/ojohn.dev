import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Fragment, type ReactNode } from 'react';

import { PageWrapper } from '../components/PageWrapper';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faDiscord,
  faGithub,
  faInstagram,
  faLinkedin,
} from '@fortawesome/free-brands-svg-icons';
import {
  faBriefcase,
  faCalendarCheck,
  faComments,
  faEnvelope,
  faRss,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { Metadata } from 'next';

import { CopyButton } from './CopyButton';
import { PageTitle } from '@/base/components/PageTitle';
import { SectionHeader } from '@/base/components/SectionHeader';
import { SECTION_FLAGS } from '@/lib/section-flags';
import { SITE_NAME, SITE_URL } from '@/lib/site';

const CONTACT_TITLE = 'Contato';
const CONTACT_DESCRIPTION = 'Como falar comigo, de acordo com o assunto.';
const CONTACT_URL = `${SITE_URL}/contact`;
const CONTACT_OG_IMAGE = `${SITE_URL}/og/site/contact`;

const EMAIL = 'johnenderson@gmail.com';
const LINKEDIN_URL = 'https://www.linkedin.com/in/john-enderson-8139bb2a/';
// O Discord não tem URL de perfil por nome de usuário: a pessoa me adiciona
// pelo @ dentro do app, então aqui é só texto.
const DISCORD_USERNAME = '@johnenderson';
const GITHUB_URL = 'https://github.com/johnenderson';
const INSTAGRAM_URL = 'https://www.instagram.com/johnenderson';
const RSS_URL = '/rss.xml';

export const metadata: Metadata = {
  title: CONTACT_TITLE,
  description: CONTACT_DESCRIPTION,
  alternates: {
    canonical: CONTACT_URL,
  },
  openGraph: {
    title: CONTACT_TITLE,
    description: CONTACT_DESCRIPTION,
    images: [{ url: CONTACT_OG_IMAGE, width: 1200, height: 630 }],
    siteName: SITE_NAME,
    type: 'website',
    url: CONTACT_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: CONTACT_TITLE,
    description: CONTACT_DESCRIPTION,
    images: [CONTACT_OG_IMAGE],
  },
};

// Dívida registrada: `A` e `List` repetem, em versão mínima, os helpers que
// vivem dentro de `app/colophon/page.tsx`. Extrair para `src/base/` quando uma
// terceira página precisar deles.
const INLINE_LINK =
  'text-site-foreground underline decoration-site-border-muted underline-offset-4 transition-colors hover:text-site-primary-hover hover:decoration-site-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-primary';

/** Link no meio do texto: externo abre em outra aba, interno navega no site. */
const A = ({ href, children }: { href: string; children: ReactNode }) => {
  // O feed (`/rss.xml`) não é página do app: link comum, sem navegação
  // client-side, na mesma aba.
  if (href.startsWith('/') && !href.endsWith('.xml')) {
    return (
      <Link href={href} className={INLINE_LINK}>
        {children}
      </Link>
    );
  }
  if (href.startsWith('mailto:') || href.startsWith('/')) {
    return (
      <a href={href} className={INLINE_LINK}>
        {children}
      </a>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={INLINE_LINK}
    >
      {children}
    </a>
  );
};

type Channel = {
  /** Nome de marca ou endereço: não traduzir. */
  name: string;
  href?: string;
  icon: IconDefinition;
  desc: ReactNode;
  /** Controle extra ao lado da descrição (ex.: botão de copiar). */
  extra?: ReactNode;
};

const List = ({ items }: { items: Channel[] }) => (
  <ul className="m-0 flex list-none flex-col gap-4 p-0 leading-relaxed text-site-body-muted">
    {items.map((item) => (
      <li key={item.name} className="flex gap-3">
        <span
          aria-hidden="true"
          className={`size-1.5 shrink-0 rounded-full bg-site-primary ${
            // Com botão (44px) a linha fica mais alta: desce a bolinha.
            item.extra ? 'mt-[1.2rem]' : 'mt-[0.7em]'
          }`}
        />
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
          <span>
            <FontAwesomeIcon
              icon={item.icon}
              aria-hidden="true"
              className="mr-1.5 size-3.5 text-site-foreground"
            />
            <span className="font-medium text-site-foreground" translate="no">
              {item.href ? <A href={item.href}>{item.name}</A> : item.name}
            </span>{' '}
            — {item.desc}
          </span>
          {item.extra ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-site-body-muted">
              {item.extra}
            </div>
          ) : null}
        </div>
      </li>
    ))}
  </ul>
);

const icon = (definition: IconDefinition) => (
  <FontAwesomeIcon icon={definition} aria-hidden="true" className="size-4" />
);

const sections: {
  id: string;
  title: string;
  subtitle: string;
  icon: IconDefinition;
  items: Channel[];
}[] = [
  {
    id: 'work-title',
    title: 'Sobre trabalho',
    subtitle: 'Vaga, projeto ou parceria.',
    icon: faBriefcase,
    items: [
      {
        name: 'LinkedIn',
        href: LINKEDIN_URL,
        icon: faLinkedin,
        desc: (
          <>
            me chama por lá. Se não tiver conta, o e-mail abaixo serve do mesmo
            jeito.
          </>
        ),
      },
    ],
  },
  {
    id: 'other-title',
    title: 'Qualquer outro assunto',
    subtitle: 'Dúvida, ideia ou só um oi.',
    icon: faComments,
    items: [
      {
        name: EMAIL,
        href: `mailto:${EMAIL}`,
        icon: faEnvelope,
        desc: 'o caminho mais direto.',
        extra: (
          <CopyButton text={EMAIL} label="Copiar e-mail" target="o endereço" />
        ),
      },
      {
        name: DISCORD_USERNAME,
        icon: faDiscord,
        desc: 'no Discord, para um papo mais solto. É só me adicionar pelo usuário.',
        extra: (
          <CopyButton
            text={DISCORD_USERNAME}
            label="Copiar usuário"
            target="o usuário"
          />
        ),
      },
      {
        name: 'GitHub',
        href: GITHUB_URL,
        icon: faGithub,
        desc: 'para código e projetos abertos.',
      },
      {
        name: 'Instagram',
        href: INSTAGRAM_URL,
        icon: faInstagram,
        desc: 'para o dia a dia fora do código.',
      },
      {
        name: 'RSS',
        href: RSS_URL,
        icon: faRss,
        desc: 'para acompanhar o blog no seu leitor de feeds.',
      },
      {
        name: 'Call',
        icon: faCalendarCheck,
        desc: 'por enquanto, por e-mail.',
        extra: (
          <button
            type="button"
            aria-disabled="true"
            className="inline-flex min-h-11 cursor-not-allowed items-center gap-2 rounded-md border border-dashed border-site-border px-3 text-sm font-medium text-site-body-muted"
          >
            Agende uma call comigo
            <span className="rounded bg-site-card px-1.5 py-0.5 text-xs">
              em breve
            </span>
          </button>
        ),
      },
    ],
  },
];

export default function ContactPage() {
  // Segunda barreira: o proxy já devolve o 404 real com a flag desligada.
  if (!SECTION_FLAGS.contact) notFound();

  return (
    <PageWrapper>
      <main id="main">
        <div className="content">
          <div className="prose-measure flex w-full flex-col items-start">
            <PageTitle title={CONTACT_TITLE} subtitle={CONTACT_DESCRIPTION} />
            <p className="-mt-2 mb-12 text-pretty leading-relaxed text-site-body-muted">
              Escolha o caminho pelo assunto. Sem formulário: é só me chamar
              onde for mais confortável para você.
            </p>

            {sections.map((section, index) => (
              <Fragment key={section.id}>
                {index > 0 ? <hr /> : null}
                <section aria-labelledby={section.id} className="w-full">
                  <SectionHeader
                    icon={icon(section.icon)}
                    id={section.id}
                    title={section.title}
                    subtitle={section.subtitle}
                  />
                  <List items={section.items} />
                </section>
              </Fragment>
            ))}
          </div>
        </div>
      </main>
    </PageWrapper>
  );
}
