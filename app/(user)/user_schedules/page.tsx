"use client";

import FooterSection from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { ScheduleEnrichment } from "@/lib/schedule-content";

interface Schedule {
  id: string;
  shortId: string;
  schedule: string;
  slug: string;
  title: string;
  description: string;
  topics: string[];
  enrichment: ScheduleEnrichment | null;
}

function ScheduleCard({ schedule }: { schedule: Schedule }) {
  const summary = schedule.enrichment?.cardSummary ?? schedule.description;
  const tags = schedule.enrichment?.cardTags ?? schedule.topics;
  return (
    <div className="group flex min-h-[236px] flex-col rounded-2xl border border-[#e6bc82] bg-[#fffdfa] p-4 shadow-[0_2px_10px_rgba(120,72,20,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(120,72,20,0.12)]">
      <div className="mb-3 flex items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-50">
          <span className="font-serif text-[13px] font-extrabold leading-none tracking-tight text-amber-700">
            {schedule.shortId}
          </span>
        </div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-amber-600">
          {schedule.schedule}
        </p>
      </div>

      <h3 className="mb-1.5 font-serif text-[15px] font-bold leading-snug text-stone-900">
        {schedule.title}
      </h3>
      <p className="text-[12.5px] leading-[1.55] text-stone-500">{summary}</p>

      <div className="mt-3 flex flex-wrap gap-1">
        {tags.map((tag) => (
          <span key={tag}
            className="rounded border border-stone-200 bg-stone-50 px-2 py-0.5 text-[10px] font-medium leading-tight text-stone-500"
          >
            {tag}
          </span>
        ))}
      </div>

      <Link href={`/user_schedules/${schedule.slug}`}
        className="mt-auto inline-flex items-center gap-1.5 pt-3 text-[12px] font-semibold text-amber-600 transition-colors hover:text-amber-700 group/link"
      >
        Explore Schedule
        <svg className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-0.5"
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
        </svg>
      </Link>
    </div>
  );
}

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/schedules")
      .then((r) => r.json())
      .then((data) => { setSchedules(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <>
      <Navbar />
      <div className="font-descriptive bg-stone-50 min-h-screen text-stone-900 pt-16">
        <section className="bg-gradient-to-br from-[#f5f3ef] via-[#f0ece4] to-[#ede8df] border-b border-stone-200 px-6 py-12 sm:px-10 sm:py-14 lg:px-16 lg:py-16">
          <div className="max-w-368 mx-auto">
            <p className="text-[11px] font-bold text-amber-600 tracking-[0.15em] uppercase mb-3">Reference</p>
            <h1 className="type-page-heading text-stone-900 mb-4">
              Schedules of the Constitution
            </h1>
            <p className="text-sm sm:text-base text-stone-500 leading-relaxed max-w-xl">
              The Schedules contain detailed lists, forms and tables that supplement the Articles.{" "}
              <span className="text-amber-600 font-semibold">Click any card</span> to explore in depth.
            </p>
          </div>
        </section>

        <main className="mx-auto max-w-full px-4 pb-32 pt-10 sm:px-6 sm:pt-12 lg:px-8 lg:pt-14">
          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="h-[236px] animate-pulse rounded-2xl border border-[#e6bc82] bg-white p-4" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
              {schedules.map((s) => <ScheduleCard key={s.id} schedule={s} />)}
            </div>
          )}
        </main>

        <FooterSection />
      </div>
    </>
  );
}