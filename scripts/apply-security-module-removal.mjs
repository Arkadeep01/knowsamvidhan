import fs from "node:fs";
import path from "node:path";
import envModule from "@next/env";
import { createClient } from "@libsql/client";

envModule.loadEnvConfig(process.cwd());

const apply = process.argv.includes("--apply");
const migrationPath = path.resolve(
  process.cwd(),
  "prisma/migrations/20261203010000_remove_security_module/migration.sql",
);

const securityTables = [
  "RateLimitEvent",
  "ThreatIntelligenceEvent",
  "DeviceTrust",
  "SecurityIncident",
  "SecurityRiskAssessment",
];

const sharedTables = [
  "AuditLog",
  "Alert",
  "AlertCategory",
  "AlertFrequencyMetric",
  "User",
  "Session",
  "Article",
  "Amendment",
];

async function tableNames(client) {
  const result = await client.execute(
    "SELECT name FROM sqlite_master WHERE type = 'table'",
  );
  return new Set(result.rows.map((row) => String(row.name)));
}

async function tableCounts(client) {
  const counts = {};
  for (const name of sharedTables) {
    try {
      const result = await client.execute(`SELECT COUNT(*) AS total FROM "${name}"`);
      counts[name] = Number(result.rows[0].total);
    } catch {
      counts[name] = "MISSING";
    }
  }
  return counts;
}

async function main() {
  const url = process.env.DATABASE_URL;
  const authToken = process.env.DATABASE_TOKEN;
  if (!url || !authToken) {
    throw new Error("DATABASE_URL and DATABASE_TOKEN must be configured.");
  }

  const client = createClient({ url, authToken });
  try {
    const beforeNames = await tableNames(client);
    const present = securityTables.filter((name) => beforeNames.has(name));
    const beforeCounts = await tableCounts(client);

    console.log(
      JSON.stringify({
        mode: apply ? "apply" : "dry-run",
        securityTablesPresent: present,
        sharedTableCountsBefore: beforeCounts,
      }),
    );

    if (present.length === 0) {
      console.log("Nothing to do: all Security module tables are already absent.");
      return;
    }
    if (!apply) {
      console.log("Dry run complete. Re-run with --apply to drop the Security module tables.");
      return;
    }

    const sql = fs.readFileSync(migrationPath, "utf8").trim();
    const statements = sql
      .split(";")
      .map((statement) => statement.trim())
      .filter(Boolean);
    const transaction = await client.transaction("write");
    try {
      for (const statement of statements) {
        await transaction.execute(statement);
      }
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    const afterNames = await tableNames(client);
    const stillPresent = securityTables.filter((name) => afterNames.has(name));
    const afterCounts = await tableCounts(client);

    if (stillPresent.length > 0) {
      throw new Error(`Migration finished but these tables remain: ${stillPresent.join(", ")}`);
    }
    if (JSON.stringify(beforeCounts) !== JSON.stringify(afterCounts)) {
      throw new Error("Shared table counts changed during Security module removal.");
    }

    console.log(
      JSON.stringify({
        applied: true,
        droppedTables: present,
        securityTablesRemaining: stillPresent,
        sharedTableCountsAfter: afterCounts,
      }),
    );
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error("Security module removal migration failed:", error.message);
  process.exitCode = 1;
});
