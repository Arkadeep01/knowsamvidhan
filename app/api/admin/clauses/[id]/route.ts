import { NextResponse } from "next/server";
import { getActiveAdminSession } from "@/lib/admin-auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { prisma } from "@/lib/prisma";

// GET single clause
export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  const clause = await prisma.clause.findUnique({
    where: { id },
    include: { article: true },
  });

  if (!clause) {
    return NextResponse.json({ error: "Clause not found" }, { status: 404 });
  }

  return NextResponse.json(clause);
}

// PUT — safe partial update
export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();

  const updated = await prisma.$transaction(async (transaction) => {
    const clause = await transaction.clause.update({
      where: { id },
      data: {
        ...(body.clauseNumber !== undefined && { clauseNumber: body.clauseNumber }),
        ...(body.text !== undefined && { text: body.text }),
        ...(body.articleId !== undefined && { articleId: body.articleId }),
      },
      include: { article: true },
    });
    await recordAdminAudit(transaction, {
      actor: session,
      action: "CLAUSE_UPDATED",
      entityType: "Clause",
      entityId: clause.id,
      entityLabel: `${clause.article.articleNumber} (${clause.clauseNumber})`,
      changedFields: Object.keys(body),
      idempotencyPayload: body,
    });
    return clause;
  });

  return NextResponse.json(updated);
}

// DELETE
export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  const deleted = await prisma.$transaction(async (transaction) => {
    const clause = await transaction.clause.findUnique({
      where: { id },
      include: { article: true },
    });
    if (!clause) return false;
    await recordAdminAudit(transaction, {
      actor: session,
      action: "CLAUSE_DELETED",
      entityType: "Clause",
      entityId: clause.id,
      entityLabel: `${clause.article.articleNumber} (${clause.clauseNumber})`,
      changedFields: [],
      idempotencyPayload: { id: clause.id },
    });
    await transaction.clause.delete({ where: { id } });
    return true;
  });
  if (!deleted) return NextResponse.json({ error: "Clause not found" }, { status: 404 });

  return NextResponse.json({ message: "Deleted" });
}