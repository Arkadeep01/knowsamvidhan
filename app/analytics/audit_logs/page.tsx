"use client";

import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin_sidebar";

import {
  Shield,
  Database,
  Users,
  Activity,
  KeyRound,
  FilePenLine,
  UserCog,
  ChevronLeft,
  ChevronRight,
  LucideIcon,
} from "lucide-react";

// ───────────────── TYPES ─────────────────

type AuditScope =
  | "IAM"
  | "SECURITY"
  | "DATABASE"
  | "CONTENT"
  | "SETTINGS"
  | "SYSTEM";

interface AuditLog {
  id: string;
  time: string;
  actor: string;
  action: string;
  target: string;
  scope: AuditScope;
  severity?: string;
}

interface AuditMetrics {
  totalEvents24h: number;
  adminActions24h: number;
  roleChanges24h: number;
  dbModifications24h: number;
}

interface TopActor {
  name: string;
  value: number;
}

interface AuditApiResponse {
  success: boolean;
  metrics: AuditMetrics;
  logs: AuditLog[];
  pagination: {
    page: number;
    totalPages: number;
    total: number;
  };
  topActors: TopActor[];
}

// ───────────────── STYLES ─────────────────

const scopeStyles: Record<AuditScope, string> = {
  IAM: "bg-orange-50 text-[#FF9800] border border-orange-200",

  SECURITY: "bg-red-50 text-red-500 border border-red-200",

  DATABASE: "bg-amber-50 text-amber-600 border border-amber-200",

  CONTENT: "bg-cyan-50 text-cyan-600 border border-cyan-200",

  SETTINGS: "bg-gray-100 text-gray-600 border border-gray-200",

  SYSTEM: "bg-violet-50 text-violet-600 border border-violet-200",
};

const scopeIcons: Record<AuditScope, LucideIcon> = {
  IAM: Shield,
  SECURITY: KeyRound,
  DATABASE: Database,
  CONTENT: FilePenLine,
  SETTINGS: UserCog,
  SYSTEM: Activity,
};

// ───────────────── COMPONENTS ─────────────────

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[10px] font-bold tracking-widest text-[#FF9800] uppercase mb-3">
    {children}
  </p>
);

const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
}) => {
  return (
    <div className="bg-white rounded-3xl border border-[#E5E7EB] p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-orange-100 blur-3xl opacity-40 rounded-full" />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-10">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-gray-400">
            {title}
          </p>

          <div className="w-11 h-11 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center">
            <Icon className="w-5 h-5 text-[#FF9800]" />
          </div>
        </div>

        <div>
          <h2 className="text-[42px] leading-none font-semibold tracking-[-0.04em] text-gray-900">
            {value}
          </h2>

          <p className="mt-2 text-[14px] font-medium text-emerald-500">
            {subtitle}
          </p>
        </div>
      </div>
    </div>
  );
};

// ───────────────── PAGE ─────────────────

