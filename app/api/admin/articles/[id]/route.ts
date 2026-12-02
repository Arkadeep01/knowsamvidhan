import { NextResponse } from "next/server";
import { parseArticleWriteData } from "@/lib/admin-article-write";
import { getActiveAdminSession } from "@/lib/admin-auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { syncPartArticleCount } from "@/lib/part-article-counts";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(req: Request, context: RouteContext) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const data = parseArticleWriteData(await req.json());
  if (!data || Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Invalid article data" }, { status: 400 });
  }
  if (
    (data.articleNumber !== undefined &&
      (typeof data.articleNumber !== "string" || !data.articleNumber.trim())) ||
    (data.title !== undefined &&
      (typeof data.title !== "string" || !data.title.trim())) ||
    (data.partId !== undefined &&
      (typeof data.partId !== "string" || !data.partId.trim()))
  ) {
    return NextResponse.json(
      { error: "Article number, title, and part ID must be non-empty strings" },
      { status: 400 },
    );
  }

  try {
    const updated = await prisma.$transaction(async (transaction) => {
      const existing = await transaction.article.findUnique({ where: { id } });
      if (!existing) return null;

      const article = await transaction.article.update({
        where: { id },
        data,
        include: { part: true },
      });

      if (existing.partId !== article.partId) {
        await syncPartArticleCount(transaction, existing.partId);
      }
      await syncPartArticleCount(transaction, article.partId);
      await recordAdminAudit(transaction, {
        actor: session,
        action: "ARTICLE_UPDATED",
        entityType: "Article",
        entityId: article.id,
        entityLabel: `${article.articleNumber} — ${article.title}`,
        changedFields: Object.keys(data),
        idempotencyPayload: data,
      });
      return article;
    });

    if (!updated) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Admin article PUT error:", error);
    return NextResponse.json({ error: "Failed to update article" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const deleted = await prisma.$transaction(async (transaction) => {
      const article = await transaction.article.findUnique({ where: { id } });
      if (!article) return null;

      await recordAdminAudit(transaction, {
        actor: session,
        action: "ARTICLE_DELETED",
        entityType: "Article",
        entityId: article.id,
        entityLabel: `${article.articleNumber} — ${article.title}`,
        changedFields: [],
        idempotencyPayload: { id: article.id },
      });
      await transaction.article.delete({ where: { id } });
      await syncPartArticleCount(transaction, article.partId);
      return article;
    });

    if (!deleted) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Deleted" });
  } catch (error) {
    console.error("Admin article DELETE error:", error);
    return NextResponse.json({ error: "Failed to delete article" }, { status: 500 });
  }
}
