import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getActiveAdminSession } from "@/lib/admin-auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { parseScheduleContent, parseScheduleTagDetails } from "@/lib/schedule-content";

function formatTopics(topics: string): string[] {
  return topics.split(",").map((t: string) => t.trim()).filter(Boolean);
}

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

  const topics = Array.isArray(body.topics)
    ? body.topics.join(", ")
    : body.topics ?? "";

  const tagDetails = JSON.stringify(
    Array.isArray(body.tagDetails) ? body.tagDetails : []
  );

  const updated = await prisma.$transaction(async (transaction) => {
    const schedule = await transaction.schedule.update({
      where: { id },
      data: {
        shortId: body.shortId,
        schedule: body.schedule,
        slug: body.slug,
        title: body.title,
        description: body.description ?? "",
        topics,
        tagDetails,
      },
    });
    await recordAdminAudit(transaction, {
      actor: session,
      action: "SCHEDULE_UPDATED",
      entityType: "Schedule",
      entityId: schedule.id,
      entityLabel: `${schedule.shortId} — ${schedule.title}`,
      changedFields: Object.keys(body),
      idempotencyPayload: body,
    });
    return schedule;
  });

  return NextResponse.json({
    schedule: {
      id:          updated.id,
      shortId:     updated.shortId,
      schedule:    updated.schedule,
      slug:        updated.slug,
      title:       updated.title,
      description: updated.description ?? "",
      topics:      formatTopics(updated.topics),
      tagDetails:  parseScheduleTagDetails(updated.tagDetails),
      enrichment:  parseScheduleContent(updated.richContent),
    }
  });
}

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
    const schedule = await transaction.schedule.findUnique({ where: { id } });
    if (!schedule) return false;
    await recordAdminAudit(transaction, {
      actor: session,
      action: "SCHEDULE_DELETED",
      entityType: "Schedule",
      entityId: schedule.id,
      entityLabel: `${schedule.shortId} — ${schedule.title}`,
      changedFields: [],
      idempotencyPayload: { id: schedule.id },
    });
    await transaction.schedule.delete({ where: { id } });
    return true;
  });
  if (!deleted) return NextResponse.json({ error: "Schedule not found" }, { status: 404 });
  return NextResponse.json({ message: "Deleted" });
}