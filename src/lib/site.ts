export const SITE_NAME = 'ojohn.dev';
export const SITE_URL = `https://${SITE_NAME}`;
export const AUTHOR_NAME = 'John Enderson';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/logo.jpeg`;
/**
 * Fuso das datas e horas mostradas ao visitante. Fixo, e não o do ambiente:
 * o servidor da Vercel roda em UTC e o navegador no fuso de quem visita, e
 * horário formatado com fusos diferentes quebra a hidratação.
 */
export const SITE_TIME_ZONE = 'America/Sao_Paulo';
