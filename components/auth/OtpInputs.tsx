"use client";

import { useCallback, useRef, useEffect } from "react";

interface OtpInputsProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: boolean;
}

const CODE_LENGTH = 6;

export default function OtpInputs({
  value,
  onChange,
  disabled = false,
  error = false,
}: OtpInputsProps) {
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  const handleInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
      const { value: inputValue } = e.target;
      const digit = inputValue.replace(/\D/g, "");

      if (digit.length > 0) {
        const nextValue = value.slice(0, index) + digit + value.slice(index + 1);
        onChange(nextValue);

        const nextIndex = index + 1;
        if (nextIndex < CODE_LENGTH && inputs.current[nextIndex]) {
          inputs.current[nextIndex]?.focus();
        }
      }
    },
    [value, onChange]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
      if (e.key === "Backspace") {
        e.preventDefault();
        const nextValue = value.slice(0, index) + "" + value.slice(index + 1);
        onChange(nextValue);
        const prevIndex = index - 1;
        if (prevIndex >= 0 && inputs.current[prevIndex]) {
          inputs.current[prevIndex]?.focus();
        }
      } else if (
        e.key === "ArrowLeft" &&
        index > 0 &&
        inputs.current[index - 1]
      ) {
        inputs.current[index - 1]?.focus();
      } else if (
        e.key === "ArrowRight" &&
        index < CODE_LENGTH - 1 &&
        inputs.current[index + 1]
      ) {
        inputs.current[index + 1]?.focus();
      }
    },
    [value, onChange]
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, CODE_LENGTH);
      if (pasted.length === 0) return;
      onChange(pasted.padEnd(CODE_LENGTH, "").slice(0, CODE_LENGTH));
      const focusIndex = Math.min(pasted.length, CODE_LENGTH - 1);
      inputs.current[focusIndex]?.focus();
    },
    [onChange]
  );

  useEffect(() => {
    if (!disabled && value.length < CODE_LENGTH) {
      const firstEmpty = value.indexOf("");
      const targetIndex = firstEmpty === -1 ? 0 : firstEmpty;
      inputs.current[targetIndex]?.focus();
    }
  }, [value, disabled]);

  return (
    <div className="flex gap-2" role="group" aria-label="One-time password">
      {Array.from({ length: CODE_LENGTH }).map((_, index) => {
        const digit = value[index] || "";
        return (
          <input
            key={index}
            ref={(el) => {
              inputs.current[index] = el;
            }}
            type="text"
            maxLength={1}
            readOnly={disabled}
            value={digit}
            onChange={(e) => handleInput(e, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            onPaste={handlePaste}
            autoComplete="one-time-code"
            inputMode="numeric"
            pattern="[0-9]*"
            className={`w-9 h-10 flex items-center justify-center text-center text-[18px] font-bold rounded-lg border transition-all ${
              disabled
                ? "bg-slate-100 text-slate-400 border-slate-200"
                : error
                  ? "border-[#ef4444] text-slate-900 focus:border-[#ef4444] focus:ring-1 focus:ring-[#ef4444]"
                  : "border-slate-300 text-slate-900 focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316]"
            }`}
          />
        );
      })}
    </div>
  );
}