export default function AuditLogsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [metrics, setMetrics] = useState<AuditMetrics>({
    totalEvents24h: 0,
    adminActions24h: 0,
    roleChanges24h: 0,
    dbModifications24h: 0,
  });

  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [topActors, setTopActors] = useState<TopActor[]>([]);
  const [search, setSearch] = useState("");
  const [scope, setScope] = useState("");
  const [severity, setSeverity] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    async function fetchAuditLogs() {
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "20",
          ...(search.trim() && { search: search.trim() }),
          ...(scope && { scope }),
          ...(severity && { severity }),
        });
        const res = await fetch(`/api/audit_logs?${params.toString()}`);
        const data: AuditApiResponse = await res.json();

        if (!res.ok || !data.success) {
          throw new Error("error" in data ? String(data.error) : "Failed to fetch audit logs");
        }
        setMetrics(data.metrics);
        setLogs(data.logs);
        setTopActors(data.topActors);
        setTotalPages(Math.max(1, data.pagination.totalPages));
        setError(null);
      } catch (error) {
        console.error(error);
        setError(error instanceof Error ? error.message : "Failed to fetch audit logs");
      } finally {
        setLoading(false);
      }
    }

    fetchAuditLogs();
  }, [page, search, scope, severity]);

  if (loading) {
    return (
      <div className="min-h-screen flex bg-[#F5F5F5] font-descriptive">
        <AdminSidebar />

        <main className="pl-72 flex-1 flex items-center justify-center">
          <p className="text-sm text-gray-400 font-medium">
            Loading audit logs...
          </p>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex bg-[#F5F5F5] font-descriptive">
        <AdminSidebar />
        <main className="pl-72 flex-1 flex items-center justify-center">
          <p role="alert" className="text-sm font-medium text-red-600">{error}</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F5F5F5] font-descriptive">
      <AdminSidebar />

      <main className="pl-72 flex-1">
        <div className="px-8 py-8 lg:px-10 space-y-8">
          {/* HEADER */}

          <div>
            <SectionLabel>Threat Intelligence</SectionLabel>

            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
                  Audit logs &amp; Activity Trails
                </h2>

                <p className="text-sm text-gray-400 mt-1">
                  Recorded administrative and platform events.
                </p>
              </div>

              <span className="text-[11px] text-gray-400 font-medium">
                Last updated: just now
              </span>
            </div>
          </div>

          {/* KPI */}

          <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              title="Events (24h)"
              value={metrics.totalEvents24h.toLocaleString()}
              subtitle="Live audit volume"
              icon={Activity}
            />

            <StatCard
              title="Admin Actions"
              value={metrics.adminActions24h.toLocaleString()}
              subtitle="privileged operations"
              icon={Shield}
            />

            <StatCard
              title="Role Changes"
              value={metrics.roleChanges24h.toLocaleString()}
              subtitle="permission mutations"
              icon={Users}
            />

            <StatCard
              title="DB Modifications"
              value={metrics.dbModifications24h.toLocaleString()}
              subtitle="schema & data actions"
              icon={Database}
            />
          </section>

          {/* MAIN */}

          <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* TABLE */}

            <div className="xl:col-span-8 bg-white rounded-3xl border border-[#E5E7EB] overflow-hidden flex flex-col">
              {/* TOP HEADER */}

              <div className="px-8 py-7 border-b border-gray-100 shrink-0">
                <h2 className="text-[18px] font-semibold text-gray-900 tracking-[-0.02em]">
                  Action history
                </h2>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Search action, actor, or target"
                  className="mt-4 w-full rounded-xl border border-gray-200 px-4 py-2 text-sm outline-none focus:border-orange-400"
                />
                <div className="mt-3 flex flex-wrap gap-3">
                  <select
                    value={scope}
                    onChange={(event) => {
                      setScope(event.target.value);
                      setPage(1);
                    }}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                    aria-label="Filter by audit scope"
                  >
                    <option value="">All scopes</option>
                    <option value="IAM">IAM</option>
                    <option value="SECURITY">Security</option>
                    <option value="DATABASE">Database</option>
                    <option value="CONTENT">Content</option>
                    <option value="SETTINGS">Settings</option>
                    <option value="SYSTEM">System</option>
                  </select>
                  <select
                    value={severity}
                    onChange={(event) => {
                      setSeverity(event.target.value);
                      setPage(1);
                    }}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                    aria-label="Filter by audit severity"
                  >
                    <option value="">All severities</option>
                    <option value="INFO">Info</option>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
              </div>

              {/* TABLE HEADER */}

              <div className="grid grid-cols-12 px-8 py-4 border-b border-gray-100 text-[11px] font-semibold tracking-[0.16em] uppercase text-gray-400 shrink-0">
                <div className="col-span-2">When</div>

                <div className="col-span-3">Actor</div>

                <div className="col-span-4">Action</div>

                <div className="col-span-2">Target</div>

                <div className="col-span-1">Scope</div>
              </div>

              {/* SCROLLABLE ROWS */}

              <div className="overflow-y-auto max-h-205">
                {logs.length === 0 && (
                  <p className="px-8 py-10 text-sm text-gray-500">No audit events found.</p>
                )}
                {logs.map((log) => {
                  const Icon = scopeIcons[log.scope] || Activity;

                  return (
                    <div
                      key={log.id}
                      className="grid grid-cols-12 px-8 py-5 border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <div className="col-span-2 text-sm text-gray-500 font-medium">
                        {log.time}
                      </div>

                      <div className="col-span-3 text-sm text-gray-900 font-semibold truncate pr-4">
                        {log.actor}
                      </div>

                      <div className="col-span-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4 text-[#FF9800]" />
                        </div>

                        <span className="text-[14px] font-medium text-gray-900">
                          {log.action}
                        </span>
                      </div>

                      <div className="col-span-2 text-[13px] text-gray-500 font-medium font-mono">
                        {log.target}
                      </div>

                      <div className="col-span-1">
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${
                            scopeStyles[log.scope]
                          }`}
                        >
                          {log.scope}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between border-t border-gray-100 px-8 py-4">
                <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    className="rounded-lg border border-gray-200 p-2 disabled:opacity-40"
                    aria-label="Previous audit log page"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                    className="rounded-lg border border-gray-200 p-2 disabled:opacity-40"
                    aria-label="Next audit log page"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE */}

            <div className="xl:col-span-4 space-y-6">
              {/* TOP ACTORS */}

              <div className="bg-white rounded-3xl border border-[#E5E7EB] p-7">
                <div className="flex items-center justify-between mb-7">
                  <h3 className="text-[18px] font-semibold text-gray-900 tracking-[-0.02em]">
                    Top Contributors (30d)
                  </h3>

                  <div className="px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#FF9800] text-xs font-bold">
                    {topActors.length}
                  </div>
                </div>

                <div className="space-y-6">
                  {topActors.slice(0, 5).map((actor, i) => (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm text-gray-700 font-semibold truncate">
                          {actor.name}
                        </p>

                        <span className="text-[#FF9800] text-sm font-bold">
                          {actor.value}
                        </span>
                      </div>

                      <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#FF9800]"
                          style={{
                            width: `${Math.min(actor.value / 10, 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
