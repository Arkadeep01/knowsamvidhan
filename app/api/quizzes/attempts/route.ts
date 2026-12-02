import { NextRequest, NextResponse } from "next/server";
import { getUserSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeQuizAttempt } from "@/lib/quiz-results";

export async function GET(request: NextRequest) {
  try {
    const session = await getUserSession();
    if (!session) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(searchParams.get("limit") ?? "20", 10) || 20));
    const where = { userId: session.id };
    const [total, attempts] = await Promise.all([
      prisma.userQuizAttempt.count({ where }),
      prisma.userQuizAttempt.findMany({
        where,
        orderBy: { submittedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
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
      }),
    ]);

    return NextResponse.json({
      attempts: attempts.map(serializeQuizAttempt),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("GET /api/quizzes/attempts error:", error);
    return NextResponse.json({ error: "Failed to fetch quiz attempts" }, { status: 500 });
  }
}
