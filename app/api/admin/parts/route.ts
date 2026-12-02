import { NextResponse } from "next/server";
import { getActiveAdminSession } from "@/lib/admin-auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parts = await prisma.part.findMany({
    include: { _count: { select: { articlesList: true } } },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(
    parts.map(({ _count, ...part }) => ({
      ...part,
      articles: _count.articlesList,
    })),
  );
}

export async function POST(req: Request) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body: unknown = await req.json();
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid part data" }, { status: 400 });
  }
  const fields = body as Record<string, unknown>;
  if (
    typeof fields.partNumber !== "string" ||
    !fields.partNumber.trim() ||
    typeof fields.title !== "string" ||
    !fields.title.trim() ||
    typeof fields.range !== "string" ||
    !fields.range.trim() ||
    (fields.description !== undefined && fields.description !== null &&
      typeof fields.description !== "string")
  ) {
    return NextResponse.json(
      { error: "partNumber, title, and range are required" },
      { status: 400 },
    );
  }

  const data = {
    partNumber: fields.partNumber.trim(),
    title: fields.title.trim(),
    range: fields.range.trim(),
    description: typeof fields.description === "string" ? fields.description : null,
    articles: 0,
  };

  try {
    const part = await prisma.$transaction(async (transaction) => {
      const created = await transaction.part.create({ data });
      await recordAdminAudit(transaction, {
        actor: session,
        action: "PART_CREATED",
        entityType: "Part",
        entityId: created.id,
        entityLabel: `${created.partNumber} — ${created.title}`,
        changedFields: ["partNumber", "title", "range", "description"],
        idempotencyPayload: data,
      });
      return created;
    });
    return NextResponse.json(part, { status: 201 });
  } catch (error) {
    console.error("Admin part POST error:", error);
    return NextResponse.json({ error: "Failed to create part" }, { status: 500 });
  }
}
