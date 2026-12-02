export interface ArticleReferenceRecord {
  id: string;
  articleNumber: string;
}

export function articleSlug(articleNumber: string): string {
  const number = articleNumber
    .replace(/^article\s*/i, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `article-${number}`;
}

export function resolveArticleSlugs(
  input: string,
  articles: ArticleReferenceRecord[],
): { matched: ArticleReferenceRecord[]; missing: string[] } {
  const bySlug = new Map(articles.map((article) => [articleSlug(article.articleNumber), article]));
  const requested = [...new Set(input.split(",").map((slug) => slug.trim()).filter(Boolean))];
  const matched: ArticleReferenceRecord[] = [];
  const missing: string[] = [];

  for (const slug of requested) {
    const article = bySlug.get(slug.toLowerCase());
    if (article) matched.push(article);
    else missing.push(slug);
  }

  return { matched, missing };
}
