"use client";

import FooterSection from "@/components/Footer";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

interface Part {
  id: string;
  partNumber: string;
  title: string;
  range: string;
  articles: number;
  description: string | null;
  articleNumbers: string[];
}

const PART_TOPICS: Record<string, string> = {
  "Part I": "Defines India as a Union of States and the territory of the Union.",
  "Part II": "Sets out who is a citizen of India and how citizenship is acquired or lost.",
  "Part III": "Guarantees fundamental rights including equality, freedom and life and liberty.",
  "Part IV": "Guides the State towards social and economic welfare through directive principles.",
  "Part IVA": "Lists the fundamental duties every citizen owes to the nation.",
  "Part V": "Defines the executive, legislature and judiciary of the Union.",
  "Part VI": "Defines the framework and powers of State governments.",
  "Part VIII": "Provides for the administration of the Union Territories.",
  "Part IX": "Establishes Panchayats and local self-government in rural areas.",
  "Part IXA": "Establishes municipalities and local self-government in urban areas.",
  "Part X": "Provides for the administration of Scheduled and Tribal Areas.",
  "Part XI": "Regulates legislative and executive relations between the Union and the States.",
  "Part XII": "Governs finance, property, contracts, suits and the distribution of revenues.",
  "Part XIII": "Protects free trade, commerce and intercourse across India.",
  "Part XIV": "Defines public services under the Union and the States and their conditions.",
  "Part XIVA": "Provides for tribunals to adjudicate service and other disputes.",
  "Part XV": "Sets out the framework for elections to Parliament and State legislatures.",
  "Part XVI": "Provides special representation and reservations for certain classes.",
  "Part XVII": "Deals with the official language of the Union and the languages of the States.",
  "Part XVIII": "Contains provisions for national and State emergencies.",
  "Part XIX": "Covers miscellaneous provisions on constitutional offices and interpretations.",
  "Part XX": "Prescribes the procedure for amending the Constitution.",
  "Part XXI": "Contains temporary, transitional and special provisions for certain regions.",
  "Part XXII": "Provides the short title, commencement and authoritative text of the Constitution.",
};

function romanFromPartNumber(partNumber: string): string {
  return partNumber.replace(/^Part\s+/i, "").trim();
}

function toTitleCase(title: string): string {
  return title
    .toLowerCase()
    .replace(/\b[a-z]/g, (character) => character.toUpperCase())
    .replace(/⎯/g, "—");
}

function PartCard({ part, onClick }: { part: Part; onClick: () => void }) {
  const roman = romanFromPartNumber(part.partNumber);
  const inactive = part.articleNumbers.length === 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex min-h-[236px] w-full flex-col rounded-2xl border border-[#e6bc82] bg-[#fffdfa] p-4 font-serif text-left shadow-[0_2px_10px_rgba(120,72,20,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(120,72,20,0.12)] focus:outline-none focus-visible:border-amber-600 ${inactive ? "opacity-60" : ""}`}
    >
      <div className="mb-3 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-50">
            <span className="font-serif text-[13px] font-extrabold leading-none tracking-tight text-amber-700">
              {roman}
            </span>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-amber-600">
            {part.partNumber}
          </p>
        </div>
        <span className="whitespace-nowrap rounded border border-stone-200 bg-stone-50 px-2 py-0.5 text-[10px] font-medium leading-tight text-stone-500">
          {part.articles} {part.articles === 1 ? "Article" : "Articles"}
        </span>
      </div>

      <h3 className="mb-1.5 line-clamp-2 font-serif text-[15px] font-bold leading-snug text-stone-900">
        {toTitleCase(part.title)}
      </h3>
      <p className="mb-3 line-clamp-2 text-[12.5px] leading-[1.55] text-stone-500">
        {PART_TOPICS[part.partNumber] ?? part.description ?? ""}
      </p>

      <div className="mt-3 flex flex-wrap gap-1">
        <span className="rounded border border-stone-200 bg-stone-50 px-2 py-0.5 text-[10px] font-medium leading-tight text-stone-500">
          {part.range}
        </span>
      </div>

      {inactive ? (
        <span className="mt-auto pt-3 text-[10px] font-bold uppercase tracking-widest text-stone-500">
          Repealed
        </span>
      ) : (
        <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-[12px] font-semibold text-amber-600 transition-colors hover:text-amber-700 group/link">
          Explore Part
          <svg
            className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-0.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </span>
      )}
    </button>
  );
}

