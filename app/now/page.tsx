import Link from 'next/link';
import type { ReactNode } from 'react';

import { PageWrapper } from '../components/PageWrapper';
import {
  faBullseye,
  faCode,
  faGamepad,
  faPodcast,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { Metadata } from 'next';

import { PageTitle } from '@/base/components/PageTitle';
import {
  SECTION_ACTION_CLASS,
  SectionHeader,
} from '@/base/components/SectionHeader';
import {
  ActivityFeed,
  ArtistCard,
  CodingRhythm,
  CoverGrid,
  EpisodeProgressList,
  EpisodeQueueList,
  GameCard,
  LanguageStack,
  ListeningSummaryCell,
  LolLiveGame,
  NowListeningCard,
  NowSummary,
  NowSummaryCell,
  type NowSummaryItem,
  RadarCard,
  RecentTracksList,
  SpotifyAttribution,
  StarredRepos,
  SubsectionTitle,
} from '@/features/now/components';
import {
  getGithubDev,
  getGithubStarred,
  getGithubUsername,
} from '@/lib/github';
import { getLolLiveGame } from '@/lib/lol';
import {
  getMusicProfileUrl,
  getMusicProvider,
  getMusicProviderLabel,
  getRecentStats,
  getTopArtists,
} from '@/lib/music';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import {
  getSpotifyListeningLibrary,
  getSpotifyNowListening,
  hasListeningContent,
} from '@/lib/spotify';
import { getSteamGames } from '@/lib/steam';

const NOW_TITLE = 'Fazendo agora';
const NOW_DESCRIPTION =
  'Um recorte do que anda ocupando minha cabeça, dentro e fora dos commits.';
/**
 * Última revisão manual da página (Radar e textos). Os blocos automáticos
 * têm data própria; esta diz se o que foi escrito à mão ainda vale.
 * Atualize ao mexer no RADAR ou nos textos.
 */
const NOW_REVISED_AT = '2026-12-10';
const NOW_ABOUT_URL = 'https://nownownow.com/about';
const RADAR_DESCRIPTION =
  'Cursos e assuntos que estão ocupando meus estudos no momento.';
const CODE_TITLE = 'Com a mão no código';
const CODE_DESCRIPTION =
  'Meus padrões de commit, a stack que mais uso e o que andei publicando no GitHub.';
const LISTENING_DESCRIPTION =
  'Sou um músico enferrujado, que continua amando música. Aqui ficam alguns rastros do que grudou no ouvido.';
const HEADPHONES_DESCRIPTION =
  'Nem tudo nos fones é música: podcasts que acompanho, episódios pela metade e os audiolivros da estante.';
const PLAYING_DESCRIPTION =
  'Às vezes eu sumo em algum jogo por uns dias. Aqui ficam os que andei jogando mais.';
const MATHEUS_FIDELIS_BLOG_URL = 'https://fidelissauro.dev/';
// O curso de EKS não tem página pública (o link da LINUXtips pede login):
// o card dele aponta para o blog do autor.
const SYSTEM_DESIGN_COURSE_URL =
  'https://linuxtips.io/descomplicando-o-system-design/';
const STEAM_PROFILE_URL =
  'https://steamcommunity.com/profiles/76561198796212584/';
const NOW_URL = `${SITE_URL}/now`;
const NOW_OG_IMAGE = `${SITE_URL}/og/site/now`;

export const revalidate = 3600;

export const metadata: Metadata = {
  title: NOW_TITLE,
  description: NOW_DESCRIPTION,
  alternates: {
    canonical: NOW_URL,
  },
  openGraph: {
    title: NOW_TITLE,
    description: NOW_DESCRIPTION,
    images: [{ url: NOW_OG_IMAGE, width: 1200, height: 630 }],
    siteName: SITE_NAME,
    type: 'website',
    url: NOW_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: NOW_TITLE,
    description: NOW_DESCRIPTION,
    images: [NOW_OG_IMAGE],
  },
};

const HeadphonesIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="size-4"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
  >
    <path d="M3 14a9 9 0 0 1 18 0" />
    <path d="M3 14v4a2 2 0 0 0 2 2h2v-8H5a2 2 0 0 0-2 2Z" />
    <path d="M21 14v4a2 2 0 0 1-2 2h-2v-8h2a2 2 0 0 1 2 2Z" />
  </svg>
);

type RadarItem = {
  label: string;
  title: string;
  /** Nome curto do assunto, para o resumo do topo ("EKS"). */
  topic: string;
  author: string;
  href: string;
  body: ReactNode;
};

