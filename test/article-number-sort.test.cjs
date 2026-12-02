/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

const source = fs.readFileSync("lib/article-number-sort.ts", "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const loadedModule = { exports: {} };
new Function("exports", "require", "module", compiled)(
  loadedModule.exports,
  require,
  loadedModule,
);

const input = ["Article 10", "Article 243ZA", "Article 2", "Article 243A", "Article 243AA", "Article 100", "Article 1"];
const sorted = loadedModule.exports.sortArticles(input.map((articleNumber) => ({ articleNumber })));

assert.deepEqual(
  sorted.map(({ articleNumber }) => articleNumber),
  ["Article 1", "Article 2", "Article 10", "Article 100", "Article 243A", "Article 243AA", "Article 243ZA"],
);
assert.deepEqual(input, ["Article 10", "Article 243ZA", "Article 2", "Article 243A", "Article 243AA", "Article 100", "Article 1"]);
assert.equal(loadedModule.exports.compareArticleNumbers("243", "243A") < 0, true);
