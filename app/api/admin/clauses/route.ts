import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getActiveAdminSession } from "@/lib/admin-auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { compareArticleNumbers } from "@/lib/article-number-sort";

// GET clauses — supports ?search=, ?articleId=, ?page=, ?limit=
export async function GET(req: Request) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);

  const search   = searchParams.get("search")?.trim() ?? "";
  const articleId = searchParams.get("articleId") ?? "";
  const page     = Math.max(1, parseInt(searchParams.get("page")  ?? "1",  10));
  const limit    = Math.min(200, Math.max(1, parseInt(searchParams.get("limit") ?? "10", 10)));
  const skip     = (page - 1) * limit;

  // Build where clause
  const where: Record<string, unknown> = {};

  if (search) {
    where.OR = [
      { clauseNumber: { contains: search } },
      { text:         { contains: search } },
    ];
  }

  if (articleId) {
    where.articleId = articleId;
  }

  // Parallel count + data query for speed
  const [total, matchingClauses] = await Promise.all([
    prisma.clause.count({ where }),
    prisma.clause.findMany({
      where,
      include: { article: true },   // include parent article info for display
    }),
  ]);
  const clauses = matchingClauses
    .sort((left, right) =>
      compareArticleNumbers(left.article.articleNumber, right.article.articleNumber) ||
      left.clauseNumber.localeCompare(right.clauseNumber, undefined, { numeric: true }),
    )
    .slice(skip, skip + limit);

  return NextResponse.json({ clauses, total });
}

// POST — create a new clause
export async function POST(req: Request) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  const clause = await prisma.$transaction(async (transaction) => {
    const created = await transaction.clause.create({
      data: {
        clauseNumber: body.clauseNumber,
        text: body.text,
        articleId: body.articleId,
      },
      include: { article: true },
    });
    await recordAdminAudit(transaction, {
      actor: session,
      action: "CLAUSE_CREATED",
      entityType: "Clause",
      entityId: created.id,
      entityLabel: `${created.article.articleNumber} (${created.clauseNumber})`,
      changedFields: ["clauseNumber", "text", "articleId"],
      idempotencyPayload: {
        articleId: body.articleId,
        clauseNumber: body.clauseNumber,
        text: body.text,
      },
    });
    return created;
  });

  return NextResponse.json(clause, { status: 201 });
}
