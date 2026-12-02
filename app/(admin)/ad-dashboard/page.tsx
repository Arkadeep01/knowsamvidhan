"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  FileText,
  GraduationCap,
  Layers,
  ListChecks,
  ScrollText,
  Users,
} from "lucide-react";
import AdminSidebar from "@/components/admin_sidebar";

interface DashboardStats {
  users: number;
  articles: number;
  featuredArticles: number;
  amendments: number;
  quizzes: number;
  publishedQuizzes: number;
  questions: number;
  schedules: number;
  parts: number;
  clauses: number;
  quizAttempts: number;
}

const numberFormatter = new Intl.NumberFormat("en-IN");

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadStats() {
      try {
        const response = await fetch("/api/admin/dashboard/stats");
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error ?? "Unable to load dashboard statistics.");
        }
        setStats(data as DashboardStats);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Unable to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    }

    void loadStats();
  }, []);

  const cards = stats
    ? [
        { label: "Total Users", value: stats.users, icon: <Users className="h-5 w-5 text-emerald-600" /> },
        { label: "Articles", value: stats.articles, icon: <BookOpen className="h-5 w-5 text-amber-600" /> },
        { label: "Amendments", value: stats.amendments, icon: <FileText className="h-5 w-5 text-stone-700" /> },
        { label: "Quizzes", value: stats.quizzes, icon: <GraduationCap className="h-5 w-5 text-emerald-600" /> },
        { label: "Questions", value: stats.questions, icon: <ListChecks className="h-5 w-5 text-sky-600" /> },
        { label: "Quiz Attempts", value: stats.quizAttempts, icon: <Layers className="h-5 w-5 text-violet-600" /> },
        { label: "Schedules", value: stats.schedules, icon: <ScrollText className="h-5 w-5 text-orange-600" /> },
        { label: "Parts", value: stats.parts, icon: <Layers className="h-5 w-5 text-indigo-600" /> },
        { label: "Clauses", value: stats.clauses, icon: <ListChecks className="h-5 w-5 text-teal-600" /> },
        { label: "Featured Articles", value: stats.featuredArticles, icon: <BookOpen className="h-5 w-5 text-rose-600" /> },
        { label: "Published Quizzes", value: stats.publishedQuizzes, icon: <GraduationCap className="h-5 w-5 text-green-700" /> },
      ]
    : [];

  return (
    <div className="min-h-screen bg-[#f8fafc] font-descriptive">
      <AdminSidebar />
      <main className="ml-72 min-h-screen overflow-y-auto">
        <div className="p-8">
          <div className="mb-8">
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[#f59e0b]">
              Overview
            </p>
            <h1 className="type-page-heading mb-1 text-gray-900">Admin Dashboard</h1>
            <p className="text-sm text-gray-500">
              Current database totals for users, constitutional content and quiz activity.
            </p>
          </div>

          {error && (
            <div role="alert" className="mb-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {loading && (
            <p className="mb-6 text-sm text-gray-500" aria-live="polite">
              Loading database statistics…
            </p>
          )}

          {!loading && !error && stats && (
            <section aria-label="Database statistics" className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {cards.map((card) => (
                <article key={card.label} className="flex h-32 flex-col justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                  <div className="flex items-start justify-between">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      {card.label}
                    </p>
                    {card.icon}
                  </div>
                  <p className="text-3xl font-bold text-gray-900">
                    {numberFormatter.format(card.value)}
                  </p>
                </article>
              ))}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
