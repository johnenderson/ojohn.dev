// Seção escondida /system-design: rotas, TOC, largura, desenhos e simulações.
import {
  addVisitors,
  bloomIndexes,
  estimate,
} from '../../src/features/system-design/components/sims/sketches';
import { simulatePool } from '../../src/features/system-design/components/sims/threadPool';

const SLUGS: [string, number][] = [
  ['glossario', 0],
  ['anatomia-de-uma-requisicao', 1],
  ['latencia-e-percentis', 0],
  ['disponibilidade', 0],
  ['carga-e-filas', 0],
  ['modelos-de-dados', 0],
  ['padroes-de-comunicacao', 0],
  ['unidades-e-tamanhos', 0],
  ['plano-de-45-minutos', 0],
  ['conta-de-padaria', 0],
  ['numeros-de-latencia', 0],
  ['de-um-servidor-a-milhoes', 0],
  ['perguntas-frequentes', 0],
  ['tabela-de-tradeoffs', 0],
  ['load-balancing', 2],
  ['cache', 3],
  ['consistent-hashing', 2],
  ['consistencia-cap', 2],
  ['filas-e-streams', 2],
  ['rate-limiting', 2],
  ['tolerancia-a-falhas', 3],
  ['design-de-api', 2],
  ['observabilidade', 2],
  ['eventos', 2],
  ['microsservicos', 2],
  ['batch-e-stream', 2],
  ['deploy-seguro', 2],
  ['identidade-e-segredos', 2],
  ['estruturas-probabilisticas', 3],
  ['performance-de-banco', 2],
];

