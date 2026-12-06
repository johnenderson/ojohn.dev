/**
 * Favicon animado do site: colchetes de código que se desenham e um ponto
 * piscando como cursor (o mesmo ponto do "ojohn.dev" na navbar).
 *
 * Um favicon é um arquivo à parte e não enxerga as variáveis CSS da página,
 * então as cores entram como argumento. O ThemeProvider chama esta função com
 * os tokens da paleta e do tema ativos e troca o href do <link rel="icon">.
 *
 * `public/icon.svg` é o resultado desta função com DEFAULT_FAVICON_COLORS
 * (primeira carga, Safari, sem JavaScript). Se mudar o desenho ou as cores
 * padrão, gere o arquivo de novo.
 */

export type FaviconColors = {
  /** Fundo do ícone: --site-background. */
  background: string;
  /** Colchetes e borda: --site-foreground. */
  foreground: string;
  /** Ponto-cursor: --site-primary. */
  accent: string;
};

/** Paleta lima, tema escuro: os tokens de :root em styles/globals.css. */
export const DEFAULT_FAVICON_COLORS: FaviconColors = {
  background: '#0a0b10',
  foreground: '#f2f4fa',
  accent: '#c3f06b',
};

// As cores vêm de custom properties lidas do DOM e entram num SVG: só passa
// hex ou rgb()/rgba(); qualquer outra coisa cai no padrão.
const SAFE_COLOR = /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%/]+\))$/i;

const safe = (value: string, fallback: string) =>
  SAFE_COLOR.test(value.trim()) ? value.trim() : fallback;

export const faviconSvg = (colors: FaviconColors) => {
  const background = safe(colors.background, DEFAULT_FAVICON_COLORS.background);
  const foreground = safe(colors.foreground, DEFAULT_FAVICON_COLORS.foreground);
  const accent = safe(colors.accent, DEFAULT_FAVICON_COLORS.accent);

  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">',
    `<rect width="24" height="24" rx="5" fill="${background}"/>`,
    `<rect x=".5" y=".5" width="23" height="23" rx="4.5" fill="none" stroke="${foreground}" stroke-opacity=".3"/>`,
    '<style>',
    `.b{fill:none;stroke:${foreground};stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1}`,
    '.l{animation:draw .55s cubic-bezier(.3,.7,.2,1) .1s forwards,bl 3.2s ease-in-out 1.4s infinite}',
    '.r{animation:draw .55s cubic-bezier(.3,.7,.2,1) .25s forwards,br 3.2s ease-in-out 1.4s infinite}',
    `.d{fill:${accent};transform-box:fill-box;transform-origin:center;transform:scale(0);animation:pop .45s cubic-bezier(.3,1.6,.5,1) .75s forwards,caret 1.6s ease-in-out 1.4s infinite}`,
    '@keyframes draw{to{stroke-dashoffset:0}}',
    '@keyframes pop{to{transform:scale(1)}}',
    '@keyframes caret{0%,55%{opacity:1}75%,100%{opacity:.25}}',
    '@keyframes bl{0%,100%{transform:translateX(0)}50%{transform:translateX(-.6px)}}',
    '@keyframes br{0%,100%{transform:translateX(0)}50%{transform:translateX(.6px)}}',
    '@media (prefers-reduced-motion:reduce){.b{animation:none;stroke-dashoffset:0}.d{animation:none;transform:scale(1)}}',
    '</style>',
    '<path class="b l" pathLength="1" d="M8.4 7.6 4.2 12l4.2 4.4"/>',
    '<path class="b r" pathLength="1" d="M15.6 7.6 19.8 12l-4.2 4.4"/>',
    '<circle class="d" cx="12" cy="14.6" r="1.7"/>',
    '</svg>',
  ].join('');
};

export const faviconDataUri = (colors: FaviconColors) =>
  `data:image/svg+xml,${encodeURIComponent(faviconSvg(colors))}`;
