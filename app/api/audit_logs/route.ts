import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { getActiveAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
type AuditScope = "IAM" | "SECURITY" | "DATABASE" | "CONTENT" | "SETTINGS" | "SYSTEM";
type AuditSeverity = "INFO" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

// ───────────────── TYPES ─────────────────

interface AuditLogResponse {
  id: string;
  time: string;
  actor: string;
  action: string;
  target: string;
  scope: AuditScope;
  severity: AuditSeverity;
}

interface TopActorResponse {
  name: string;
  value: number;
}


const HOURS_24 = 24 * 60 * 60 * 1000;

function formatTimeAgo(date: Date): string {
  const diff = Date.now() - new Date(date).getTime();

  const minutes = Math.floor(diff / (1000 * 60));

  if (minutes < 1) return "just now";

  if (minutes < 60) {
    return `${minutes} min ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hr ago`;
  }

  const days = Math.floor(hours / 24);

  return `${days} day ago`;
}


export async function GET(req: Request) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const parsedPage = Number(searchParams.get("page") ?? "1");
    const parsedLimit = Number(searchParams.get("limit") ?? "20");
    const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const limit = Number.isSafeInteger(parsedLimit) && parsedLimit > 0
      ? Math.min(parsedLimit, 100)
      : 20;
    const search = searchParams.get("search")?.trim() ?? "";
    const scope = searchParams.get("scope");
    const severity = searchParams.get("severity");
    const where: Prisma.AuditLogWhereInput = {};

    if (search) {
      where.OR = [
        { action: { contains: search } },
        { actorEmail: { contains: search } },
        { entityLabel: { contains: search } },
        { entityType: { contains: search } },
      ];
    }
    if (scope && ["IAM", "SECURITY", "DATABASE", "CONTENT", "SETTINGS", "SYSTEM"].includes(scope)) {
      where.scope = scope;
    }
    if (severity && ["INFO", "LOW", "MEDIUM", "HIGH", "CRITICAL"].includes(severity)) {
      where.severity = severity;
    }

    const now = new Date();

    const last24Hours = new Date(
      now.getTime() - HOURS_24
    );
    const last30Days = new Date(now.getTime() - 30 * 24 * HOURS_24);


    const [
      totalEvents24h,
      adminActions24h,
      roleChanges24h,
      dbModifications24h,
    ] = await Promise.all([
      prisma.auditLog.count({
        where: {
          createdAt: {
            gte: last24Hours,
          },
        },
      }),

      prisma.auditLog.count({
        where: {
          createdAt: {
            gte: last24Hours,
          },

          actorRole: "ADMIN",
        },
      }),

      prisma.auditLog.count({
        where: {
          createdAt: {
            gte: last24Hours,
          },

          action: {
            contains: "role",
          },
        },
      }),

      prisma.auditLog.count({
        where: {
          createdAt: {
            gte: last24Hours,
          },

          scope: "DATABASE",
        },
      }),
    ]);


    const [total, logsRaw] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          action: true,
          entityLabel: true,
          scope: true,
          severity: true,
          createdAt: true,
          actorEmail: true,
          actorName: true,
        },
      }),
    ]);

    const logs: AuditLogResponse[] = logsRaw.map(
      (log) => ({
        id: log.id,

        time: formatTimeAgo(log.createdAt),

        actor:
          log.actorName ||
          log.actorEmail ||
          "System",

        action: log.action,

        target:
          log.entityLabel ||
          "Unknown entity",

        scope: log.scope as AuditScope,

        severity: log.severity as AuditSeverity,
      })
    );


    const topActorsRaw = await prisma.auditLog.groupBy({
      by: ["actorEmail"],

      _count: {
        actorEmail: true,
      },

      where: {
        createdAt: { gte: last30Days },
        actorEmail: {
          not: null,
        },
      },

      orderBy: {
        _count: {
          actorEmail: "desc",
        },
      },

      take: 5,
    });

    const topActors: TopActorResponse[] =
      topActorsRaw.map((actor) => ({
        name: actor.actorEmail || "Unknown",

        value: actor._count.actorEmail,
      }));


    return NextResponse.json({
      success: true,

      metrics: {
        totalEvents24h,
        adminActions24h,
        roleChanges24h,
        dbModifications24h,
      },

      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
      },

      topActors,
    });
  } catch (error) {
    console.error(
      "GET /api/admin/audit-logs error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch audit logs",
      },
      {
        status: 500,
      }
    );
  }
}
