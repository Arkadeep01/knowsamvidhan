import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import envModule from "@next/env";
import { createClient } from "@libsql/client";

envModule.loadEnvConfig(process.cwd());

const apply = process.argv.includes("--apply");
const base = path.resolve(process.cwd(), "data/constitutional");
const targetNumbers = new Set([
  "11",
  "239",
  "239A",
  "31C",
  "31D",
  "239AA",
  "239AB",
  "243Z",
  ..."ABCDEFGHIJKLMNOPQRST".split("").map((suffix) => `243Z${suffix}`),
  "272",
  "362",
  "351",
  "371I",
]);

function read(name) {
  return JSON.parse(fs.readFileSync(path.join(base, name), "utf8"));
}

function numberOf(articleNumber) {
  return String(articleNumber).replace(/^Article\s+/i, "").toUpperCase();
}

function same(left, right) {
  return String(left ?? "") === String(right ?? "");
}

function validate(articles, parts) {
  const errors = [];
  const articleNumbers = new Set(articles.map((article) => article.articleNumber));
  if (articleNumbers.size !== articles.length) errors.push("Duplicate Article numbers in source.");
  for (const suffix of "ABCDEFGHIJKLMNOPQRST") {
    if (!articleNumbers.has(`Article 243Z${suffix}`)) {
      errors.push(`Missing Article 243Z${suffix} in source.`);
    }
  }
  const article243z = articles.find((article) => article.articleNumber === "Article 243Z");
  if (/243ZA\s+Elections to the Municipalities\./i.test(article243z?.officialText || "")) {
    errors.push("Article 243Z still contains the Article 243ZA heading.");
  }
  const article31c = articles.find((article) => article.articleNumber === "Article 31C");
  const article31d = articles.find((article) => article.articleNumber === "Article 31D");
  if (!article31c || /\b31D\./i.test(article31c.title)) errors.push("Article 31C title is contaminated by Article 31D.");
  if (article31d?.legalStatus !== "OMITTED" || article31d.officialText !== "Omitted.") {
    errors.push("Article 31D must be represented as omitted.");
  }
  if (!parts.some((part) => part.partNumber === "Part IXA")) errors.push("Part IXA is missing from source.");
  if (!parts.some((part) => part.partNumber === "Part IXB")) errors.push("Part IXB is missing from source.");
  return errors;
}

function articleChanged(source, current, partId) {
  return !current ||
    !same(current.title, source.title) ||
    !same(current.shortSummary, source.shortSummary) ||
    !same(current.officialText, source.officialText) ||
    !same(current.simpleExplanation, source.simpleExplanation) ||
    !same(current.example, source.example) ||
    !same(current.tags, source.tags) ||
    Number(current.featured) !== Number(Boolean(source.featured)) ||
    !same(current.partId, partId) ||
    !same(current.legalStatus, source.legalStatus);
}

