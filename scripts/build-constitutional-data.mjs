import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const SOURCE_URL = "https://www.legislative.gov.in/static/uploads/2025/07/95ef471035ee0b5e4e5b1cac3d3584c1.pdf";
const PROXY_URL = `https://r.jina.ai/${SOURCE_URL}`;
const cachePath = path.join(os.tmpdir(), "knowsamvidhan-constitution.txt");
const outputDir = path.resolve(process.cwd(), "data/constitutional");

async function getSource() {
  if (fs.existsSync(cachePath)) return fs.readFileSync(cachePath, "utf8");
  const response = await fetch(PROXY_URL);
  if (!response.ok) throw new Error(`Failed to fetch official Constitution text: ${response.status}`);
  const text = await response.text();
  fs.writeFileSync(cachePath, text, "utf8");
  return text;
}

function cleanText(value) {
  return value
    .replace(/\s+([.,;:])/g, "$1")
    .replace(/(\d{1,2})\[/g, "")
    .replace(/]/g, "")
    .replace(/\s*\d{1,3}\s+THE CONSTITUTION OF INDIA/g, "")
    .replace(/\s*\([ivxlcdm]+\)/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeArticleNumber(value) {
  return String(value).replace(/-/g, "").toUpperCase();
}

function compareArticleNumbers(left, right) {
  const leftMatch = normalizeArticleNumber(left).match(/^(\d+)([A-Z]*)$/);
  const rightMatch = normalizeArticleNumber(right).match(/^(\d+)([A-Z]*)$/);
  if (!leftMatch || !rightMatch) return String(left).localeCompare(String(right));
  const numberDifference = Number(leftMatch[1]) - Number(rightMatch[1]);
  if (numberDifference !== 0) return numberDifference;
  return leftMatch[2].localeCompare(rightMatch[2]);
}

const text = await getSource();
const lines = text.split(/\r?\n/);

const articlePartMap = new Map();
const partTitles = new Map();
let currentPart = null;
const articleReferencePattern = /(?:^|\s)\[?(\d{1,3}[A-Z]{0,2}(?:-[A-Z])?)\s*\.\s+/g;
for (let i = 0; i < 1380; i += 1) {
  const partMatch = lines[i].match(/^\s*(?:\d+\s*)?\[?\s*PART\s+([IVX]{1,5}[AB]?)\s*\]?\s*$/);
  if (partMatch) {
    currentPart = partMatch[1];
    for (let j = i + 1; j < i + 8; j += 1) {
      const candidate = lines[j].trim();
      if (!candidate || /^ARTICLES$/i.test(candidate) || /^Contents$/i.test(candidate)) continue;
      partTitles.set(currentPart, candidate);
      break;
    }
    continue;
  }
  if (!currentPart) continue;
  articleReferencePattern.lastIndex = 0;
  for (const articleMatch of lines[i].replace(/^##\s*/, "").matchAll(articleReferencePattern)) {
    if (!articlePartMap.has(currentPart)) articlePartMap.set(currentPart, []);
    articlePartMap.get(currentPart).push(normalizeArticleNumber(articleMatch[1]));
  }
}

const contentsTitles = new Map();
const omittedArticleNumbers = new Set();
const contentsArticlePattern = /(?:^|\s)\[?(\d{1,3}[A-Z]{0,2}(?:-[A-Z])?)\s*\.\s+/g;
for (let i = 0; i < 1380; i += 1) {
  contentsArticlePattern.lastIndex = 0;
  const headings = [...lines[i].matchAll(contentsArticlePattern)];
  for (let headingIndex = 0; headingIndex < headings.length; headingIndex += 1) {
    const heading = headings[headingIndex];
    const articleNumber = normalizeArticleNumber(heading[1]);
    const titleStart = heading.index + heading[0].length;
    const titleEnd = headings[headingIndex + 1]?.index ?? lines[i].length;
    const rawTitle = lines[i].slice(titleStart, titleEnd).trim();
    if (/omitted/i.test(rawTitle)) omittedArticleNumbers.add(articleNumber);
    const title = cleanText(rawTitle)
      .replace(/[-—–−⎯]\s*Omitted\.?/gi, "")
      .replace(/\.$/, "")
      .trim();
    if (title && !contentsTitles.has(articleNumber)) contentsTitles.set(articleNumber, title);
  }
}

const partTwoArticles = articlePartMap.get("II") || [];
articlePartMap.set("II", partTwoArticles.filter((number) => number !== "12"));
if (!articlePartMap.has("III")) articlePartMap.set("III", []);
if (!articlePartMap.get("III").includes("12")) articlePartMap.get("III").unshift("12");
// Articles 12 and 243 appear before their Part headings in the source contents.
articlePartMap.set("VIII", (articlePartMap.get("VIII") || []).filter((number) => number !== "243"));
if (!articlePartMap.has("IX")) articlePartMap.set("IX", []);
if (!articlePartMap.get("IX").includes("243")) articlePartMap.get("IX").unshift("243");

const bodyPartAt = new Map();
let bodyPart = null;
for (let i = 1444; i < 8680; i += 1) {
  const clean = lines[i].replace(/^##\s*/, "").trim();
  const partMatch =
    clean.match(/^\s*(?:\d+\s*)?\[?\s*PART\s+([IVX]{1,5}[AB]?)(?:\b.*)?$/) ||
    clean.match(/\[\s*PART\s+([IVX]{1,5}[AB]?)\b/);
  if (partMatch) bodyPart = partMatch[1];
  bodyPartAt.set(i, bodyPart);
}

const articleLine = /^\*?\s*(?:\[\s*)?(\d{1,3}[A-Z]{0,2}(?:-[A-Z])?)\s*\.\s*(.+)$/;
const matches = [];
for (let i = 1444; i < 8680; i += 1) {
  const clean = lines[i].replace(/^##\s*/, "").replace(/\s+([.,;:])/g, "$1");
  const match = clean.match(articleLine);
  if (match) matches.push({ index: i, number: normalizeArticleNumber(match[1]), rest: match[2] });
}

const byNumber = new Map();
for (let k = 0; k < matches.length; k += 1) {
  const current = matches[k];
  const title = contentsTitles.get(current.number) || "";
  let body = current.rest;
  if (title && body.toLowerCase().startsWith(title.toLowerCase())) body = body.slice(title.length);
  body = body.replace(/^[\s"“”\[\]—–-]+/u, "");
  if (!title) {
    const dashMatch = body.match(/^(.*?)\s+[—–-]\s*(.*)$/);
    if (dashMatch) body = dashMatch[2];
  }
  const chunks = body.trim() ? [body.trim()] : [];
  const nextIndex = k + 1 < matches.length ? matches[k + 1].index : 8680;
  let skipPartTitle = false;
  for (let i = current.index + 1; i < nextIndex; i += 1) {
    const line = lines[i].trim();
    if (!line || /^>\s/.test(line) || /^\d{1,3}$/.test(line)) continue;
    const cleanLine = line.replace(/^##\s*/, "").trim();
    if (skipPartTitle) {
      skipPartTitle = false;
      continue;
    }
    if (/^\s*(?:\d+\s*)?\[?\s*PART\s+[IVX]{1,5}[AB]?\s*\]?\s*$/i.test(cleanLine)) {
      skipPartTitle = true;
      continue;
    }
    const inlinePartMarker = cleanLine.match(/\[\s*PART\s+[IVX]{1,5}[AB]?\b/i);
    if (inlinePartMarker) {
      const contentBeforeMarker = cleanLine.slice(0, inlinePartMarker.index).trim();
      if (contentBeforeMarker) chunks.push(contentBeforeMarker);
      skipPartTitle = true;
      continue;
    }
    if (/^\(Part\s+[IVX]{1,5}[AB]?\./i.test(cleanLine)) continue;
    if ([...partTitles.values()].some((partTitle) => partTitle.toLowerCase() === cleanLine.toLowerCase())) continue;
    if (cleanLine === "General") continue;
    chunks.push(cleanLine);
  }
  const officialText = cleanText(chunks.join(" ").replace(/^[\s"“”\[\]—–.\-]+/u, ""))
    .replace(/\s+PART\s+[IVX]{1,5}[AB]?(?:\s+[A-Z][A-Za-z ]*)?$/i, "")
    .replace(/(?<=[.!?])\s+\d{1,3}$/, "");
  if (!officialText || /Omitted/i.test(officialText) && officialText.length < 120) continue;
  const previous = byNumber.get(current.number);
  if (!previous) {
    byNumber.set(current.number, {
      articleNumber: `Article ${current.number}`,
      number: current.number,
      title: title || current.rest.replace(/\.$/, "").trim(),
      officialText,
      bodyPart: bodyPartAt.get(current.index) || "",
    });
  }
}

const existingArticlePath = path.join(outputDir, "articles.json");
const existingArticles = fs.existsSync(existingArticlePath)
  ? JSON.parse(fs.readFileSync(existingArticlePath, "utf8"))
  : [];
for (const existing of existingArticles) {
  const number = normalizeArticleNumber(
    String(existing.articleNumber).replace(/^Article\s+/i, ""),
  );
  if (!byNumber.has(number)) {
    byNumber.set(number, {
      number,
      existingRecord: existing,
      partNumber: String(existing.partNumber || "").replace(/^Part\s+/i, ""),
    });
  }
}

for (const number of omittedArticleNumbers) {
  if (byNumber.has(number)) {
    byNumber.get(number).legalStatus = "OMITTED";
  } else {
    const existing = existingArticles.find(
      (article) =>
        normalizeArticleNumber(
          String(article.articleNumber).replace(/^Article\s+/i, ""),
        ) === number,
    );
    if (existing) {
      byNumber.set(number, {
        number,
        existingRecord: existing,
        partNumber: String(existing.partNumber || "").replace(/^Part\s+/i, ""),
      });
    }
  }
}

byNumber.set("31D", {
  number: "31D",
  articleNumber: "Article 31D",
  title: "Saving of laws in respect of anti-national activities",
  officialText: "Omitted.",
  bodyPart: "III",
  legalStatus: "OMITTED",
});

const articles = [...byNumber.values()].sort((a, b) => compareArticleNumbers(a.number, b.number));

function extractClauses(article) {
  const markers = [];
  const pattern = /(?:^|\s)\((\d{1,2})\)\s+/g;
  let expectedNumber = 1;
  for (const match of article.officialText.matchAll(pattern)) {
    const number = Number(match[1]);
    if (number !== expectedNumber) continue;
    markers.push({
      clauseNumber: String(number),
      start: match.index + (match[0].startsWith(" ") ? 1 : 0),
      end: match.index + match[0].length,
    });
    expectedNumber += 1;
  }
  return markers.map((marker, index) => ({
    clauseNumber: marker.clauseNumber,
    text: cleanText(
      article.officialText.slice(
        marker.end,
        markers[index + 1]?.start ?? article.officialText.length,
      ),
    ),
  })).filter((clause) => clause.text.length > 10);
}

const enrichedArticles = articles.map((article) => {
  if (article.existingRecord) {
    return {
      ...article.existingRecord,
      legalStatus: article.legalStatus || article.existingRecord.legalStatus || null,
      sourceUrl: SOURCE_URL,
    };
  }
  const firstSentence = article.officialText.split(/(?<=\.)\s/)[0] || article.officialText;
  const partNumber = [...articlePartMap.entries()].find(([, numbers]) => numbers.includes(article.number))?.[0] || article.bodyPart || article.partNumber || "";
  const partTitle = partTitles.get(partNumber) || "Constitution of India";
  return {
    articleNumber: article.articleNumber,
    title: article.title,
    shortSummary: firstSentence.slice(0, 300),
    officialText: article.officialText,
    simpleExplanation: firstSentence.slice(0, 500),
    example: "",
    tags: `${partTitle}, Constitution of India`,
    featured: false,
    partNumber: partNumber ? `Part ${partNumber}` : "",
    clauses: extractClauses(article),
    sourceUrl: SOURCE_URL,
    legalStatus: article.legalStatus || null,
  };
});

const articleNumbersByPart = new Map();
for (const article of enrichedArticles) {
  const roman = String(article.partNumber || "").replace(/^Part\s+/i, "");
  if (!roman) continue;
  if (!articleNumbersByPart.has(roman)) articleNumbersByPart.set(roman, []);
  articleNumbersByPart.get(roman).push(
    normalizeArticleNumber(String(article.articleNumber).replace(/^Article\s+/i, "")),
  );
}

const parts = [...partTitles.entries()]
  .filter(([roman]) => (articleNumbersByPart.get(roman) || []).length > 0)
  .map(([roman, title]) => {
    const ordered = (articleNumbersByPart.get(roman) || []).sort(compareArticleNumbers);
    const range = ordered.length ? `Articles ${ordered[0]}–${ordered[ordered.length - 1]}` : "";
    return {
      partNumber: `Part ${roman}`,
      title,
      range,
      articles: ordered.length,
      description: `${title}. ${range}.`,
      sourceUrl: SOURCE_URL,
    };
  });

const articleNumberSet = new Set(enrichedArticles.map((article) => article.articleNumber));
if (articleNumberSet.size !== enrichedArticles.length) {
  throw new Error("Duplicate constitutional Article numbers were generated.");
}
for (const article of enrichedArticles) {
  if (article.articleNumber === "Article 243Z" && /\b243ZA\s+Elections to the Municipalities\./i.test(article.officialText || "")) {
    throw new Error("Article 243Z still contains the Article 243ZA heading.");
  }
}

const scheduleData = [
  ["I", "First Schedule", "first-schedule", "The States and the Union territories", ["The States", "The Union territories"]],
  ["II", "Second Schedule", "second-schedule", "Provisions as to the President and the Governors of States", ["Part A — Provisions as to the President and the Governors of States", "Part C — Provisions as to the Speaker and the Deputy Speaker of the House of the People and the Chairman and the Deputy Chairman of the Council of States", "Part D — Provisions as to the Judges of the Supreme Court and of the High Courts", "Part E — Provisions as to the Comptroller and Auditor-General of India"]],
  ["III", "Third Schedule", "third-schedule", "Forms of Oaths or Affirmations", ["Forms of Oaths or Affirmations"]],
  ["IV", "Fourth Schedule", "fourth-schedule", "Allocation of seats in the Council of States", ["Allocation of seats in the Council of States"]],
  ["V", "Fifth Schedule", "fifth-schedule", "Provisions as to the Administration and Control of Scheduled Areas and Scheduled Tribes", ["Part A — General", "Part B — Administration and Control of Scheduled Areas and Scheduled Tribes", "Part C — Scheduled Areas", "Part D — Amendment of the Schedule"]],
  ["VI", "Sixth Schedule", "sixth-schedule", "Provisions as to the Administration of Tribal Areas in the States of Assam, Meghalaya, Tripura and Mizoram", ["Provisions as to the Administration of Tribal Areas in the States of Assam, Meghalaya, Tripura and Mizoram"]],
  ["VII", "Seventh Schedule", "seventh-schedule", "Union List, State List and Concurrent List", ["List I — Union List", "List II — State List", "List III — Concurrent List"]],
  ["VIII", "Eighth Schedule", "eighth-schedule", "Languages", ["Languages"]],
  ["IX", "Ninth Schedule", "ninth-schedule", "Validation of certain Acts and Regulations (Article 31B)", ["Validation of certain Acts and Regulations"]],
  ["X", "Tenth Schedule", "tenth-schedule", "Provisions as to disqualification on ground of defection", ["Provisions as to disqualification on ground of defection"]],
  ["XI", "Eleventh Schedule", "eleventh-schedule", "Powers, authority and responsibilities of Panchayats", ["Powers, authority and responsibilities of Panchayats"]],
  ["XII", "Twelfth Schedule", "twelfth-schedule", "Powers, authority and responsibilities of Municipalities, etc. (Article 243W)", ["Powers, authority and responsibilities of Municipalities, etc."]],
];

const schedules = scheduleData.map(([shortId, schedule, slug, title, topics]) => ({
  shortId,
  schedule,
  slug,
  title,
  description: title,
  topics,
  tagDetails: topics.map((topic) => ({ tag: topic.split("—")[0].trim(), detail: topic.replace(/^[^—]+—\s*/, "").trim() || topic })),
  sourceUrl: SOURCE_URL,
}));

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, "parts.json"), `${JSON.stringify(parts, null, 2)}\n`, "utf8");
fs.writeFileSync(path.join(outputDir, "articles.json"), `${JSON.stringify(enrichedArticles, null, 2)}\n`, "utf8");
fs.writeFileSync(path.join(outputDir, "schedules.json"), `${JSON.stringify(schedules, null, 2)}\n`, "utf8");

console.log(`parts: ${parts.length}`);
console.log(`articles: ${enrichedArticles.length}`);
console.log(`clauses: ${enrichedArticles.reduce((sum, article) => sum + article.clauses.length, 0)}`);
console.log(`schedules: ${schedules.length}`);
console.log(`sample article 14: ${JSON.stringify(enrichedArticles.find((article) => article.articleNumber === "Article 14"))}`);
console.log(`sample part: ${JSON.stringify(parts[2])}`);