/** Fonte única do que estou estudando: alimenta o resumo e os cards. */
const RADAR: RadarItem[] = [
  {
    label: 'Curso',
    title: 'Descomplicando o EKS',
    topic: 'EKS',
    author: 'Matheus Fidelis',
    href: MATHEUS_FIDELIS_BLOG_URL,
    body: (
      <>
        Fazendo o curso do <strong>Matheus Fidelis</strong> para deixar
        Kubernetes na AWS menos misterioso. Sem o Descomplicando o EKS, o EKS
        até hoje estaria complicado.
      </>
    ),
  },
  {
    label: 'Curso',
    title: 'System Design',
    topic: 'System Design',
    author: 'Matheus Fidelis',
    href: SYSTEM_DESIGN_COURSE_URL,
    body: (
      <>
        Também estou fazendo o curso de <strong>System Design</strong> do{' '}
        <strong>Matheus Fidelis</strong> para organizar melhor decisões,
        trade-offs e arquitetura antes do código começar a gritar. Esse curso
        tem me ajudado muito a evoluir, mesmo que eu ainda esteja engatinhando
        nos estudos.
      </>
    ),
  },
];

const joinPtBr = (items: string[]) =>
  new Intl.ListFormat('pt-BR', { type: 'conjunction' }).format(items);

const getRadarSummary = (): NowSummaryItem | null => {
  if (RADAR.length === 0) return null;

  const authors = joinPtBr([...new Set(RADAR.map((item) => item.author))]);
  const kind = RADAR.length > 1 ? 'Cursos' : 'Curso';

  return {
    label: 'Estudando',
    value: joinPtBr(RADAR.map((item) => item.topic)),
    detail: `${kind} de ${authors}`,
    href: '#radar',
  };
};

/** "10 de dezembro de 2026", lido direto da data (sem fuso puxando o dia). */
const formatRevisedAt = (isoDate: string) =>
  new Date(`${isoDate}T12:00:00Z`).toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

const STARRED_MAX_AGE_MS = 60 * 24 * 60 * 60 * 1000;

