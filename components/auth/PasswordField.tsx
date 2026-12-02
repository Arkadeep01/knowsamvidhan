"use client";

import { useState } from "react";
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

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  showStrength?: boolean;
  compareValue?: string;
  showMatch?: boolean;
  required?: boolean;
  error?: string;
}

const STRENGTH_BAR_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#16a34a"];

// Returns 0-4 strength score and a label
function passwordStrength(password: string): { score: number; label: string } {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  if (password.length >= 12) score += 1;

  const labels = [
    "Too weak",
    "Weak",
    "Fair",
    "Good",
    "Strong",
  ];
  return { score: Math.min(score, 4), label: labels[Math.min(score, 4)] };
}

export default function PasswordField({
  id,
  label,
  value,
  onChange,
  placeholder = "••••••••",
  showStrength = false,
  compareValue,
  showMatch = false,
  required = true,
  error,
}: PasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  const { score, label: strengthLabel } = showStrength
    ? passwordStrength(value)
    : { score: 0, label: "" };
  const match = showMatch ? value === compareValue && compareValue.length > 0 : null;

  const lock = <FontAwesomeIcon icon={byPrefixAndName.fas['lock']} className="text-orange-400" />
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-[13px] font-semibold text-slate-900">
          {label}
        </label>
        {showStrength && (
          <span className="text-[11px] font-medium text-slate-500">{strengthLabel}</span>
        )}
      </div>

      <div className="relative">
        <div
          className="flex items-center gap-2.5 rounded-lg border px-3 py-2.5 bg-white shadow-sm transition-all"
          style={{
            borderColor: error
              ? "#ef4444"
              : showMatch === false
                ? "#f97316/30"
                : "#cbd5e1",
          }}
        >
          <span className="text-slate-400" aria-hidden="true">
            {label.toLowerCase().includes("confirm") ? lock : lock}
          </span>
          <input
            id={id}
            type={showPassword ? "text" : "password"}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            required={required}
            className="flex-1 bg-transparent border-none outline-none text-[13px] text-slate-900 placeholder:text-slate-400"
            style={{ letterSpacing: showPassword ? "normal" : "0.12em" }}
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="p-1 text-slate-400 hover:text-slate-700 focus:outline-none"
          >
            {showPassword ? (
              <FontAwesomeIcon
                icon={byPrefixAndName.far["eye-slash"]}
                className="w-4 h-4"
              />
            ) : (
              <FontAwesomeIcon icon={byPrefixAndName.far["eye"]} className="w-4 h-4" />
            )}
          </button>
        </div>

        {showStrength && value.length > 0 && (
          <>
            <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${(score / 4) * 100}%`,
                  backgroundColor: STRENGTH_BAR_COLORS[score],
                }}
              />
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-[10px] text-slate-500">Weak</span>
              <span className="text-[10px] text-slate-500">Strong</span>
            </div>
          </>
        )}

        {showMatch && compareValue !== undefined && (
          <div className="flex items-center gap-1.5">
            {match === null ? (
              <span className="text-[11px] text-slate-400"></span>
            ) : match ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" aria-hidden="true" />
                <span className="text-[11px] font-medium text-[#16a34a]">Passwords match</span>
              </>
            ) : (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444]" aria-hidden="true" />
                <span className="text-[11px] font-medium text-[#ef4444]">Passwords do not match</span>
              </>
            )}
          </div>
        )}
      </div>

      {error && (
        <p className="text-[11.5px] text-[#ef4444] font-medium" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
