"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Link from "next/link";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Invalid or missing reset token.");
      return;
    }
    if (!newPassword || !confirmPassword) {
      setError("Please enter and confirm your new password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to reset password.");
        return;
      }

      setDone(true);
    } catch {
      setError("Server error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-[#fffdf8]">
        <div className="w-full max-w-sm text-center">
          <div className="w-12 h-12 rounded-full bg-[#fef3e2] flex items-center justify-center mx-auto mb-4">
            <span aria-hidden="true">✓</span>
          </div>
          <h2 className="text-[26px] font-bold text-slate-900 tracking-tight">
            Password reset
          </h2>
          <p className="text-[14px] text-slate-500 mb-6">
            Your password has been updated successfully.
          </p>
          <Link
            href="/user_login"
            className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-[15px] font-bold text-white bg-gradient-to-r from-[#f97316] via-[#f97316] to-[#f59e0b] hover:shadow-[0_6px_16px_rgba(249,115,22,0.35)] transition-all no-underline"
          >
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-[#fffdf8]">
      <div className="w-full max-w-sm p-6 sm:p-8 bg-white shadow rounded-2xl border border-slate-200">
        <Link
          href="/user_login"
          className="inline-flex items-center gap-1 text-[12px] text-slate-400 hover:text-[#f97316] no-underline mb-4"
        >
          <span aria-hidden="true">←</span> Back to Login
        </Link>

        <h2 className="type-page-heading text-[26px] mb-1">Reset Password</h2>
        <p className="text-[14px] text-slate-500 mb-6">
          Create a new password for your account.
        </p>

        {error && (
          <p className="text-[12px] font-medium text-[#ef4444] mb-4" role="alert">
            {error}
          </p>
        )}

        <form onSubmit={handleReset} className="space-y-3">
          <div className="space-y-1">
            <label className="text-[13px] font-semibold text-slate-900">
              New password
            </label>
            <div className="relative">
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={8}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-[13px] text-slate-900 focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] outline-none bg-white transition-all"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[13px] font-semibold text-slate-900">
              Confirm password
            </label>
            <div className="relative">
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-[13px] text-slate-900 focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] outline-none bg-white transition-all"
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
            {submitting ? "Resetting…" : "Reset Password"}
          </button>
        </form>

        <p className="mt-6 text-[12px] text-slate-500 text-center">
          Didn&rsquo;t request a reset?{" "}
          <Link href="/forgot-password" className="text-[#f97316] font-semibold no-underline hover:underline">
            Request reset link
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function ResetPassword() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
