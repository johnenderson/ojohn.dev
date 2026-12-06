import { defineConfig } from 'cypress';

// Testes E2E contra o build de produção: `yarn build && yarn e2e:serve`,
// depois `yarn e2e` (ou `yarn e2e:open`). Ver DEVELOPMENT.md.
export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    specPattern: 'cypress/e2e/**/*.cy.ts',
    // Rola o elemento para o meio da tela antes de agir (o padrão é o topo).
    // No topo, a navbar fixa pode cobrir o ponto do clique.
    scrollBehavior: 'center',
  },
  // O cypress-real-events usa o protocolo do Chrome (CDP), então o Firefox não
  // serve para os specs de foco e clique. Entre os Chromium, o projeto usa o
  // Chrome; o Electron está depreciado como navegador de teste no Cypress 16.
  defaultBrowser: 'chrome',
  video: false,
});
