// Módulo puro, sem imports do Next nem do alias `@/`: assim dá para testar o
// parser com o Node puro, fora do Next.

export type CredlyBadge = {
  id: string;
  name: string;
  issuer: string;
  imageUrl: string;
  /** `YYYY-MM-DD`, já validada. */
  issuedAt: string;
  /** `YYYY-MM-DD`, já validada; `null` se o badge não expira. */
  expiresAt: string | null;
  /** Certificação de verdade ou treinamento (o resto do Credly). */
  kind: 'certification' | 'training';
  /** Página pública de verificação do badge no Credly. */
  verifyUrl: string;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
// Só imagens desse host passam: qualquer outro host faria o next/image lançar
// (não está em remotePatterns) e derrubar o /me.
const IMAGE_PREFIX = 'https://images.credly.com/images/';

type JsonObject = Record<string, unknown>;

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const nonEmptyString = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() !== '' ? value.trim() : null;

/**
 * Data real no formato `YYYY-MM-DD`. A volta pelo `toISOString` é o que
 * rejeita dias que não existem: o `Date` do V8 aceita `2026-02-30` e o
 * transforma em 2 de março.
 */
const validDate = (value: unknown): string | null => {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10) === value ? value : null;
};

const validImageUrl = (value: unknown): string | null => {
  if (typeof value !== 'string' || !value.startsWith(IMAGE_PREFIX)) return null;
  // Sem `dangerouslyAllowSVG`, o next/image entrega SVG direto, sem passar
  // pelo otimizador, e quem visita falaria com o Credly.
  const path = value.split('?', 1)[0].toLowerCase();
  return path.endsWith('.svg') ? null : value;
};

const primaryIssuer = (issuer: unknown): string | null => {
  if (!isObject(issuer) || !Array.isArray(issuer.entities)) return null;
  for (const item of issuer.entities) {
    if (!isObject(item) || item.primary !== true || !isObject(item.entity)) {
      continue;
    }
    const name = nonEmptyString(item.entity.name);
    if (name) return name;
  }
  return null;
};

const toBadge = (raw: unknown): CredlyBadge | null => {
  if (!isObject(raw)) return null;
  if (raw.state !== 'accepted' || raw.public === false) return null;

  const id = typeof raw.id === 'string' && UUID.test(raw.id) ? raw.id : null;
  const template = isObject(raw.badge_template) ? raw.badge_template : null;
  const name = template ? nonEmptyString(template.name) : null;
  const issuedAt = validDate(raw.issued_at_date);
  const imageUrl = validImageUrl(raw.image_url);
  const issuer = primaryIssuer(raw.issuer);

  if (!id || !template || !name || !issuedAt || !imageUrl || !issuer) {
    return null;
  }

  return {
    id,
    name,
    issuer,
    imageUrl,
    issuedAt,
    // Validade inválida não derruba o badge: ele aparece sem validade.
    expiresAt: validDate(raw.expires_at_date),
    kind:
      template.type_category === 'Certification' ? 'certification' : 'training',
    verifyUrl: `https://www.credly.com/badges/${id}`,
  };
};

/**
 * Normaliza o JSON de `credly.com/users/<user>/badges.json`, um endpoint não
 * documentado. Nunca lança: devolve `null` se o formato geral não bate e
 * descarta, um a um, os badges inválidos. A lista sai do mais recente para o
 * mais antigo.
 */
export const parseCredlyBadges = (json: unknown): CredlyBadge[] | null => {
  if (!isObject(json) || !Array.isArray(json.data)) return null;

  return json.data
    .map(toBadge)
    .filter((badge): badge is CredlyBadge => badge !== null)
    .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));
};
