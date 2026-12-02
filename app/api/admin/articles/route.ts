import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import {
  isValidArticleCreateData,
  parseArticleWriteData,
  positiveInteger,
} from "@/lib/admin-article-write";
import { getActiveAdminSession } from "@/lib/admin-auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { syncPartArticleCount } from "@/lib/part-article-counts";
import { prisma } from "@/lib/prisma";
import { sortArticles } from "@/lib/article-number-sort";

export async function GET(req: Request) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search")?.trim() ?? "";
  const partId = searchParams.get("partId") ?? "";
  const page = positiveInteger(searchParams.get("page"), 1);
  const limit = Math.min(100, positiveInteger(searchParams.get("limit"), 10));
  const where: Prisma.ArticleWhereInput = {};

  if (search) {
    where.OR = [
      { articleNumber: { contains: search } },
      { title: { contains: search } },
    ];
  }
  if (partId) where.partId = partId;

  const [total, matchingArticles] = await Promise.all([
    prisma.article.count({ where }),
    prisma.article.findMany({ where, include: { part: true } }),
  ]);
  const articles = sortArticles(matchingArticles).slice(
    (page - 1) * limit,
    page * limit,
  );
  const totalPages = Math.ceil(total / limit);

  return NextResponse.json({
    articles,
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  });
}

export async function POST(req: Request) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = parseArticleWriteData(await req.json());
  if (!data || !isValidArticleCreateData(data)) {
    return NextResponse.json(
      { error: "articleNumber, title, and partId are required" },
      { status: 400 },
    );
  }

  try {
    const article = await prisma.$transaction(async (transaction) => {
      const created = await transaction.article.create({
        data,
        include: { part: true },
      });
      await syncPartArticleCount(transaction, created.partId);
      await recordAdminAudit(transaction, {
        actor: session,
        action: "ARTICLE_CREATED",
        entityType: "Article",
        entityId: created.id,
        entityLabel: `${created.articleNumber} — ${created.title}`,
        changedFields: Object.keys(data),
        idempotencyPayload: data,
      });
      return created;
    });

    return NextResponse.json(article, { status: 201 });
  } catch (error) {
    console.error("Admin article POST error:", error);
    return NextResponse.json({ error: "Failed to create article" }, { status: 500 });
  }
}
