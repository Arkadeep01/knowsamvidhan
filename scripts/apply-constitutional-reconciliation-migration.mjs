import fs from "node:fs";
import path from "node:path";
import envModule from "@next/env";
import { createClient } from "@libsql/client";

envModule.loadEnvConfig(process.cwd());

const apply = process.argv.includes("--apply");
const migrationPath = path.resolve(
  process.cwd(),
  "prisma/migrations/20261202000000_reconcile_content_analytics/migration.sql",
);

async function main() {
  const url = process.env.DATABASE_URL;
  const authToken = process.env.DATABASE_TOKEN;
  if (!url || !authToken) {
    throw new Error("DATABASE_URL and DATABASE_TOKEN must be configured.");
  }

  const client = createClient({ url, authToken });
  try {
    const migration = fs.readFileSync(migrationPath, "utf8");
    const statements = migration
      .split(";")
      .map((statement) => statement.trim())
      .filter(Boolean);
    const tableColumns = new Map();
    for (const table of ["Article", "PageView", "AuditLog"]) {
      const result = await client.execute(`PRAGMA table_info("${table}")`);
      tableColumns.set(table, new Set(result.rows.map((row) => String(row.name))));
    }
    const indexResult = await client.execute(
      "SELECT name FROM sqlite_master WHERE type = 'index'",
    );
    const existingIndexes = new Set(
      indexResult.rows.map((row) => String(row.name)),
    );

    const pending = statements.filter((statement) => {
      const alter = statement.match(
        /ALTER TABLE\s+"([^"]+)"\s+ADD COLUMN\s+"([^"]+)"/i,
      );
      if (alter) return !tableColumns.get(alter[1])?.has(alter[2]);

      const createIndex = statement.match(
        /CREATE(?:\s+UNIQUE)?\s+INDEX\s+IF NOT EXISTS\s+"([^"]+)"/i,
      );
      return !createIndex || !existingIndexes.has(createIndex[1]);
    });

    console.log(`Mode: ${apply ? "APPLY" : "DRY RUN"}`);
    console.log(`Migration statements pending: ${pending.length}`);
    if (!apply) {
      console.log("Dry run complete. No database writes were performed.");
      return;
    }

    if (pending.length > 0) {
      const transaction = await client.transaction("write");
      try {
        await transaction.batch(pending);
        await transaction.commit();
      } catch (error) {
        await transaction.rollback();
        throw error;
      }
    }

    const [articleColumns, pageViewIndexes, auditLogIndexes, foreignKeys] =
      await Promise.all([
        client.execute('PRAGMA table_info("Article")'),
        client.execute(
          `SELECT name FROM sqlite_master WHERE type = 'index' AND name LIKE 'PageView_%'`,
        ),
        client.execute(
          `SELECT name FROM sqlite_master WHERE type = 'index' AND name LIKE 'AuditLog_%'`,
        ),
        client.execute("PRAGMA foreign_key_check"),
      ]);
    const articleColumnNames = new Set(
      articleColumns.rows.map((row) => String(row.name)),
    );
    if (!articleColumnNames.has("legalStatus")) {
      throw new Error("Article.legalStatus was not added.");
    }
    if (!pageViewIndexes.rows.some((row) => row.name === "PageView_eventKey_key")) {
      throw new Error("PageView idempotency index was not created.");
    }
    if (!auditLogIndexes.rows.some((row) => row.name === "AuditLog_eventKey_key")) {
      throw new Error("AuditLog idempotency index was not created.");
    }
    if (foreignKeys.rows.length > 0) {
      throw new Error(`Foreign-key check found ${foreignKeys.rows.length} violations.`);
    }
    console.log(
      JSON.stringify({
        appliedStatements: pending.length,
        articleLegalStatus: true,
        pageViewIdempotency: true,
        auditLogIdempotency: true,
        foreignKeyViolations: 0,
      }),
    );
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error("Constitutional reconciliation migration failed:", error.message);
  process.exitCode = 1;
});
