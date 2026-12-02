import type { Prisma } from "@prisma/client";

export type ArticleWriteData = Pick<
  Prisma.ArticleUncheckedCreateInput,
  | "articleNumber"
  | "title"
  | "shortSummary"
  | "officialText"
  | "simpleExplanation"
  | "example"
  | "tags"
  | "featured"
  | "legalStatus"
  | "partId"
>;

export function parseArticleWriteData(
  value: unknown,
): Partial<ArticleWriteData> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;

  const body = value as Record<string, unknown>;
  const data: Partial<ArticleWriteData> = {};
  const nullableStringFields = [
    "shortSummary",
    "officialText",
    "simpleExplanation",
    "example",
    "tags",
    "legalStatus",
  ] as const;
  for (const field of nullableStringFields) {
    if (body[field] === undefined) continue;
    if (body[field] !== null && typeof body[field] !== "string") return null;
    data[field] = body[field] as string | null;
  }

  const stringFields = [
    "articleNumber",
    "title",
    "partId",
  ] as const;

  for (const field of stringFields) {
    if (body[field] === undefined) continue;
    if (typeof body[field] !== "string") return null;
    data[field] = body[field] as string;
  }

  if (body.featured !== undefined) {
    if (typeof body.featured !== "boolean") return null;
    data.featured = body.featured;
  }

  return data;
}

export function isValidArticleCreateData(
  data: Partial<ArticleWriteData>,
): data is ArticleWriteData {
  return (
    typeof data.articleNumber === "string" &&
    data.articleNumber.trim().length > 0 &&
    typeof data.title === "string" &&
    data.title.trim().length > 0 &&
    typeof data.partId === "string" &&
    data.partId.length > 0
  );
}

export function positiveInteger(value: string | null, fallback: number) {
  if (value === null || !/^\d+$/.test(value)) return fallback;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}
