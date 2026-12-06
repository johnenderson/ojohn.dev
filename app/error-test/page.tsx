import { notFound } from 'next/navigation';
import { connection } from 'next/server';

// Rota de teste para a UI de erro (app/error.tsx).
// Responde em desenvolvimento ou com E2E_ERROR_ROUTE=1 (usada pelos testes
// Cypress contra `yarn e2e:serve`). Fora disso, inclusive em produção, mostra
// o 404.
//
// O connection() faz a guarda rodar a cada requisição: sem ele o `next build`
// prerenderiza a página como 404 e a variável lida no `next start` não
// adianta. Efeito colateral: como a página é dinâmica, o app/loading.tsx manda
// o shell antes e o 404 sai com status 200 (o Next adiciona `noindex`).
export default async function ErrorTestPage() {
  await connection();

  if (
    process.env.NODE_ENV !== 'development' &&
    process.env.E2E_ERROR_ROUTE !== '1'
  ) {
    notFound();
  }

  throw new Error('Erro de teste para validar a página de erro.');
}
