# Ideias de inovação para o site

Brainstorm de funcionalidades que aproveitam a infra já existente (Upstash Redis,
integrações Spotify/Steam/Riot/GitHub, MDX server-side, OG images) ou expandem a
identidade do site. Organizado por prioridade.

Revisado em dez/2026, depois da troca do Last.fm pelo Spotify e da criação do
colofão. Uma ideia daqui não é aprovação para implementar: cada uma passa pelo
fluxo do EGM descrito no [CLAUDE.md](../CLAUDE.md).

## Restrições que valem para todas

- **Histórico de música:** o único endpoint de histórico da Web API é o
  `recently-played`, que devolve no máximo 50 faixas por chamada e aceita só um
  cursor (`after` ou `before`, nunca os dois). A documentação não diz até quando
  ele volta no tempo, mas na prática ele não passa das últimas ~50 reproduções.
  Ele também não inclui episódios de podcast. O `top/{type}` mede afinidade em
  janelas fixas (~4 semanas, ~6 meses, ~1 ano), sem contagem de plays. Qualquer
  ideia que precise de histórico tem que guardá-lo por conta própria. Para
  preencher o passado, o "histórico estendido de streaming" da exportação de
  dados da conta (pedido manual, não é API) traz o histórico completo em JSON.
- **Privacidade:** o colofão promete "sem analytics, anúncios ou cookies".
  Ideias que guardam dados de quem visita precisam caber nessa promessa ou
  mudá-la explicitamente, e atualizar o colofão no mesmo PR.
- **Volume de conteúdo:** são 3 artigos, todos em pt-BR. Ideias que dependem de
  muito conteúdo (busca, RAG, grafo) rendem pouco por enquanto.

## Prioridade

### 1. Diário de escuta ⭐

Um job agendado grava no Redis as faixas recentes do Spotify e o status ao vivo
(`/api/status`) de tempos em tempos. Sozinho não aparece no site; vale pelo que
destrava:

- **Trilha sonora do artigo:** campo `writingPeriod` no frontmatter; no build,
  as faixas mais tocadas no período viram um _"escrito ao som de..."_ no rodapé.
  Conecta as duas identidades do site (dev + músico enferrujado).
- **Histórico do status:** timeline tipo heatmap na `/now`, "minha semana real",
  com as sequências de LoL às 23h. Agregar por hora basta.
- **"No repeat do mês" de verdade:** o mês inteiro, não só as últimas 50 faixas.
- **Conteúdo:** continuação natural do artigo "RIP Last.fm" (reconstruir o
  scrobble por conta própria).

Cuidados:

- **Frequência:** o cron da Vercel no plano Hobby roda uma vez por dia, e 50
  faixas não cobrem um dia de escuta pesada. Alternativas: workflow agendado do
  GitHub Actions ou schedule do QStash (Upstash) chamando uma rota protegida a
  cada 15–30 min. Gravar de carona quando alguém abre a `/now` complementa, mas
  sozinho deixa buracos.
- **Deduplicação:** usar o `played_at` da faixa como score num sorted set, por
  mês (`listening:log:<yyyy-mm>`), para que execuções sobrepostas não dupliquem.
- **Cota do Upstash:** gravar só o que mudou desde a última execução.
- **Colofão:** é um dado novo guardado (do dono do site, não de visitantes), mas
  muda a seção de integrações.

### 2. Paleta de comandos (⌘K) com modo terminal

Uma paleta que navega pelas seções, abre artigos, troca tema/paleta e mostra o
status ao vivo. Como easter egg, `~` abre um modo terminal fake onde `ls blog/`,
`cat uses`, `whoami` e `cd now` funcionam e navegam o site.

- Útil no dia a dia e memorável; o público de blog de backend é exatamente quem
  curte.
- Com poucos artigos substitui uma busca completa, e cresce junto com o blog.
- Respeitar `prefers-reduced-motion`, foco preso no diálogo e atalhos que não
  conflitem com os do navegador.

### 3. Artigos em inglês

A estrutura `content/<topic>/<locale>/` e os loaders já suportam vários
idiomas, mas não há nenhum artigo em `en/`. Falta:

- Seletor de idioma no artigo quando existe tradução.
- `hreflang` e `alternates` no metadata, e sitemap com as duas versões.
- RSS por idioma (ou um feed só, com o idioma em cada item).
- Um fluxo de tradução documentado (quem revisa, como manter as duas versões
  em dia).

É o que mais amplia o alcance com o conteúdo que já existe.

### 4. Diagramas interativos nos artigos de infra

Componente MDX de diagrama AWS/K8s onde hover explica cada peça, ou um
"simulador" (ex.: NodePool do Karpenter provisionando nós conforme você adiciona
pods).

- Os artigos são de infra (Karpenter, Datadog): é onde diagrama interativo mais
  agrega, e é o que faz um artigo técnico ser compartilhado.
- O pipeline de componentes MDX customizados já está montado (Venn, Admonition
  etc. como referência).

## Para depois

### Grafo de conhecimento entre artigos

Wiki-links `[[assim]]` no MDX, resolvidos no build pelo registry de conteúdo, com
um grafo navegável em `/blog`.

- Já houve um `links-graph` na base (removido como código morto em jul/2026). A
  versão boa começa pelos dados (links entre artigos), não pelo componente
  visual.
- Com 3 artigos não há grafo para mostrar; os wiki-links podem vir antes e o
  grafo quando houver uns 10 artigos.

### "Pergunte ao meu blog"

Busca semântica + Q&A sobre os artigos com a Claude API: embeddings dos MDX
gerados no build, endpoint com rate limit (infra pronta) e resposta em streaming
citando o artigo-fonte.

- Rende um artigo por si só ("como construí um RAG do meu blog").
- Com 3 artigos a resposta seria pobre e o custo não se paga; revisitar com uns
  10–15 artigos.
- Atenção a custo: cache agressivo de respostas no Redis + rate limit por IP. As
  perguntas são dados de visitantes: colofão.

### Stats públicos do site

Página `/stats` estilo "open startup": views por artigo, likes e reações totais,
status das integrações.

- Esbarra na promessa de "sem analytics" do colofão. Só faz sentido com
  contadores agregados que não guardam IP nem identificador (nem hash por dia),
  e decidindo explicitamente se a promessa muda.
- A parte que não envolve visitantes (likes, reações, status das integrações)
  pode sair antes, sem essa discussão.

### Guestbook com GitHub OAuth

Assinaturas de visitantes autenticados via GitHub (avatar + username), tudo no
Redis.

- Autenticação controla spam de graça.
- Traz login e dados pessoais de visitantes para um site que hoje não tem
  nenhum dos dois; colofão e política de remoção precisam vir junto.

## Já feito

- **Reações por seção** (`src/base/article/SectionReactions`, `src/lib/reactions.ts`):
  👍 🔥 🤯 por heading, sobre a mesma infra de likes (Redis + rate limit +
  whitelist de ids).

## Descartado

- **Trilha sonora via Last.fm:** a ideia original buscava as faixas com
  `user.getrecenttracks` (`from`/`to`), mas o Last.fm foi trocado pelo Spotify.
  Volta como parte do diário de escuta (#1).
