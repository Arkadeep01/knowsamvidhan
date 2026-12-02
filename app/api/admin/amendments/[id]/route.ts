import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getActiveAdminSession } from "@/lib/admin-auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { validateAmendmentInput } from "@/lib/amendments/validation.mjs";
import { articleSlug, resolveArticleSlugs } from "@/lib/amendments/article-reference";

// ✅ PUT — update amendment
export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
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

    const updated = await prisma.$transaction(async (transaction) => {
      await transaction.amendmentArticle.deleteMany({ where: { amendmentId: id } });
      if (resolved.matched.length > 0) {
        await transaction.amendmentArticle.createMany({
          data: resolved.matched.map((article) => ({
            amendmentId: id,
            articleId: article.id,
          })),
        });
      }
      const amendment = await transaction.amendment.update({
        where: { id },
        data: {
          number:          amendmentInput.number,
          year:            amendmentInput.year,
          title:           amendmentInput.title,
          summary:         amendmentInput.summary,
          relatedArticles: resolved.matched.map((article) => articleSlug(article.articleNumber)).join(", "),
        },
      });
      await recordAdminAudit(transaction, {
        actor: session,
        action: "AMENDMENT_UPDATED",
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

    return NextResponse.json({ amendment: updated });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "Amendment number already exists" }, { status: 409 });
    }
    if (error && typeof error === "object" && "code" in error && error.code === "P2025") {
      return NextResponse.json({ error: "Amendment not found" }, { status: 404 });
    }
    console.error("PUT /api/admin/amendments/[id] error:", error);
    return NextResponse.json({ error: "Failed to update amendment" }, { status: 500 });
  }
}

// ✅ DELETE — remove amendment
export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const deleted = await prisma.$transaction(async (transaction) => {
      const amendment = await transaction.amendment.findUnique({ where: { id } });
      if (!amendment) return false;
      await recordAdminAudit(transaction, {
        actor: session,
        action: "AMENDMENT_DELETED",
        entityType: "Amendment",
        entityId: amendment.id,
        entityLabel: `${amendment.number} Amendment — ${amendment.title}`,
        changedFields: [],
        idempotencyPayload: { id: amendment.id },
      });
      await transaction.amendment.delete({ where: { id } });
      return true;
    });

    if (!deleted) {
      return NextResponse.json({ error: "Amendment not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2025") {
      return NextResponse.json({ error: "Amendment not found" }, { status: 404 });
    }
    console.error("DELETE /api/admin/amendments/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete amendment" }, { status: 500 });
  }
}
