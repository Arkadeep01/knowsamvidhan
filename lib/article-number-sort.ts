export interface ArticleNumbered {
  articleNumber: string;
}

const articleNumberPattern = /^\s*(?:article\s*)?(\d+)\s*([a-z]*)\s*$/i;
const fallbackCollator = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
});

export function compareArticleNumbers(left: string, right: string): number {
  const leftMatch = articleNumberPattern.exec(left);
  const rightMatch = articleNumberPattern.exec(right);

  if (!leftMatch || !rightMatch) {
    return fallbackCollator.compare(left, right);
  }

  const leftNumber = BigInt(leftMatch[1]);
  const rightNumber = BigInt(rightMatch[1]);
  if (leftNumber !== rightNumber) return leftNumber < rightNumber ? -1 : 1;

  const leftSuffix = leftMatch[2].toUpperCase();
  const rightSuffix = rightMatch[2].toUpperCase();
  if (leftSuffix === rightSuffix) return 0;
  return leftSuffix < rightSuffix ? -1 : 1;
}

export function sortArticles<T extends ArticleNumbered>(articles: readonly T[]): T[] {
  return [...articles].sort((left, right) =>
    compareArticleNumbers(left.articleNumber, right.articleNumber),
  );
}
