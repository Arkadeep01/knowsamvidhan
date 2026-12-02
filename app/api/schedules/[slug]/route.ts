import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseScheduleContent, parseScheduleTagDetails } from "@/lib/schedule-content";

function formatTopics(topics: string): string[] {
  return topics.split(",").map((t: string) => t.trim()).filter(Boolean);
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;

    const s = await prisma.schedule.findUnique({ where: { slug } });

    if (!s) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json({
      id:          s.id,
      shortId:     s.shortId,
      schedule:    s.schedule,
      slug:        s.slug,
      title:       s.title,
      description: s.description ?? "",
      topics:      formatTopics(s.topics),
      tagDetails:  parseScheduleTagDetails(s.tagDetails),
      enrichment:  parseScheduleContent(s.richContent),
    });
  } catch (error) {
    console.error("GET /api/schedules/[slug] error:", error);
    return NextResponse.json({ error: "Failed to fetch schedule" }, { status: 500 });
  }
}