import Link from 'next/link';

import type { Metadata } from 'next';

import { Card } from '@/base/components/Card';
import { PageTitle } from '@/base/components/PageTitle';
import { DoneCheck, DoneProgress } from '@/features/system-design/done';
import { TOPICS } from '@/features/system-design/topics';

export const metadata: Metadata = {
  title: 'System Design',
  description: 'Fichas de consulta sobre system design em português.',
  robots: { index: false, follow: false },
};

// Aberturas de cada parte, traduzidas da fonte.
const PARTS: Record<string, string> = {
  Fundamentos:
    'O vocabulário e o punhado de fatos básicos que toda discussão de design pressupõe. Aprenda estes primeiro; tudo depois se apoia neles.',
  Método:
    'Um jeito repetível de atacar qualquer enunciado, e os números de que você precisa para raciocinar sobre escala em voz alta.',
  Escala:
    'Todo sistema grande começou como uma máquina só. Cada passo abaixo existe porque um limite específico foi atingido.',
  Blocos:
    'Os componentes e padrões que aparecem em quase todo design. Aprenda o que cada um compra para você e o que ele quebra.',
  Revisão:
    'As perguntas que aparecem em quase toda entrevista e os trade-offs por trás delas.',
};

export default function Page() {
  return (
    <>
      <PageTitle
        title="System Design"
        subtitle="Fichas de consulta: fundamentos, método e blocos de construção de sistemas."
      />

      <p className="text-site-body">
        Aprenda system design do jeito que as entrevistas e as quedas em
        produção ensinam. Comece com um servidor, acrescente cada componente só
        quando um número obrigar e defenda cada escolha com uma estimativa. Cada
        tema traz um diagrama para percorrer ou um simulador para quebrar.
      </p>

      <DoneProgress slugs={TOPICS.map(({ slug }) => slug)} />

      {[...new Set(TOPICS.map(({ part }) => part))].map((part) => (
        <section key={part}>
          <h2 className="m-0 mb-3 text-lg font-bold text-site-foreground">
            {part}
          </h2>
          <p className="mt-0 mb-3 text-sm text-site-body">{PARTS[part]}</p>
          <ul className="m-0 mb-10 grid list-none gap-3 p-0 sm:grid-cols-2">
            {TOPICS.filter((topic) => topic.part === part).map((topic) => (
              <li key={topic.slug}>
                <Card interactive className="group h-full p-4">
                  <h3 className="m-0 text-base font-bold text-site-foreground group-hover:text-site-primary">
                    <Link
                      href={`/system-design/${topic.slug}`}
                      className="text-inherit no-underline after:absolute after:-inset-4 after:z-[1]"
                    >
                      {topic.title}
                    </Link>
                    <DoneCheck slug={topic.slug} />
                  </h3>
                  <p className="m-0 mt-1 text-sm leading-6 text-site-body">
                    {topic.summary}
                  </p>
                  <p className="m-0 mt-2 font-mono text-xs text-site-body-muted">
                    {topic.level}
                  </p>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="text-sm text-site-body-muted">
        <strong>Sobre os números.</strong> São ordens de grandeza arredondadas,
        para raciocinar em voz alta. Produtos são citados como exemplos de uma
        técnica.
      </p>
      <p className="text-sm text-site-body-muted">
        Baseado no{' '}
        <a
          href="https://armantik.com/lab/system-design-casebook.html"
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
        , com mudanças: tradução, com simulações e animações reescritas.
      </p>
    </>
  );
}
