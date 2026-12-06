// Seletores compartilhados pelos specs. Usam a estrutura e os atributos
// estáveis da página (papéis, href, as classes semânticas do globals.css),
// nunca utilitários do Tailwind.

/** Um card de artigo da lista (ArticleListItem). */
export const CARD = 'main li:has(.article-card-content)';
/** O link do título do card, esticado até a borda por um ::after. */
export const TITLE_LINK = ':is(h2, h3) a';
/** Um link de tag, que leva ao /blog filtrado. */
export const TAG_LINK = 'a[href^="/blog?tag="]';
/**
 * Índice, em `CARD`, do primeiro card da lista do /blog. O 0 é o destaque
 * ("Mais recente"), que tem outro layout.
 */
export const LIST_CARD = 1;
