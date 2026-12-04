import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const DATABASE_CHECK_TIMEOUT_MS = 3_000;

export async function GET() {
  let timeout: ReturnType<typeof setTimeout> | undefined;

  try {
    await Promise.race([
      prisma.$queryRaw`SELECT 1`,
      new Promise<never>((_, reject) => {
        timeout = setTimeout(
          () => reject(new Error("Database health check timed out")),
          DATABASE_CHECK_TIMEOUT_MS
        );
      }),
    ]);

    return NextResponse.json(
      {
        status: "ok",
        service: "knowsamvidhan",
        checks: { database: "ok" },
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch {
    console.error("Health check database query failed");
    return NextResponse.json(
      {
        status: "error",
        service: "knowsamvidhan",
        checks: { database: "error" },
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}
