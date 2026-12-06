// Fumaça das rotas principais: cada página abre e mostra o essencial.
import { CARD, TAG_LINK, TITLE_LINK } from '../support/selectors';

describe('Navegação principal', () => {
  it('abre a home', () => {
    cy.visit('/');
    cy.get('main h1').should('be.visible');
  });

  it('lista os artigos no /blog', () => {
    cy.visit('/blog');
    cy.getByRole('heading', { name: 'Artigos' }).should('exist');
    cy.get(CARD).should('have.length.at.least', 1);
  });

  it('filtra o /blog pela tag de um card', () => {
    cy.visit('/blog');

    // A tag vem de dentro do primeiro card, não dos chips do filtro, que
    // também apontam para /blog?tag=….
    cy.get(CARD)
      .first()
      .then(($card) => {
        const articleHref = $card.find(TITLE_LINK).attr('href');
        const tagHref = $card.find(TAG_LINK).first().attr('href');
        expect(articleHref, 'link do artigo').to.be.a('string');
        expect(tagHref, 'link da tag').to.be.a('string');

        const tag = new URLSearchParams(tagHref!.split('?')[1]).get('tag');
        cy.visit(tagHref!);

        // Os cards mostram no máximo 4 tags, então não dá para conferir a tag
        // em cada um. O resumo conta os artigos com a tag; ele tem que bater
        // com os cards listados, e o artigo de origem tem que estar entre eles.
        cy.get(CARD).then(($filtered) => {
          const count = $filtered.length;
          const label = count === 1 ? '1 artigo' : `${count} artigos`;
          // Texto inteiro: "2 artigos…" não pode casar com "12 artigos…".
          const summary = `${label} com a tag "${tag}"`;
          cy.contains(
            'main p',
            new RegExp(`^${Cypress._.escapeRegExp(summary)}$`),
          ).should('exist');
        });
        cy.get(`${CARD} ${TITLE_LINK}[href="${articleHref}"]`).should('exist');
      });
  });

  it('abre um artigo pelo primeiro card', () => {
    cy.visit('/blog');
    cy.get(CARD)
      .first()
      .find(TITLE_LINK)
      .then(($link) => {
        const title = $link.text().trim();
        cy.wrap($link).laidOut().realClick();
        cy.location('pathname').should('eq', $link.attr('href'));
        cy.get('main h1').should('have.text', title);
      });
  });

  it('responde 404 numa rota que não existe', () => {
    cy.request({ url: '/rota-que-nao-existe', failOnStatusCode: false })
      .its('status')
      .should('eq', 404);

    cy.visit('/rota-que-nao-existe', { failOnStatusCode: false });
    cy.contains('Erro 404').should('be.visible');
    cy.getByRole('heading', {
      name: 'Essa página não existe',
    }).should('exist');
  });

  it('mostra a página de erro no /error-test', () => {
    cy.visit('/error-test', { failOnStatusCode: false });
    cy.getByRole('heading', { name: 'Algo deu errado' }).should('exist');
    cy.getByRole('button', { name: /Tentar novamente/ }).should('exist');
    cy.getByRole('link', { name: /Voltar para a home/ }).should('exist');
  });
});