export default async function NowPage() {
  const [
    musicStats,
    artists,
    dev,
    steam,
    starred,
    lolLiveGame,
    nowListening,
    listeningLibrary,
  ] = await Promise.all([
    getRecentStats().catch(() => ({
      nowPlaying: null,
      lastPlayed: null,
      tracks: [],
    })),
    getTopArtists().catch(() => []),
    getGithubDev().catch(() => null),
    getSteamGames().catch(() => ({
      games: [],
      source: 'recent' as const,
      updatedAt: null,
    })),
    getGithubStarred().catch(() => []),
    getLolLiveGame().catch(() => null),
    getSpotifyNowListening().catch(() => null),
    getSpotifyListeningLibrary().catch(() => ({
      inProgress: [],
      queue: [],
      shows: [],
      audiobooks: [],
    })),
  ]);

  // Momento em que a página foi gerada — teto real de "atualizado há X" para
  // as seções sem cache próprio (GitHub, música): elas buscam ao vivo a
  // cada regeneração da página (revalidate acima), então "agora" aqui É a
  // última sincronização.
  const renderedAtDate = new Date();
  const renderedAt = renderedAtDate.toISOString();

  // Numa página de "agora", estrela de meses atrás não é mais notícia. Sem
  // nenhuma recente, o bloco some (`StarredRepos` não renderiza lista vazia).
  const recentStarred = starred.filter(
    (repo) =>
      renderedAtDate.getTime() - Date.parse(repo.starredAt) <=
      STARRED_MAX_AGE_MS,
  );

  const hasDevData = Boolean(
    dev && (dev.rhythm || dev.languages.length > 0 || dev.activity.length > 0),
  );

  const isSpotify = getMusicProvider() === 'spotify';
  const musicProfileUrl = getMusicProfileUrl();
  const starsUrl = `https://github.com/${getGithubUsername()}?tab=stars`;

  const hasListeningSidebar =
    listeningLibrary.queue.length > 0 ||
    listeningLibrary.shows.length > 0 ||
    listeningLibrary.audiobooks.length > 0;
  const hasListeningSection =
    hasListeningContent(listeningLibrary) || Boolean(nowListening);
  const topGame = steam.games[0];

  // A célula de música vem depois do Radar; ela é ao vivo no cliente
  // (`ListeningSummaryCell`), as demais são do render (ISR).
  const radarSummary = getRadarSummary();
  const latestEpisode = listeningLibrary.inProgress[0];
  const episodeSummary: NowSummaryItem | null =
    hasListeningSection && latestEpisode
      ? {
          label: 'Em andamento',
          value: latestEpisode.name,
          detail: latestEpisode.showName,
          href: '#nos-fones',
        }
      : null;
  const gameSummary: NowSummaryItem | null = lolLiveGame
    ? {
        label: 'Em partida',
        value: 'League of Legends',
        detail: lolLiveGame.championId,
        href: '#jogos',
      }
    : topGame
    ? {
        label: 'Jogando',
        value: topGame.name,
        detail:
          steam.source === 'recent'
            ? 'Entre os recentes na Steam'
            : 'Entre os mais jogados na Steam',
        href: '#jogos',
      }
    : null;

  return (
    <PageWrapper>
      <main id="main">
        <div className="content">
          <PageTitle
            title={NOW_TITLE}
            subtitle={NOW_DESCRIPTION}
            meta={
              <>
                <span>
                  Atualizado em{' '}
                  <time dateTime={NOW_REVISED_AT}>
                    {formatRevisedAt(NOW_REVISED_AT)}
                  </time>
                </span>
                <span aria-hidden="true">·</span>
                <a
                  href={NOW_ABOUT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-site-primary underline-offset-4 hover:text-site-primary-hover hover:underline"
                >
                  O que é uma página now?
                </a>
              </>
            }
          />

          <div className="mb-14">
            <NowSummary>
              {radarSummary ? <NowSummaryCell item={radarSummary} /> : null}
              <ListeningSummaryCell
                initialStats={musicStats}
                initialListening={nowListening}
                hasListeningSection={hasListeningSection}
              />
              {episodeSummary ? <NowSummaryCell item={episodeSummary} /> : null}
              {gameSummary ? <NowSummaryCell item={gameSummary} /> : null}
            </NowSummary>
          </div>

          <section
            id="radar"
            aria-labelledby="radar-title"
            className="scroll-mt-24 border-b border-site-border-subtle pb-16"
          >
            <SectionHeader
              icon={
                <FontAwesomeIcon
                  icon={faBullseye}
                  aria-hidden="true"
                  className="size-4"
                />
              }
              id="radar-title"
              title="Radar atual"
              subtitle={RADAR_DESCRIPTION}
            />

            <div className="grid gap-4 md:grid-cols-2">
              {RADAR.map((item) => (
                <RadarCard
                  key={item.title}
                  label={item.label}
                  title={item.title}
                  href={item.href}
                >
                  {item.body}
                </RadarCard>
              ))}
            </div>
          </section>

          {hasDevData ? (
            <section
              id="codigo"
              aria-labelledby="code-title"
              className="scroll-mt-24 border-b border-site-border-subtle py-16"
            >
              <SectionHeader
                icon={
                  <FontAwesomeIcon
                    icon={faCode}
                    aria-hidden="true"
                    className="size-4"
                  />
                }
                id="code-title"
                title={CODE_TITLE}
                subtitle={CODE_DESCRIPTION}
                updatedAt={renderedAt}
              />

              <div className="flex flex-col gap-4">
                {/* Ritmo de um lado; linguagens e atividade empilhadas do outro. */}
                <div
                  className={`grid gap-4 ${
                    dev?.rhythm ? 'lg:grid-cols-2' : ''
                  }`}
                >
                  {dev?.rhythm ? <CodingRhythm rhythm={dev.rhythm} /> : null}
                  <div className="flex min-w-0 flex-col gap-4">
                    <LanguageStack languages={dev?.languages ?? []} />
                    <ActivityFeed items={dev?.activity ?? []} />
                  </div>
                </div>
                <StarredRepos repos={recentStarred} allHref={starsUrl} />
              </div>
            </section>
          ) : null}

          {!hasDevData && recentStarred.length > 0 && (
            <section
              id="codigo"
              aria-labelledby="starred-title"
              className="scroll-mt-24 border-b border-site-border-subtle py-16"
            >
              <SectionHeader
                icon={
                  <FontAwesomeIcon
                    icon={faCode}
                    aria-hidden="true"
                    className="size-4"
                  />
                }
                id="starred-title"
                title={CODE_TITLE}
                updatedAt={renderedAt}
              />
              <StarredRepos repos={recentStarred} allHref={starsUrl} />
            </section>
          )}

          <section
            id="musica"
            aria-labelledby="listening-title"
            className="scroll-mt-24 border-b border-site-border-subtle py-16"
          >
            <SectionHeader
              icon={<HeadphonesIcon />}
              id="listening-title"
              title="No repeat do mês"
              subtitle={LISTENING_DESCRIPTION}
              updatedAt={renderedAt}
            />

            <div className="grid gap-12 lg:grid-cols-[1fr_32rem]">
              <section aria-labelledby="recent-tracks-title">
                <SubsectionTitle id="recent-tracks-title">
                  Mais recentes
                </SubsectionTitle>
                <RecentTracksList initialStats={musicStats} />
              </section>

              <section aria-labelledby="top-artists-title">
                <SubsectionTitle id="top-artists-title">
                  Companhia do mês
                </SubsectionTitle>
                {artists.length > 0 ? (
                  <>
                    <div className="grid grid-cols-3 gap-3">
                      {artists.slice(0, 9).map((artist, index) => (
                        <ArtistCard
                          key={artist.name}
                          artist={artist}
                          index={index}
                        />
                      ))}
                    </div>
                    <SpotifyAttribution className="mt-3">
                      {isSpotify ? 'Dados via Spotify' : 'Imagens via Spotify'}
                    </SpotifyAttribution>
                  </>
                ) : (
                  <p className="m-0 text-site-body-muted">
                    Sem artistas do mês para mostrar.
                  </p>
                )}
              </section>
            </div>

            {musicProfileUrl ? (
              <div className="mt-6 flex justify-end">
                <Link
                  href={musicProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={SECTION_ACTION_CLASS}
                >
                  Ver no {getMusicProviderLabel()} →
                </Link>
              </div>
            ) : null}
          </section>

          {hasListeningSection ? (
            <section
              id="nos-fones"
              aria-labelledby="headphones-title"
              className="scroll-mt-24 border-b border-site-border-subtle py-16"
            >
              <SectionHeader
                icon={
                  <FontAwesomeIcon
                    icon={faPodcast}
                    aria-hidden="true"
                    className="size-4"
                  />
                }
                id="headphones-title"
                title="Nos fones"
                subtitle={HEADPHONES_DESCRIPTION}
                updatedAt={renderedAt}
              />

              <div
                className={`grid gap-12 ${
                  hasListeningSidebar ? 'lg:grid-cols-[1fr_32rem]' : ''
                }`}
              >
                <div className="flex min-w-0 flex-col gap-10">
                  <section aria-labelledby="now-listening-title">
                    <SubsectionTitle id="now-listening-title">
                      Ouvindo agora
                    </SubsectionTitle>
                    <div className="max-w-md">
                      <NowListeningCard initial={nowListening} />
                    </div>
                  </section>

                  {listeningLibrary.inProgress.length > 0 && (
                    <section aria-labelledby="in-progress-title">
                      <SubsectionTitle id="in-progress-title">
                        Em andamento
                      </SubsectionTitle>
                      <EpisodeProgressList
                        episodes={listeningLibrary.inProgress}
                      />
                    </section>
                  )}
                </div>

                {hasListeningSidebar && (
                  <div className="flex min-w-0 flex-col gap-10">
                    {listeningLibrary.audiobooks.length > 0 && (
                      <section aria-labelledby="audiobooks-title">
                        <SubsectionTitle id="audiobooks-title">
                          Na estante
                        </SubsectionTitle>
                        <CoverGrid items={listeningLibrary.audiobooks} />
                      </section>
                    )}

                    {listeningLibrary.shows.length > 0 && (
                      <section aria-labelledby="shows-title">
                        <SubsectionTitle id="shows-title">
                          Programas que acompanho
                        </SubsectionTitle>
                        <CoverGrid items={listeningLibrary.shows} />
                      </section>
                    )}

                    {listeningLibrary.queue.length > 0 && (
                      <section aria-labelledby="queue-title">
                        <SubsectionTitle id="queue-title">
                          Na fila
                        </SubsectionTitle>
                        <EpisodeQueueList episodes={listeningLibrary.queue} />
                      </section>
                    )}

                    <SpotifyAttribution>Dados via Spotify</SpotifyAttribution>
                  </div>
                )}
              </div>
            </section>
          ) : null}

          <section
            id="jogos"
            aria-labelledby="playing-title"
            className="scroll-mt-24 pt-16"
          >
            <SectionHeader
              icon={
                <FontAwesomeIcon
                  icon={faGamepad}
                  aria-hidden="true"
                  className="size-4"
                />
              }
              id="playing-title"
              title="Provável recaída"
              subtitle={PLAYING_DESCRIPTION}
              updatedAt={steam.updatedAt}
            />

            {lolLiveGame && (
              <div className="mb-8">
                <h3 className="m-0 mb-3 text-lg font-bold text-site-foreground">
                  League of Legends
                </h3>
                <LolLiveGame game={lolLiveGame} />
              </div>
            )}

            {steam.games.length > 0 ? (
              // Mobile: 3 colunas → mostra 9 (3 linhas cheias); sm+: 5 colunas → 10
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:gap-6 max-sm:[&>*:nth-child(n+10)]:hidden">
                {steam.games.map((game) => (
                  <GameCard key={game.appid} game={game} />
                ))}
              </div>
            ) : (
              <p className="m-0 text-site-body-muted">
                Nenhum jogo para mostrar.
              </p>
            )}

            <div className="mt-6 flex justify-end">
              <Link
                href={STEAM_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={SECTION_ACTION_CLASS}
              >
                {steam.games.length > 0 ? 'Ver na Steam' : 'A Steam fica aqui'}{' '}
                →
              </Link>
            </div>
          </section>
        </div>
      </main>
    </PageWrapper>
  );
}
