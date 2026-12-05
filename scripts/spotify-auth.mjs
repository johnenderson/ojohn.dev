#!/usr/bin/env node

/**
 * Gera o SPOTIFY_REFRESH_TOKEN (uso único, rodar na sua máquina).
 *
 * Pré-requisitos:
 *  1. App criado em https://developer.spotify.com/dashboard
 *  2. Redirect URI cadastrado no app: http://127.0.0.1:8888/callback
 *     (o Spotify recusa `localhost`; use o IP de loopback)
 *  3. SPOTIFY_CLIENT_ID e SPOTIFY_CLIENT_SECRET no .env.local (ou no ambiente)
 *
 * Uso: yarn spotify:auth
 */
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';

const PORT = Number(process.env.SPOTIFY_AUTH_PORT ?? 8888);
const REDIRECT_URI = `http://127.0.0.1:${PORT}/callback`;
const SCOPES = [
  // Música: tocando agora, recentes e top artistas.
  'user-read-currently-playing',
  'user-read-recently-played',
  'user-top-read',
  // Podcasts e audiolivros: programas, episódios e audiolivros salvos.
  'user-library-read',
  // Progresso de episódios e capítulos (resume_point).
  'user-read-playback-position',
].join(' ');

const loadEnvFile = (file) => {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match && !(match[1] in process.env)) {
      process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
    }
  }
};

loadEnvFile('.env.local');
loadEnvFile('.env');

const { SPOTIFY_CLIENT_ID: clientId, SPOTIFY_CLIENT_SECRET: clientSecret } =
  process.env;

if (!clientId || !clientSecret) {
  console.error(
    'Defina SPOTIFY_CLIENT_ID e SPOTIFY_CLIENT_SECRET no .env.local antes de rodar.',
  );
  process.exit(1);
}

const state = randomBytes(16).toString('hex');
const authorizeUrl = `https://accounts.spotify.com/authorize?${new URLSearchParams(
  {
    response_type: 'code',
    client_id: clientId,
    scope: SCOPES,
    redirect_uri: REDIRECT_URI,
    state,
    // Força a tela de consentimento, para os escopos novos serem concedidos
    // mesmo que o app já tenha sido autorizado antes.
    show_dialog: 'true',
  },
)}`;

const exchangeCode = async (code) => {
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(
        `${clientId}:${clientSecret}`,
      ).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: REDIRECT_URI,
    }),
  });

  if (!response.ok) {
    throw new Error(`Spotify ${response.status}: ${await response.text()}`);
  }

  return response.json();
};

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', REDIRECT_URI);

  if (url.pathname !== '/callback') {
    res.writeHead(404).end();
    return;
  }

  const code = url.searchParams.get('code');
  const error = url.searchParams.get('error');

  if (error || !code || url.searchParams.get('state') !== state) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`Autorização falhou: ${error ?? 'código ou state inválido'}`);
    console.error(`Autorização falhou: ${error ?? 'código ou state inválido'}`);
    server.close();
    process.exitCode = 1;
    return;
  }

  try {
    const tokens = await exchangeCode(code);

    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Pronto! Pode fechar esta aba e voltar ao terminal.');

    console.log('\nAdicione ao .env.local e às variáveis da Vercel:\n');
    console.log(`SPOTIFY_REFRESH_TOKEN=${tokens.refresh_token}\n`);
    console.log(`Escopos concedidos: ${tokens.scope}`);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Falha ao trocar o código por token. Veja o terminal.');
    console.error(err);
    process.exitCode = 1;
  } finally {
    server.close();
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('Abra este link no navegador e autorize o app:\n');
  console.log(`${authorizeUrl}\n`);
  console.log(`Aguardando o retorno em ${REDIRECT_URI} ...`);
});
