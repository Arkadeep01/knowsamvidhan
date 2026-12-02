-- Additive Turso/libSQL migration. Existing content and attempt rows are retained.

ALTER TABLE "Quiz" ADD COLUMN "slug" TEXT;
ALTER TABLE "Schedule" ADD COLUMN "richContent" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "Quiz_slug_key" ON "Quiz"("slug");
CREATE INDEX IF NOT EXISTS "Quiz_status_level_idx" ON "Quiz"("status", "level");

CREATE TABLE IF NOT EXISTS "QuestionOption" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "questionId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "QuestionOption_questionId_fkey"
      FOREIGN KEY ("questionId") REFERENCES "Question"("id")
      ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "QuestionOption_questionId_label_key"
  ON "QuestionOption"("questionId", "label");
CREATE INDEX IF NOT EXISTS "QuestionOption_questionId_idx"
  ON "QuestionOption"("questionId");

INSERT OR IGNORE INTO "QuestionOption" ("id", "questionId", "label", "text", "isCorrect")
SELECT "id" || '-A', "id", 'A', "optionA",
       CASE WHEN UPPER(TRIM("correctAnswer")) IN ('A', '0')
                  OR "correctAnswer" = "optionA" THEN 1 ELSE 0 END
FROM "Question";
INSERT OR IGNORE INTO "QuestionOption" ("id", "questionId", "label", "text", "isCorrect")
SELECT "id" || '-B', "id", 'B', "optionB",
       CASE WHEN UPPER(TRIM("correctAnswer")) IN ('B', '1')
                  OR "correctAnswer" = "optionB" THEN 1 ELSE 0 END
FROM "Question";
INSERT OR IGNORE INTO "QuestionOption" ("id", "questionId", "label", "text", "isCorrect")
SELECT "id" || '-C', "id", 'C', "optionC",
       CASE WHEN UPPER(TRIM("correctAnswer")) IN ('C', '2')
                  OR "correctAnswer" = "optionC" THEN 1 ELSE 0 END
FROM "Question";
INSERT OR IGNORE INTO "QuestionOption" ("id", "questionId", "label", "text", "isCorrect")
SELECT "id" || '-D', "id", 'D', "optionD",
       CASE WHEN UPPER(TRIM("correctAnswer")) IN ('D', '3')
                  OR "correctAnswer" = "optionD" THEN 1 ELSE 0 END
FROM "Question";

CREATE TABLE IF NOT EXISTS "UserQuizAnswer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "attemptId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "optionId" TEXT,
    "isCorrect" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "UserQuizAnswer_attemptId_fkey"
      FOREIGN KEY ("attemptId") REFERENCES "UserQuizAttempt"("id")
      ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "UserQuizAnswer_questionId_fkey"
      FOREIGN KEY ("questionId") REFERENCES "Question"("id")
      ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "UserQuizAnswer_optionId_fkey"
      FOREIGN KEY ("optionId") REFERENCES "QuestionOption"("id")
      ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "UserQuizAnswer_attemptId_questionId_key"
  ON "UserQuizAnswer"("attemptId", "questionId");
CREATE INDEX IF NOT EXISTS "UserQuizAnswer_questionId_idx"
  ON "UserQuizAnswer"("questionId");
CREATE INDEX IF NOT EXISTS "UserQuizAnswer_optionId_idx"
  ON "UserQuizAnswer"("optionId");

DROP INDEX IF EXISTS "UserQuizAttempt_userId_quizId_key";
CREATE INDEX IF NOT EXISTS "UserQuizAttempt_userId_submittedAt_idx"
  ON "UserQuizAttempt"("userId", "submittedAt");
CREATE INDEX IF NOT EXISTS "UserQuizAttempt_quizId_idx"
  ON "UserQuizAttempt"("quizId");

CREATE TABLE IF NOT EXISTS "AmendmentArticle" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "amendmentId" TEXT NOT NULL,
    "articleId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AmendmentArticle_amendmentId_fkey"
      FOREIGN KEY ("amendmentId") REFERENCES "Amendment"("id")
      ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AmendmentArticle_articleId_fkey"
      FOREIGN KEY ("articleId") REFERENCES "Article"("id")
      ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "AmendmentArticle_amendmentId_articleId_key"
  ON "AmendmentArticle"("amendmentId", "articleId");
CREATE INDEX IF NOT EXISTS "AmendmentArticle_articleId_idx"
  ON "AmendmentArticle"("articleId");

CREATE UNIQUE INDEX IF NOT EXISTS "Question_quizId_order_key"
  ON "Question"("quizId", "order");
