import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const quizzes = await prisma.quiz.findMany({
      where: { status: "published" },
      orderBy: [{ level: "asc" }, { title: "asc" }],
      include: { _count: { select: { questions: true } } },
    });

    return NextResponse.json({
      quizzes: quizzes.map((quiz) => ({
        id: quiz.id,
        title: quiz.title,
        description: quiz.description ?? "",
        level: quiz.level,
        timeMinutes: quiz.timeMinutes,
        questionCount: quiz._count.questions,
      })),
    });
  } catch (error) {
    console.error("GET /api/quizzes error:", error);
    return NextResponse.json({ error: "Failed to fetch quizzes" }, { status: 500 });
  }
}
