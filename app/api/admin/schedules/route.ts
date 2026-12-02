import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getActiveAdminSession } from "@/lib/admin-auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { parseScheduleContent, parseScheduleTagDetails } from "@/lib/schedule-content";

function formatTopics(topics: string): string[] {
  return topics.split(",").map((t: string) => t.trim()).filter(Boolean);
}

export async function GET() {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const schedules = await prisma.schedule.findMany({
    orderBy: { createdAt: "asc" },
  });

  const formatted = schedules.map((s) => ({
    id:          s.id,
    shortId:     s.shortId,
    schedule:    s.schedule,
    slug:        s.slug,
    title:       s.title,
    description: s.description ?? "",
    topics:      formatTopics(s.topics),
    tagDetails:  parseScheduleTagDetails(s.tagDetails),
    enrichment:  parseScheduleContent(s.richContent),
  }));

  return NextResponse.json({ schedules: formatted });
}

export async function POST(req: Request) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  const topics = Array.isArray(body.topics)
    ? body.topics.join(", ")
    : body.topics ?? "";

  const tagDetails = JSON.stringify(
    Array.isArray(body.tagDetails) ? body.tagDetails : []
  );

  const created = await prisma.$transaction(async (transaction) => {
    const schedule = await transaction.schedule.create({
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
      action: "SCHEDULE_CREATED",
      entityType: "Schedule",
      entityId: schedule.id,
      entityLabel: `${schedule.shortId} — ${schedule.title}`,
      changedFields: ["shortId", "schedule", "slug", "title", "description", "topics", "tagDetails"],
      idempotencyPayload: { shortId: body.shortId, schedule: body.schedule, slug: body.slug, title: body.title },
    });
    return schedule;
  });

  return NextResponse.json({
    schedule: {
      id:          created.id,
      shortId:     created.shortId,
      schedule:    created.schedule,
      slug:        created.slug,
      title:       created.title,
      description: created.description ?? "",
      topics:      formatTopics(created.topics),
      tagDetails:  parseScheduleTagDetails(created.tagDetails),
      enrichment:  parseScheduleContent(created.richContent),
    }
  }, { status: 201 });
}