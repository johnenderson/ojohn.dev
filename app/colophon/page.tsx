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
  faCode,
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
import { SECTION_FLAGS } from '@/lib/section-flags';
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
  <div className="flex max-w-3xl flex-col gap-5 leading-relaxed text-site-body-muted">
    {children}
  </div>
);

const Strong = ({ children }: { children: ReactNode }) => (
  <strong className="font-semibold text-site-foreground">{children}</strong>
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

export default function ColophonPage() {
  return (
    <PageWrapper>
      <main id="main">
        <div className="content">
          <div className="flex max-w-5xl flex-col items-start gap-14">
            <div className="-mb-6">
              <PageTitle
                title={COLOPHON_TITLE}
                subtitle={COLOPHON_DESCRIPTION}
              />
              <Prose>
                <p className="m-0">
                  Nos livros, o colofão é aquela nota no fim que conta a fonte,
                  o papel e a gráfica. Na web, virou a página em que o site
                  explica a si mesmo. Esta é a minha. O código é aberto e está
                  no <A href={REPO_URL}>GitHub</A>, se quiser ver de perto.
                </p>
              </Prose>
            </div>

            <Section id="stack-title" title="A pilha" icon={faLayerGroup}>
              <StackGrid />
            </Section>

            <Section id="build-title" title="Como é feito" icon={faCode}>
              <Prose>
                <p className="m-0">
                  O site é feito em <Strong>Next.js 16</Strong>, com App Router
                  e <Strong>React 19</Strong>, escrito em TypeScript e
                  estilizado com Tailwind CSS 4. A maior parte das páginas é
                  montada no servidor; para o navegador vão os pedaços
                  interativos, como o tema, as preferências de leitura, os likes
                  e as reações.
                </p>
                <p className="m-0">
                  Os artigos são arquivos MDX em{' '}
                  <Code>content/&lt;tema&gt;/&lt;idioma&gt;/</Code>. Antes de
                  cada build, um script percorre essa pasta e gera um registro
                  com todos eles. O MDX é compilado no servidor com
                  next-mdx-remote: remark-gfm para tabelas e afins, rehype-slug
                  para os links das seções, Shiki (tema Rosé Pine Moon) para os
                  blocos de código e KaTeX quando aparece matemática.
                </p>
                <p className="m-0">
                  As imagens de prévia que aparecem quando alguém compartilha um
                  link são geradas pelo próprio site, uma para cada página e uma
                  para cada artigo. Também tem <A href="/rss.xml">feed RSS</A>,
                  para quem ainda usa leitor de feeds (eu apoio).
                </p>
                <p className="m-0">
                  Tudo isso fica hospedado na <Strong>Vercel</Strong>, que faz o
                  deploy a cada merge, e o DNS do domínio fica na{' '}
                  <Strong>Cloudflare</Strong>.
                </p>
              </Prose>
            </Section>

            <Section
              id="live-title"
              title="As partes vivas"
              icon={faTowerBroadcast}
            >
              <Prose>
                <p className="m-0">
                  O status no rodapé pergunta, nesta ordem: estou numa partida
                  de League of Legends? Estou ouvindo música no Spotify? Fiz
                  commit no GitHub nas últimas quatro horas? A primeira resposta
                  positiva vira o status. Se nenhuma for, ele some.
                </p>
                <p className="m-0">
                  A página <A href="/now">Agora</A> junta o que ando ouvindo, os
                  jogos da Steam e a atividade no GitHub. As respostas dessas
                  APIs ficam um tempo em cache no <Strong>Upstash Redis</Strong>
                  , para o site não bater nelas a cada visita.
                </p>
                <p className="m-0">
                  Os likes e as reações por seção dos artigos também moram no
                  Redis, como contadores. Para segurar abuso, cada IP tem um
                  limite de cliques por minuto, e IPs que aparecem em listas
                  públicas de abuso são barrados.
                </p>
                <p className="m-0">
                  Toda integração é opcional: se falta uma credencial ou uma API
                  cai, aquele pedaço some e o resto do site continua de pé.
                </p>
              </Prose>
            </Section>

            <Section id="type-title" title="Tipografia e cor" icon={faFont}>
              <Prose>
                <p className="m-0">
                  O texto é <Strong>IBM Plex Sans</Strong>; o código e os
                  rótulos em caixa alta são <Strong>Geist Mono</Strong>. As duas
                  são servidas pelo próprio site, então o seu navegador não faz
                  nenhum pedido ao Google para carregá-las.
                </p>
                <p className="m-0">
                  O tema padrão é escuro, na paleta Lima & Índigo. No painel de
                  preferências dá para trocar para o tema claro ou seguir o
                  sistema, escolher uma das quatro paletas, ajustar o tamanho do
                  texto dos artigos e deixar mais rápido o “elevador” que volta
                  ao topo.
                </p>
                <p className="m-0">
                  Os ícones são do Font Awesome. As capas e os ícones dos
                  artigos são SVG desenhados nas cores do site e exportados para
                  WebP.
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
                  Mudanças maiores começam como proposta no{' '}
                  <A href="https://github.com/Fission-AI/OpenSpec">OpenSpec</A>:
                  um documento com o problema, a solução e as tarefas, que vira
                  especificação do site quando a mudança é concluída.
                </p>
                <p className="m-0">
                  Uso o <Strong>Claude Code</Strong> como par de programação.
                  Boa parte das mudanças nasce numa conversa e passa por revisão
                  num pull request antes de entrar. Esta página, inclusive.
                </p>
                <p className="m-0">
                  Antes de cada commit, o Husky roda Prettier, ESLint e a
                  checagem de tipos. No GitHub, o SonarCloud analisa a qualidade
                  do código a cada mudança.
                </p>
              </Prose>
            </Section>

            <Section
              id="privacy-title"
              title="O que acontece quando você visita"
              icon={faUserShield}
            >
              <Prose>
                <p className="m-0">
                  Não tem analytics, anúncios nem cookies. Suas preferências
                  (tema, paleta, tamanho do texto) e a lembrança de que você já
                  curtiu um artigo ficam no <Code>localStorage</Code> do seu
                  navegador e não saem de lá.
                </p>
                <p className="m-0">
                  Quando você curte ou reage, seu IP é usado para o limite de
                  cliques e para a checagem nas listas de abuso, e o Upstash
                  registra esses pedidos no painel de rate limit dele. O que
                  fica guardado de vez é só o contador. Como qualquer
                  hospedagem, a Vercel também registra os acessos nos logs dela.
                </p>
              </Prose>
            </Section>

            <Section
              id="credits-title"
              title="Licenças e créditos"
              icon={faScaleBalanced}
            >
              <Prose>
                <p className="m-0">
                  O código está sob a{' '}
                  <A href={`${REPO_URL}/blob/main/LICENSE`}>licença MIT</A>:
                  pode copiar, adaptar e usar no seu site. Os textos, as imagens
                  e o resto do conteúdo estão sob a{' '}
                  <A href={`${REPO_URL}/blob/main/LICENSE-content`}>
                    CC BY-NC-SA 4.0
                  </A>
                  : pode compartilhar e adaptar citando a fonte, sem uso
                  comercial e mantendo a mesma licença.
                </p>
                <p className="m-0">
                  IBM Plex Sans e Geist Mono são distribuídas sob a SIL Open
                  Font License. Os ícones do Font Awesome Free estão sob CC BY
                  4.0, e o logo do Bruno, na página{' '}
                  {SECTION_FLAGS.uses ? <A href="/uses">Uso</A> : 'Uso'}, vem do
                  Simple Icons (CC0).
                </p>
                <p className="m-0">
                  A vontade de ter este site veio do{' '}
                  <A href="https://doce.sh">doce.sh</A>, do Doce Fernandes
                  (conto essa história em <A href="/me">Sobre mim</A>). A ideia
                  desta página veio do{' '}
                  <A href="https://jarema.me/colophon/">colofão do jarema.me</A>
                  .
                </p>
                <p className="m-0">
                  Achou algo quebrado ou estranho?{' '}
                  <A href={`${REPO_URL}/issues`}>Abra uma issue</A>.
                </p>
              </Prose>
            </Section>
          </div>
        </div>
      </main>
    </PageWrapper>
  );
}
