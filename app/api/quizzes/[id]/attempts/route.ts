import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeQuizAttempt } from "@/lib/quiz-results";

type AnswerInput = {
  questionId: string;
  selectedOption: number | null;
};

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getUserSession();
    if (!session) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

    const { id: quizId } = await context.params;
    const quiz = await prisma.quiz.findFirst({
      where: { id: quizId, status: "published" },
      include: {
        questions: {
          orderBy: { order: "asc" },
          include: { options: { orderBy: { label: "asc" } } },
        },
      },
    });
    if (!quiz) return NextResponse.json({ error: "Quiz not found" }, { status: 404 });

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
    }
    if (
      typeof body !== "object" ||
      body === null ||
      !("answers" in body) ||
      !Array.isArray(body.answers)
    ) {
      return NextResponse.json({ error: "Answers must be provided as an array" }, { status: 400 });
    }

    const submittedAnswers = body.answers as AnswerInput[];
    const questionIds = new Set(quiz.questions.map((question) => question.id));
    const submittedByQuestionId = new Map<string, number | null>();
    for (const answer of submittedAnswers) {
      if (
        !answer ||
        typeof answer.questionId !== "string" ||
        !questionIds.has(answer.questionId) ||
        submittedByQuestionId.has(answer.questionId) ||
        (answer.selectedOption !== null &&
          (!Number.isInteger(answer.selectedOption) ||
            answer.selectedOption < 0 ||
            answer.selectedOption > 3))
      ) {
        return NextResponse.json({ error: "Invalid quiz answer" }, { status: 400 });
      }
      submittedByQuestionId.set(answer.questionId, answer.selectedOption);
    }

    const evaluated = quiz.questions.map((question) => {
      const selectedOption = submittedByQuestionId.get(question.id) ?? null;
      const selected = selectedOption === null
        ? null
        : question.options.find((option) =>
            option.label === ["A", "B", "C", "D"][selectedOption],
          );
      if (selectedOption !== null && !selected) {
        throw new Error(`Question ${question.id} does not have the selected option.`);
      }
      return {
        question,
        selected,
        isCorrect: Boolean(selected?.isCorrect),
      };
    });
    const score = evaluated.filter((answer) => answer.isCorrect).length;
    const answersSnapshot = evaluated.map(({ question, selected }) => ({
      questionId: question.id,
      optionId: selected?.id ?? null,
    }));

    const attempt = await prisma.userQuizAttempt.create({
      data: {
        id: randomUUID(),
        userId: session.id,
        quizId: quiz.id,
        score,
        totalQ: quiz.questions.length,
        answers: JSON.stringify(answersSnapshot),
        attemptAnswers: {
          create: evaluated.map(({ question, selected, isCorrect }) => ({
            question: { connect: { id: question.id } },
            ...(selected ? { option: { connect: { id: selected.id } } } : {}),
            isCorrect,
          })),
        },
      },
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

    return NextResponse.json({ attempt: serializeQuizAttempt(attempt) }, { status: 201 });
  } catch (error) {
    console.error("POST /api/quizzes/[id]/attempts error:", error);
    return NextResponse.json({ error: "Failed to submit quiz" }, { status: 500 });
  }
}