async function main() {
  const articles = read("articles.json");
  const parts = read("parts.json");
  const errors = validate(articles, parts);
  if (errors.length > 0) throw new Error(errors.join("\n"));

  const url = process.env.DATABASE_URL;
  const authToken = process.env.DATABASE_TOKEN;
  if (!url || !authToken) throw new Error("DATABASE_URL and DATABASE_TOKEN must be configured.");

  const targets = articles.filter((article) => targetNumbers.has(numberOf(article.articleNumber)));
  const targetParts = parts.filter((part) => ["Part IXA", "Part IXB"].includes(part.partNumber));
  const client = createClient({ url, authToken });
  try {
    const [existingParts, existingArticles, beforeCounts, corruptedClauses] = await Promise.all([
      client.execute('SELECT id, partNumber, title, range, articles, description FROM "Part"'),
      client.execute('SELECT id, articleNumber, title, shortSummary, officialText, simpleExplanation, example, tags, featured, partId, legalStatus FROM "Article"'),
      client.execute('SELECT (SELECT COUNT(*) FROM "Article") AS articles, (SELECT COUNT(*) FROM "Part") AS parts, (SELECT COUNT(*) FROM "Clause") AS clauses'),
      client.execute('SELECT COUNT(*) AS total FROM "Clause" WHERE articleId = (SELECT id FROM "Article" WHERE articleNumber = \'Article 243Z\')'),
    ]);

    const partByNumber = new Map(existingParts.rows.map((row) => [String(row.partNumber), row]));
    const partIdByNumber = new Map(existingParts.rows.map((row) => [String(row.partNumber), String(row.id)]));
    const articleByNumber = new Map(existingArticles.rows.map((row) => [String(row.articleNumber), row]));
    const partPlan = targetParts.reduce(
      (plan, part) => {
        const current = partByNumber.get(part.partNumber);
        if (!current) {
          plan.inserts += 1;
          plan.inserted.push(part.partNumber);
        }
        else if (
          !same(current.title, part.title) ||
          !same(current.range, part.range) ||
          !same(current.description, part.description) ||
          Number(current.articles) !== part.articles
        ) {
          plan.updates += 1;
          plan.updated.push(part.partNumber);
        }
        else plan.unchanged += 1;
        return plan;
      },
      { inserts: 0, updates: 0, unchanged: 0, inserted: [], updated: [] },
    );
    const articlePlan = targets.reduce(
      (plan, article) => {
        const current = articleByNumber.get(article.articleNumber);
        const partId = partIdByNumber.get(article.partNumber);
        if (!partId && article.partNumber !== "Part IXB") {
          throw new Error(`Missing database Part ${article.partNumber} for ${article.articleNumber}.`);
        }
        if (!current) {
          plan.inserts += 1;
          plan.inserted.push(article.articleNumber);
        }
        else if (articleChanged(article, current, partId || "")) {
          plan.updates += 1;
          plan.updated.push(article.articleNumber);
        }
        else plan.unchanged += 1;
        return plan;
      },
      { inserts: 0, updates: 0, unchanged: 0, inserted: [], updated: [] },
    );
    const targetedClauses = targets.reduce((total, article) => total + article.clauses.length, 0);

    console.log(`Mode: ${apply ? "APPLY" : "DRY RUN"}`);
    console.log(`Articles: ${articlePlan.inserts + articlePlan.updates + articlePlan.unchanged} targeted (insert ${articlePlan.inserts}, update ${articlePlan.updates}, unchanged ${articlePlan.unchanged})`);
    if (articlePlan.inserted.length) console.log(`Article inserts: ${articlePlan.inserted.join(", ")}`);
    if (articlePlan.updated.length) console.log(`Article updates: ${articlePlan.updated.join(", ")}`);
    console.log(`Parts IXA/IXB: insert ${partPlan.inserts}, update ${partPlan.updates}, unchanged ${partPlan.unchanged}`);
    if (partPlan.inserted.length) console.log(`Part inserts: ${partPlan.inserted.join(", ")}`);
    if (partPlan.updated.length) console.log(`Part updates: ${partPlan.updated.join(", ")}`);
    console.log(`Clauses to upsert: ${targetedClauses}; Article 243Z clauses to replace: ${Number(corruptedClauses.rows[0].total)}`);
    console.log(`Before: Articles ${Number(beforeCounts.rows[0].articles)}, Parts ${Number(beforeCounts.rows[0].parts)}, Clauses ${Number(beforeCounts.rows[0].clauses)}`);

    if (!apply) {
      console.log("Dry run complete. No database writes were performed.");
      return;
    }

    const transaction = await client.transaction("write");
    try {
      for (const part of targetParts) {
        await transaction.execute({
          sql: 'INSERT INTO "Part" (id, partNumber, title, range, articles, description, createdAt) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP) ON CONFLICT("partNumber") DO UPDATE SET title = excluded.title, range = excluded.range, articles = excluded.articles, description = excluded.description RETURNING id',
          args: [randomUUID(), part.partNumber, part.title, part.range, part.articles, part.description],
        });
      }

      const currentParts = await transaction.execute('SELECT id, partNumber FROM "Part"');
      const idsByPart = new Map(currentParts.rows.map((row) => [String(row.partNumber), String(row.id)]));
      for (const article of targets) {
        const partId = idsByPart.get(article.partNumber);
        if (!partId) throw new Error(`Missing database Part ${article.partNumber} for ${article.articleNumber}.`);
        await transaction.execute({
          sql: 'INSERT INTO "Article" (id, articleNumber, title, shortSummary, officialText, simpleExplanation, example, tags, featured, partId, legalStatus, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP) ON CONFLICT("articleNumber") DO UPDATE SET title = excluded.title, shortSummary = excluded.shortSummary, officialText = excluded.officialText, simpleExplanation = excluded.simpleExplanation, example = excluded.example, tags = excluded.tags, featured = excluded.featured, partId = excluded.partId, legalStatus = excluded.legalStatus',
          args: [
            randomUUID(),
            article.articleNumber,
            article.title,
            article.shortSummary,
            article.officialText,
            article.simpleExplanation,
            article.example,
            article.tags,
            article.featured ? 1 : 0,
            partId,
            article.legalStatus ?? null,
          ],
        });
      }

      const articleIds = await transaction.execute('SELECT id, articleNumber FROM "Article"');
      const idsByArticle = new Map(articleIds.rows.map((row) => [String(row.articleNumber), String(row.id)]));
      const article243zId = idsByArticle.get("Article 243Z");
      if (!article243zId) throw new Error("Article 243Z disappeared during reconciliation.");
      await transaction.execute({
        sql: 'DELETE FROM "Clause" WHERE articleId = ?',
        args: [article243zId],
      });

      for (const article of targets) {
        const articleId = idsByArticle.get(article.articleNumber);
        if (!articleId) throw new Error(`Missing Article ${article.articleNumber} after upsert.`);
        for (const clause of article.clauses) {
          await transaction.execute({
            sql: 'INSERT INTO "Clause" (id, articleId, clauseNumber, text, createdAt) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP) ON CONFLICT("articleId", "clauseNumber") DO UPDATE SET text = excluded.text',
            args: [randomUUID(), articleId, clause.clauseNumber, clause.text],
          });
        }
      }

      await transaction.execute(
        'UPDATE "Part" SET articles = (SELECT COUNT(*) FROM "Article" WHERE "Article"."partId" = "Part"."id")',
      );
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    const [afterCounts, afterParts, article243z, article31d, foreignKeys, duplicates] = await Promise.all([
      client.execute('SELECT (SELECT COUNT(*) FROM "Article") AS articles, (SELECT COUNT(*) FROM "Part") AS parts, (SELECT COUNT(*) FROM "Clause") AS clauses'),
      client.execute('SELECT p.partNumber, p.articles, COUNT(a.id) AS related FROM "Part" p LEFT JOIN "Article" a ON a.partId = p.id GROUP BY p.id, p.partNumber, p.articles ORDER BY p.partNumber'),
      client.execute('SELECT id, officialText FROM "Article" WHERE articleNumber = \'Article 243Z\''),
      client.execute('SELECT legalStatus, officialText FROM "Article" WHERE articleNumber = \'Article 31D\''),
      client.execute("PRAGMA foreign_key_check"),
      client.execute('SELECT articleNumber, COUNT(*) AS total FROM "Article" GROUP BY articleNumber HAVING COUNT(*) > 1'),
    ]);
    const partCountMismatches = afterParts.rows.filter((row) => Number(row.articles) !== Number(row.related));
    if (foreignKeys.rows.length > 0) throw new Error(`Foreign-key check found ${foreignKeys.rows.length} violations.`);
    if (duplicates.rows.length > 0) throw new Error(`Found ${duplicates.rows.length} duplicate Article numbers.`);
    if (partCountMismatches.length > 0) throw new Error(`Found ${partCountMismatches.length} stale Part counts.`);
    if (String(article31d.rows[0]?.legalStatus) !== "OMITTED") throw new Error("Article 31D omitted status was not persisted.");
    if (/243ZA\s+Elections to the Municipalities\./i.test(String(article243z.rows[0]?.officialText))) {
      throw new Error("Article 243Z still contains Article 243ZA content.");
    }

    console.log(JSON.stringify({
      after: {
        articles: Number(afterCounts.rows[0].articles),
        parts: Number(afterCounts.rows[0].parts),
        clauses: Number(afterCounts.rows[0].clauses),
        partCountMismatches: 0,
        foreignKeyViolations: 0,
        duplicateArticleNumbers: 0,
        article243zId: String(article243z.rows[0].id),
        article31dStatus: String(article31d.rows[0].legalStatus),
      },
    }));
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error("Constitutional reconciliation backfill failed:", error.message);
  process.exitCode = 1;
});
