# Colofão (`/colophon`)

Página que conta como o site é feito. O formato foi definido com o John tendo
o colofão do [doce.sh](https://doce.sh/colophon) como referência: **curto,
escaneável, em listas**. Antes era texto corrido, e a leitura ficou longa
demais.

## Formato

- **Listas, não parágrafos.** Cada linha é `ícone Nome — para que serve.`, com
  o nome levando ao site do projeto. A descrição começa em minúscula, cabe
  numa linha no desktop e termina com ponto.
- **Uma linha de subtítulo por seção**, curta e com a voz do John ("Onde ele
  mora.").
- **Texto corrido só em Privacidade**, e mesmo assim com frases curtas.
- **Sem cards nem grades.** As seções são separadas por `<hr />`, que pega o
  estilo global de `.content hr` (curta e centralizada, igual à dos artigos).
  Não estilize a divisória na página.
- **O texto ocupa a coluna toda**, sem `max-w-*`; os parágrafos usam
  `text-pretty`.
- **Tom:** primeira pessoa, informal e direto, sem jargão desnecessário.

## Como mexer

- O conteúdo fica nos arrays de `page.tsx` (`stack`, `hosting`, `apis`,
  `workflow`, `credits`) e a ordem das seções no array `sections`. Para incluir
  algo, adicione um `Item` ao array certo; para uma seção nova, uma entrada em
  `sections`.
- `name` é tratado como marca (`translate="no"`). Para palavras comuns
  ("Código", "Fontes"), passe `translate: true`.
- **Ícones**, nesta ordem de preferência:
  1. Font Awesome Brands (`@fortawesome/free-brands-svg-icons`);
  2. Simple Icons, em `brand-icons.ts`. Pegue o `path` do SVG do pacote
     (`npm pack simple-icons` numa pasta temporária, em `package/icons/<slug>.svg`)
     e registre com `simpleIcon()`. A licença é CC0, já creditada na página;
  3. Um ícone genérico do Font Awesome Solid que represente a função (ex.:
     `faHighlighter` para o Shiki, `faDog` para o Husky).

## Manter verdadeiro

Tudo o que a página afirma precisa bater com o código. Confira antes de
escrever, principalmente:

| Mudou isto                                          | Revise                       |
| --------------------------------------------------- | ---------------------------- |
| Dependências em `package.json`                      | Stack                        |
| Hospedagem, DNS, Redis                              | Hospedagem                   |
| Integrações em `src/lib/` e `app/api/`              | APIs de terceiros            |
| Fontes em `app/layout.tsx`                          | Stack (IBM Plex, Geist Mono) |
| Analytics, cookies, `localStorage`, Redis           | Privacidade                  |
| Husky, SonarCloud, OpenSpec, EGM, ferramentas de IA | Desenvolvimento              |
| `LICENSE`, `LICENSE-content`, ícones, fontes        | Licenças e créditos          |

A seção de Privacidade é a mais sensível: se entrar analytics, cookie ou
qualquer dado novo guardado de quem visita, ela precisa mudar no mesmo PR.

## Onde a página está ligada

Menu (`src/base/components/Navbar/Navbar.tsx`), rodapé
(`src/base/components/Footer/Footer.tsx`), sitemap (`app/sitemap.ts`), imagem
de prévia (`app/og/site/[page]/route.tsx`, chave `colophon`) e os links de
"Sobre este site" em `app/me/page.tsx`. A página `/uses` aponta para cá em vez
de listar a stack do site.
