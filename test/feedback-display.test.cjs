/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

const source = fs.readFileSync("lib/feedback-display.ts", "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const loadedModule = { exports: {} };
new Function("exports", "require", "module", compiled)(
  loadedModule.exports,
  require,
  loadedModule,
);

const {
  selectTestimonials,
  displayName,
  hasUsableComment,
  compareTestimonials,
  resolveFeedbackName,
} = loadedModule.exports;

let idCounter = 0;
function feedback(rating, comment, options = {}) {
  idCounter += 1;
  return {
    id: options.id || `fb-${idCounter}`,
    name: options.name === undefined ? null : options.name,
    rating,
    comment,
    createdAt: options.createdAt || "2026-01-01T00:00:00.000Z",
    showOnSite: options.showOnSite === undefined ? true : options.showOnSite,
  };
}

const ids = (list) => list.map((item) => item.id);
const ratings = (list) => list.map((item) => item.rating);

assert.deepEqual(selectTestimonials([]), [], "zero records");
assert.equal(selectTestimonials([feedback(5, "Only")]).length, 1, "one record");
assert.equal(selectTestimonials([feedback(5, "A"), feedback(4, "B")]).length, 2, "two records");

const three = [feedback(3, "Third"), feedback(5, "First"), feedback(4, "Second")];
assert.equal(selectTestimonials(three).length, 3, "exactly three records");
assert.deepEqual(ratings(selectTestimonials(three)), [5, 4, 3]);

const four = [
  feedback(2, "Fourth", { id: "e74d67e4" }),
  feedback(5, "Fifth", { id: "a214bcad", createdAt: "2026-12-01T18:34:36.000Z", showOnSite: false }),
  feedback(4, "Fourth star", { id: "d10aa235", createdAt: "2026-12-01T19:19:01.000Z", showOnSite: false }),
  feedback(4, "sfhg", { id: "7eebc704", createdAt: "2026-11-27T13:05:05.000Z", showOnSite: false }),
];
assert.deepEqual(ids(selectTestimonials(four)), ["a214bcad", "d10aa235", "7eebc704"]);
assert.equal(selectTestimonials(four).length, 3, "existing capacity of three is preserved");
assert.deepEqual(ids(four), ["e74d67e4", "a214bcad", "d10aa235", "7eebc704"], "input is not mutated");

const fivePlus = [
  feedback(1, "low", { id: "low" }),
  feedback(3, "mid", { id: "mid" }),
  feedback(5, "top", { id: "top-feb", createdAt: "2026-02-01T00:00:00.000Z" }),
  feedback(5, "top newest", { id: "top-mar", createdAt: "2026-03-01T00:00:00.000Z" }),
  feedback(4, "high", { id: "high" }),
  feedback(5, "top oldest", { id: "top-jan", createdAt: "2026-01-01T00:00:00.000Z" }),
];
assert.deepEqual(ratings(selectTestimonials(fivePlus)), [5, 5, 5]);
assert.deepEqual(
  ids(selectTestimonials(fivePlus)),
  ["top-mar", "top-feb", "top-jan"],
  "newest five-star reviews win",
);

const ties = [
  feedback(3, "oldest", { id: "old", createdAt: "2026-01-01T00:00:00.000Z" }),
  feedback(3, "newest", { id: "new", createdAt: "2026-03-01T00:00:00.000Z" }),
  feedback(3, "middle", { id: "mid", createdAt: "2026-02-01T00:00:00.000Z" }),
];
assert.deepEqual(ids(selectTestimonials(ties)), ["new", "mid", "old"], "createdAt descending breaks rating ties");

const identicalTime = [
  feedback(5, "b", { id: "b", createdAt: "2026-01-01T00:00:00.000Z" }),
  feedback(5, "a", { id: "a", createdAt: "2026-01-01T00:00:00.000Z" }),
  feedback(5, "c", { id: "c", createdAt: "2026-01-01T00:00:00.000Z" }),
];
assert.deepEqual(ids(selectTestimonials(identicalTime)), ["a", "b", "c"], "id gives deterministic final order");
assert.equal(compareTestimonials(ties[1], ties[0]) < 0, true);

const nullComment = [feedback(2, null, { id: "null-comment" })];
assert.equal(selectTestimonials(nullComment).length, 1, "NULL comment does not disqualify a record");
assert.equal(selectTestimonials(nullComment)[0].comment, null);

const blankComment = [feedback(2, "   ", { id: "blank-comment" })];
assert.equal(selectTestimonials(blankComment).length, 1, "blank comment does not disqualify a record");

const hidden = [
  feedback(5, "hidden", { id: "hidden", showOnSite: false }),
  feedback(4, "shown", { id: "shown", showOnSite: true }),
];
assert.deepEqual(ids(selectTestimonials(hidden)), ["hidden", "shown"], "showOnSite is not an eligibility filter");

const mixed = [
  feedback(2, null, { id: "null", showOnSite: true }),
  feedback(4, "hidden", { id: "hidden", showOnSite: false }),
  feedback(5, "", { id: "blank", name: null, showOnSite: false }),
  feedback(3, "shown", { id: "shown", showOnSite: true }),
];
assert.equal(selectTestimonials(mixed).length, 3);
assert.deepEqual(ids(selectTestimonials(mixed)), ["blank", "hidden", "shown"]);

assert.equal(hasUsableComment(null), false);
assert.equal(hasUsableComment(undefined), false);
assert.equal(hasUsableComment(""), false);
assert.equal(hasUsableComment("   \n\t"), false);
assert.equal(hasUsableComment("valid"), true);

assert.equal(displayName(null), "Anonymous");
assert.equal(displayName(undefined), "Anonymous");
assert.equal(displayName(""), "Anonymous");
assert.equal(displayName("   "), "Anonymous");
assert.equal(displayName("Asha"), "Asha");

const authored = feedback(4, "Consistent record", { id: "same-record", name: "Asha" });
const selectedAuthored = selectTestimonials([authored])[0];
assert.equal(selectedAuthored.id, authored.id);
assert.equal(selectedAuthored.rating, authored.rating);
assert.equal(selectedAuthored.comment, authored.comment);
assert.equal(selectedAuthored.name, authored.name);
assert.equal(selectedAuthored.createdAt, authored.createdAt);
assert.equal(displayName(selectedAuthored.name), "Asha");

const reranked = selectTestimonials(selectTestimonials(four));
assert.deepEqual(ids(reranked), ids(selectTestimonials(four)), "selection is idempotent on the frontend");

assert.equal(resolveFeedbackName({ name: null, user: { name: "Arjun" } }), "Arjun");
assert.equal(resolveFeedbackName({ name: "Spoofed", user: { name: "Arjun" } }), "Arjun", "registered account wins over submitted name");
assert.equal(resolveFeedbackName({ name: "Priya", user: null }), "Priya");
assert.equal(resolveFeedbackName({ name: "  ", user: null }), null);
assert.equal(resolveFeedbackName({ name: "Spoofed", user: { name: null } }), null, "account without a name is never anonymous-bypassed by client input");
assert.equal(resolveFeedbackName({ name: null }), null);
assert.equal(displayName(resolveFeedbackName({ name: null, user: { name: null } })), "Anonymous");

console.log("feedback-display: all assertions passed");
