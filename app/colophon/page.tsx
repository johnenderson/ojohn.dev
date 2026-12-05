import Link from 'next/link';
import type { ReactNode } from 'react';

import { PageWrapper } from '../components/PageWrapper';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faCloudflare,
  faReact,
  faTailwindCss,
  faTypescript,
} from '@fortawesome/free-brands-svg-icons';
import {
  faCodeBranch,
  faDatabase,
  faFileLines,
  faFont,
  faLayerGroup,
  faMagnifyingGlassChart,
  faScaleBalanced,
  faTowerBroadcast,
  faUserShield,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { Metadata } from 'next';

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

// O Font Awesome não traz a Vercel; o logo é um triângulo, nas proporções 76×65.
const vercelLogo = {
  prefix: 'fab',
  iconName: 'vercel',
  icon: [76, 65, [], '', 'M38 0L76 65H0Z'],
} as unknown as IconDefinition;

const Brand = ({ children }: { children: ReactNode }) => (
  <span translate="no">{children}</span>
);

type Tool = {
  name: string;
  /** Use quando o nome mistura marcas com palavras que devem ser traduzidas. */
  label?: ReactNode;
  use: string;
  icon: IconDefinition;
};

const stack: Tool[] = [
  {
    name: 'Next.js e React',
    label: (
      <>
        <Brand>Next.js</Brand> e <Brand>React</Brand>
      </>
    ),
    use: 'Base do site',
    icon: faReact,
  },
  { name: 'TypeScript', use: 'Linguagem do projeto', icon: faTypescript },
  { name: 'Tailwind CSS', use: 'Estilos', icon: faTailwindCss },
  { name: 'Upstash Redis', use: 'Cache, likes e reações', icon: faDatabase },
  { name: 'Vercel', use: 'Hospedagem e deploy', icon: vercelLogo },
  { name: 'Cloudflare', use: 'DNS do domínio', icon: faCloudflare },
  {
    name: 'SonarCloud',
    use: 'Análise de qualidade do código',
    icon: faMagnifyingGlassChart,
  },
  {
    name: 'OpenSpec',
    use: 'Especificação das mudanças',
    icon: faFileLines,
  },
];

const icon = (definition: IconDefinition) => (
  <FontAwesomeIcon icon={definition} aria-hidden="true" className="size-4" />
);

const Section = ({
  id,
  title,
  icon: sectionIcon,
  children,
}: {
  id: string;
  title: string;
  icon: IconDefinition;
  children: ReactNode;
}) => (
  <section aria-labelledby={id} className="w-full">
    <SectionHeader icon={icon(sectionIcon)} id={id} title={title} />
    {children}
  </section>
);

const Prose = ({ children }: { children: ReactNode }) => (
  <div className="flex max-w-3xl flex-col gap-4 leading-relaxed text-site-body-muted">
    {children}
  </div>
);

const Code = ({ children }: { children: ReactNode }) => (
  <code className="rounded bg-site-card px-1.5 py-0.5 font-mono text-[0.9em] text-site-foreground">
    {children}
  </code>
);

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

const StackGrid = () => (
  <ul className="m-0 grid w-full list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-4">
    {stack.map((tool) => (
      <li
        key={tool.name}
        className="flex items-center gap-3 rounded-md border border-site-border-muted bg-site-card p-3"
      >
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-md border border-site-border-muted bg-site-background text-site-foreground"
        >
          <FontAwesomeIcon icon={tool.icon} className="size-4" />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="m-0 font-medium leading-snug text-site-foreground">
            {tool.label ?? <Brand>{tool.name}</Brand>}
          </p>
          <p className="m-0 text-sm leading-snug text-site-body-muted">
            {tool.use}
          </p>
        </div>
      </li>
    ))}
  </ul>
);

type Item = {
  /** Nome de marca por padrão (não traduzir); `translate` para palavras comuns. */
  name: string;
  desc: ReactNode;
  translate?: boolean;
};

/** Lista "nome — para que serve", no estilo de ficha técnica. */
const List = ({ items }: { items: Item[] }) => (
  <ul className="m-0 flex max-w-3xl list-none flex-col gap-2 p-0 leading-relaxed text-site-body-muted">
    {items.map((item) => (
      <li key={item.name} className="flex gap-3">
        <span
          aria-hidden="true"
          className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-site-primary"
        />
        <span>
          <span
            className="font-medium text-site-foreground"
            translate={item.translate ? undefined : 'no'}
          >
            {item.name}
          </span>{' '}
          — {item.desc}
        </span>
      </li>
    ))}
  </ul>
);

const integrations: Item[] = [
  {
    name: 'Spotify',
    desc: (
      <>
        o que estou ouvindo, na página <A href="/now">Agora</A> e no menu (o
        Last.fm fica de reserva)
      </>
    ),
  },
  { name: 'Steam', desc: 'os jogos da página Agora' },
  {
    name: 'Riot Games',
    desc: 'se estou numa partida de LoL, isso vira o status do rodapé',
  },
  { name: 'GitHub', desc: 'commits e atividade de dev' },
  {
    name: 'Upstash Redis',
    desc: 'cache dessas APIs, likes e reações, com limite de cliques por IP',
  },
];

const articles: Item[] = [
  { name: 'MDX', desc: 'os artigos, compilados no servidor' },
  {
    name: 'Shiki',
    desc: 'destaque dos blocos de código, no tema Rosé Pine Moon',
  },
  { name: 'KaTeX', desc: 'matemática, quando aparece' },
  { name: 'IBM Plex Sans', desc: 'o texto' },
  { name: 'Geist Mono', desc: 'código e rótulos' },
  { name: 'Font Awesome', desc: 'os ícones' },
  {
    name: 'next/og',
    desc: 'as imagens de prévia que aparecem quando um link é compartilhado',
  },
];

const credits: Item[] = [
  {
    name: 'Código',
    translate: true,
    desc: <A href={`${REPO_URL}/blob/main/LICENSE`}>MIT</A>,
  },
  {
    name: 'Textos e imagens',
    translate: true,
    desc: <A href={`${REPO_URL}/blob/main/LICENSE-content`}>CC BY-NC-SA 4.0</A>,
  },
  { name: 'Fontes', translate: true, desc: 'SIL Open Font License' },
  {
    name: 'Ícones',
    translate: true,
    desc: 'Font Awesome Free (CC BY 4.0) e Simple Icons (CC0)',
  },
  {
    name: 'Inspiração',
    translate: true,
    desc: (
      <>
        o <A href="https://doce.sh">doce.sh</A>, que me fez querer ter um site
        (e um colofão), e o <A href="https://jarema.me/colophon/">jarema.me</A>
      </>
    ),
  },
];

export default function ColophonPage() {
  return (
    <PageWrapper>
      <main id="main">
        <div className="content">
          <div className="flex max-w-5xl flex-col items-start gap-12">
            <div className="-mb-4">
              <PageTitle
                title={COLOPHON_TITLE}
                subtitle={COLOPHON_DESCRIPTION}
              />
              <Prose>
                <p className="m-0">
                  Nos livros, o colofão é a nota no fim que conta a fonte, o
                  papel e a gráfica. Aqui, é onde o site explica a si mesmo. O
                  código é aberto e está no <A href={REPO_URL}>GitHub</A>.
                </p>
              </Prose>
            </div>

            <Section id="stack-title" title="A pilha" icon={faLayerGroup}>
              <StackGrid />
            </Section>

            <Section
              id="live-title"
              title="Integrações"
              icon={faTowerBroadcast}
            >
              <List items={integrations} />
              <p className="mt-4 mb-0 max-w-3xl leading-relaxed text-site-body-muted">
                Tudo é opcional: se uma API cai, aquele pedaço some e o resto do
                site continua de pé.
              </p>
            </Section>

            <Section id="type-title" title="Artigos e visual" icon={faFont}>
              <List items={articles} />
              <p className="mt-4 mb-0 max-w-3xl leading-relaxed text-site-body-muted">
                O tema padrão é escuro. No painel de preferências tem tema
                claro, quatro paletas e ajuste do tamanho do texto.
              </p>
            </Section>

            <Section id="privacy-title" title="Privacidade" icon={faUserShield}>
              <Prose>
                <p className="m-0">
                  Sem analytics, anúncios ou cookies. Suas preferências e seus
                  likes ficam no <Code>localStorage</Code> do seu navegador.
                  Quando você curte ou reage, seu IP passa pelo limite de
                  cliques do Upstash, e no banco fica só o contador.
                </p>
              </Prose>
            </Section>

            <Section
              id="workflow-title"
              title="Como desenvolvo"
              icon={faCodeBranch}
            >
              <Prose>
                <p className="m-0">
                  Uso o Claude Code como par de programação, e toda mudança
                  passa por um pull request antes de entrar (esta página
                  também). As maiores começam como proposta no{' '}
                  <A href="https://github.com/Fission-AI/OpenSpec">OpenSpec</A>,
                  e o Husky e o SonarCloud cuidam da qualidade do código.
                </p>
              </Prose>
            </Section>

            <Section
              id="credits-title"
              title="Licenças e créditos"
              icon={faScaleBalanced}
            >
              <List items={credits} />
              <p className="mt-4 mb-0 max-w-3xl leading-relaxed text-site-body-muted">
                Achou algo quebrado?{' '}
                <A href={`${REPO_URL}/issues`}>Abra uma issue</A>.
              </p>
            </Section>
          </div>
        </div>
      </main>
    </PageWrapper>
  );
}
