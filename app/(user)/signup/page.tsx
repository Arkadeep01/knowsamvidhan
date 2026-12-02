"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { library } from "@fortawesome/fontawesome-svg-core";
import { far } from "@fortawesome/free-regular-svg-icons";

library.add(far);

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
};

import BrandPanel from "@/components/auth/BrandPanel";
import PasswordField from "@/components/auth/PasswordField";
import OtpInputs from "@/components/auth/OtpInputs";

export default function SignupPage() {
  const [step, setStep] = useState<"details" | "otp">("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [otp, setOtp] = useState("");
  const [agree, setAgree] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [resendSeconds, setResendSeconds] = useState(0);
  const [resendable, setResendable] = useState(false);

  useEffect(() => {
    if (resendSeconds > 0) {
      const timer = setInterval(() => {
        setResendSeconds((s) => (s > 1 ? s - 1 : 0));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [resendSeconds]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name || !email || !password || !confirm) {
      setError("All fields are required.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (!agree) {
      setError("Please accept the Terms and Privacy Policy.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }

      setStep("otp");
      setResendSeconds(60);
      setResendable(false);
      setTimeout(() => setResendable(true), 60000);
    } catch {
      setError("Server error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!email || !name || !password) return;
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to resend code.");
        return;
      }
      setResendSeconds(60);
      setResendable(false);
      setTimeout(() => setResendable(true), 60000);
    } catch {
      setError("Server error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!otp.trim() || otp.length !== 6) {
      setError("Please enter the 6-digit code sent to your email.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Invalid OTP.");
        return;
    }

      window.location.href = "/user_login";
    } catch {
      setError("Server error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#fffdf8]">
      <div className="flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-md">
          {step === "details" ? (
            <DetailsForm
              name={name}
              setName={setName}
              email={email}
              setEmail={setEmail}
              password={password}
              setPassword={setPassword}
              confirm={confirm}
              setConfirm={setConfirm}
              agree={agree}
              setAgree={setAgree}
              submitting={submitting}
              error={error}
              onSubmit={handleRegister}
            />
          ) : (
            <OtpForm
              email={email}
              otp={otp}
              setOtp={setOtp}
              submitting={submitting}
              error={error}
              resendSeconds={resendSeconds}
              resendable={resendable}
              onResend={handleResend}
              onSubmit={handleVerifyOtp}
            />
          )}
        </div>
      </div>
      <BrandPanel variant="signup" />
    </main>
  );
}

interface DetailsFormProps {
  name: string;
  setName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  confirm: string;
  setConfirm: (v: string) => void;
  agree: boolean;
  setAgree: (v: boolean) => void;
  submitting: boolean;
  error: string;
  onSubmit: (e: React.FormEvent) => void;
}

function DetailsForm({
  name,
  setName,
  email,
  setEmail,
  password,
  setPassword,
  confirm,
  setConfirm,
  agree,
  setAgree,
  submitting,
  error,
  onSubmit,
}: DetailsFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <h2 className="text-[26px] font-bold text-slate-900 tracking-tight">
        Create your account
      </h2>
      <p className="text-[14px] text-slate-500 mb-6">
        Already have one?{" "}
        <Link
          href="/user_login"
          className="text-[#f97316] font-semibold no-underline hover:underline"
        >
          Log in
        </Link>
      </p>

      {error && (
        <p className="text-[12px] font-medium text-[#ef4444]" role="alert">
          {error}
        </p>
      )}

      <div className="space-y-1">
        <label className="text-[13px] font-semibold text-slate-900">Full name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Aarav Sharma"
          required
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-[13px] text-slate-900 focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] outline-none bg-white transition-all"
        />
      </div>

      <div className="space-y-1">
        <label className="text-[13px] font-semibold text-slate-900">Email</label>
          <div className="relative">
            <span
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            >
              <FontAwesomeIcon icon={byPrefixAndName.far['envelope']} className="text-orange-400" />
            </span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="aarav.sharma@example.com"
            required
            className="w-full rounded-lg border border-slate-300 px-4 py-3 pl-10 text-[13px] text-slate-900 focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] outline-none bg-white transition-all"
          />
        </div>
      </div>

      <PasswordField
        id="password"
        label="Password"
        value={password}
        onChange={setPassword}
        showStrength
        placeholder="••••••••"
        required
        error={password.length > 0 && password !== confirm ? "Passwords do not match" : undefined}
      />

      <PasswordField
        id="confirm-password"
        label="Confirm password"
        value={confirm}
        onChange={setConfirm}
        showMatch
        compareValue={password}
        placeholder="••••••••"
        required
        error={confirm.length > 0 && confirm !== password ? "Passwords do not match" : undefined}
      />

      <label className="flex items-center gap-2 cursor-pointer text-[13px] text-slate-600">
        <input
          type="checkbox"
          checked={agree}
          onChange={() => setAgree(!agree)}
          className="w-4 h-4 rounded text-[#f97316] focus:ring-[#f97316] border-slate-300"
        />
        I agree to the <span className="text-[#f97316] font-semibold">Terms</span>{" "}
        and{" "}
        <span className="text-[#f97316] font-semibold">Privacy Policy</span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className={`w-full flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-[15px] font-bold text-white shadow-[0_4px_12px_rgba(249,115,22,0.30)] transition-all ${
          submitting
            ? "bg-[#f97316]/60 cursor-not-allowed"
            : "bg-gradient-to-r from-[#f97316] via-[#f97316] to-[#f59e0b] hover:shadow-[0_6px_16px_rgba(249,115,22,0.35)]"
        }`}
      >
        {submitting ? "Sending OTP…" : "Send OTP"}
      </button>

      <p className="text-[12px] text-slate-500 text-center">
        A verification code will be sent to your email.
      </p>
    </form>
  );
}

interface OtpFormProps {
  email: string;
  otp: string;
  setOtp: (v: string) => void;
  submitting: boolean;
  error: string;
  resendSeconds: number;
  resendable: boolean;
  onResend: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

function OtpForm({
  email,
  otp,
  setOtp,
  submitting,
  error,
  resendSeconds,
  resendable,
  onResend,
  onSubmit,
}: OtpFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <h2 className="text-[26px] font-bold text-slate-900 tracking-tight">
        Verify &amp; create account
      </h2>
      <p className="text-[14px] text-slate-500 mb-6">
        We&rsquo;ve sent a 6-digit code to <span className="font-semibold text-slate-900">{email}</span>. Enter it below.
      </p>

      {error && (
        <p className="text-[12px] font-medium text-[#ef4444]" role="alert">
          {error}
        </p>
      )}

      <div className="space-y-1">
        <label className="text-[13px] font-semibold text-slate-900">Email OTP</label>
        <OtpInputs value={otp} onChange={setOtp} />
      </div>

      <p className="text-[12px] text-center">
        {resendable ? (
          <>
            Didn&rsquo;t receive the code?{" "}
            <button
              type="button"
              onClick={onResend}
              className="text-[#f97316] font-semibold no-underline hover:underline"
            >
              Resend OTP
            </button>
          </>
        ) : (
          <>
            Resend OTP in {resendSeconds}s
          </>
        )}
      </p>

      <button
        type="submit"
        disabled={submitting || otp.length !== 6}
        className={`w-full flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-[15px] font-bold text-white shadow-[0_4px_12px_rgba(249,115,22,0.30)] transition-all ${
          submitting || otp.length !== 6
            ? "bg-[#f97316]/60 cursor-not-allowed"
            : "bg-gradient-to-r from-[#f97316] via-[#f97316] to-[#f59e0b] hover:shadow-[0_6px_16px_rgba(249,115,22,0.35)]"
        }`}
      >
        {submitting ? "Verifying…" : "Verify &amp; create account"}
      </button>
    </form>
  );
}
