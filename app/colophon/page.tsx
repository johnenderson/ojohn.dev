import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';

import { PageWrapper } from '../components/PageWrapper';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faClaude,
  faCloudflare,
  faFontAwesome,
  faGithub,
  faLastfm,
  faReact,
  faSpotify,
  faSteam,
  faTailwindCss,
  faTypescript,
} from '@fortawesome/free-brands-svg-icons';
import {
  faAward,
  faCode,
  faCodeBranch,
  faDog,
  faFish,
  faFont,
  faHighlighter,
  faImage,
  faPlug,
  faScaleBalanced,
  faServer,
  faTerminal,
  faUserShield,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { Metadata } from 'next';

import {
  cypressLogo,
  mdxLogo,
  nextjsLogo,
  riotGamesLogo,
  sonarLogo,
  upstashLogo,
  vercelLogo,
} from './brand-icons';
import { PageTitle } from '@/base/components/PageTitle';
import { SectionHeader } from '@/base/components/SectionHeader';
import { SITE_NAME, SITE_URL } from '@/lib/site';

const COLOPHON_TITLE = 'Colofão';
const COLOPHON_DESCRIPTION = 'Como este site é feito, com o quê e por quê.';
const COLOPHON_URL = `${SITE_URL}/colophon`;
const COLOPHON_OG_IMAGE = `${SITE_URL}/og/site/colophon`;

const REPO_URL = 'https://github.com/johnenderson/ojohn.dev';

export const metadata: Metadata = {
  title: COLOPHON_TITLE,
  description: COLOPHON_DESCRIPTION,
  alternates: {
    canonical: COLOPHON_URL,
  },
  openGraph: {
    title: COLOPHON_TITLE,
    description: COLOPHON_DESCRIPTION,
    images: [{ url: COLOPHON_OG_IMAGE, width: 1200, height: 630 }],
    siteName: SITE_NAME,
    type: 'website',
    url: COLOPHON_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: COLOPHON_TITLE,
    description: COLOPHON_DESCRIPTION,
    images: [COLOPHON_OG_IMAGE],
  },
};

const INLINE_LINK =
  'text-site-foreground underline decoration-site-border-muted underline-offset-4 transition-colors hover:text-site-primary-hover hover:decoration-site-primary';

/** Link no meio do texto: externo abre em outra aba, interno navega no site. */
const A = ({ href, children }: { href: string; children: ReactNode }) =>
  href.startsWith('/') ? (
    <Link href={href} className={INLINE_LINK}>
      {children}
    </Link>
  ) : (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={INLINE_LINK}
    >
      {children}
    </a>
  );

const Code = ({ children }: { children: ReactNode }) => (
  <code className="rounded bg-site-card px-1.5 py-0.5 font-mono text-[0.9em] text-site-foreground">
    {children}
  </code>
);

const icon = (definition: IconDefinition) => (
  <FontAwesomeIcon icon={definition} aria-hidden="true" className="size-4" />
);

type Item = {
  /** Nome de marca por padrão (não traduzir); `translate` para palavras comuns. */
  name: string;
  href?: string;
  icon?: IconDefinition;
  desc: ReactNode;
  translate?: boolean;
};

/** Lista "ícone nome — para que serve", no estilo de ficha técnica. */
const List = ({ items }: { items: Item[] }) => (
  <ul className="m-0 flex list-none flex-col gap-2.5 p-0 leading-relaxed text-site-body-muted">
    {items.map((item) => (
      <li key={item.name} className="flex gap-3">
        <span
          aria-hidden="true"
          className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-site-primary"
        />
        <span>
          {item.icon ? (
            <FontAwesomeIcon
              icon={item.icon}
              aria-hidden="true"
              className="mr-1.5 size-3.5 text-site-foreground"
            />
          ) : null}
          <span
            className="font-medium text-site-foreground"
            translate={item.translate ? undefined : 'no'}
          >
            {item.href ? <A href={item.href}>{item.name}</A> : item.name}
          </span>{' '}
          — {item.desc}
        </span>
      </li>
    ))}
  </ul>
);

const Prose = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-col gap-4 text-pretty leading-relaxed text-site-body-muted">
    {children}
  </div>
);

