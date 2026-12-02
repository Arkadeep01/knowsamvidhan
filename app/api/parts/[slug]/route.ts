import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sortArticles } from "@/lib/article-number-sort";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  const part = await prisma.part.findUnique({
    where: { id: slug },
    include: { articlesList: true },
  });

  if (!part) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    ...part,
    articles: part.articlesList.length,
    articlesList: sortArticles(part.articlesList),
  });
}