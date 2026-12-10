// Endurecimento de segurança: o header CSP e o filtro de links externos.
// `safeHttpsUrl` é um módulo puro, testado aqui como unidade (ver "Writing
// tests" no DEVELOPMENT.md).
import { safeHttpsUrl } from '../../src/lib/safe-url';

describe('Segurança', () => {
  it('envia a CSP nas rotas principais', () => {
    for (const path of ['/', '/blog', '/contact']) {
      cy.request(path)
        .its('headers.content-security-policy')
        .should(
          'eq',
          "base-uri 'self'; object-src 'none'; form-action 'self'; frame-ancestors 'self'",
        );
    }
  });

  it('só deixa passar link https', () => {
    expect(safeHttpsUrl('https://github.com/a/b')).to.eq(
      'https://github.com/a/b',
    );
    for (const value of [
      'javascript:alert(1)',
      'data:text/html,oi',
      'http://github.com',
      '//github.com',
      'github.com',
      '',
      undefined,
      null,
    ]) {
      expect(safeHttpsUrl(value), String(value)).to.eq(null);
    }
  });

  it('devolve a URL normalizada, nunca um link relativo', () => {
    expect(safeHttpsUrl('https:foo')).to.eq('https://foo/');
  });
});
