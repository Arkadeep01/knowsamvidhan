import fs from "node:fs";
import path from "node:path";
import envModule from "@next/env";
import { createClient } from "@libsql/client";

envModule.loadEnvConfig(process.cwd());

const apply = process.argv.includes("--apply");
const sourcePath = path.resolve(
  process.cwd(),
  "data/constitutional/schedule-enrichment.json",
);

async function main() {
  const enrichment = JSON.parse(fs.readFileSync(sourcePath, "utf8"));
  const entries = Object.entries(enrichment);
  if (entries.length !== 12) {
    throw new Error(`Expected enrichment for 12 schedules; found ${entries.length}.`);
  }

  const url = process.env.DATABASE_URL;
  const authToken = process.env.DATABASE_TOKEN;
  if (!url || !authToken) {
    throw new Error("DATABASE_URL and DATABASE_TOKEN must be configured.");
  }

  const client = createClient({ url, authToken });
  try {
    const records = [];
    for (const [slug, value] of entries) {
      const current = await client.execute({
        sql: 'SELECT "id", "richContent" FROM "Schedule" WHERE "slug" = ?',
        args: [slug],
      });
      if (current.rows.length !== 1) {
        throw new Error(`Schedule ${slug} must resolve to exactly one existing record.`);
      }
      records.push({
        id: String(current.rows[0].id),
        slug,
        content: JSON.stringify(value),
        current: current.rows[0].richContent == null ? null : String(current.rows[0].richContent),
      });
    }

    const changed = records.filter((record) => record.content !== record.current);
    console.log(
      JSON.stringify({
        mode: apply ? "apply" : "dry-run",
        sourceSchedules: records.length,
        alreadyEnriched: records.length - changed.length,
        recordsToUpdate: changed.length,
      }),
    );
    if (!apply) {
      console.log("Dry run complete. Re-run with --apply to backfill schedules.");
      return;
    }

    const transaction = await client.transaction("write");
    try {
      await transaction.batch(changed.map((record) => ({
          sql: 'UPDATE "Schedule" SET "richContent" = ?, "updatedAt" = CURRENT_TIMESTAMP WHERE "id" = ?',
          args: [record.content, record.id],
      })));
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    const verified = await client.execute(
      'SELECT "slug", "richContent" FROM "Schedule" ORDER BY "slug"',
    );
    const verifiedBySlug = new Map(
      verified.rows.map((row) => [String(row.slug), String(row.richContent ?? "")]),
    );
    const failures = entries
      .filter(([slug]) => {
        const stored = verifiedBySlug.get(slug);
        if (!stored) return true;
        const parsed = JSON.parse(stored);
        return (
          !Array.isArray(parsed.overview) ||
          !Array.isArray(parsed.topics) ||
          !Array.isArray(parsed.facts) ||
          !Array.isArray(parsed.sources) ||
          !Array.isArray(parsed.cardTags) ||
          !parsed.cardSummary
        );
      })
      .map(([slug]) => slug);
    if (failures.length > 0) {
      throw new Error(`Schedule enrichment verification failed for: ${failures.join(", ")}.`);
    }
    console.log(JSON.stringify({ verifiedEnrichedSchedules: entries.length }));
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error("Schedule backfill failed:", error.message);
  process.exitCode = 1;
});
