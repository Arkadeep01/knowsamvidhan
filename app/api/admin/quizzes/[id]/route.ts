import { NextRequest, NextResponse } from "next/server";
import { getActiveAdminSession } from "@/lib/admin-auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { prisma } from "@/lib/prisma";

type QuizQuestionInput = {
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  explanation?: string;
};

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const quiz = await prisma.quiz.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { order: "asc" },
          include: { options: { orderBy: { label: "asc" } } },
        },
      },
    });

    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    }

    const { questions, ...quizDetails } = quiz;
    return NextResponse.json({
      quiz: {
        ...quizDetails,
        questions: questions.map((question) => {
          const optionByLabel = new Map(
            question.options.map((option) => [option.label, option.text]),
          );
          return {
            ...question,
            optionA: optionByLabel.get("A") ?? question.optionA,
            optionB: optionByLabel.get("B") ?? question.optionB,
            optionC: optionByLabel.get("C") ?? question.optionC,
            optionD: optionByLabel.get("D") ?? question.optionD,
            correctAnswer:
              question.options.find((option) => option.isCorrect)?.label ??
              question.correctAnswer,
          };
        }),
      },
    });
  } catch (error) {
    console.error("[GET /api/admin/quizzes/[id]]", error);
    return NextResponse.json({ error: "Failed to fetch quiz" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      title?: string;
      level?: string;
      status?: string;
      questions?: QuizQuestionInput[];
    };

    const existing = await prisma.quiz.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    }

    if (body.questions) {
      const attempts = await prisma.userQuizAttempt.count({ where: { quizId: id } });
      if (attempts > 0) {
        return NextResponse.json(
          { error: "Quiz questions cannot be replaced after attempts have been submitted." },
          { status: 409 },
        );
      }
      for (const [index, question] of body.questions.entries()) {
        if (
          !question.questionText ||
          !question.optionA ||
          !question.optionB ||
          !question.optionC ||
          !question.optionD ||
          !["A", "B", "C", "D"].includes(question.correctAnswer)
        ) {
          return NextResponse.json(
            { error: `Question ${index + 1} has incomplete fields.` },
            { status: 400 },
          );
        }
      }
    }

    const quiz = await prisma.$transaction(async (transaction) => {
      if (body.questions) {
        await transaction.question.deleteMany({ where: { quizId: id } });
      }
      const updated = await transaction.quiz.update({
        where: { id },
        data: {
          ...(body.title && { title: body.title }),
          ...(body.level && { level: body.level }),
          ...(body.status && { status: body.status }),
          ...(body.questions && {
            questions: {
              create: body.questions.map((question, idx) => ({
                questionText: question.questionText,
                optionA: question.optionA,
                optionB: question.optionB,
                optionC: question.optionC,
                optionD: question.optionD,
                correctAnswer: question.correctAnswer,
                explanation: question.explanation || null,
                order: idx,
                options: {
                  create: [
                    { label: "A", text: question.optionA, isCorrect: question.correctAnswer === "A" },
                    { label: "B", text: question.optionB, isCorrect: question.correctAnswer === "B" },
                    { label: "C", text: question.optionC, isCorrect: question.correctAnswer === "C" },
                    { label: "D", text: question.optionD, isCorrect: question.correctAnswer === "D" },
                  ],
                },
              })),
            },
          }),
        },
        include: { _count: { select: { questions: true } } },
      });
      await recordAdminAudit(transaction, {
        actor: session,
        action: "QUIZ_UPDATED",
        entityType: "Quiz",
        entityId: updated.id,
        entityLabel: updated.title,
        changedFields: Object.keys(body),
        idempotencyPayload: body,
      });
      return updated;
    });

    return NextResponse.json({
      message: "Quiz updated successfully",
      quiz: {
        id: quiz.id,
        title: quiz.title,
        level: quiz.level,
        status: quiz.status,
        questionCount: quiz._count.questions,
      },
    });
  } catch (error) {
    console.error("[PUT /api/admin/quizzes/[id]]", error);
    return NextResponse.json({ error: "Failed to update quiz" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getActiveAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.quiz.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    }

    const attempts = await prisma.userQuizAttempt.count({ where: { quizId: id } });
    if (attempts > 0) {
      return NextResponse.json(
        { error: "Quizzes with submitted attempts cannot be deleted." },
        { status: 409 },
      );
    }

    await prisma.$transaction(async (transaction) => {
      await recordAdminAudit(transaction, {
        actor: session,
        action: "QUIZ_DELETED",
        entityType: "Quiz",
        entityId: existing.id,
        entityLabel: existing.title,
        changedFields: [],
        idempotencyPayload: { id: existing.id },
      });
      await transaction.quiz.delete({ where: { id } });
    });

    return NextResponse.json({ message: "Quiz deleted successfully" });
  } catch (error) {
    console.error("[DELETE /api/admin/quizzes/[id]]", error);
    return NextResponse.json({ error: "Failed to delete quiz" }, { status: 500 });
  }
}
