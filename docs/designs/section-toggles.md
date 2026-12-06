# Seções do menu que ligam e desligam

- **Autor:** John Enderson
- **Status:** Aprovado
- **Data:** 2026-09-01 (migrado do OpenSpec em 2026-12-05)

> Migrado da spec `site-navigation/section-toggles` e da change arquivada
> `2026-09-01-toggle-nav-sections` do OpenSpec, que saiu do projeto. O texto
> descreve o código como está hoje: depois da change, a seção Uso foi ligada,
> entrou o `proxy.ts` para devolver 404 de verdade e a página `/contact` foi
> criada e ligada, com o `proxy.ts` passando a mapear cada rota para a sua flag.

## Visão geral

Uma configuração única, `SECTION_FLAGS`, diz quais seções do menu estão ativas.
O menu, o acesso à rota e o sitemap leem todos dela, então ligar ou desligar uma
seção é mudar uma linha num arquivo só.

## O problema

O item "Contato" aparecia como "em breve" por causa de um `disabled: true` solto
no `Navbar.tsx`, e nada bloqueava a página nem a tirava do sitemap. Repetir essa
flag por seção facilita esquecer uma das pontas: desligar o link e deixar a
rota acessível e indexável, com o menu dizendo que ela está "em breve".

## Objetivos

- Uma configuração única, importável de qualquer lugar, que decide se uma seção
  está ativa.
- Menu (desktop e mobile), acesso à rota e sitemap derivam o estado dessa
  configuração, nunca de uma cópia local.
- Alternar uma seção é uma mudança de uma linha, num arquivo.

## Não-objetivos

- Não é um sistema de feature flags (sem env var, sem painel, sem troca em tempo
  de execução): é um interruptor estático, editado no código.
- Não define o conteúdo da página `/contact` (`app/contact/page.tsx`): só o
  interruptor é daqui.
- Itens sem toggle (Blog, Sobre mim, Agora, Colofão) não participam e estão
  sempre ativos.

## Perguntas em aberto

Nenhuma.

## Jornadas do usuário

**Seção desativada no menu (desktop e mobile)**

- **Dado** que uma seção está desligada em `SECTION_FLAGS`
- **Quando** a pessoa abre o menu, no desktop ou no mobile
- **Então** o item aparece, mas não é link e indica "em breve"

**Seção ativada no menu**

- **Dado** que uma seção está ligada
- **Quando** a pessoa abre o menu
- **Então** o item é um link normal, sem "em breve"

**Acesso direto a uma rota desativada**

- **Dado** que uma seção com página própria está desligada
- **Quando** alguém acessa a URL diretamente
- **Então** o site responde 404 de verdade (status e página), sem renderizar a
  seção nem vazar o `<title>` dela

**Sitemap**

- **Dado** que o sitemap é gerado
- **Quando** uma seção está desligada
- **Então** a URL dela não aparece; quando está ligada, aparece

## Plano técnico

- **`src/lib/section-flags.ts`:** objeto literal tipado `SECTION_FLAGS`
  (`{ contact: true, uses: true }`) e o tipo `SectionKey` derivado dele. Uma
  chave que não existe quebra a compilação.
- **`src/base/components/Navbar/Navbar.tsx`:** cada item de `navLinks` pode ter
  `section: SectionKey`. O estado desativado é calculado no render
  (`section ? !SECTION_FLAGS[section] : false`), igual no desktop e no mobile.
- **`proxy.ts`:** mapeia cada rota alternável para a sua flag (`ROUTE_FLAGS`:
  `/uses` → `uses`, `/contact` → `contact`) e reescreve a rota de uma seção
  desligada para `/404` com status 404 antes de renderizar. O `notFound()`
  dentro da página saía com status 200, porque o `loading.tsx` da raiz já tinha
  começado o stream (soft-404). O `config.matcher` precisa ser literal: uma
  seção com rota própria só é bloqueada se estiver nele.
- **Páginas:** `app/uses/page.tsx` e `app/contact/page.tsx` mantêm
  `if (!SECTION_FLAGS.<seção>) notFound()` como segunda barreira.
- **`app/sitemap.ts`:** inclui a URL da seção só quando ela está ligada.
- **Links internos:** quem aponta para uma seção alternável checa a flag antes
  de montar o link (ex.: `exploreLinks` em `app/me/page.tsx`).

## Alternativas consideradas

**Array de `{ key, enabled }`**

- Prós: fácil de iterar.
- Contras: exige busca em todo ponto de consumo.
- Motivo da rejeição: o objeto permite `SECTION_FLAGS.uses` direto, sem ganho
  nenhum do array.

**Manter `disabled` no array do menu, lendo o valor de `SECTION_FLAGS`**

- Prós: mudança menor no `Navbar.tsx`.
- Contras: página e sitemap teriam de importar o array de dentro de um
  componente React para ler um booleano.
- Motivo da rejeição: todos importam do módulo de configuração, não uns dos
  outros.

**Só `notFound()` na página, sem `proxy.ts`**

- Prós: nenhum arquivo extra.
- Contras: responde 200 (soft-404) por causa do stream já iniciado pelo
  `loading.tsx`.
- Motivo da rejeição: buscadores indexariam uma página "em breve".

## Plano de implementação

### Arquivos

- `src/lib/section-flags.ts`: fonte única das flags.
- `src/base/components/Navbar/Navbar.tsx`: chave `section` nos itens
  alternáveis.
- `proxy.ts`: 404 real para rotas de seções desligadas (`config.matcher`).
- `app/uses/page.tsx` e `app/contact/page.tsx`: `notFound()` como segunda
  barreira.
- `app/sitemap.ts`: entrada condicional.

### Verificação

- `yarn lint`, `yarn typecheck` e `yarn build` passam.
- Com a flag desligada: o item aparece como "em breve" no menu desktop e mobile,
  a URL direta responde 404 (status e página) e some do `/sitemap.xml`.
- Com a flag ligada: o item volta a ser link, a página renderiza e a URL volta
  ao sitemap.

---

_Rascunhado com EGM_
