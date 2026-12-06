// Eventos reais de mouse e teclado (via protocolo do Chrome). O `cy.click()`
// do Cypress dispara eventos sintéticos e foca o elemento por código, o que
// não reproduz a diferença entre clique de mouse e Tab que o `:focus-visible`
// e o `:hover` dependem. Ver DEVELOPMENT.md, seção de testes E2E.
import 'cypress-real-events';

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Aperta Tab (de verdade) até o elemento focado casar com `selector`,
       * e devolve esse elemento. Antes, clica no `h1` do `main` para o foco do
       * teclado ficar no site, e não na interface do Cypress.
       */
      tabUntil(selector: string, max?: number): Chainable<JQuery<HTMLElement>>;
      /**
       * Cancela a navegação de qualquer clique na página. O clique real ainda
       * acontece (foco, `:active`, `:focus-visible`), mas a página não sai do
       * lugar e links com `target="_blank"` não abrem outra aba.
       */
      blockNavigation(): Chainable<void>;
      /**
       * Espera o elemento ter layout (largura maior que zero). Use antes de
       * `realClick` e `realMouseMove`.
       */
      laidOut(): Chainable<JQuery<HTMLElement>>;
      /** Põe o mouse sobre o `h1` do `main`, longe de qualquer card. */
      resetPointer(): Chainable<void>;
    }
  }
}

// Sem animação nos testes, para os cliques e os estilos não dependerem de
// tempo:
// - As transições dos cards duram até 380ms, com easing elástico, e o estilo
//   lido no meio delas não é o final. Os testes conferem o estado final
//   (lift, anel, brilho), que continua o mesmo, só chega na hora.
// - A entrada da página (AnimationLayout, com `motion`: opacity 0 → 1 e 10px
//   de deslize nas `div` acima do `main`) move o alvo entre o cálculo e o
//   clique. O `motion` escreve estilo inline, que o `!important` vence.
// Esperar as animações terminarem não é confiável: no WSL2 o relógio dá
// saltos, e a animação do `motion` chega a ficar parada perto do fim.
const NO_MOTION_CSS = `
  *, *::before, *::after { transition: none !important; animation: none !important; }
  div:has(main) { transform: none !important; opacity: 1 !important; }
`;

Cypress.on('window:before:load', (win) => {
  win.document.addEventListener('DOMContentLoaded', () => {
    const style = win.document.createElement('style');
    style.dataset.cypress = 'no-motion';
    style.textContent = NO_MOTION_CSS;
    win.document.head.appendChild(style);
  });
});

// O clique do cypress-real-events vai para as coordenadas que o elemento tem
// no instante do comando. Logo depois do cy.visit, o elemento às vezes ainda
// está sem layout (retângulo zerado), e o clique cai no canto (0, 0) da
// página. laidOut() espera o elemento ter tamanho.
Cypress.Commands.add(
  'laidOut',
  { prevSubject: 'element' },
  (subject: JQuery<HTMLElement>) =>
    cy.wrap(subject, { log: false }).should(($el) => {
      expect($el[0].getBoundingClientRect().width, 'largura').to.be.gt(0);
    }),
);

Cypress.Commands.add('tabUntil', (selector: string, max = 40) => {
  cy.get('main h1').first().laidOut().realClick();

  const press = (remaining: number): Cypress.Chainable<JQuery<HTMLElement>> =>
    cy.realPress('Tab').then(() =>
      cy.document().then((doc) => {
        // Sem instanceof: o elemento é do iframe do site, e o HTMLElement
        // daqui é o do iframe do spec, então a comparação daria sempre falso.
        const active = doc.activeElement as HTMLElement | null;
        if (active?.matches(selector)) {
          return cy.wrap(Cypress.$(active));
        }
        if (remaining <= 1) {
          throw new Error(
            `tabUntil: "${selector}" não recebeu foco depois de ${max} Tabs.`,
          );
        }
        return press(remaining - 1);
      }),
    );

  return press(max);
});

Cypress.Commands.add('blockNavigation', () => {
  cy.document().then((doc) => {
    doc.addEventListener('click', (event) => event.preventDefault(), {
      capture: true,
    });
  });
});

Cypress.Commands.add('resetPointer', () => {
  cy.get('main h1')
    .first()
    .laidOut()
    .realMouseMove(0, 0, { position: 'center' });
});

export {};
