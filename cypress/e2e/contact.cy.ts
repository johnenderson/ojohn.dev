// Página de contato: caminhos por assunto, botão de copiar e item da call.
const EMAIL = 'johnenderson@gmail.com';

describe('Contato', () => {
  it('abre a página e liga o item do menu', () => {
    cy.request('/contact').its('status').should('eq', 200);
    cy.visit('/');
    cy.get('header a[href="/contact"], nav a[href="/contact"]')
      .first()
      .should('exist');
  });

  it('aponta cada canal para o destino certo', () => {
    cy.visit('/contact');
    cy.get('main a[href^="https://www.linkedin.com/in/"]')
      .should('have.attr', 'target', '_blank')
      .and('have.attr', 'rel')
      .and('include', 'noopener');
    cy.get(`main a[href="mailto:${EMAIL}"]`).should('exist');
    cy.get('main a[href="https://discord.com/users/450317351297220629"]')
      .should('have.attr', 'target', '_blank')
      .and('have.attr', 'rel')
      .and('include', 'noopener');
  });

  it('copia o e-mail e avisa', () => {
    cy.visit('/contact', {
      onBeforeLoad(win) {
        cy.stub(win.navigator.clipboard, 'writeText')
          .as('writeText')
          .resolves();
      },
    });
    cy.contains('button', 'Copiar e-mail').click();
    cy.get('@writeText').should('have.been.calledWith', EMAIL);
    cy.get('main [role="status"]').should('contain.text', 'Copiado!');
  });

  it('avisa quando não consegue copiar', () => {
    cy.visit('/contact', {
      onBeforeLoad(win) {
        cy.stub(win.navigator.clipboard, 'writeText').rejects(
          new Error('negado'),
        );
        win.document.execCommand = () => false;
      },
    });
    cy.contains('button', 'Copiar e-mail').click();
    cy.get('main [role="status"]').should(
      'contain.text',
      'Não consegui copiar',
    );
  });

  it('mostra a call como "em breve", sem ação', () => {
    cy.visit('/contact');
    cy.contains('button', 'Agende uma call comigo')
      .should('have.attr', 'aria-disabled', 'true')
      .and('contain.text', 'em breve');
    cy.contains('a', 'Agende uma call comigo').should('not.exist');
  });

  it('entra no sitemap', () => {
    cy.request('/sitemap.xml')
      .its('body')
      .should('match', /<loc>[^<]*\/contact<\/loc>/);
  });
});
