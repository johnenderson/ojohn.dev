import { NextResponse, type NextRequest } from 'next/server';

import { SECTION_FLAGS, type SectionKey } from '@/lib/section-flags';

/**
 * Seções desativadas em SECTION_FLAGS devem responder 404 de verdade. O
 * `notFound()` dentro da página sai com status 200 porque o loading.tsx da
 * raiz já iniciou o stream (soft-404, e o <title> da seção ainda vazava).
 * Reescrever aqui, antes de renderizar, devolve o 404 correto.
 *
 * O matcher precisa ser literal: ao ligar/desligar uma seção com rota
 * própria, ela só entra aqui se estiver em `config.matcher`, e a rota precisa
 * constar em `ROUTE_FLAGS` para apontar para a flag certa.
 */
const ROUTE_FLAGS: Record<string, SectionKey> = {
  '/uses': 'uses',
  '/contact': 'contact',
};

export function proxy(request: NextRequest) {
  const section = ROUTE_FLAGS[request.nextUrl.pathname];

  // Rota sem flag mapeada: deixa passar. A página ainda tem o `notFound()`.
  if (!section || SECTION_FLAGS[section]) return NextResponse.next();

  return NextResponse.rewrite(new URL('/404', request.url), { status: 404 });
}

export const config = {
  matcher: ['/uses', '/contact'],
};
