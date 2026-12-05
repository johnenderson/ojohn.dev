import { notFound } from 'next/navigation';
import type { CSSProperties, ReactNode } from 'react';

import { PageWrapper } from '../components/PageWrapper';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faClaude,
  faCloudflare,
  faGitAlt,
  faGolang,
  faJava,
  faObsidian,
  faOpenai,
  faReact,
  faSpotify,
  faTailwindCss,
  faTypescript,
  faUbuntu,
} from '@fortawesome/free-brands-svg-icons';
import {
  faBriefcase,
  faCode,
  faDesktop,
  faFileLines,
  faKeyboard,
  faLaptopCode,
  faMagnifyingGlassChart,
  faScrewdriverWrench,
  faShieldHalved,
  faTerminal,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { Metadata } from 'next';

import { Card } from '@/base/components/Card';
import { PageTitle } from '@/base/components/PageTitle';
import { SectionHeader } from '@/base/components/SectionHeader';
import { DeviceArt, type Device } from '@/features/uses/components/DeviceArt';
import { SECTION_FLAGS } from '@/lib/section-flags';
import { SITE_NAME, SITE_URL } from '@/lib/site';

const USES_TITLE = 'Uso';
const USES_DESCRIPTION =
  'As máquinas, os periféricos e as ferramentas que uso para trabalhar e jogar.';
const USES_URL = `${SITE_URL}/uses`;
const USES_OG_IMAGE = `${SITE_URL}/og/site/uses`;

export const metadata: Metadata = {
  title: USES_TITLE,
  description: USES_DESCRIPTION,
  alternates: {
    canonical: USES_URL,
  },
  openGraph: {
    title: USES_TITLE,
    description: USES_DESCRIPTION,
    images: [{ url: USES_OG_IMAGE, width: 1200, height: 630 }],
    siteName: SITE_NAME,
    type: 'website',
    url: USES_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: USES_TITLE,
    description: USES_DESCRIPTION,
    images: [USES_OG_IMAGE],
  },
};

type Spec = {
  label: string;
  product: string;
  detail?: string;
};

type Gear = Spec & {
  device: Device;
  /** Ocupa duas colunas no desktop. */
  wide?: boolean;
};

const highlights: Spec[] = [
  {
    label: 'Processador',
    product: 'Ryzen 7 5700X',
    detail: 'AMD · 8 núcleos · 16 threads',
  },
  {
    label: 'Placa de vídeo',
    product: 'GeForce RTX 3050',
    detail: 'INNO3D Twin X2 OC · 8 GB GDDR6',
  },
  {
    label: 'Memória',
    product: '16 GB DDR4',
    detail: '2 × 8 GB',
  },
];

const parts: Spec[] = [
  {
    label: 'Placa-mãe',
    product: 'MSI MPG B550 Gaming Plus',
    detail: 'AM4 · ATX',
  },
  {
    label: 'Armazenamento',
    product: 'Asgard AN4 1 TB',
    detail: 'NVMe M.2 2280 · PCIe 4.0',
  },
  {
    label: 'Refrigeração',
    product: 'Cooler Master MasterLiquid ML240L V2',
    detail: 'Water cooler de 240 mm',
  },
  {
    label: 'Fonte',
    product: 'Cooler Master G600',
    detail: '600 W · 80 Plus Gold',
  },
  {
    label: 'Gabinete',
    product: 'Montech Sky Two',
    detail: 'Mid tower · vidro temperado · ARGB',
  },
  {
    label: 'Sistema',
    product: 'Windows 11 Pro',
  },
];

const gear: Gear[] = [
  {
    device: 'monitor',
    label: 'Monitor principal',
    product: 'AOC Viper 27"',
    detail: '27G2WG3 · IPS · Full HD · 165 Hz · 1 ms · FreeSync',
    wide: true,
  },
  {
    device: 'monitor',
    label: 'Segundo monitor',
    product: 'AOC 24"',
    detail: '24B1W1G5 · Full HD · até 75 Hz',
    wide: true,
  },
  {
    device: 'mouse',
    label: 'Mouse',
    product: 'Logitech G403 HERO',
    detail: 'Sensor HERO 25K · 6 botões · LIGHTSYNC',
  },
  {
    device: 'keyboard',
    label: 'Teclado',
    product: 'Logitech G PRO TKL',
    detail: 'GX Blue Clicky · layout US · LIGHTSYNC',
  },
  {
    device: 'headset',
    label: 'Headset',
    product: 'Logitech G733',
    detail: 'Sem fio · 7.1 Dolby Surround · Blue VO!CE',
  },
  {
    device: 'earbuds',
    label: 'Fone de ouvido',
    product: 'AirPods',
  },
];

const workPc: Spec[] = [
  {
    label: 'Notebook',
    product: 'Lenovo ThinkPad E14 Gen 6',
  },
  {
    label: 'Sistema',
    product: 'Red Hat Enterprise Linux 9',
  },
];

// O Font Awesome não traz a Vercel; o logo é um triângulo, nas proporções 76×65.
const vercelLogo = {
  prefix: 'fab',
  iconName: 'vercel',
  icon: [76, 65, [], '', 'M38 0L76 65H0Z'],
} as unknown as IconDefinition;

// Logo oficial do Bruno, via Simple Icons (CC0), num quadro de 24×24.
const brunoLogo = {
  prefix: 'fab',
  iconName: 'bruno',
  icon: [
    24,
    24,
    [],
    '',
    'M9.394 9.583s-.742.511-1.13.275c-.387-.236-.51-.742-.274-1.129.236-.388.742-.511 1.129-.275.388.236.275 1.129.275 1.129m1.48 3.245-.308.82.582.24c.04-.224.254-.372.477-.332.224.041.372.254.332.478-.093.515-.638.813-1.122.613l-.95-.391a.41.41 0 0 1-.228-.524l.448-1.193c.12-.32.426-.533.769-.533h2.525l.239.036c.076.023.148.057.214.101a.817.817 0 0 1 .303.363l.476 1.12c.083.197.002.425-.187.524l-.896.471c-.505.266-1.121-.053-1.196-.62a.411.411 0 0 1 .353-.461.411.411 0 0 1 .461.353l.56-.294-.327-.771zM9.353 17.98c-.959-.514-2.183-1.54-1.961-3.22.029-.225.236-.383.461-.354.225.03.383.236.353.461-.167 1.272.822 2.009 1.546 2.395.348.185.771.151 1.081-.092l.903-.708v-1.045c0-.226.184-.41.411-.41s.411.184.411.41v1.045l.903.708c.19.15.423.22.655.209a.45.45 0 0 1 .074-.019.42.42 0 0 1 .093-.003c.089-.02.176-.051.259-.095.724-.386 1.713-1.123 1.546-2.395a.411.411 0 0 1 .353-.461c.225-.029.432.129.461.354.223 1.688-1.013 2.716-1.974 3.227-.072.038-.145.071-.22.099.148 1.424-.14 2.562-.449 3.24-.169.37-.355.617-.49.732-.194.167-.517.305-.933.366-.531.078-1.227.039-1.945-.182-.576-.177-.973-.686-1.208-1.343-.362-1.009-.352-2.368-.33-2.919m4.54.213a1.81 1.81 0 0 1-.939-.376l-.807-.633-.807.633c-.341.268-.758.397-1.173.384-.012.453-.001 1.219.15 1.922.072.333.174.652.329.908.122.2.275.361.486.425.586.18 1.152.218 1.585.155.227-.033.412-.086.518-.176.115-.099.259-.363.395-.744.213-.597.367-1.46.263-2.498m-8.683-.955-.191.402c-.384.81-1.475.955-2.053.27-.81-.961-1.948-2.505-2.548-4.068-.427-1.115-.576-2.241-.213-3.198C2.894 3.559 6.247 2.969 6.98 2.928c1.34-.865 5.583-2.807 10.424.342.795-.051 4.042.203 6.424 7.252.325.961.162 2.081-.263 3.186-.599 1.557-1.709 3.088-2.5 4.046-.574.695-1.675.553-2.061-.262l-.133-.28c-.219.369-.524.832-.901 1.281-.57.679-1.306 1.32-2.154 1.598a.412.412 0 0 1-.519-.263.4114.4114 0 0 1 .263-.518c.705-.231 1.306-.78 1.781-1.345.556-.662.938-1.355 1.097-1.666l-.245-.518c-.126-.264-.154-.56-.078-.842.246-.924.981-4.015.071-6.043a.4105.4105 0 1 1 .749-.336c.993 2.212.243 5.583-.026 6.591a.405.405 0 0 0 .026.278l.811 1.712c.129.27.494.32.685.089.748-.904 1.801-2.346 2.367-3.817.351-.912.52-1.834.252-2.628-2.447-7.241-5.667-6.687-5.667-6.687a.416.416 0 0 1-.309-.061C12.48.972 8.456 2.917 7.339 3.676a.41.41 0 0 1-.252.07S3.739 3.649.973 10.935c-.297.783-.137 1.701.213 2.612.565 1.475 1.644 2.927 2.408 3.833.192.228.555.177.683-.092l.816-1.723a.4.4 0 0 0 .027-.278c-.269-1.008-1.02-4.38-.027-6.592a.4113.4113 0 0 1 .543-.206c.207.093.3.336.207.543-.911 2.028-.176 5.119.071 6.043.075.282.047.578-.078.842l-.203.427c.117.226 1.249 2.351 2.958 2.911.216.071.334.303.263.519a.4115.4115 0 0 1-.519.262c-1.484-.487-2.606-1.983-3.125-2.798m10.247-7.655s-.114-.893.274-1.129a.821.821 0 0 1 1.129.275c.236.387.113.893-.274 1.129-.388.236-1.129-.275-1.129-.275',
  ],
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

const toolGroups: { title: string; tools: Tool[] }[] = [
  {
    title: 'Desenvolvimento',
    tools: [
      { name: 'Java', use: 'Linguagem principal', icon: faJava },
      { name: 'Go', use: 'Linguagem principal', icon: faGolang },
      { name: 'Visual Studio Code', use: 'Editor de código', icon: faCode },
      { name: 'IntelliJ IDEA', use: 'Java e Kotlin', icon: faLaptopCode },
      { name: 'Warp', use: 'Terminal', icon: faTerminal },
      { name: 'Bruno', use: 'Cliente de API', icon: brunoLogo },
      {
        name: 'Claude Code',
        use: 'Assistente de IA para programar',
        icon: faClaude,
      },
      {
        name: 'Codex',
        use: 'Assistente de IA para programar',
        icon: faOpenai,
      },
      {
        name: 'Ubuntu no WSL 2',
        label: (
          <>
            <Brand>Ubuntu</Brand> no <Brand>WSL 2</Brand>
          </>
        ),
        use: 'Linux dentro do Windows',
        icon: faUbuntu,
      },
      {
        name: 'Git e GitHub',
        label: (
          <>
            <Brand>Git</Brand> e <Brand>GitHub</Brand>
          </>
        ),
        use: 'Versionamento e pull requests',
        icon: faGitAlt,
      },
    ],
  },
  {
    title: 'Este site',
    tools: [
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
    ],
  },
  {
    title: 'Dia a dia',
    tools: [
      { name: 'Obsidian', use: 'Anotações', icon: faObsidian },
      { name: 'Bitwarden', use: 'Senhas', icon: faShieldHalved },
      { name: 'Spotify', use: 'Música', icon: faSpotify },
    ],
  },
];

const UsesSection = ({
  id,
  title,
  subtitle,
  icon,
  children,
  delay = 0,
}: {
  id: string;
  title: string;
  subtitle: string;
  icon: IconDefinition;
  children: ReactNode;
  delay?: number;
}) => (
  <section
    aria-labelledby={id}
    className="site-fade-in w-full"
    style={
      {
        '--fade-in-delay': `${delay}ms`,
        '--fade-in-duration': '500ms',
      } as CSSProperties
    }
  >
    <SectionHeader
      icon={
        <FontAwesomeIcon icon={icon} aria-hidden="true" className="size-4" />
      }
      id={id}
      title={title}
      subtitle={subtitle}
    />
    {children}
  </section>
);

const SpecLabel = ({ children }: { children: ReactNode }) => (
  <dt className="font-mono text-xs uppercase tracking-wider text-site-body-muted">
    {children}
  </dt>
);

// O gap de 1px sobre o fundo da borda desenha as divisórias entre as células.
const CELL_GRID = 'm-0 grid grid-cols-1 gap-px bg-site-border-subtle';
const CELL = 'bg-site-background p-5';

const SpecSheet = () => (
  <div className="flex flex-col gap-px overflow-hidden rounded-md border border-site-border-muted bg-site-border-subtle">
    <dl className={`${CELL_GRID} md:grid-cols-3`}>
      {highlights.map((spec) => (
        <div key={spec.label} className={`${CELL} flex flex-col gap-2`}>
          <SpecLabel>{spec.label}</SpecLabel>
          <dd className="m-0 flex flex-col gap-1">
            <span
              className="text-2xl font-bold leading-tight text-site-primary"
              translate="no"
            >
              {spec.product}
            </span>
            <span className="text-sm text-site-body-muted">{spec.detail}</span>
          </dd>
        </div>
      ))}
    </dl>
    <dl className={`${CELL_GRID} sm:grid-cols-2`}>
      {parts.map((spec) => (
        <div key={spec.label} className={`${CELL} flex flex-col gap-1.5`}>
          <SpecLabel>{spec.label}</SpecLabel>
          <dd className="m-0 flex flex-col gap-0.5">
            <span
              className="font-medium leading-snug text-site-foreground"
              translate="no"
            >
              {spec.product}
            </span>
            {spec.detail ? (
              <span className="text-sm text-site-body-muted">
                {spec.detail}
              </span>
            ) : null}
          </dd>
        </div>
      ))}
    </dl>
  </div>
);

const GearGrid = () => (
  <ul className="m-0 grid w-full list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
    {gear.map((item) => (
      <Card
        as="li"
        key={item.label}
        className={`flex flex-col ${item.wide ? 'lg:col-span-2' : ''}`}
      >
        <div className="flex h-40 items-center justify-center border-b border-site-border-subtle bg-[radial-gradient(var(--site-border-muted)_1px,transparent_1px)] bg-[length:14px_14px] text-site-foreground">
          <DeviceArt device={item.device} className="h-28 w-44" />
        </div>
        <div className="flex flex-col gap-1 p-4">
          <p className="m-0 font-mono text-xs uppercase tracking-wider text-site-body-muted">
            {item.label}
          </p>
          <p
            className="m-0 font-semibold leading-snug text-site-foreground"
            translate="no"
          >
            {item.product}
          </p>
          {item.detail ? (
            <p className="m-0 text-sm leading-snug text-site-body-muted">
              {item.detail}
            </p>
          ) : null}
        </div>
      </Card>
    ))}
  </ul>
);

const WorkSetup = () => (
  <dl
    className={`${CELL_GRID} overflow-hidden rounded-md border border-site-border-muted sm:grid-cols-2`}
  >
    {workPc.map((spec) => (
      <div key={spec.label} className={`${CELL} flex flex-col gap-1.5`}>
        <SpecLabel>{spec.label}</SpecLabel>
        <dd className="m-0 font-medium text-site-foreground" translate="no">
          {spec.product}
        </dd>
      </div>
    ))}
  </dl>
);

const Toolbox = () => (
  <div
    className={`${CELL_GRID} overflow-hidden rounded-md border border-site-border-muted md:grid-cols-3`}
  >
    {toolGroups.map((group) => (
      <div key={group.title} className={`${CELL} flex flex-col gap-4`}>
        <h3 className="m-0 font-mono text-xs font-normal uppercase tracking-wider text-site-primary">
          {group.title}
        </h3>
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {group.tools.map((tool) => (
            <li key={tool.name} className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-md border border-site-border-muted bg-site-card text-site-foreground"
              >
                <FontAwesomeIcon icon={tool.icon} className="size-4" />
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="m-0 font-medium leading-snug text-site-foreground">
                  {tool.label ?? <span translate="no">{tool.name}</span>}
                </p>
                <p className="m-0 text-sm leading-snug text-site-body-muted">
                  {tool.use}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    ))}
  </div>
);

export default function UsesPage() {
  if (!SECTION_FLAGS.uses) notFound();

  return (
    <PageWrapper>
      <main id="main">
        <div className="content">
          <div className="flex max-w-5xl flex-col items-start gap-14">
            <div className="-mb-14">
              <PageTitle title="Uso" subtitle={USES_DESCRIPTION} />
            </div>

            <UsesSection
              id="desktop-title"
              title="Desktop gamer"
              subtitle="Onde os jogos rodam."
              icon={faDesktop}
            >
              <SpecSheet />
            </UsesSection>

            <UsesSection
              id="desk-title"
              title="Mesa e áudio"
              subtitle="O que fica ao alcance das mãos e dos ouvidos."
              icon={faKeyboard}
              delay={80}
            >
              <GearGrid />
            </UsesSection>

            <UsesSection
              id="work-title"
              title="Trabalho"
              subtitle="A máquina do expediente."
              icon={faBriefcase}
              delay={160}
            >
              <WorkSetup />
            </UsesSection>

            <UsesSection
              id="tools-title"
              title="Ferramentas"
              subtitle="Os programas e serviços que me acompanham."
              icon={faScrewdriverWrench}
              delay={240}
            >
              <Toolbox />
            </UsesSection>
          </div>
        </div>
      </main>
    </PageWrapper>
  );
}
