# ojohn.dev

Setup, comandos e estrutura do projeto: [DEVELOPMENT.md](./DEVELOPMENT.md).

## Design e revisão: OpenSpec + EGM

O projeto usa o plugin
[Elephant-Goldfish Model](https://github.com/google/elephant-goldfish-model)
(habilitado em `.claude/settings.json`) junto com o OpenSpec. O OpenSpec
continua sendo o registro das mudanças (`openspec/`); o EGM entra para revisar
o design com olhos de fora antes de implementar.

- **Ideia ainda solta:** `/egm:egm-brainstorm`, depois `/egm:egm-draft`. O
  rascunho aprovado vira uma change do OpenSpec (skill `openspec-propose`).
- **Mudança maior, antes de implementar:** rode `/egm:egm-review` no
  `design.md` (ou no `proposal.md`, se não houver design) da change em
  `openspec/changes/<change>/`. Resolva os achados no próprio documento antes de
  aplicar as tarefas.
- **Correção pequena ou bug:** `/egm:egm-lite`, ou nada, se for trivial.
- **De vez em quando:** `/egm:egm-drift-report openspec/specs/` para ver se as
  specs ainda batem com o código.

As skills do EGM são invocadas pelo usuário com `/egm:...`; não as chame pela
ferramenta Skill.

EGM artifact directory: .dev/egm

Os rascunhos e relatórios do EGM ficam em `.dev/egm/`, fora do git. O que é
aprovado vai para o OpenSpec.

## Colofão

A página `/colophon` descreve a stack, a hospedagem, as integrações, a
privacidade e as licenças do site. Ao mudar qualquer uma dessas coisas
(dependência, integração, fonte, dado guardado de quem visita, licença),
atualize o colofão no mesmo PR. As convenções da página estão em
[app/colophon/CLAUDE.md](./app/colophon/CLAUDE.md).
