import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid page-view data" }, { status: 400 });
  }

  const fields = body as Record<string, unknown>;
  if (
    typeof fields.eventKey !== "string" ||
    !/^[0-9a-f-]{36}$/i.test(fields.eventKey) ||
    typeof fields.path !== "string" ||
    !fields.path.startsWith("/") ||
    fields.path.startsWith("//") ||
    fields.path.length > 500 ||
    typeof fields.source !== "string" ||
    fields.source.length > 255
  ) {
    return NextResponse.json({ error: "Invalid page-view data" }, { status: 400 });
  }

  await prisma.pageView.upsert({
    where: { eventKey: fields.eventKey },
    update: {},
    create: {
      eventKey: fields.eventKey,
      path: fields.path,
      source: fields.source,
    },
  });

  return NextResponse.json({ recorded: true });
}