const stack: Item[] = [
  {
    name: 'Next.js',
    href: 'https://nextjs.org',
    icon: nextjsLogo,
    desc: 'o framework do site, com App Router.',
  },
  {
    name: 'React',
    href: 'https://react.dev',
    icon: faReact,
    desc: 'a interface, quase toda renderizada no servidor.',
  },
  {
    name: 'TypeScript',
    href: 'https://www.typescriptlang.org',
    icon: faTypescript,
    desc: 'a linguagem do projeto.',
  },
  {
    name: 'Tailwind CSS',
    href: 'https://tailwindcss.com',
    icon: faTailwindCss,
    desc: 'os estilos.',
  },
  {
    name: 'MDX',
    href: 'https://mdxjs.com',
    icon: mdxLogo,
    desc: 'os artigos, em Markdown com componentes.',
  },
  {
    name: 'Shiki',
    href: 'https://shiki.style',
    icon: faHighlighter,
    desc: 'o destaque dos blocos de código, no tema Rosé Pine Moon.',
  },
  {
    name: 'next/og',
    href: 'https://nextjs.org/docs/app/api-reference/functions/image-response',
    icon: faImage,
    desc: 'as imagens de prévia quando um link é compartilhado.',
  },
  {
    name: 'IBM Plex Sans',
    href: 'https://github.com/IBM/plex',
    icon: faFont,
    desc: 'a fonte do texto.',
  },
  {
    name: 'Geist Mono',
    href: 'https://vercel.com/font',
    icon: faTerminal,
    desc: 'a fonte do código e dos rótulos.',
  },
  {
    name: 'Font Awesome',
    href: 'https://fontawesome.com',
    icon: faFontAwesome,
    desc: 'os ícones.',
  },
];

const hosting: Item[] = [
  {
    name: 'Vercel',
    href: 'https://vercel.com',
    icon: vercelLogo,
    desc: 'hospedagem e deploy a cada merge.',
  },
  {
    name: 'Cloudflare',
    href: 'https://www.cloudflare.com',
    icon: faCloudflare,
    desc: 'o DNS do domínio.',
  },
  {
    name: 'Upstash Redis',
    href: 'https://upstash.com',
    icon: upstashLogo,
    desc: 'cache das APIs, likes e reações, com limite de cliques por IP.',
  },
];

const apis: Item[] = [
  {
    name: 'Spotify',
    href: 'https://developer.spotify.com',
    icon: faSpotify,
    desc: (
      <>
        o que estou ouvindo, no menu e na página <A href="/now">Agora</A>.
      </>
    ),
  },
  {
    name: 'Last.fm',
    href: 'https://www.last.fm/api',
    icon: faLastfm,
    desc: 'a reserva do Spotify.',
  },
  {
    name: 'Steam',
    href: 'https://steamcommunity.com/dev',
    icon: faSteam,
    desc: 'os jogos que ando jogando.',
  },
  {
    name: 'Riot Games',
    href: 'https://developer.riotgames.com',
    icon: riotGamesLogo,
    desc: 'se estou numa partida de LoL, isso vira o status do rodapé.',
  },
  {
    name: 'GitHub',
    href: 'https://docs.github.com/rest',
    icon: faGithub,
    desc: 'commits, repositórios e atividade de dev.',
  },
  {
    name: 'Credly',
    href: 'https://www.credly.com',
    // O logo do Credly no Simple Icons é a palavra escrita e não se lê no
    // tamanho de ícone; o prêmio representa a função.
    icon: faAward,
    desc: (
      <>
        os badges da página <A href="/me">Sobre mim</A>.
      </>
    ),
  },
];

const workflow: Item[] = [
  {
    name: 'Claude Code',
    href: 'https://claude.com/product/claude-code',
    icon: faClaude,
    desc: 'meu par de programação.',
  },
  {
    name: 'Elephant-Goldfish Model',
    href: 'https://github.com/google/elephant-goldfish-model',
    icon: faFish,
    desc: 'revisores sem contexto leem o design antes de eu implementar.',
  },
  {
    name: 'Husky',
    href: 'https://typicode.github.io/husky',
    icon: faDog,
    desc: 'roda Prettier, ESLint e a checagem de tipos antes de cada commit.',
  },
  {
    name: 'Cypress',
    href: 'https://www.cypress.io',
    icon: cypressLogo,
    desc: 'testa no navegador os cliques e o foco de teclado das páginas principais.',
  },
  {
    name: 'SonarCloud',
    href: 'https://sonarcloud.io',
    icon: sonarLogo,
    desc: 'analisa a qualidade do código a cada mudança.',
  },
];

