import fs from "node:fs";
import path from "node:path";
import envModule from "@next/env";
import { createClient } from "@libsql/client";

envModule.loadEnvConfig(process.cwd());

const apply = process.argv.includes("--apply");
const migrationPath = path.resolve(
  process.cwd(),
  "prisma/migrations/20261203000000_remove_amendment_why_it_matters/migration.sql",
);

async function main() {
  const url = process.env.DATABASE_URL;
  const authToken = process.env.DATABASE_TOKEN;
  if (!url || !authToken) {
    throw new Error("DATABASE_URL and DATABASE_TOKEN must be configured.");
  }

  const client = createClient({ url, authToken });
  try {
    const columns = await client.execute('PRAGMA table_info("Amendment")');
    const hasColumn = columns.rows.some((row) => String(row.name) === "whyItMatters");
    const before = await client.execute('SELECT COUNT(*) AS total FROM "Amendment"');

    console.log(
      JSON.stringify({
        mode: apply ? "apply" : "dry-run",
        amendmentWhyItMattersColumnPresent: hasColumn,
        amendmentRecords: Number(before.rows[0].total),
      }),
    );

    if (!hasColumn) {
      console.log("Nothing to do: the whyItMatters column is already absent.");
      return;
    }
    if (!apply) {
      console.log("Dry run complete. Re-run with --apply to drop the column.");
      return;
    }

    const sql = fs.readFileSync(migrationPath, "utf8").trim();
    const transaction = await client.transaction("write");
    try {
      await transaction.execute(sql);
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    const afterColumns = await client.execute('PRAGMA table_info("Amendment")');
    const stillPresent = afterColumns.rows.some((row) => String(row.name) === "whyItMatters");
    const after = await client.execute('SELECT COUNT(*) AS total FROM "Amendment"');
    const afterCount = Number(after.rows[0].total);

    if (stillPresent) {
      throw new Error("Migration finished but the whyItMatters column is still present.");
    }
    if (afterCount !== Number(before.rows[0].total)) {
      throw new Error(
        `Amendment record count changed during migration (${before.rows[0].total} -> ${afterCount}).`,
      );
    }

    console.log(
      JSON.stringify({
        applied: true,
        amendmentWhyItMattersColumnPresent: stillPresent,
        amendmentRecords: afterCount,
      }),
    );
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error("Amendment whyItMatters removal migration failed:", error.message);
  process.exitCode = 1;
});
