const path = require('node:path');

/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  // Desde a 16.5, o `next dev` escreve instruções para agentes de IA num
  // AGENTS.md na raiz. Esta opção desliga o bloco de documentação; o próximo
  // `next dev` apaga o que já existir.
  agentRules: false,
  experimental: {
    // Lembretes de atualização no `next dev` e no `next build` só quando a
    // versão instalada tiver alerta de segurança. Com isso ligado, o
    // `next dev` mantém o bloco de lembretes no AGENTS.md.
    agentUpgrade: 'security',
    optimizePackageImports: [
      '@fortawesome/free-solid-svg-icons',
      '@fortawesome/free-brands-svg-icons',
      '@radix-ui/react-tooltip',
    ],
  },
  turbopack: {
    root: __dirname,
    rules: {
      '*.mdx': {
        condition: {
          query: /[?&]raw(?=&|$)/,
        },
        loaders: [path.resolve(__dirname, 'loaders/mdx-raw-loader.cjs')],
        as: '*.js',
      },
    },
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: 'lastfm.freetls.fastly.net' },
      { protocol: 'https', hostname: 'i.scdn.co' },
      // Badges do Credly no /me; o parser só aceita imagens deste caminho.
      {
        protocol: 'https',
        hostname: 'images.credly.com',
        pathname: '/images/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains',
          },
          // CSP parcial, só com diretivas que não dependem de nonce/hash.
          // `script-src` fica de fora de propósito: o layout tem um script
          // inline (tema) e exigiria hash ou nonce.
          {
            key: 'Content-Security-Policy',
            value:
              "base-uri 'self'; object-src 'none'; form-action 'self'; frame-ancestors 'self'",
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/writings',
        destination: '/blog',
        permanent: true,
      },
      {
        source: '/writings/:slug',
        destination: '/blog/:slug',
        permanent: true,
      },
      {
        source: '/github',
        destination: 'https://github.com/johnenderson',
        permanent: false,
      },
      {
        source: '/linkedin',
        destination: 'https://www.linkedin.com/in/john-enderson-8139bb2a',
        permanent: false,
      },
      {
        source: '/twitter',
        destination: 'https://twitter.com/johnenderson',
        permanent: false,
      },
    ];
  },
};
