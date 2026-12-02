import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const quiz = await prisma.quiz.findFirst({
      where: { id, status: "published" },
      include: {
        questions: {
          orderBy: { order: "asc" },
          include: { options: { orderBy: { label: "asc" } } },
        },
      },
    });

    if (!quiz) return NextResponse.json({ error: "Quiz not found" }, { status: 404 });

    return NextResponse.json({
      id: quiz.id,
      title: quiz.title,
      description: quiz.description ?? "",
      level: quiz.level,
      timeMinutes: quiz.timeMinutes,
      questions: quiz.questions.map((question) => ({
        id: question.id,
        questionText: question.questionText,
        explanation: question.explanation ?? "",
        options: question.options.map((option) => ({
          label: option.label,
          text: option.text,
        })),
      })),
    });
  } catch (error) {
    console.error("GET /api/quizzes/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch quiz" }, { status: 500 });
  }
}
