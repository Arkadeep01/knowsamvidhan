import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import envModule from "@next/env";
import { createClient } from "@libsql/client";
import { validateManifestRecord } from "../lib/amendments/validation.mjs";

envModule.loadEnvConfig(process.cwd());

const apply = process.argv.includes("--apply");
const manifestPath = path.resolve(
  process.cwd(),
  "data/amendments/verified-amendments.json",
);

function articleKey(value) {
  return String(value)
    .replace(/^article\s*/i, "")
    .replace(/[\s-]/g, "")
    .toUpperCase();
}

function articleSlug(articleNumber) {
  return `article-${String(articleNumber)
    .replace(/^article\s*/i, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;
}

async function main() {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  if (!Array.isArray(manifest) || manifest.length !== 106) {
    throw new Error("The verified amendment manifest must contain 106 records.");
  }
  const validated = manifest.map((record) => {
    const result = validateManifestRecord(record);
    if (!result.ok || !result.value) {
      throw new Error(`Invalid amendment ${record?.number}: ${(result.errors ?? []).join("; ")}`);
    }
    return result.value;
  });
  if (new Set(validated.map((record) => record.number)).size !== validated.length) {
    throw new Error("The verified amendment manifest contains duplicate numbers.");
  }

  const url = process.env.DATABASE_URL;
  const authToken = process.env.DATABASE_TOKEN;
  if (!url || !authToken) {
    throw new Error("DATABASE_URL and DATABASE_TOKEN must be configured.");
  }

  const client = createClient({ url, authToken });
  try {
    const [amendmentRows, articleRows, existingLinkRows] = await Promise.all([
      client.execute('SELECT "id", "number" FROM "Amendment"'),
      client.execute('SELECT "id", "articleNumber" FROM "Article"'),
      client.execute('SELECT "amendmentId", "articleId" FROM "AmendmentArticle"'),
    ]);

    const amendmentByNumber = new Map(
      amendmentRows.rows.map((row) => [String(row.number), row]),
    );
    const articleByKey = new Map();
    const articleNumberById = new Map();
    const ambiguousArticles = new Set();
    for (const row of articleRows.rows) {
      const key = articleKey(row.articleNumber);
      articleNumberById.set(String(row.id), String(row.articleNumber));
      if (articleByKey.has(key)) ambiguousArticles.add(key);
      else articleByKey.set(key, row);
    }
    for (const key of ambiguousArticles) articleByKey.delete(key);
    const existingLinksByAmendment = new Map();
    const existingLinkKeys = new Set();
    for (const row of existingLinkRows.rows) {
      const amendmentId = String(row.amendmentId);
      const articleId = String(row.articleId);
      const articleIds = existingLinksByAmendment.get(amendmentId) ?? new Set();
      articleIds.add(articleId);
      existingLinksByAmendment.set(amendmentId, articleIds);
      existingLinkKeys.add(`${amendmentId}:${articleId}`);
    }
    const missingAmendments = validated
      .filter((record) => !amendmentByNumber.has(record.number))
      .map((record) => record.number);
    if (missingAmendments.length > 0) {
      throw new Error(`Amendment records are missing: ${missingAmendments.join(", ")}.`);
    }

    const plans = validated.map((record) => {
      const refs = [...new Set(record.referencedArticles.map(String))];
      const linked = [];
      const unresolved = [];
      for (const reference of refs) {
        const key = articleKey(reference);
        const article = articleByKey.get(key);
        if (article) linked.push({ reference, article });
        else unresolved.push(reference);
      }
      return {
        record,
        amendment: amendmentByNumber.get(record.number),
        linked,
        unresolved,
      };
    });
    const unresolved = [...new Set(plans.flatMap((plan) => plan.unresolved))].sort();
    console.log(
      JSON.stringify({
        mode: apply ? "apply" : "dry-run",
        manifestAmendmentsChecked: validated.length,
        manifestReferenceOccurrences: validated.reduce(
          (total, record) => total + record.referencedArticles.length,
          0,
        ),
        validAmendmentArticleLinks: plans.reduce(
          (total, plan) => total + plan.linked.length,
          0,
        ),
        newLinksToAdd: plans.reduce(
          (total, plan) =>
            total + plan.linked.filter(
              (entry) => !existingLinkKeys.has(`${plan.amendment.id}:${entry.article.id}`),
            ).length,
          0,
        ),
        existingLinksPreserved: existingLinkRows.rows.length,
        unresolvedArticleNumbers: unresolved,
        ambiguousArticleKeys: [...ambiguousArticles].sort(),
      }),
    );
    if (ambiguousArticles.size > 0) {
      throw new Error("Ambiguous normalized article numbers must be resolved before backfill.");
    }
    if (!apply) {
      console.log("Dry run complete. Re-run with --apply to update amendment links.");
      return;
    }

    const transaction = await client.transaction("write");
    try {
      const statements = [];
      for (const plan of plans) {
        const amendmentId = String(plan.amendment.id);
        for (const { article } of plan.linked) {
          statements.push({
            sql: `INSERT OR IGNORE INTO "AmendmentArticle"
                    ("id", "amendmentId", "articleId")
                  VALUES (?, ?, ?)`,
            args: [randomUUID(), amendmentId, String(article.id)],
          });
        }

        const allArticleIds = new Set(existingLinksByAmendment.get(amendmentId) ?? []);
        for (const { article } of plan.linked) allArticleIds.add(String(article.id));
        const relatedArticles = [...allArticleIds]
          .map((articleId) => articleNumberById.get(articleId))
          .filter((articleNumber) => articleNumber !== undefined)
          .map(articleSlug)
          .sort();
        statements.push({
          sql: 'UPDATE "Amendment" SET "relatedArticles" = ?, "updatedAt" = CURRENT_TIMESTAMP WHERE "id" = ?',
          args: [relatedArticles.join(", "), amendmentId],
        });
      }
      await transaction.batch(statements);
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    const [linkCount, linkedAmendments, brokenLinks, actualLinks] = await Promise.all([
      client.execute('SELECT COUNT(*) AS total FROM "AmendmentArticle"'),
      client.execute('SELECT COUNT(DISTINCT "amendmentId") AS total FROM "AmendmentArticle"'),
      client.execute(
        `SELECT COUNT(*) AS total FROM "AmendmentArticle" aa
         LEFT JOIN "Amendment" a ON a."id" = aa."amendmentId"
         LEFT JOIN "Article" r ON r."id" = aa."articleId"
         WHERE a."id" IS NULL OR r."id" IS NULL`,
      ),
      client.execute(
        'SELECT "amendmentId", "articleId" FROM "AmendmentArticle"',
      ),
    ]);
    const expectedLinks = new Set(
      plans.flatMap((plan) =>
        plan.linked.map((entry) => `${plan.amendment.id}:${entry.article.id}`),
      ),
    );
    const actualLinkKeys = new Set(
      actualLinks.rows.map((row) => `${row.amendmentId}:${row.articleId}`),
    );
    if (
      Number(brokenLinks.rows[0].total) !== 0 ||
      [...expectedLinks].some((link) => !actualLinkKeys.has(link))
    ) {
      throw new Error("Post-backfill amendment relationship verification failed.");
    }
    console.log(
      JSON.stringify({
        verifiedAmendments: validated.length,
        verifiedLinks: Number(linkCount.rows[0].total),
        manifestLinksExpected: expectedLinks.size,
        additionalLinksPreserved: Number(linkCount.rows[0].total) - expectedLinks.size,
        amendmentsWithAtLeastOneVerifiedLink: Number(linkedAmendments.rows[0].total),
        brokenLinks: Number(brokenLinks.rows[0].total),
        amendmentsWithoutVerifiedArticleRefs: validated.length - Number(linkedAmendments.rows[0].total),
      }),
    );
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error("Amendment relationship backfill failed:", error.message);
  process.exitCode = 1;
});
