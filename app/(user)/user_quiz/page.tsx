"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/Footer";

// ── Icons ──────────────────────────────────────────────────────────────────────

function BookOpenIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

function ScaleIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
      <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
      <path d="M7 21h10" />
      <path d="M12 3v18" />
      <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
    </svg>
  );
}

function BuildingIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="16" height="20" x="4" y="2" rx="2" ry="2" />
      <path d="M9 22v-4h6v4" />
      <path d="M8 6h.01" />
      <path d="M16 6h.01" />
      <path d="M12 6h.01" />
      <path d="M12 10h.01" />
      <path d="M12 14h.01" />
      <path d="M16 10h.01" />
      <path d="M16 14h.01" />
      <path d="M8 10h.01" />
      <path d="M8 14h.01" />
    </svg>
  );
}

function SearchIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
    </svg>
  );
}

function FilterIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  );
}

function ClockIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function ClipboardIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    </svg>
  );
}

function BarChartIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" x2="12" y1="20" y2="10" />
      <line x1="18" x2="18" y1="20" y2="4" />
      <line x1="6" x2="6" y1="20" y2="16" />
    </svg>
  );
}

function LogOutIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" x2="9" y1="12" y2="12" />
    </svg>
  );
}

function AlertTriangleIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function XIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function CircleIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
    </svg>
  );
}

function DownloadIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  );
}

function LightbulbIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
      <path d="M9 18h6" />
      <path d="M10 22h4" />
    </svg>
  );
}

function ArrowLeftIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 19-7-7 7-7" />
      <path d="M19 12H5" />
    </svg>
  );
}

function ArrowRightIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function ChevronDownIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function FlagIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <line x1="4" x2="4" y1="22" y2="15" />
    </svg>
  );
}

// ── Types ──────────────────────────────────────────────────────────────────────

interface Question {
  id: string;
  q: string;
  options: string[];
  correct: number;
  explanation: string;
}

interface Quiz {
  id: string;
  level: string;
  title: string;
  description: string;
  questions: number;
  time: number;
  questions_data: Question[];
}

interface Level {
  id: string;
  name: string;
  subtitle: string;
  color: string;
  bgColor: string;
  borderColor: string;
  twColor: string;
  twBg: string;
  twBorder: string;
  twText: string;
  twHoverBg: string;
  icon: "book" | "scale" | "building";
  quizzes: Quiz[];
}

interface QuizResult {
  correct: number;
  incorrect: number;
  unanswered: number;
  answers: Record<number, number>;
  date: Date;
  questions_data: Question[];
}

type Screen = "list" | "quiz" | "results";

// ── Level Icon ─────────────────────────────────────────────────────────────────

function LevelIcon({
  icon,
  className = "",
}: {
  icon: Level["icon"];
  className?: string;
}) {
  if (icon === "book") return <BookOpenIcon className={className} />;
  if (icon === "scale") return <ScaleIcon className={className} />;
  return <BuildingIcon className={className} />;
}

// Level colors and labels

const levelPresentation: Omit<Level, "quizzes">[] = [
  {
    id: "basic", name: "Basic Level", subtitle: "Strengthen your foundation with essential topics.",
    color: "#16a34a", bgColor: "#f0fdf4", borderColor: "#bbf7d0", twColor: "text-green-600",
    twBg: "bg-green-50", twBorder: "border-green-200", twText: "text-green-700",
    twHoverBg: "hover:bg-green-50", icon: "book",
  },
  {
    id: "intermediate", name: "Intermediate Level", subtitle: "Deepen your understanding with core concepts.",
    color: "#d97706", bgColor: "#fffbeb", borderColor: "#fde68a", twColor: "text-amber-600",
    twBg: "bg-amber-50", twBorder: "border-amber-200", twText: "text-amber-700",
    twHoverBg: "hover:bg-amber-50", icon: "scale",
  },
  {
    id: "advanced", name: "Advanced Level", subtitle: "Challenge yourself with complex and analytical topics.",
    color: "#dc2626", bgColor: "#fef2f2", borderColor: "#fecaca", twColor: "text-red-600",
    twBg: "bg-red-50", twBorder: "border-red-200", twText: "text-red-700",
    twHoverBg: "hover:bg-red-50", icon: "building",
  },
];

// Helpers

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

// ── CircleProgress ─────────────────────────────────────────────────────────────

function CircleProgress({
  score,
  total,
  color,
}: {
  score: number;
  total: number;
  color: string;
}) {
  const pct = Math.round((score / total) * 100);
  const r = 28;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <div className="relative shrink-0" style={{ width: 72, height: 72 }}>
      <svg width="72" height="72" style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="5"
        />
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-sm font-bold leading-none text-gray-800">
          {score}/{total}
        </span>
        <span className="text-xs text-gray-500">{pct}%</span>
      </div>
    </div>
  );
}

