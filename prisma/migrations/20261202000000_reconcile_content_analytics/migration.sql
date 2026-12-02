-- Additive fields and indexes for constitutional status and idempotent analytics.

ALTER TABLE "Article" ADD COLUMN "legalStatus" TEXT;
ALTER TABLE "PageView" ADD COLUMN "eventKey" TEXT;
ALTER TABLE "AuditLog" ADD COLUMN "eventKey" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "PageView_eventKey_key"
  ON "PageView"("eventKey");
CREATE UNIQUE INDEX IF NOT EXISTS "AuditLog_eventKey_key"
  ON "AuditLog"("eventKey");

CREATE INDEX IF NOT EXISTS "Article_partId_idx"
  ON "Article"("partId");
CREATE INDEX IF NOT EXISTS "Session_createdAt_idx"
  ON "Session"("createdAt");
CREATE INDEX IF NOT EXISTS "Session_userId_createdAt_idx"
  ON "Session"("userId", "createdAt");
CREATE INDEX IF NOT EXISTS "PageView_visitedAt_idx"
  ON "PageView"("visitedAt");
CREATE INDEX IF NOT EXISTS "PageView_path_visitedAt_idx"
  ON "PageView"("path", "visitedAt");
CREATE INDEX IF NOT EXISTS "PageView_source_visitedAt_idx"
  ON "PageView"("source", "visitedAt");
CREATE INDEX IF NOT EXISTS "ChatMessage_createdAt_idx"
  ON "ChatMessage"("createdAt");
CREATE INDEX IF NOT EXISTS "ChatMessage_conversationId_createdAt_idx"
  ON "ChatMessage"("conversationId", "createdAt");
CREATE INDEX IF NOT EXISTS "AuditLog_createdAt_idx"
  ON "AuditLog"("createdAt");
CREATE INDEX IF NOT EXISTS "AuditLog_scope_createdAt_idx"
  ON "AuditLog"("scope", "createdAt");
CREATE INDEX IF NOT EXISTS "AuditLog_actorEmail_createdAt_idx"
  ON "AuditLog"("actorEmail", "createdAt");
