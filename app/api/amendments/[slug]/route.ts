import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeNumber } from "@/lib/amendments/validation.mjs";
import { compareArticleNumbers } from "@/lib/article-number-sort";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const number = normalizeNumber(slug);

    const amendment = await prisma.amendment.findFirst({
      where: {
        number: {
          equals: number,
        },
      },
      include: {
        articleLinks: {
          include: {
            article: {
              select: {
                id: true,
                articleNumber: true,
                title: true,
                shortSummary: true,
                tags: true,
              },
            },
          },
        },
      },
    });

    if (!amendment) {
      return NextResponse.json({ error: "Amendment not found" }, { status: 404 });
    }

    const { articleLinks, ...record } = amendment;
    return NextResponse.json({
      ...record,
      relatedArticles: articleLinks
        .map((link) => link.article.articleNumber.replace(/^Article\s*/i, ""))
        .sort(compareArticleNumbers)
        .join(", "),
      relatedArticleRecords: articleLinks
        .map((link) => link.article)
        .sort((left, right) =>
          compareArticleNumbers(left.articleNumber, right.articleNumber),
        ),
    });
  } catch (error) {
    console.error("GET /api/amendments/[slug] error:", error);
    return NextResponse.json({ error: "Failed to fetch amendment" }, { status: 500 });
  }
}
