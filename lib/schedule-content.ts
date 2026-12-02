export type RichBlock =
  | { kind: "p"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "facts"; items: string[] }
  | { kind: "table"; head: string[]; rows: string[][] };

export interface EnrichedTopic {
  title: string;
  blocks: RichBlock[];
}

export interface ScheduleEnrichment {
  overview: string[];
  topics: EnrichedTopic[];
  facts: string[];
  sources: string[];
  caution?: string;
  cardSummary: string;
  cardTags: string[];
}

export interface ScheduleTagDetail {
  tag: string;
  detail: string;
}

export function parseScheduleTagDetails(raw: string): ScheduleTagDetail[] {
  const parsed: unknown = JSON.parse(raw);
  if (
    !Array.isArray(parsed) ||
    parsed.some(
      (item) =>
        typeof item !== "object" ||
        item === null ||
        !("tag" in item) ||
        typeof item.tag !== "string" ||
        !("detail" in item) ||
        typeof item.detail !== "string",
    )
  ) {
    throw new Error("Stored schedule tag details have an invalid shape.");
  }
  return parsed as ScheduleTagDetail[];
}

export function parseScheduleContent(raw: string | null): ScheduleEnrichment | null {
  if (raw === null) return null;

  const parsed: unknown = JSON.parse(raw);
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("overview" in parsed) ||
    !Array.isArray(parsed.overview) ||
    !("topics" in parsed) ||
    !Array.isArray(parsed.topics) ||
    !("facts" in parsed) ||
    !Array.isArray(parsed.facts) ||
    !("sources" in parsed) ||
    !Array.isArray(parsed.sources) ||
    !("cardSummary" in parsed) ||
    typeof parsed.cardSummary !== "string" ||
    !("cardTags" in parsed) ||
    !Array.isArray(parsed.cardTags)
  ) {
    throw new Error("Stored schedule enrichment has an invalid shape.");
  }

  return parsed as ScheduleEnrichment;
}
