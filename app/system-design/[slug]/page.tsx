import { notFound } from 'next/navigation';

import type { Metadata } from 'next';

import { CodeCopyButtons } from '@/base/article/CodeCopyButtons';
import { HeadingAnchors } from '@/base/article/HeadingAnchors';
import { TableOfContents } from '@/base/article/TableOfContents/TableOfContents';
import { MDXServer } from '@/base/components/MDX/MDXServer';
import { PageTitle } from '@/base/components/PageTitle';
import { DiagramLegend } from '@/features/system-design/components/DiagramLegend';
import { Drawing } from '@/features/system-design/components/Drawing';
import { Table } from '@/features/system-design/components/Table';
import { Terms } from '@/features/system-design/components/Terms';
import { YouTubeEmbed } from '@/features/system-design/components/YouTubeEmbed';
import { Faq } from '@/features/system-design/components/faq/Faq';
import { Glossary } from '@/features/system-design/components/glossary/Glossary';
import { ApiPagingSim } from '@/features/system-design/components/sims/ApiPagingSim';
import {
  NinesChart,
  ChainSim,
} from '@/features/system-design/components/sims/AvailabilitySim';
import { BloomSim } from '@/features/system-design/components/sims/BloomSim';
import { CacheStrategies } from '@/features/system-design/components/sims/CacheStrategies';
import { CapSim } from '@/features/system-design/components/sims/CapSim';
import { CommSim } from '@/features/system-design/components/sims/CommSim';
import {
  DataModelSim,
  RowColumnFigure,
} from '@/features/system-design/components/sims/DataModelSim';
import { DeploySim } from '@/features/system-design/components/sims/DeploySim';
import { HyperLogLogSim } from '@/features/system-design/components/sims/HyperLogLogSim';
import { LedgerSim } from '@/features/system-design/components/sims/LedgerSim';
import { LoadBalancerSim } from '@/features/system-design/components/sims/LoadBalancerSim';
import {
  UtilizationSim,
  LittleSim,
} from '@/features/system-design/components/sims/LoadSim';
import { LruSim } from '@/features/system-design/components/sims/LruSim';
import {
  Timeline,
  EstimatorSim,
  LatencySim,
} from '@/features/system-design/components/sims/MethodSim';
import { NPlusOneSim } from '@/features/system-design/components/sims/NPlusOneSim';
import {
  PercentileSim,
  TailSim,
} from '@/features/system-design/components/sims/PercentileSim';
import { PlumbingSim } from '@/features/system-design/components/sims/PlumbingSim';
import { QueryIndexSim } from '@/features/system-design/components/sims/QueryIndexSim';
import { QueueSim } from '@/features/system-design/components/sims/QueueSim';
import { RbacSim } from '@/features/system-design/components/sims/RbacSim';
import { RequestSim } from '@/features/system-design/components/sims/RequestSim';
import { RingSim } from '@/features/system-design/components/sims/RingSim';
import { ScaleSim } from '@/features/system-design/components/sims/ScaleSim';
import { SsoSim } from '@/features/system-design/components/sims/SsoSim';
import { StranglerSim } from '@/features/system-design/components/sims/StranglerSim';
import { ThreadPoolSim } from '@/features/system-design/components/sims/ThreadPoolSim';
import { TokenBucketSim } from '@/features/system-design/components/sims/TokenBucketSim';
import { TraceSim } from '@/features/system-design/components/sims/TraceSim';
import { TransferSim } from '@/features/system-design/components/sims/TransferSim';
import { WindowSim } from '@/features/system-design/components/sims/WindowSim';
import { VideoPlayer } from '@/features/system-design/components/video/VideoPlayer';
import { DoneButton } from '@/features/system-design/done';
import { TOPICS, getTopic } from '@/features/system-design/topics';

const TITLES = Object.fromEntries(
  TOPICS.map(({ slug, title }) => [slug, title]),
);

const FICHA_COMPONENTS = {
  DiagramLegend,
  Glossary: () => <Glossary titles={TITLES} />,
  Faq,
  NinesChart,
  ChainSim,
  CommSim,
  DataModelSim,
  RowColumnFigure,
  UtilizationSim,
  LittleSim,
  Timeline,
  EstimatorSim,
  LatencySim,
  PercentileSim,
  TailSim,
  RequestSim,
  ScaleSim,
  TransferSim,
  CacheStrategies,
  CapSim,
  ApiPagingSim,
  TraceSim,
  LedgerSim,
  PlumbingSim,
  StranglerSim,
  WindowSim,
  DeploySim,
  RbacSim,
  SsoSim,
  BloomSim,
  HyperLogLogSim,
  QueryIndexSim,
  NPlusOneSim,
  LoadBalancerSim,
  LruSim,
  QueueSim,
  RingSim,
  ThreadPoolSim,
  TokenBucketSim,
  Drawing,
  table: Table,
  Terms,
  VideoPlayer,
  YouTubeEmbed,
};

type Props = {
  params: Promise<{ slug: string }>;
};

// Slugs fora de generateStaticParams respondem 404 de verdade.
export const dynamicParams = false;

export function generateStaticParams() {
  return TOPICS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const topic = getTopic((await params).slug);

  return {
    title: topic?.title,
    description: topic?.summary,
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }: Readonly<Props>) {
  const topic = getTopic((await params).slug);
  if (!topic) notFound();

  const toc = { label: 'Nesta ficha', breakpoint: 'xl' } as const;
  // O TableOfContents só aparece com dois subtítulos ou mais. Sem ele, os
  // blocos da ficha usam o espaço que sobra (estilos em globals.css).
  const hasToc = (topic.content.match(/^#{2,3} /gm)?.length ?? 0) >= 2;

  return (
    // key: o TOC só lê os títulos ao montar
    <div key={topic.slug} className="xl:flex xl:items-start xl:gap-10">
      <article
        className={`post min-w-0 max-w-[44rem] flex-1 ${
          hasToc ? '' : 'sd-wide xl:max-w-none'
        }`}
      >
        <PageTitle
          title={topic.title}
          subtitle={topic.summary}
          meta={`${topic.origin} · ${topic.level}`}
          action={<DoneButton slug={topic.slug} />}
        />
        <TableOfContents variant="mobile" {...toc} />
        <div className="article-body">
          <MDXServer
            source={topic.content}
            extraComponents={FICHA_COMPONENTS}
          />
        </div>
        <footer className="mt-12 border-t border-site-border-subtle pt-4 text-sm text-site-body-muted">
          Baseado no{' '}
          <a
            href={`https://armantik.com/lab/system-design-casebook.html#${topic.source}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            System Design Casebook
          </a>
          , de Arman Ajabkhani (armantik.com), sob{' '}
          <a
            href="https://creativecommons.org/licenses/by/4.0/deed.pt-br"
            target="_blank"
            rel="license noopener noreferrer"
          >
            CC BY 4.0
          </a>
          , com mudanças: tradução; simulações e animações reescritas; links; e
          cores dos desenhos (verde: o que funciona; vermelho: falha; laranja:
          atenção; azul: destaque). Versão traduzida em 1º de janeiro de 2027.
        </footer>
        <CodeCopyButtons />
        <HeadingAnchors />
      </article>
      <TableOfContents {...toc} />
    </div>
  );
}
