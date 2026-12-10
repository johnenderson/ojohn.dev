// Favicon animado (src/lib/favicon.ts + ThemeProvider): o ícone acompanha o
// tema e sobrevive à navegação, quando o Next recria o <link rel="icon">.
const ICON = 'head link[rel="icon"][type="image/svg+xml"]';

describe('Favicon', () => {
  it('usa o ícone padrão no tema escuro', () => {
    cy.visit('/', {
      onBeforeLoad(win) {
        win.localStorage.setItem('theme', 'dark');
      },
    });
    cy.get(ICON).should('have.attr', 'href', '/icon.svg');
  });

  it('gera o ícone com as cores do tema claro', () => {
    cy.visit('/', {
      onBeforeLoad(win) {
        win.localStorage.setItem('theme', 'light');
      },
    });
    cy.get(ICON)
      .should('have.attr', 'href')
      .and('match', /^data:image\/svg\+xml,/);
  });

  it('mantém o ícone do tema ao navegar para outra página', () => {
    cy.visit('/', {
      onBeforeLoad(win) {
        win.localStorage.setItem('theme', 'light');
      },
    });
    cy.get(ICON)
      .should('have.attr', 'href')
      .and('match', /^data:image\/svg\+xml,/);

    cy.get('header a[href="/blog"], nav a[href="/blog"]').first().click();
    cy.location('pathname').should('eq', '/blog');
    cy.get(ICON)
      .should('have.attr', 'href')
      .and('match', /^data:image\/svg\+xml,/);
  });
});
