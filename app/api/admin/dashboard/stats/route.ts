import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const [
      users,
      articles,
      featuredArticles,
      amendments,
      quizzes,
      publishedQuizzes,
      questions,
      schedules,
      parts,
      clauses,
      quizAttempts,
    ] = await Promise.all([
      prisma.user.count({ where: { isDeleted: false } }),
      prisma.article.count(),
      prisma.article.count({ where: { featured: true } }),
      prisma.amendment.count(),
      prisma.quiz.count(),
      prisma.quiz.count({ where: { status: "published" } }),
      prisma.question.count(),
      prisma.schedule.count(),
      prisma.part.count(),
      prisma.clause.count(),
      prisma.userQuizAttempt.count(),
    ]);

    return NextResponse.json({
      users,
      articles,
      featuredArticles,
      amendments,
      quizzes,
      publishedQuizzes,
      questions,
      schedules,
      parts,
      clauses,
      quizAttempts,
    });
  } catch (error) {
    console.error("GET /api/admin/dashboard/stats error:", error);
    return NextResponse.json({ error: "Failed to fetch dashboard statistics" }, { status: 500 });
  }
}
