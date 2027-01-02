# Seção de estudo de system design

- **Autor:** John Enderson
- **Status:** Aprovado
- **Data:** 2027-01-01
- **Mudança de escopo (2027-01-01, aprovada pelo autor):** simulações,
  animações e o vídeo passam a fazer parte da seção, escritos como código
  próprio.
- **Segunda mudança de escopo (2027-01-01, aprovada pelo autor):** entram as
  partes I (Fundamentos), II (Método), III (Escala) e a VI.2 (tabela de
  trade-offs), na mesma branch. Ficam de fora os estudos de caso e o que só
  existe no script da fonte: o glossário (I.1), as perguntas frequentes (VI.1)
  e o quiz (VI.3). Onde um simulador novo exibe prosa que na fonte está no
  script, o texto é próprio.
- Terceira mudança de escopo (2027-01-01): entram as perguntas frequentes (VI.1). O autor do site autorizou copiar o que está no script, segundo o John.
- Quarta mudança de escopo (2027-01-02): entram o glossário (I.1), as aberturas de parte e os textos do script, no lugar dos textos próprios. Quiz e estudos de caso continuam fora.
- Quinta mudança (2027-01-02, aprovada pelo autor): o leitor marca fichas como concluídas. Guardado só no `localStorage`; sem marcação automática por visita.

## Visão geral

