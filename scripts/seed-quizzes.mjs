import fs from "node:fs";
import path from "node:path";
import envModule from "@next/env";
import { createClient } from "@libsql/client";

envModule.loadEnvConfig(process.cwd());

const apply = process.argv.includes("--apply");
const sourcePath = path.resolve(process.cwd(), "data/quizzes.json");

function validateSource(quizzes) {
  if (!Array.isArray(quizzes) || quizzes.length !== 6) {
    throw new Error("Quiz seed must contain exactly six quizzes.");
  }
  const slugs = new Set();
  let totalQuestions = 0;
  for (const quiz of quizzes) {
    if (!quiz.slug || slugs.has(quiz.slug) || !Array.isArray(quiz.questions)) {
      throw new Error(`Invalid or duplicate quiz seed entry: ${quiz.slug}`);
    }
    slugs.add(quiz.slug);
    if (!quiz.title || !quiz.level || !Number.isInteger(quiz.timeMinutes)) {
      throw new Error(`Quiz metadata is incomplete: ${quiz.slug}`);
    }
    for (const question of quiz.questions) {
      if (
        !question.questionText ||
        !Array.isArray(question.options) ||
        question.options.length !== 4 ||
        !Number.isInteger(question.correctOption) ||
        question.correctOption < 0 ||
        question.correctOption > 3
      ) {
        throw new Error(`Invalid question in quiz ${quiz.slug}.`);
      }
      totalQuestions += 1;
    }
  }
  if (totalQuestions !== 90) {
    throw new Error(`Quiz seed contains ${totalQuestions} questions instead of 90.`);
  }
}

async function main() {
  const quizzes = JSON.parse(fs.readFileSync(sourcePath, "utf8"));
  validateSource(quizzes);

  const url = process.env.DATABASE_URL;
  const authToken = process.env.DATABASE_TOKEN;
  if (!url || !authToken) {
    throw new Error("DATABASE_URL and DATABASE_TOKEN must be configured.");
  }

  const client = createClient({ url, authToken });
  try {
    const existing = await client.execute(
      'SELECT COUNT(*) AS total FROM "Quiz" WHERE "slug" IS NOT NULL',
    );
    console.log(
      JSON.stringify({
        mode: apply ? "apply" : "dry-run",
        sourceQuizzes: quizzes.length,
        sourceQuestions: 90,
        alreadySeededQuizzes: Number(existing.rows[0].total),
      }),
    );
    if (!apply) {
      console.log("Dry run complete. Re-run with --apply to seed quizzes.");
      return;
    }

    const slugs = quizzes.map((quiz) => quiz.slug);
    const existingRows = await client.execute({
      sql: `SELECT "id", "slug" FROM "Quiz" WHERE "slug" IN (${slugs.map(() => "?").join(", ")})`,
      args: slugs,
    });
    const quizIds = new Map(
      existingRows.rows.map((row) => [String(row.slug), String(row.id)]),
    );
    const transaction = await client.transaction("write");
    try {
      const statements = [];
      const now = new Date().toISOString();
      for (const quiz of quizzes) {
        const quizId = quizIds.get(quiz.slug) ?? `seeded-${quiz.slug}`;
        quizIds.set(quiz.slug, quizId);
        statements.push({
          sql: `INSERT INTO "Quiz"
                  ("id", "slug", "title", "level", "status", "description", "timeMinutes", "createdAt", "updatedAt")
                VALUES (?, ?, ?, ?, 'published', ?, ?, ?, ?)
                ON CONFLICT("slug") DO UPDATE SET
                  "title" = excluded."title",
                  "level" = excluded."level",
                  "status" = 'published',
                  "description" = excluded."description",
                  "timeMinutes" = excluded."timeMinutes",
                  "updatedAt" = excluded."updatedAt"`,
          args: [
            quizId,
            quiz.slug,
            quiz.title,
            quiz.level,
            quiz.description,
            quiz.timeMinutes,
            now,
            now,
          ],
        });

        for (let index = 0; index < quiz.questions.length; index += 1) {
          const question = quiz.questions[index];
          const questionId = `seeded-${quiz.slug}-q${index + 1}`;
          const labels = ["A", "B", "C", "D"];
          statements.push({
            sql: `INSERT INTO "Question"
                    ("id", "questionText", "optionA", "optionB", "optionC", "optionD",
                     "correctAnswer", "explanation", "order", "createdAt", "quizId")
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                  ON CONFLICT("id") DO UPDATE SET
                    "questionText" = excluded."questionText",
                    "optionA" = excluded."optionA",
                    "optionB" = excluded."optionB",
                    "optionC" = excluded."optionC",
                    "optionD" = excluded."optionD",
                    "correctAnswer" = excluded."correctAnswer",
                    "explanation" = excluded."explanation",
                    "order" = excluded."order",
                    "quizId" = excluded."quizId"`,
            args: [
              questionId,
              question.questionText,
              ...question.options,
              labels[question.correctOption],
              question.explanation,
              question.order,
              now,
              quizId,
            ],
          });

          for (let optionIndex = 0; optionIndex < labels.length; optionIndex += 1) {
            const label = labels[optionIndex];
            statements.push({
              sql: `INSERT INTO "QuestionOption"
                      ("id", "questionId", "label", "text", "isCorrect")
                    VALUES (?, ?, ?, ?, ?)
                    ON CONFLICT("questionId", "label") DO UPDATE SET
                      "text" = excluded."text",
                      "isCorrect" = excluded."isCorrect"`,
              args: [
                `${questionId}-${label}`,
                questionId,
                label,
                question.options[optionIndex],
                optionIndex === question.correctOption,
              ],
            });
          }
        }
      }
      await transaction.batch(statements);
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    const verified = await client.execute(
      `SELECT COUNT(DISTINCT q."id") AS questions,
              COUNT(DISTINCT z."id") AS quizzes,
              COUNT(o."id") AS options
       FROM "Quiz" z
       LEFT JOIN "Question" q ON q."quizId" = z."id"
       LEFT JOIN "QuestionOption" o ON o."questionId" = q."id"
       WHERE z."slug" IS NOT NULL`,
    );
    const row = verified.rows[0];
    if (Number(row.quizzes) !== 6 || Number(row.questions) !== 90 || Number(row.options) !== 360) {
      throw new Error(
        `Post-seed verification failed: ${row.quizzes} quizzes, ${row.questions} questions, ${row.options} options.`,
      );
    }
    console.log(
      JSON.stringify({
        verifiedQuizzes: Number(row.quizzes),
        verifiedQuestions: Number(row.questions),
        verifiedOptions: Number(row.options),
      }),
    );
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error("Quiz seed failed:", error.message);
  process.exitCode = 1;
});
