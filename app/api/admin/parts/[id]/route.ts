import { NextResponse } from "next/server";
import { getActiveAdminSession } from "@/lib/admin-auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { syncPartArticleCount } from "@/lib/part-article-counts";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(_req: Request, context: RouteContext) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const result = await prisma.$transaction(async (transaction) => {
      const part = await transaction.part.findUnique({
        where: { id },
        include: { _count: { select: { articlesList: true } } },
      });
      if (!part) return { status: "missing" as const };
      if (part._count.articlesList > 0) return { status: "has-articles" as const };

      await recordAdminAudit(transaction, {
        actor: session,
        action: "PART_DELETED",
        entityType: "Part",
        entityId: part.id,
        entityLabel: `${part.partNumber} — ${part.title}`,
        changedFields: [],
        idempotencyPayload: { id: part.id },
      });
      await transaction.part.delete({ where: { id } });
      return { status: "deleted" as const };
    });

    if (result.status === "missing") {
      return NextResponse.json({ error: "Part not found" }, { status: 404 });
    }
    if (result.status === "has-articles") {
      return NextResponse.json(
        { error: "Move or remove this Part's articles before deleting it" },
        { status: 409 },
      );
    }
    return NextResponse.json({ message: "Deleted" });
  } catch (error) {
    console.error("Admin part DELETE error:", error);
    return NextResponse.json({ error: "Failed to delete part" }, { status: 500 });
  }
}

export async function PUT(req: Request, context: RouteContext) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body: unknown = await req.json();
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid part data" }, { status: 400 });
  }
  const fields = body as Record<string, unknown>;
  const data: {
    partNumber?: string;
    title?: string;
    range?: string;
    description?: string | null;
  } = {};
  for (const field of ["partNumber", "title", "range"] as const) {
    if (fields[field] === undefined) continue;
    if (typeof fields[field] !== "string" || !fields[field].trim()) {
      return NextResponse.json(
        { error: `${field} must be a non-empty string` },
        { status: 400 },
      );
    }
    data[field] = fields[field].trim();
  }
  if (fields.description !== undefined) {
    if (fields.description !== null && typeof fields.description !== "string") {
      return NextResponse.json(
        { error: "description must be a string or null" },
        { status: 400 },
      );
    }
    data.description = fields.description;
  }
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "No editable fields supplied" }, { status: 400 });
  }

  try {
    const updated = await prisma.$transaction(async (transaction) => {
      const existing = await transaction.part.findUnique({ where: { id } });
      if (!existing) return null;

      const part = await transaction.part.update({ where: { id }, data });
      await syncPartArticleCount(transaction, part.id);
      await recordAdminAudit(transaction, {
        actor: session,
        action: "PART_UPDATED",
        entityType: "Part",
        entityId: part.id,
        entityLabel: `${part.partNumber} — ${part.title}`,
        changedFields: Object.keys(data),
        idempotencyPayload: data,
      });
      return part;
    });

    if (!updated) {
      return NextResponse.json({ error: "Part not found" }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Admin part PUT error:", error);
    return NextResponse.json({ error: "Failed to update part" }, { status: 500 });
  }
}
