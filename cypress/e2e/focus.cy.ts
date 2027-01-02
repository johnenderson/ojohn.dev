// Foco nos cards (styles/globals.css, .interactive-card e
// .article-card-glass). Pelo teclado, o card acende uma vez só; pelo mouse,
// nada fica aceso depois do clique quando o mouse sai de cima. Os eventos são
// reais (cypress-real-events): com o cy.click() o navegador não distingue
// mouse de teclado e estes testes não provariam nada.
import { CARD, LIST_CARD, TAG_LINK, TITLE_LINK } from '../support/selectors';

/** O que acende num card: lift, anel ou o brilho do ::before. */
const glowOf = (el: HTMLElement) => {
  const win = el.ownerDocument.defaultView!;
  const style = win.getComputedStyle(el);
  return {
    transform: style.transform,
    outline: style.outlineStyle,
    before: el.classList.contains('article-card-glass')
      ? win.getComputedStyle(el, '::before').opacity
      : '0',
  };
};

const expectUnlit = ($el: JQuery<HTMLElement>) => {
  expect($el[0].matches(':hover'), 'mouse em cima').to.eq(false);
  expect(glowOf($el[0])).to.deep.eq({
    transform: 'none',
    outline: 'none',
    before: '0',
  });
};

const expectLit = ($el: JQuery<HTMLElement>) => {
  const glow = glowOf($el[0]);
  expect(
    glow.transform !== 'none' || glow.outline !== 'none' || glow.before !== '0',
    `card aceso (${JSON.stringify(glow)})`,
  ).to.eq(true);
};

const outlineOf = (el: HTMLElement) =>
  el.ownerDocument.defaultView!.getComputedStyle(el).outlineStyle;

/**
 * Clica de verdade no card e tira o mouse de cima. Antes de conferir que nada
 * ficou aceso, confere que o elemento é mesmo um card e que o clique o acertou
 * (ele, ou o link dentro dele, ganhou o foco); sem isso, um clique que erra o
 * alvo, ou um seletor que pega um link comum, passaria sem testar nada.
 */
const clickAndLeave = (
  getCard: () => Cypress.Chainable<JQuery<HTMLElement>>,
) => {
  cy.blockNavigation();
  getCard().laidOut().realClick();
  getCard().should(($card) => {
    expect($card[0].classList.contains('interactive-card'), 'é um card').to.eq(
      true,
    );
    expect(
      $card[0].contains($card[0].ownerDocument.activeElement),
      'foco no card',
    ).to.eq(true);
  });
  // A posição do mouse do cypress-real-events fica onde o último comando a
  // deixou; tirá-lo de cima do card evita que o :hover acenda com razão.
  cy.resetPointer();
  getCard().should(expectUnlit);
};

describe('Foco por teclado no card do /blog', () => {
  it('acende o anel só no card, nem no título nem na tag', () => {
    cy.visit('/blog');

    cy.get(CARD)
      .eq(LIST_CARD)
      .then(($item) => {
        const href = $item.find(TITLE_LINK).attr('href');
        const tagHref = $item.find(TAG_LINK).first().attr('href');
        const card = () =>
          cy.get(CARD).eq(LIST_CARD).find('.article-card-glass');

        cy.tabUntil(`${CARD} ${TITLE_LINK}[href="${href}"]`).should(($link) => {
          expect(outlineOf($link[0]), 'anel no título').to.eq('none');
        });
        card().should(($card) => {
          expect(outlineOf($card[0]), 'anel no card').not.to.eq('none');
        });

        // Depois do título, o próximo foco é a primeira tag do mesmo card.
        cy.realPress('Tab');
        cy.focused().should(($tag) => {
          expect($tag.attr('href')).to.eq(tagHref);
          expect(outlineOf($tag[0]), 'anel na tag').to.eq('none');
          expect(getComputedStyle($tag[0]).boxShadow, 'sombra na tag').to.eq(
            'none',
          );
        });
        card().should(($card) => {
          expect(outlineOf($card[0]), 'anel no card').not.to.eq('none');
        });
      });
  });
});

describe('Clique de mouse não deixa o card aceso', () => {
  it('controle: pelo teclado, o card do /404 acende', () => {
    // Prova que a asserção de "apagado" enxerga o brilho quando ele existe.
    cy.visit('/rota-que-nao-existe', { failOnStatusCode: false });
    cy.tabUntil('main a[href="/"]').should(expectLit);
  });

  it('no /404', () => {
    cy.visit('/rota-que-nao-existe', { failOnStatusCode: false });
    clickAndLeave(() => cy.getByRole('link', { name: /Voltar para a home/ }));
  });

  it('no /error', () => {
    cy.visit('/error-test', { failOnStatusCode: false });
    // Sem E2E_ERROR_ROUTE, a rota mostra o 404, que tem um card com o mesmo
    // nome. Garante que é a página de erro antes de clicar.
    cy.getByRole('heading', { name: 'Algo deu errado' }).should('exist');
    clickAndLeave(() => cy.getByRole('link', { name: /Voltar para a home/ }));
  });

  it('no /now', () => {
    cy.visit('/now');
    // Pela estrutura, não pelo texto: o conteúdo do Radar muda.
    // No Radar o link fica só no título e o ::after cobre o card inteiro.
    clickAndLeave(() =>
      cy.get('section:has(#radar-title) .interactive-card').first(),
    );
  });
});
