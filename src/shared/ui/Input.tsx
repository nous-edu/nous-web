import React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  prefixText?: string;
  tone?: "light" | "dark";
}

/**
 * Campo de texto reutilizable con soporte para etiqueta, icono, prefijo y error.
 */
export function Input({
  label,
  helperText,
  error,
  leftIcon,
  prefixText,
  tone = "light",
  id,
  className = "",
  ...props
}: InputProps) {
  const inputId = id ?? props.name;
  const isDark = tone === "dark";

  const wrapperClasses = isDark
    ? "border-white/15 bg-white/10 text-white placeholder:text-slate-400 focus-within:border-mint-500"
    : `border-border-subtle bg-surface-card text-ink-primary placeholder:text-ink-muted focus-within:border-navy-900 ${
        error ? "border-red-500 focus-within:border-red-600" : ""
      }`;

  return (
    <div className="flex w-full flex-col gap-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className={`text-xs font-medium ${
            isDark ? "text-slate-200" : "text-ink-primary"
          }`}
        >
          {label}
        </label>
      ) : null}

      <div
        className={`flex h-10 items-center gap-2 rounded-lg border px-3 transition-colors ${wrapperClasses}`}
      >
        {leftIcon ? (
          <span className="shrink-0 text-ink-muted">{leftIcon}</span>
        ) : null}

        {prefixText ? (
          <span className="shrink-0 text-sm text-ink-muted select-none">
            {prefixText}
          </span>
        ) : null}

        <input
          id={inputId}
          className={`w-full bg-transparent text-sm outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
            isDark
              ? "text-white placeholder:text-slate-400"
              : "text-ink-primary placeholder:text-ink-muted"
          } ${className}`}
          {...props}
        />
      </div>

      {error ? (
        <p className="text-xs text-red-600">{error}</p>
      ) : helperText ? (
        <p
          className={`text-xs ${isDark ? "text-slate-400" : "text-ink-muted"}`}
        >
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
