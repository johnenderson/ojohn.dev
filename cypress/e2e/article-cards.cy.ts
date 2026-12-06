// Cards da lista do /blog (ArticleListItem). O card não é um link: o título
// é, esticado por um ::after até a borda do card, e as tags são links próprios
// para o blog filtrado, acima do ::after.
import { CARD, LIST_CARD, TAG_LINK, TITLE_LINK } from '../support/selectors';

describe('Cards de artigo no /blog', () => {
  beforeEach(() => {
    cy.visit('/blog');
  });

  it('abre o artigo pelo clique no título', () => {
    cy.get(CARD)
      .eq(LIST_CARD)
      .find(TITLE_LINK)
      .then(($link) => {
        cy.wrap($link).laidOut().realClick();
        cy.location('pathname').should('eq', $link.attr('href'));
      });
  });

  it('abre o artigo pelo clique perto da borda, fora do texto', () => {
    cy.get(CARD)
      .eq(LIST_CARD)
      .then(($card) => {
        const href = $card.find(TITLE_LINK).attr('href');

        cy.wrap($card)
          .find('.article-card-glass')
          .laidOut()
          .then(($surface) => {
            const { width } = $surface[0].getBoundingClientRect();
            // 8px para dentro do canto superior direito: dentro do padding,
            // que o ::after cobre. O canto exato cai na borda arredondada,
            // que ele não cobre.
            cy.wrap($surface).realClick({ x: width - 8, y: 8 });
          });
        cy.location('pathname').should('eq', href);
      });
  });

  it('filtra o blog pelo clique numa tag, sem abrir o artigo', () => {
    cy.get(CARD)
      .eq(LIST_CARD)
      .find(TAG_LINK)
      .first()
      .then(($tag) => {
        cy.wrap($tag).laidOut().realClick();
        cy.location().should((location) => {
          expect(location.pathname).to.eq('/blog');
          expect(`${location.pathname}${location.search}`).to.eq(
            $tag.attr('href'),
          );
        });
      });
  });

  it('não tem link dentro de link', () => {
    // O parser de HTML nunca monta <a> dentro de <a> (fecha o primeiro), então
    // procurar `a a` não pega nada. A regressão real seria o card voltar a ser
    // um link (Card com href): a superfície vira <a> e as tags ficam dentro.
    cy.get(CARD).should('have.length.at.least', 1);
    cy.get(`${CARD} .article-card-glass`).each(($surface) => {
      expect($surface.prop('tagName'), 'superfície do card').not.to.eq('A');
    });
    cy.get(`${CARD} ${TAG_LINK}`).each(($tag) => {
      expect($tag.parents('a'), 'link em volta da tag').to.have.length(0);
    });
  });
});