const credits: Item[] = [
  {
    name: 'Código',
    translate: true,
    desc: (
      <>
        <A href={`${REPO_URL}/blob/main/LICENSE`}>MIT</A>: pode usar no seu
        site.
      </>
    ),
  },
  {
    name: 'Textos e imagens',
    translate: true,
    desc: (
      <>
        <A href={`${REPO_URL}/blob/main/LICENSE-content`}>CC BY-NC-SA 4.0</A>:
        citando a fonte e sem uso comercial.
      </>
    ),
  },
  {
    name: 'System design',
    translate: true,
    desc: (
      <>
        Textos e desenhos traduzidos e adaptados do{' '}
        <A href="https://armantik.com/lab/system-design-casebook.html">
          System Design Casebook
        </A>
        , de Arman Ajabkhani, armantik.com, em{' '}
        <A href="https://creativecommons.org/licenses/by/4.0/deed.pt-br">
          CC BY 4.0
        </A>
        , como exceção à licença acima.
      </>
    ),
  },
  {
    name: 'Fontes',
    translate: true,
    desc: 'SIL Open Font License.',
  },
  {
    name: 'Ícones',
    translate: true,
    desc: (
      <>
        Font Awesome Free (CC BY 4.0) e{' '}
        <A href="https://simpleicons.org">Simple Icons</A> (CC0).
      </>
    ),
  },
  {
    name: 'Inspiração',
    translate: true,
    desc: (
      <>
        o <A href="https://doce.sh">doce.sh</A>, que me fez querer ter um site
        (e um colofão), e o <A href="https://jarema.me/colophon/">jarema.me</A>.
      </>
    ),
  },
];

type Section = {
  id: string;
  title: string;
  subtitle: string;
  icon: IconDefinition;
  content: ReactNode;
};

const sections: Section[] = [
  {
    id: 'stack-title',
    title: 'Stack',
    subtitle: 'O que faz este site existir.',
    icon: faCode,
    content: <List items={stack} />,
  },
  {
    id: 'hosting-title',
    title: 'Hospedagem',
    subtitle: 'Onde ele mora.',
    icon: faServer,
    content: <List items={hosting} />,
  },
  {
    id: 'apis-title',
    title: 'APIs de terceiros',
    subtitle: 'De onde vêm os dados ao vivo. Se uma cair, aquele pedaço some.',
    icon: faPlug,
    content: <List items={apis} />,
  },
  {
    id: 'privacy-title',
    title: 'Privacidade',
    subtitle: 'O que acontece quando você visita.',
    icon: faUserShield,
    content: (
      <Prose>
        <p className="m-0">
          Sem analytics, anúncios ou cookies. Suas preferências, seus likes e as
          fichas de system design que você marca como concluídas ficam no{' '}
          <Code>localStorage</Code> do seu navegador.
        </p>
        <p className="m-0">
          Quando você curte ou reage, seu IP passa pelo limite de cliques do
          Upstash. No banco fica só o contador.
        </p>
        <p className="m-0">
          Um vídeo do YouTube incorporado só é carregado depois do seu clique,
          pelo domínio sem cookies. Daí em diante vale a política do YouTube.
        </p>
      </Prose>
    ),
  },
  {
    id: 'workflow-title',
    title: 'Desenvolvimento',
    subtitle:
      'Toda mudança passa por um pull request antes de entrar. Esta página também.',
    icon: faCodeBranch,
    content: <List items={workflow} />,
  },
  {
    id: 'credits-title',
    title: 'Licenças e créditos',
    subtitle: 'O que pode ser reaproveitado, e a quem eu devo.',
    icon: faScaleBalanced,
    content: (
      <>
        <List items={credits} />
        <p className="mt-6 mb-0 leading-relaxed text-site-body-muted">
          Achou algo quebrado? <A href={`${REPO_URL}/issues`}>Abra uma issue</A>
          .
        </p>
      </>
    ),
  },
];

export default function ColophonPage() {
  return (
    <PageWrapper>
      <main id="main">
        <div className="content">
          <div className="prose-measure flex w-full flex-col items-start">
            <PageTitle title={COLOPHON_TITLE} subtitle={COLOPHON_DESCRIPTION} />
            <p className="-mt-2 mb-12 text-pretty leading-relaxed text-site-body-muted">
              Nos livros, o colofão é a nota no fim que conta a fonte, o papel e
              a gráfica. Aqui, é onde o site explica a si mesmo. O código é
              aberto e está no <A href={REPO_URL}>GitHub</A>.
            </p>

            {sections.map((section, index) => (
              <Fragment key={section.id}>
                {index > 0 ? (
                  // Divisória curta e centralizada: estilo global de `.content hr`.
                  <hr />
                ) : null}
                <section aria-labelledby={section.id} className="w-full">
                  <SectionHeader
                    icon={icon(section.icon)}
                    id={section.id}
                    title={section.title}
                    subtitle={section.subtitle}
                  />
                  {section.content}
                </section>
              </Fragment>
            ))}
          </div>
        </div>
      </main>
    </PageWrapper>
  );
}
