import React from "react";

export type ButtonVariant =
  "primary" | "secondary" | "accent" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-navy-900 text-white hover:bg-navy-800 active:bg-navy-950 shadow-xs",
  secondary:
    "bg-surface-card text-navy-900 border border-border-subtle hover:bg-slate-50 active:bg-slate-100",
  accent:
    "bg-mint-500 text-white hover:bg-mint-600 active:bg-mint-600 shadow-xs",
  ghost:
    "bg-transparent text-ink-secondary hover:bg-slate-100 hover:text-navy-900",
  danger: "bg-transparent text-red-600 hover:bg-red-50 hover:text-red-700",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs font-medium rounded-lg",
  md: "h-10 px-4 text-sm font-medium rounded-lg",
  lg: "h-11 px-5 text-sm font-semibold rounded-xl",
  icon: "h-10 w-10 p-0 rounded-lg",
};

/**
 * Botón reutilizable alineado con el sistema de diseño de Nous.
 */
export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  type = "button",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900 disabled:pointer-events-none disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