// ── QuizListScreen ─────────────────────────────────────────────────────────────

function QuizListScreen({
  levels,
  results,
  loading,
  error,
  onStart,
  onPreview,
}: {
  levels: Level[];
  results: Record<string, QuizResult>;
  loading: boolean;
  error: string | null;
  onStart: (quiz: Quiz, level: Level) => void | Promise<void>;
  onPreview: (quiz: Quiz, level: Level, res: QuizResult) => void;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const filteredLevels = levels
    .filter((level) => filter === "all" || level.id === filter)
    .map((level) => ({
      ...level,
      quizzes: level.quizzes.filter(
        (quiz) =>
          quiz.title.toLowerCase().includes(search.toLowerCase()) ||
          quiz.description.toLowerCase().includes(search.toLowerCase()),
      ),
    }))
    .filter((level) => level.quizzes.length > 0);

  return (
    <div className="min-h-screen bg-white px-4 pt-20 pb-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="type-page-heading m-0 text-gray-900">
              Quizzes
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
              Practice and test your knowledge of the Constitution with our
              curated quizzes.
            </p>
          </div>
          <Image
            src="/image/quiz.png"
            alt="Quiz Illustration"
            width={80}
            height={80}
            className="hidden w-16 opacity-85 sm:block lg:w-20"
          />
        </div>

        {error && (
          <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {loading && (
          <p className="mb-6 text-sm text-gray-500" aria-live="polite">
            Loading quizzes and your saved results…
          </p>
        )}
        {!loading && !error && levels.length === 0 && (
          <p className="mb-6 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500">
            No published quizzes are available yet.
          </p>
        )}

        {/* Search + Filter */}
        <div className="mb-8 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search quizzes by title or topic..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-gray-300"
            />
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2 sm:w-auto">
            <FilterIcon className="h-4 w-4 shrink-0 text-gray-500" />
            <span className="shrink-0 text-xs text-gray-500">
              Filter by Level
            </span>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="cursor-pointer border-none bg-transparent text-sm font-semibold text-gray-700 outline-none"
            >
              <option value="all">All Levels</option>
              <option value="basic">Basic</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            <ChevronDownIcon className="h-4 w-4 text-gray-400" />
          </div>
        </div>

        {/* Levels */}
        {filteredLevels.map((level) => (
          <div key={level.id} className="mb-10">
            {/* Level Header */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border ${level.twBg} ${level.twBorder} ${level.twColor}`}
                >
                  <LevelIcon icon={level.icon} className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="m-0 text-lg font-bold text-gray-900">
                    {level.name}
                  </h2>
                  <p className="m-0 text-xs text-gray-500">{level.subtitle}</p>
                </div>
              </div>
              <span
                className={`rounded-full border px-3.5 py-1 text-xs font-semibold ${level.twBg} ${level.twColor} ${level.twBorder}`}
              >
                {level.quizzes.length} Quizzes
              </span>
            </div>

            {/* Quiz Cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {level.quizzes.map((quiz) => {
                const res = results[quiz.id];
                return (
                  <div
                    key={quiz.id}
                    className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-lg"
                  >
                    <div className="flex gap-4">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${level.twBg} ${level.twBorder} ${level.twColor}`}
                      >
                        <LevelIcon icon={level.icon} className="h-6 w-6" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="mb-1 text-sm font-bold text-gray-900">
                          {quiz.title}
                        </h3>
                        <p className="mb-2.5 text-xs leading-snug text-gray-500">
                          {quiz.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
                          <span className="flex items-center gap-1">
                            <ClipboardIcon className="h-3.5 w-3.5" />
                            {quiz.questions} Questions
                          </span>
                          <span className="flex items-center gap-1">
                            <ClockIcon className="h-3.5 w-3.5" />~{quiz.time}{" "}
                            min
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-3">
                      {res ? (
                        <>
                          <CircleProgress
                            score={res.correct}
                            total={quiz.questions}
                            color={level.color}
                          />
                          <div className="flex flex-col items-end gap-1">
                            <button
                              onClick={() => onPreview(quiz, level, res)}
                              className={`rounded-lg border px-3.5 py-2 text-xs font-semibold ${level.twBorder} ${level.twBg} ${level.twColor}`}
                            >
                              See Results
                            </button>
                            <span className="text-[10px] text-gray-400">
                              Already submitted
                            </span>
                          </div>
                        </>
                      ) : (
                        <button
                          onClick={() => onStart(quiz, level)}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white"
                          style={{ backgroundColor: level.color }}
                        >
                          Start Quiz
                          <ArrowRightIcon className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── QuizScreen ─────────────────────────────────────────────────────────────────

function QuizScreen({
  quiz,
  level,
  onFinish,
  onLeave,
}: {
  quiz: Quiz;
  level: Level;
  onFinish: (answers: Record<number, number>) => Promise<QuizResult>;
  onLeave: () => void;
}) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [marked, setMarked] = useState<Set<number>>(new Set());
  const [timeLeft, setTimeLeft] = useState(quiz.time * 60);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionStarted = useRef(false);

  const submitQuiz = useCallback(async () => {
    if (submissionStarted.current) return;
    submissionStarted.current = true;
    setIsSubmitting(true);
    setSubmissionError(null);
    try {
      await onFinish(answers);
    } catch (error) {
      submissionStarted.current = false;
      setIsSubmitting(false);
      setSubmissionError(error instanceof Error ? error.message : "Quiz submission failed.");
    }
  }, [answers, onFinish]);

  useEffect(() => {
    if (timeLeft <= 0) {
      submitQuiz();
      return;
    }

    const t = setTimeout(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(t);
  }, [timeLeft, submitQuiz]);

  const q = quiz.questions_data[current];
  const answered = Object.keys(answers).length;
  const skipped = quiz.questions - answered;
  const markedCount = marked.size;
  const isLowTime = timeLeft < 60;

  function toggleMark() {
    setMarked((prev) => {
      const next = new Set(prev);
      if (next.has(current)) next.delete(current);
      else next.add(current);
      return next;
    });
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 pb-10 pt-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {submissionError && (
          <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {submissionError}
          </div>
        )}
        {/* Breadcrumb */}
        <div className="mb-4 flex items-center gap-2 text-sm text-gray-500">
          <button
            onClick={() => setShowConfirm(true)}
            className="hover:text-gray-700"
          >
            Quiz
          </button>
          <span>/</span>
          <span className="font-medium text-gray-800">{quiz.title}</span>
        </div>

        {/* Top Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white px-5 py-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl border ${level.twBg} ${level.twBorder} ${level.twColor}`}
            >
              <LevelIcon icon={level.icon} className="h-5 w-5" />
            </div>
            <div>
              <div className="font-bold text-base text-gray-900">
                {quiz.title}
              </div>
              <div className="text-xs text-gray-500">
                {quiz.questions} Questions
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div
              className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 ${isLowTime ? "border-red-200 bg-red-50" : "border-green-200 bg-green-50"}`}
            >
              <ClockIcon
                className={`h-4 w-4 ${isLowTime ? "text-red-500" : "text-green-600"}`}
              />
              <div className="text-center">
                <div
                  className={`font-extrabold text-lg font-mono leading-none ${isLowTime ? "text-red-600" : "text-green-600"}`}
                >
                  {formatTime(timeLeft)}
                </div>
                <div className="text-xs text-gray-500">Time Left</div>
              </div>
            </div>
            <button
              onClick={() => setShowConfirm(true)}
              className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-red-600 font-semibold text-sm"
            >
              <LogOutIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Leave Quiz</span>
            </button>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid gap-5 lg:grid-cols-[1fr_280px] lg:items-start">
          {/* Question Area */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
            <div
              className="mb-2 font-bold text-xs"
              style={{ color: level.color }}
            >
              Question {current + 1} of {quiz.questions}
            </div>
            <div className="mb-6 h-1.5 rounded-full bg-gray-200">
              <div
                className="h-1.5 rounded-full transition-all duration-300"
                style={{
                  backgroundColor: level.color,
                  width: `${((current + 1) / quiz.questions) * 100}%`,
                }}
              />
            </div>
            <h2 className="mb-6 text-lg font-bold text-gray-900 leading-snug sm:text-xl">
              {q.q}
            </h2>

            <div className="flex flex-col gap-3">
              {q.options.map((opt, i) => {
                const sel = answers[current] === i;
                return (
                  <div
                    key={i}
                    onClick={() => setAnswers((a) => ({ ...a, [current]: i }))}
                    className="flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3.5 transition-all duration-150"
                    style={{
                      border: `2px solid ${sel ? level.color : "#e5e7eb"}`,
                      backgroundColor: sel ? level.bgColor : "#fff",
                    }}
                  >
                    <div
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                      style={{
                        border: `2px solid ${sel ? level.color : "#d1d5db"}`,
                        backgroundColor: sel ? level.color : "#fff",
                      }}
                    >
                      {sel && <div className="h-2 w-2 rounded-full bg-white" />}
                    </div>
                    <span
                      className={`text-sm text-gray-700 ${sel ? "font-semibold" : "font-normal"}`}
                    >
                      {String.fromCharCode(65 + i)}. {opt}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Mark for Review + Nav */}
            <div className="mt-7 flex items-center justify-between gap-3 flex-wrap">
              <button
                onClick={() => setCurrent((c) => Math.max(0, c - 1))}
                disabled={current === 0}
                className={`flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-5 py-2.5 font-semibold text-sm ${current === 0 ? "cursor-not-allowed text-gray-300" : "cursor-pointer text-gray-700"}`}
              >
                <ArrowLeftIcon className="h-4 w-4" />
                Previous
              </button>

              {/* Mark for review */}
              <button
                onClick={toggleMark}
                className={`flex items-center gap-1.5 rounded-xl border px-4 py-2.5 font-semibold text-sm transition-colors ${
                  marked.has(current)
                    ? "border-amber-300 bg-amber-50 text-amber-700"
                    : "border-gray-200 bg-white text-gray-500 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-600"
                }`}
              >
                <FlagIcon className="h-4 w-4" />
                {marked.has(current) ? "Marked" : "Mark for Review"}
              </button>

              {current < quiz.questions - 1 ? (
                <button
                  onClick={() => setCurrent((c) => c + 1)}
                  className="flex items-center gap-1.5 rounded-xl border-none px-6 py-2.5 text-white font-bold text-sm cursor-pointer"
                  style={{ backgroundColor: level.color }}
                >
                  Next
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={() => setShowSubmitConfirm(true)}
                  className="flex items-center gap-1.5 rounded-xl border-none bg-green-600 px-6 py-2.5 text-white font-bold text-sm cursor-pointer"
                >
                  <CheckIcon className="h-4 w-4" />
                  Submit Quiz
                </button>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="flex flex-col gap-4">
            {/* Progress — Attempted / Skipped / Marked for Review */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <div className="mb-3.5 flex items-center gap-1.5 font-bold text-sm text-gray-900">
                <BarChartIcon className="h-4 w-4" />
                Quiz Progress
              </div>
              <div className="mb-2 flex justify-between text-xs text-gray-500">
                <span>
                  {answered} of {quiz.questions} answered
                </span>
                <span>{Math.round((answered / quiz.questions) * 100)}%</span>
              </div>
              <div className="mb-4 h-1.5 rounded-full bg-gray-200">
                <div
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    backgroundColor: level.color,
                    width: `${(answered / quiz.questions) * 100}%`,
                  }}
                />
              </div>
              {/* Three stats: Attempted / Skipped / Marked */}
              <div className="flex gap-2">
                <div className="flex-1 rounded-xl bg-green-50 border border-green-100 py-2.5 text-center">
                  <div className="text-xl font-extrabold text-green-600">
                    {answered}
                  </div>
                  <div className="text-[10px] font-semibold text-green-700 mt-0.5">
                    Attempted
                  </div>
                </div>
                <div className="flex-1 rounded-xl bg-gray-50 border border-gray-200 py-2.5 text-center">
                  <div className="text-xl font-extrabold text-gray-400">
                    {skipped}
                  </div>
                  <div className="text-[10px] font-semibold text-gray-500 mt-0.5">
                    Skipped
                  </div>
                </div>
                <div className="flex-1 rounded-xl bg-amber-50 border border-amber-100 py-2.5 text-center">
                  <div className="text-xl font-extrabold text-amber-500">
                    {markedCount}
                  </div>
                  <div className="text-[10px] font-semibold text-amber-600 mt-0.5">
                    Marked
                  </div>
                </div>
              </div>

              {/* Submit button in sidebar too */}
              <button
                onClick={() => setShowSubmitConfirm(true)}
                className="mt-4 w-full flex items-center justify-center gap-1.5 rounded-xl bg-green-600 py-2.5 text-white font-bold text-sm cursor-pointer border-none"
              >
                <CheckIcon className="h-4 w-4" />
                Submit Quiz
              </button>
            </div>

            {/* Navigator */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <div className="mb-3.5 font-bold text-sm text-gray-900">
                Question Navigator
              </div>
              <div className="grid grid-cols-5 gap-2">
                {quiz.questions_data.map((_, i) => {
                  const isCurrent = i === current;
                  const isAnswered = answers[i] !== undefined;
                  const isMarked = marked.has(i);

                  let bg = "#f3f4f6",
                    color = "#6b7280",
                    border = "#e5e7eb";
                  if (isCurrent) {
                    bg = level.color;
                    color = "#fff";
                    border = level.color;
                  } else if (isMarked) {
                    bg = "#fffbeb";
                    color = "#d97706";
                    border = "#fde68a";
                  } else if (isAnswered) {
                    bg = "#f0fdf4";
                    color = "#16a34a";
                    border = "#bbf7d0";
                  }

                  return (
                    <button
                      key={i}
                      onClick={() => setCurrent(i)}
                      className="rounded-lg border py-2 font-semibold text-xs cursor-pointer relative"
                      style={{
                        backgroundColor: bg,
                        color,
                        borderColor: border,
                      }}
                    >
                      {i + 1}
                      {isMarked && !isCurrent && (
                        <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-amber-400" />
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3.5 flex flex-wrap gap-3 text-xs text-gray-500">
                {[
                  ["#f0fdf4", "#16a34a", "Answered"],
                  ["#f3f4f6", "#9ca3af", "Not Answered"],
                  ["#fffbeb", "#d97706", "Marked for Review"],
                ].map(([bg, c, lbl]) => (
                  <div key={lbl} className="flex items-center gap-1">
                    <div
                      className="h-3 w-3 rounded-sm border"
                      style={{ backgroundColor: bg, borderColor: c }}
                    />
                    <span>{lbl}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Leave Confirm Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100">
              <AlertTriangleIcon className="h-7 w-7 text-amber-600" />
            </div>
            <h3 className="m-0 mb-3 text-lg font-bold">Leave Quiz?</h3>
            <p className="mb-6 text-gray-500 text-sm">
              Your progress will be lost if you leave now.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 rounded-xl border border-gray-200 bg-white py-3 font-semibold cursor-pointer"
              >
                Stay
              </button>
              <button
                onClick={onLeave}
                className="flex-1 rounded-xl border-none bg-red-600 py-3 text-white font-bold cursor-pointer"
              >
                Leave
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Confirm Modal */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
              <CheckIcon className="h-7 w-7 text-green-600" />
            </div>
            <h3 className="m-0 mb-2 text-lg font-bold">Submit Quiz?</h3>
            <div className="mb-5 flex justify-center gap-6 text-sm">
              <div className="text-center">
                <div className="text-xl font-extrabold text-green-600">
                  {answered}
                </div>
                <div className="text-xs text-gray-500">Attempted</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-extrabold text-gray-400">
                  {skipped}
                </div>
                <div className="text-xs text-gray-500">Skipped</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-extrabold text-amber-500">
                  {markedCount}
                </div>
                <div className="text-xs text-gray-500">Marked</div>
              </div>
            </div>
            <p className="mb-6 text-gray-500 text-sm">
              Once submitted, you cannot retake this quiz.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowSubmitConfirm(false)}
                className="flex-1 rounded-xl border border-gray-200 bg-white py-3 font-semibold cursor-pointer text-sm"
              >
                Go Back
              </button>
              <button
                onClick={submitQuiz}
                disabled={isSubmitting}
                className="flex-1 rounded-xl border-none bg-green-600 py-3 text-white font-bold cursor-pointer text-sm"
              >
                {isSubmitting ? "Submitting…" : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── ResultsScreen ──────────────────────────────────────────────────────────────

function ResultsScreen({
  quiz,
  level,
  result,
  onBack,
}: {
  quiz: Quiz;
  level: Level;
  result: QuizResult;
  onBack: () => void;
}) {
  const [selected, setSelected] = useState(0);
  const q = quiz.questions_data[selected];
  const userAns = result.answers[selected];
  const isCorrect = userAns === q.correct;
  const isUnanswered = userAns === undefined;

  const statusLabel = isUnanswered
    ? "Unanswered"
    : isCorrect
      ? "Correct"
      : "Incorrect";
  const statusBg = isUnanswered
    ? "bg-gray-100 text-gray-500"
    : isCorrect
      ? "bg-green-50 text-green-600"
      : "bg-red-50 text-red-600";

  return (
    <div className="min-h-screen bg-slate-50 px-4 pb-10 pt-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Back */}
        <button
          onClick={onBack}
          className="mb-4 flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to Quizzes
        </button>

        {/* Header Summary */}
        <div className="mb-5 rounded-2xl border border-gray-200 bg-white px-5 py-5 sm:px-7">
          <div className="flex flex-wrap items-start gap-4 sm:items-center">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border ${level.twBg} ${level.twBorder} ${level.twColor}`}
            >
              <LevelIcon icon={level.icon} className="h-7 w-7" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="m-0 mb-1 text-xl font-extrabold text-gray-900 sm:text-2xl">
                {quiz.title}
              </h1>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${level.twBg} ${level.twColor}`}
                >
                  {level.name}
                </span>
                <span className="text-gray-400 text-xs">
                  • {quiz.questions} Questions • ~{quiz.time} min
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-6 border-t border-gray-100 pt-5">
            <CircleProgress
              score={result.correct}
              total={quiz.questions}
              color={level.color}
            />
            {[
              ["Correct", result.correct, "text-green-600"],
              ["Incorrect", result.incorrect, "text-red-600"],
              ["Unanswered", result.unanswered, "text-gray-500"],
            ].map(([l, v, c]) => (
              <div key={l as string} className="text-center">
                <div className={`text-2xl font-extrabold sm:text-3xl ${c}`}>
                  {v}
                </div>
                <div className="text-xs text-gray-500">{l}</div>
              </div>
            ))}
            <div className="ml-auto text-right text-xs text-gray-400">
              <div>Submitted on</div>
              <div className="font-semibold text-gray-600">
                {result.date.toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </div>
              <div>
                {result.date.toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid gap-5 lg:grid-cols-[300px_1fr] lg:items-start">
          {/* Question List */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="mb-3.5 flex items-center gap-1.5 font-bold text-sm text-gray-900">
              <ClipboardIcon className="h-4 w-4 text-green-600" />
              Questions Overview
            </div>
            <div className="mb-4 flex flex-wrap gap-3 text-xs">
              {[
                {
                  icon: <CheckIcon className="h-3 w-3" />,
                  color: "text-green-600",
                  bg: "bg-green-50",
                  label: "Correct",
                },
                {
                  icon: <XIcon className="h-3 w-3" />,
                  color: "text-red-600",
                  bg: "bg-red-50",
                  label: "Incorrect",
                },
                {
                  icon: <CircleIcon className="h-3 w-3" />,
                  color: "text-gray-400",
                  bg: "bg-gray-100",
                  label: "Unanswered",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`flex items-center gap-1 ${item.color}`}
                >
                  <span
                    className={`${item.bg} rounded-full inline-flex h-4 w-4 items-center justify-center`}
                  >
                    {item.icon}
                  </span>
                  <span className="text-gray-700">{item.label}</span>
                </div>
              ))}
            </div>
            <div className="flex max-h-96 flex-col gap-2 overflow-y-auto">
              {quiz.questions_data.map((q, i) => {
                const ans = result.answers[i];
                const correct = ans === q.correct;
                const unanswered = ans === undefined;
                const isSel = selected === i;
                const ringColor = unanswered
                  ? "#9ca3af"
                  : correct
                    ? "#16a34a"
                    : "#dc2626";
                const ringBg = unanswered
                  ? "#f3f4f6"
                  : correct
                    ? "#f0fdf4"
                    : "#fef2f2";
                const selBg = unanswered
                  ? "#f3f4f6"
                  : correct
                    ? "#dcfce7"
                    : "#fee2e2";
                return (
                  <div
                    key={i}
                    onClick={() => setSelected(i)}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5"
                    style={{
                      backgroundColor: isSel ? selBg : "#fff",
                      borderColor: isSel ? ringColor : "#e5e7eb",
                    }}
                  >
                    <div
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold"
                      style={{
                        backgroundColor: ringBg,
                        borderColor: ringColor,
                        color: ringColor,
                      }}
                    >
                      {i + 1}
                    </div>
                    <span className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-xs text-gray-700">
                      {q.q.slice(0, 45)}...
                    </span>
                    <span
                      className="text-xs font-bold"
                      style={{ color: ringColor }}
                    >
                      {unanswered ? "—" : correct ? "+1" : "0"}
                    </span>
                  </div>
                );
              })}
            </div>
            <button className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white py-2.5 text-gray-700 font-semibold text-xs cursor-pointer">
              <DownloadIcon className="h-4 w-4" />
              Download Report
            </button>
          </div>

          {/* Question Detail */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs text-gray-500">
                Question {selected + 1} of {quiz.questions}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${statusBg}`}
              >
                {statusLabel}
              </span>
            </div>
            <h2 className="mb-5 text-base font-bold text-gray-900 sm:text-lg">
              {q.q}
            </h2>

            <div className="mb-6 flex flex-col gap-2.5">
              {q.options.map((opt, i) => {
                const isCorrectOpt = i === q.correct;
                const isUserOpt = i === userAns;
                let borderColor = "#e5e7eb",
                  bgColor = "#fff",
                  txtColor = "#374151";
                if (isCorrectOpt) {
                  borderColor = "#16a34a";
                  bgColor = "#f0fdf4";
                  txtColor = "#166534";
                }
                if (isUserOpt && !isCorrectOpt) {
                  borderColor = "#dc2626";
                  bgColor = "#fef2f2";
                  txtColor = "#991b1b";
                }
                return (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-xl border-2 px-4 py-3.5"
                    style={{ borderColor, backgroundColor: bgColor }}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2"
                        style={{
                          borderColor,
                          backgroundColor:
                            isCorrectOpt || isUserOpt ? borderColor : "#fff",
                        }}
                      >
                        {(isCorrectOpt || isUserOpt) && (
                          <div className="h-2 w-2 rounded-full bg-white" />
                        )}
                      </div>
                      <span
                        className="text-sm"
                        style={{
                          color: txtColor,
                          fontWeight: isCorrectOpt || isUserOpt ? 600 : 400,
                        }}
                      >
                        {String.fromCharCode(65 + i)}. {opt}
                      </span>
                    </div>
                    {isCorrectOpt && (
                      <CheckIcon className="h-5 w-5 text-green-600" />
                    )}
                    {isUserOpt && !isCorrectOpt && (
                      <XIcon className="h-5 w-5 text-red-600" />
                    )}
                  </div>
                );
              })}
            </div>

            {!isUnanswered && (
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <div className="mb-3 flex flex-wrap gap-4">
                  <div>
                    <span className="text-xs text-gray-500">Your Answer: </span>
                    <span
                      className={`font-bold text-sm ${isCorrect ? "text-green-600" : "text-red-600"}`}
                    >
                      {String.fromCharCode(65 + userAns)}. {q.options[userAns]}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500">
                      Correct Answer:{" "}
                    </span>
                    <span className="font-bold text-sm text-green-600">
                      {String.fromCharCode(65 + q.correct)}.{" "}
                      {q.options[q.correct]}
                    </span>
                  </div>
                </div>
                <div className="mb-1.5 text-xs font-bold text-amber-800">
                  Explanation:
                </div>
                <p className="m-0 text-xs text-amber-900 leading-relaxed">
                  {q.explanation}
                </p>
                <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-200 bg-white px-3 py-2">
                  <BookOpenIcon className="h-4 w-4 shrink-0 text-green-600" />
                  <span className="text-xs text-gray-600">
                    <span className="font-semibold">Reference:</span>{" "}
                    Constitution of India
                  </span>
                  <button className="ml-auto text-xs font-semibold text-blue-600 hover:underline">
                    Read More
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => setSelected((s) => Math.max(0, s - 1))}
                disabled={selected === 0}
                className={`flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2.5 font-semibold text-sm ${selected === 0 ? "cursor-not-allowed text-gray-300" : "cursor-pointer text-gray-700"}`}
              >
                <ArrowLeftIcon className="h-4 w-4" />
                Previous Question
              </button>
              {selected < quiz.questions - 1 ? (
                <button
                  onClick={() => setSelected((s) => s + 1)}
                  className="flex items-center gap-1.5 rounded-xl border-none px-5 py-2.5 text-white font-bold text-sm cursor-pointer"
                  style={{ backgroundColor: level.color }}
                >
                  Next Question
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={onBack}
                  className="rounded-xl border-none bg-gray-700 px-5 py-2.5 text-white font-bold text-sm cursor-pointer"
                >
                  Back to Quizzes
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-5 rounded-2xl border border-gray-200 bg-white overflow-hidden">
          <div className="px-6 py-5 flex items-center gap-5 flex-wrap">
            <div className="w-12 h-12 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center shrink-0">
              <LightbulbIcon className="h-5 w-5 text-gray-400" />
            </div>
            <div className="flex-1 min-w-45">
              <p className="text-sm font-semibold text-gray-900 mb-0.5">
                Keep practising
              </p>
              <p className="text-xs text-gray-500 leading-relaxed">
                Every question you review brings you closer to mastering the
                Constitution. Consistency is everything.
              </p>
            </div>
            <button
              onClick={onBack}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-semibold cursor-pointer shrink-0 border-none"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Back to all quizzes
            </button>
          </div>
          <div className="border-t border-gray-100 px-6 py-3 flex items-center gap-6 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
              <span className="text-xs text-gray-400">
                Quiz submitted — no retakes available
              </span>
            </div>
            <div className="flex items-center gap-1.5 ml-auto">
              <svg
                className="h-3 w-3 text-gray-300"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4" />
                <path d="M12 8h.01" />
              </svg>
              <span className="text-xs text-gray-400">
                Review your answers above to understand each concept
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── App ────────────────────────────────────────────────────────────────────────

export default function App() {
  const [screen, setScreen] = useState<Screen>("list");
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [activeLevel, setActiveLevel] = useState<Level | null>(null);
  const [results, setResults] = useState<Record<string, QuizResult>>({});
  const [levels, setLevels] = useState<Level[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    async function loadQuizData() {
      try {
        const [quizResponse, attemptsResponse] = await Promise.all([
          fetch("/api/quizzes"),
          fetch("/api/quizzes/attempts?limit=100"),
        ]);
        if (!quizResponse.ok || !attemptsResponse.ok) {
          throw new Error("Unable to load quizzes or your saved results.");
        }

        const quizData = await quizResponse.json() as {
          quizzes: Array<{
            id: string;
            title: string;
            description: string;
            level: string;
            timeMinutes: number;
            questionCount: number;
          }>;
        };
        const attemptsData = await attemptsResponse.json() as {
          attempts: Array<{
            quiz: { id: string };
            correct: number;
            incorrect: number;
            unanswered: number;
            answers: Record<number, number>;
            date: string;
            questions_data: Question[];
          }>;
        };

        const fetchedLevels = levelPresentation.map((presentation) => ({
          ...presentation,
          quizzes: quizData.quizzes
            .filter((quiz) => quiz.level === presentation.id)
            .map((quiz) => ({
              id: quiz.id,
              title: quiz.title,
              description: quiz.description,
              level: quiz.level,
              questions: quiz.questionCount,
              time: quiz.timeMinutes,
              questions_data: [],
            })),
        })).filter((level) => level.quizzes.length > 0);

        const fetchedResults: Record<string, QuizResult> = {};
        for (const attempt of attemptsData.attempts) {
          if (fetchedResults[attempt.quiz.id]) continue;
          fetchedResults[attempt.quiz.id] = {
            correct: attempt.correct,
            incorrect: attempt.incorrect,
            unanswered: attempt.unanswered,
            answers: attempt.answers,
            date: new Date(attempt.date),
            questions_data: attempt.questions_data,
          };
        }
        setLevels(fetchedLevels);
        setResults(fetchedResults);
      } catch (error) {
        setLoadError(error instanceof Error ? error.message : "Unable to load quizzes.");
      } finally {
        setLoading(false);
      }
    }

    void loadQuizData();
  }, []);

  async function handleStart(quiz: Quiz, level: Level) {
    setLoadError(null);
    try {
      const response = await fetch(`/api/quizzes/${quiz.id}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Unable to load this quiz.");
      setActiveQuiz({
        ...quiz,
        questions_data: data.questions.map((question: {
          id: string;
          questionText: string;
          options: { label: string; text: string }[];
          explanation: string;
        }) => ({
          id: question.id,
          q: question.questionText,
          options: question.options.map((option) => option.text),
          correct: -1,
          explanation: question.explanation,
        })),
      });
      setActiveLevel(level);
      setScreen("quiz");
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Unable to load this quiz.");
    }
  }

  async function handleFinish(answers: Record<number, number>): Promise<QuizResult> {
    if (!activeQuiz) throw new Error("No active quiz is selected.");
    const response = await fetch(`/api/quizzes/${activeQuiz.id}/attempts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        answers: activeQuiz.questions_data.map((question, index) => ({
          questionId: question.id,
          selectedOption: answers[index] ?? null,
        })),
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? "Unable to save quiz results.");

    const attempt = data.attempt as Omit<QuizResult, "date"> & { date: string };
    const result = { ...attempt, date: new Date(attempt.date) };
    setResults((previous) => ({ ...previous, [activeQuiz.id]: result }));
    setScreen("results");
    return result;
  }

  function handlePreview(quiz: Quiz, level: Level, result: QuizResult) {
    setActiveQuiz({ ...quiz, questions_data: result.questions_data });
    setActiveLevel(level);
    setScreen("results");
  }

  function handleBackToList() {
    setScreen("list");
  }

  let content: React.ReactNode;

  if (screen === "quiz" && activeQuiz && activeLevel) {
    content = (
      <QuizScreen
        quiz={activeQuiz}
        level={activeLevel}
        onFinish={handleFinish}
        onLeave={handleBackToList}
      />
    );
  } else if (
    screen === "results" &&
    activeQuiz &&
    activeLevel &&
    results[activeQuiz.id]
  ) {
    content = (
      <ResultsScreen
        quiz={activeQuiz}
        level={activeLevel}
        result={results[activeQuiz.id]}
        onBack={handleBackToList}
      />
    );
  } else {
    content = (
      <QuizListScreen
        levels={levels}
        results={results}
        loading={loading}
        error={loadError}
        onStart={handleStart}
        onPreview={handlePreview}
      />
    );
  }

  return (
    <>
      <Navbar />
      {content}
      <FooterSection />
    </>
  );
}
