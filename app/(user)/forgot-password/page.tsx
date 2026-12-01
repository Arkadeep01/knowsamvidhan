"use client";

import { useState } from "react";
import Link from "next/link";
import BrandPanel from "@/components/auth/BrandPanel";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email) {
      setError("Please enter your registered email.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to send reset link.");
        return;
      }

      setSent(true);
    } catch {
      setError("Server error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="forgot-layout flex min-h-[100vh] bg-[#fffdf8]">
      <BrandPanel variant="login" />

      <div className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-[440px]">
          {!sent ? (
            <ForgotForm
              email={email}
              setEmail={setEmail}
              submitting={submitting}
              error={error}
              onSubmit={handleSend}
            />
          ) : (
            <ForgotSent email={email} />
          )}
        </div>
      </div>
    </div>
  );
}

interface ForgotFormProps {
  email: string;
  setEmail: (v: string) => void;
  submitting: boolean;
  error: string;
  onSubmit: (e: React.FormEvent) => void;
}

function ForgotForm({
  email,
  setEmail,
  submitting,
  error,
  onSubmit,
}: ForgotFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Link
        href="/user_login"
        className="inline-flex items-center gap-2 text-[12px] text-slate-400 hover:text-[#f97316] no-underline"
      >
        <span aria-hidden="true">←</span> Back to Login
      </Link>

      <h2 className="text-[26px] font-bold text-slate-900 tracking-tight mb-1">
        Reset your password
      </h2>
      <p className="text-[14px] text-slate-500 mb-6">
        Enter your registered email and we&rsquo;ll send a reset link.
      </p>

      {error && (
        <p className="text-[12px] font-medium text-[#ef4444]" role="alert">
          {error}
        </p>
      )}

      <div className="space-y-1">
        <label className="text-[13px] font-semibold text-slate-900">
          Registered email
        </label>
        <div className="relative">
          <span
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          >
            ✉
          </span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            className="w-full rounded-lg border border-slate-300 px-4 py-3 pl-10 text-[13px] text-slate-900 focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] outline-none bg-white transition-all"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className={`w-full flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-[15px] font-bold text-white shadow-[0_4px_12px_rgba(249,115,22,0.30)] transition-all ${
          submitting
            ? "bg-[#f97316]/60 cursor-not-allowed"
            : "bg-gradient-to-r from-[#f97316] via-[#f97316] to-[#f59e0b] hover:shadow-[0_6px_16px_rgba(249,115,22,0.35)]"
        }`}
      >
        {submitting ? "Sending…" : "Send reset link"}
      </button>
    </form>
  );
}

interface ForgotSentProps {
  email: string;
}

function ForgotSent({ email }: ForgotSentProps) {
  return (
    <div className="space-y-5 text-center">
      <div className="w-12 h-12 rounded-full bg-[#fef3e2] flex items-center justify-center mx-auto mb-2">
        <span aria-hidden="true">✓</span>
      </div>
      <h2 className="text-[26px] font-bold text-slate-900 tracking-tight">
        Reset link sent
      </h2>
      <p className="text-[14px] text-slate-500 mb-6">
        If an account exists for{" "}
        <span className="font-semibold text-slate-900">{email}</span>, a password
        reset link has been sent to your inbox.
      </p>

      <Link
        href="/user_login"
        className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-[15px] font-bold text-white bg-gradient-to-r from-[#f97316] via-[#f97316] to-[#f59e0b] hover:shadow-[0_6px_16px_rgba(249,115,22,0.35)] transition-all no-underline"
      >
        Back to Login
      </Link>
    </div>
  );
}
