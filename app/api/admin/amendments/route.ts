// app/api/admin/amendments/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getActiveAdminSession } from "@/lib/admin-auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { validateAmendmentInput } from "@/lib/amendments/validation.mjs";
import { articleSlug, resolveArticleSlugs } from "@/lib/amendments/article-reference";
import { compareArticleNumbers } from "@/lib/article-number-sort";

// ✅ GET all amendments
export async function GET() {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const amendments = await prisma.amendment.findMany({
    orderBy: { createdAt: "asc" },
    include: { articleLinks: { include: { article: { select: { articleNumber: true } } } } },
  });

  return NextResponse.json({
    amendments: amendments.map(({ articleLinks, ...amendment }) => ({
      ...amendment,
      relatedArticles: articleLinks
        .map((link) => link.article.articleNumber)
        .sort(compareArticleNumbers)
        .map(articleSlug)
        .join(", "),
    })),
  });
}

// ✅ POST create amendment
export async function POST(req: Request) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const result = validateAmendmentInput(body);
    if (!result.ok || !result.value) {
      return NextResponse.json({ error: result.errors.join("; ") }, { status: 400 });
    }
    const amendmentInput = result.value;

    const articles = await prisma.article.findMany({
      select: { id: true, articleNumber: true },
    });
    const resolved = resolveArticleSlugs(amendmentInput.relatedArticles, articles);
    if (resolved.missing.length > 0) {
      return NextResponse.json(
        { error: `Unknown article references: ${resolved.missing.join(", ")}` },
        { status: 400 },
      );
    }

    const created = await prisma.$transaction(async (transaction) => {
      const amendment = await transaction.amendment.create({
        data: {
          number: amendmentInput.number,
          year: amendmentInput.year,
          title: amendmentInput.title,
          summary: amendmentInput.summary,
          relatedArticles: resolved.matched.map((article) => articleSlug(article.articleNumber)).join(", "),
          articleLinks: {
            create: resolved.matched.map((article) => ({
              article: { connect: { id: article.id } },
            })),
          },
        },
      });
      await recordAdminAudit(transaction, {
        actor: session,
        action: "AMENDMENT_CREATED",
        entityType: "Amendment",
        entityId: amendment.id,
        entityLabel: `${amendment.number} Amendment — ${amendment.title}`,
        changedFields: ["number", "year", "title", "summary", "relatedArticles"],
        idempotencyPayload: {
          ...amendmentInput,
          relatedArticleIds: resolved.matched.map((article) => article.id),
        },
      });
      return amendment;
    });

    return NextResponse.json({ amendment: created }, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "Amendment number already exists" }, { status: 409 });
    }
    console.error("POST /api/admin/amendments error:", error);
    return NextResponse.json({ error: "Failed to create amendment" }, { status: 500 });
  }
}