Uma seção em `/system-design` com os 16 Building Blocks do
[System Design Casebook](https://armantik.com/lab/system-design-casebook.html),
de Arman Ajabkhani, traduzidos na íntegra para o português. A seção começa
fora da navbar e dos buscadores. O John lê as fichas aos poucos, ajusta o que
encontrar e decide quando colocar a seção na navbar.

## O problema

O John trabalha com Java e quer uma referência de system design em português
para consultar, no próprio site. A única referência gratuita em português que
conhece é a [série de Matheus Fidelis](https://fidelissauro.dev/system-design-sumario/),
que tem outro layout e outra proposta. A meta aqui é um material de consulta em
fichas, mais organizado e com a identidade do John. Uma ficha é a página de um
Building Block.

A fonte permite tradução e adaptação de textos e desenhos sob CC BY 4.0, com
crédito, link para a página usada e aviso de mudanças. O design, os estilos e
os scripts do site dela, incluindo o código dos simuladores, não são cobertos.

O risco desta seção é o leitor estudar por um texto errado. A tradução é feita
pelo Claude e entra no site antes da leitura humana.

## Objetivos

- Os 16 Building Blocks em português, uma página por bloco.
- Tradução integral do que está no HTML estático da fonte: cada parágrafo, item
  de lista, definição, tabela, legenda e desenho tem um correspondente, na mesma
  ordem.
- Os simuladores e as 5 animações da fonte, com o mesmo comportamento e os
  mesmos números, em componentes próprios, e o vídeo incorporado.
- Um texto próprio curto sobre cache-aside, write-through e write-back, que na
  fonte é gerado por script.
- O que depende de algo que não existe aqui (links para outros guias da fonte)
  é adaptado, e a página avisa que houve mudanças.
- Navegação lateral com as 16 fichas e um TOC com as seções da ficha aberta.
- Identidade visual e código próprios.
- Crédito e licença coerentes nas fichas, no índice, no colofão e nos arquivos
  de licença do repositório.

## Não-objetivos

- As outras 5 partes do Casebook.
- Versão em inglês.
- Conteúdo que não está na fonte: "Em Java", "Valores iniciais", "Checklist",
  "Fontes" e "Na prática". A exceção é o texto das estratégias de cache,
  próprio e identificado como tal.
- Copiar o visual, os estilos ou os scripts da fonte, nem adaptar o código
  dela.
- Busca e folha de consulta rápida.
- Controle de revisão: status por ficha, data ou hash de revisão e bloqueio de
  publicação no código.
- Aviso nas páginas de que a tradução foi feita com IA.

## Jornadas do usuário

**Consultar uma ficha**

- **Dado** que o John abre `/system-design`
- **Quando** escolhe um bloco na lateral
- **Então** lê a ficha em português e usa o TOC para ir à seção que procura

**Ajustar uma ficha**

- **Dado** que o John, lendo uma ficha, encontra um erro
- **Quando** edita o texto ou o rótulo no repositório
- **Então** depois do deploy a ficha mostra a correção, sem outro passo

**Publicar a seção**

- **Dado** que o John decide que a seção está pronta
- **Quando** faz a mudança de publicação
- **Então** ela aparece na navbar e no sitemap, deixa de ter `noindex` e ganha
  imagem de prévia

## Plano técnico

A base é o protótipo da branch `feat/system-design` (commit `1d685b0`): as
rotas `/system-design` e `/system-design/<slug>`, uma barra lateral, 16 fichas
condensadas com acréscimos próprios, os desenhos num JSON e um simulador de
circuit breaker. As rotas, a lateral e o simulador ficam; o texto das 16 fichas é refeito a partir da fonte e os
desenhos mudam de formato.

```text
.dev/egm/fontes-casebook/casebook.html   cópia da fonte, fora do git
        |
        | tradução e conversão feitas uma vez, na implementação
        v
src/features/system-design/
  content/<slug>.mdx      16 fichas em português
  drawings/<id>.svg       35 desenhos, rótulos em português
  topics.ts               ordem, slug, título, resumo, âncora na fonte
        |
        | next build (todas as páginas geradas no build)
        v
/system-design            índice
/system-design/<slug>     lateral | ficha | TOC
```

### Conteúdo

- Cada ficha segue o bloco correspondente (IV.1 a IV.16), na ordem da fonte. A
  fonte usa dois formatos, mantidos como são:
  - `lb`, `cache`, `hashing`, `cap`, `queues` e `ratelimit`: texto, colunas com
    subtítulos e listas, e tabelas;
  - os outros 10: texto, lista de definições (`dl.terms`), subtítulos e tabelas.
- Os dois formatos têm a parte "No quadro" (_Whiteboard_): uma introdução e
  cartões com título, "Diga" (_Say_), desenho, passos numerados e "A pegadinha"
  (_The catch_).
- O parágrafo de abertura (`p.sub`) abre a ficha. O nível (_Basic_,
  _Intermediate_ etc.) é traduzido e aparece no cabeçalho. O botão "Mark done"
  não entra.
- As três estratégias de cache ganham texto próprio. O script da fonte é lido
  para saber o que ele explica, mas as frases são escritas do zero, sem traduzir
  nem parafrasear de perto as dele. Os três itens do protótipo não são
  reaproveitados sem essa conferência.
- A ordem das 16 fichas é a da fonte. Os grupos criados no protótipo saem.
- Os textos dos simuladores que estão no HTML (título, introdução, botões,
  leituras) são traduzidos; as notas que o script gera são escritas do zero.
- Links para outros guias da fonte viram URLs absolutas para o original,
  marcados com "em inglês".
- O vídeo de terceiros (em `services`) é incorporado: só carrega depois do
  clique, por `youtube-nocookie.com`.
- Glossário, aplicado às 16: "ficha" significa só a página (no rate limiting,
  _token_ fica "token"); _browse_ é "navegar", não "buscar"; _freshness_ é
  "atualidade do dado". Termos usados em inglês no trabalho (_circuit breaker_,
  _load balancing_, _cache_, _timeout_, _retry_) ficam em inglês.
- A completude é conferida uma vez, na implementação: para cada bloco, contar
  títulos, parágrafos, itens de lista, linhas de tabela e desenhos na fonte e na
  ficha, e explicar cada diferença. Os itens de definição entram na contagem.
  Também são comparados os números e as unidades, no texto e nos SVGs. O script
  é descartável.

### Desenhos

- Um arquivo `.svg` completo por desenho, com o nome do id da fonte (`wb:lb-rr`
  vira `lb-rr.svg`, sem o prefixo `wb:`), um elemento por linha, com os
  `tspan` na mesma linha do `text`.
- Os arquivos são convertidos direto do `casebook.html`, então nascem com os ids
  da fonte. Os rótulos e o `aria-label` são traduzidos junto com a ficha.
- O arquivo traz `viewBox`, `role="img"` e `aria-label`. `Drawing.tsx` fornece a
  figura, a legenda (o título do cartão) e a classe `sd-drawing`, que controla
  largura e cores.
- A descrição acessível longa da fonte é traduzida e fica no `aria-label` do
  próprio arquivo. A legenda visível continua na ficha.
- `Drawing.tsx` lê o arquivo no servidor e insere o SVG na página. Um id sem
  arquivo faz o build falhar; hoje o desenho sai vazio sem erro.
- A conversão mantém só `svg`, `path`, `circle`, `text` e `tspan`, sem atributos
  de evento nem links, porque o conteúdo é inserido como HTML.
- `drawings.json` é apagado. O script de conversão não é guardado: correções são
  feitas nos `.svg`.

### Páginas, largura e TOC

- A lateral lista o índice e as 16 fichas. A lista aninhada de seções e o leitor
  de títulos por expressão regular do layout saem.
- O TOC é o `TableOfContents` dos artigos, com duas opções novas: o rótulo
  ("Nesta ficha") e o ponto de corte. O padrão continua igual para o blog. Ele
  recebe `key` com o slug, porque só lê os títulos ao montar.
- A partir de 1280px a seção passa a ter até 80rem, com margem de 1,5rem de cada
  lado, e mostra o TOC ao lado. Abaixo disso, o TOC é um bloco recolhível. A
  regra usa a classe própria `.sd-shell` em `styles/globals.css`, porque `.content` vence
  as classes de largura do Tailwind.
- O rodapé de cada ficha traz o crédito, o link para a âncora da fonte, a
  licença, a data da versão traduzida (1º de janeiro de 2027) e as mudanças:
  tradução; simulações e animações reescritas; links; cores dos desenhos, com o
  que cada uma indica. Na ficha de cache, diz também qual trecho é próprio.
- O crédito tem a forma: "Baseado no System Design Casebook, de Arman Ajabkhani
  (armantik.com), sob CC BY 4.0, com mudanças."
- O campo `status` e o texto "com foco em Java" saem.

### Simuladores e animações

- Um componente por simulador em `components/sims/`, sobre os controles comuns
  de `kit.tsx`. O script da fonte é lido para saber controles, números e
  regras; o código e as notas são próprios.
- As 5 animações (`lb`, `cache`, `cap`, `queues`, `ratelimit`) usam um player
  próprio em `components/video/`, com cenas e legendas próprias, sem narração
  em áudio.
- O simulador de circuit breaker do protótipo sai: a fonte simula um servidor
  com um provedor de pagamento lento, e é esse que fica.

### Escondida

Como no protótipo: sem link na navbar, fora do sitemap e com `noindex`. As URLs
continuam públicas. `SECTION_FLAGS` não é usado, porque mostraria "em breve" no
menu e responderia 404. Publicar é uma mudança posterior: item na navbar,
retirada do `noindex`, sitemap e imagem de prévia.

### Licença

A tradução fica sob CC BY 4.0, como a fonte. A exceção à CC BY-NC-SA 4.0 do site
é registrada no `README.md`, em um `NOTICE.md` na pasta da seção e no colofão.
O texto próprio das estratégias de cache segue a mesma licença da ficha. Os
componentes são código do site, sob MIT, identificados no `NOTICE.md`.
O texto legal de `LICENSE-content` não muda: ele já diz "salvo indicação em
contrário".

## Alternativas consideradas

### Usar o Casebook direto, com um arquivo de notas

- **A favor:** nenhum código.
- **Contra:** o texto continua em inglês.
- **Rejeitada pelo autor:** quer o material em português, no próprio site.

### Usar a série de Matheus Fidelis

- **A favor:** já existe, é gratuita e está em português.
- **Contra:** outro layout e outra proposta.
- **Rejeitada pelo autor:** quer um material mais organizado e com a própria
  identidade.

### Traduzir as 6 partes (46 tópicos) agora

- **A favor:** a referência fica completa.
- **Contra:** quase três vezes mais páginas.
- **Rejeitada pelo autor:** só os 16 Building Blocks inicialmente.

### Tradução condensada

- **A favor:** menos texto para ler, e consulta mais rápida.
- **Contra:** um corte pode remover uma ressalva sem que se perceba.
- **Rejeitada pelo autor:** prefere a tradução integral.

### Manter os acréscimos ("Em Java", "Valores iniciais", "Checklist", "Fontes")

- **A favor:** dá à seção o recorte de Java, que é a área do autor.
- **Contra:** não vêm da fonte, e o código nunca foi compilado.
- **Rejeitada pelo autor:** saem.

### Controlar a revisão no site

Status por ficha, ou data e hash de revisão, com a publicação bloqueada até as
16 estarem revisadas.

- **A favor:** o site mostraria o que já foi conferido.
- **Contra:** código e um passo a mais a cada correção.
- **Rejeitada pelo autor:** vai ler e ajustar o que encontrar.

### Avisar nas páginas que a tradução foi feita com IA

- **A favor:** o visitante saberia quem traduziu.
- **Contra:** uma frase a mais em cada ficha.
- **Rejeitada pelo autor:** prefere sem a frase.

### Desenhos num JSON único, ou SVG em inglês com arquivo de rótulos

- **A favor:** o JSON já existe. O arquivo de rótulos permite extrair os
  desenhos de novo sem perder a tradução.
- **Contra:** no JSON, achar e corrigir um rótulo é difícil. Com rótulos à
  parte, há mais código, e um rótulo longo obriga a editar os dois arquivos.
- **Rejeitadas pelo autor:** um `.svg` por desenho.

### Deixar de fora simuladores e animações

Era a decisão do design aprovado.

- **A favor:** menos código para escrever e conferir.
- **Contra:** a seção fica sem a parte interativa da fonte.
- **Rejeitada pelo autor:** quer as fichas como na origem.

### Adaptar o script da fonte

- **A favor:** comportamento idêntico, com menos trabalho.
- **Contra:** o script não é licenciado, e uma adaptação continua sendo o código
  dele.
- **Rejeitada:** os componentes são escritos do zero.

### Manter a largura de 1024px

Com três colunas apertadas, ou com o TOC no começo da ficha.

- **A favor:** a seção fica alinhada com a navbar e o rodapé.
- **Contra:** três colunas deixam cerca de 470px para o texto; o TOC no começo
  sai da tela ao rolar.
- **Rejeitadas pelo autor:** a seção é alargada.

### Script que compara a fonte com um hash guardado

- **A favor:** aponta os blocos que mudaram.
- **Contra:** depende da marcação do HTML da fonte e não mostra o que mudou.
- **Rejeitada pelo autor:** basta anotar a data.

## Plano de implementação

O trabalho continua na branch `feat/system-design` e entra em um único PR, com a
seção ainda escondida.

### Ordem

1. **Estrutura:** desenhos em arquivos, metadados, páginas, TOC e largura.
2. **Fichas piloto:** uma de cada formato, tolerância a falhas (3 desenhos e o
   simulador) e cache (3 desenhos e o texto próprio). A implementação para aqui
   até o John ler as duas e aprovar formato e glossário.
3. **As outras 14 fichas** e seus 29 desenhos.
4. Licença, colofão, testes e verificação.

`yarn lint`, `yarn typecheck` e `yarn build` passam ao fim de cada passo.

Entre os passos 1 e 3, as fichas ainda não refeitas mostram o texto do
protótipo. Como o `Drawing.tsx` novo exige os arquivos, o passo 1 converte os 35
desenhos do `casebook.html`, ainda em inglês, e troca os ids nas 16 fichas. Cada
passo de conteúdo traduz os rótulos e o `aria-label` das suas fichas.

### Arquivos

Em `src/features/system-design/`:

| Arquivo                                     | Ação      | O que muda e por quê                                                                                                                                                               |
| ------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `content/<slug>.mdx` (16, na tabela abaixo) | Modificar | Refeitos a partir do bloco da fonte: tradução integral, sem "Em Java", "Valores iniciais", "Checklist", "Na prática" e "Fontes". Usam `<Drawing id="<id da fonte>" caption="…" />` |
| `drawings/<id>.svg` (35)                    | Criar     | Um arquivo por desenho, com rótulos e `aria-label` em português                                                                                                                    |
| `components/drawings.json`                  | Apagar    | Substituído pelos `.svg`                                                                                                                                                           |
| `components/Drawing.tsx`                    | Modificar | Componente de servidor que lê `drawings/<id>.svg` e insere o conteúdo; arquivo ausente lança erro e derruba o build. Mantém a legenda e a rolagem horizontal                       |
| `components/CircuitBreakerSim.tsx`          | Apagar    | A fonte não tem esse simulador                                                                                                                                                     |
| `components/sims/`, `components/video/`     | Criar     | Simuladores e player das animações                                                                                                                                                 |
| `components/YouTubeEmbed.tsx`               | Criar     | Vídeo carregado só depois do clique                                                                                                                                                |
| `topics.ts`                                 | Modificar | Campos `slug`, `origin` (número do bloco, como IV.2), `title`, `summary`, `level`, `source` (âncora). Saem `status` e `group`. Ordem da fonte                                      |
| `Sidebar.tsx`                               | Modificar | Lista plana: "Índice" e as 16 fichas. Saem os grupos e as seções aninhadas                                                                                                         |
| `NOTICE.md`                                 | Criar     | Crédito, link, mudanças, trechos próprios e a CC BY 4.0 para `content/`, `drawings/` e os textos de `topics.ts`                                                                    |

Slugs, na ordem da fonte (bloco, âncora, desenhos):

| Bloco | Slug                         | Âncora      | Desenhos                                       |
| ----- | ---------------------------- | ----------- | ---------------------------------------------- |
| IV.1  | `load-balancing`             | `lb`        | `lb-rr`, `lb-least`                            |
| IV.2  | `cache`                      | `cache`     | `cache-aside`, `cache-skew`, `cache-stampede`  |
| IV.3  | `consistent-hashing`         | `hashing`   | `ring-add`, `ring-virtual`                     |
| IV.4  | `consistencia-cap`           | `cap`       | `cap-cp`, `cap-ap`                             |
| IV.5  | `filas-e-streams`            | `queues`    | `queue-spike`, `queue-order`                   |
| IV.6  | `rate-limiting`              | `ratelimit` | `tb-burst`, `tb-where`                         |
| IV.7  | `tolerancia-a-falhas`        | `faults`    | `faults-pool`, `faults-wall`, `faults-breaker` |
| IV.8  | `design-de-api`              | `api`       | `api-paging`, `api-styles`                     |
| IV.9  | `observabilidade`            | `observe`   | `ob-trace`, `ob-id`                            |
| IV.10 | `eventos`                    | `events`    | `events-calls`, `events-log`                   |
| IV.11 | `microsservicos`             | `services`  | `ms-path`, `ms-strangler`                      |
| IV.12 | `batch-e-stream`             | `dataproc`  | `dataproc-mapreduce`, `dataproc-window`        |
| IV.13 | `deploy-seguro`              | `deploy`    | `dp-canary`, `dp-bluegreen`                    |
| IV.14 | `identidade-e-segredos`      | `access`    | `access-rbac`, `access-sso`                    |
| IV.15 | `estruturas-probabilisticas` | `sketches`  | `bloomadd`, `bloomsize`, `sketches-hll`        |
| IV.16 | `performance-de-banco`       | `dbperf`    | `db-index`, `db-n1`                            |

Fora da pasta da seção:

| Arquivo                                                | Ação      | O que muda e por quê                                                                                                                                         |
| ------------------------------------------------------ | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `app/system-design/layout.tsx`                         | Modificar | Sai o leitor de títulos por expressão regular; passa à lateral só slug e título; aplica a classe de largura                                                  |
| `app/system-design/page.tsx`                           | Modificar | Lista única na ordem da fonte, sem `status`; tira "foco em Java" do subtítulo e da descrição; o crédito passa a dizer o que mudou                            |
| `app/system-design/[slug]/page.tsx`                    | Modificar | Põe o `TableOfContents` (recolhível antes do texto, lateral ao lado) com `key` igual ao slug; `meta` sem grupo e status; rodapé com data e lista de mudanças |
| `src/base/article/TableOfContents/TableOfContents.tsx` | Modificar | Duas propriedades opcionais: rótulo (padrão "Nesse artigo") e ponto de corte `lg` ou `xl` (padrão `lg`), com as classes escritas por extenso para o Tailwind |
| `styles/globals.css`                                   | Modificar | Classe que, a partir de 1280px, limita a seção a `min(80rem, 100% - 3rem)`; os estilos `.sd-drawing` continuam                                               |
| `app/colophon/page.tsx`                                | Modificar | O item "System design" diz "traduzidos e adaptados" e que é exceção à licença de textos e imagens                                                            |
| `README.md`                                            | Modificar | Na lista de licenças, a exceção da seção, com link para o `NOTICE.md`                                                                                        |
| `cypress/e2e/system-design.cy.ts`                      | Criar     | Testes descritos abaixo                                                                                                                                      |

Não mudam: `MDXServer.tsx` além do que o protótipo já fez, `Navbar.tsx`,
`app/sitemap.ts`, `LICENSE-content` e `package.json`.

### Verificação

- `yarn lint`, `yarn typecheck`, `yarn prettier:check` e `yarn build`.
- Cypress (`yarn build && yarn e2e:serve`, depois `yarn e2e`):
  - o índice e as 16 fichas abrem com status 200, e um slug inexistente dá 404;
  - as páginas têm `noindex` e não aparecem no sitemap nem na navbar;
  - ao trocar de ficha pela lateral, o TOC mostra os títulos da ficha nova;
  - com `cy.viewport` em 1280px o TOC fica ao lado; em 1024px, é o bloco
    recolhível;
  - cada ficha mostra a quantidade de desenhos da tabela acima;
  - o servidor com provedor lento e o Bloom filter mostram os números dos
    desenhos;
  - a animação toca, e o YouTube só é chamado depois do clique.
- Contagem de completude por bloco, descrita no plano técnico, com as diferenças
  explicadas no PR.
- À mão: os 35 desenhos nos temas claro e escuro e no celular, procurando
  rótulos sobrepostos; um artigo do blog, para confirmar que o TOC não mudou.

## Riscos

- Erro de tradução publicado antes da leitura: a seção fica escondida, e a
  contagem compara números e unidades.
- A fonte mudar: as fichas registram a data da versão traduzida.
- Rótulo traduzido, mais longo, sobrepor o desenho: conferência à mão dos 35.

## Recursos

- [System Design Casebook](https://armantik.com/lab/system-design-casebook.html)
  e a [licença](https://github.com/armantik/armantik.com/blob/main/LICENSE.md).
- Cópia usada na tradução, de 1º de janeiro de 2027, em
  `.dev/egm/fontes-casebook/` (`casebook.html` e `LICENSE.md`). Fica fora do
  git, porque o CSS e os scripts da fonte não são licenciados. Em outro
  computador, é preciso baixá-la de novo e conferir a data.

_Drafted with EGM_
