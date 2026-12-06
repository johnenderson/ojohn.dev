// Página de contato: e-mail em destaque, botão de copiar, outros canais e item da call.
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
    // O Discord é só o @ em texto: não há link de perfil por nome de usuário.
    cy.contains('main li', 'Discord').should('contain.text', '@johnenderson');
    cy.get('main a[href*="discord."]').should('not.exist');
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
    cy.contains('button', 'Copiar e-mail')
      .next('[role="status"]')
      .should('contain.text', 'Copiado!');
  });

  it('copia o usuário do Discord', () => {
    cy.visit('/contact', {
      onBeforeLoad(win) {
        cy.stub(win.navigator.clipboard, 'writeText')
          .as('writeText')
          .resolves();
      },
    });
    cy.contains('button', 'Copiar usuário').click();
    cy.get('@writeText').should('have.been.calledWith', '@johnenderson');
    cy.contains('button', 'Copiar usuário')
      .next('[role="status"]')
      .should('contain.text', 'Copiado!');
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
    cy.contains('button', 'Copiar e-mail')
      .next('[role="status"]')
      .should('contain.text', 'Não consegui copiar');
  });

  it('mostra a call como "em breve", sem link', () => {
    cy.visit('/contact');
    cy.contains('li', 'Call').should('contain.text', 'Em breve');
    cy.contains('a', 'Call').should('not.exist');
  });

  it('entra no sitemap', () => {
    cy.request('/sitemap.xml')
      .its('body')
      .should('match', /<loc>[^<]*\/contact<\/loc>/);
  });

  it('tem um h1 e a seção "Outros canais" como h2', () => {
    cy.visit('/contact');
    cy.get('main h1').should('have.length', 1).and('have.text', 'Contato');
    cy.get('main h2')
      .should('have.length', 1)
      .and('contain.text', 'Outros canais');
  });

  it('declara título, canonical e imagem de prévia', () => {
    cy.visit('/contact');
    cy.title().should('include', 'Contato');
    cy.get('head link[rel="canonical"]')
      .should('have.attr', 'href')
      .and('match', /\/contact$/);
    cy.get('head meta[property="og:image"]')
      .should('have.attr', 'content')
      .and('match', /\/og\/site\/contact$/);
    cy.request('/og/site/contact').then((res) => {
      expect(res.status).to.eq(200);
      expect(res.headers['content-type']).to.include('image/png');
    });
  });

  it('todo link externo abre em outra aba sem vazar o opener', () => {
    cy.visit('/contact');
    cy.get('main a[href^="http"]').each(($a) => {
      expect($a.attr('target'), $a.attr('href')).to.eq('_blank');
      expect($a.attr('rel'), $a.attr('href')).to.include('noopener');
    });
  });

  it('o botão de copiar é alcançável pelo teclado e tem alvo de 44px', () => {
    cy.visit('/contact');
    cy.tabUntil('main button')
      .should('have.focus')
      .then(($button) => {
        const win = $button[0].ownerDocument.defaultView!;
        const style = win.getComputedStyle($button[0]);
        expect(style.outlineStyle, 'anel de foco').to.not.eq('none');
        expect($button[0].getBoundingClientRect().height).to.be.gte(44);
      });
  });

  it('copia pelo teclado (Enter)', () => {
    cy.visit('/contact', {
      onBeforeLoad(win) {
        cy.stub(win.navigator.clipboard, 'writeText')
          .as('writeText')
          .resolves();
      },
    });
    cy.tabUntil('main button');
    cy.realPress('Enter');
    cy.get('@writeText').should('have.been.calledWith', EMAIL);
    cy.contains('button', 'Copiar e-mail')
      .next('[role="status"]')
      .should('contain.text', 'Copiado!');
  });

  it('o aviso de cópia some sozinho', () => {
    // Sem cy.clock: com a data congelada, o React acusa diferença de
    // hidratação (#418) em trechos do layout que dependem da hora.
    cy.visit('/contact', {
      onBeforeLoad(win) {
        cy.stub(win.navigator.clipboard, 'writeText').resolves();
      },
    });
    cy.contains('button', 'Copiar e-mail').click();
    cy.contains('button', 'Copiar e-mail')
      .next('[role="status"]')
      .should('contain.text', 'Copiado!');
    cy.contains('button', 'Copiar e-mail')
      .next('[role="status"]', { timeout: 6000 })
      .should('be.empty');
  });

  it('o e-mail não estoura a tela no celular', () => {
    cy.viewport(320, 640);
    cy.visit('/contact');
    cy.contains('a', EMAIL).should('be.visible');
    cy.document().then((doc) => {
      const root = doc.documentElement;
      expect(root.scrollWidth, 'rolagem horizontal').to.be.lte(
        root.clientWidth,
      );
    });
  });
});
