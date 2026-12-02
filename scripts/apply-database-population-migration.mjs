import fs from "node:fs";
import path from "node:path";
import envModule from "@next/env";
import { createClient } from "@libsql/client";

envModule.loadEnvConfig(process.cwd());

const apply = process.argv.includes("--apply");
const migrationPath = path.resolve(
  process.cwd(),
  "prisma/migrations/20261201000000_database_population/migration.sql",
);

async function main() {
  const url = process.env.DATABASE_URL;
  const authToken = process.env.DATABASE_TOKEN;
  if (!url || !authToken) {
    throw new Error("DATABASE_URL and DATABASE_TOKEN must be configured.");
  }

  const client = createClient({ url, authToken });
  try {
    const sql = fs.readFileSync(migrationPath, "utf8");
    const statements = sql
      .split(";")
      .map((statement) => statement.trim())
      .filter(Boolean);

    const quizColumns = await client.execute('PRAGMA table_info("Quiz")');
    const scheduleColumns = await client.execute('PRAGMA table_info("Schedule")');
    const existingQuizColumns = new Set(quizColumns.rows.map((row) => String(row.name)));
    const existingScheduleColumns = new Set(scheduleColumns.rows.map((row) => String(row.name)));

    const pending = statements.filter((statement) => {
      const alter = statement.match(/ALTER TABLE\s+"(Quiz|Schedule)"\s+ADD COLUMN\s+"([^"]+)"/i);
      if (!alter) return true;
      const columns = alter[1] === "Quiz" ? existingQuizColumns : existingScheduleColumns;
      return !columns.has(alter[2]);
    });

    console.log(`Migration statements pending: ${pending.length}`);
    if (!apply) {
      console.log("Dry run complete. Re-run with --apply to migrate the configured Turso database.");
      return;
    }

    const transaction = await client.transaction("write");
    try {
      await transaction.batch(pending);
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    const [optionCount, relationCount, attemptIndex] = await Promise.all([
      client.execute('SELECT COUNT(*) AS total FROM "QuestionOption"'),
      client.execute('SELECT COUNT(*) AS total FROM "AmendmentArticle"'),
      client.execute(
        `SELECT COUNT(*) AS total FROM sqlite_master
         WHERE type = 'index' AND name = 'UserQuizAttempt_userId_quizId_key'`,
      ),
    ]);
    if (Number(attemptIndex.rows[0].total) !== 0) {
      throw new Error("The old one-attempt-per-quiz unique index is still present.");
    }

    console.log(
      JSON.stringify({
        appliedStatements: pending.length,
        existingQuestionOptions: Number(optionCount.rows[0].total),
        existingAmendmentArticleLinks: Number(relationCount.rows[0].total),
        repeatedAttemptsEnabled: true,
      }),
    );
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error("Database population migration failed:", error.message);
  process.exitCode = 1;
});
