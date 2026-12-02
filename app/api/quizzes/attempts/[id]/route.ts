import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeQuizAttempt } from "@/lib/quiz-results";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getUserSession();
    if (!session) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    const { id } = await context.params;

    const attempt = await prisma.userQuizAttempt.findFirst({
      where: { id, userId: session.id },
      include: {
        quiz: {
          include: {
            questions: {
              orderBy: { order: "asc" },
              include: { options: { orderBy: { label: "asc" } } },
            },
          },
        },
        attemptAnswers: { include: { option: true } },
      },
    });
    if (!attempt) return NextResponse.json({ error: "Quiz attempt not found" }, { status: 404 });

    return NextResponse.json({ attempt: serializeQuizAttempt(attempt) });
  } catch (error) {
    console.error("GET /api/quizzes/attempts/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch quiz attempt" }, { status: 500 });
  }
}