describe('/system-design', () => {
  it('abre o índice e as 30 fichas, sem indexação, com os desenhos', () => {
    for (const [slug, drawings] of SLUGS) {
      cy.visit(`/system-design/${slug}`);
      cy.get('meta[name="robots"]')
        .should('have.attr', 'content')
        .and('include', 'noindex');
      cy.get('.sd-drawing > div:not(.sd-narrow) > svg').should(
        'have.length',
        drawings,
      );
    }
    cy.visit('/system-design');
    cy.get('main h3 a').should('have.length', 30);
    cy.request({ url: '/system-design/nao-existe', failOnStatusCode: false })
      .its('status')
      .should('eq', 404);
  });

  it('fica fora do sitemap e da navbar', () => {
    cy.request('/sitemap.xml')
      .its('body')
      .should('not.include', 'system-design');
    cy.visit('/');
    cy.get('a[href="/system-design"]').should('not.exist');
  });

  it('troca o TOC ao trocar de ficha, e recolhe abaixo de 1280px', () => {
    cy.viewport(1280, 900);
    cy.visit('/system-design/cache');
    cy.contains('aside', 'Nesta ficha')
      .should('be.visible')
      .and('contain', 'Estratégias');
    cy.contains('aside a', 'Rate limiting').click();
    cy.contains('aside', 'Nesta ficha').should('contain', 'Onde ele roda');
    cy.viewport(1024, 800);
    cy.contains('aside', 'Nesta ficha').should('not.be.visible');
    cy.contains('summary', 'Nesta ficha').should('be.visible');
  });

  it('simula o provedor lento e a contenção', () => {
    cy.visit('/system-design/tolerancia-a-falhas');
    cy.contains('button', '5 s').click();
    cy.contains('dl', 'Maior fila')
      .should('contain', '6,7%')
      .and('contain', '720');
    cy.contains('label', 'Bulkhead').click();
    cy.contains('dl', 'Maior fila').should('contain', '100%');
  });

  it('confere os números do Bloom filter', () => {
    cy.visit('/system-design/estruturas-probabilisticas');
    for (const word of ['apple', 'pear']) {
      cy.get('input[placeholder="apple"]').clear().type(`${word}{enter}`);
    }
    cy.get('input[placeholder="apple"]').clear().type('cherry');
    cy.contains('button', 'Consultar').click();
    cy.contains('falso positivo. “cherry”').should('exist');
    cy.contains('button', 'Adicionar 1.000').click();
    cy.contains('dl', 'Estimativa').should('contain', '780');
  });

  it('toca a animação e só chama o YouTube depois do clique', () => {
    cy.visit('/system-design/load-balancing');
    cy.contains('button', 'Reproduzir').click();
    cy.contains('button', 'Pausar').should('exist');
    cy.get('button[aria-label="Parte 3"]').click();
    cy.contains('Tradeoff').should('exist');
    cy.visit('/system-design/microsservicos');
    cy.get('iframe').should('not.exist');
    cy.contains('button', 'Reproduzir: Todos os erros').click();
    cy.get('iframe')
      .should('have.attr', 'src')
      .and('include', 'youtube-nocookie.com');
  });

  it('não aplica a tipografia de artigo nas simulações', () => {
    cy.visit('/system-design/consistencia-cap');
    cy.contains('.sd-sim p', 'Duas réplicas e um cabo')
      .should('have.css', 'font-weight', '700')
      .and('have.css', 'margin-bottom', '0px');
    cy.get('.sd-sim ul li')
      .first()
      .parent()
      .should('have.css', 'list-style-type', 'none');
  });

  it('avisa quando a fila nunca escoa', () => {
    cy.visit('/system-design/filas-e-streams');
    // Este botão só aparece depois da hidratação.
    cy.contains('button', 'Tela cheia').should('exist');
    // 400/s de chegada contra 4 consumidores de 100/s.
    cy.contains('label', 'Consumidores')
      .find('input')
      .then(([input]) => {
        const setter = Object.getOwnPropertyDescriptor(
          Object.getPrototypeOf(input),
          'value',
        )?.set;
        setter?.call(input, '4');
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
    cy.contains('dl', 'Fila zerada').should('contain', 'nunca');
  });

  it('diz quando o bulkhead derruba checkouts à toa', () => {
    cy.visit('/system-design/tolerancia-a-falhas');
    cy.contains('button', /^1 s$/).click();
    cy.contains('label', 'Bulkhead').click();
    cy.contains('o bulkhead custa checkouts').should('exist');
  });

  it('cabe no celular: nada estoura e os alvos são tocáveis', () => {
    cy.viewport(375, 800);
    cy.visit('/system-design/load-balancing');
    cy.get('button[aria-label="Parte 1"]')
      .invoke('outerHeight')
      .should('be.at.least', 24);
    // Na tela estreita o diagrama se reorganiza e cabe inteiro.
    cy.get('svg[aria-label^="Diagrama animado"]')
      .should('have.attr', 'viewBox')
      .and('match', / 340 /);
    cy.document().then(({ documentElement }) => {
      expect(documentElement.scrollWidth).to.eq(documentElement.clientWidth);
    });
  });

  it('calcula os números dos desenhos', () => {
    const slow = { latencyMs: 5000, shed: false };
    const none = simulatePool({ ...slow, timeout: false, bulkhead: false });
    expect([none.browseOk, none.peakQueue]).to.deep.eq([6.7, 720]);
    const wall = simulatePool({ ...slow, timeout: false, bulkhead: true });
    expect([wall.browseOk, wall.checkoutOk]).to.deep.eq([100, 10]);

    expect(bloomIndexes('cherry')).to.deep.eq([0, 3, 25]);
    const first = addVisitors(Array<number>(64).fill(0), 0);
    expect(estimate(first)).to.eq(780);
    expect(estimate(addVisitors(first, 1000))).to.eq(1699);
  });

  it('busca, filtra e treina as perguntas frequentes', () => {
    cy.visit('/system-design/perguntas-frequentes');
    // Espera a hidratação: antes dela a busca não filtra.
    // eslint-disable-next-line cypress/no-unnecessary-waiting
    cy.wait(1000);
    cy.get('.sd-sim details').should('have.length', 70);
    cy.get('input[type="search"]').type('replicacao lider');
    cy.get('.sd-sim details').should('have.length.lessThan', 70);
    cy.get('input[type="search"]').clear();
    cy.contains('button', 'Segurança 5').click();
    cy.get('.sd-sim details').should('have.length', 5);
    cy.contains('button', 'Treinar com cartões').click();
    cy.contains('Cartão 1 de 5');
    cy.contains('button', 'Mostrar a resposta').click();
    cy.contains('Use TLS em todo lugar').should('not.exist');
    cy.contains('button', 'Próximo').click();
    cy.contains('Cartão 2 de 5');
  });

  it('calcula os números dos fundamentos e do método', () => {
    cy.visit('/system-design/anatomia-de-uma-requisicao');
    cy.contains('.sd-sim', 'Para onde vai o tempo')
      .should('contain', '100 ms (43% do total)')
      .and('contain', '232 ms');
    cy.visit('/system-design/disponibilidade');
    cy.contains('.sd-sim', 'Correntes e cópias').should('contain', '99,6%');
    cy.visit('/system-design/conta-de-padaria');
    cy.contains('.sd-sim', 'Estimativa de capacidade')
      .invoke('text')
      .should('match', /6,94\s+mil\/s/);
    cy.visit('/system-design/de-um-servidor-a-milhoes');
    // Espera a hidratação: antes dela o clique no botão não faz nada.
    // eslint-disable-next-line cypress/no-unnecessary-waiting
    cy.wait(1000);
    cy.contains('.sd-sim', 'De um servidor a milhões').within(() => {
      cy.contains('button', 'Próximo passo').should('not.be.disabled');
      cy.get('[role="group"] button').last().click();
      cy.contains('Passo 8 de 8');
      cy.contains('Shard 1');
    });
  });

  it('marca fichas como concluídas e lembra no navegador', () => {
    cy.viewport(1280, 900);
    cy.visit('/system-design/cache');
    // Espera a hidratação: antes dela o clique não faz nada.
    // eslint-disable-next-line cypress/no-unnecessary-waiting
    cy.wait(1000);
    cy.contains('button', 'Marcar como concluída').click();
    cy.contains('button', 'Concluída').should(
      'have.attr',
      'aria-pressed',
      'true',
    );
    cy.reload();
    cy.contains('aside a', 'Cache').find('[data-done]').should('exist');

    cy.visit('/system-design');
    cy.contains('1 de 30 concluídas');
    cy.get('main h3 [data-done]').should('have.length', 1);
    cy.on('window:confirm', () => true);
    cy.contains('button', 'Zerar').click();
    cy.contains('0 de 30 concluídas');
    cy.get('[data-done]').should('not.exist');
  });
});
