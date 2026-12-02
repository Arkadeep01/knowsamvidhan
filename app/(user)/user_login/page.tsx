"use client";

import { useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { library } from "@fortawesome/fontawesome-svg-core";
import { far } from "@fortawesome/free-regular-svg-icons";
import { fas } from "@fortawesome/free-solid-svg-icons";

library.add(far, fas);

const iconMap = (icons: Record<string, any>) => {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(icons)) {
    const name = key
      .replace(/^fa/, "")
      .replace(/([A-Z])/g, "-$1")
      .toLowerCase()
      .replace(/^-/, "");
    result[name] = value;
  }
  return result;
};

const byPrefixAndName = {
  far: iconMap(far),
  fas: iconMap(fas),
};

import BrandPanel from "@/components/auth/BrandPanel";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<"login" | "otp">("login");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 202 && data.requiresOtp) {
          setStep("otp");
          return;
        }
        setError(data.error || "Invalid credentials.");
        return;
      }

      if (data.user.role === "ADMIN") {
        window.location.replace("/ad-dashboard");
      } else {
        window.location.replace("/");
      }
    } catch {
      setError("Server error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpBack = () => {
    setStep("login");
    setError("");
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#fffdf8]">
      <BrandPanel variant="login" />

      <div className="flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-md">
          {step === "login" ? (
            <LoginForm
              email={email}
              setEmail={setEmail}
              password={password}
              setPassword={setPassword}
              rememberMe={rememberMe}
              setRememberMe={setRememberMe}
              submitting={submitting}
              error={error}
              onSubmit={handleLogin}
            />
          ) : (
            <LoginOtpStep onBack={handleOtpBack} />
          )}
        </div>
      </div>
    </main>
  );
}

interface LoginFormProps {
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  rememberMe: boolean;
  setRememberMe: (v: boolean) => void;
  submitting: boolean;
  error: string;
  onSubmit: (e: React.FormEvent) => void;
}

function LoginForm({
  email,
  setEmail,
  password,
  setPassword,
  rememberMe,
  setRememberMe,
  submitting,
  error,
  onSubmit,
}: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <h2 className="text-[26px] font-bold text-slate-900 tracking-tight">
        Log in
      </h2>
      <p className="text-[14px] text-neutral-600 mb-6">
        New here?{" "}
        <Link
          href="/signup"
          className="text-[#f97316] font-semibold no-underline hover:underline"
        >
          Create an account
        </Link>
      </p>

      {error && (
        <p className="text-[12px] font-medium text-[#ef4444]" role="alert">
          {error}
        </p>
      )}

      <div className="space-y-1">
        <label className="text-[13px] font-semibold text-slate-900">Email</label>
        <div className="relative">
          <span
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
            aria-hidden="true"
          >
            <FontAwesomeIcon icon={byPrefixAndName.far['envelope']}  className="text-orange-400"/>
          </span>
          <input
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            className="w-full rounded-lg border border-neutral-300 px-4 py-3 pl-10 text-[13px] text-slate-900 focus:border-[#f97316] focus:ring-2 focus:ring-orange-500/20 outline-none bg-white transition-all"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-[13px] font-semibold text-slate-900">
          Password
        </label>
        <div className="relative">
          <span
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
            aria-hidden="true"
          >
            <FontAwesomeIcon icon={byPrefixAndName.fas['lock']} className="text-orange-400" />
          </span>
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            className="w-full rounded-lg border border-neutral-300 px-4 py-3 pl-10 pr-10 text-[13px] text-slate-900 focus:border-[#f97316] focus:ring-2 focus:ring-orange-500/20 outline-none bg-white transition-all"
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
          >
            {showPassword ? (
              <FontAwesomeIcon icon={byPrefixAndName.far['eye-slash']} />
            ) : (
              <FontAwesomeIcon icon={byPrefixAndName.far['eye']} />
            )}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 cursor-pointer text-[13px] text-neutral-700">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={() => setRememberMe(!rememberMe)}
            className="w-4 h-4 rounded text-[#f97316] focus:ring-[#f97316] border-neutral-300"
          />
          Remember me
        </label>
        <Link
          href="/forgot-password"
          className="text-[12px] font-semibold text-[#f97316] no-underline hover:underline"
        >
          Forgot password?
        </Link>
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
        {submitting ? "Signing in..." : "Log in "}
        <span aria-hidden="true">→</span>
      </button>

      <p className="text-[12px] text-neutral-500 text-center">
        By continuing you agree to our Terms and Privacy Policy.
      </p>
    </form>
  );
}

interface LoginOtpStepProps {
  onBack: () => void;
}

function LoginOtpStep({ onBack }: LoginOtpStepProps) {
  return (
    <div className="space-y-5">
      <div
        className="flex items-center gap-2 cursor-pointer"
        onClick={onBack}
        role="button"
        tabIndex={0}
      >
        <span className="text-[12px] text-neutral-400" aria-hidden="true">
          ←
        </span>
        <span className="text-[12px] text-neutral-500">Back to login</span>
      </div>
      <h2 className="text-[26px] font-bold text-slate-900 tracking-tight">
        Verify your identity
      </h2>
      <p className="text-[14px] text-neutral-600 mb-6">
        Additional verification is required for this sign-in attempt. Please
        check your inbox for the code.
      </p>
      <div className="p-4 rounded-lg border border-[#f97316]/20 bg-[#fef3e2]/50">
        <p className="text-[13px] text-neutral-700">
          A one-time code has been sent to your registered email. Enter it to
          complete sign in.
        </p>
      </div>
      <p className="text-[12px] text-neutral-500 text-center">
        Didn&rsquo;t receive a code? Try again later.
      </p>
    </div>
  );
}
