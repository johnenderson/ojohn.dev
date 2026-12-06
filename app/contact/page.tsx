import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { PageWrapper } from '../components/PageWrapper';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faDiscord,
  faGithub,
  faInstagram,
  faLinkedin,
} from '@fortawesome/free-brands-svg-icons';
import {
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
const CONTACT_DESCRIPTION =
  'Quer conversar sobre um artigo, propor um projeto ou só dar um oi?';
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

// Dívida registrada: `A` repete, em versão mínima, o helper que vive dentro de
// `app/colophon/page.tsx`. Extrair para `src/base/` quando uma terceira página
// precisar dele.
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
  desc: string;
  /** Controle extra abaixo da frase (ex.: botão de copiar). */
  extra?: ReactNode;
};

const CHANNELS: Channel[] = [
  {
    name: 'LinkedIn',
    href: LINKEDIN_URL,
    icon: faLinkedin,
    desc: 'Para vagas, projetos e parcerias.',
  },
  {
    name: DISCORD_USERNAME,
    icon: faDiscord,
    desc: 'Para um papo no Discord. É só me adicionar pelo usuário.',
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
    desc: 'Para código e projetos abertos.',
  },
  {
    name: 'Instagram',
    href: INSTAGRAM_URL,
    icon: faInstagram,
    desc: 'Para o dia a dia fora do código.',
  },
  {
    name: 'RSS',
    href: RSS_URL,
    icon: faRss,
    desc: 'Para acompanhar o blog no seu leitor de feeds.',
  },
  {
    name: 'Call',
    icon: faCalendarCheck,
    desc: 'Em breve. Por enquanto, por e-mail.',
  },
];

const List = ({ items }: { items: Channel[] }) => (
  <ul className="m-0 flex list-none flex-col gap-4 p-0 leading-relaxed text-site-body-muted">
    {items.map((item) => (
      <li key={item.name} className="flex items-baseline gap-4">
        <span className="flex w-5 shrink-0 translate-y-0.5 justify-center">
          <FontAwesomeIcon
            icon={item.icon}
            aria-hidden="true"
            className="size-5 text-site-foreground"
          />
        </span>
        <div className="flex min-w-0 flex-col items-start gap-2">
          <span>
            <span className="font-semibold text-site-foreground" translate="no">
              {item.href ? <A href={item.href}>{item.name}</A> : item.name}
            </span>{' '}
            — {item.desc}
          </span>
          {item.extra ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {item.extra}
            </div>
          ) : null}
        </div>
      </li>
    ))}
  </ul>
);

export default function ContactPage() {
  // Segunda barreira: o proxy já devolve o 404 real com a flag desligada.
  if (!SECTION_FLAGS.contact) notFound();

  return (
    <PageWrapper>
      <main id="main">
        <div className="content">
          <div className="flex max-w-5xl flex-col items-start">
            <PageTitle title={CONTACT_TITLE} subtitle={CONTACT_DESCRIPTION} />

            <div className="flex w-full flex-wrap items-center gap-x-5 gap-y-3">
              <div className="flex min-w-0 items-center gap-4">
                <FontAwesomeIcon
                  icon={faEnvelope}
                  aria-hidden="true"
                  className="size-6 shrink-0 text-site-primary"
                />
                <span
                  className="min-w-0 break-all text-xl font-bold sm:text-2xl"
                  translate="no"
                >
                  <A href={`mailto:${EMAIL}`}>{EMAIL}</A>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-site-body-muted">
                <CopyButton
                  text={EMAIL}
                  label="Copiar e-mail"
                  target="o endereço"
                />
              </div>
            </div>

            <hr />

            <section aria-labelledby="channels-title" className="w-full">
              <SectionHeader
                icon={
                  <FontAwesomeIcon
                    icon={faComments}
                    aria-hidden="true"
                    className="size-4"
                  />
                }
                id="channels-title"
                title="Outros canais"
              />
              <List items={CHANNELS} />
            </section>
          </div>
        </div>
      </main>
    </PageWrapper>
  );
}
