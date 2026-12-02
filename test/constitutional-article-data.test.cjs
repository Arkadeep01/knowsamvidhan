const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const dataDirectory = path.resolve(__dirname, "../data/constitutional");
const articles = JSON.parse(
  fs.readFileSync(path.join(dataDirectory, "articles.json"), "utf8"),
);
const parts = JSON.parse(
  fs.readFileSync(path.join(dataDirectory, "parts.json"), "utf8"),
);
const articleByNumber = new Map(articles.map((article) => [article.articleNumber, article]));
const partByNumber = new Map(parts.map((part) => [part.partNumber, part]));

assert.equal(articleByNumber.size, articles.length, "Article numbers must be unique.");
for (const suffix of "ABCDEFGHIJKLMNOPQRST") {
  assert.ok(articleByNumber.has(`Article 243Z${suffix}`), `Article 243Z${suffix} must have its own record.`);
}

const article243z = articleByNumber.get("Article 243Z");
assert.equal(article243z.title, "Audit of accounts of Municipalities");
assert.ok(article243z.officialText.length < 500);
assert.doesNotMatch(article243z.officialText, /\b243ZA\s+Elections to the Municipalities\./i);

const article243za = articleByNumber.get("Article 243ZA");
assert.equal(article243za.title, "Elections to the Municipalities");
assert.deepEqual(
  article243za.clauses.map((clause) => clause.clauseNumber),
  ["1", "2"],
);
assert.equal(article243za.partNumber, "Part IXA");

for (const suffix of "BCDEFG") {
  assert.equal(articleByNumber.get(`Article 243Z${suffix}`).partNumber, "Part IXA");
}
for (const suffix of "HIJKLMNOPQRST") {
  assert.equal(articleByNumber.get(`Article 243Z${suffix}`).partNumber, "Part IXB");
}

assert.equal(articleByNumber.get("Article 31C").title, "Saving of laws giving effect to certain directive principles");
assert.equal(articleByNumber.get("Article 31D").legalStatus, "OMITTED");
assert.equal(articleByNumber.get("Article 31D").officialText, "Omitted.");
assert.doesNotMatch(articleByNumber.get("Article 31D").officialText, /Right to Constitutional Remedies/i);

assert.equal(articleByNumber.get("Article 11").partNumber, "Part II");
assert.equal(articleByNumber.get("Article 12").partNumber, "Part III");
assert.ok(articleByNumber.has("Article 239A"));
assert.doesNotMatch(articleByNumber.get("Article 239").officialText, /\b239A\./);
assert.equal(articleByNumber.get("Article 243").partNumber, "Part IX");
assert.equal(articleByNumber.get("Article 351").partNumber, "Part XVII");
assert.ok(articleByNumber.get("Article 239AA"));
assert.ok(articleByNumber.get("Article 239AB"));
assert.ok(articleByNumber.get("Article 272"));
assert.ok(articleByNumber.get("Article 362"));
assert.ok(articleByNumber.get("Article 371I"));
assert.equal(articleByNumber.get("Article 362").legalStatus, "OMITTED");

const articlesPerPart = new Map();
for (const article of articles) {
  articlesPerPart.set(article.partNumber, (articlesPerPart.get(article.partNumber) || 0) + 1);
}
assert.equal(partByNumber.get("Part IXA").range, "Articles 243P–243ZG");
assert.equal(partByNumber.get("Part IXA").articles, 18);
assert.equal(partByNumber.get("Part IXB").range, "Articles 243ZH–243ZT");
assert.equal(partByNumber.get("Part IXB").articles, 13);
for (const part of parts) {
  assert.equal(part.articles, articlesPerPart.get(part.partNumber), `${part.partNumber} count must match its Article records.`);
}

console.log(`Validated ${articles.length} Article records across ${parts.length} Parts.`);
