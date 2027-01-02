'use client';

import { useState } from 'react';

import { faCircleQuestion } from '@fortawesome/free-solid-svg-icons';

import { QUESTIONS, type Question } from './questions';
import {
  Button,
  Check,
  Row,
  Segmented,
  SimTitle,
} from '@/features/system-design/components/sims/kit';

const ALL = 'Todas';

const CATEGORIES: [string, string][] = [
  ALL,
  ...new Set(QUESTIONS.map(([category]) => category)),
].map((name) => [
  name,
  `${name} ${
    name === ALL
      ? QUESTIONS.length
      : QUESTIONS.filter(([c]) => c === name).length
  }`,
]);

// Ignora acentos na busca: "replicacao" encontra "replicação".
const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

const Answer = ({ text }: { text: string }) => (
  <>
    {text.split('\n').map((paragraph) => (
      <p key={paragraph} className="m-0 text-site-body">
        {paragraph
          .split('`')
          .map((part, index) =>
            index % 2 ? <code key={part + index}>{part}</code> : part,
          )}
      </p>
    ))}
  </>
);

const Flashcards = ({
  deck,
  onExit,
}: {
  deck: Question[];
  onExit: () => void;
}) => {
  const [cards, setCards] = useState(deck);
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(false);
  const [category, mostAsked, question, answer] = cards[index]!;

  const go = (next: number) => {
    setIndex(next);
    setShown(false);
  };
  const shuffle = () => {
    const shuffled = [...cards];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!];
    }
    setCards(shuffled);
    go(0);
  };

  return (
    <div className="flex flex-col gap-3 rounded-md border border-site-border-muted bg-site-background p-4">
      <Row>
        <span className="flex-1 font-mono text-xs tracking-wider text-site-body-muted uppercase">
          Cartão {index + 1} de {cards.length} · {category}
          {mostAsked ? ' · mais perguntada' : ''}
        </span>
        <Button onClick={onExit}>Voltar à lista</Button>
      </Row>
      <p className="m-0 text-lg font-bold text-site-foreground">{question}</p>
      {shown ? <Answer text={answer} /> : null}
      <Row>
        <Button onClick={() => setShown(!shown)}>
          {shown ? 'Esconder a resposta' : 'Mostrar a resposta'}
        </Button>
        <Button onClick={() => go(index - 1)} disabled={index === 0}>
          ← Anterior
        </Button>
        <Button
          onClick={() => go(index + 1)}
          disabled={index === cards.length - 1}
        >
          Próximo →
        </Button>
        <Button onClick={shuffle}>Embaralhar</Button>
      </Row>
    </div>
  );
};

export const Faq = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(ALL);
  const [onlyMostAsked, setOnlyMostAsked] = useState(false);
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const [practicing, setPracticing] = useState(false);

  const terms = plain(search).split(/\s+/).filter(Boolean);
  const visible = QUESTIONS.filter(([c, mostAsked, question, answer]) => {
    if (category !== ALL && c !== category) return false;
    if (onlyMostAsked && !mostAsked) return false;
    const haystack = plain(`${question} ${answer} ${c}`);
    return terms.every((term) => haystack.includes(term));
  });

  const toggle = (question: string, isOpen: boolean) =>
    setOpen((current) => {
      if (current.has(question) === isOpen) return current;
      const next = new Set(current);
      if (isOpen) next.add(question);
      else next.delete(question);
      return next;
    });

  return (
    <section className="sd-sim my-8 flex flex-col gap-3 text-base">
      <SimTitle icon={faCircleQuestion}>
        As {QUESTIONS.length} perguntas
      </SimTitle>
      {practicing ? (
        <Flashcards deck={visible} onExit={() => setPracticing(false)} />
      ) : (
        <>
          <label className="flex flex-col gap-1 text-sm">
            Buscar nas perguntas e respostas
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Tente cache, Kafka ou idempotência"
              autoComplete="off"
              className="min-h-11 rounded-md border border-site-border bg-site-background px-3 text-base text-site-foreground"
            />
          </label>
          <Segmented
            label="Categoria"
            value={category}
            options={CATEGORIES}
            onChange={setCategory}
            chips
          />
          <Row>
            <Check checked={onlyMostAsked} onChange={setOnlyMostAsked}>
              Só as mais perguntadas (★)
            </Check>
            <Button
              onClick={() => setOpen(new Set(visible.map(([, , q]) => q)))}
            >
              Abrir todas
            </Button>
            <Button onClick={() => setOpen(new Set())}>Fechar todas</Button>
            <Button
              onClick={() => setPracticing(true)}
              disabled={visible.length === 0}
            >
              Treinar com cartões
            </Button>
          </Row>
          <p aria-live="polite" className="m-0 text-sm text-site-body-muted">
            {visible.length} de {QUESTIONS.length} perguntas
          </p>
          {visible.length === 0 ? (
            <p className="m-0 text-site-body">
              Nenhuma pergunta encontrada. Limpe a busca ou escolha outra
              categoria.
            </p>
          ) : null}
          <div className="flex flex-col gap-2">
            {visible.map(([c, mostAsked, question, answer]) => (
              <details
                key={question}
                open={open.has(question)}
                onToggle={(event) => toggle(question, event.currentTarget.open)}
                className="rounded-md border border-site-border-muted bg-site-card"
              >
                <summary className="flex min-h-11 cursor-pointer flex-wrap items-center justify-between gap-2 p-3 font-medium text-site-foreground">
                  <span className="min-w-0 flex-1 basis-64">{question}</span>
                  <span className="font-mono text-xs tracking-wider text-site-body-muted uppercase">
                    {mostAsked ? (
                      <span role="img" aria-label="Mais perguntada">
                        ★{' '}
                      </span>
                    ) : null}
                    {c}
                  </span>
                </summary>
                <div className="flex flex-col gap-2 px-3 pb-3">
                  <Answer text={answer} />
                </div>
              </details>
            ))}
          </div>
        </>
      )}
    </section>
  );
};