export default function PartsPage() {
  const router = useRouter();
  const [parts, setParts] = useState<Part[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch("/api/parts")
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load Parts");
        return response.json();
      })
      .then((data: Part[]) => {
        setParts(data);
        setError(null);
      })
      .catch(() => setError("Unable to load Parts. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  const filteredParts = useMemo(() => {
    const compact = query.toLowerCase().replace(/[^a-z0-9]/g, "");
    const terms = query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    if (terms.length === 0) return parts;

    const wordsFor = (part: Part) =>
      [
        part.partNumber,
        romanFromPartNumber(part.partNumber),
        part.title,
        PART_TOPICS[part.partNumber] ?? part.description ?? "",
        part.range,
        ...(part.articleNumbers ?? []),
      ].flatMap((value) =>
        value
          .toLowerCase()
          .split(/[^a-z0-9]+/)
          .filter(Boolean),
      );

    const useCompact =
      Boolean(compact) && parts.some((part) => wordsFor(part).includes(compact));

    return parts.filter((part) => {
      const words = wordsFor(part);
      if (useCompact) return words.includes(compact);
      return terms.every((term) =>
        words.some((word) =>
          /^\d/.test(term)
            ? word === term
            : word === term || word.startsWith(term),
        ),
      );
    });
  }, [parts, query]);

  return (
    <div className="font-descriptive min-h-screen bg-[#FAF8F5] pt-16 text-[#1C1917]">
      <section className="border-b border-[#EAE2D3] bg-gradient-to-br from-[#F5F0E6] to-[#FAF8F5] px-6 py-12 sm:px-10 sm:py-14 lg:px-16 lg:py-16">
        <div className="mx-auto flex max-w-368 flex-col gap-8 lg:flex-row lg:items-center lg:gap-12">
          <div className="w-full lg:w-[58%]">
            <p className="mb-2 font-sans text-[11px] font-bold uppercase tracking-[1.5px] text-[#B87028]">
              Chapters
            </p>
            <h1 className="type-page-heading mb-2 text-[#1C1917]">
              Browse the Constitution by Part
            </h1>
            <p className="max-w-xl font-sans text-[13px] leading-relaxed text-[#6B655E] sm:text-sm">
              The Constitution is organised into Parts. Search by number, name,
              topic or Article to find where a subject is covered.
            </p>
            <div className="mt-4 flex max-w-md items-center gap-2 rounded-lg border border-[#EAE2D3] bg-white px-3 py-2 focus-within:border-[#D6C5AE]">
              <svg
                className="shrink-0 text-[#6B655E]"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search Part, topic or Article number…"
                aria-label="Search Parts"
                className="min-w-0 flex-1 bg-transparent font-sans text-[13px] text-[#1C1917] outline-none placeholder:text-[#6B655E]/70"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="font-sans text-[13px] text-[#B87028] hover:text-[#E85D1A]"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="w-full lg:w-[42%]">
            <p className="mb-5 font-sans text-[11px] font-bold uppercase tracking-[1.5px] text-[#B87028]">
              By the Numbers
            </p>
            <div className="flex flex-col gap-5 sm:flex-row sm:gap-6 lg:flex-col lg:gap-5">
              <div className="flex items-start gap-3">
                <span className="shrink-0 font-serif text-[28px] leading-none text-[#B87028]">25</span>
                <div className="min-w-0">
                  <p className="font-sans text-[13px] font-semibold text-[#1C1917]">Active Chapters</p>
                  <p className="mt-0.5 font-sans text-[12.5px] leading-relaxed text-[#6B655E]">
                    grouped by theme like Rights, Union, and Amendments.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 lg:pl-5">
                <span className="shrink-0 font-serif text-[28px] leading-none text-[#B87028]">448+</span>
                <div className="min-w-0">
                  <p className="font-sans text-[13px] font-semibold text-[#1C1917]">Articles &amp; Clauses</p>
                  <p className="mt-0.5 font-sans text-[12.5px] leading-relaxed text-[#6B655E]">
                    neatly organized so you can search and locate specific laws.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 lg:pl-10">
                <span className="shrink-0 font-serif text-[28px] leading-none text-[#B87028]">75+</span>
                <div className="min-w-0">
                  <p className="font-sans text-[13px] font-semibold text-[#1C1917]">Years of Evolution</p>
                  <p className="mt-0.5 font-sans text-[12.5px] leading-relaxed text-[#6B655E]">
                    Originally 22 Parts in 1950, updated via amendments to reflect modern India.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-full px-4 pb-32 pt-10 sm:px-6 sm:pt-12 lg:px-8 lg:pt-14">
        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {Array.from({ length: 12 }).map((_, index) => (
              <div
                key={index}
                className="h-[236px] animate-pulse rounded-2xl border border-[#e6bc82] bg-white p-4"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-[11px] border border-[#EAE2D3] bg-white p-6 text-center font-sans text-[13px] text-[#6B655E]">
            {error}
          </div>
        ) : filteredParts.length === 0 ? (
          <div className="rounded-[11px] border border-[#EAE2D3] bg-white p-8 text-center">
            <p className="font-serif text-[16px] font-semibold text-[#1C1917]">
              No Parts match “{query}”
            </p>
            <p className="mt-1 font-sans text-[13px] text-[#6B655E]">
              Try a Roman numeral, a subject, or an Article number.
            </p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-4 rounded-lg bg-[#E85D1A] px-4 py-2 font-sans text-[12px] font-semibold text-white transition hover:bg-[#B87028]"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {filteredParts.map((part) => (
              <PartCard
                key={part.id}
                part={part}
                onClick={() => router.push(`/user_parts/${part.id}`)}
              />
            ))}
          </div>
        )}
      </main>
      <FooterSection />
    </div>
  );
}
