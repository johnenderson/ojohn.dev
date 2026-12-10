/**
 * Favicon animado do site: um j cujo pingo é um pixel da cor da paleta (o
 * mesmo acento do ponto de "ojohn.dev" na navbar e do "John Enderson." da
 * home). O pingo dá alguns pulinhos depois que a página carrega e para. O
 * quadrado usa o fundo do site e o j, a cor do texto, então o ícone acompanha
 * o tema.
 *
 * O primeiro quadro já é o ícone completo: o Chrome e o Safari não animam
 * favicon e mostram só esse quadro; o Firefox anima.
 *
 * Um favicon é um arquivo à parte e não enxerga as variáveis CSS da página,
 * então as cores entram como argumento. O ThemeProvider chama esta função com
 * os tokens da paleta e do tema ativos e troca o href do <link rel="icon">.
 *
 * `public/icon.svg` é o resultado desta função com DEFAULT_FAVICON_COLORS
 * (primeira carga, Safari, sem JavaScript), e `public/favicon.ico` e
 * `public/apple-touch-icon.png` são o mesmo desenho parado. Se mudar o
 * desenho ou as cores padrão, gere os três de novo.
 */

export type FaviconColors = {
  /** O quadrado: --site-background. */
  background: string;
  /** O j: --site-foreground. */
  foreground: string;
  /** O pingo: --site-primary. */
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
    `<rect width="24" height="24" rx="5.5" fill="${background}"/>`,
    '<style>',
    '.d{transform-box:fill-box;transform-origin:50% 100%;animation:hop 1.4s ease-in-out .6s 3}',
    '@keyframes hop{0%,64%,100%{transform:none}22%{transform:translateY(-4px)}40%{transform:scale(1.3,.65)}52%{transform:translateY(-1px)}}',
    '@media (prefers-reduced-motion:reduce){.d{animation:none}}',
    '</style>',
    `<path d="M14.25 10.5v6a3 3 0 0 1-3 3h-3" fill="none" stroke="${foreground}" stroke-width="3"/>`,
    `<rect class="d" x="12.75" y="3.5" width="3" height="3.25" fill="${accent}"/>`,
    '</svg>',
  ].join('');
};

export const faviconDataUri = (colors: FaviconColors) =>
  `data:image/svg+xml,${encodeURIComponent(faviconSvg(colors))}`;
