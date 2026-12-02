import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sanitizeInput, createSecurityMiddleware } from "@/lib/security";
import { recordSecurityAudit } from "@/lib/security-engine";
import { ordinalValue } from "@/lib/amendments/validation.mjs";
import { compareArticleNumbers } from "@/lib/article-number-sort";

const securityMiddleware = createSecurityMiddleware();

export async function GET(req: NextRequest) {
  const securityCheck = await securityMiddleware(req);
  if (securityCheck) return securityCheck;

  const { searchParams } = new URL(req.url);
  const qRaw = searchParams.get("q") ?? "";

  if (qRaw) {
    const qResult = sanitizeInput(qRaw);
    if (qResult.isThreat && qResult.threatType === "SQL_INJECTION") {
      const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || 
                        req.headers.get("x-real-ip") || "unknown";
      await recordSecurityAudit({
        action: "SQL_INJECTION_BLOCKED",
        description: `SQL injection in amendments search: ${qRaw.substring(0, 50)}`,
        severity: "HIGH",
        entityType: "API",
        entityId: "amendments",
        ipAddress,
        userAgent: req.headers.get("user-agent") || "unknown",
      });
      return NextResponse.json(
        { error: "Invalid search parameters" },
        { status: 400 }
      );
    }
  }

  try {
    const amendments = await prisma.amendment.findMany({
      include: {
        articleLinks: {
          include: { article: { select: { articleNumber: true } } },
        },
      },
    });
    amendments.sort((a, b) => {
      const ordinalDifference = ordinalValue(a.number) - ordinalValue(b.number);
      return ordinalDifference !== 0 ? ordinalDifference : a.year.localeCompare(b.year);
    });
    return NextResponse.json(amendments.map(({ articleLinks, ...amendment }) => ({
      ...amendment,
      relatedArticles: articleLinks
        .map((link) => link.article.articleNumber.replace(/^Article\s*/i, ""))
        .sort(compareArticleNumbers)
        .join(", "),
    })));
  } catch (error) {
    console.error("GET /api/amendments error:", error);
    return NextResponse.json({ error: "Failed to fetch amendments" }, { status: 500 });
  }
}