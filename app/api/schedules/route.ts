import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseScheduleContent, parseScheduleTagDetails } from "@/lib/schedule-content";

function formatTopics(topics: string): string[] {
  return topics.split(",").map((t: string) => t.trim()).filter(Boolean);
}

export async function GET() {
  try {
    const schedules = await prisma.schedule.findMany({
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(schedules.map((s) => ({
      id:          s.id,
      shortId:     s.shortId,
      schedule:    s.schedule,
      slug:        s.slug,
      title:       s.title,
      description: s.description ?? "",
      topics:      formatTopics(s.topics),
      tagDetails:  parseScheduleTagDetails(s.tagDetails),
      enrichment:  parseScheduleContent(s.richContent),
    })));
  } catch (error) {
    console.error("GET /api/schedules error:", error);
    return NextResponse.json({ error: "Failed to fetch schedules" }, { status: 500 });
  }
}