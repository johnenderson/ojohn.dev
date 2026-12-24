# ojohn.dev

Setup, comandos e estrutura do projeto: [DEVELOPMENT.md](./DEVELOPMENT.md).

## Design e revisão: Elephant-Goldfish Model

Mudanças são desenhadas e revisadas com o plugin
[Elephant-Goldfish Model](https://github.com/google/elephant-goldfish-model)
(EGM), habilitado em `.claude/settings.json`. O Claude escreve o design com o
contexto do projeto; revisores que chegam sem contexto nenhum leem só o
documento e o código, e o John aprova antes de implementar.

Escolha pelo tamanho da mudança:

- **Trivial** (texto, estilo, um ajuste óbvio): direto, sem EGM.
- **Pequena ou bug** (o caso mais comum aqui): `/egm:egm-lite`. Faz um
  checklist, revisa o plano e depois o diff com um revisor por rodada.
- **Feature grande ou que mexe em várias partes:** `/egm:egm-brainstorm`,
  `/egm:egm-draft` e `/egm:egm-review`. A revisão completa usa de 7 a 10
  revisores e é cara; reserve para quando o design importa.
- **De vez em quando:** `/egm:egm-drift-report docs/designs/` para ver onde o
  código se afastou dos designs.

Os designs aprovados ficam em [docs/designs/](./docs/designs/), listados no
README de lá. Nada é implementado sem aprovação explícita do John: um design
salvo ou um relatório resolvido não contam como aprovação.

As skills do EGM são invocadas pelo usuário com `/egm:...`; não as chame pela
ferramenta Skill.

EGM artifact directory: .dev/egm

Rascunhos, checklists e relatórios do EGM ficam em `.dev/egm/`, fora do git.

## Skills de agente

As skills ficam em `.agents/skills/` (ignorada pelo git) e `.claude/skills/`
tem symlinks para elas. O que é versionado são os symlinks e o
`skills-lock.json`, que registra a origem e o hash de cada skill.

- **Clone novo:** os symlinks vêm quebrados. Rode
  `npx skills experimental_install` para restaurar as skills a partir do
  `skills-lock.json`.
- **Atualizar:** `npx skills update`. Atenção: `npx skills check` também
  atualiza, não só verifica. Commite o `skills-lock.json` junto, em uma
  branch de manutenção (`chore/...`).
- **Instalar ou remover:** `npx skills add <owner/repo>` e
  `npx skills remove <skill>`.
- O lock só cobre skills instaladas pelo `npx skills`. As do OpenSpec
  (`openspec-*`) são atualizadas com `openspec update`, e as dos plugins
  (`egm`, `vercel`) com `claude plugin update <plugin>`.

## Colofão

A página `/colophon` descreve a stack, a hospedagem, as integrações, a
privacidade e as licenças do site. Ao mudar qualquer uma dessas coisas
(dependência, integração, fonte, dado guardado de quem visita, licença),
atualize o colofão no mesmo PR. As convenções da página estão em
[app/colophon/CLAUDE.md](./app/colophon/CLAUDE.md).
